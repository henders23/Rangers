import type { Tactical } from './tactics.ts'

// Taking back a step. It only works if nobody noticed: nothing seen for the first time, nobody woken, nothing trodden on.
// So it can't be used to look round a corner and then not have.
const plain = (_: string, v: unknown) => (v instanceof Set ? { set: [...v] } : v instanceof Map ? { map: [...v] } : v)
// Everything that's allowed to be different after an ordinary walk.
function rest(t: Tactical, who: number) {
  const { log: _log, cues: _cues, selected: _selected, units, field, ...others } = t
  const { sight: _sight, ...ground } = field!
  return JSON.stringify([others, ground, units.map((u, i) => (i === who ? { ...u, pos: 0, ap: 0, struck: false } : u))], plain)
}
export type Step = { who: number; pos: number; ap: number; struck: boolean; selected: number; log: string; sight: number[]; rest: string }
export const before = (t: Tactical): Step => {
  const u = t.units[t.selected]
  return { who: t.selected, pos: u.pos, ap: u.ap, struck: u.struck, selected: t.selected, log: t.log, sight: [...t.field!.sight], rest: rest(t, t.selected) }
}
// `known` is every tile the squad's laid eyes on in this fight, up to the moment before the walk.
export const harmless = (t: Tactical, was: Step, known: Set<number>) =>
  t.units[was.who].pos !== was.pos && [...t.field!.sight].every((p) => known.has(p)) && rest(t, was.who) === was.rest
export function takeBack(t: Tactical, was: Step) {
  const u = t.units[was.who]
  u.pos = was.pos
  u.ap = was.ap
  u.struck = was.struck
  t.selected = was.selected
  t.field!.sight.clear()
  for (const p of was.sight) t.field!.sight.add(p)
  t.log = u.name + ' went back. Nobody saw.'
}
