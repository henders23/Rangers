import { deckPlan } from './operations.ts'
import { fieldCells, fieldHeight, fieldWidth, passable } from './battlefield.ts'
import { active, distance, result, type Tactical } from './tactics.ts'

// A stretch of deck that's about to go. The panel, the striped tiles, the order to shore it up and the
// collapse itself all read this one record, so what you're shown is what happens.
export type Weak = {
  name: string
  // What sets it off, for the panel.
  cause: string
  // Column and row, as the plan's drawn.
  tiles: [number, number][]
  // It starts by itself at the end of this round if nobody has touched the objective. Waiting isn't a way out.
  by: number
  // What it does to anybody who's on it, where it's more than a fall.
  heavy?: number
}
export type Rupture = {
  name: string
  cause: string
  cells: number[]
  by: number
  // The round it goes at the end of. Zero until something starts it.
  falls: number
  state: 'cracked' | 'failing' | 'held' | 'gone'
  heavy?: number
}

export function crack(weak: Weak, flipped = false): Rupture {
  return {
    name: weak.name, cause: weak.cause, by: weak.by, falls: 0, state: 'cracked', ...(weak.heavy && { heavy: weak.heavy }),
    cells: weak.tiles.map(([x, y]) => (flipped ? fieldHeight - 1 - y : y) * fieldWidth + x),
  }
}
// Always the end of the next round, so there's one whole turn to do something about it.
export function startRupture(t: Tactical) {
  const r = t.rupture
  if (r?.state !== 'cracked') return false
  r.state = 'failing'
  r.falls = t.round + 1
  return true
}
export const failing = (t: Tactical) => (t.rupture?.state === 'failing' ? t.rupture : undefined)

export function collapse(t: Tactical) {
  const r = failing(t)
  if (!r) return
  const on = t.units.filter((u) => u.hp && !u.inbound && r.cells.includes(u.pos))
  return {
    ...r,
    now: t.round >= r.falls,
    damage: r.heavy ?? (t.detail?.mode === 'Story' ? 2 : 4),
    // Everybody on it gets thrown clear. Only the ones who aren't braced are hurt.
    on, hurt: on.filter((u) => !u.guard),
  }
}

export function canShore(t: Tactical) {
  const r = failing(t), u = active(t)
  return !!r && !!u?.hp && !u.hostile && !!u.ap && !result(t) && r.cells.some((p) => distance(u.pos, p, t.field) <= 1)
}
export function shore(t: Tactical) {
  if (!canShore(t)) return false
  t.rupture!.state = 'held'
  return true
}

const beside = (p: number) => [
  ...(p % fieldWidth ? [p - 1] : []),
  ...(p % fieldWidth < fieldWidth - 1 ? [p + 1] : []),
  p - fieldWidth, p + fieldWidth,
].filter((q) => q >= 0 && q < fieldCells.length)

// The nearest bit of deck that's still going to be there, walking off the way you'd have walked.
function clear(t: Tactical, from: number, cells: number[], taken: Set<number>) {
  const seen = new Set([from])
  for (const p of seen) {
    if (!cells.includes(p) && !t.cover.includes(p) && !taken.has(p)) return p
    for (const q of beside(p)) if (!seen.has(q) && !t.walls.includes(q) && passable(t.field, p, q)) seen.add(q)
  }
  return from
}

// Takes the deck away and puts everybody and everything that was on it somewhere they can be reached.
// Returns whoever moved. The damage is the caller's job, and comes after this.
export function tear(t: Tactical) {
  const r = failing(t), field = t.field
  if (!r || !field) return []
  const taken = new Set(t.units.filter((u) => (u.hp || u.inbound || !u.hostile) && !r.cells.includes(u.pos)).map((u) => u.pos))
  const moved = t.units.filter((u) => r.cells.includes(u.pos)).map((unit) => {
    const from = unit.pos
    unit.pos = clear(t, from, r.cells, taken)
    taken.add(unit.pos)
    return { unit, from }
  })
  // Whatever somebody dropped there doesn't go out of the window.
  if (r.cells.includes(t.objective)) t.objective = clear(t, t.objective, r.cells, new Set())
  if (t.mortar >= 0 && r.cells.includes(t.mortar)) t.mortar = t.spotter = -1
  field.tanks = field.tanks.filter((p) => !r.cells.includes(p))
  field.live = field.live.filter((p) => !r.cells.includes(p))
  t.cover = t.cover.filter((p) => !r.cells.includes(p))
  t.walls = t.walls.filter((p) => !r.cells.includes(p))
  field.doors = field.doors.filter((p) => !r.cells.includes(p))
  field.gone.push(...r.cells)
  r.state = 'gone'
  return moved
}

// One line for the panel, whatever state it's in.
export const goingText = (t: Tactical) => (t.rupture?.name.endsWith('s') ? ' are' : ' is') + ' giving way.'
export function ruptureText(t: Tactical) {
  const r = t.rupture
  if (!r) return
  const threat = collapse(t)
  if (threat) {
    const crew = threat.on.filter((u) => !u.hostile).map((u) => u.name)
    const caught = threat.heavy ? threat.on.filter((u) => u.hostile && !u.yielded && t.field!.sight.has(u.pos)).length : 0
    if (caught) crew.push(caught + ' of theirs')
    return r.name + (r.name.endsWith('s') ? ' fall ' : ' falls ') + (threat.now ? 'at turn end' : 'end of next round') + ' · −' + threat.damage + ' HP on stripes · ' + (t.slip ? 'get off, or shore up for two rounds' : 'shore them up, brace or go round') +
      (crew.length ? ' · ' + crew.join(', ') : '')
  }
  if (r.state === 'cracked' && t.slip) return r.name + ' cracking · goes next'
  if (r.state === 'cracked') return r.name + ' cracked · ' + r.cause + ' or round ' + (r.by + 1) + ' starts the collapse'
  return r.state === 'gone' ? r.name + (t.slip ? ' gone' : deckPlan(t)?.leap ? ' gone · jump it or go round' : ' gone · go round') : r.name + ' shored up'
}
export const shoreTip = (t: Tactical) => 'From on or beside the striped tiles. ' + (t.slip ? 'It holds until the next floor goes, and then they both do.' : 'They hold for the rest of the fight.')
