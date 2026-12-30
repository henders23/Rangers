import type { Battle, Vessel } from './battle.ts'
import { advance, flightTime, newDuel, stations, type Duel, type Event, type System } from './duel/combat.ts'
import type { Scar } from './duel/hull.ts'
import type { Look } from './duel/pictures.ts'
import { mustTake, wanted } from './aims.ts'

// Fights with more than two ships in them. Everybody fights one ship at a time:
// Kestrel 9 has the full gunnery console, and each friend runs a duel of her own
// alongside. Whoever's left over on the other side waits for somebody to be free.
// `owed` is a choice she only turns up for. `why` says who she is and what she's doing here.
export type Friend = { name: string; look: Look; hull: number; pace: number; why: string; owed?: string }
export const barge: Friend = { name: 'Just Married', look: 'directorate-picket', hull: 36, pace: 1.05, why: 'The bride’s father. We towed his daughter to her wedding.' }
export type Ally = Friend & {
  // Which enemy she's fighting. Nobody means she's helping Kestrel 9.
  foe: number
  d: Duel
  events: Event[]
  scars: Scar[]
  // Seconds until she next puts a round into whatever you're fighting.
  relief: number
}
export const kestrel = -1
export const afloat = (a: Ally) => a.d.us.hull > 0
const reliefTime = 5
const aims: (System | null)[] = ['Weapons', 'Shields', 'Reactor', null]
// How quickly each kind of ship gets her shots off at one of your friends.
const foePace: Partial<Record<Vessel['model'], number>> = { raider: 0.95, machine: 0.85, alien: 1.1 }

function face(a: Pick<Ally, 'hull' | 'pace' | 'd'>, e: Vessel): Duel {
  const d = newDuel()
  // She brings what's left of her from the last one.
  d.us = structuredClone(a.d.us)
  if (e.plan) d.plan = { ...e.plan }
  Object.assign(d.them, { hull: e.hp, max: e.max, shields: Math.min(4, e.shield) })
  stations.forEach((k, i) => (d.them.parts[k].hp = e.rooms[i]?.out ? 0 : 3))
  d.locks = [...aims]
  // Prioritise repairs under focused fire. Use ion against the class's counter.
  if (d.plan?.role === 'Destroyer') d.priority = 'Weapons'
  if (d.plan) d.locks[3] = d.plan.role === 'Destroyer' ? 'Weapons' : d.plan.role === 'Corvette' || d.plan.role === 'Battleship' ? 'Reactor' : 'Bridge'
  d.pace = [a.pace, foePace[e.model] ?? 1]
  d.started = true
  d.paused = false
  return d
}
export function join(b: Battle, friends: Friend[], gentle = false) {
  b.paired = true
  b.deploying = true
  // They used to come at you all together, so the ones at the back came on small ships.
  // Now that each of them gets a fight to herself, she needs to be worth one.
  b.enemies.forEach((e, i) => {
    const more = gentle ? (i ? 1.2 : 1) : i > 1 ? 1.2 : i ? 1.5 : 1.05
    e.hp = Math.round(e.hp * more)
    e.max = Math.round(e.max * more)
    e.cap = Math.max(2, e.cap)
    if (e.shield) e.shield = e.cap
  })
  b.queue = b.enemies.map((_, i) => i)
  b.wing = friends.map((f): Ally => {
    const d = newDuel()
    d.us.hull = d.us.max = f.hull
    return { ...f, foe: kestrel, d, events: [], scars: [], relief: reliefTime }
  })
  // Sensible enough to press the button straight away: you take the first, they take the rest.
  const rest = b.queue.filter((i) => i !== b.index)
  b.wing.forEach((a, n) => { a.foe = rest[n] ?? kestrel })
}
export const foeOf = (b: Battle, ship: number) => ship === kestrel ? b.index : b.wing[ship]?.foe ?? kestrel
export const holder = (b: Battle, foe: number) =>
  foe === b.index ? kestrel : b.wing.findIndex((a) => a.foe === foe && afloat(a))
// Nobody's fighting these yet, in the order they'll be dealt with.
export const waiting = (b: Battle) =>
  b.queue.filter((i) => b.enemies[i].hp > 0 && i !== b.index && !b.wing.some((a) => a.foe === i && afloat(a)))

// Send one of yours at one of theirs. If somebody already had her, they swap.
export function send(b: Battle, ship: number, foe: number) {
  if (!b.deploying || !b.enemies[foe] || (ship !== kestrel && !b.wing[ship])) return
  const mine = foeOf(b, ship)
  if (mine === foe || (ship === kestrel ? b.index : foe) === mustTake(b)) return
  const other = b.wing.findIndex((a) => a.foe === foe)
  if (other >= 0) b.wing[other].foe = mine
  // Kestrel 9 always has somebody in front of her.
  else if (foe === b.index) {
    const spare = mine < 0 ? waiting(b)[0] : mine
    if (spare === undefined) return
    b.index = spare
  }
  if (ship === kestrel) b.index = foe
  else b.wing[ship].foe = foe
}
export function begin(b: Battle) {
  if (!b.deploying) return
  b.deploying = false
  for (const a of b.wing) if (a.foe >= 0) a.d = face(a, b.enemies[a.foe])
}
// What she'd have left at the end of it, as a share of a whole ship. Nothing means she loses.
export function odds(a: Pick<Ally, 'hull' | 'pace' | 'd'>, e: Vessel) {
  const d = face(a, e)
  advance(d, 240)
  return d.result === 'Victory' ? d.us.hull / d.us.max : 0
}

// Put what's happened to her back where the rest of the battle can see it.
function report(a: Ally, e: Vessel) {
  e.plan = a.d.plan
  e.hp = a.d.them.hull
  e.shield = Math.min(e.cap, a.d.them.shields)
  stations.forEach((k, i) => {
    const r = e.rooms[i]
    if (!r) return
    r.hp = Math.round((r.max * a.d.them.parts[k].hp) / 3)
    r.out = !r.hp
  })
}
function ready(e: Vessel) {
  Object.assign(e, { big: false, incoming: false, timer: 4, load: 4, to: 'p' })
}
// Kestrel 9's opponent has gone. The next one's whoever is waiting, or else whoever a friend is busy with.
export function relieve(b: Battle) {
  const queue = waiting(b), next = queue.find((i) => wanted(b, i)) ?? queue[0]
  if (next !== undefined) return take(b, next)
  const friend = b.wing.find((a) => a.foe >= 0 && afloat(a) && b.enemies[a.foe].hp > 0)
  if (!friend) return
  const foe = friend.foe
  report(friend, b.enemies[foe])
  friend.foe = kestrel
  friend.relief = reliefTime
  take(b, foe)
}
function take(b: Battle, foe: number) {
  b.index = foe
  ready(b.enemies[foe])
}
function free(b: Battle, a: Ally) {
  const next = waiting(b)[0]
  a.foe = next ?? kestrel
  a.relief = reliefTime
  if (next !== undefined) a.d = face(a, b.enemies[next])
}
export function runWing(b: Battle, dt: number) {
  for (const [n, a] of b.wing.entries()) {
    if (!afloat(a)) continue
    if (a.foe === kestrel) {
      if (waiting(b).length) free(b, a)
      else if ((a.relief -= dt) <= 0 && b.enemies[b.index].hp > 0) {
        a.relief = reliefTime
        const shot = { friend: n, contact: b.index, enemy: false, slot: 1, target: 'Weapons' as System, left: flightTime, miss: false }
        b.battery!.d.shots.push(shot)
        b.battery!.events.push({ type: 'shot', shot, text: a.name + ' firing' })
      }
      continue
    }
    const e = b.enemies[a.foe]
    a.events.push(...advance(a.d, dt))
    report(a, e)
    if (a.d.result === 'Victory') {
      b.news = { kind: 'won', who: a.name, foe: e.name }
      free(b, a)
    } else if (a.d.result === 'Defeat') {
      b.news = { kind: 'lost', who: a.name, foe: e.name }
      // She's still out there, and she's coming for you.
      a.foe = kestrel
      ready(e)
    }
  }
}
