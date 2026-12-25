import type { Campaign } from './campaign.ts'
import type { Tactical } from './tactics.ts'
import { profiles } from './roster.ts'
import { boarders } from './tale.ts'
import { ink } from './watch.ts'

// Somebody's friend is in a cell, and they've got something to say to the Captain about it.
// What Brack says is remembered, and so is what Brack does. They needn't match.
export type Word = '' | 'go' | 'stay'
// Fetched, sailed off without them, or they got themselves out while the squad was busy.
export type End = '' | 'fetched' | 'left' | 'slipped'
export type Quarrel = { who: number; gone: number; word: Word; end: End; told: number }

export function validQuarrels(list: Quarrel[] | undefined) {
  const crew = (n: number) => Number.isInteger(n) && n > 0 && n < profiles.length
  return list === undefined || (Array.isArray(list) && list.every((q) =>
    !!q && crew(q.who) && crew(q.gone) && q.who !== q.gone && ['', 'go', 'stay'].includes(q.word) &&
    ['', 'fetched', 'left', 'slipped'].includes(q.end) && [0, 1, 2].includes(q.told)))
}
const around = (g: Campaign, i: number) => {
  const t = g.tale!
  return boarders(t).includes(i) && !t.lost.includes(i) && i !== t.watch!.prisoner
}
// Called when somebody's taken. Only a friend argues, and the Captain can't argue with himself.
export function openQuarrel(g: Campaign) {
  const m = g.tale!.watch!, gone = m.prisoner
  if (gone <= 0) return
  const who = m.bonds.map((key) => key.split(':').map(Number)).filter((pair) => pair.includes(gone))
    .map((pair) => pair.find((n) => n !== gone)!).find((n) => n > 0 && around(g, n))
  if (who === undefined) return
  ;(m.quarrels ??= []).push({ who, gone, word: '', end: '', told: 0 })
}
const open = (g: Campaign) => g.tale?.watch?.quarrels?.find((q) => !q.end)
export function closeQuarrel(g: Campaign, end: Exclude<End, ''>) {
  const q = open(g)
  if (q) {
    q.end = end
    const watch = g.tale!.watch!
    if (end === 'left' && q.word === 'go') {
      watch.reconciled = watch.reconciled?.filter(id => id !== q.who) ?? []
      ink(g, 'quarrel', 'A broken word', profiles[q.who].name + ' no longer trusts Brack. −5 aim within three tiles of him until one helps the other.')
    }
  }
}
// They'll have it out in the mess, between fights, while there's still something to be done about it.
export function argument(g: Campaign) {
  const q = open(g)
  return q && !q.word && g.tale!.watch!.prisoner === q.gone && around(g, q.who) ? q : undefined
}
export function giveWord(g: Campaign, word: string) {
  const q = argument(g)
  if (!q || (word !== 'go' && word !== 'stay')) return false
  q.word = word
  ink(g, 'quarrel', profiles[q.who].name + ' & Brack', word === 'go' ? '“I’ll get them.” Nobody asked when.' : '“Not this week.” ' + profiles[q.who].name + ' left the door open on the way out.')
  return true
}
// The first time they're both home and there's a quiet minute.
export function reunion(g: Campaign) {
  const t = g.tale!
  if (t.step !== 'home' || t.news || t.trip) return
  return t.watch?.quarrels?.find((q) => q.end && !q.told && around(g, q.who) && around(g, q.gone))
}
export function heardOut(g: Campaign) {
  const q = reunion(g)
  if (!q) return false
  q.told = 1
  ink(g, 'cards', profiles[q.who].name + ' & ' + profiles[q.gone].name, '“' + afterwards(q)[2] + '”')
  return true
}

const pleas: Record<number, [string, string]> = {
  1: ['You have a list of repairs. {gone} is not on it.', 'I ran from Palisade. I know what it sounds like when you call it a plan.'],
  2: ['I’ve got {gone}’s bed made up. I’d like to need it.', 'I’m not asking as the medic.'],
  5: ['I am still guarding two bunks. One is empty.', 'I have received no order to stop guarding {gone}.'],
  6: ['I’ve taken the hinges off the brig door.', 'Practice, love. Now take me to the one with {gone} behind it.'],
  7: ['I owe {gone} a rematch.', 'Then I shall have to be quick.'],
  8: ['I can stand in the doorway while you get {gone}.', 'It’s what I’m for.'],
  10: ['When you caught me, you gave me a bunk.', 'I’ve seen the bunks they give you over there.'],
  11: ['Tell me the weight of a cell door.', 'Then tell me the weight of {gone}. I can carry both.'],
  12: ['I kept the queue moving. I waved {gone} through.', 'You can put me at the front this time.'],
  13: ['There’s a tap on their carrier wave. Three short, two long.', 'It’s the way {gone} knocks on my door.'],
  14: ['I’ve given {gone} my knife.', 'I should prefer to ask for it back in person.'],
  3: ['Crew aboard, one short. I have counted again. It is still one short.', 'I do not like this number.'],
}
export function plea(q: Quarrel) {
  const [first, last] = pleas[q.who] ?? ['They’ve got {gone}. You’ve got a ship. I don’t see the difficulty.', '{gone} would’ve gone already.']
  const name = (s: string) => s.replaceAll('{gone}', profiles[q.gone].name)
  return [name(first), 'We’re one bad day from losing the ship.', name(last)]
}
// Who speaks: the friend, whoever came back, the friend.
export function afterwards({ who, gone, word, end }: Quarrel) {
  const friend = profiles[who].name
  if (!word && end === 'fetched') return ['I’d worked out what to say to get you back.', 'Did it work?', 'You were back before I got to say it.']
  if (!word && end === 'slipped') return ['Did you really get out on your own?', 'I had a chair.', 'We’ll put it on the payroll.']
  if (end === 'fetched') return word === 'stay'
    ? ['The Captain said no, you know.', 'The Captain came through the door.', 'Yes. I’ve been trying to stay angry.']
    : ['You took your time in there.', 'I heard you’d been shouting at the Captain.', 'I raised a point.']
  if (end === 'slipped') return ['We were coming.', 'I know. I heard you miss.', 'It got you a door, didn’t it?']
  return word === 'go'
    ? ['The Captain gave me his word.', 'I got a shuttle. It had a better heater.', 'I’d still like the word back.']
    : ['We sailed. I want you to hear that from me.', 'I saw you go, ' + friend + '. There was a window.', 'I was at ours. ' + profiles[gone].name + ', I was at ours.']
}
// Later, with both of them on the same deck.
export const reminder = (t: Tactical) => {
  const q = t.detail?.quarrel
  const up = (id: number) => t.units.some((u) => !u.hostile && u.id === id && u.hp > 0)
  if (!q || q.told === 2 || !up(q.who) || !up(q.gone)) return
  const name = profiles[q.gone].name
  return { q, line: q.end === 'fetched' && !q.word ? name + ', keep close. I’ve only just got you back.'
    : q.end === 'fetched' ? name + ', stay where I can see you. I’m not having that conversation twice.'
    : q.end === 'slipped' ? name + ', if they take you again, leave the door open this time.'
    : name + ' stays next to me. I’m not leaving it up to the Captain.' }
}
// Only in fights both of them are on, and only once it's been talked about.
export const carried = (g: Campaign, team: number[]) => {
  const q = g.tale?.watch?.quarrels?.find((q) => q.told === 1 && team.includes(q.who) && team.includes(q.gone))
  return q && { ...q }
}
export function reminded(g: Campaign, t: Tactical) {
  // It was only said if somebody got the chance to say it.
  const q = t.detail?.quarrel
  const mine = q?.told === 2 && g.tale?.watch?.quarrels?.find((x) => x.told === 1 && x.who === q.who && x.gone === q.gone)
  if (mine) mine.told = 2
}
// What the logbook says about the two of them at the very end.
export function epitaph(g: Campaign, i: number) {
  const q = g.tale?.watch?.quarrels?.findLast((q) => q.end && (q.who === i || q.gone === i))
  if (!q || g.tale!.lost.includes(q.who) || g.tale!.lost.includes(q.gone)) return
  const other = profiles[q.who === i ? q.gone : q.who].name
  if (q.end === 'fetched' && !q.word) return q.who !== i ? 'Still trying to get ' + other + ' to read that speech.' : 'Still has the speech about ' + other + ' coming home folded in a pocket.'
  if (q.end === 'fetched') return q.who === i ? 'Argued for ' + other + ' once. Never lets them forget it.' : 'Still owes ' + other + ' for one argument.'
  if (q.end === 'slipped') return 'Tells the one about the cell door. ' + other + ' tells it better.'
  return q.who === i ? 'Still sits by the window when we leave port. Counts ' + other + ' in.' : 'Has a shuttle key on a string. ' + other + ' had it cut.'
}
