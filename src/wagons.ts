import type { Campaign } from './campaign.ts'
import { fieldCells, fieldHeight, fieldWidth } from './battlefield.ts'
import { active, distance, living, result, type Tactical } from './tactics.ts'
import { profiles } from './roster.ts'
import { ink, type Frame } from './watch.ts'

// Open ground with a gun over it, and wagons that go up and down whether you're there or not.
// The panel, the marks on the ground, the shot and where everybody chooses to stand all read this one record.
export type Rails = {
  // Row the rails run along, and first and last column, as the plan's drawn.
  row: number
  from: number
  to: number
  // How many wagons, and how far they go in a round. They start at the near end.
  wagons: number
  step: number
  // First and last column of the open ground.
  open: [number, number]
}
export type Wagons = {
  track: number[]
  cells: number[]
  step: number
  dir: 1 | -1
  open: Set<number>
  // Which way is away from the gun, a row at a time.
  lee: number
  // Whoever's holding them where they are until the next shot's gone. Nobody, usually.
  brake: number
  // For the logbook: who held them with somebody behind them, and how many times a Ranger's been hit.
  waited: number
  hits: number
}

export function couple(r: Rails, flipped = false): Wagons {
  const y = flipped ? fieldHeight - 1 - r.row : r.row
  const track = Array.from({ length: r.to - r.from + 1 }, (_, i) => y * fieldWidth + r.from + i)
  return {
    track, cells: track.slice(0, r.wagons), step: r.step, dir: 1, lee: flipped ? -fieldWidth : fieldWidth, brake: -1, waited: -1, hits: 0,
    open: new Set(fieldCells.filter((p) => p % fieldWidth >= r.open[0] && p % fieldWidth <= r.open[1])),
  }
}
// Anybody can break one, and then it isn't there.
export const rolling = (t: Tactical) => t.wagons?.cells.filter((p) => t.cover.includes(p)) ?? []

// A wagon's tall enough for two. Anything else on the ground is only good for whoever's right behind it.
const sheltered = (t: Tactical, p: number, cells: number[]) => {
  const w = t.wagons!, one = p - w.lee, two = one - w.lee
  return cells.includes(one) || cells.includes(two) || (t.cover.includes(one) && !w.cells.includes(one))
}
const bare = (t: Tactical, p: number, cells: number[]) =>
  !!t.wagons?.open.has(p) && !t.cover.includes(p) && !sheltered(t, p, cells)
// Everywhere that gets hit when you end the turn.
export const raked = (t: Tactical, p: number) => bare(t, p, rolling(t))
// Out of the way because of a wagon, rather than anything else.
export const inLee = (t: Tactical, p: number) => {
  const w = t.wagons, cells = rolling(t)
  return !!w?.open.has(p) && !t.cover.includes(p) && (cells.includes(p - w.lee) || cells.includes(p - 2 * w.lee))
}
export const rakeDamage = (t: Tactical) => (t.detail?.mode === 'Story' ? 1 : 3)

// Where they'll be next turn, if nobody holds them and nobody's stood on the rails.
export function nextStop(t: Tactical) {
  const w = t.wagons, cells = rolling(t)
  if (!w || !cells.length || w.brake >= 0) return cells
  const fits = (dir: number) => cells.every((p) => w.track.includes(p + dir * w.step))
  const dir = fits(w.dir) ? w.dir : -w.dir
  return fits(dir) ? cells.map((p) => p + dir * w.step) : cells
}
// What the other side thinks of ending up there. They can see the wagons as well as you can.
export const dread = (t: Tactical, p: number) => (t.wagons && bare(t, p, nextStop(t)) ? 5 : 0)

export function rake(t: Tactical, hurt: (i: number, damage: number) => void, seen: (pos: number) => boolean) {
  const w = t.wagons
  if (!w) return ''
  const hits: string[] = []
  for (const v of t.units.filter((u) => u.hp && !u.inbound && raked(t, u.pos))) {
    if (!v.hp) continue
    const before = v.hp
    // Lying flat's better than nothing.
    hurt(t.units.indexOf(v), v.guard ? Math.max(0, rakeDamage(t) - 2) : rakeDamage(t))
    if (!v.hostile) w.hits++
    if (!v.hostile || seen(v.pos)) hits.push(v.name + ' −' + (before - v.hp))
  }
  if (w.brake >= 0 && living(t, false).some((u) => u.id !== w.brake && inLee(t, u.pos))) w.waited = w.brake
  return hits.length ? 'The ship fires · ' + hits.join(', ') : ''
}
// Once it's gone quiet. They won't run anybody over, so somebody on the rails stops them too.
export function roll(t: Tactical) {
  const w = t.wagons
  if (!w) return ''
  const cells = rolling(t), next = nextStop(t), held = w.brake >= 0
  w.brake = -1
  w.cells = cells
  if (!cells.length || held) return ''
  const dir = next[0] > cells[0] ? 1 : -1
  const path = new Set(cells.flatMap((p) => Array.from({ length: w.step }, (_, i) => p + dir * (i + 1))))
  if (t.units.some((u) => path.has(u.pos) && (u.hp || !u.hostile) && !u.inbound)) return 'The wagons have stopped. There’s somebody on the rails'
  w.dir = dir
  t.cover = [...t.cover.filter((p) => !cells.includes(p)), ...next]
  w.cells = next
  return ''
}

export function canBrake(t: Tactical) {
  const u = active(t)
  return !!t.wagons && t.wagons.brake < 0 && !!u?.hp && !u.hostile && !!u.ap && !result(t) &&
    (inLee(t, u.pos) || rolling(t).some((p) => distance(u.pos, p, t.field) <= 1))
}
export function brake(t: Tactical) {
  if (!canBrake(t)) return false
  t.wagons!.brake = active(t).id
  return true
}

export const caught = (t: Tactical) => living(t, false).filter((u) => raked(t, u.pos))
export function wagonsText(t: Tactical) {
  if (!t.wagons) return
  const out = caught(t), cells = rolling(t), next = nextStop(t)
  return 'Black ship · fires every turn end · −' + rakeDamage(t) + ' HP in the open' +
    (!cells.length ? '<br>No wagons left · rocks still cover the tile behind them'
      : t.wagons.brake >= 0 ? '<br>Wagons held · they’ll wait there next turn'
      : '<br>Two tiles behind a wagon are safe · then they move ' + t.wagons.step + (next[0] < cells[0] ? ' back' : ' on')) +
    (out.length ? '<br>In the open · ' + out.map((u) => u.name).join(', ') : '')
}
export const brakeTip = 'From beside or behind them. The wagons stay where they are next turn, so somebody can catch up.'

export type Moonlet = { how: 'held' | 'clean' | 'hit'; who: number }
export const validMoonlet = (m: Moonlet | undefined) =>
  m === undefined || (!!m && ['held', 'clean', 'hit'].includes(m.how) && Number.isInteger(m.who) && (m.how === 'held' ? !!profiles[m.who] : m.who === -1))
export function settleWagons(g: Campaign, t: Tactical | undefined, won: boolean) {
  const m = g.tale!.watch, w = t?.wagons
  if (!won || !w || !m || m.moonlet) return
  const how = w.waited >= 0 ? 'held' : w.hits ? 'hit' : 'clean'
  m.moonlet = { how, who: how === 'held' ? w.waited : -1 }
  if (how === 'held') ink(g, 'wagon-run', 'Room for one more', profiles[w.waited].name + ' put the brake on so somebody could catch up. The ice wagons waited, and then they went on up and down. Nobody’s ever told them to stop.')
  else if (how === 'clean') ink(g, 'wagon-run', 'Walking pace', 'Nobody got hit on the moonlet. Nobody’s ever been so pleased to see ice.')
  else ink(g, 'wagon-run', 'Out in the open', 'The ice wagons got across the moonlet without a scratch. You didn’t.')
}
export function wagonsCoda(g: Campaign): Frame[] {
  const m = g.tale!.watch?.moonlet
  if (!m) return []
  const text = m.how === 'held' ? 'There’s a bell on the moonlet now. Ring it, and the wagons wait. It’s got ' + profiles[m.who].name + '’s name on it.'
    : m.how === 'clean' ? 'The ice wagons still go up and down. People ride across on them now. It’s two credits.'
    : 'There’s a sign on the moonlet now. It says “Wait for the wagon”.'
  return [{ act: 12, picture: 'wagon-run', title: 'The ice wagons', text }]
}
