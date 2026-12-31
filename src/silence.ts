import type { Campaign } from './campaign.ts'
import { fieldCells, fieldWidth, heightAt, passable } from './battlefield.ts'
import { missed } from './dovi.ts'
import { silent } from './hollis.ts'
import { deckPlan } from './operations.ts'
import { profiles } from './roster.ts'
import { distance, living, result, spotted, type Tactical, type Unit } from './tactics.ts'
import type { Tale } from './tale.ts'
import { ink } from './watch.ts'

// Inside the Harvester. The doors go in twos, one open and one shut, and they only change places when nobody's
// looking at the open one. And somebody's calling: everybody who ever called for help and didn't get any is in
// here, and they've picked whoever's furthest from their friends.
export type Pair = { open: [number, number][]; shut: [number, number][] }
export type Doorway = { open: number[]; shut: number[] }
export type Call = { at: number; who: string; done: boolean }
export type Calling = { call: number; unit: number }
export const atHeart = (t: Pick<Tactical, 'plan'>) => !!deckPlan(t)?.pairs

const cell = ([x, y]: [number, number]) => y * fieldWidth + x
export const pairsOf = (pairs: Pair[]): Doorway[] => pairs.map((p) => ({ open: p.open.map(cell), shut: p.shut.map(cell) }))
export const shutCells = (t: Tactical) => new Set((t.doorways ?? []).flatMap((d) => d.shut))
// Whoever's standing in it is holding it open, whichever side they're on.
const stoodIn = (t: Tactical, d: Doorway) => t.units.some((u) => (u.hp || (!u.hostile && !u.gone)) && !u.inbound && [...d.open, ...d.shut].includes(u.pos))
export const lookedAt = (t: Tactical, d: Doorway) => d.open.some((p) => spotted(t, p))
export const willSwap = (t: Tactical, d: Doorway) => !lookedAt(t, d) && !stoodIn(t, d)
function swap(t: Tactical, d: Doorway) {
  const { open, shut } = d
  t.walls = [...t.walls.filter((p) => !shut.includes(p)), ...open]
  t.cover = [...t.cover.filter((p) => !shut.includes(p)), ...open]
  d.open = shut
  d.shut = open
}
export function moveDoors(t: Tactical) {
  const go = (t.doorways ?? []).filter((d) => willSwap(t, d))
  for (const d of go) swap(t, d)
  return go.length
}

// The one in the first wall's been open since they got here, and now it isn't.
export const adrift = (t: Tactical) => !!t.doorways?.[0] && t.doorways[0].shut.join() === deckPlan(t)!.pairs![0].open.map(cell).join()

// ---- The voices ----
export const unanswered = (t: Tactical) => (t.calls ?? []).filter((c) => !c.done)
const next = (t: Tactical, a: number, b: number) => distance(a, b, t.field) <= 1
export const answerable = (t: Tactical, u: Unit | undefined) =>
  u?.hp && u.ap && !u.hostile && !result(t) ? unanswered(t).find((c) => next(t, u.pos, c.at) && heightAt(t.field, u.pos) === heightAt(t.field, c.at)) : undefined
const said: Record<string, string> = {
  Vance: 'We know about Forty, sir. It’s all right.',
  'Post Forty': 'We’re late, Forty. But we heard you.',
  Dovi: 'It’s Kestrel 9, Dovi. We’re ringing you back.',
  Halfway: 'Halfway, this is Kestrel 9. We hear you.',
  Hollis: 'Good evening, Marker Six. This is Kestrel 9.',
  Rusk: 'We should’ve come back for you, Captain Rusk.',
  'Redline-9': 'Redline-9, we hear you. All nine of you.',
}
export const reply = (who: string) => said[who] ?? 'We’ve got you. You can stop shouting now.'
export function answer(t: Tactical, u: Unit) {
  const c = answerable(t, u)
  if (!c) return
  c.done = true
  if (t.calling && t.calls![t.calling.call] === c) t.calling = undefined
  // It lives on them. One fewer, and there's one less of it to go round.
  t.hosts = Math.max(0, t.hosts - 1)
  t.log = u.name + ' answers. “' + reply(c.who) + '” ' + c.who + ' has stopped calling.'
}
// Everybody who's still got a reason to call. The nearest to home first.
export function callersFor(t: Partial<Pick<Tale, 'lost' | 'pods' | 'choice' | 'watch'>>) {
  const lost = (t.lost ?? []).map((i) => profiles[i].name).reverse()
  return [...lost.slice(0, 1), 'Vance', ...(missed(t) ? ['Dovi'] : []), ...(silent(t) ? ['Hollis'] : []), ...(t.choice === 'left' ? ['Redline-9'] : []), ...(t.pods === 'pushed' ? ['Rusk'] : []), ...lost.slice(1, 2), 'Post Forty', 'Halfway'].slice(0, 3)
}

// Whoever's furthest from anybody else, if they're further than an arm's length.
const alone = (t: Tactical, u: Unit) => Math.min(99, ...living(t, false).filter((v) => v !== u).map((v) => distance(u.pos, v.pos, t.field)))
export const held = (t: Tactical, u: Unit) => u.guard || alone(t, u) <= 1
export function pickCall(t: Tactical) {
  t.calling = undefined
  const calls = unanswered(t)
  if (!calls.length || t.round < 2) return
  const u = living(t, false).filter((v) => alone(t, v) > 1).sort((a, b) => alone(t, b) - alone(t, a) || a.hp - b.hp)[0]
  if (!u) return
  const c = calls.sort((a, b) => distance(u.pos, a.at, t.field) - distance(u.pos, b.at, t.field))[0]
  t.calling = { call: t.calls!.indexOf(c), unit: t.units.indexOf(u) }
}
export const pull = 5
// Where they'd end up, with the doors as they'll be once those have finished moving.
export function wander(t: Tactical) {
  const c = t.calling, u = c && t.units[c.unit], call = c && t.calls![c.call]
  if (!u?.hp || !call || call.done || held(t, u)) return
  const flips = t.doorways!.filter((d) => willSwap(t, d)), now = new Set(flips.flatMap((d) => d.shut)), later = new Set(flips.flatMap((d) => d.open))
  const taken = new Set(t.units.filter((x) => x !== u && (x.hp || !x.hostile) && !x.gone && !x.inbound).map((x) => x.pos))
  const wall = (p: number) => later.has(p) || (t.cover.includes(p) && !now.has(p))
  const far = new Map([[call.at, 0]])
  for (const [p, d] of far) for (const q of beside(p)) if (!far.has(q) && !wall(q) && !taken.has(q) && (p === call.at ? heightAt(t.field, p) === heightAt(t.field, q) : passable(t.field, p, q))) far.set(q, d + 1)
  const route: number[] = []
  for (let at = u.pos; route.length < pull && (far.get(at) ?? 0) > 1;) {
    const to = beside(at).filter((q) => far.get(q) === far.get(at)! - 1)[0]
    if (to === undefined) break
    route.push(to)
    at = to
  }
  // Nobody stops halfway up a flight of stairs.
  while (route.length && t.field!.steps.includes(route.at(-1)!)) route.pop()
  return route.length ? { u, call, route } : undefined
}
const beside = (p: number) => [...(p % fieldWidth ? [p - 1] : []), ...(p % fieldWidth < fieldWidth - 1 ? [p + 1] : []), p - fieldWidth, p + fieldWidth].filter((q) => q >= 0 && q < fieldCells.length)

// One line each for the panel.
export function callText(t: Tactical) {
  if (!t.calls) return
  const c = t.calling, u = c && t.units[c.unit], who = c && t.calls[c.call].who
  if (u?.hp && who && !held(t, u)) return who + ' is calling ' + u.name + ' · stay close, or brace'
  if (u?.hp && who) return who + ' is calling ' + u.name + ' · staying put'
  const left = unanswered(t)
  return left.length ? left.map((x) => x.who).join(', ') + ' · nobody’s answered ' + (left.length > 1 ? 'them' : 'yet') : 'Everybody’s been answered'
}
export function doorText(t: Tactical) {
  if (!t.doorways) return
  const go = t.doorways.filter((d) => willSwap(t, d)).length, kept = t.doorways.length - go
  return 'Doors move when nobody’s looking · ' + (kept ? kept + ' held by looking at ' + (kept > 1 ? 'them' : 'it') : 'none held')
}

// Who got an answer goes in the story, and stays quiet in the last room.
export const validAnswered = (a: string[] | undefined) => a === undefined || (Array.isArray(a) && a.length <= 3 && a.every((x) => typeof x === 'string' && x.length < 60))
export function settleCalls(g: Campaign, t: Tactical | undefined, won: boolean) {
  const w = g.tale!.watch
  if (!won || !w || !t?.calls || t.holding || w.answered) return
  const done = t.calls.filter((c) => c.done).map((c) => c.who)
  w.answered = done
  if (done.length) ink(g, 'scene-voices', 'Somebody answered', 'On the way in we stopped and answered ' + (done.length > 1 ? done.slice(0, -1).join(', ') + ' and ' + done.at(-1) : done[0]) + '. ' + (done.length > 2 ? 'It was very quiet after that.' : 'The rest were still calling.'))
}
