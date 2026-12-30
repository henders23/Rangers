import { deckPlan } from './operations.ts'
import { living, spotted, type Tactical, type Unit } from './tactics.ts'
import { riding } from './wagons.ts'

// The dish on the moonlet. Turn one of its dials up and it shouts, and then it goes on shouting. It isn't
// on anybody's side: whoever's standing up in the open goes over, and they don't get up in a hurry.
export type Shout = { every: number; next: number }
export const atRelay = (t: Pick<Tactical, 'plan'>) => !!deckPlan(t)?.shout
export function turnUp(t: Tactical) {
  const every = deckPlan(t)?.shout
  if (every && !t.shout) t.shout = { every, next: t.round }
}
export const loud = (t: Tactical) => !!t.shout && t.round >= t.shout.next
// Braced, or sat down with ice either side of you, or making more noise than it is.
export const steady = (t: Tactical, u: Unit) => u.role === 'Howler' || u.guard || riding(t, u.pos) >= 0
export const wobbly = (t: Tactical) => (loud(t) ? living(t, false).filter((u) => !steady(t, u)) : [])
export function bellow(t: Tactical) {
  if (!loud(t)) return ''
  const over: Unit[] = []
  for (const u of t.units) if (u.hp && !u.gone && !u.inbound && !u.yielded && !steady(t, u)) {
    u.floored = t.round
    u.watch = 0
    over.push(u)
  }
  t.shout!.next = t.round + t.shout!.every
  // Whatever they'd been planning, they were standing up when they planned it.
  if (over.some((u) => u.hostile)) {
    t.pair = t.manoeuvre = undefined
    t.mortar = t.spotter = -1
    if (t.detail) t.detail.attacker = t.detail.mark = -1
  }
  const us = over.filter((u) => !u.hostile), them = over.filter((u) => u.hostile && spotted(t, u.pos)).length
  return 'The dish shouts · ' + (us.length ? us.map((u) => u.name).join(', ') + ' flat on their back' + (us.length > 1 ? 's' : '') : 'all of yours are still up') + (them ? ' · ' + them + ' of theirs down' : '')
}
// This turn if it hasn't ended yet, or last turn if it's only just stopped.
export const floored = (t: Tactical, u: Unit) => u.floored >= 0 && u.floored >= t.round - 1
export function shoutText(t: Tactical) {
  if (!t.shout) return
  const left = t.shout.next - t.round
  if (left > 0) return 'The dish shouts again in ' + left + (left > 1 ? ' turns' : ' turn')
  const w = wobbly(t)
  return 'The dish shouts when you end the turn · ' + (w.length ? 'brace or get aboard · ' + w.map((u) => u.name).join(', ') : 'everybody’s ready')
}
