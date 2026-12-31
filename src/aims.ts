import type { Battle, Vessel } from './battle.ts'
import { flightTime, stations, type System } from './duel/combat.ts'
import type { Look } from './duel/pictures.ts'

// What a ship fight is for. Without one of these you beat everybody who's there.
//   kill    beat the ones that matter, and the rest go home. `by` is how long you've got
//   take    stop her guns, shields and engines all at once, and don't sink her
//   through get past them. They don't have to be beaten, only slowed down
//   guard   somebody who can't look after themselves. `until` is when they're away
export type Aim =
  | { kind: 'kill'; who: number[]; by?: number }
  | { kind: 'take'; who: number }
  | { kind: 'through'; far: number; to: string; gone: number }
  | { kind: 'guard'; name: string; look: Look; hp: number; max: number; until?: number; cover: number; wait: number }
type Plan =
  | { kind: 'kill'; who: number[]; by?: number; tough?: number }
  | { kind: 'take'; who: number }
  | { kind: 'through'; far: number; to: string }
  | { kind: 'guard'; name: string; look: Look; hp: number; until?: number }
export const plans: Record<string, Plan> = {
  // Get out of the port, past the pickets, into the forge.
  'tale-blockade': { kind: 'through', far: 20, to: 'the lane' },
  'tale-safe': { kind: 'through', far: 25, to: 'Krell space' },
  'tale-siege': { kind: 'through', far: 36, to: 'the forge' },
  // She's got a ledger aboard. They've got three days they can't remember.
  'tale-convoy': { kind: 'take', who: 1 },
  'tale-strays': { kind: 'take', who: 1 },
  // He's only here with his friend. The bailiff's got the paperwork. They follow Clement. The scouts can't see without her.
  'tale-claim': { kind: 'kill', who: [0], tough: 1.15 },
  'tale-water': { kind: 'kill', who: [0], tough: 1 },
  'tale-pilgrims': { kind: 'kill', who: [0], tough: 1.7 },
  'tale-cattle': { kind: 'kill', who: [0], tough: 1.7 },
  // Wray's nearly here, and those two will shoot her.
  'tale-grid': { kind: 'kill', who: [0, 1], by: 56 },
  'tale-marker': { kind: 'guard', name: 'Marker Six', look: 'defence-satellite', hp: 20 },
  'tale-bread': { kind: 'guard', name: 'The bread boats', look: 'synth-hauler', hp: 14 },
  'tale-lamps': { kind: 'guard', name: 'The mail shuttles', look: 'synth-hauler', hp: 14 },
  'tale-escort': { kind: 'guard', name: 'The peace cutter', look: 'directorate-picket', hp: 22, until: 60 },
  'tale-rear': { kind: 'guard', name: 'The slow boats', look: 'synth-hauler', hp: 19, until: 60 },
}
export function setAim(b: Battle, id: string) {
  const p = plans[id]
  if (!p) return
  b.aim = p.kind === 'guard' ? { ...p, max: p.hp, cover: 0, wait: 0 } : p.kind === 'through' ? { ...p, gone: 0 } : p.kind === 'kill' ? { kind: 'kill', who: p.who, by: p.by } : { ...p }
  // The one it's all about is worth a fight to herself.
  if (p.kind === 'take' || (p.kind === 'kill' && !p.by)) for (const i of p.kind === 'take' ? [p.who] : p.who) {
    const e = b.enemies[i], more = p.kind === 'take' ? 1 : p.tough ?? 1
    e.hp = Math.round(e.hp * more)
    e.max = Math.round(e.max * more)
    if (more === 1 ? p.kind === 'take' : more > 1.5) e.cap++
    if (e.shield) e.shield = e.cap
    // Somebody's told her crew what you're after.
    if (p.kind === 'take') for (const r of e.rooms) r.hp = r.max = r.max + 2
  }
  // Kestrel 9 takes the one you came for. In a capture nobody else is careful enough.
  if (p.kind === 'take') {
    b.index = p.who
    b.disable = true
  }
}
// Is this one of the ships it's all about?
export const wanted = (b: Battle, i: number) => b.aim?.kind === 'kill' ? b.aim.who.includes(i) : b.aim?.kind === 'take' && b.aim.who === i
export const mustTake = (b: Battle) => (b.aim?.kind === 'take' ? b.aim.who : -1)
const working = (e: Vessel, name: string) => !e.rooms.find((r) => r.name === name)?.out
export const quiet = ['Guns', 'Shields', 'Engines'] as const
const stopped = (e: Vessel) => quiet.every((name) => !working(e, name))
// Everybody out there who can get in your way: yours, and the ones nobody's keeping busy.
export const blocking = (b: Battle, idle: number[]) => [b.index, ...idle].filter((i) => b.enemies[i].hp > 0 && working(b.enemies[i], 'Engines'))
export const speed = (b: Battle, idle: number[]) =>
  (b.deck.damage[2].kind === 'Fire' ? 0.5 : b.deck.damage[2].kind ? 0.75 : 1) / (1 + 0.45 * blocking(b, idle).length)

export function verdict(b: Battle): '' | 'won' | 'lost' {
  const a = b.aim
  if (!a) return ''
  const all = b.enemies.every((e) => e.hp <= 0)
  if (a.kind === 'kill') return a.who.every((i) => b.enemies[i].hp <= 0) ? 'won' : a.by && b.elapsed >= a.by ? 'lost' : ''
  if (a.kind === 'take') return b.enemies[a.who].captured ? 'won' : b.enemies[a.who].hp <= 0 ? 'lost' : ''
  if (a.kind === 'through') return all || a.gone >= a.far ? 'won' : ''
  return a.hp <= 0 ? 'lost' : all || (!!a.until && b.elapsed >= a.until) ? 'won' : ''
}
export const coverTime = 8, coverWait = 14
export const canCover = (b: Battle) => b.aim?.kind === 'guard' && b.aim.cover <= 0 && b.aim.wait <= 0 && !b.deploying && b.hp > 0 && !verdict(b)
// Park in front of them. Everything meant for them hits you.
export function cover(b: Battle) {
  if (!canCover(b) || b.aim?.kind !== 'guard') return
  b.aim.cover = coverTime
  b.event = 'You’re in front of them. Everything’s coming at you.'
}
export function harm(b: Battle, force: number, from: string) {
  const a = b.aim
  if (a?.kind !== 'guard') return
  a.hp = Math.max(0, a.hp - force)
  b.event = a.hp ? a.name + ' hit by ' + from + '.' : a.name + '. Gone.'
}
export const snipeTime = 8
// `idle` is whoever's got nobody to fight. They don't wait politely.
export function tick(b: Battle, dt: number, idle: number[]) {
  const a = b.aim
  if (!a) return
  if (a.kind === 'through') a.gone = Math.min(a.far, a.gone + dt * speed(b, idle))
  if (a.kind === 'guard') {
    if (!a.cover) a.wait = Math.max(0, a.wait - dt)
    else if (!(a.cover = Math.max(0, a.cover - dt))) a.wait = coverWait
  }
  if (a.kind === 'take' && stopped(b.enemies[a.who])) {
    b.enemies[a.who].captured = true
    b.event = b.enemies[a.who].name + ' has stopped. She’s ours.'
  }
  for (const i of idle) {
    const e = b.enemies[i]
    const before = e.timer
    e.timer -= dt
    const atThem = a.kind === 'guard' && a.cover <= 0
    const target = stations[Math.floor(b.turn + i) % 4] as System
    if (!atThem && b.battery && before > flightTime && e.timer <= flightTime) {
      const shot = { enemy: true, contact: i, slot: 1, target, left: flightTime, miss: false }
      b.battery.d.shots.push(shot)
      b.battery.events.push({ type: 'shot', shot, text: e.name + ' firing' })
    }
    if (e.timer > 0) continue
    e.timer = e.load = snipeTime
    b.turn++
    if (atThem) harm(b, 1, e.name)
    else {
      const kept = b.shield > 0
      if (kept) b.shield--
      else b.hp = Math.max(0, b.hp - 1)
      b.event = e.name + (kept ? ' hit your shields.' : ' hit you while you were busy.')
      b.battery?.events.push({ type: 'impact', shot: { enemy: true, contact: i, slot: 1, target, left: 0, miss: false }, breach: !kept, disabled: false, text: kept ? 'Shield −1' : 'Hit · −1' })
    }
  }
}
const list = (names: string[]) => names.length < 2 ? names[0] ?? '' : names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
const count = ['', 'one', 'two', 'three', 'four', 'five', 'six']
type Clock = (seconds: number) => number
// The job in a line, for the page before and the page after.
export function goal(b: Battle, clock: Clock) {
  const a = b.aim, secs = (n: number) => Math.round(clock(n)) + ' seconds'
  if (b.star) return 'Lose it at the pulsar'
  if (b.flee) return 'Stay alive for ' + secs(b.flee)
  if (b.captureOnly) return 'Take her alive'
  if (!a) return b.enemies.length > 1 ? 'Beat all ' + count[b.enemies.length] : 'Beat her'
  if (a.kind === 'kill') return 'Beat ' + list(a.who.map((i) => b.enemies[i].name)) + (a.by ? ' in ' + secs(a.by) : '')
  if (a.kind === 'take') return 'Take ' + b.enemies[a.who].name + ' in one piece'
  if (a.kind === 'through') return 'Get through to ' + a.to
  return 'Look after ' + a.name.replace(/^The /, 'the ') + (a.until ? ' for ' + secs(a.until) : '')
}
// How you do it.
export function advice(b: Battle) {
  const a = b.aim
  if (b.star) return 'You can only hit it when the star flashes. It can’t see you then, either.'
  if (b.flee) return 'Nothing you’ve got will hurt ' + (b.enemies.length > 1 ? 'them' : 'her') + '.'
  if (b.captureOnly) return 'Stop her weapons and shields, then board her.'
  if (!a) return ''
  if (a.kind === 'kill') return a.by ? 'Wray’s ships arrive then, and those two will shoot them.' : 'The rest will leave when ' + (a.who.length > 1 ? 'they’re' : 'she’s') + ' gone. Until then, anybody you’re not fighting shoots at you.'
  if (a.kind === 'take') return 'Break her weapons, shields and reactor so all three are down at once. Your guns will go easy on the hull.'
  if (a.kind === 'through') return 'You don’t have to beat anybody. Break a ship’s reactor and she can’t get in your way.'
  return 'Anybody you’re not fighting shoots at them. Press Cover to get in front.'
}
// The same thing while it's happening: a label, and how far along it is.
export function status(b: Battle, clock: Clock): { text: string; part: number; bad: boolean } | undefined {
  const a = b.aim, secs = (n: number) => Math.max(1, Math.ceil(clock(n))) + 's'
  if (!a) return
  if (a.kind === 'through') return { text: 'To ' + a.to + ' · ' + Math.floor((100 * a.gone) / a.far) + '%', part: along(b), bad: false }
  if (a.kind === 'guard') return { text: a.name + (a.until ? ' · ' + secs(a.until - b.elapsed) + ' to go' : ''), part: a.hp / a.max, bad: a.hp * 3 <= a.max }
  if (a.kind === 'take') {
    const left = quiet.filter((name) => working(b.enemies[a.who], name))
    return { text: 'Still working: ' + left.map((n) => ({ Guns: 'weapons', Shields: 'shields', Engines: 'reactor' })[n]).join(', '), part: along(b), bad: false }
  }
  const left = a.who.filter((i) => b.enemies[i].hp > 0)
  return a.by ? { text: left.length + (left.length > 1 ? ' guns' : ' gun') + ' left · ' + secs(a.by - b.elapsed), part: along(b), bad: a.by - b.elapsed < 15 } : { text: 'Beat ' + list(left.map((i) => b.enemies[i].name)), part: along(b), bad: false }
}
// How much of it's done, from nothing to one. Whoever you're looking after has a hull instead.
export function along(b: Battle) {
  const a = b.aim
  if (!a) return 0
  if (a.kind === 'through') return a.gone / a.far
  if (a.kind === 'take') return quiet.filter((name) => !working(b.enemies[a.who], name)).length / quiet.length
  if (a.kind === 'kill') return 1 - a.who.reduce((n, i) => n + b.enemies[i].hp / b.enemies[i].max, 0) / a.who.length
  const beaten = 1 - b.enemies.reduce((n, e) => n + e.hp / e.max, 0) / b.enemies.length
  return Math.max(beaten, a.until ? b.elapsed / a.until : 0)
}
// What it says when it's settled and there's still somebody out there.
export function ending(b: Battle) {
  if (b.star) return b.hp > 0 ? 'It’s gone straight past' : ''
  const a = b.aim, won = verdict(b) === 'won'
  if (!a) return ''
  if (a.kind === 'guard') return won ? a.name + '. Away.' : a.name + '. Gone.'
  return !won ? 'Too late' : a.kind === 'through' ? 'You’re through' : a.kind === 'take' ? b.enemies[a.who].name + ' has stopped. She’s ours' : 'The rest are leaving'
}
