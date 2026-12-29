import { fieldWidth } from './battlefield.ts'
import { equipEnemy } from './opposition.ts'
import { covered, distance, flanked, living, visible, type Tactical, type Unit } from './tactics.ts'

// Nobody knows you're there yet. They walk their rounds until one of them sees you, you open fire,
// or you do something the whole yard would notice.
export type Sneak = {
  // Who walks where, by unit, as tiles in order. They go there and back.
  beats: { unit: number; stops: number[]; at: number }[]
  // Somebody's opened fire. Whatever else you do this turn, they aren't ready for it.
  sprung: boolean
}
export const eyesight = 6
export const glimpse = 3
export const ambush = 25

// Six squares in the open. Three if you've something between you and them.
export function sees(t: Tactical, e: Unit, p: number) {
  const d = distance(e.pos, p, t.field)
  if (d > eyesight || !visible(t, e.pos, p)) return false
  return d <= glimpse || !covered(t, p) || flanked(t, e.pos, p)
}
const lookouts = (t: Tactical) => living(t, true).filter((e) => !e.inbound && !e.suppressed)
export const seenBy = (t: Tactical, p: number) => (t.sneak && !t.sneak.sprung ? lookouts(t).find((e) => sees(t, e, p)) : undefined)
// The squares to stay off, as far as anybody in the squad can tell.
export const watched = (t: Tactical, p: number) => !!t.sneak && !t.sneak.sprung && lookouts(t).some((e) => t.field!.sight.has(e.pos) && sees(t, e, p))

export function rouse(t: Tactical) {
  if (!t.sneak) return
  t.sneak = undefined
  for (const e of living(t, true)) if (!e.inbound) e.alert = true
}
// Where each of them is off to this turn.
export function rounds(t: Tactical) {
  return (t.sneak?.beats ?? []).flatMap((b) => {
    const e = t.units[b.unit]
    if (!e?.hp || e.suppressed) return []
    if (e.pos === b.stops[b.at]) b.at = (b.at + 1) % b.stops.length
    return [{ e, to: b.stops[b.at] }]
  })
}

// The breakers' yard: drones on their rounds, and the cutting crew who turn up when her lights do.
export function setWatch(t: Tactical, beats: Record<string, [number, number][]>, later: { name: string; at: [number, number]; slot: number }[], health: number) {
  const tile = ([x, y]: [number, number]) => y * fieldWidth + x
  const foes = t.units.filter((u) => u.hostile)
  t.sneak = {
    sprung: false,
    beats: Object.entries(beats).flatMap(([letter, stops]) => {
      const e = foes['abcd'.indexOf(letter)]
      return e ? [{ unit: t.units.indexOf(e), stops: [e.pos, ...stops.map(tile)], at: 0 }] : []
    }),
  }
  for (const { name, at, slot } of later) {
    const e: Unit = structuredClone(foes[0]), force = t.force
    t.force = 'human'
    equipEnemy(t, e, slot)
    t.force = force
    Object.assign(e, { name, pos: tile(at), max: health, hp: 0, inbound: true, leader: false, alert: true, late: 0 })
    t.units.push(e)
  }
  t.wave = 0
}
