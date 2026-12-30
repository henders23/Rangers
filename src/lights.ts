import type { Campaign } from './campaign.ts'
import { fieldCells, fieldHeight, fieldWidth } from './battlefield.ts'
import { active, distance, living, result, type Tactical, type Unit } from './tactics.ts'
import { coldOnes } from './risen.ts'
import { ink } from './watch.ts'

// Lights that go out behind you, a stretch at a time. The panel, the dimmed tiles, who can see whom and
// what the other side goes looking for all read this one record.
export type Wiring = {
  // What sets it off, for the panel.
  cause: string
  // First row and last, in the order they go.
  parts: { name: string; from: number; to: number }[]
  // Left, top, right and bottom of anywhere that never had a light on it.
  black?: [number, number, number, number]
  // Column and row of the fuse box, as the plan's drawn.
  box: [number, number]
  // They start going by themselves at the end of this round. Waiting isn't a way out.
  by: number
}
export type Lights = {
  cause: string
  parts: { name: string; cells: number[] }[]
  box: number
  by: number
  state: 'steady' | 'failing' | 'held'
  // How many stretches have gone.
  out: number
  dark: Set<number>
  // Whoever's made a noise since they were last left alone, and whoever's used up their quiet step.
  loud: Set<number>
  stepped: Set<number>
  // Where the last noise came from.
  heard: number
}
// How far anybody can see somebody who's standing in the dark and keeping quiet.
export const candle = 4

export function wire(w: Wiring, flipped = false): Lights {
  const [x, y] = w.box, row = (p: number) => (flipped ? fieldHeight - 1 - Math.floor(p / fieldWidth) : Math.floor(p / fieldWidth)), [l, u, r, d] = w.black ?? [0, 0, -1, -1]
  return {
    cause: w.cause, by: w.by, state: 'steady', out: 0, dark: new Set(fieldCells.filter((p) => p % fieldWidth >= l && p % fieldWidth <= r && row(p) >= u && row(p) <= d)), loud: new Set(), stepped: new Set(), heard: -1,
    parts: w.parts.map(({ name, from, to }) => ({ name, cells: fieldCells.filter((p) => row(p) >= from && row(p) <= to) })),
    box: (flipped ? fieldHeight - 1 - y : y) * fieldWidth + x,
  }
}
export function startLights(t: Tactical) {
  if (t.lights?.state !== 'steady') return false
  t.lights.state = 'failing'
  return true
}
// The stretch that goes at the end of this round.
export const nextOut = (t: Tactical) => (t.lights?.state === 'failing' ? t.lights.parts[t.lights.out] : undefined)

// In the dark, not making a noise. The same for them as for you.
export const quiet = (t: Tactical, u: Unit) => !!t.lights?.dark.has(u.pos) && !t.lights.loud.has(t.units.indexOf(u))
export function unlit(t: Tactical, from: number, to: number) {
  const l = t.lights
  if (!l?.dark.has(to) || distance(from, to, t.field) <= candle) return false
  return !t.units.some((u, i) => u.hp && !u.inbound && u.pos === to && l.loud.has(i))
}
// Whether somebody at this spot could find them at all, wall or no wall.
export const findable = (t: Tactical, from: number, u: Unit) => !quiet(t, u) || distance(from, u.pos, t.field) <= candle

export function noise(t: Tactical, u: Unit) {
  if (!t.lights) return
  t.lights.loud.add(t.units.indexOf(u))
  if (!u.hostile) t.lights.heard = u.pos
}
// One quiet move each. Going twice as far, or going twice, is running.
export function footsteps(t: Tactical, u: Unit, far: boolean) {
  const l = t.lights, i = t.units.indexOf(u)
  if (!l) return
  if (far || l.stepped.has(i)) noise(t, u)
  l.stepped.add(i)
}
// Their noise lasts until you've had your turn, and yours until they've had theirs.
export function hush(t: Tactical, hostile: boolean) {
  const l = t.lights
  if (!l) return
  t.units.forEach((u, i) => {
    if (u.hostile !== hostile) return
    l.loud.delete(i)
    l.stepped.delete(i)
  })
}
// End of the round. Says what went, if anything did.
export function dim(t: Tactical) {
  const l = t.lights
  if (!l || result(t)) return ''
  if (t.round >= l.by) startLights(t)
  const part = nextOut(t)
  if (!part) return ''
  l.out++
  for (const p of part.cells) l.dark.add(p)
  // They know where you were when they could last see you.
  const last = living(t, false).find((u) => u.id === t.carrier) ?? living(t, false)[0]
  if (last) l.heard = last.pos
  return part.name + ' goes dark.'
}
// Marked from the start, so somebody can be left there before the tape's lifted.
export const fuseBox = (t: Tactical) => (t.lights?.state === 'steady' || nextOut(t) ? t.lights!.box : -1)
export function canMend(t: Tactical) {
  const u = active(t)
  return !!nextOut(t) && !!u?.hp && !u.hostile && !!u.ap && !result(t) && distance(u.pos, t.lights!.box, t.field) <= 1
}
export function mend(t: Tactical) {
  if (!canMend(t)) return false
  t.lights!.state = 'held'
  return true
}

export function lightsText(t: Tactical) {
  const l = t.lights
  if (!l) return
  const next = nextOut(t)
  const still = living(t, false).filter((u) => quiet(t, u)).map((u) => u.name)
  const rule = l.out ? '<br>In the dark · one move, no shots, and nothing past ' + candle + ' tiles finds you' + (still.length ? '<br>Keeping quiet · ' + still.join(', ') : '') : ''
  if (l.state === 'steady') return 'Lights unsteady · ' + l.cause + ' or round ' + (l.by + 1) + ' puts them out · fuse box marked blue'
  if (l.state === 'held') return 'Lights held' + rule
  return (next ? next.name + ' goes dark at turn end' + (coldOnes(t).length ? ' · red rings get up' : '') + '<br>Blue fuse box saves what’s left' : 'All dark') + rule
}
export const mendTip = 'Whatever’s still lit stays lit for the rest of the fight.'

export function settleLights(g: Campaign, t: Tactical | undefined, won: boolean) {
  const l = t?.lights
  if (!won || !l || l.state === 'steady' || !g.tale!.watch) return
  const held = l.state === 'held'
  if (held && l.out < l.parts.length) ink(g, 'switch', 'Somebody left a light on', 'You mended the fuse at Post Forty on the way out. As far as anybody knows, it’s still on.')
  else if (l.out) ink(g, 'ladder', 'Out by feel', 'The lights went out behind you, one stretch at a time. Nobody spoke until the ramp was up.')
}
