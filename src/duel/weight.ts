import { flightTime, onClock, type Event } from './combat.ts'

// Real seconds for audio and the end sequence. Recoil follows simulation time
// so pausing a round in flight also freezes its wake and the gun carriage.
export const railDelay = 0.24
export const splitAt = 1.85
export const wreckDuration = 5.6
export const railCharge = railDelay / onClock(flightTime)
export type Shift = [number, number]
export const atRest = (): Shift[] => [[0, 0], [0, 0]]

export function travel(slot: number, fraction: number) {
  const u = Math.max(0, Math.min(1, fraction))
  if (slot === 0) return Math.max(0, (u - railCharge) / (1 - railCharge))
  if (slot === 2) return u * (0.23 + 0.77 * u)
  return u
}

export function inertia() {
  const pulses: { side: number; start: number; force: number; lift: number }[] = []
  return {
    reset() { pulses.length = 0 },
    kick(e: Event, time: number) {
      const { shot } = e
      const hit = e.type === 'impact'
      if (hit ? shot.miss : shot.friend !== undefined) return
      // Launch pushes the firing ship back. Contact pushes the other hull.
      const source = shot.enemy ? 1 : 0
      const side = hit ? 1 - source : source
      const force = hit ? (e.breach ? [12, 5, 17, 3][shot.slot] : 3) : [10, 4, 2, 2][shot.slot]
      const delay = !hit && shot.slot === 0 ? railDelay : 0
      pulses.push({ side, start: onClock(time) + delay, force: shot.heavy ? force * 1.45 : force, lift: hit ? 0.32 : -0.19 })
    },
    sample(time: number) {
      const shifts = atRest()
      for (let i = pulses.length - 1; i >= 0; i--) {
        const { side, start, force, lift } = pulses[i]
        const t = onClock(time) - start
        if (t < 0) continue
        if (t >= 2) { pulses.splice(i, 1); continue }
        const push = (side ? 1 : -1) * force * Math.sin(4 * t) * Math.exp(-2.4 * t) * 2
        shifts[side][0] += push
        shifts[side][1] += push * lift
        // A short camera impulse moves both views, then the struck ship
        // continues to drift independently as its thrusters catch up.
        const shock = force * Math.sin(46 * t) * Math.exp(-10 * t) * 0.28
        for (const shift of shifts) shift[1] += shock
      }
      return shifts.map(([x,y]): Shift => [Math.round(x), Math.round(y)])
    },
  }
}
