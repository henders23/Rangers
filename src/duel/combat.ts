import { aimRoom, evadeRail, force, formation, interval, plating, type Doctrine } from './doctrine.ts'
// Standalone encounter. Simulation time stops during tactical pause and never
// depends on the camera, browser timers or campaign state.
// How much of the fight goes by in a second of yours. Everything in here is worked
// out in the fight's own time, so this slows the lot without changing who wins.
export const pace = 0.5
// What that comes to on the player's watch. Anything they read goes through here.
export const onClock = (time: number) => time / pace
export const systems = ['Bridge', 'Weapons', 'Reactor', 'Shields'] as const
export type System = typeof systems[number]
// Campaign engineering and targeting index. The label rails use their own visual order.
export const stations: System[] = ['Weapons', 'Shields', 'Reactor', 'Bridge']
export const detail: Record<System, string> = {
  Bridge: 'Controls targeting. Offline reduces accuracy.',
  Weapons: 'Controls reload speed. Offline prevents firing.',
  Reactor: 'Runs all systems. Damage slows recharge and cuts reserve power.',
  Shields: 'Rebuilds shield cells. Offline drops the barrier.',
}
export const boostText: Record<System, string> = {
  Bridge: 'Evade one in three enemy shots',
  Weapons: '40% faster weapon charging',
  Reactor: 'Faster repairs across the ship',
  Shields: 'Double shield regeneration',
}
export const arsenal = [
  { name: 'Railgun', seconds: 6, hull: 5, shield: 2, damage: 1, tip: '5 hull or 2 shield cells. Best against an exposed hull.', color: '#ffdf8c' },
  { name: 'Flak cannon', seconds: 4.5, hull: 2, shield: 4, damage: 1, tip: 'Strips up to 4 shield cells or deals 2 hull damage.', color: '#ffa23a' },
  { name: 'Missile', seconds: 10, hull: 3, shield: 0, damage: 2, tip: 'Bypasses shields. 3 hull and 2 system damage. Four rounds.', color: '#ff7153' },
  { name: 'Ion blast', seconds: 8, hull: 0, shield: 2, damage: 2, tip: 'Disables the target for 10 seconds through shields. Drains 2 cells.', color: '#7de9ff' },
]
const part = () => ({ hp: 3, jam: 0, repair: 0 })
function ship(hull: number) {
  return {
    hull, max: hull, shields: 4, recharge: 0,
    parts: { Bridge: part(), Weapons: part(), Reactor: part(), Shields: part() },
  }
}
export type Ship = ReturnType<typeof ship>
export const online = (s: Ship, k: System) => s.parts[k].hp > 0 && s.parts[k].jam <= 0
export const effective = (s: Ship, k: System) => online(s, k) ? s.parts[k].hp / 3 : 0
// `friend` is set when it came from a ship on your side that isn't in the picture.
// `gun` is the number of whatever's on the mount, if it isn't the one she came with.
export type Shot = { gun?: number; formation?: ReturnType<typeof formation>; heavy?: boolean; friend?: number; contact?: number; enemy: boolean; slot: number; target: System; left: number; miss: boolean }
export type Event = { type: 'shot' | 'impact'; shot: Shot; text: string; shield?: 'hit' | 'drop'; breach?: boolean; disabled?: boolean }
export function newDuel() {
  return {
    plan: undefined as Doctrine | undefined,
    us: ship(24), them: ship(32), time: 0, started: false, paused: true,
    result: '' as '' | 'Victory' | 'Defeat',
    charges: [0.75, 1, 0.4, 0.2], ammo: 4, slot: 1,
    locks: arsenal.map((): System | null => null),
    target: 'Weapons' as System, priority: null as System | null,
    enemyCharge: 0.12, salvo: 0, shots: [] as Shot[], fired: 0,
    // How fast each side gets its shots off.
    pace: [1, 1],
    // Her engines cough. Nothing's wrong with them that isn't always wrong with them.
    tired: false,
  }
}
export type Duel = ReturnType<typeof newDuel>
export const reserve = (d: Duel) => online(d.us, 'Reactor') && d.us.parts.Reactor.hp >= 2
export const boost = (d: Duel, k: System) => reserve(d) && d.priority === k
export function gunPower(d: Duel) {
  if (!online(d.us, 'Weapons')) return 0
  if (!online(d.us, 'Reactor')) return 1
  return boost(d, 'Weapons') ? 4 : reserve(d) ? 3 : 2
}
export const power = (d: Duel) => gunPower(d) * arsenal.length +
  (d.priority && d.priority !== 'Weapons' && reserve(d) ? 4 : 0)
export const ready = (d: Duel, i: number) => !d.result && online(d.us, 'Weapons') &&
  d.charges[i] >= 1 && (i !== 2 || d.ammo > 0)
export const flightTime = 0.55

// Announce the attack before it launches. The attack sequence cycles through
// all four systems. The current lock stays fixed in flight.
const orders: [System, number][] = [
  ['Reactor', 2], ['Shields', 1], ['Weapons', 0], ['Bridge', 0],
  ['Shields', 3], ['Reactor', 0], ['Weapons', 2], ['Bridge', 1],
]
export function incoming(d: Duel) {
  const [target, slot] = orders[d.salvo % orders.length]
  const room = aimRoom(d.plan, d.them.hull/d.them.max, online(d.them,'Bridge'), slot === 2)
  return { target: room === undefined ? target : stations[room], slot }
}
export function launch(d: Duel, slot: number, target: System): Event {
  d.charges[slot] = 0
  if (slot === 2 && --d.ammo === 0) d.locks[slot] = null
  const miss = !online(d.us, 'Bridge') && d.fired % 2 === 0
  d.fired++
  const shot = { enemy: false, slot, target, left: flightTime, miss }
  d.shots.push(shot)
  return { type: 'shot', shot, text: arsenal[slot].name + ' away' }
}
export function fire(d: Duel, slot = d.slot): Event | undefined {
  if (!ready(d, slot)) return
  d.started = true
  d.paused = false
  return launch(d, slot, d.target)
}
// Each gun holds its own solution. Changing the manual aim leaves it intact.
export function toggleLock(d: Duel, slot: number) {
  if (d.result || (slot === 2 && !d.ammo)) return
  d.locks[slot] = d.locks[slot] ? null : d.target
  if (!d.started) {
    d.started = true
    d.paused = false
  }
}
function impact(d: Duel, shot: Shot) {
  if (shot.miss) return 'Evaded'
  const s = shot.enemy ? d.us : d.them
  if (!shot.enemy && shot.slot === 0 && evadeRail(d.plan,online(d.them,'Reactor'))) {
    shot.miss = true
    return 'Corvette evaded'
  }
  const w = arsenal[shot.slot]
  const part = s.parts[shot.target]
  const blocked = shot.slot !== 2 && s.shields > 0
  const drained = Math.min(w.shield, s.shields)
  s.shields -= drained
  if (drained) s.recharge = 0
  if (shot.slot === 3) {
    part.jam = shot.enemy ? 4 : 5
    if (shot.target === 'Shields') s.shields = 0
    return shot.target + ' jammed'
  }
  if (blocked) return s.shields ? 'Shield −' + drained : 'Shield down'
  const damage = shot.enemy ? force(d.plan,online(d.them,'Bridge'),shot.slot === 2,w.hull)
    : w.hull - (shot.slot === 0 ? plating(d.plan,online(d.them,'Reactor')) : 0)
  part.hp = Math.max(0, part.hp - w.damage)
  if (!online(s, 'Shields')) s.shields = 0
  s.hull = Math.max(0, s.hull - damage)
  if (!s.hull) d.result = shot.enemy ? 'Defeat' : 'Victory'
  return shot.target + (part.hp ? ' hit · −' : ' offline · −') + damage
}
function restore(d: Duel, s: Ship, dt: number) {
  const ours = s === d.us
  for (const k of systems) {
    const part = s.parts[k]
    part.jam = Math.max(0, part.jam - dt)
    if (part.hp === 3) continue
    const rate = !ours ? 2.25 : d.priority === k ? 3 : ours && boost(d, 'Reactor') ? 1.6 : 1
    part.repair += dt * rate
    if (part.repair >= 9) {
      part.hp++
      part.repair = 0
    }
  }
  const cells = effective(s, 'Shields')
  if (cells && s.shields < 4) {
    s.recharge += dt * cells * (ours && boost(d, 'Shields') ? 2 : 1) * (0.45 + effective(s, 'Reactor') * 0.55)
    if (s.recharge >= 5) {
      s.shields++
      s.recharge = 0
    }
  }
}
function rate(s: Ship) {
  return online(s, 'Weapons') ? (0.5 + 0.5 * effective(s, 'Weapons')) * (0.45 + 0.55 * effective(s, 'Reactor')) : 0
}
export const enemyRate = (d: Duel) => d.pace[1] * rate(d.them) / 3.15 /
  interval(d.plan, d.them.hull/d.them.max, online(d.them,'Bridge'), incoming(d).slot === 2)
export function advance(d: Duel, elapsed: number): Event[] {
  const events: Event[] = []
  while (elapsed > 0 && !d.paused && !d.result) {
    const dt = Math.min(elapsed, 0.05)
    elapsed -= dt
    d.time += dt
    restore(d, d.us, dt)
    restore(d, d.them, dt)
    for (let i = 0; i < arsenal.length; i++) {
      d.charges[i] = Math.min(1, d.charges[i] + dt * d.pace[0] * rate(d.us) * (boost(d, 'Weapons') ? 1.4 : 1) / arsenal[i].seconds)
      const target = d.locks[i]
      if (target && ready(d, i)) events.push(launch(d, i, target))
    }
    d.enemyCharge += dt * enemyRate(d)
    if (d.enemyCharge >= 1) {
      const miss = (!online(d.them, 'Bridge') && d.salvo % 2 === 0) || (boost(d, 'Bridge') && d.salvo % 3 === 0)
      const next = incoming(d)
      const wave = formation(d.plan, d.them.hull/d.them.max, online(d.them,'Bridge'), next.slot === 2)
      const shot: Shot = { ...next, formation: wave, enemy: true, left: flightTime, miss }
      if (d.plan) d.plan.rounds++
      d.shots.push(shot)
      events.push({ type: 'shot', shot, text: 'Incoming ' + arsenal[shot.slot].name })
      d.salvo++
      d.enemyCharge = 0
    }
    for (const shot of d.shots) {
      shot.left -= dt
      if (shot.left <= 0) {
        const ship = shot.enemy ? d.us : d.them
        const before = ship.hull, cells = ship.shields
        const operating = online(ship,shot.target)
        const intact = ship.parts[shot.target].hp > 0
        const text = impact(d, shot)
        const disabled = (operating && !online(ship,shot.target)) || (intact && !ship.parts[shot.target].hp)
        events.push({ type: 'impact', shot, text, shield: ship.shields < cells ? ship.shields ? 'hit' : 'drop' : undefined, breach: ship.hull < before, disabled })
      }
      if (d.result) break
    }
    if (d.shots[0]?.left <= 0) d.shots = d.shots.filter(s => s.left > 0)
  }
  return events
}
