import { fieldHeight, fieldWidth } from './battlefield.ts'
import { deckPlan, type StoryPlan } from './operations.ts'
import { away, sentBack, wounded } from './bleeding.ts'
import { crack, type Weak } from './rupture.ts'
import { deploy, distance, expand, living, propped, result, type Tactical, type Unit } from './tactics.ts'

// Some jobs carry on to a second deck. Whoever's hurt stays hurt, and whatever's been used has been used.
// On the slip the floor goes a stretch at a time, and the way out is a lift that only stays while somebody's
// holding the lever. The lever's not in the lift.
export type Slip = {
  // The square to stand on.
  lever: number
  // Whether it's up here this turn: somebody ended the last one on the lever.
  here: boolean
  // The round somebody was asked if they meant it.
  sure: number
  // Who's in it, and how they were when they got there.
  aboard: { who: number; hp: number }[]
  // The stretches still to go after this one.
  queue: Weak[]
  done: boolean
}

export const breather = 3
export const nextDeck = (t: Tactical) => deckPlan(t)?.next as StoryPlan | undefined
export const goesOn = (t: Tactical) => !!nextDeck(t) && result(t) === 'won'

// The same squad on the next deck. The old one is left as it was, for the last of the picture.
export function onward(from: Tactical): Tactical {
  const id = nextDeck(from)
  if (!id || !goesOn(from)) return from
  const plan = deckPlan({ plan: id })!, was = deckPlan(from)!, blank = deploy(false, true), round = from.round + 1
  const squad = from.units.filter((u) => !u.hostile).map((u): Unit => ({
    ...u, ap: 2, watch: 0, guard: propped(u), suppressed: false, shaken: false, still: 0, stood: -1, knack: false, struck: false, unseen: false, ward: false, boxed: 0, soaked: 0,
    // The deck gives everybody their stride back when they land on it.
    speed: u.speed - 1 - (was.stride ?? 0),
    // Time for one bandage each. Whoever's down is on somebody's back.
    hp: u.hp && Math.min(u.max, u.hp + breather),
    gone: u.gone || !u.hp,
    back: from.bleeds && sentBack(u) ? away : u.back,
  }))
  // Somebody turned up in time, or nobody was left to stop them walking out.
  const side = from.side && { ...from.side, state: from.side.state === 'open' ? 'good' as const : from.side.state }
  const enemy = blank.units.find((u) => u.hostile)!
  const t: Tactical = {
    ...from, units: [...squad, ...[7, 6, 6, 7, 6, 6].map((hp) => ({ ...enemy, hp, max: hp }))],
    plan: id, raid: (plan as { mode?: Tactical['raid'] }).mode, tier: plan.tier, crew: plan.crew, force: plan.force, side, chore: '', way: 0,
    field: undefined, objective: 0, recorder: -1, fuse: 0, limit: 0, secured: false, holding: false, extraction: false, carrier: -1,
    walls: [], cover: [], mortar: -1, spotter: -1, pair: undefined, manoeuvre: undefined, rupture: undefined, lights: undefined, crossing: undefined, wagons: undefined, shout: undefined, freight: undefined,
    medkit: true, round, cues: [], selected: Math.max(0, squad.findIndex((u) => u.hp)),
    detail: from.detail && { ...from.detail, heatUntil: 0, mark: -1, attacker: -1 },
    slip: plan.falls && { lever: -1, here: false, sure: 0, aboard: [], queue: plan.falls.slice(), done: false },
  }
  expand(t, plan.site)
  t.exit = t.objective
  if (t.slip && plan.lever) t.slip.lever = plan.lever[1] * fieldWidth + plan.lever[0]
  t.wave += round - 1
  // Coyote's already harder by the time you get here: you're carrying the first deck.
  const extra = Number((t.detail?.mode ?? 'Story') !== 'Story')
  for (const e of living(t, true)) {
    e.hp = e.max += extra
    e.accuracy += extra * 4
  }
  nextFall(t, round)
  t.log = plan.briefing
  return t
}

// Once one stretch has gone, or somebody's held it, the next one along starts. Holding one buys a round.
export function nextFall(t: Tactical, by = t.round + (t.rupture?.state === 'held' ? 2 : 1)) {
  const s = t.slip
  if (!s || (t.rupture && !['gone', 'held'].includes(t.rupture.state))) return
  const weak = s.queue.shift(), held = t.rupture?.state === 'held' ? t.rupture.cells : []
  // Whatever was holding goes with the next one, or whoever's on it would be stood on an island.
  if (weak) t.rupture = crack({ ...weak, by, tiles: [...weak.tiles, ...held.map((p): [number, number] => [p % fieldWidth, Math.floor(p / fieldWidth)])] })
}

export const liftHere = (t: Tactical) => !!t.slip?.here
export const holder = (t: Tactical) => t.slip && living(t, false).find((u) => u.pos === t.slip!.lever)
// Who'd have to jump for it if the turn ended now.
export const jumping = (t: Tactical) => (t.slip?.aboard.length && !holder(t) ? living(t, false) : [])
// What that costs, said plainly before anybody does it.
export function stranded(t: Tactical) {
  const left = jumping(t), dead = t.bleeds ? left.filter((u) => u.mortal).length : 0
  return dead ? dead + ' will die' : left.length + (left.length > 1 ? ' have to jump' : ' has to jump')
}
// The end of the turn. It stays for whoever's on the lever, and it doesn't stay for anybody else.
export function pull(t: Tactical) {
  const s = t.slip
  if (!s) return ''
  const left = jumping(t)
  s.here = !!holder(t)
  for (const u of left) u.hp = 0
  if (left.length) shutLift(t)
  return left.map((u) => u.name).join(', ')
}
export const canBoard = (t: Tactical, u: Unit) => liftHere(t) && !!u.hp && !u.hostile && distance(u.pos, t.objective, t.field) <= 1
export function boardLift(t: Tactical, u: Unit) {
  const s = t.slip!
  s.aboard.push({ who: t.units.indexOf(u), hp: u.hp })
  u.hp = 0
  u.gone = true
  u.watch = 0
  const left = living(t, false).length
  t.log = u.name + (left ? ' is in the lift. ' + left + ' to go.' : ' is in the lift. That’s everybody. Up.')
}
// Doors shut once nobody's left to wait for. Everybody in there gets their legs back.
export function shutLift(t: Tactical) {
  const s = t.slip
  if (!s || s.done || !s.aboard.length || living(t, false).length) return
  for (const { who, hp } of s.aboard) Object.assign(t.units[who], { hp, gone: false })
  s.done = t.secured = true
}
export function liftText(t: Tactical) {
  if (!t.slip) return ''
  const on = t.slip.aboard.length, who = holder(t), down = wounded(t)[0]
  if (down && liftHere(t)) return 'Lift’s here · ' + down.name + ' is down, carry them in'
  if (!liftHere(t)) return who ? 'Lift’s coming · here next turn' : 'No lift · somebody has to hold the lever'
  return (who ? 'Lift’s here · 1 AP to get in' : 'Lift goes when you end the turn') + (on ? ' · ' + on + ' aboard' : '')
}
// Where somebody starts, on a way in that isn't the usual one.
export const startOf = (way: { starts?: [number, number][] } | undefined, i: number, flipped: boolean) => {
  const at = way?.starts?.[i]
  return at && (flipped ? fieldHeight - 1 - at[1] : at[1]) * fieldWidth + at[0]
}
