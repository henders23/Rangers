import type { Campaign } from './campaign.ts'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { active, distance, living, result, type Tactical, type Unit } from './tactics.ts'
import { profiles } from './roster.ts'
import { ink, type Frame } from './watch.ts'

// The moonlet's ice trains. They go up and down whether you're there or not, before anybody on the other side
// does a thing. Stand on a flat car and you go with them. Stand on the rails and you'll wish you had.
// The rules, the marks on the ground, the panel and the set all read this one record.
export type Lane = {
  // The upper row of the pair the rails run along, where the front car is, and which way it sets off.
  row: number
  at: number
  dir: 1 | -1
  // One letter to a column: o for ice, taller than anybody, and _ for somewhere to stand.
  cars: string
  // The last column there are rails for.
  to?: number
}
export type Rails = { step: number; lanes: Lane[] }
export type Wagons = Rails & {
  // Which one's being held until the end of this turn, and which ones have been so far. None, usually.
  brake: number
  // For the logbook: who held one with somebody on it, and how many times a Ranger's been hit.
  waited: number
  hits: number
}
export const deep = 2

export const couple = (r: Rails, flipped = false): Wagons => ({
  step: r.step, brake: -1, waited: -1, hits: 0,
  lanes: r.lanes.map((l) => ({ ...l, row: flipped ? fieldHeight - deep - l.row : l.row })),
})
const cellsOf = (l: Lane, car: string, at = l.at) => {
  const out: number[] = []
  for (let y = l.row; y < l.row + deep; y++) [...l.cars].forEach((c, i) => {
    if ((!car || c === car) && at + i >= 0 && at + i < fieldWidth) out.push(y * fieldWidth + at + i)
  })
  return out
}
const every = (t: Pick<Tactical, 'wagons'>, car: string) => (t.wagons?.lanes ?? []).flatMap((l) => cellsOf(l, car))
export const iceCells = (w: Wagons) => w.lanes.flatMap((l) => cellsOf(l, 'o'))
export const rolling = (t: Tactical) => every(t, 'o')
export const flats = (t: Tactical) => new Set(every(t, '_'))
export const trackCells = (t: Tactical) => new Set((t.wagons?.lanes ?? []).flatMap((l) => Array.from({ length: deep * ((l.to ?? fieldWidth - 1) + 1) }, (_, i) => (l.row + (i % deep)) * fieldWidth + Math.floor(i / deep))))
// Which train somebody's on.
export const riding = (t: Tactical, p: number) => (t.wagons?.lanes ?? []).findIndex((l) => cellsOf(l, '_').includes(p))
export const riders = (t: Tactical) => living(t, false).filter((u) => riding(t, u.pos) >= 0)

// How far each one goes at the end of this turn. Up as far as the rails go, and then back.
export function shift(w: Wagons, i: number) {
  const l = w.lanes[i], fits = (by: number) => l.at + by >= 0 && l.at + by + l.cars.length - 1 <= (l.to ?? fieldWidth - 1)
  return w.brake === i ? 0 : ([l.dir, -l.dir].map((d) => d * w.step).find(fits) ?? 0)
}
// Where they're going to be, and everything they'll go through on the way.
export function timetable(t: Tactical) {
  const next = new Set<number>(), path = new Set<number>()
  t.wagons?.lanes.forEach((l, i) => {
    const by = shift(t.wagons!, i), way = Math.sign(by)
    for (const p of cellsOf(l, '', l.at + by)) next.add(p)
    for (let d = way; by && d !== by + way; d += way) for (const p of cellsOf(l, '', l.at + d)) path.add(p)
  })
  for (const p of every(t, '')) path.delete(p)
  return { next, path }
}
export const flattened = (t: Tactical) => (t.detail?.mode === 'Story' ? 2 : 4)
export const onRails = (t: Tactical) => {
  const { path } = timetable(t)
  return living(t, false).filter((u) => path.has(u.pos))
}
// They've been standing next to it for eleven years. They know when it's coming, and they don't ride.
export const dread = (t: Tactical, p: number) => (!t.wagons ? 0 : timetable(t).path.has(p) ? 9 : riding(t, p) >= 0 ? 4 : 0)

// Moves everything along. Whoever's on board goes too. Returns whoever was in the way, and where they'd been standing.
export function roll(t: Tactical, free: (u: Unit, p: number) => boolean) {
  const w = t.wagons
  if (!w) return
  const was = new Set(rolling(t)), { path } = timetable(t), on = t.units.map((u) => (u.gone ? -1 : riding(t, u.pos)))
  if (w.brake >= 0 && w.waited >= 0 && !t.units.some((u, i) => !u.hostile && u.hp && u.id !== w.waited && (on[i] === w.brake || distance(u.pos, t.units.find((x) => x.id === w.waited)!.pos, t.field) <= 3))) w.waited = -1
  const by = w.lanes.map((_, i) => shift(w, i)), hit = t.units.filter((u) => path.has(u.pos) && !u.inbound && !u.gone && (u.hp || !u.hostile))
  const rode = t.units.filter((_, i) => on[i] >= 0 && by[on[i]]).map((unit) => ({ unit, from: unit.pos }))
  for (const { unit } of rode) unit.pos += by[on[t.units.indexOf(unit)]]
  w.lanes.forEach((l, i) => {
    if (by[i]) l.dir = by[i] > 0 ? 1 : -1
    l.at += by[i]
  })
  w.brake = -1
  const next = rolling(t)
  t.walls = [...t.walls.filter((p) => !was.has(p)), ...next]
  t.cover = [...t.cover.filter((p) => !was.has(p)), ...next]
  if (t.mortar >= 0 && next.includes(t.mortar)) t.mortar = t.spotter = -1
  const rails = trackCells(t), taken = new Set<number>()
  const struck = hit.map((unit) => {
    const from = unit.pos, x = from % fieldWidth, y = Math.floor(from / fieldWidth), far = (p: number) => Math.abs((p % fieldWidth) - x) + Math.abs(Math.floor(p / fieldWidth) - y)
    // Off to one side, whichever's nearer. Never back on the rails.
    const to = Array.from({ length: fieldWidth * fieldHeight }, (_, p) => p).filter((p) => !rails.has(p) && !taken.has(p) && free(unit, p)).sort((a, b) => far(a) - far(b))[0] ?? from
    unit.pos = to
    taken.add(to)
    if (!unit.hostile && unit.hp) w.hits++
    return { unit, from }
  })
  return { struck, rode }
}

const within = (t: Tactical, u: Unit) => {
  const on = riding(t, u.pos)
  return on >= 0 ? on : t.wagons!.lanes.findIndex((l) => cellsOf(l, '').some((p) => distance(u.pos, p, t.field) <= 1))
}
export function canBrake(t: Tactical) {
  const u = active(t)
  return !!t.wagons && t.wagons.brake < 0 && !!u?.hp && !u.hostile && !!u.ap && !result(t) && within(t, u) >= 0
}
export function brake(t: Tactical) {
  if (!canBrake(t)) return false
  t.wagons!.brake = within(t, active(t))
  // Whether it was for anybody is something for the end of the turn.
  t.wagons!.waited = active(t).id
  return true
}
export function wagonsText(t: Tactical) {
  if (!t.wagons) return
  const out = onRails(t), on = riders(t)
  return (out.length ? 'On the rails, −' + flattened(t) + ' HP · ' + out.map((u) => u.name).join(', ')
    : on.length ? 'Aboard · ' + on.map((u) => u.name).join(', ') + (t.wagons.brake >= 0 ? '' : ' · you’ll go ' + t.wagons.step + ' squares at turn end')
    : 'Trains move ' + t.wagons.step + ' when you end the turn · stand on a flat car to ride') +
    (t.wagons.brake >= 0 ? ' · one’s being held' : '')
}
export const brakeTip = 'From on it or beside it. That train stays where it is this turn, so somebody can catch up.'

export type Moonlet = { how: 'held' | 'clean' | 'hit'; who: number }
export const validMoonlet = (m: Moonlet | undefined) =>
  m === undefined || (!!m && ['held', 'clean', 'hit'].includes(m.how) && Number.isInteger(m.who) && (m.how === 'held' ? !!profiles[m.who] : m.who === -1))
export function settleWagons(g: Campaign, t: Tactical | undefined, won: boolean) {
  const m = g.tale!.watch, w = t?.wagons
  if (!won || !w || !m || m.moonlet) return
  const how = w.waited >= 0 ? 'held' : w.hits ? 'hit' : 'clean'
  m.moonlet = { how, who: how === 'held' ? w.waited : -1 }
  if (how === 'held') ink(g, 'wagon-run', 'Room for one more', profiles[w.waited].name + ' put the brake on so somebody could catch up. The ice train waited, and then it went on up and down. Nobody’s ever told it to stop.')
  else if (how === 'clean') ink(g, 'wagon-run', 'Walking pace', 'Nobody got hit by a train on the moonlet. Nobody’s ever been so pleased to see ice.')
  else ink(g, 'wagon-run', 'Mind the ice', 'The ice trains got across the moonlet without a scratch. You didn’t.')
}
export function wagonsCoda(g: Campaign): Frame[] {
  const m = g.tale!.watch?.moonlet
  if (!m) return []
  const text = m.how === 'held' ? 'There’s a bell on the moonlet now. Ring it, and the train waits. It’s got ' + profiles[m.who].name + '’s name on it.'
    : m.how === 'clean' ? 'The ice trains still go up and down. People ride across on them now. It’s two credits.'
    : 'There’s a sign on the moonlet now. It says “Wait for the train”.'
  return [{ act: 12, picture: 'wagon-run', title: 'The ice trains', text }]
}
