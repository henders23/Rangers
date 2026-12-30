import { atHall, callable, muffled, witness } from '../src/drum.ts'
import { sees, watched } from '../src/sneak.ts'
import { aidable, wounded } from '../src/bleeding.ts'
import { mustTake } from '../src/aims.ts'
import { goesOn, liftHere, onward } from '../src/onward.ts'
import { failing } from '../src/rupture.ts'
import { timetable } from '../src/wagons.ts'
import { loud, steady } from '../src/shout.ts'
import { wander } from '../src/silence.ts'
import { airless, shared, wayTo } from '../src/air.ts'
import { Hask, answering, canSend, holder, orrun, takeIt, turnDown } from '../src/order.ts'
import { canUsher, crowds, stopped, wayOut } from '../src/berth.ts'
import { handovers } from '../src/finale.ts'
import { begin } from '../src/wing.ts'
import { aim, canDodge, evade, focus, gunOrder, locking, outcome, step, type Battle } from '../src/battle.ts'
import { pairThreat } from '../src/spotting.ts'
import { chasing, kitThreat } from '../src/crane.ts'
import { blockers, mark, wanted } from '../src/tasks.ts'
import { canShore } from '../src/rupture.ts'
import { fieldCells, fieldWidth, passable } from '../src/battlefield.ts'
import { clerkCells, coming } from '../src/freight.ts'
import { act, paths, shotDamage, canSuppress, pairOrder, promiseOrders, active, adrift, canAid, helper, canOpen, canBreak, canTake, canSecure, canStrike, chance, covered, distance, doorClosed, endTurn, living, moves, result, spotted, type Tactical } from '../src/tactics.ts'

export function dice(seed: number) {
  let state = seed + 1
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32
}
// How far every tile is from a goal, for somebody who's prepared to open doors.
export function walk(t: Tactical, goal: number) {
  const cover = new Set(t.cover)
  // A container's got two long sides, and either will do.
  const far = new Map((clerkCells(t).includes(goal) ? clerkCells(t) : [goal]).map((p) => [p, 0]))
  for (const [p, d] of far)
    for (const q of [p - 1, p + 1, p - fieldWidth, p + fieldWidth])
      if (q >= 0 && q < fieldCells.length && !far.has(q) && distance(p, q, t.field) === 1 && (!cover.has(q) || doorClosed(t, q) && q !== t.order?.bolted) && passable(t.field, p, q)) far.set(q, d + 1)
  return far
}
// Where a job that isn't a parcel or a switch wants somebody to be.
function taskWay(t: Tactical) {
  const k = t.task!, u = active(t), near = (list: number[]) => list.sort((a, b) => distance(u.pos, a, t.field) - distance(u.pos, b, t.field))[0]
  const foe = near(living(t, true).filter((v) => !v.inbound).map((v) => v.pos))
  if (k.kind === 'take' && !mark(t)!.bound) return mark(t)!.pos
  if (k.spots.length) return near(k.spots.slice())
  if (k.kind === 'hold' && !(k.clock && k.got)) return distance(u.pos, t.objective, t.field) > 3 ? t.objective : blockers(t)[0]?.pos ?? u.pos
  if (k.kind === 'walk' && !k.got) return t.objective
  // Between the people and whoever's nearest to them, or whoever's left.
  if (k.kind === 'walk' || k.clock) return near(living(t, true).filter((v) => !v.inbound && crowds(t).some((g) => distance(g.pos, v.pos, t.field) < 7)).map((v) => v.pos)) ?? foe ?? t.exit
  return foe ?? near(t.units.filter((v) => v.inbound).map((v) => v.pos)) ?? t.exit
}
// A squad that knows its job and isn't clever about it: shoot what's there, stay near cover, get on.
export function sortie(t: Tactical, random: () => number, rounds = 40, teamwork = false, kind: boolean | 'walk' = false, careful = false, stay = false) {
  while (!result(t) && t.round < rounds) {
    for (let guard = 0; guard < 40 && !result(t); guard++) {
      const free = t.units.filter((u) => !u.hostile && u.hp && u.ap)
      // Whoever's carrying goes first, and everybody else gets out of the way.
      t.selected = t.units.indexOf(free.find((u) => u.id === t.carrier) ?? free[0])
      if (t.selected < 0) break
      const u = active(t), foes = living(t, true).filter((v) => !v.inbound && spotted(t, v.pos))
      // Somebody's bleeding: whoever's nearest goes, and the others keep shooting.
      const help = aidable(t)[0], hurt = wounded(t).filter((v) => v.until > 0)[0]
      if (help) {
        act(t, 'save', t.units.indexOf(help), random)
        continue
      }
      if (hurt) {
        const far = walk(t, hurt.pos), here = far.get(u.pos) ?? 99, to = moves(t, u).sort((a, b) => (far.get(a) ?? 99) - (far.get(b) ?? 99))[0]
        const nearest = free.every((x) => (far.get(x.pos) ?? 99) >= here)
        if (nearest && foes.length < 3 && here > 1 && here < 8 && to !== undefined && (far.get(to) ?? 99) < here) {
          act(t, 'move', to, random)
          continue
        }
      }
      // Get them moving once there's a way through, and don't leave while they're walking.
      if (kind === true && canUsher(t) && wayOut(t, t.crossing!.door)) {
        act(t, 'usher', 0, random)
        continue
      }
      // Somebody has to let them out first.
      const shut = kind === true && canUsher(t) && u.id === free.find((x) => x.id !== t.carrier)?.id && t.field!.doors.filter((p) => doorClosed(t, p)).sort((a, b) => distance(a, t.crossing!.door) - distance(b, t.crossing!.door))[0]
      if (shut && distance(shut, t.crossing!.door) < 6 && !foes.length) {
        const far = walk(t, shut), to = moves(t, u).sort((a, b) => (far.get(a) ?? 99) - (far.get(b) ?? 99))[0]
        if (canOpen(t, shut)) act(t, 'open', shut, random)
        else if (to !== undefined && (far.get(to) ?? 99) < (far.get(u.pos) ?? 99)) act(t, 'move', to, random)
        else u.ap = 0
        continue
      }
      // Hask strolls in and has a word. The rest wait by the wall, and he answers when they're all where they're going.
      if (t.order && t.sneak) {
        if (answering(t)) {
          (stay ? takeIt : turnDown)(t)
          continue
        }
        if (canSecure(t)) {
          act(t, 'secure', 0, random)
          continue
        }
        if (u.id === Hask || !free.some((x) => x.id === Hask) && !living(t, false).some((x) => x.id === Hask)) {
          if (canSend(t, u)) {
            act(t, 'deck', 0, random)
            continue
          }
          const far = walk(t, orrun(t).pos), ways = paths(t, u), here = far.get(u.pos) ?? 99
          const door = t.field!.doors.find((p) => canOpen(t, p) && (far.get(p) ?? 99) < here)
          if (door !== undefined) {
            act(t, 'open', door, random)
            continue
          }
          const to = moves(t, u).filter((p) => (far.get(p) ?? 99) < here && ways.get(p)!.every((q) => !watched(t, q)) && !t.field!.steps.includes(p)).sort((a, b) => far.get(a)! - far.get(b)!)[0]
          if (to === undefined) u.ap = 0
          else act(t, 'move', to, random)
          continue
        }
        // Everybody else gets as far as the back of the house, if they can do it without being seen.
        const far = walk(t, 5 * fieldWidth + 8), ways = paths(t, u)
        const to = moves(t, u).filter((p) => t.order!.sent.length > 1 && u.ap > 1 && (far.get(p) ?? 99) < (far.get(u.pos) ?? 99) && ways.get(p)!.every((q) => !watched(t, q))).sort((a, b) => far.get(a)! - far.get(b)!)[0]
        if (to === undefined) u.ap = 0
        else act(t, 'move', to, random)
        continue
      }
      // He's running. Keep his head down if you can't put him down.
      const him = t.order?.state === 'run' ? foes.find((v) => v.leader) : undefined
      if (him && !him.suppressed && canSuppress(t, him) && free.length < 3) {
        act(t, 'suppress', t.units.indexOf(him), random)
        continue
      }
      if (him && chance(t, u, him) >= 35) {
        act(t, 'shoot', t.units.indexOf(him), random)
        continue
      }
      // Whoever's got the paper runs. If there's a fire, and it's near, somebody puts their hand in it.
      if (t.order && canSecure(t)) {
        act(t, 'secure', 0, random)
        continue
      }
      if (holder(t) === u && t.order!.state === 'deal') {
        const far = walk(t, t.exit), here = far.get(u.pos) ?? 99, to = moves(t, u).filter((p) => (far.get(p) ?? 99) < here).sort((a, b) => far.get(a)! - far.get(b)!)[0]
        const door = t.field!.doors.find((p) => canOpen(t, p) && (far.get(p) ?? 99) < here)
        if (door !== undefined || to !== undefined) {
          act(t, door !== undefined ? 'open' : 'move', door ?? to, random)
          continue
        }
      }
      const leaving = kind === true && t.crossing && t.recorder < 0 && t.round < 18 && crowds(t).some((g) => (wayOut(t, g.pos)?.length ?? 99) > 10)
      if (kind === true && stopped(t)) {
        const gun = foes.filter((v) => !v.suppressed && canSuppress(t, v) && crowds(t).some((g) => distance(v.pos, g.pos, t.field) <= 4))[0]
        if (gun) {
          act(t, 'suppress', t.units.indexOf(gun), random)
          continue
        }
      }
      // Six people without a suit between them: doors first, and then somebody next to whoever's furthest behind.
      if (t.air && t.task!.got && !(u.ap === 2 && foes.some((v) => chance(t, u, v) >= 55 && crowds(t).some((g) => distance(v.pos, g.pos, t.field) < 6)))) {
        const lot = crowds(t), far = walk(t, wayTo(t)), first = lot.sort((a, b) => (far.get(a.pos) ?? 99) - (far.get(b.pos) ?? 99))[0]
        const shut = first && t.field!.doors.filter((p) => doorClosed(t, p) && (far.get(p) ?? 99) < (far.get(first.pos) ?? 99) && walk(t, first.pos).get(p)! + far.get(p)! <= far.get(first.pos)! + 2)
        const near = (goal: number) => {
          const way = walk(t, goal), to = moves(t, u).sort((a, b) => (way.get(a) ?? 99) - (way.get(b) ?? 99))[0]
          return to !== undefined && (way.get(to) ?? 99) < (way.get(u.pos) ?? 99) ? to : undefined
        }
        const door = shut?.sort((a, b) => distance(u.pos, a, t.field) - distance(u.pos, b, t.field))[0]
        if (door !== undefined && canOpen(t, door)) {
          act(t, 'open', door, random)
          continue
        }
        const alone = lot.find((g) => !shared(t, g.pos) && airless(t, g.pos)), goal = alone?.pos ?? (door !== undefined && free.length > 3 ? door : undefined), to = goal === undefined ? undefined : near(goal)
        if (to !== undefined) {
          act(t, 'move', to, random)
          continue
        }
      }
      // Nor stand in front of a container, or a train.
      const path = t.wagons ? timetable(t).path : coming(t)
      const bad = (p: number) => path.has(p) ? 12 : 0
      // It's about to shout. Down on one knee, unless the job's right there.
      if (careful && loud(t) && u.ap === 1 && !canSecure(t) && !steady(t, u) && !path.has(u.pos)) {
        act(t, 'guard', 0, random)
        if (u.guard) continue
      }
      // Somebody's calling them, and there's nobody near enough to hang on to.
      if (careful && u.ap === 1 && wander(t)?.u === u && !canSecure(t)) {
        act(t, 'guard', 0, random)
        if (u.guard) continue
      }
      if (path.size && u.ap === 1 && path.has(u.pos) && !canSecure(t)) {
        const goal = taskWay(t), far = walk(t, goal)
        const best = moves(t, u).filter((p) => !path.has(p)).sort((a, b) => (far.get(a) ?? 99) - (far.get(b) ?? 99))[0]
        if (best !== undefined) {
          act(t, 'move', best, random)
          continue
        }
      }
      // Off anything that would kill them, before the last of the turn's gone.
      const heavy = failing(t)
      if (heavy?.heavy && u.ap === 1 && t.round >= heavy.falls && heavy.cells.includes(u.pos)) {
        const from = walk(t, u.pos), to = moves(t, u).filter((p) => !heavy.cells.includes(p)).sort((a, b) => from.get(a)! - from.get(b)!)[0]
        if (to !== undefined) {
          act(t, 'move', to, random)
          continue
        }
      }
      // One of them holds the lever for the rest.
      const s = t.slip, up = s && living(t, false), nearest = up && (() => { const far = walk(t, s.lever); return [...up].sort((a, b) => (far.get(a.pos) ?? 99) - (far.get(b.pos) ?? 99))[0] })()
      const last = s && liftHere(t) && up!.length === 1, onLever = !!s && nearest === u && !last
      // Nor stand about on a floor that's going.
      if (s && failing(t)?.cells.includes(u.pos)) {
        const far = walk(t, onLever ? s.lever : t.objective), to = moves(t, u).filter((p) => (far.get(p) ?? 99) < (far.get(u.pos) ?? 99)).sort((a, b) => far.get(a)! - far.get(b)!)[0]
        if (to !== undefined) {
          act(t, 'move', to, random)
          continue
        }
      }
      if (onLever && u.pos === s.lever) {
        const v = foes.map((v) => [chance(t, u, v), v] as const).sort((a, b) => b[0] - a[0])[0]
        const was = u.ap
        act(t, v?.[0] >= 30 ? 'shoot' : 'watch', v ? t.units.indexOf(v[1]) : 0, random)
        if (u.ap === was) u.ap = 0
        continue
      }
      if (canSecure(t) && !leaving && !(t.air && t.round < 24 && foes.some((v) => distance(v.pos, t.objective, t.field) < 6))) {
        act(t, 'secure', 0, random)
        continue
      }
      // In a chase, whoever's running comes first.
      const first = (v: (typeof foes)[number], odds: number) => Number(teamwork && chasing(t) && v.role === 'Adjuster' && odds >= 40)
      const target = foes.map((v) => [chance(t, u, v), v] as const).sort((a, b) => first(b[1], b[0]) - first(a[1], a[0]) || b[0] - a[0] || a[1].hp - b[1].hp)[0]
      const close = foes.find((v) => canStrike(t, v))
      // Cuffs on whoever you came for, and a round into whatever you came to break.
      const caught = t.task && t.units.findIndex((v) => wanted(t, v) && canTake(t, v))
      if (caught !== undefined && caught >= 0) {
        act(t, 'take', caught, random)
        continue
      }
      const wreck = t.task?.kind === 'smash' ? t.task.spots.find((p) => canBreak(t, p)) : undefined
      if (wreck !== undefined && !(target && target[0] >= 75)) {
        act(t, 'break', wreck, random)
        continue
      }
      // One of them goes to the call, if there's still time.
      const runner = kind ? helper(t) : undefined
      // Or goes as far as the door and gets on with the job, to see what opening it costs.
      if (runner && kind === 'walk' && canAid(t)) {
        t.side = undefined
        continue
      }
      if (runner && canAid(t)) {
        act(t, 'aid', 0, random)
        continue
      }
      if (runner?.u === u && runner.round <= t.side!.by) {
        const far = walk(t, t.side!.pos), here = far.get(u.pos) ?? 99
        if (here <= 1) {
          u.ap = 0
          continue
        }
        const door = t.field!.doors.find((p) => doorClosed(t, p) && canOpen(t, p) && (far.get(p) ?? 99) < here)
        const to = moves(t, u).filter((p) => (far.get(p) ?? 99) < here).sort((a, b) => far.get(a)! - far.get(b)!)[0]
        if (to !== undefined || door !== undefined) {
          act(t, to !== undefined ? 'move' : 'open', to ?? door, random)
          continue
        }
      }
      // On the beat, whoever they've started on. Between beats, along the wall and keep quiet.
      if (atHall(t) && teamwork) {
        if (callable(t, u)) {
          act(t, 'deck', 0, random)
          continue
        }
        if (t.sneak && t.round < 14) {
          const able = (v: (typeof foes)[number]) => living(t, false).reduce((n, x) => n + (x.ap && chance(t, x, v) >= 50 ? x.ap * shotDamage(t, x, v) * chance(t, x, v) / 100 : 0), 0)
          const begun = foes.filter((v) => chance(t, u, v) >= 50 && !witness(t, v) && (t.sneak!.hurt?.includes(t.units.indexOf(v)) || able(v) >= v.hp * 1.1)).sort((a, b) => a.hp / a.max - b.hp / b.max || a.hp - b.hp)[0]
          if (muffled(t) && begun) {
            act(t, 'shoot', t.units.indexOf(begun), random)
            continue
          }
          const far = walk(t, taskWay(t)), ways = paths(t, u), safe = moves(t, u).filter((p) => ways.get(p)!.every((q) => !watched(t, q)) && !t.field!.steps.includes(p))
          // Where each of them will have walked to by the time it's your turn again.
          const next = foes.filter((e) => !e.suppressed).flatMap((e) => [...Array(e.speed + 1)].map((_, i) => i).flatMap((i) => [-i, i].map((d) => ({ ...e, pos: e.pos + d }))))
          const clear = (p: number) => u.ap > 1 || !next.some((e) => sees(t, e, p))
          const to = safe.filter((p) => clear(p) && (!clear(u.pos) || (far.get(p) ?? 99) < (far.get(u.pos) ?? 99))).sort((a, b) => far.get(a)! - far.get(b)!)[0]
          if (to === undefined) u.ap = 0
          else act(t, 'move', to, random)
          continue
        }
      }
      const before = u.ap
      if (teamwork && canShore(t)) {
        act(t, 'hold', 0, random)
        continue
      }
      const duo = teamwork ? pairThreat(t) : undefined
      if (duo && !duo.stopped && canSuppress(t, duo.eye)) {
        act(t, 'suppress', t.units.indexOf(duo.eye), random)
        continue
      }
      const crane = t.units.find((v) => v.role === 'Adjuster')
      if (teamwork && crane && !crane.suppressed && ((kitThreat(t) && !kitThreat(t)!.stopped) || chasing(t)) && canSuppress(t, crane)) {
        act(t, 'suppress', t.units.indexOf(crane), random)
        continue
      }
      const promise = teamwork && promiseOrders(t).find(p => p.kind === 'lift' || (!p.partner.ap && foes.some(v => chance(t, p.partner, v) >= 45)))
      if (promise) {
        act(t, 'promise', promise.partner.id, random)
        continue
      }
      const hand = teamwork && handovers(t, u, (a, b) => distance(a, b, t.field))[0]
      if (hand) {
        act(t, 'carry', hand.who.id, random)
        continue
      }
      const combo = teamwork && pairOrder(t)
      if (combo && (combo.name !== 'Lifeline' || living(t, false).some((x) => x.hp <= x.max - 4))) {
        act(t, 'pair', 0, random)
        if (combo.free) continue
      } else if (teamwork && t.detail?.barrage && foes.length && t.detail.reserve && t.detail.round !== t.round) {
        act(t, 'salvo', 0, random)
        continue
      } else if (close) act(t, 'melee', t.units.indexOf(close), random)
      else if (target && target[0] >= (adrift(t) ? 30 : 40)) act(t, 'shoot', t.units.indexOf(target[1]), random)
      else if (u.role === 'Medic' && t.meds && t.medkit && t.units.some((x) => !x.hostile && x.hp && x.hp <= x.max - 5)) act(t, 'heal', 0, random)
      else {
        const goal = onLever ? s.lever : t.task ? taskWay(t) : t.raid === 'hunt' ? t.units.find((x) => (chasing(t) ? x.role === 'Adjuster' : x.leader))!.pos : t.extraction && t.carrier >= 0 ? t.exit : t.objective
        const far = walk(t, goal), here = far.get(u.pos) ?? 99
        // Leave the carrier a clear run at the airlock.
        const door = t.field!.doors.find((p) => doorClosed(t, p) && canOpen(t, p) && (far.get(p) ?? 99) < here)
        const to = moves(t, u).filter((p) => (far.get(p) ?? 99) < here && (goal !== t.exit || t.slip || t.carrier === u.id || t.carrier < 0 || far.get(p)! > 1))
          .sort((a, b) => far.get(a)! - Number(covered(t, a)) * 1.5 + (u.ap === 1 ? bad(a) : 0) - (far.get(b)! - Number(covered(t, b)) * 1.5 + (u.ap === 1 ? bad(b) : 0)))[0]
        const holding = t.extraction && t.carrier >= 0 && u.id !== t.carrier
        const carrier = t.units.find((x) => x.id === t.carrier && !x.hostile)
        const spots = moves(t, u)
        if (holding && carrier && distance(u.pos, carrier.pos, t.field) <= 3 && spots.length) act(t, 'move', spots[Math.floor(random() * spots.length)], random)
        else if (to !== undefined) act(t, 'move', to, random)
        else if (door !== undefined) act(t, 'open', door, random)
        else if (target?.[0]) act(t, 'shoot', t.units.indexOf(target[1]), random)
      }
      if (u.ap === before) act(t, living(t, true).length ? 'watch' : 'guard', 0, random)
      if (u.ap === before) u.ap = 0
    }
    if (!result(t)) endTurn(t, random)
  }
  // On to the next deck, if there is one.
  if (goesOn(t) && !stay) return sortie(Object.assign(t, onward(t)), random, rounds, teamwork, kind, careful)
  return result(t)
}

// Guns locked on whatever hurts most, crews on whatever's broken.
export function duel(b: Battle, random: () => number) {
  begin(b)
  for (let i = 0; i < 1200 && !outcome(b); i++) {
    if (!b.enemies[b.index].hp) focus(b, b.enemies.findIndex((e) => e.hp))
    const heavy = b.enemies[b.index].big
    // Taking her alive wants all three stopped.
    const left = mustTake(b) === b.index ? [0, 1, 2].find((i) => !b.enemies[b.index].rooms[i].out) ?? 0 : 2
    aim(b, heavy ? 0 : left)
    for (let gun = 0; gun < 4; gun++) gunOrder(b, gun, false)
    if (canDodge(b) && b.enemies[locking(b)].timer < 3) evade(b)
    b.paused = false
    step(b, 0.25, random)
    b.battery!.events.length = b.shots.length = 0
    for (const a of b.wing) a.events.length = 0
  }
  return outcome(b)
}
