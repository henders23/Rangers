import * as T from 'three'
import { Mask, noise, Particles } from './particles.ts'

// Gun rounds, hull fires and engine flares between ships. Everything is drawn
// from start times, so a slow frame never loses or repeats a shot.
export type Salvo = { from: T.Vector3; to: T.Vector3; size: number; color: number; kind: 'gun' | 'heavy' | 'torpedo'; end: 'hull' | 'shield' | 'miss' }
type Fired = Salvo & { time: number; seed: number }
// A burning hull. Heat runs from nothing to one.
export type Fire = { at: T.Vector3; size: number; heat: number; seed: number; ship?: T.Object3D; seats?: T.Vector3[] }
type Loss = { at: T.Vector3; size: number; time: number }

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const at = new T.Vector3(), way = new T.Vector3()

export class FleetFire extends Particles {
  private salvos: Fired[] = []
  private losses: Loss[] = []
  fires: Fire[] = []
  flare?: { at: T.Vector3; size: number; k: number }
  constructor() {
    super(1700)
  }
  shoot(s: Salvo, now = performance.now()) {
    this.salvos.push({ ...s, from: s.from.clone(), to: s.to.clone(), time: now, seed: Math.floor(now) % 997 })
  }
  lose(where: T.Vector3, size: number, now = performance.now()) {
    this.losses.push({ at: where.clone(), size, time: now })
  }
  reset() {
    this.salvos = []
    this.losses = []
    this.fires = []
    this.flare = undefined
    this.begin()
    this.end()
  }
  // How hard the picture should shake, zero to one.
  jolt(now: number) {
    let k = 0
    for (const s of this.salvos)
      if (s.end === 'hull') k = Math.max(k, (s.kind === 'gun' ? 0.3 : 1) * (1 - Math.abs((now - s.time) / 1000 - (s.kind === 'heavy' ? 0.9 : s.kind === 'gun' ? 0.65 : 1.1)) / 0.4))
    for (const l of this.losses) k = Math.max(k, 1 - (now - l.time) / 700)
    return clamp(k)
  }
  draw(now: number, light: boolean) {
    this.begin()
    const busy = this.salvos.length + this.losses.length > 0 || !!this.flare
    for (const f of this.fires) this.burning(f, now / 1000, light)
    this.salvos = this.salvos.filter((s) => (now - s.time) / 1000 < 2.9)
    for (const s of this.salvos) this.salvo(s, (now - s.time) / 1000, light)
    this.losses = this.losses.filter((l) => now - l.time < 3200)
    for (const l of this.losses) this.breakup(l, (now - l.time) / 1000, light)
    if (this.flare) {
      const { at: p, size, k } = this.flare
      for (let i = 0; i < 5; i++)
        this.push({ at: at.copy(p).setX(p.x - i * 0.035 * size * k), size: size * (0.34 - i * 0.045) * (0.8 + 0.2 * noise(now + i)), color: i ? 0x3a9cff : 0xdff4ff, alpha: 0.75 * k, add: 1, bright: 1.6 })
    }
    this.end()
    return busy
  }
  private burning({ at: hull, size, heat, seed, ship, seats: holes }: Fire, now: number, light: boolean) {
    const seats = Math.ceil(heat * (ship ? 5 : 4))
    for (let k = 0; k < seats; k++) {
      // Spread along the hull, which runs uphill to the right.
      const along = ((k * 0.382 + noise(seed + k * 3) * 0.2) % 1) - 0.5
      const hole = ship && holes ? ship.localToWorld(holes[k].clone()) : undefined
      const x = hole ? hole.x : hull.x + along * 0.56 * size
      const y = hole ? hole.y : hull.y + (along * 0.1 + (noise(seed + k * 7) - 0.5) * 0.07) * size
      // The burn it has already left in the plating.
      if (!hole) for (let i = 0; i < 2; i++)
        this.push({ at: at.set(x + (i - 0.3) * 0.05 * size, y + 0.01 * i * size, hull.z + 0.1), size: size * (0.09 + 0.05 * i), color: 0x050404, alpha: 0.75, mask: Mask.scorch, turn: seed + k * 2 + i })
      const count = light ? 5 : 11
      for (let i = 0; i < count; i++) {
        const life = (now * (0.24 + 0.1 * noise(k + seed)) + i / count) % 1
        const spread = noise(i * 5 + k) - 0.5
        at.set(x - life * 0.34 * size * (0.6 + 0.4 * noise(i)), y + (0.05 * life + 0.09 * spread * life) * size, hull.z + 0.12)
        this.push({ at, size: size * (0.018 + 0.12 * life), color: 0x15120f, alpha: 0.7 * heat * (1 - life) * clamp(life * 8), mask: Mask.smoke, turn: i * 2 + life })
        if (life < 0.35) this.push({ at, size: size * 0.034 * (1 - life), color: life < 0.12 ? 0xffd9a0 : 0xff5a18, alpha: (1 - life / 0.35) * (0.6 + 0.4 * noise(now * 9 + i)), add: 1, mask: Mask.smoke, turn: i, bright: 1.9 })
      }
      // A white-hot hole, and bits of ship leaving through it.
      this.push({ at: at.set(x, y, hull.z + 0.125), size: size * (0.026 + 0.008 * noise(now * 11 + k)), color: 0xffb060, alpha: 0.9 * heat, add: 1, bright: 2.4 })
      if (!light) for (let i = 0; i < 6; i++) {
        const life = (now * (0.5 + 0.3 * noise(i + k * 5)) + i / 6) % 1, a = noise(i * 7 + k + Math.floor(now * 0.5 + i / 6)) * 6.283
        this.push({ at: at.set(x + (Math.cos(a) * 0.14 - 0.1) * life * size, y + Math.sin(a) * 0.13 * life * size, hull.z + 0.14), size: size * 0.007, color: 0xffa040, alpha: heat * (1 - life), add: 1, bright: 2.2 })
      }
    }
  }
  private salvo(s: Fired, age: number, light: boolean) {
    const torpedo = s.kind === 'torpedo', heavy = s.kind === 'heavy'
    const rounds = torpedo ? 1 : heavy ? 11 : 8
    // Shells, not lasers. You get time to watch them come.
    const travel = torpedo ? 1.05 : heavy ? 0.55 : 0.42
    for (let i = 0; i < rounds; i++) {
      const t = age - i * (heavy ? 0.075 : 0.065)
      if (t < 0) continue
      const jitter = (n: number, k: number) => (noise(s.seed + i * 11 + n) - 0.5) * k * s.size
      const from = at.copy(s.from).add(way.set(jitter(1, 0.25), jitter(2, 0.07), 0)).clone()
      const to = s.to.clone().add(way.set(jitter(3, 0.26), jitter(4, 0.11), 0))
      const run = to.clone().sub(from)
      if (s.end === 'miss') to.addScaledVector(run, 0.6)
      const flash = clamp(1 - t / 0.09)
      if (flash) this.push({ at: from, size: s.size * (heavy ? 0.22 : 0.13), color: s.color, alpha: flash, add: 1, bright: 2 })
      const span = s.end === 'miss' ? travel * 1.6 : travel
      const f = t / span
      if (f < 1) {
        const here = from.clone().lerp(to, torpedo ? f * f * (1.6 - 0.6 * f) : f)
        if (torpedo) here.y -= Math.sin(Math.PI * f) * 0.09
        const length = torpedo ? 0.05 : heavy ? 0.16 : 0.1
        const dir = run.clone().normalize().multiplyScalar(-length)
        this.push({ at: here, along: dir, size: heavy ? 0.017 : 0.01, color: s.color, alpha: 0.95, add: 1, bright: 2.4 })
        this.push({ at: here, along: dir.multiplyScalar(0.55), size: heavy ? 0.007 : 0.004, color: 0xffffff, alpha: 1, add: 1, bright: 3 })
        if (torpedo) for (let k = 1; k < 16; k++) {
          const g = f - k * 0.022
          if (g < 0) break
          const past = from.clone().lerp(to, g * g * (1.6 - 0.6 * g))
          past.y -= Math.sin(Math.PI * g) * 0.09
          this.push({ at: past, size: 0.012 + k * 0.0022, color: k < 4 ? 0xffa050 : 0x8d8a85, alpha: 0.5 * (1 - k / 16), add: k < 4 ? 1 : 0, mask: Mask.smoke, turn: k })
        }
        continue
      }
      if (s.end === 'miss') continue
      const hit = t - span
      const big = torpedo ? 2.6 : heavy ? 1.5 : 1
      if (s.end === 'shield') {
        // The barrier lights up only where it was struck.
        const pop = clamp(1 - hit / 0.4)
        if (!pop) continue
        this.push({ at: to, size: s.size * big * (0.12 + 0.35 * (1 - pop)), color: 0x4fc3ff, alpha: 0.55 * pop * pop, add: 1, bright: 1.3 })
        this.push({ at: to, size: s.size * big * 0.09, color: 0xe6f8ff, alpha: pop ** 3, add: 1, bright: 2 })
        for (let k = 0; k < 6; k++) {
          const a = k * 1.047 + s.seed + i
          this.push({ at: way.set(to.x + Math.cos(a) * hit * 0.22 * s.size, to.y + Math.sin(a) * hit * 0.3 * s.size, to.z).clone(), along: new T.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(0.035 * s.size * pop), size: 0.004, color: 0x9fe2ff, alpha: pop, add: 1, bright: 2 })
        }
        continue
      }
      const pop = clamp(1 - hit / 0.13)
      if (pop) this.push({ at: to, size: s.size * 0.24 * big, color: 0xffd8a0, alpha: pop, add: 1, bright: 2.4 })
      const burn = clamp(1 - hit / (0.45 * Math.sqrt(big)))
      for (let k = 0; k < (light ? 3 : 6) * big && burn; k++) {
        const a = noise(s.seed + i * 5 + k) * 6.283, out = (1 - burn) * (0.03 + 0.09 * noise(k + i)) * s.size * big
        this.push({ at: new T.Vector3(to.x + Math.cos(a) * out, to.y + Math.sin(a) * out, to.z), size: s.size * big * (0.05 + 0.07 * (1 - burn)), color: burn > 0.6 ? 0xffb060 : 0xff4c12, alpha: burn * 0.9, add: 0.7, mask: Mask.smoke, turn: a * 3, bright: 1.6 * burn + 0.3 })
      }
      const smoke = clamp(1 - hit / 1.15)
      for (let k = 0; k < 3 && smoke; k++)
        this.push({ at: new T.Vector3(to.x - hit * 0.05 * k - hit * 0.03, to.y + hit * 0.02 * (k - 1), to.z), size: s.size * big * (0.05 + hit * 0.12), color: 0x24211f, alpha: 0.42 * smoke * clamp(hit * 8), mask: Mask.smoke, turn: k + i + hit })
      for (let k = 0; k < (light ? 4 : 10) * big; k++) {
        const life = clamp(1 - hit / (0.35 + 0.5 * noise(k + s.seed)))
        if (!life) continue
        const a = noise(k * 3 + s.seed + i) * 6.283, speed = (0.1 + 0.4 * noise(k * 7 + i)) * s.size * Math.sqrt(big)
        way.set(Math.cos(a), Math.sin(a), 0)
        this.push({ at: to.clone().addScaledVector(way, speed * hit), along: way.clone().multiplyScalar(-0.03 * s.size * life), size: 0.0045, color: 0xffa048, alpha: life, add: 1, bright: 2.2 })
      }
    }
  }
  // Fuel first, then the magazines, then a cold spreading cloud.
  private breakup({ at: hull, size, time }: Loss, age: number, light: boolean) {
    const seed = time % 991
    const charges = light ? 5 : 9
    for (let c = 0; c <= charges; c++) {
      const last = c === charges
      const t = age - (last ? 0.95 : c * 0.1)
      if (t < 0) continue
      const big = last ? 2 : 0.7 + 0.5 * noise(c + seed)
      const x = hull.x + (last ? 0 : (noise(c * 3 + seed) - 0.5) * 0.62 * size), y = hull.y + (last ? 0 : (noise(c * 5 + seed) - 0.5) * 0.14 * size)
      const pop = clamp(1 - t / (last ? 0.3 : 0.14))
      if (pop) this.push({ at: at.set(x, y, hull.z + 0.15), size: size * 0.5 * big, color: 0xffd9a8, alpha: pop, add: 1, bright: last ? 3 : 2 })
      const count = last ? (light ? 14 : 30) : light ? 4 : 8
      const span = last ? 1.9 : 0.8
      for (let i = 0; i < count; i++) {
        const k = t / (span * (0.6 + 0.4 * noise(i + c)))
        if (k >= 1) continue
        const a = noise(i * 7 + c + seed) * 6.283, out = (1 - (1 - k) ** 3) * (0.04 + 0.2 * noise(i * 3 + c)) * big * size
        at.set(x + Math.cos(a) * out, y + Math.sin(a) * out * 0.75, hull.z + 0.15)
        this.push({ at, size: size * big * (0.05 + 0.13 * Math.sqrt(k)), color: 0x1d1917, alpha: 0.7 * (1 - k) * clamp(k * 9), mask: Mask.smoke, turn: a + k })
        const heat = clamp(1 - k / 0.5)
        if (heat) this.push({ at, size: size * big * (0.05 + 0.11 * Math.sqrt(k)), color: heat > 0.75 ? 0xffc070 : heat > 0.3 ? 0xff5a14 : 0xb02c04, alpha: heat, add: 0.75, mask: Mask.smoke, turn: a * 2 - k, bright: 0.5 + 1.6 * heat })
      }
      for (let i = 0; i < (last ? (light ? 16 : 44) : 5); i++) {
        const life = clamp(1 - t / (0.6 + 1.4 * noise(i + c * 3)))
        if (!life) continue
        const a = noise(i * 11 + c + seed) * 6.283, speed = (0.08 + 0.5 * noise(i * 13 + c) ** 2) * size * (last ? 1 : 0.6)
        way.set(Math.cos(a), Math.sin(a) * 0.8, 0)
        const metal = i % 3 === 0
        this.push({ at: new T.Vector3(x, y, hull.z + 0.16).addScaledVector(way, speed * t), along: metal ? new T.Vector3(Math.cos(t * 9 + i), Math.sin(t * 9 + i), 0).multiplyScalar(0.022 * size) : way.clone().multiplyScalar(-0.045 * size * life),
          size: metal ? 0.007 * size : 0.0045, color: metal ? 0x5c5550 : 0xffa048, alpha: life, add: metal ? 0 : 1, bright: metal ? 1 : 2.4 })
      }
    }
  }
}
