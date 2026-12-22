import type { Campaign } from './campaign.ts'
import type { Tactical, Unit } from './tactics.ts'
import { apply } from './conduct.ts'

// The Concession insures everything, so it has somebody whose job is finding out where the money went.
// She turns up, she takes notes, and she leaves before it gets expensive. Everyone on the late decks reads the notes.
export const habits = ['grenade', 'watch', 'melee', 'long'] as const
export type Habit = typeof habits[number]
export const newRival = () => ({ met: 0, level: 0, fate: '' as '' | 'cell' | 'dead' | 'shot', file: { grenade: 0, watch: 0, melee: 0, long: 0 } as Record<Habit, number> })
export type Rival = ReturnType<typeof newRival>
export function validRival(r: Rival) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
  return !!r && nat(r.met) && nat(r.level) && r.level <= 3 && ['', 'cell', 'dead', 'shot'].includes(r.fate) && !!r.file && habits.every((k) => nat(r.file[k]))
}
export const stops = ['witness', 'toll', 'ledger', 'signal']
export const role = 'Adjuster'
export const bounty = 600
// She goes when it stops being worth it.
export const nerve = 0.4
export const advice: Record<Habit, { seen: string; done: string }> = {
  grenade: { seen: 'You like grenades', done: 'They’ve been told to get down. Your grenades do 2 less damage' },
  watch: { seen: 'You like to sit and wait for them', done: 'They know where you’ll be pointing. Your overwatch loses 20 aim' },
  melee: { seen: 'You like to get close', done: 'They’ve been told to hit back. Every melee strike costs you 2 HP' },
  long: { seen: 'You like to keep your distance', done: 'They’ve been told to keep moving. Your shots past 6 tiles lose 15 aim' },
}
const openers = [
  '“Don’t get up. I’m only here for the figures.”',
  '“You again. I’ve had to buy a second folder.”',
  '“That’s company property you’re carrying. So’s Adair.”',
  '“Nobody’s paying me for this one. I want to see how it comes out.”',
]
export const opener = (id: string, met: number) => openers[!met ? 0 : id === 'ledger' ? 2 : id === 'signal' ? 3 : 1]
const dropped: Record<Habit, string> = {
  grenade: 'You’ve stopped throwing things.',
  watch: 'You’ve stopped waiting for them.',
  melee: 'You’ve stopped getting close.',
  long: 'You’ve stopped keeping your distance.',
}
export const favourite = (r: Rival): Habit | undefined => {
  const top = habits.toSorted((a, b) => r.file[b] - r.file[a])[0]
  return r.file[top] ? top : undefined
}
export const atLarge = (g: Campaign) => g.rival.met > 0 && !g.rival.fate
// Late decks have read whatever she wrote last.
export const briefed = (g: Campaign, chore: string) => (atLarge(g) && chore ? favourite(g.rival) : undefined)
// What she really wants to know. It takes her three meetings to ask it properly.
export const asks: Record<string, string> = {
  ledger: 'One for the file, Captain. What day did you set off for the gate? Not what day you got there. I’ve got that.',
  signal: 'It isn’t for the company. There isn’t a company. He was on the Harrow, and he was nineteen. What day did you set off?',
}
export const expected = (g: Campaign, id: string) => stops.includes(id) && !g.rival.fate && !g.losses[id]
export const quits = (u: Unit) => u.hp <= u.max * nerve

export function rivalReport(g: Campaign, t: Tactical | undefined, won: boolean) {
  if (!t || t.drill) return []
  const r = g.rival
  const before = favourite(r)
  // She only cares what you've done lately. You only get so many grenades, so those count double.
  if (habits.some((k) => t.habits[k])) for (const k of habits) r.file[k] = Math.floor(r.file[k] / 2) + t.habits[k] * (k === 'grenade' ? 2 : 1)
  const after = favourite(r)
  const news = atLarge(g) && before && after && before !== after ? ['A postcard, no return address: “' + dropped[before] + ' Who told you?” She’s started a new page. ' + advice[after].seen + '.'] : []
  // Tonight's work is on file. Asking twice doesn't count it twice.
  t.habits = { grenade: 0, watch: 0, melee: 0, long: 0 }
  const u = t.units.find((v) => v.role === role)
  if (!u || r.fate || u.filed) return news
  u.filed = true
  if (u.inbound) return won ? ['You were gone before the loss adjuster got there. She left her card on the door.'] : []
  r.met++
  if (won && u.yielded && u.hp) {
    r.fate = 'cell'
    g.credits += bounty
    apply(g, { mercy: 1, morale: 6 })
    return ['Crane’s in the brig with her hands folded. She’s only asked for one thing. She’d like to know what day you set off for the gate. +' + bounty + ' CR · Page one +1 · +6 morale']
  }
  if (!u.hp && !u.gone) {
    r.fate = u.yielded ? 'shot' : 'dead'
    g.credits += bounty / 2
    apply(g, u.yielded ? { dread: 1, morale: -4 } : { morale: 4 })
    return [u.yielded
      ? 'Crane had her hands up and her pencil still in one of them. There’s a photograph in the folder, of a lad in a deckhand’s jacket. Nobody asked her. +' + bounty / 2 + ' CR · Page nine +1 · −4 morale'
      : 'Crane is dead. The folder’s two inches thick, and it’s all you, except for one page. +' + bounty / 2 + ' CR · +4 morale']
  }
  // She learns from the ones you win. Anybody can write up a loss.
  if (won) r.level = Math.min(3, r.level + 1)
  const k = favourite(r)
  return ['Crane got away with her notes.' + (k ? ' ' + advice[k].seen + ', it says. She’s told everyone.' : '')]
}
