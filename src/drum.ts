import type { Campaign } from './campaign.ts'
import { fieldWidth, heightAt } from './battlefield.ts'
import { deckPlan } from './operations.ts'
import { rouse } from './sneak.ts'
import { ink } from './watch.ts'
import { soundless } from './air.ts'
import { active, distance, living, plainly, spotted, surrender, type Tactical, type Unit } from './tactics.ts'

// The War-Hall's great drum. While it's going nobody hears a shot fired on the beat, which is every other
// round. When it stops they hear everything, and it takes them a while to remember who they are.
export const atHall = (t: Pick<Tactical, 'plan'>) => !!deckPlan(t)?.drum
export const drumAt = (t: Tactical) => { const [x, y] = deckPlan(t)!.drum!; return y * fieldWidth + x }
// How much harder they hit in time with it, once they know you're there.
export const swing = (t: Tactical, u: Unit) => (u.hostile && !t.sneak && onBeat(t) ? 2 : 0)
export const drumming = (t: Tactical) => atHall(t) && living(t, true).some((e) => e.leader)
export const onBeat = (t: Tactical) => drumming(t) && t.round % 2 === 0
export const muffled = (t: Tactical) => !!t.sneak && !t.sneak.sprung && onBeat(t)

// A shot nobody heard. Somebody might still have been looking.
export function unheard(t: Tactical, v: Unit) {
  (t.sneak!.hurt ??= []).push(t.units.indexOf(v))
}
const far = 6
const awake = (t: Tactical) => living(t, true).filter((e) => !e.inbound && !e.suppressed)
// Who'd see it if this one went down where they're standing.
export const witness = (t: Tactical, v: Unit) => awake(t).find((e) => e !== v && distance(e.pos, v.pos, t.field) <= far && plainly(t, e.pos, v.pos))
export function overheard(t: Tactical) {
  for (const i of t.sneak?.hurt ?? []) {
    const v = t.units[i], e = !v.hp ? witness(t, v) : undefined
    if (e) return e.name + ' saw ' + v.name + ' go down. They all know now.'
  }
}
// You've until the end of the turn. After that whoever you've hurt gets their breath back.
export function shouts(t: Tactical) {
  const e = (t.sneak?.hurt ?? []).map((i) => t.units[i]).find((v) => v.hp && !v.yielded && !v.suppressed)
  if (t.sneak) t.sneak.hurt = undefined
  if (!e) return ''
  rouse(t)
  return e.name + (t.air ? ' is on the radio. They all know now' : ' is shouting. They all know now')
}

// Once it's stopped: one of them comes round at the end of every turn, and whoever's standing next to it is the last.
export const stopped = (t: Tactical) => atHall(t) && !drumming(t)
export const comingRound = (t: Tactical) => (stopped(t) ? awakeOrNot(t).sort((a, b) => distance(b.pos, drumAt(t), t.field) - distance(a.pos, drumAt(t), t.field) || a.pos - b.pos)[0] : undefined)
const awakeOrNot = (t: Tactical) => living(t, true).filter((e) => !e.inbound && !e.leader)
function wake(t: Tactical, e: Unit) {
  surrender(t, e)
  // They aren't anybody's prisoner, and they won't be picking it up again.
  e.bound = e.freed = true
  e.guard = false
}
export function comeRound(t: Tactical) {
  const e = comingRound(t)
  if (!e) return ''
  wake(t, e)
  return e.name + ' has put it down, and is asking where they are'
}
// Hask and Vohn can say it in their own language, once a round.
const krell = [1, 14]
export const near = 3
export const callable = (t: Tactical, u: Unit | undefined) =>
  u?.hp && u.ap && krell.includes(u.id) && stopped(t) && t.called !== t.round
    ? awakeOrNot(t).filter((e) => spotted(t, e.pos) && distance(e.pos, u.pos, t.field) <= near).sort((a, b) => distance(a.pos, u.pos, t.field) - distance(b.pos, u.pos, t.field) || a.pos - b.pos).find((e) => e !== comingRound(t))
    : undefined
export function callOut(t: Tactical, u: Unit) {
  const e = callable(t, u)
  if (!e) return
  wake(t, e)
  t.called = t.round
  t.log = u.name + ' says something in Krell. ' + e.name + ' has put it down.'
}
export const freed = (t: Tactical) => t.units.filter((e) => e.hostile && e.hp && e.freed).length
export const upstairs = (t: Tactical) => living(t, false).some((u) => heightAt(t.field, u.pos) > 0.5)

// What a shot at them would do, before you've taken it.
export function shotWarning(t: Tactical, v: Unit, damage: number) {
  if (t.air && t.sneak && !t.sneak.sprung) {
    if (!soundless(t, active(t), v)) return 'Everybody indoors will hear it.'
    return damage < v.hp ? 'Finish them this turn, or they use the radio.' : witness(t, v) ? witness(t, v)!.name + ' would see.' : 'No air, no noise. Nobody will know.'
  }
  if (!drumming(t) || !t.sneak || t.sneak.sprung) return ''
  if (!onBeat(t)) return 'The whole hall will hear it.'
  if (damage >= v.hp) return witness(t, v) ? witness(t, v)!.name + ' would see.' : 'Nobody will know.'
  return 'Finish them this turn, or they shout.'
}
export const upstairsRound = (t: Tactical, p: number) => atHall(t) && Math.floor(p / fieldWidth) < 5 && heightAt(t.field, p) > 0.5
export const inKitchen = (t: Tactical, p: number) => atHall(t) && Math.floor(p / fieldWidth) > 16 && p % fieldWidth < 13
// Who walked out of there on their own feet.
export function settleDrum(g: Campaign, t: Tactical | undefined, won: boolean) {
  const n = won && t && atHall(t) ? freed(t) : 0
  if (n) ink(g, 'drumstops', 'The War-Hall', n === 1 ? 'One of the guards came round before we left. They asked Hask what year it was.' : n + ' of the guards came round before we left. They asked Hask what year it was.')
}

// One line for the panel.
export function drumText(t: Tactical) {
  if (!atHall(t)) return
  if (t.sneak && drumming(t)) return onBeat(t) ? 'On the beat · shoot, but leave nobody hurt' : 'Between beats · a shot wakes the hall'
  if (drumming(t)) return onBeat(t) ? 'On the beat · they hit 2 harder this turn' : 'Between beats · they hit 2 harder next round'
  const e = comingRound(t), left = awakeOrNot(t).length + t.units.filter((v) => v.inbound).length
  return left ? 'The drum’s stopped · ' + (e ? e.name + ' comes round at turn end · ' : '') + left + (left > 1 ? ' still lost in it' : ' still lost in it') : undefined
}
