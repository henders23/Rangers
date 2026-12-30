import { fieldHeight, fieldWidth } from './battlefield.ts'
import { living, type Tactical, type Unit } from './tactics.ts'

// A hold where the cargo sorts itself. The containers go along their rails every time you end a turn, before
// anybody on the other side does a thing, so what matters is where they'll be and not where they are.
// The rules, the outlines on the floor, the panel and the set all read this one record.
export type FreightPlan = {
  // How far they go in a turn.
  step: number
  // The upper row of each pair of rails, which way they set off, and each container on it by its left end and length.
  lanes: { row: number; dir: 1 | -1; boxes: [at: number, long: number][] }[]
  // The one with somebody in it. It stays shut, and where it is, until the rest is done.
  clerk: { lane: number; at: number; long: number }
  // What's said when the doors go.
  open: string
}
export type Box = { at: number; long: number; clerk?: true }
export type Freight = { step: number; lanes: { row: number; dir: 1 | -1; boxes: Box[] }[]; open: boolean; hurt: number }
// Rails come in pairs.
export const deep = 2

export function load({ step, lanes, clerk }: FreightPlan): Freight {
  return {
    step, open: false, hurt: 0,
    lanes: lanes.map(({ row, dir, boxes }, i) => ({
      row, dir, boxes: [...(i === clerk.lane ? [{ at: clerk.at, long: clerk.long, clerk: true as const }] : []), ...boxes.map(([at, long]) => ({ at, long }))],
    })),
  }
}
const cellsOf = (row: number, b: Box, at = b.at) => {
  const out: number[] = []
  for (let y = row; y < row + deep; y++) for (let x = Math.max(0, at); x < Math.min(fieldWidth, at + b.long); x++) out.push(y * fieldWidth + x)
  return out
}
export const boxCells = (f: Freight) => f.lanes.flatMap(({ row, boxes }) => boxes.flatMap((b) => cellsOf(row, b)))
export const contained = (t: Tactical) => new Set(t.freight ? boxCells(t.freight) : [])
export const railCells = (t: Tactical) => new Set((t.freight?.lanes ?? []).flatMap(({ row }) => cellsOf(row, { at: 0, long: fieldWidth })))

// How far each one goes at the end of this turn: up and down until the doors open, and then only out.
// The clerk's is too long for the ramp, so it goes as far as the doors and stays there.
export function shift(f: Freight, lane: Freight['lanes'][number]): (b: Box) => number {
  if (f.open) return (b) => (b.clerk ? Math.max(0, Math.min(f.step, fieldWidth - b.long - b.at)) : f.step)
  const loose = lane.boxes.filter((b) => !b.clerk), from = lane.boxes.filter((b) => b.clerk).reduce((n, b) => Math.max(n, b.at + b.long), 0)
  const fits = (by: number) => loose.every((b) => b.at + by >= from && b.at + b.long + by <= fieldWidth)
  const by = [lane.dir, -lane.dir].map((d) => d * f.step).find(fits) ?? 0
  return (b) => (b.clerk ? 0 : by)
}
// Where they're going to be, and everything they'll go through on the way.
export function ahead(f: Freight) {
  const next = new Set<number>(), path = new Set<number>()
  for (const lane of f.lanes) {
    const by = shift(f, lane)
    for (const b of lane.boxes) {
      const d = by(b)
      for (const p of cellsOf(lane.row, b, b.at + d)) next.add(p)
      for (let i = Math.sign(d); i !== d + Math.sign(d) && d; i += Math.sign(d)) for (const p of cellsOf(lane.row, b, b.at + i)) path.add(p)
    }
  }
  for (const p of boxCells(f)) path.delete(p)
  return { next, path }
}
export const coming = (t: Tactical) => (t.freight ? ahead(t.freight).path : new Set<number>())
export const crush = (t: Tactical) => (t.detail?.mode === 'Story' ? 2 : 4)
export const inTheWay = (t: Tactical) => {
  const path = coming(t)
  return living(t, false).filter((u) => path.has(u.pos))
}
// The other side can read a timetable. They work here.
export const loath = (t: Tactical, p: number) => (coming(t).has(p) ? 9 : 0)

export const clerkCells = (t: Tactical) => {
  const lane = t.freight?.lanes.find((l) => l.boxes.some((b) => b.clerk)), b = lane?.boxes.find((x) => x.clerk)
  return lane && b ? cellsOf(lane.row, b) : []
}
// Somewhere to put the marker. Anywhere along the side of it will do to knock on.
export const clerkSpot = (t: Tactical) => {
  const cells = clerkCells(t)
  return cells[Math.floor(cells.length / 4)] ?? -1
}

// Moves everything along. Returns whoever was in the way, already out of it, and where they were standing.
export function trundle(t: Tactical, free: (u: Unit, p: number) => boolean) {
  const f = t.freight
  if (!f) return []
  const was = contained(t), { next, path } = ahead(f)
  for (const lane of f.lanes) {
    const by = shift(f, lane), d = by({ at: 0, long: 1 })
    if (!f.open && d) lane.dir = d > 0 ? 1 : -1
    for (const b of lane.boxes) b.at += by(b)
    lane.boxes = lane.boxes.filter((b) => b.at < fieldWidth)
  }
  t.walls = [...t.walls.filter((p) => !was.has(p)), ...next]
  t.cover = [...t.cover.filter((p) => !was.has(p)), ...next]
  if (t.task && f.open && t.task.spots.length) t.objective = (t.task.spots = [clerkSpot(t)])[0]
  if (t.mortar >= 0 && next.has(t.mortar)) t.mortar = t.spotter = -1
  const rails = railCells(t), taken = new Set<number>()
  return t.units.filter((u) => path.has(u.pos) && !u.inbound && !u.gone && (u.hp || !u.hostile)).map((unit) => {
    const from = unit.pos, x = from % fieldWidth
    // Off to one side, whichever's nearer. Never back on the rails.
    const to = Array.from({ length: fieldWidth * fieldHeight }, (_, p) => p).filter((p) => !rails.has(p) && !taken.has(p) && free(unit, p))
      .sort((a, b) => Math.abs(a % fieldWidth - x) + Math.abs(Math.floor(a / fieldWidth) - Math.floor(from / fieldWidth)) - Math.abs(b % fieldWidth - x) - Math.abs(Math.floor(b / fieldWidth) - Math.floor(from / fieldWidth)))[0] ?? from
    unit.pos = to
    taken.add(to)
    if (!unit.hostile && unit.hp) f.hurt++
    return { unit, from }
  })
}
// The first two volumes are what it takes to be seen.
export function openDoors(t: Tactical) {
  const f = t.freight
  if (!f || f.open) return false
  f.open = true
  for (const lane of f.lanes) lane.dir = 1
  t.task!.spots = [clerkSpot(t)]
  t.objective = t.task!.spots[0]
  return true
}

export function freightText(t: Tactical) {
  const f = t.freight
  if (!f) return
  const crew = inTheWay(t).map((u) => u.name), left = f.lanes.reduce((n, l) => n + l.boxes.filter((b) => !b.clerk).length, 0)
  return (f.open ? 'Hold doors open · ' + (left ? left + (left > 1 ? ' containers' : ' container') + ' still to go' : 'the cargo’s gone') : 'Containers move ' + f.step + ' when you end the turn') +
    (crew.length ? ' · In the way, −' + crush(t) + ' HP · ' + crew.join(', ') : '')
}
