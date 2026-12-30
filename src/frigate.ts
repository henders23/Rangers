import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { armoured, atWreck } from './flagship.ts'
import { setPieces } from './operations.ts'
import { atSlip } from './slipway.ts'
import { atCity } from './tower.ts'
import { atHall } from './drum.ts'
import { noise } from './particles.ts'
import { beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import { atAsh } from './air.ts'
import type { Tactical } from './tactics.ts'

// The front half of Vance's frigate, lying over on her side a bit. Torn open at the end you come in by, two Krell
// cutters clamped to her, and nine people in the bow with the lights on.
export const atProw = (t: Pick<Tactical, 'plan'>) => t.plan === 'prow'
// Ships with nothing under the holes in them.
export const holed = (t: Pick<Tactical, 'plan'>) => atWreck(t) || atProw(t) || atSlip(t) || atCity(t) || atHall(t) || atAsh(t)
// How far over she is. The deck's level, so it's everything else that leans.
export const lean = 0.16

const rib = 0x5a3328, plate = 0x5e4a42, inner = 0x43494d, rust = 0x583a2a, dark = 0x141518, steel = 0x7a8084, amber = 0x94691f, krell = 0x5a2a20, brass = 0x6e5228
// Where the deck stops on each row, either side, as it's drawn.
const edges = () => setPieces.prow.rows.map((r) => [r.search(/\S/), r.trimEnd().length])
export const doorAt = () => {
  const { rows } = setPieces.prow, y = rows.findIndex((r) => r.includes('*'))
  return rows[y].indexOf('*') + 0.5 - rows[0].length / 2
}
// Somebody who's been in there four days: sitting, or up and looking at the door.
const person = (x: number, z: number, i: number): Shape[] => {
  const up = i % 3 === 0, h = up ? 1 : 0.62, coat = [0x7f8c94, 0x9a8a6a, 0x5f7a80, 0x8c5a48][i % 4], turn = noise(i * 5) * 3
  return [
    box(x, h * 0.55, z, 0.34, h * 0.55, 0.22, coat, [0, turn, 0]), box(x, h * 0.2, z + (up ? 0 : 0.14), 0.26, h * 0.4, up ? 0.16 : 0.44, dark, [0, turn, 0]),
    tint(new T.IcosahedronGeometry(0.105, 1).translate(x, h * 0.98, z), [0xd0a078, 0x7a5238, 0xe0b894][i % 3]),
    ...(i % 2 ? [box(x, h * 1.02, z, 0.23, 0.06, 0.23, 0xe8e2d4)] : [tint(new T.IcosahedronGeometry(0.11, 0).translate(x, h * 1.05, z - 0.02), 0x2a1d16)]),
  ]
}

export class Frigate extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private alarm = new T.MeshBasicMaterial({ fog: false })
  private bolts: { mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>; bar: T.Object3D }[] = []
  private leaf = new T.Group()
  private waiting = new T.Group()
  private over = new T.Group()
  private drift: { mesh: T.Object3D; turn: number }[] = []
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private left = 3
  private open = false
  private opened = -1e9
  private started = false
  private clock = 0
  constructor(light: boolean, paint: T.Material) {
    super()
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const h = fieldHeight / 2, w = fieldWidth / 2, rows = edges()
    // Half her width on either side at any row, eased so she's a ship and not a staircase.
    const half = (z: number, s: number) => {
      let sum = 0
      for (let k = -2; k <= 2; k++) {
        const [a, b] = rows[Math.max(0, Math.min(rows.length - 1, Math.round(z + h - 0.5) + k))]
        sum += s < 0 ? w - a : b - w
      }
      return sum / 5 + 0.75
    }
    const quad = (a: T.Vector3Tuple, b: T.Vector3Tuple, c: T.Vector3Tuple, d: T.Vector3Tuple, hex: number, shade = 1) => {
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3))
      g.computeVertexNormals()
      const uv = [a, b, c, a, c, d].flatMap(([x, y, z]) => [z / 9, (Math.abs(x) - y) / 9])
      return tint(g, hex, shade * 1.35).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    }
    const armour = armoured()

    // ---- Her sides: ribs with the plating still on most of them, and a long way down underneath. ----
    const step = light ? 2.1 : 1.05
    for (const s of [-1, 1]) {
      const shell: Shape[] = [], bones: Shape[] = [], shine: Shape[] = [], skirt: Shape[] = [], warn: Shape[] = []
      for (let z = -h - 0.4, i = 0; z < h - 0.2; z += step, i++) {
        const to = Math.min(h, z + step), x0 = s * half(z, s), x1 = s * half(to, s), n = noise(i * 7 + s * 40)
        // Up: straight for a bit, then leaning in, with holes where somebody's been shooting.
        const torn = i < 2 ? 1.2 + n : 5
        shell.push(quad([x0, -0.1, z], [x1, -0.1, to], [x1, Math.min(torn, 2.3), to], [x0, Math.min(torn, 2.3), z], n > 0.7 ? rust : plate, 0.8 + 0.4 * n))
        if (torn > 3 && n > 0.24) shell.push(quad([x0, 2.3, z], [x1, 2.3, to], [x1 - s * 1.3, 4.9, to], [x0 - s * 1.3, 4.9, z], n > 0.8 ? rust : inner, 0.75 + 0.4 * noise(i + 9)))
        if (i % (light ? 1 : 2) === 0) {
          bones.push(beam([x0 - s * 0.12, -0.2, z], [x0 - s * 0.12, 2.3, z], 0.3, rib), beam([x0 - s * 0.12, 2.3, z], [x0 - s * 1.45, 5 - n * 0.8, z], 0.28, rib))
          warn.push(box(x0 - s * 0.32, 1.62, z, 0.09, 0.34, 0.16, 0xffffff))
          if (n > 0.35) shine.push(tint(new T.BoxGeometry(0.06, 0.3, 0.55).translate((x0 + x1) / 2 - s * 0.06, 1.15, (z + to) / 2), n > 0.7 ? 0x8fc4d8 : 0x2a4450, 0.8))
        }
        if (!light) for (const y of [0.42, 2.2]) bones.push(beam([x0 - s * 0.16, y, z], [x1 - s * 0.16, y, to], 0.11, y > 1 ? steel : rust))
        for (const [y0, k0, y1, k1] of [[-0.1, 1.02, -2.6, 1.05], [-2.6, 1.05, -6, 0.72], [-6, 0.72, -8, 0.2]]) skirt.push(quad([x0 * k0, y0, z], [x1 * k0, y0, to], [x1 * k1, y1, to], [x0 * k1, y1, z], noise(i * 3 + y1) > 0.75 ? rust : plate, 0.5 + 0.35 * noise(i + y0 * 5)))
      }
      const g = new T.Group()
      mesh(shell, armour, g)
      mesh(bones, paint, g)
      mesh(shine, this.lit, g)
      mesh(warn, this.alarm, g)
      this.add(g)
      this.walls.push({ mesh: g, hidden: (at) => at.x * s > w - 9 })
      mesh(skirt, armour)
    }

    // ---- The break: ragged plate, bent beams, and three decks down with somebody's lights still on. ----
    const torn: Shape[] = [], rooms: Shape[] = []
    for (let i = 0; i < (light ? 16 : 32); i++) {
      const x = -w + (i + 0.5) * fieldWidth / (light ? 16 : 32), out = 1.7 * noise(i * 3 + 5) ** 1.4
      if (Math.abs(x - this.gate()) > 1.7) torn.push(box(x, -0.12, -h - out / 2, light ? 1.9 : 0.94, 0.14, out, noise(i) > 0.6 ? rust : inner, [0.12 * noise(i + 9), 0, 0]))
      if (noise(i + 40) > 0.4) torn.push(beam([x, -0.35, -h + 0.4], [x + noise(i) - 0.5, -0.5 - 0.9 * noise(i + 2), -h - 0.8 - 1.8 * noise(i + 7)], 0.13, i % 3 ? rib : steel))
    }
    for (let d = 1; d < 4; d++) {
      const y = -d * 2.1, wide = [0, 16.4, 14.6, 10][d], n = light ? 6 : 9
      torn.push(box(0, y, -h + 2.4, wide * 2, 0.16, 5.4, inner))
      for (let i = 0; i < n; i++) {
        const x = -wide + (i + 0.5) * 2 * wide / n, on = noise(i * 5 + d * 31)
        torn.push(box(x - wide / n, y + 1, -h + 2.8, 0.14, 2, 5, rib))
        rooms.push(tint(new T.PlaneGeometry(2 * wide / n - 0.2, 1.9).rotateY(Math.PI).translate(x, y + 1.05, -h + 4.6), on > 0.45 ? 0xff9a4a : 0x1c2024, on > 0.45 ? 0.35 + 0.4 * on : 0.6))
        if (on > 0.45) rooms.push(tint(new T.BoxGeometry(0.8, 0.08, 0.2).translate(x, y + 1.85, -h + 2.6), 0xffc080, 1.8))
      }
    }
    for (let i = 0; i < (light ? 8 : 20); i++) {
      const x = -15 + 30 * noise(i * 3 + 70), y = -0.3 - 4 * noise(i + 20), long = 1 + 2.4 * noise(i + 33)
      // Everything that hangs, hangs the same wrong way.
      const curve = new T.QuadraticBezierCurve3(new T.Vector3(x, y, -h + 0.2), new T.Vector3(x + 0.1, y - 0.1, -h - 0.9), new T.Vector3(x + long * lean * 1.4, y - long, -h - 0.7))
      torn.push(tint(new T.TubeGeometry(curve, light ? 4 : 7, 0.05, 5), i % 5 ? dark : brass))
    }
    mesh(torn, paint)
    mesh(rooms, this.lit)

    // ---- The way back on: a gangway from her torn edge up to Kestrel's hatch. ----
    const gang: Shape[] = [], glow: Shape[] = [], gx = this.gate()
    gang.push(box(gx, 0.02, -h - 2, 2.1, 0.12, 4.2, 0x566068))
    for (const s of [-1, 1]) {
      gang.push(box(gx + s * 1.02, 0.5, -h - 2, 0.06, 0.06, 4.2, amber))
      for (let k = 0; k < 4; k++) gang.push(box(gx + s * 1.02, 0.26, -h - 0.4 - k * 1.1, 0.06, 0.5, 0.06, amber)), glow.push(tint(new T.BoxGeometry(0.1, 0.05, 0.3).translate(gx + s * 0.85, 0.1, -h - 0.4 - k * 1.1), 0x5affb0, 1.5))
    }
    gang.push(box(gx, 1.5, -h - 4.3, 3, 3, 0.7, 0x59615c), box(gx, 3.1, -h - 4.2, 3.4, 0.3, 1, amber))
    glow.push(tint(new T.BoxGeometry(1.7, 2.1, 0.1).translate(gx, 1.15, -h - 3.92), 0xffd9a0, 1.1))
    const way = new T.Group()
    mesh(gang, paint, way)
    mesh(glow, this.lit, way)
    this.add(way)

    // ---- The door, and the last room in the ship. ----
    const dx = doorAt(), z = h + 0.35, bulkhead: Shape[] = [], den: Shape[] = [], lamps: Shape[] = [], deep = 4.6
    for (const s of [-1, 1]) bulkhead.push(box(dx + s * 1.35, 0.85, z, 0.6, 1.9, 0.8, amber), box(dx + s * 4.6, 0.6, z, 5.9, 1.3, 0.4, plate), box(dx + s * 7.2, 0.5, z + 2.3, 0.4, 1.1, deep, plate))
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) bulkhead.push(box(dx + s * 1.35, 0.1 + k * 0.28, z - 0.41, 0.62, 0.13, 0.03, k % 2 ? dark : amber))
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) bulkhead.push(box(dx + s * (2.3 + k * 1.6), 0.66, z - 0.24, 0.22, 1.34, 0.14, rib), box(dx + s * (3.1 + k * 1.6), 0.62, z - 0.22, 1.1, 0.7, 0.06, k % 2 ? inner : rust), drum(dx + s * (3.1 + k * 1.6), 1.16, z - 0.26, 0.07, 1.5, steel, 'x', 0.07, 7))
    bulkhead.push(box(dx, 1.86, z, 3.3, 0.22, 0.9, amber))
    den.push(box(dx, -0.08, z + deep / 2, 14.6, 0.12, deep, 0x5c5a56), box(dx, 0.4, z + deep, 14.6, 1.1, 0.3, plate))
    // Bunks, boxes, and a line of washing.
    for (const x of [-5.8, -4.3, 4.6, 6]) den.push(box(dx + x, 0.3, z + deep - 1.1, 0.9, 0.14, 1.7, 0x8a8470), box(dx + x, 0.4, z + deep - 0.5, 0.7, 0.1, 0.4, 0xd8d2c0), box(dx + x, 0.13, z + deep - 1.1, 0.8, 0.22, 1.5, dark))
    for (let i = 0; i < 6; i++) den.push(box(dx - 2.6 + noise(i) * 6, 0.2, z + 3.3 + noise(i + 4) * 0.8, 0.5, 0.4, 0.4, i % 2 ? 0x6a4c30 : 0x4a5a50))
    for (let i = 0; i < 5; i++) lamps.push(tint(new T.CylinderGeometry(0.09, 0.09, 0.22, 8).translate(dx - 5 + i * 2.5, 0.52, z + 3 + 0.6 * noise(i)), 0xffc46a, 1.8))
    lamps.push(tint(new T.PlaneGeometry(12, deep - 0.8).rotateX(-Math.PI / 2).translate(dx, 0.0, z + deep / 2 + 0.1), 0x9a6a34, 0.5))
    mesh(bulkhead, paint)
    mesh(den, paint)
    mesh(lamps, this.lit)
    const folk: Shape[] = []
    for (let i = 0; i < 9; i++) folk.push(...person(dx + [-3.6, -2.7, -1.2, -0.3, 0.8, 1.7, 2.9, 3.8, 0.2][i], z + [2.2, 1.5, 1.7, 1.1, 1.3, 2.1, 1.6, 2.4, 2.6][i], i))
    mesh(folk, paint, this.waiting)
    this.add(this.waiting)
    const leaf: Shape[] = [box(0, 0.85, 0, 2.1, 1.7, 0.34, 0x5a6268), drum(0, 0.95, -0.24, 0.42, 0.12, steel, 'z', 0.42, 18), box(0, 0.95, -0.32, 0.72, 0.08, 0.06, brass), box(0, 0.95, -0.32, 0.08, 0.72, 0.06, brass)]
    for (const s of [-1, 1]) leaf.push(box(s * 0.8, 0.85, -0.2, 0.12, 1.6, 0.1, rib))
    mesh(leaf, paint, this.leaf)
    this.leaf.position.set(dx, 0, z)
    this.add(this.leaf)
    // Three bolts across the top, each with its own light, so you can count them from anywhere.
    for (let k = 0; k < 3; k++) {
      const bar = new T.Group(), x = dx + (k - 1) * 0.95
      mesh([drum(0, 0, 0, 0.13, 1.3, steel, 'z', 0.13, 12), box(0, 0, -0.5, 0.4, 0.34, 0.16, rib)], paint, bar)
      bar.position.set(x, 2.06, z)
      const lamp = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 0.2).translate(x, 2.03, z + 0.62), new T.MeshBasicMaterial({ fog: false }))
      this.add(bar, lamp)
      this.bolts.push({ mesh: lamp, bar })
    }
    // Her nose, going away under it.
    const nose: Shape[] = [], ribs: Shape[] = [], ring = (at: number): [number, number, number, number] => {
      const u = (at - h - deep) / 17
      return [7.5 * (1 - u) ** 0.8, 0.95 - 1.6 * u, -5.5 * (1 - u) - 1.6, at + 0.4]
    }
    for (let i = 0; i < 6; i++) {
      const [w0, t0, b0, z0] = ring(h + deep + i * 17 / 6), [w1, t1, b1, z1] = ring(h + deep + (i + 1) * 17 / 6)
      for (const s of [-1, 1]) {
        nose.push(quad([dx, t0 + 0.25, z0], [dx, t1 + 0.25, z1], [dx + s * w1 * 0.8, t1, z1], [dx + s * w0 * 0.8, t0, z0], i % 2 ? plate : rust, 0.8), quad([dx + s * w0 * 0.8, t0, z0], [dx + s * w1 * 0.8, t1, z1], [dx + s * w1, t1 - 1.2, z1], [dx + s * w0, t0 - 1.2, z0], plate, 0.65), quad([dx + s * w0, t0 - 1.2, z0], [dx + s * w1, t1 - 1.2, z1], [dx, b1, z1], [dx, b0, z0], rust, 0.45))
        ribs.push(beam([dx + s * w0 * 0.8, t0 + 0.05, z0], [dx, t0 + 0.3, z0], 0.16, rib))
      }
    }
    const bow = new T.Group()
    mesh(nose, armour, bow)
    mesh(ribs, paint, bow)
    this.add(bow)

    // ---- Two Krell cutters with their jaws in her. ----
    for (const [s, row] of [[-1, 11], [1, 11]] as const) {
      const one: Shape[] = [], hot: Shape[] = [], z = row + 0.5 - h, x = s * (half(z, s) + 0.1)
      one.push(box(x + s * 3.9, 0.7, z, 5, 2.2, 3, krell), box(x + s * 4.4, 2, z, 3.4, 0.7, 2.2, 0x43201a), box(x + s * 7, 0.6, z, 1.4, 1.5, 2.2, 0x33160f))
      for (const e of [-1, 1]) {
        one.push(drum(x + s * 7.9, 0.6, z + e * 1.1, 0.5, 1.6, dark, 'x', 0.62, 12), beam([x + s * 2, 1.4, z + e * 1.6], [x - s * 0.5, 2.5, z + e * 1.3], 0.34, brass), beam([x + s * 2, 0, z + e * 1.6], [x - s * 0.3, -0.9, z + e * 1.3], 0.34, brass), beam([x + s * 6, 0.8, z + e * 1.5], [x + s * 8.4, 2.2, z + e * 3], 0.2, krell))
        hot.push(tint(new T.CylinderGeometry(0.44, 0.44, 0.1, 12).rotateZ(Math.PI / 2).translate(x + s * 8.75, 0.6, z + e * 1.1), 0xff7030, 1.5), tint(new T.BoxGeometry(1.6, 0.14, 0.06).translate(x + s * 4.2, 1.25, z + e * 1.53), 0xffb050, 1.3))
      }
      one.push(drum(x + s * 0.8, 1, z, 1.35, 1.6, 0x3a2a24, 'x', 1.35, 14))
      hot.push(tint(new T.TorusGeometry(1.3, 0.07, 6, 20).rotateY(Math.PI / 2).translate(x - s * 0.25, 1, z), 0xff6a28, 1.7), tint(new T.CircleGeometry(1.1, 16).rotateY(-s * Math.PI / 2).translate(x - s * 0.2, 1, z), 0x401408, 1))
      const g = new T.Group()
      mesh(one, paint, g)
      mesh(hot, this.lit, g)
      this.add(g)
      this.walls.push({ mesh: g, hidden: (at) => at.x * s > w - 3 })
    }

    // ---- Lamps on their flexes, all leaning the same way. Only in the way from above. ----
    const flex: Shape[] = [], bulbs: Shape[] = []
    for (let i = 0; i < 15; i++) {
      const x = -12 + (i % 5) * 6, z = -h + 3 + Math.floor(i / 5) * 6.4, long = 1.7 + 0.7 * noise(i), top = 5.6
      if (Math.abs(x) > half(z, 1) - 1) continue
      flex.push(beam([x, top, z], [x + long * Math.sin(lean * 1.6), top - long, z], 0.035, dark), drum(x + long * Math.sin(lean * 1.6), top - long - 0.08, z, 0.3, 0.22, inner, 'y', 0.12, 10))
      if (noise(i + 3) > 0.3) bulbs.push(tint(new T.SphereGeometry(0.11, 8, 6).translate(x + (long + 0.2) * Math.sin(lean * 1.6), top - long - 0.2, z), 0xffb070, 1.7))
    }
    for (let i = 0; i < 6; i++) lattice(flex, [-half(-h + 1 + i * 3.6, -1) + 1.4, 5.5, -h + 1 + i * 3.6], [half(-h + 1 + i * 3.6, 1) - 1.4, 5.5, -h + 1 + i * 3.6], 0.9, rib, light ? 6 : 12)
    mesh(flex, paint, this.over)
    mesh(bulbs, this.lit, this.over)
    this.add(this.over)

    // ---- Outside: stars, and what's left of ten thousand people's ships, all at an angle. ----
    const out = new T.Group(), stars: number[] = []
    for (let i = 0; i < 700; i++) {
      const a = noise(i) * Math.PI * 2, y = -0.95 + 1.5 * noise(i + 900), r = 74
      stars.push(Math.cos(a) * Math.sqrt(1 - y * y) * r || 0, y * r, Math.sin(a) * Math.sqrt(Math.max(0, 1 - y * y)) * r)
    }
    out.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.4, 1.6, 2.1), size: 2, sizeAttenuation: false, fog: false })))
    out.add(new T.Mesh(new T.SphereGeometry(20, 40, 24).translate(-34, -14, -58), new T.MeshLambertMaterial({ color: 0x8a4a34, emissive: 0x180806, fog: false })))
    for (let i = 0; i < (light ? 9 : 16); i++) {
      const a = noise(i * 3 + 1) * Math.PI * 2, r = 30 + 22 * noise(i + 5), size = 1.6 + 4 * noise(i + 8) ** 2, one: Shape[] = [], hue = i % 3 ? 0x3a4046 : krell
      one.push(box(0, 0, 0, size * 2.6, size * 0.8, size, hue), box(size * 0.8, size * 0.5, 0, size, size * 0.5, size * 0.7, inner), beam([-size * 1.2, 0, 0], [-size * 2.1, size * 0.4, size * 0.3], size * 0.12, rib), beam([-size * 1.2, 0, size * 0.3], [-size * 1.9, -size * 0.5, size * 0.6], size * 0.1, rib))
      const m = mesh(one, paint, out)
      m.position.set(Math.cos(a) * r, -9 - 12 * noise(i + 14), Math.sin(a) * r)
      m.rotation.set(noise(i) * 6, noise(i + 1) * 6, noise(i + 2) * 6)
      this.drift.push({ mesh: m, turn: 0.00002 + 0.00005 * noise(i + 4) })
    }
    out.rotation.z = lean * 1.5
    this.add(out)
    this.paint(0, false)
  }
  // The end of the gangway, on the row they come in by.
  private gate() { return setPieces.prow.rows[0].indexOf('E') + 0.5 - fieldWidth / 2 }
  // How many bolts are still across, whether it's open, and how long she's got.
  tell(t: Tactical, now: number) {
    const k = t.task, open = !!k?.got
    this.left = k?.left ?? 0
    if (open && !this.open) this.opened = this.started ? now : -1e9
    this.open = open
    this.started = true
    this.clock = open ? Math.max(0, k!.by! - t.round) : 99
    this.waiting.visible = !open
  }
  relight(now: number) {
    if (this.open) this.opened = now
  }
  paint(now: number, animate: boolean) {
    const age = !this.open ? 0 : animate ? Math.min(1, (now - this.opened) / 1600) : 1, k = age * age * (3 - 2 * age)
    this.leaf.position.x = doorAt() + 2.15 * k
    this.bolts.forEach(({ mesh, bar }, i) => {
      const back = i >= this.left
      mesh.material.color.setHex(back ? 0x46ff9a : 0xff4a20).multiplyScalar(1.6)
      bar.position.z = fieldHeight / 2 + 0.35 + (back ? 0.75 : 0)
    })
    // The less time there is, the faster it goes.
    const beat = animate ? 0.5 + 0.5 * Math.sin(now * (this.clock < 4 ? 0.012 : 0.006)) : 1
    this.alarm.color.setHex(this.open ? 0xff2a10 : 0xffa050).multiplyScalar(this.open ? 0.3 + 2.2 * beat : 0.55)
    if (animate) for (const { mesh, turn } of this.drift) mesh.rotation.y = now * turn
  }
  cut(_off: boolean, _now: number) {}
  // With no lens it's being filmed, and it's all there.
  duck(lens?: T.Vector3) {
    this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.75 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
  }
}
