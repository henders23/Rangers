import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { atAsh } from './air.ts'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { noise } from './particles.ts'
import { rolled as beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import type { Tactical } from './tactics.ts'

// Berth nine, after somebody set fire to it. The same shop fronts round the same three sides, with
// nobody in them and most of the roof gone, and Kestrel 9 tied up where she was tied up last time.
export const ruin: Country = {
  name: 'ruin', ground: 0x4c4a4a, rock: 0x4c4a4a, soil: 0x26262a, stone: 0x3e3c3e, stain: [0.94, 0.97, 1.06], relief: 'dunes', wind: 0, clad: 0x4a4644, trim: 0x7a4628, marks: [], masts: [],
  lamp: 0xff9048, sky: [0x080c16, 0x030408, 0x6a86b8], low: { sun: 0xcfdcff, power: 2.7, from: [6, 8, -4], fill: 0x5a6c98, haze: 0x05070d, disc: [0.5, 0.6, -0.6] },
}
const char = 0x1c1a1a, soot = 0x2c2a2c, wall = 0x34383f, girder = 0x443e3a, rust = 0x7a4628, gold = 0xc08a24, bone = 0x9a9284, dark = 0x101114, ember = 0xff5a20
const cloth = [0x7a3028, 0x2a5a56, 0x8a6a2c, 0x54304a, 0x2f4c66, 0x8a4826]
const glow = { transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor } as const
const swing = 1500, blow = 3200

// The stalls. Some of them you'd still know.
export const isBurnt = (t: Tactical, p: number) => {
  const x = p % fieldWidth, y = Math.floor(p / fieldWidth)
  return atAsh(t) && x < 25 && y > 2 && y < 13 && heightAt(t.field, p) === 0 && noise(p * 3 + 1) < 0.7 && t.cover.includes(p) && !t.walls.includes(p) && !t.field!.tanks.includes(p) && !t.field!.doors.includes(p)
}
function burnt(p: number, x: number, z: number) {
  const n = noise(p * 7 + 3), hue = cloth[Math.floor(noise(p * 5) * cloth.length)], one: Shape[] = []
  one.push(box(0, 0.28, 0.04, 0.94, 0.56, 0.6, soot), box(0.06, 0.6, 0.05, 1, 0.06, 0.72, 0x3a3230, [0.05 * (n - 0.5), 0, 0.16 * (n - 0.5)]), box(0, 0.33, 0.36, 0.86, 0.36, 0.03, hue))
  for (const s of [-1, 1]) one.push(box(s * 0.45, 0.3, 0.37, 0.07, 0.6, 0.05, char))
  // What's left of what they were selling, and the roof, on top of it.
  for (let i = 0; i < 4; i++) one.push(drum(-0.3 + 0.2 * i, 0.68, 0.1 * (noise(p + i) - 0.5), 0.07, 0.1 + 0.12 * noise(p + i * 3), i % 2 ? 0x5a4a3a : 0x3a4a4c, noise(i + p) > 0.6 ? 'x' : 'y', 0.06, 7))
  if (n > 0.35) {
    for (const s of [-1, 1]) one.push(beam([s * 0.46, 0, -0.26], [s * 0.46 + 0.16 * (n - 0.5), 1.05 + 0.3 * noise(p + s), -0.26 - 0.1 * n], 0.045, char))
    for (let i = 0; i < 5; i++) if (noise(p * 3 + i * 7) > 0.28) one.push(box(-0.4 + i * 0.2, 1 - 0.06 * i * (n - 0.3), 0.02 + 0.12 * noise(p + i), 0.19, 0.03, 0.4 + 0.3 * noise(i * 5 + p), i % 2 ? hue : 0x6a6258, [0.55, 0, 0.1 * (n - 0.5)]))
  }
  for (const g of one) g.rotateY((n - 0.5) * 0.3).translate(x, 0, z)
  return one
}
type Part = { cells: number[]; lamps: T.MeshBasicMaterial; haze: T.MeshBasicMaterial; since: number; gone: boolean }

export class Ruin extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private stalls = new T.Group()
  private over = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private parts: Part[] = []
  private junk: { mesh: T.Object3D; home: T.Vector3; spin: T.Vector3; seed: number }[] = []
  private chips: T.InstancedMesh
  private leaf = new T.Group()
  private knock: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private lock = new T.MeshBasicMaterial({ color: gold, fog: false })
  private sign = new T.MeshBasicMaterial({ color: 0xff5a3c, fog: false })
  private beacon = new T.MeshBasicMaterial({ color: 0xffa030, fog: false })
  private opened = { on: false, since: -1e9 }
  private started = false
  private key = ''
  private shut = 0
  private light: boolean
  private seen: T.Material
  private peg = new T.Object3D()
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    this.light = light
    this.seen = paint
    const w = fieldWidth / 2, h = fieldHeight / 2
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const north = -h - 25, south = h + 9, west = -w - 9, east = w + 11, storey = 3.5

    // ---- The same three sides of front doors. Whole bays of them have gone. ----
    const front = (run: number, seed: number) => {
      const solid: Shape[] = [], shine: Shape[] = [], n = Math.round(run / 4.4), step = run / n
      for (let i = 0; i < n; i++) {
        const x = -run / 2 + (i + 0.5) * step, k = noise(seed + i * 7), up = Math.max(1, Math.round(5.4 * Math.min(1, 0.25 + 0.9 * noise(seed + i * 3 + 1)))), high = up * storey
        solid.push(box(x, high / 2, -0.4, step, high, 0.6, wall))
        // Uprights that outlasted what they were holding up.
        const tip = high + 3.5 * noise(seed + i)
        solid.push(beam([x - step / 2, 0, 0.3], [x - step / 2 + (k - 0.5) * 0.8, tip, 0.3 - 1.3 * k], 0.5, girder))
        for (let j = 0; j < (light ? 3 : 6); j++) {
          const at = x - step / 2 + (j + 0.5) * step / (light ? 3 : 6), a = noise(seed + i * 17 + j)
          solid.push(tint(new T.ConeGeometry(0.5, 1 + 1.9 * a, 3).scale(1, 1, 0.3).rotateZ((a - 0.5) * 0.7).translate(at, high + 0.4 * a, -0.4), a > 0.6 ? girder : wall))
          if (a > 0.72) shine.push(box(at, high + 0.05, -0.05, 0.5, 0.05, 0.05, ember))
        }
        for (let f = 0; f < up; f++) {
          const y = f * storey, v = noise(seed + i * 31 + f * 11), deep = f ? 0.5 + 1.2 * k * Number(v > 0.35) : 0
          if (f && v < 0.8) solid.push(box(x, y + 1.6, deep / 2, step - 0.5, 3.1, deep + 0.2, [0x30363a, 0x3c342c, 0x34323a, 0x303834, 0x3c302a][Math.floor(v * 5)]))
          // Walkways, hanging off by one end.
          if (f) solid.push(box(x, y - 0.3 * Number(v > 0.6), deep / 2 + 0.7, step * (0.6 + 0.4 * v), 0.12, deep + 1.4, girder, [0, 0, v > 0.6 ? (v - 0.6) * 1.1 : 0]))
          for (const s of [-1, 0, 1]) {
            const u = noise(seed + i * 13 + f * 5 + s * 3), hot = u > 0.95
            ;(hot ? shine : solid).push(box(x + s * step * 0.28, y + (f ? 1.75 : 1.25), deep + 0.14, f ? 0.78 : 0.96, f ? 0.95 : 1.8, 0.05, hot ? 0x5a1e0c : dark, [0, 0, u < 0.2 ? 0.2 : 0]))
            // Still going, along the bottom of the frame.
            if (hot) for (let k = 0; k < 5; k++) shine.push(tint(new T.ConeGeometry(0.09, 0.3 + 0.35 * noise(k + u * 99), 4).translate(x + s * step * 0.28 - 0.3 + k * 0.15, y + (f ? 1.45 : 0.6), deep + 0.2), k % 2 ? 0xffa040 : ember))
            if (f && u > 0.5 && u < 0.7) solid.push(tint(new T.CircleGeometry(0.9 + u, 7).scale(1, 1.4, 1).translate(x + s * step * 0.28, y + 2.7, deep + 0.17), 0x0c0b0c))
          }
          if (!f) for (let s = 0; s < 8; s++) if (noise(seed + i * 5 + s) > 0.5) solid.push(box(x - step / 2 + 0.4 + (s + 0.5) * (step - 0.8) / 8, 2.4 - 0.4 * noise(s + i), 0.7, (step - 0.8) / 8, 0.05, 1.4, s % 2 ? cloth[Math.floor(v * 6)] : 0x6a6258, [0.32 + 0.6 * noise(s * 3 + i), 0, 0]))
        }
      }
      return { solid, shine }
    }
    const raise = (made: ReturnType<typeof front>, x: number, z: number, turn: number, hidden: (at: T.Vector3) => boolean) => {
      const g = new T.Group()
      mesh(made.solid, paint, g)
      mesh(made.shine, this.lit, g)
      g.position.set(x, 0, z)
      g.rotation.y = turn
      this.walls.push({ mesh: g, hidden })
      this.add(g)
      return g
    }
    const down = (north + south) / 2
    raise(front(south - north, 200), east, down, -Math.PI / 2, (at) => at.x > w + 3)
    const left = raise(front(south - north, 600), west, down, Math.PI / 2, (at) => at.x < -w - 2)
    raise(front(east - west, 400), (east + west) / 2, south, Math.PI, () => true)
    // One sign still going. Nobody's been able to find the switch.
    const tea: Shape[] = [box(0, 0, 0, 0.12, 2.6, 1.1, dark)]
    for (const [y, z, a, b] of [[0.85, 0, 0.1, 0.8], [0.55, 0, 0.6, 0.1], [0.05, 0, 0.1, 0.62], [0.05, 0.2, 0.42, 0.1], [-0.6, 0, 0.1, 0.7], [-0.85, -0.2, 0.5, 0.1]]) tea.push(box(0.08, y, z, 0.05, a, b, 0xffffff))
    const board = new T.Group()
    mesh(tea.slice(0, 1), paint, board)
    mesh(tea.slice(1), this.sign, board)
    board.position.set(12, 5.2, 2.6)
    board.rotation.set(0, -Math.PI / 2, 0.16)
    left.add(board)

    // ---- Nothing over it but the sky. ----
    const back = new T.Group(), stars: number[] = []
    for (let i = 0; i < (light ? 700 : 1300); i++) {
      const a = noise(i) * Math.PI * 2, y = (noise(i + 900) - 0.42) * 2.7, r = 88
      stars.push(Math.cos(a) * r * Math.cos(y), Math.sin(y) * r, Math.sin(a) * r * Math.cos(y))
    }
    back.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.4, 1.6, 2), size: 2, sizeAttenuation: false, fog: false })))
    back.add(new T.Mesh(new T.SphereGeometry(19, 48, 30).translate(20, 13, north - 34), new T.MeshLambertMaterial({ color: 0x4a8cac, emissive: 0x0a1e2c, fog: false })))
    back.add(new T.Mesh(new T.RingGeometry(23, 33, 72).rotateX(1.25).rotateZ(0.3).translate(20, 13, north - 34), new T.MeshBasicMaterial({ color: 0x6a5e50, side: T.DoubleSide, fog: false, transparent: true, opacity: 0.6 })))
    this.add(back)
    this.walls.push({ mesh: back, hidden: () => false })

    // ---- The edge of the level, torn off all round, and the level under it. ----
    const edge: Shape[] = [], under: Shape[] = [], fires: Shape[] = []
    const beside = (i: number, near = 0.4, far = 3.6): [number, number] => {
      const side = i % 5, k = noise(i * 3 + 7), d = near + far * noise(i + 31)
      return side < 2 ? [-w - d, -h + 2 * h * k] : side < 4 ? [w + d, -h + 2 * h * k] : [-w + 2 * w * k, h + d]
    }
    for (let i = 0; i < 90; i++) {
      const [x, z] = beside(i, 0.7, 2.4), a = noise(i + 5)
      if (x > w && Math.abs(z + 1.5) < 3.4) continue
      edge.push(box(x, -0.13 - 0.3 * a, z, 1.2 + 1.8 * a, 0.14, 1.2 + 1.5 * noise(i + 9), i % 3 ? 0x33343a : 0x403a36, [0.24 * (a - 0.5), a * 6, 0.24 * (noise(i + 2) - 0.5)]))
      if (i % 3 === 0) edge.push(beam([x, -0.3, z], [x * 1.09, -0.9 - a, z * 1.12], 0.12, rust))
    }
    for (let i = 0; i < (light ? 26 : 60); i++) {
      const [x, z] = beside(i + 100, 0.8, 4.5), v = noise(i + 60)
      if (x > w && Math.abs(z + 1.5) < 4) continue
      if (v > 0.6) edge.push(...burnt(i * 2 + 1, x, z))
      else if (v > 0.3) edge.push(box(x, 0.35, z, 1.1, 0.7, 0.8, [0x4a3024, 0x2f4048, 0x4c4228][i % 3], [0.1, v * 9, 0.12 * (v - 0.5)]))
      else edge.push(drum(x, 0.28, z, 0.28, 0.8, i % 2 ? 0x2f4c66 : rust, 'x', 0.28, 10))
    }
    for (let i = -8; i <= 8; i++) lattice(under, [i * 3.2, -2.2, -h - 1], [i * 3.2, -2.2, h + 1], 0.9, girder, 7)
    for (let i = -3; i <= 3; i++) under.push(box(0, -1.4, i * 3.4, fieldWidth + 3, 0.26, 0.3, 0x3a3432))
    for (let i = 0; i < (light ? 36 : 80); i++) {
      const x = (noise(i) - 0.5) * 38, z = (noise(i + 50) - 0.5) * 28, a = noise(i + 77)
      under.push(box(x, -5.4 - a, z, 2 + 3 * a, 0.2, 2 + 2 * noise(i + 3), i % 2 ? 0x24262c : 0x2c2624, [0.3 * (a - 0.5), a * 5, 0.2]))
      if (a > 0.66) for (let k = 0; k < 4; k++) fires.push(box(x + 0.5 * (noise(i + k * 3) - 0.5), -5 - a, z + 0.6 * (noise(i + k * 5) - 0.5), 0.05 + 0.2 * noise(k + i), 0.05, 0.05, k % 2 ? 0xb03010 : ember, [0, k + a * 9, 0]))
    }
    mesh(edge, paint)
    mesh(under, paint)
    mesh(fires, this.lit)

    // ---- What's left overhead: ribs with nothing between them, and the lanterns. ----
    const bones: Shape[] = [], strings: Shape[] = [], bulbs: Shape[] = []
    for (let i = 0; i < 5; i++) {
      const x = -22 + i * 11, k = noise(i + 12), end = -h + 20 * k
      lattice(bones, [x, 15.5, south], [x + 0.8 * k, 15.5 - 1.6 * k, end], 1.6, girder, Math.round(6 + (south - end) / 4))
      lattice(bones, [x, 15.5 - 1.6 * k, end], [x + 0.6, 10 - 3 * k, end - 3.4], 1.2, rust, 3)
    }
    for (let k = 0; k < 4; k++) {
      const z = -h + 4 + k * 2.6, n = 13, x0 = -9.5 + k * 1.2, x1 = 6.5 + noise(k) * 2, y = 3.7
      // Still up at one end.
      const at = (u: number): T.Vector3Tuple => [x0 + (x1 - x0) * u, k % 2 ? y * (1 - u) ** 1.5 + 0.12 : y - 1.4 * Math.sin(Math.PI * u), z + 1.6 * (noise(k + 12) - 0.5) * u]
      for (let i = 0; i < n; i++) {
        strings.push(beam(at(i / n), at((i + 1) / n), 0.02, dark))
        const [x, yy, zz] = at((i + 0.5) / n), on = noise(i * 7 + k * 5) > 0.8
        ;(on ? bulbs : strings).push(tint(new T.SphereGeometry(0.085, 7, 5).scale(1, 1.25, 1).translate(x, yy - 0.18, zz), on ? 0xffa040 : 0x3a2c24))
      }
      strings.push(beam([x0, 0, z], [x0, y, z], 0.07, char))
    }
    mesh(bones, paint, this.over)
    mesh(strings, paint, this.over)
    mesh(bulbs, this.lit, this.over)
    this.add(this.over)

    // ---- And all the bits that never came down. ----
    for (let i = 0; i < (light ? 14 : 30); i++) {
      const bits: Shape[] = [], kind = i % 5, a = noise(i + 300), g = new T.Group()
      if (kind === 0) bits.push(...burnt(i * 7 + 1, 0, 0))
      else if (kind === 1) bits.push(box(0, 0, 0, 2.6 + 2 * a, 0.14, 1.8, wall, [0, a, 0.1]), beam([-1, 0, 0], [1.4, 0.7, 0.4], 0.14, rust))
      else if (kind === 2) bits.push(box(0, 0, 0, 1.9, 0.03, 1.1, cloth[i % 6], [0.3, 0, 0.2]), box(0.6, 0.12, 0.5, 1.1, 0.03, 0.8, 0x6a6258, [0.7, 0.4, 0]))
      else if (kind === 3) bits.push(drum(0, 0, 0, 0.24, 0.34, 0x8a8d90, 'y', 0.2, 10), drum(0, 0.22, 0, 0.07, 0.08, dark, 'y', 0.05, 6), beam([0.2, 0, 0], [0.46, 0.16, 0], 0.07, 0x8a8d90))
      else lattice(bits, [-2, 0, 0], [2, 0.6, 0.3], 0.7, girder, 5)
      mesh(bits, paint, g)
      const ang = a * 6.28, r = 15 + 18 * noise(i + 40)
      const home = new T.Vector3(Math.cos(ang) * r * 1.2, 4 + 11 * noise(i + 90), Math.sin(ang) * r - 6)
      if (Math.abs(home.x) < w && home.z > -h - 3 && home.y < 8) home.y += 6
      g.position.copy(home)
      this.over.add(g)
      this.junk.push({ mesh: g, home, spin: new T.Vector3(noise(i) - 0.5, noise(i + 1) - 0.5, noise(i + 2) - 0.5).multiplyScalar(0.36), seed: i })
    }

    // ---- Wherever there's still something to breathe, somebody's left a light on. ----
    const inside = new Set(t.air!.parts.flatMap((p) => p.cells)), solid = new Set(t.walls)
    for (const { cells } of t.air!.parts) {
      const lamps = new T.MeshBasicMaterial({ color: 0xffa050, fog: false }), haze = new T.MeshBasicMaterial({ ...glow, color: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), bulb: Shape[] = [], sheet: Shape[] = []
      for (const p of cells) {
        const x = p % fieldWidth + 0.5 - w, z = Math.floor(p / fieldWidth) + 0.5 - h
        if (!solid.has(p)) sheet.push(tint(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, 0.035, z), 0xffffff))
        else if (noise(p * 5) > 0.62) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inside.has(p + dx + dz * fieldWidth) && !solid.has(p + dx + dz * fieldWidth)) bulb.push(box(x + dx * 0.52, 0.74, z + dz * 0.52, dx ? 0.05 : 0.42, 0.09, dz ? 0.05 : 0.42, 0xffffff))
      }
      mesh(bulb, lamps)
      mesh(sheet, haze)
      this.parts.push({ cells, lamps, haze, since: -1e9, gone: false })
    }
    // What goes out with the air.
    this.chips = new T.InstancedMesh(new T.TetrahedronGeometry(0.075, 0), new T.MeshBasicMaterial({ color: 0xc8d4ea, fog: false }), light ? 160 : 320)
    this.chips.visible = false
    this.add(this.chips)

    // ---- The strongroom. It was a bank, for about a week. ----
    const door = t.crossing!.door, dx = door % fieldWidth + 1.02 - w, dz = Math.floor(door / fieldWidth) + 0.5 - h, face: Shape[] = [], ring: Shape[] = []
    face.push(box(dx + 0.02, 0.62, dz, 0.16, 1.24, 1.5, 0x4a4438), box(dx + 0.04, 1.28, dz, 0.24, 0.12, 1.7, gold))
    for (const s of [-1, 1]) face.push(box(dx - 0.04, 0.62, dz + s * 0.74, 0.22, 1.24, 0.14, gold))
    mesh(face, paint)
    // The way through, for when there is one.
    const vault = [0x3a1e0c, 0x5a3014, 0x7a431c, 0xa86228, 0xd88a3c].map((hex, i) => box(dx - 0.07 - i * 0.004, 0.56 - i * 0.012, dz, 0.03, 1.04 - i * 0.16, 1.16 - i * 0.2, hex))
    // Bunks, and a blanket hung up for a bit of privacy.
    for (const s of [-1, 1]) for (const y of [0.3, 0.62]) vault.push(box(dx - 0.1, y, dz + s * 0.38, 0.02, 0.05, 0.3, 0x1c0e06), box(dx - 0.1, y + 0.05, dz + s * 0.4, 0.02, 0.05, 0.2, s > 0 ? 0x5a2a2a : 0x2a3a44))
    vault.push(box(dx - 0.1, 0.86, dz, 0.02, 0.04, 0.12, 0xfff0c0))
    mesh(vault, this.lit)
    const slab: Shape[] = [drum(0, 0, 0.56, 0.56, 0.16, 0x6a6250, 'x', 0.56, 20), drum(-0.09, 0, 0.56, 0.42, 0.06, 0x837a62, 'x', 0.42, 20)]
    for (let i = 0; i < 8; i++) slab.push(drum(-0.1, 0.48 * Math.sin(i * 0.785), 0.56 + 0.48 * Math.cos(i * 0.785), 0.05, 0.08, gold, 'x', 0.05, 6))
    for (let i = 0; i < 3; i++) slab.push(beam([-0.2, 0.24 * Math.sin(i * 2.094), 0.56 + 0.24 * Math.cos(i * 2.094)], [-0.2, -0.24 * Math.sin(i * 2.094), 0.56 - 0.24 * Math.cos(i * 2.094)], 0.05, bone))
    slab.push(tint(new T.TorusGeometry(0.25, 0.03, 5, 16).rotateY(Math.PI / 2).translate(-0.2, 0, 0.56), bone))
    mesh(slab, paint, this.leaf)
    ring.push(tint(new T.TorusGeometry(0.6, 0.025, 5, 24).rotateY(Math.PI / 2).translate(-0.06, 0, 0.56), 0xffffff))
    mesh(ring, this.lock, this.leaf)
    this.shut = dx - 0.18
    this.leaf.position.set(this.shut, 0.6, dz - 0.56)
    this.add(this.leaf)
    this.knock = new T.Mesh(new T.RingGeometry(0.94, 1, 36).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ ...glow, color: gold, side: T.DoubleSide }))
    this.knock.position.set(dx - 0.36, 0.62, dz)
    this.add(this.knock)

    // ---- Berth eight. There's a tug in it, and one of the engines works. ----
    const tug = new T.Group(), hull: Shape[] = [], shine: Shape[] = [], p = t.air!.tug, tz = Math.floor(p / fieldWidth) + 0.5 - h
    hull.push(box(3.6, 0.3, 0, 5, 1.7, 3, 0xa86a22), box(3.6, -0.75, 0, 4.4, 0.7, 2.5, 0x3a3430), box(1, 0.2, 0, 0.7, 1.3, 2.3, 0x8a551c), box(3.2, 1.75, 0, 2.2, 1.3, 2.1, 0xb8b0a0), box(3.2, 2.5, 0, 2.6, 0.18, 2.4, 0x7a4628))
    for (const s of [-1, 1]) {
      hull.push(drum(6.5, 0.2, s * 0.8, 0.66, 1.3, 0x4a4440, 'x', 0.5, 14), drum(7.3, 0.2, s * 0.8, 0.75, 0.24, dark, 'x', 0.75, 14))
      for (let i = 0; i < 4; i++) hull.push(tint(new T.TorusGeometry(0.34, 0.12, 6, 12).translate(1.9 + i * 1.1, 0.1, s * 1.56), dark))
      shine.push(box(3.2, 1.9, s * 1.07, 1.4, 0.5, 0.04, 0xffc470))
    }
    hull.push(beam([4.8, 2.4, 0.6], [5.4, 4.4, 0.4], 0.12, bone), box(4.9, 1.5, -0.5, 0.8, 0.8, 0.8, rust), drum(4.6, 2.9, -0.7, 0.16, 1, dark, 'y', 0.16, 8))
    // Kit's splint.
    hull.push(box(7, 0.85, 0.8, 1, 0.1, 0.2, 0xe8e0cc), box(7, 0.86, 0.8, 0.1, 0.12, 0.62, 0xe8e0cc))
    shine.push(box(2.06, 1.95, 0, 0.04, 0.5, 1.5, 0xffc470), drum(7.42, 0.2, 0.8, 0.5, 0.05, 0x5fb4ff, 'x', 0.5, 14))
    // The lock, and a plank.
    hull.push(box(0.35, 0.02, 0, 0.9, 0.12, 1.5, 0x5a5a52))
    for (const s of [-1, 1]) hull.push(box(0.2, 0.8, s * 0.95, 0.4, 1.6, 0.3, gold))
    hull.push(box(0.2, 1.66, 0, 0.4, 0.24, 2.2, gold))
    mesh(hull, paint, tug)
    mesh(shine, this.lit, tug)
    mesh([drum(5.4, 4.5, 0.4, 0.14, 0.2, 0xffffff, 'y', 0.14, 8), box(-0.02, 1.66, 0, 0.05, 0.1, 1.5, 0xffffff)], this.beacon, tug)
    tug.position.set(w + 0.15, 0, tz)
    this.add(tug)
    this.walls.push({ mesh: tug, hidden: () => false })

    this.add(this.stalls)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
  }
  tell(t: Tactical, now: number) {
    this.parts.forEach((p, i) => {
      const gone = i < t.air!.out
      if (gone && !p.gone) p.since = this.started ? now : -1e9
      p.gone = gone
    })
    const on = !!t.task?.got
    if (on !== this.opened.on) this.opened = { on, since: this.started ? now : -1e9 }
    this.started = true
    const mine = t.cover.filter((p) => isBurnt(t, p)), key = mine.join()
    if (key === this.key) return
    this.key = key
    for (const m of this.stalls.children as T.Mesh[]) m.geometry.dispose()
    this.stalls.clear()
    if (!mine.length) return
    const list = mine.flatMap((p) => burnt(p, p % fieldWidth + 0.5 - fieldWidth / 2, Math.floor(p / fieldWidth) + 0.5 - fieldHeight / 2)), m = new T.Mesh(mergeGeometries(list)!, this.seen)
    for (const g of list) g.dispose()
    m.castShadow = !this.light
    m.frustumCulled = false
    this.stalls.add(m)
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0
    // Three knocks, and a wait, and three knocks.
    const beat = s % 3.2, hit = beat < 1.2 ? (beat % 0.4) / 0.4 : 1, open = this.opened.on ? animate ? Math.min(1, (now - this.opened.since) / swing) : 1 : 0
    this.knock.visible = !open && (hit < 1 || !animate)
    this.knock.scale.setScalar(0.6 + 0.5 * (animate ? hit : 0.4))
    this.knock.material.color.setHex(gold).multiplyScalar(animate ? 0.9 * (1 - hit) : 0.6)
    this.leaf.rotation.y = -1.9 * open * open * (3 - 2 * open)
    this.leaf.position.x = this.shut + (open || !animate ? 0 : 0.03 * (1 - hit))
    this.lock.color.setHex(open ? 0x3cff9a : 0xffa428).multiplyScalar(open ? 1.2 : 1.1 + 0.8 * (1 - hit))
    this.sign.color.setHex(0xff5a3c).multiplyScalar(animate && (Math.sin(s * 23) > 0.9 || s % 7 < 0.5 && Math.sin(s * 60) > 0) ? 0.15 : 1.5)
    this.beacon.color.setHex(0xffa030).multiplyScalar(animate ? 0.5 + 1.6 * Math.max(0, Math.sin(s * 2.6)) ** 4 : 1.4)
    let going: Part | undefined
    for (const [i, p] of this.parts.entries()) {
      const u = p.gone ? animate ? Math.min(1, (now - p.since) / blow) : 1 : 0
      if (u > 0 && u < 1) going = p
      const on = Math.max(0, 1 - u * 2.4) * (u ? 0.4 + 0.6 * Number(Math.sin(s * 40 + i) > -0.2) : 1)
      p.lamps.color.setHex(0xffa050).multiplyScalar(on * (animate ? 1.5 + 0.12 * Math.sin(s * 3 + i) : 1.5)).add(cold)
      p.haze.color.setHex(0x26150a).multiplyScalar(on)
    }
    // The first of it's through the door before anybody is.
    if (!going && open && animate && now - this.opened.since < blow) going = { ...this.parts[0], since: this.opened.since }
    this.chips.visible = !!going
    if (going) {
      const age = (now - going.since) / 1000
      for (let i = 0; i < this.chips.count; i++) {
        const p = going.cells[Math.floor(noise(i * 3) * going.cells.length)], u = Math.max(0, age - 0.9 * noise(i + 7)), v = u * u
        this.peg.position.set(p % fieldWidth + noise(i) - fieldWidth / 2 - v * 1.2 * noise(i + 5), 0.1 + v * (1.2 + 2.4 * noise(i + 9)), Math.floor(p / fieldWidth) + noise(i + 2) - fieldHeight / 2 - v * (1.6 + 1.5 * noise(i + 1)))
        this.peg.rotation.set(s * 3 + i, i, s * 2)
        this.peg.scale.setScalar(u ? 0.5 + 1.5 * noise(i + 11) : 0.001)
        this.peg.updateMatrix()
        this.chips.setMatrixAt(i, this.peg.matrix)
      }
      this.chips.instanceMatrix.needsUpdate = true
    }
    if (this.over.visible && animate) for (const { mesh, home, spin, seed } of this.junk) {
      mesh.rotation.set(s * spin.x + seed, s * spin.y, s * spin.z)
      mesh.position.y = home.y + 0.3 * Math.sin(s * 0.3 + seed)
    }
  }
  cut(_off: boolean, _now: number) {}
  relight(now: number) {
    if (this.opened.since > 0) this.opened.since = now + 500
    for (const p of this.parts) if (p.gone && p === this.parts.filter((x) => x.gone).at(-1)) p.since = now + 500
  }
  duck(lens?: T.Vector3) {
    this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.7 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
  }
}
const cold = new T.Color(0x0a1420)
