import { fieldCells, fieldHeight, fieldWidth } from './battlefield.ts'
import { crowds, onDeck, type Group } from './berth.ts'
import { living, plainly, distance, result, type Tactical, type Unit } from './tactics.ts'
import type { Campaign } from './campaign.ts'
import type { Tale } from './tale.ts'
import { ink } from './watch.ts'

// What's left of Halfway, and what's left of the air in it. Where there isn't any nobody hears a shot, and
// nobody who hasn't got a suit can take a step unless they're near enough to one of yours to share.
// The panel, the floor, the sentries and the six of them all read this one record.
type Block = [number, number, number, number]
export type AirPlan = {
  // Left, top, right and bottom of whatever's been open to the stars since the first day.
  open: Block[]
  // And whatever goes after that, in order, once the door's been opened.
  parts: { name: string; at: Block[] }[]
  // The other way off, for anybody who'd sooner not cross the open bit.
  tug: [number, number]
}
export type Air = {
  gone: Set<number>
  // What was never any good. Nobody goes to the tug that way.
  outside: Set<number>
  parts: { name: string; cells: number[] }[]
  out: number
  // The round at the end of which the next stretch goes. Nothing goes until the door's open.
  by: number
  tug: number
  to: 'tug' | 'ship'
  // Turns of breath each lot have left, in the order they came out.
  breath: number[]
}
export const lungs = 3
export const hose = 2
const every = 2

export const atAsh = (t: Pick<Tactical, 'plan'>) => t.plan === 'ash'
export function fillAir(plan: AirPlan, groups: number, flipped = false): Air {
  const inside = (list: Block[]) => fieldCells.filter((p) => {
    const x = p % fieldWidth, down = Math.floor(p / fieldWidth), y = flipped ? fieldHeight - 1 - down : down
    return list.some(([l, u, r, d]) => x >= l && x <= r && y >= u && y <= d)
  })
  const [x, y] = plan.tug
  return {
    gone: new Set(inside(plan.open)), outside: new Set(inside(plan.open)), parts: plan.parts.map(({ name, at }) => ({ name, cells: inside(at) })), out: 0, by: 0,
    tug: (flipped ? fieldHeight - 1 - y : y) * fieldWidth + x, to: 'tug', breath: Array(groups).fill(lungs),
  }
}
export const airless = (t: Tactical, p: number) => !!t.air?.gone.has(p)
// Near enough to one of the squad to be on their air.
export const shared = (t: Tactical, p: number) => living(t, false).some((u) => distance(u.pos, p, t.field) <= hose && (u.pos === p || plainly(t, u.pos, p)))
export const breathable = (t: Tactical, p: number) => !airless(t, p) || shared(t, p)
// Where they've been told to go.
export const wayTo = (t: Tactical) => (t.air?.to === 'tug' ? t.air.tug : t.exit)

// The door's holding the last of it in.
export function letGo(t: Tactical) {
  if (t.air) t.air.by = t.round + 2
}
export const nextGone = (t: Tactical) => (t.air?.by ? t.air.parts[t.air.out] : undefined)
export function thin(t: Tactical) {
  const a = t.air, part = nextGone(t)
  if (!a || !part || t.round < a.by || result(t)) return ''
  a.out++
  a.by = t.round + every
  for (const p of part.cells) a.gone.add(p)
  return 'No air in ' + part.name
}
// At the end of the round, for anybody who's been caught out in it.
export function gasp(t: Tactical) {
  const a = t.air, said: string[] = []
  if (!a) return said
  t.crossing!.groups.forEach((g, i) => {
    if (!onDeck(g)) return
    if (breathable(t, g.pos)) return void (a.breath[i] = lungs)
    a.breath[i]--
    if (a.breath[i] > 0) return void said.push('Two of them are holding their breath')
    g.state = 'taken'
    said.push('Two of them have run out of air')
  })
  return said
}
export const breathOf = (t: Tactical, g: Group) => t.air?.breath[t.crossing!.groups.indexOf(g)] ?? lungs
export const choking = (t: Tactical) => (t.air ? crowds(t).filter((g) => !breathable(t, g.pos)) : [])

export const canTurn = (t: Tactical) => !!t.air && !!t.task?.got && !!crowds(t).length && !result(t)
export function turnThem(t: Tactical) {
  if (!canTurn(t)) return false
  t.air!.to = t.air!.to === 'tug' ? 'ship' : 'tug'
  return true
}
export const turnTip = (t: Tactical) => (t.air?.to === 'tug' ? 'Out through the door and across the market. Shorter, but there’s no air at all.' : 'Round to berth eight. Longer, and there’s air until it goes.')

// Both of you have to be out in it. One of them indoors would hear that.
export const soundless = (t: Tactical, u: Unit, v: Unit) => !!t.sneak && !t.sneak.sprung && airless(t, u.pos) && airless(t, v.pos)

export const outAlive = (t: Tactical) => t.crossing!.groups.filter((g) => g.state !== 'taken').length * (t.crossing!.each ?? 0)
export function airText(t: Tactical) {
  const a = t.air
  if (!a) return
  if (!t.task?.got) return 'No air in the market · a shot out there makes no noise<br>The rest goes when you open the door'
  const next = nextGone(t), wait = a.by - t.round, low = choking(t)
  return (low.length ? low.length * 2 + ' holding their breath · ' + ['gone at turn end', 'two turns left', 'three turns left'][Math.min(...low.map((g) => breathOf(t, g))) - 1] + '<br>' : '') +
    (next ? next.name[0].toUpperCase() + next.name.slice(1) + ' loses its air ' + (wait ? wait > 1 ? 'in ' + wait + ' turns' : 'next turn' : 'at turn end') : 'No air anywhere') +
    '<br>Blue squares are on your air · stay within ' + hose
}

export type Six = { out: number }
export const validSix = (s: Six | undefined) => s === undefined || (!!s && [0, 2, 4, 6].includes(s.out))
export function settleSix(g: Campaign, t: Tactical | undefined, won: boolean) {
  const m = g.tale!.watch
  if (!won || !t || !atAsh(t) || !m || m.six) return
  const out = outAlive(t)
  m.six = { out }
  if (out < 6) ink(g, 'halfway-gone', 'Level Four', (out === 4 ? 'Four' : 'Two') + ' of the six came off Level Four. We’d counted the knocks. We went back for the others anyway.')
}
// What Teller says about it afterwards, if it wasn't all of them.
export const fewer = (t: Tale) => {
  const n = t.watch?.six?.out ?? 6
  return n === 6 ? '' : (n === 4 ? 'Four' : 'Two') + ' alive. There were six. Kit’s asked for their names, so he can paint them on the tug.'
}
