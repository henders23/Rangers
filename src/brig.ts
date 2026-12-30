import type { Campaign } from './campaign.ts'
import { fieldWidth, heightAt, passable } from './battlefield.ts'
import { crowds, onDeck, type Group } from './berth.ts'
import { rouse } from './sneak.ts'
import type { Tale } from './tale.ts'
import { active, approach, covered, distance, doorClosed, flanked, living, plainly, surrender, visible, type Tactical, type Unit } from './tactics.ts'
import { ink } from './watch.ts'

// A Directorate prison ship. Your guns are under your coats, everybody aboard is looking one way or another,
// and there's a desk upstairs that opens the cells: one of them, or all of them.
type Spot = [number, number]
export type Way = 0 | 1 | 2 | 3
export type BrigPlan = {
  desk: Spot
  // Where Cobb is, and his door. Then everybody else, two to a cell, and theirs.
  cobb: Spot
  door: Spot
  cells: { at: Spot; door: Spot }[]
  // Each camera looks one way and then the next.
  cams: { at: Spot; ways: Way[] }[]
}
export type Brig = {
  // quiet: nothing's been opened. ask: somebody's at the desk. one, all: what you said.
  state: 'quiet' | 'ask' | 'one' | 'all'
  // Whether anybody's got one in their hand.
  guns: boolean
  desk: number
  cobb: number
  door: number
  doors: number[]
  cams: { at: number; ways: Way[]; now: number }[]
  dark: boolean
  // Which way each of them's looking, by unit.
  face: Record<number, Way>
  cuffed: number[]
  // The end of the round somebody counts the cells.
  count: number
  // Whoever's got Cobb by the elbow.
  with: number
  home?: true
}
export const steps: Spot[] = [[1, 0], [0, 1], [-1, 0], [0, -1]]
// How far they'd notice you with your hands empty, and with something in them.
export const notice = 5
export const stare = 7
const near = 3, toCount = 9, grab = 4

export const atBrig = (t: Pick<Tactical, 'plan'>) => t.plan === 'brig'
const calm = (t: Tactical) => !!t.brig && !!t.sneak && !t.sneak.sprung
export const holstered = (t: Tactical) => calm(t) && !t.brig!.guns
const at = ([x, y]: Spot) => y * fieldWidth + x

export function setBrig(t: Tactical, plan: BrigPlan) {
  t.limit = 0
  t.casualty = 'Sergeant Cobb'
  t.objective = at(plan.desk)
  t.brig = {
    state: 'quiet', guns: false, desk: at(plan.desk), cobb: at(plan.cobb), door: at(plan.door), doors: plan.cells.map((c) => at(c.door)),
    cams: plan.cams.map((c) => ({ at: at(c.at), ways: c.ways, now: 0 })), dark: false, face: {}, cuffed: [], count: 0, with: -1,
  }
  t.crossing = { name: 'The cells', door: at(plan.cells[0].at), patrol: 99, ways: [], sent: 0, each: 2, stride: 4, groups: plan.cells.map((c) => ({ pos: at(c.at), state: 'hiding', shy: false })) }
  lookAhead(t)
}

// Straight ahead, and as far to each side as it is in front.
const ahead = (from: number, p: number, way: Way) => {
  const dx = p % fieldWidth - from % fieldWidth, dy = Math.floor(p / fieldWidth) - Math.floor(from / fieldWidth), [x, y] = steps[way]
  const on = dx * x + dy * y
  return on > 0 && Math.abs(dx * y - dy * x) <= on
}
function inView(t: Tactical, from: number, way: Way, p: number) {
  const d = distance(from, p, t.field)
  if (d > (t.brig!.guns ? stare : notice) || !ahead(from, p, way) || !plainly(t, from, p)) return false
  return d <= near || !covered(t, p) || flanked(t, from, p)
}
export const wayOf = (t: Tactical, e: Unit) => t.brig?.face[t.units.indexOf(e)] ?? 0
export const facing = (t: Tactical, e: Unit, p: number) => inView(t, e.pos, wayOf(t, e), p)
export const camSees = (t: Tactical, p: number) => !!t.brig && !t.brig.dark && t.brig.cams.some((c) => inView(t, c.at, c.ways[c.now], p))
// And where they'll be looking when you've ended the turn.
export const camNext = (t: Tactical, p: number) => calm(t) && !t.brig!.dark && t.brig!.cams.some((c) => inView(t, c.at, c.ways[(c.now + 1) % c.ways.length], p))
export const camera = { name: 'A camera' } as Unit

// They look where they're about to go. If they aren't going anywhere they look about.
export function lookAhead(t: Tactical) {
  const b = t.brig
  if (!b || !t.sneak) return
  for (const r of t.sneak.beats) {
    const e = t.units[r.unit]
    if (!e?.hp || e.yielded) continue
    const to = r.stops[r.at] === e.pos ? r.stops[(r.at + 1) % r.stops.length] : r.stops[r.at], cost = approach(t, to, true)
    const next = steps.map(([x, y], i) => [cost.get(e.pos + x + y * fieldWidth) ?? 99, i] as const).filter(([, i]) => passable(t.field, e.pos, e.pos + steps[i][0] + steps[i][1] * fieldWidth)).sort((a, c) => a[0] - c[0])[0]
    if (next && next[0] < 99) b.face[r.unit] = next[1] as Way
  }
}
export function pan(t: Tactical) {
  for (const c of t.brig?.cams ?? []) c.now = (c.now + 1) % c.ways.length
}

const level = (t: Tactical, a: number, b: number) => heightAt(t.field, a) === heightAt(t.field, b)
// Somebody on the stairs is in reach from the top and the bottom of them.
const beside = (t: Tactical, u: Unit, p: number) => distance(u.pos, p, t.field) <= 1 && passable(t.field, u.pos, p)
// Somebody who hasn't turned round.
export const cuffable = (t: Tactical, u: Unit | undefined) =>
  calm(t) && u?.hp && u.ap && !u.hostile ? living(t, true).find((e) => !e.inbound && beside(t, u, e.pos) && !facing(t, e, u.pos)) : undefined
export function cuff(t: Tactical, u: Unit) {
  const e = cuffable(t, u)
  if (!e) return
  surrender(t, e)
  e.bound = true
  e.guard = false
  t.brig!.cuffed.push(t.units.indexOf(e))
  t.log = u.name + ' has ' + e.name + ' in their own cuffs. Nobody heard.'
}
// They've got cuffs on and a sock in their mouth, but anybody can see that.
export function found(t: Tactical) {
  if (!calm(t)) return ''
  const them = t.brig!.cuffed.map((i) => t.units[i]).filter((e) => e.hp)
  for (const v of them) {
    const by = living(t, true).find((e) => !e.inbound && facing(t, e, v.pos)) ?? (camSees(t, v.pos) ? camera : undefined)
    if (by) return by.name + ' has found ' + v.name + ' in cuffs. They all know now'
  }
  return ''
}
export function draw(t: Tactical) {
  if (!holstered(t)) return false
  t.brig!.guns = true
  t.log = 'Guns out. They’ll see that from further off.'
  return true
}
// Everybody's heard. There's no sense in keeping a coat buttoned after that.
export function alarm(t: Tactical) {
  if (!t.brig) return
  t.brig.guns = true
  t.brig.count = 0
  t.wave = t.round + 2
}

export const locked = (t: Tactical, p: number) => !!t.brig && doorClosed(t, p) && (p === t.brig.door || t.brig.doors.includes(p))
const unlock = (t: Tactical, doors: number[]) => {
  t.cover = t.cover.filter((p) => !doors.includes(p))
  t.walls = t.walls.filter((p) => !doors.includes(p))
}
export const minder = (t: Tactical) => t.units.find((u) => !u.hostile && u.id === t.brig?.with)

export const asking = (t: Tactical) => t.brig?.state === 'ask'
export function brigPress(t: Tactical, u = active(t)): string {
  const b = t.brig
  if (!b || !u?.hp || !u.ap || u.hostile) return ''
  if (b.state === 'quiet') return beside(t, u, b.desk) ? 'Use the cell desk' : ''
  if (b.state === 'ask') return ''
  const had = minder(t)
  if (!had) return beside(t, u, b.cobb) ? 'Get ' + t.casualty : ''
  if (!had.hp) return u !== had && beside(t, u, had.pos) ? 'Get ' + t.casualty : ''
  if (u !== had || u.pos !== t.exit) return ''
  const left = stillIn(t)
  return 'Leave' + (left ? ' · ' + left + ' still aboard' : '')
}
export function doBrig(t: Tactical) {
  const b = t.brig!, u = active(t), press = brigPress(t, u)
  if (!press) return false
  u.support++
  if (b.state === 'quiet') {
    b.state = 'ask'
    b.dark = true
    t.log = 'One switch for each cell, and one for all of them. The cameras go off as well.'
  } else if (press.startsWith('Get')) {
    b.with = t.carrier = u.id
    t.objective = t.exit
    t.log = u.name + ' has ' + t.casualty + '. Get back to the airlock.'
  } else {
    b.home = true
    t.log = 'You’re away, with ' + t.casualty + '.'
  }
  return true
}
export function openOne(t: Tactical) {
  if (!asking(t)) return false
  const b = t.brig!
  b.state = 'one'
  b.count = calm(t) ? t.round + toCount : 0
  unlock(t, [b.door])
  t.objective = b.cobb
  t.log = t.casualty + '’s door is open. The other cells heard it.'
  return true
}
export function openAll(t: Tactical) {
  if (!asking(t)) return false
  const b = t.brig!
  b.state = 'all'
  unlock(t, [b.door, ...b.doors])
  for (const g of t.crossing!.groups) g.state = 'walking'
  t.objective = b.cobb
  rouse(t)
  // It takes them all a moment. It doesn't take you one.
  for (const u of living(t, false)) u.ap = 2
  t.log = 'Every door on the ship’s open. So’s every eye.'
  return true
}
// Two of them on one of him. It holds him for as long as he takes to get up.
export function rush(t: Tactical) {
  const said: string[] = []
  if (t.brig?.state !== 'all') return said
  for (const g of crowds(t)) {
    if (g.state !== 'walking') continue
    const e = living(t, true).filter((v) => !v.inbound && !v.suppressed && distance(v.pos, g.pos, t.field) <= grab && level(t, v.pos, g.pos) && visible(t, g.pos, v.pos)).sort((a, c) => distance(a.pos, g.pos, t.field) - distance(c.pos, g.pos, t.field))[0]
    if (!e) continue
    e.suppressed = true
    g.shy = true
    said.push('Two of them are sitting on ' + e.name)
  }
  return said
}
export function brigTurn(t: Tactical) {
  const b = t.brig
  if (!b) return ''
  // Somebody has to press something.
  if (b.state === 'ask') b.state = 'quiet'
  if (b.state === 'one' && b.count && t.round >= b.count && calm(t)) return 'They’ve counted the cells. They’re one short'
  return ''
}
export const outOf = (t: Tactical) => {
  const clear = !living(t, true).length && !t.units.some((u) => u.inbound)
  return t.crossing!.groups.filter((g: Group) => g.state === 'aboard' || (clear && onDeck(g))).length * 2
}
export const stillIn = (t: Tactical) => (t.brig?.state === 'all' ? t.crossing!.groups.length * 2 - outOf(t) : 0)
export const brigResult = (t: Tactical): '' | 'won' => (t.brig!.home ? 'won' : '')

export function brigGoal(t: Tactical) {
  const b = t.brig!
  return b.state === 'quiet' ? 'Get to the cell desk' : b.state === 'ask' ? 'Open the cells' : !minder(t)?.hp ? 'Get ' + t.casualty : 'Get ' + t.casualty + ' home'
}
export function brigHelp(t: Tactical) {
  const b = t.brig!
  if (b.state === 'quiet') return calm(t) ? 'They see what’s in front of them. Come up behind one and you can cuff them.' : 'The desk’s upstairs, at the gold marker. It opens the cells.'
  if (b.state === 'ask') return 'You’ve got until the end of the turn.'
  if (!minder(t)?.hp) return minder(t) ? 'Stand next to ' + minder(t)!.name + ' to take over.' : t.casualty + '’s at the gold marker.'
  return minder(t)!.name + ' has to leave by the green airlock.' + (b.state === 'all' ? ' Wait for the others if you can.' : '')
}
export function brigText(t: Tactical) {
  const b = t.brig
  if (!b) return
  if (b.state === 'ask') return '<span>One cell · Quiet, until they count<br>Every cell · Twelve more people, and everybody knows</span>'
  if (calm(t) && b.count) return '<span>They count the cells ' + (b.count > t.round ? 'in ' + (b.count - t.round + 1) + ' turns' : 'when you end the turn') + '</span>'
  if (b.state !== 'quiet' || !calm(t)) return
  const e = cuffable(t, active(t))
  return e ? '<span>' + e.name + ' hasn’t turned round</span>' : b.guns ? '<span>Guns out · They can see you from ' + stare + ' squares</span>' : undefined
}
export const oneTip = 'Only his door opens. Nobody notices until they count the cells.'
export const allTip = 'Twelve other people come out with him. They’ll fight the warders, and the whole ship knows.'
export const drawTip = 'Free. You can shoot, and the first shot’s a surprise. They notice you from further off.'

// What you did about the other twelve.
export type Cells = { end: 'one' | 'all'; out: number }
export const validCells = (s: Cells | undefined) => s === undefined || (!!s && ['one', 'all'].includes(s.end) && [0, 2, 4, 6, 8, 10, 12].includes(s.out))
export function settleBrig(g: Campaign, t: Tactical | undefined, won: boolean) {
  const m = g.tale!.watch
  // It's the same ship whoever you've come for, but it's only this story once.
  if (!won || !t?.brig || t.casualty !== 'Sergeant Cobb' || !m || m.cells) return
  const out = t.brig.state === 'all' ? outOf(t) : 0
  m.cells = { end: t.brig.state === 'all' ? 'all' : 'one', out }
  ink(g, 'scene-prisoners', 'Lost Property', m.cells.end === 'one' ? 'We opened one door. There were six more. They’d heard it, and they didn’t shout.' : out === 12 ? 'We opened every door. Twelve people and a sergeant came home with us, and he made them line up.' : out ? 'We opened every door. ' + out + ' of the twelve got as far as the ship.' : 'We opened every door. None of the twelve got as far as the ship.')
}
export const cellsLine = (t: Tale) => {
  const s = t.watch?.cells
  return !s ? '' : s.end === 'one' ? 'He asked who else was coming. I said nobody. He hasn’t had his tea.' : s.out === 12 ? 'He says you’re all under arrest. Then he asked what thirteen people wanted for tea.' : s.out ? 'He’s counted them twice. He knows all their names, and who isn’t here.' : 'He won’t sit down. He says there were twelve of them.'
}

// What's being looked at this minute by anybody the squad knows about, and what a camera turns to next.
export function eyes(t: Tactical, cells: number[]) {
  const now: number[] = [], next: number[] = []
  if (!calm(t)) return { now, next }
  const them = living(t, true).filter((e) => !e.inbound && !e.suppressed && t.field!.sight.has(e.pos))
  for (const p of cells) {
    if (t.cover.includes(p)) continue
    if (camSees(t, p) || them.some((e) => facing(t, e, p))) now.push(p)
    else if (camNext(t, p)) next.push(p)
  }
  return { now, next }
}
// Every door with bars on it: the ones the desk opens, and the two nobody's in.
export const isGate = (t: Tactical, p: number) => atBrig(t) && !!t.field?.doors.includes(p) && (p === t.brig?.door || [6, 14].includes(Math.floor(p / fieldWidth)) && [8, 12, 16, 20].includes(p % fieldWidth))
