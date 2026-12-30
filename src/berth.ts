import type { Campaign } from './campaign.ts'
import { fieldCells, fieldWidth, fieldHeight, passable } from './battlefield.ts'
import { active, distance, doorClosed, living, result, spotted, visible, type Tactical, type Unit } from './tactics.ts'
import { breathable, wayTo } from './air.ts'
import { ink, type Frame } from './watch.ts'

// People who need to get to the ship, and a ship that goes when you say so. Nobody shoots at them.
// The panel, the marks on the deck and the walk itself all read this one record.
export type People = {
  // Who they are, for the panel, and where they're hiding, as the plan's drawn.
  name: string
  at: [number, number]
  groups: number
  // From the end of this round, a patrol turns up for every round that anybody's still walking.
  patrol: number
  // And the doors they come in by.
  doors: [number, number][]
  // How far they get in a turn, if it’s a long way.
  stride?: number
}
export type Group = { pos: number; state: 'hiding' | 'walking' | 'held' | 'aboard' | 'taken'; shy: boolean }
export type Crossing = { name: string; door: number; patrol: number; ways: number[]; sent: number; groups: Group[]; each?: number; stride?: number }
export const each = 4
// They've brought their luggage.
const stride = 3
// How near a marine has to be to stop them, and how near they'll go to one.
export const reachOf = 4
const patrols = 3

export function gather(p: People, flipped = false): Crossing {
  const at = ([x, y]: [number, number]) => (flipped ? fieldHeight - 1 - y : y) * fieldWidth + x, pos = at(p.at)
  return { name: p.name, ...(p.stride && { stride: p.stride }), door: pos, patrol: p.patrol, ways: p.doors.map(at), sent: 0, groups: Array.from({ length: p.groups }, () => ({ pos, state: 'hiding', shy: false })) }
}
const many = (t: Tactical) => ['Nobody', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][t.crossing?.each ?? each]
export const onDeck = (g: Group) => g.state === 'walking' || g.state === 'held'
export const crowds = (t: Tactical) => t.crossing?.groups.filter(onDeck) ?? []
const armed = (e: Unit) => e.hostile && !!e.hp && !e.inbound && !e.yielded && !e.bound && !e.suppressed
const covers = (t: Tactical, e: Unit, p: number) => armed(e) && distance(e.pos, p, t.field) <= reachOf && visible(t, e.pos, p)

// The way to the ship from here, through whatever's been opened. Nobody walks over a live cable.
export function wayOut(t: Tactical, from: number, live = t.field!.live, to = wayTo(t)): number[] | undefined {
  // Round the inside to the tug, if there's a way.
  if (t.air?.tug === to && !t.air.outside.has(from) && !live.length) {
    const dry = wayOut(t, from, [...t.air.outside], to)
    if (dry) return dry
  }
  const back = new Map([[from, -1]])
  for (const p of back.keys()) {
    if (p === to) break
    for (const q of [p - 1, p + 1, p - fieldWidth, p + fieldWidth])
      if (q >= 0 && q < fieldCells.length && !back.has(q) && distance(p, q, t.field) === 1 && passable(t.field, p, q) &&
        // Six people who’ve been behind one door this long don't wait for you to open the next.
        (!t.cover.includes(q) || ((!!t.air || !!t.brig) && doorClosed(t, q))) && (!!t.air || !!t.brig || !doorClosed(t, q)) && !live.includes(q)) back.set(q, p)
  }
  if (!back.has(to)) return
  const way: number[] = []
  for (let p = to; p !== from; p = back.get(p)!) way.unshift(p)
  return way
}
// What they'd be saved if somebody broke the generator.
export function shortcut(t: Tactical) {
  const c = t.crossing
  if (!c || !t.field!.live.length || !c.groups.some((g) => g.state === 'hiding' || onDeck(g))) return 0
  const from = crowds(t).map((g) => g.pos).at(-1) ?? c.door
  const now = wayOut(t, from)?.length, then = wayOut(t, from, [])?.length
  return then ? (now ?? then) - then : 0
}
// How far they'd get at the end of this turn, as things stand.
export function nextStep(t: Tactical, g: Group, others = crowds(t)) {
  if (!onDeck(g) || g.shy) return []
  // Held is held until somebody does something about it.
  if (t.units.some((e) => covers(t, e, g.pos) && spotted(t, e.pos))) return []
  const way = wayOut(t, g.pos)?.slice(0, t.crossing!.stride ?? stride) ?? []
  const stop = way.findIndex((p) => t.units.some((e) => spotted(t, e.pos) && covers(t, e, p)))
  if (stop >= 0) way.length = stop
  // Not a step further than there's something to breathe.
  const dry = t.air ? way.findIndex((p) => !breathable(t, p)) : -1
  if (dry >= 0) way.length = dry
  // Standing room only at the ship.
  while (way.length && way.at(-1) !== wayTo(t) && (t.units.some((u) => u.hp && !u.inbound && u.pos === way.at(-1)) || others.some((o) => o !== g && o.pos === way.at(-1)))) way.pop()
  return way
}

export const canUsher = (t: Tactical) => {
  const u = active(t)
  return !t.task && !t.brig && !!t.crossing?.groups.some((g) => g.state === 'hiding') && !!u?.hp && !u.hostile && !!u.ap && !result(t)
}
export function usher(t: Tactical) {
  if (!canUsher(t)) return false
  t.crossing!.groups.find((g) => g.state === 'hiding')!.state = 'walking'
  return true
}
// Something's gone off next to them. They'll want a minute.
export function startle(t: Tactical, cells: Iterable<number>) {
  const hit = new Set(cells)
  for (const g of crowds(t)) if (hit.has(g.pos)) g.shy = true
}
// When you've had your turn, before the other side has theirs. Whoever's nearest goes first.
export function walkOn(t: Tactical) {
  const said: string[] = []
  for (const g of crowds(t).sort((a, b) => (wayOut(t, a.pos)?.length ?? 99) - (wayOut(t, b.pos)?.length ?? 99))) {
    const way = nextStep(t, g)
    g.shy = false
    if (!way.length) continue
    if (t.air || t.brig) for (const p of way) if (doorClosed(t, p)) {
      t.cover = t.cover.filter((x) => x !== p)
      t.walls = t.walls.filter((x) => x !== p)
    }
    g.pos = way.at(-1)!
    g.state = g.pos === wayTo(t) ? 'aboard' : 'walking'
    if (g.state === 'aboard') said.push(many(t) + ' aboard')
  }
  return said
}
// When they've had theirs. One turn to do something about it, and then it's too late.
export function stopThem(t: Tactical) {
  const said: string[] = []
  for (const g of crowds(t)) {
    if (!t.units.some((e) => covers(t, e, g.pos))) g.state = 'walking'
    else if (g.state === 'held') {
      // On a job that's only about them, nobody's marched anywhere. They wait.
      if (t.task) continue
      g.state = 'taken'
      said.push(many(t) + ' of them have been marched off')
    } else {
      g.state = 'held'
      said.push(many(t) + ' of them have been stopped')
    }
  }
  return said
}
// The longer it takes, the more people come to see what's going on.
export function patrol(t: Tactical) {
  const c = t.crossing
  if (!c || t.round < c.patrol || c.sent >= patrols || !crowds(t).length || result(t)) return ''
  const like = t.units.find((u) => u.hostile && u.role === 'Marauder')
  if (!like) return ''
  const pos = c.ways[c.sent % c.ways.length]
  c.sent++
  t.units.push({ ...structuredClone(like), name: 'Patrol', pos, hp: 0, max: Math.ceil(like.max / 2), inbound: true, late: 0, yielded: false, bound: false, suppressed: false, gone: false, arrived: 0, alert: true, kills: 0, wounds: 0 })
  return 'Somebody’s sent a patrol'
}

const onDeckN = (c: Crossing) => c.groups.filter(onDeck).length * (c.each ?? each)
export function peopleText(t: Tactical) {
  const c = t.crossing
  if (!c) return
  const n = (s: Group['state']) => c.groups.filter((g) => g.state === s).length * (c.each ?? each)
  const held = n('held'), walking = c.groups.filter((g) => g.state === 'walking')
  const shut = walking.some((g) => !wayOut(t, g.pos)), waiting = !shut && walking.some((g) => !nextStep(t, g).length)
  const parts = [n('aboard') && n('aboard') + ' aboard', (walking.length || held) && walking.length * (c.each ?? each) + held + ' on the way', n('hiding') && n('hiding') + ' hiding', n('taken') && n('taken') + ' taken'].filter(Boolean)
  if (t.air) return c.name + ' · ' + [n('aboard') && n('aboard') + ' out', onDeckN(c) && onDeckN(c) + ' on the way to ' + (t.air.to === 'tug' ? 'the tug' : 'the ship'), n('taken') && n('taken') + ' lost'].filter(Boolean).join(' · ') +
    (held ? '<br>' + many(t) + ' stopped · pin or drop whoever’s near them' : '') +
    (shut ? '<br>They need a door opening' : waiting ? '<br>Waiting for somebody to walk with' : '')
  const less = shortcut(t)
  return c.name + ' · ' + parts.join(' · ') +
    (less > 2 ? '<br>Break the generator and it’s ' + less + ' tiles shorter' : '') +
    (held ? t.task ? '<br>' + many(t) + ' stopped · pin or drop whoever’s near them' : '<br>Four stopped · pin or drop the marine by turn end, or they’re taken' : '') +
    (shut ? '<br>They need a door opening' : waiting ? '<br>Waiting for a marine to be pinned, or somebody to move' : '') +
    (!t.task && !t.brig && crowds(t).length && c.sent < patrols ? '<br>' + (t.round >= c.patrol ? 'Patrols coming while anybody’s walking' : 'Patrols from round ' + (c.patrol + 1) + ' if anybody’s still walking') : '')
}
export const stopped = (t: Tactical) => crowds(t).some((g) => g.state === 'held')
export const usherTip = (t: Tactical) => 'Four of them set off for the ship, ' + (t.crossing?.stride ?? stride) + ' tiles a turn. They won’t go within ' + reachOf + ' tiles of a marine you can see, unless you’ve pinned them. You leave two rounds after the second clamp, whoever’s aboard.'

// With nobody left to stop them, whoever's set off walks on. Nobody's told the others.
export const saved = (t: Tactical) => {
  const clear = !living(t, true).length
  return t.crossing!.groups.filter((g) => g.state === 'aboard' || (clear && onDeck(g))).length * each
}
export type Berth = { out: number; told: boolean }
export const validBerth = (b: Berth | undefined) => b === undefined || (!!b && [0, 4, 8, 12].includes(b.out) && typeof b.told === 'boolean')
export function settleBerth(g: Campaign, t: Tactical | undefined, won: boolean) {
  const m = g.tale!.watch
  if (!won || !t?.crossing || t.task || !m || m.berth) return
  const out = saved(t)
  m.berth = { out, told: false }
  if (out) ink(g, 'berth-run', out === 12 ? 'All twelve' : out + ' of the twelve', out === 12 ? 'Twelve people came out of a flour store and across the dock. The mess is white. So’s Moth.' : 'You got ' + out + ' of them out of the flour store. They kept looking back at the dock until you couldn’t see it.')
  else ink(g, 'halfway', 'Twelve tickets', 'There were twelve people in Dovi’s flour store. You cast off without them.')
}

// Halfway's gone by the time this comes. Anybody who was still there went with it.
export function berthLetter(g: Campaign) {
  const b = g.tale?.watch?.berth
  if (!b || b.told || g.tale!.mission < 6) return
  if (b.out === 12) return { title: 'Twelve tickets', picture: 'scene-errand', text: [
    'They’ve been waiting on the dock for you since the news about Halfway. All twelve of them, in a line. Somebody’s still got flour in her hair.',
    '“We had a whip-round,” she says. “It’s not for the tickets. We’d all have been at work.”'], button: 'Take it<small>600 CR</small>' }
  if (b.out) return { title: 'Berth nine', picture: 'scene-errand', text: [
    'There are ' + b.out + ' of them on the dock. They heard about Halfway on somebody’s radio.',
    'They’ve got a whip-round for you, and a list of who was still in the flour store. They ask you to take both.'], button: 'Take both<small>' + b.out * 50 + ' CR</small>' }
  return { title: 'Berth nine', picture: 'berth-shut', text: [
    'Juno’s found the passenger list for berth nine. There are twelve names on it.',
    'She’s put them with the rest of Halfway. “They were in the flour store,” she says. “I thought you’d want to know I’d looked.”'], button: 'Leave it with her' }
}
export function readBerth(g: Campaign) {
  const l = berthLetter(g), b = g.tale?.watch?.berth
  if (!l || !b) return false
  b.told = true
  g.credits += b.out * 50
  ink(g, l.picture, l.title, l.text.at(-1)!)
  return true
}
export function berthCoda(g: Campaign): Frame[] {
  const b = g.tale!.watch?.berth
  if (!b) return []
  return [{ act: 12, picture: b.out ? 'bake' : 'berth-shut', title: 'Berth nine', text: b.out === 12 ? 'They opened a bakery, all twelve of them. The cake’s terrible. It’s Dovi’s recipe.' : b.out ? b.out + ' of them opened a bakery. There are twelve aprons on the hooks.' : 'Twelve people had tickets. Sira’s still got the stubs.' }]
}
