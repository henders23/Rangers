import { summonLike, type Tactical, type Unit, active, distance, living, surrender } from './tactics.ts'
import { heightAt } from './battlefield.ts'
import { crowds, gather as shelter, wayOut } from './berth.ts'
import { clerkCells, openDoors } from './freight.ts'
import { atHall } from './drum.ts'
import { deckPlan } from './operations.ts'
import { letGo, outAlive } from './air.ts'
import { rouse } from './sneak.ts'
import { atRelay, turnUp } from './shout.ts'

// The squad jobs that aren't fetching something or throwing two switches. Each deck names its own, and the
// plan, the panel during the fight and the rules all read the same record.
//   clear   everybody on the deck, and whoever turns up after them
//   take    one of them, alive: hurt them until they kneel, then cuff them
//   gather  several things, in any order, and no walk back
//   smash   several things that can be shot from where you are
//   hold    keep one spot clear while somebody works on it. If there are people behind it, see them out too
//   walk    open a door, then see everybody behind it to the ship
export type TaskKind = 'clear' | 'take' | 'gather' | 'smash' | 'hold' | 'walk'
export type TaskPlan = {
  kind: TaskKind
  goal: string
  // How it's done, said once, on the plan and at the top of the fight.
  help: string
  // The button, and what one of them's called on the deck.
  press?: string
  thing?: string
  // Rounds of work, and who's doing it.
  rounds?: number
  who?: string
  // How many more come after the second team.
  late?: number
  // Who's behind the door, how many set off together and how many times that happens.
  people?: { name: string; each: number; groups: number; stride?: number }
  // Rounds from the door opening until there's nothing left to walk out of.
  clock?: number
}
export type Task = TaskPlan & { spots: number[]; total: number; left: number; got: number; by?: number; gone?: boolean; sure?: number }

export const mark = (t: Tactical) => t.units.find((u) => u.hostile && u.leader)
export function setTask(t: Tactical, plan: TaskPlan, map: string, wide: number) {
  const { kind } = plan, spots = kind === 'gather' || kind === 'smash' ? [...map].flatMap((c, p) => (c === 'S' ? [p] : [])) : []
  t.task = { ...plan, spots, total: spots.length + Number(!!t.freight), left: plan.rounds ?? 0, got: 0 }
  t.extraction = false
  t.recorder = -1
  t.objective = kind === 'gather' ? spots[0] : kind === 'hold' || kind === 'walk' ? map.indexOf('*') : -1
  if (kind === 'smash') t.cover.push(...spots)
  if (plan.people) {
    const y = Math.floor(t.objective / wide)
    t.crossing = { ...shelter({ name: plan.people.name, at: [t.objective % wide, y], groups: plan.people.groups, patrol: 99, doors: [], stride: plan.people.stride }), each: plan.people.each }
  }
}
// The second team brings friends.
export function followers(t: Tactical) {
  for (let n = 0; n < (t.task?.late ?? 0); n++) summonLike(t, n, 1 + Math.floor(n / 2) * 2)
}

const next = (t: Tactical, p: number) => distance(active(t).pos, p, t.field) <= 1 && heightAt(t.field, active(t).pos) === heightAt(t.field, p)
// Anywhere along the side of a container's near enough to knock.
const beside = (t: Tactical, p: number) => next(t, p) || (clerkCells(t).includes(p) && clerkCells(t).some((q) => next(t, q)))
export function canTask(t: Tactical) {
  const k = t.task!, u = active(t)
  if (!u?.hp || !u.ap) return false
  if (k.kind === 'gather') return k.spots.some((p) => beside(t, p))
  return k.kind === 'walk' && !k.got && beside(t, t.objective)
}
export function doTask(t: Tactical) {
  const k = t.task!, u = active(t)
  u.support++
  if (k.kind === 'gather') {
    const p = k.spots.filter((x) => beside(t, x)).sort((a, b) => distance(u.pos, a, t.field) - distance(u.pos, b, t.field))[0]
    k.spots = k.spots.filter((x) => x !== p)
    if (!t.freight || t.freight.open || !k.spots.length) k.got ||= t.round
    t.objective = k.spots[0] ?? -1
    t.log = u.name + ' has ' + k.thing + '. ' + (k.spots.length ? k.spots.length + ' to go.' : 'That’s the lot.')
    if (atRelay(t) && k.spots.length) {
      turnUp(t)
      rouse(t)
      t.wave = t.round + 1
      t.log = u.name + ' has turned it up. Everybody on this rock heard the click.'
    }
    // They'd sooner lose the cargo than have it counted.
    if (!k.spots.length && openDoors(t)) {
      rouse(t)
      t.wave = t.round + 2
      t.log = u.name + ' has ' + k.thing + '. ' + deckPlan(t)!.freight!.open
    }
  } else {
    k.got = t.round
    t.objective = -1
    for (const g of t.crossing!.groups) g.state = 'walking'
    for (const e of living(t, true)) e.alert = true
    if (t.air) {
      letGo(t)
      rouse(t)
      t.wave = t.round + 1
      t.log = 'The door’s open, and the air’s going. Stay close to them.'
      return
    }
    t.log = 'The door’s open. ' + t.crossing!.name + ' are coming out. Keep the way clear.'
  }
}
// Whatever's been knocked down since anybody last looked.
export function tally(t: Tactical, by?: Unit) {
  const k = t.task
  if (k?.kind !== 'smash') return
  const left = k.spots.filter((p) => t.cover.includes(p))
  if (left.length === k.spots.length) return
  if (by && !by.hostile) by.support += k.spots.length - left.length
  k.spots = left
  k.got ||= t.round
  t.log += ' ' + (left.length ? left.length + ' to go.' : 'That’s the lot.')
}
// They're wanted alive. Hurt badly enough, they kneel, and nothing you do after that will kill them.
export const wanted = (t: Tactical, v: Unit) => t.task?.kind === 'take' && v === mark(t)
export const kneels = 0.34
export function spare(t: Tactical, v: Unit) {
  if (!wanted(t, v)) return
  v.hp = Math.max(1, v.hp)
  if (v.yielded || v.hp > v.max * kneels) return
  surrender(t, v)
  v.loose = 0
  t.task!.got ||= t.round
  // That's the drumming stopped, so there's nothing left to be late for.
  t.limit = 0
  if (atHall(t)) {
    rouse(t)
    t.wave ||= t.round + 1
  }
}

export const near = 2
export const crew = 4
// Somebody has to be standing by, and none of them can be close enough to stop it.
export const blockers = (t: Tactical) => living(t, true).filter((e) => distance(e.pos, t.objective, t.field) <= near)
export const working = (t: Tactical) => !blockers(t).length && living(t, false).some((u) => distance(u.pos, t.objective, t.field) <= crew)
export function work(t: Tactical) {
  const k = t.task
  if (k?.kind !== 'hold' || !k.left) return ''
  if (!working(t)) return blockers(t).length ? k.who + ' can’t work with them there' : k.who + ' won’t work alone'
  k.left--
  if (k.people) return bolt(t)
  if (k.left <= 1) k.got ||= t.round
  return k.left ? k.who + ' needs ' + k.left + ' more ' + (k.left > 1 ? 'rounds' : 'round') : k.who + '’s done it'
}

// The whole deck hears the first one. The rest is a race.
function bolt(t: Tactical) {
  const k = t.task!
  if (!k.left) return letOut(t)
  if (k.left === k.rounds! - 1) {
    rouse(t)
    t.wave = t.round + 1
    return 'The first bolt’s back. The whole wreck heard it'
  }
  return k.left + (k.left > 1 ? ' bolts' : ' bolt') + ' to go'
}
function letOut(t: Tactical) {
  const k = t.task!
  k.left = 0
  k.got = t.round
  k.by = t.round + 1 + k.clock!
  t.objective = -1
  for (const g of t.crossing!.groups) g.state = 'walking'
  return 'The door’s open. ' + t.crossing!.name + ' are coming out'
}
const tick = 10
export const seconds = (t: Tactical) => Math.max(0, (t.task!.by! - t.round) * tick)
const step = 3
const makesIt = (t: Tactical, g: { pos: number }) => (wayOut(t, g.pos)?.length ?? 999) <= step * (t.task!.by! - t.round)
export const aboard = (t: Tactical) => (t.crossing?.groups.filter((g) => g.state === 'aboard').length ?? 0) * (t.crossing?.each ?? 0)
// How many got out: whoever's on the ship, and whoever'd have walked to it with nobody left to stop them.
export const gotOut = (t: Tactical) => t.crossing!.groups.filter((g) => g.state === 'aboard' || (!t.task!.gone && !living(t, true).length && crowds(t).includes(g) && makesIt(t, g))).length * t.crossing!.each!
// Once the door's open, nobody can make you stay.
export const canLeave = (t: Tactical) => !!t.task?.clock && !!t.task.got && !taskResult(t)
export function leaveNow(t: Tactical) {
  if (!canLeave(t)) return
  // You can't take it back, so you're asked twice.
  if (t.task!.sure !== t.round) return void (t.task!.sure = t.round)
  t.task!.gone = true
  t.log = 'You cast off with ' + (aboard(t) || 'none') + ' of the nine.'
}

export function taskResult(t: Tactical): '' | 'won' | 'lost' {
  const k = t.task!, quiet = !living(t, true).length && !t.units.some((u) => u.inbound)
  if (k.kind === 'clear') return quiet ? 'won' : ''
  if (k.kind === 'take') return mark(t)?.bound && (!atHall(t) || quiet) ? 'won' : mark(t)?.hp ? '' : 'lost'
  // You go when they're all on, when there's no time left, or when you say so.
  if (k.kind === 'hold' && k.people) return k.got && (k.gone || t.round >= k.by! || !crowds(t).length || (quiet && t.round > k.got + 1 && crowds(t).every((g) => makesIt(t, g)))) ? 'won' : ''
  if (k.kind === 'hold') return k.left <= 0 || quiet ? 'won' : ''
  if (k.kind === 'walk') return !k.got ? '' : t.air && !outAlive(t) ? 'lost' : quiet || !crowds(t).length ? 'won' : ''
  return k.spots.length ? '' : 'won'
}
// Nobody left to stop you, so nobody has to watch you do it.
export function wrapUp(t: Tactical) {
  const k = t.task!
  if (k.kind === 'hold' && k.people) {
    // Nobody left to hold it against. They still have to come out.
    if (!k.got) return void letOut(t)
    for (const g of crowds(t)) if (makesIt(t, g)) g.state = 'aboard'
    k.gone = true
    return
  }
  k.spots = []
  k.got ||= t.round
  if (k.kind === 'walk') for (const g of t.crossing!.groups) if (g.state !== 'taken') g.state = 'aboard'
}

const upper = (s: string) => s[0].toUpperCase() + s.slice(1)
export const boldTitle: Record<TaskKind | 'fetch' | 'switch' | 'kill' | 'chase', string> = {
  clear: 'Clear the deck', take: 'Take them alive', gather: 'Collect', smash: 'Destroy', hold: 'Hold the spot', walk: 'Bring them out',
  fetch: 'Fetch', switch: 'Two switches', kill: 'Kill one target', chase: 'Catch her',
}
// The clerk’s one doesn’t count as a spot until the doors open.
const unfound = (t: Tactical) => t.task!.spots.length + Number(!!t.freight && !t.freight.open)
// What it says at the top of the fight, with the count where there is one.
export function taskGoal(t: Tactical) {
  const k = t.task!, v = mark(t)
  if (k.kind === 'gather' || k.kind === 'smash') return k.goal + ' · ' + (k.total - unfound(t)) + '/' + k.total
  if (k.kind === 'hold' && k.people) return k.got ? 'See them to the ship · ' + seconds(t) + ' seconds' : k.goal + ' · ' + k.left + (k.left === 1 ? ' bolt' : ' bolts')
  if (k.kind === 'hold') return k.goal + ' · ' + k.left + (k.left === 1 ? ' round' : ' rounds')
  if (k.kind === 'walk' && k.got) return t.air?.to === 'tug' ? 'See them to the tug' : 'See them to the ship'
  if (k.kind === 'take' && v?.yielded) return v.bound ? 'Hold on while they come round' : 'Cuff ' + v.name
  if (k.kind === 'clear') return k.goal + ' · ' + (living(t, true).length + t.units.filter((u) => u.inbound).length) + ' left'
  return k.goal
}
export function taskHelp(t: Tactical) {
  const k = t.task!
  if (k.people && k.clock && k.got) return 'The reactor’s going. Keep the Krell off them and they’ll walk out by themselves.'
  if (k.people && k.clock && k.left === k.rounds && !blockers(t).length && !working(t)) return k.help
  if (k.kind === 'hold') return blockers(t).length ? 'Work’s stopped. ' + upper(blockers(t)[0].name) + ' is too close.' : working(t) ? k.help : 'Work’s stopped. Keep somebody within ' + crew + ' tiles of the gold marker.'
  if (t.freight?.open) return 'The clerk’s container is off to the doors, where it’ll get stuck. Stand beside it to take volume three.'
  if (t.air && k.got) return 'Where the air’s gone they only walk beside you. Stand along the way and they’ll go from one of you to the next.'
  if (atHall(t) && k.got) return 'They’re coming to their senses, furthest from the drum first. You don’t have to kill anybody else.'
  return k.help
}
export function taskSteps(t: Tactical, over: boolean): [string, boolean][] {
  const k = t.task!
  const count = k.kind === 'gather' || k.kind === 'smash' ? ' ' + Math.min(k.total, k.total - unfound(t) + (over ? 0 : 1)) + '/' + k.total : ''
  if (k.kind === 'take') return [[k.goal, !!mark(t)?.yielded || over], ['Cuff them', !!mark(t)?.bound || over], ...(atHall(t) && mark(t)?.yielded ? [['Hold on while they come round', over] as [string, boolean]] : [])]
  // Nobody knows about the second half until it comes through the door.
  if (k.clock && !k.got) return [[k.goal, over]]
  if (k.kind === 'walk' || k.clock) return [[k.goal, !!k.got || over], [t.air?.to === 'tug' ? 'See them to the tug' : 'See them to the ship', over]]
  return [[k.goal + count, over]]
}
