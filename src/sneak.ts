import { fieldWidth } from './battlefield.ts'
import { amongst } from './market.ts'
import { equipEnemy } from './opposition.ts'
import { alarm, camera, camSees, facing } from './brig.ts'
import { knows, offDuty, passes, startRun } from './order.ts'
import { deckPlan, type Late } from './operations.ts'
import { active, approach, covered, distance, flanked, living, plainly, type Tactical, type Unit } from './tactics.ts'

// Nobody knows you're there yet. They walk their rounds until one of them sees you, you open fire,
// or you do something the whole yard would notice.
export type Sneak = {
  // Who walks where, by unit, as tiles in order. They go there and back.
  beats: { unit: number; stops: number[]; at: number }[]
  // Somebody's opened fire. Whatever else you do this turn, they aren't ready for it.
  sprung: boolean
  // The lights are out, and none of them can see as far.
  dim?: boolean
  // Whoever's been shot at with nobody the wiser, this turn (src/drum.ts).
  hurt?: number[]
  // Somebody's making a racket on purpose. The nearest of them goes to look.
  noise?: { at: number; who: number; round: number }
}
export const eyesight = 6
export const glimpse = 3
const dim = 2
export const ambush = 25

// Six squares in the open. Three if you've something between you and them.
export function sees(t: Tactical, e: Unit, p: number) {
  const d = distance(e.pos, p, t.field) + (t.sneak?.dim ? dim : 0)
  if (d > eyesight || !plainly(t, e.pos, p)) return false
  // Four people with shopping are as good as a wall.
  if (d > 1 && amongst(t, p)) return false
  return d <= glimpse || !covered(t, p) || flanked(t, e.pos, p)
}
const lookouts = (t: Tactical) => living(t, true).filter((e) => !e.inbound && !e.suppressed)
// Hask, in a yard full of people dressed like Hask, is another matter.
const spots = (t: Tactical, e: Unit, p: number, u?: Unit) => !offDuty(t, e) && (t.brig ? facing(t, e, p) : passes(t, u) ? knows(t, e, p) : sees(t, e, p))
export const seenBy = (t: Tactical, p: number, u?: Unit) => (t.sneak && !t.sneak.sprung ? lookouts(t).find((e) => spots(t, e, p, u)) ?? (camSees(t, p) ? camera : undefined) : undefined)
// The squares to stay off, as far as anybody in the squad can tell.
export const watched = (t: Tactical, p: number) => !!t.sneak && !t.sneak.sprung && (camSees(t, p) || lookouts(t).some((e) => t.field!.sight.has(e.pos) && spots(t, e, p, active(t))))

export function rouse(t: Tactical) {
  if (!t.sneak) return
  t.sneak = undefined
  startRun(t)
  alarm(t)
  for (const e of living(t, true)) if (!e.inbound) e.alert = true
}
// Where each of them is off to this turn.
export function rounds(t: Tactical) {
  return (t.sneak?.beats ?? []).flatMap((b) => {
    const e = t.units[b.unit]
    if (!e?.hp || e.suppressed || e.yielded) return []
    if (t.order?.sent.includes(b.unit)) return [{ e, to: t.order.bed }]
    const noise = t.sneak!.noise
    if (noise?.who === b.unit && t.round <= noise.round + 1) return [{ e, to: noise.at }]
    if (e.pos === b.stops[b.at]) b.at = (b.at + 1) % b.stops.length
    return [{ e, to: b.stops[b.at] }]
  })
}

const tile = ([x, y]: [number, number]) => y * fieldWidth + x
export const cellOf = (t: Tactical) => {
  const at = deckPlan(t)?.cell
  return at && t.units.some((u) => u.held) ? tile(at) : undefined
}
// The way in to wherever he's locked up. It's on the dock's power, so nobody's opening it from outside.
export const cellDoor = (t: Tactical) => {
  const at = cellOf(t)
  return at === undefined ? undefined : t.field!.doors.find((p) => distance(p, at, t.field) === 1)
}
// Brack kicks the door, and whoever's nearest goes to see what he wants. It's one less for Hask to get past,
// and one more outside when the door opens.
export const canKnock = (t: Tactical) => !!t.sneak && !t.sneak.sprung && cellDoor(t) !== undefined && t.sneak.noise?.round !== t.round
export function knock(t: Tactical) {
  if (!canKnock(t)) return
  const door = cellDoor(t)!, cost = approach(t, door, true)
  const near = lookouts(t).filter((e) => cost.has(e.pos)).sort((a, b) => cost.get(a.pos)! - cost.get(b.pos)!)
  // Whoever's at the door already has stopped listening. It's the next one who comes.
  const e = near.find((x) => distance(x.pos, door, t.field) > 2) ?? near[0]
  if (!e) return
  t.sneak!.noise = { at: door, who: t.units.indexOf(e), round: t.round }
  t.log = 'Brack’s kicking the cell door. ' + e.name + ' is going to look.'
}
// The power's off. One of them goes to see about the lights, and one goes to see about the prisoner.
export function blackout(t: Tactical, board: number, cell: number) {
  if (!t.sneak) return
  t.sneak.dim = true
  t.sneak.noise = undefined
  const left = t.sneak.beats.filter((b) => t.units[b.unit]?.hp)
  for (const at of [cell, board]) {
    const b = left.sort((x, y) => distance(t.units[x.unit].pos, at, t.field) - distance(t.units[y.unit].pos, at, t.field)).shift()
    if (b) Object.assign(b, { stops: [at, b.stops[0]], at: 0 })
  }
}

// The breakers' yard: drones on their rounds, and the cutting crew who turn up when her lights do.
export function setWatch(t: Tactical, beats: Record<string, [number, number][]>, later: Late[], health: number) {
  const foes = t.units.filter((u) => u.hostile)
  t.sneak = {
    sprung: false,
    beats: Object.entries(beats).flatMap(([letter, stops]) => {
      const post = deckPlan(t)!.rows.join('').indexOf(letter), e = foes.find((x) => x.pos === post && x.hp) ?? foes['abcd'.indexOf(letter)]
      return e ? [{ unit: t.units.indexOf(e), stops: [e.pos, ...stops.map(tile)], at: 0 }] : []
    }),
  }
  for (const { name: who, at, slot, letter, force: whose = 'human', late = 0, here, beat } of later) {
    const same = t.units.filter((u) => u.hostile && u.name.split(' I')[0].split(' V')[0] === who).length, name = who + ['', ' II', ' III', ' IV', ' V', ' VI', ' VII'][same]
    const e: Unit = structuredClone(foes[0]), force = t.force
    t.force = whose
    equipEnemy(t, e, slot, letter)
    t.force = force
    Object.assign(e, { name, pos: tile(at), max: health, hp: here ? health : 0, inbound: !here, leader: false, alert: !here, late })
    t.units.push(e)
    if (beat) t.sneak.beats.push({ unit: t.units.length - 1, stops: [e.pos, ...beat.map(tile)], at: 0 })
  }
  t.wave = 0
}
