import type { Campaign } from './campaign.ts'
import type { Unit } from './tactics.ts'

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
export const favourite = (r: Rival): Habit | undefined => {
  const top = habits.toSorted((a, b) => r.file[b] - r.file[a])[0]
  return r.file[top] ? top : undefined
}
export const atLarge = (g: Campaign) => g.rival.met > 0 && !g.rival.fate
// Late decks have read whatever she wrote last.
export const briefed = (g: Campaign, chore: string) => (atLarge(g) && chore ? favourite(g.rival) : undefined)
export const expected = (g: Campaign, id: string) => stops.includes(id) && !g.rival.fate && !g.losses[id]
export const quits = (u: Unit) => u.hp <= u.max * nerve

