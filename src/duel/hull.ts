import { systems, type System } from './combat.ts'

// These are plate offsets in the ship's fixed isometric projection, measured
// from the model-space hardpoint. Never save screen pixels or combat stats.
type Offset = [number, number]
const sites: Record<System, Offset[]>[] = [
  {
    Bridge: [[0,0],[-37,-18],[25,15],[42,-19],[-65,-31],[29,53]],
    Weapons: [[0,0],[48,34],[-35,-27],[85,57],[-22,37],[116,89]],
    Reactor: [[0,0],[29,-33],[-53,-47],[27,26],[-7,-79],[56,-14]],
    Shields: [[0,0],[-39,-28],[32,7],[-6,-63],[-83,-54],[81,16]],
  }, {
    Bridge: [[0,0],[45,27],[-43,14],[-64,-7],[14,39],[57,0]],
    Weapons: [[0,0],[-48,-30],[40,40],[-17,17],[-93,-42],[-34,-51]],
    Reactor: [[0,0],[-42,-8],[-29,45],[17,36],[-3,-43],[-58,68]],
    Shields: [[0,0],[-51,-10],[49,13],[-83,-30],[23,-30],[82,47]],
  },
]
export type Scar = { target: System; weapon: number; index: number; seed: number }
export const scarKey = 'rangers.dead-zone.mantis.plates.v1'
export function readScars(raw: string | null): Scar[] {
  if (!raw) return []
  try {
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return data.slice(-24).filter((s): s is Scar => s && systems.includes(s.target) &&
      [0,1,2].includes(s.weapon) && Number.isInteger(s.index) && s.index >= 0 && s.index < 6 &&
      Number.isSafeInteger(s.seed))
  } catch { return [] }
}
export function nextPlate(scars: Scar[], side: number, target: System) {
  const last = scars.findLast(s => s.target === target)
  return last ? (last.index + 1) % sites[side][target].length : 0
}
export function mark(scars: Scar[], side: number, target: System, weapon: number) {
  const index = nextPlate(scars, side, target)
  const old = scars.findIndex(s => s.target === target && s.index === index)
  if (old !== -1) scars.splice(old, 1)
  const seed = ((scars.at(-1)?.seed ?? (side + 47)) * 1664525 + 1013904223) >>> 0
  const scar = { target, weapon, index, seed }
  scars.push(scar)
  return scar
}
// `slope` is which way her deck runs. See battlefield.ts.
export function offset(side: number, target: System, index: number, slope = 1): Offset {
  const [x, y] = sites[side][target][index]
  return [x, y * slope]
}
