import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { setPieces } from './operations.ts'
import { noise } from './particles.ts'
import { rolled as beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import type { Tactical } from './tactics.ts'

// The launch slip of the Star-Forge. Three floors of staging either side of a Synth ship nobody's finished, a
// small star in a cage at the top of it that's going out, and a lot of hot metal underneath.
export const atSlip = (t: Pick<Tactical, 'plan'>) => t.plan === 'slip'
// Whether she's gone. She was sitting on the middle floor.
export const launched = (t: Tactical) => atSlip(t) && !!t.field?.gone.includes(10 * fieldWidth + 15)

export const slipway: Country = {
  name: 'slip', ground: 0x6a625c, rock: 0x5a5450, soil: 0x3a3430, stone: 0x4a4440, stain: [1.12, 0.94, 0.78], relief: 'dunes', wind: 0, clad: 0x6e5c50, trim: 0xd09024, marks: [], masts: [],
  lamp: 0xff8a40, sky: [0x2a0f08, 0x0b0504, 0xff6a24], low: { sun: 0xffb27a, power: 3.3, from: [-4, 11, -7], fill: 0x8a6a78, haze: 0x1c0a06, disc: [0.5, 0.7, 0.4] },
}

const girder = 0x4c4642, dark = 0x16130f, amber = 0xb07c22, steel = 0x7f7a74, rust = 0x6e3c22, shell = 0x33363a, plate = 0x4a4d50, copper = 0x8a5a34
// How far down the metal is.
const pool = -9

// Skin on the star, and on what's in the pool. Cells of it, with the heat in the cracks between, or the other way round.
function crust(seed: number, cells: number, colour: (edge: number, patch: number) => [number, number, number]) {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas'), n = c.width = c.height = 512, p = c.getContext('2d')!, picture = p.createImageData(n, n)
  // How near a pixel is to being halfway between two of them. It joins up with itself at the sides.
  const edge = (x: number, y: number, m: number) => {
    const u = x / n * m, v = y / n * m, i = Math.floor(u), j = Math.floor(v)
    let one = 9, two = 9
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const id = ((i + a + m) % m) * 57 + ((j + b + m) % m) * 131 + seed, d = Math.hypot(i + a + noise(id) - u, j + b + noise(id + 7) - v)
      if (d < one) [one, two] = [d, one]
      else if (d < two) two = d
    }
    return two - one
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    // Bent a bit, or they come out like paving.
    const wx = x + 7 * Math.sin(y * 6.283 * 5 / n) + 4 * Math.sin(y * 6.283 * 13 / n), wy = y + 7 * Math.sin(x * 6.283 * 4 / n) + 4 * Math.sin(x * 6.283 * 11 / n)
    const patch = 0.5 + 0.25 * Math.sin(x * 6.283 * 2 / n + 3 * Math.sin(y * 6.283 / n)) + 0.25 * Math.sin(y * 6.283 * 3 / n + 2 * Math.sin(x * 6.283 * 2 / n))
    const [r, g, b] = colour(Math.min(edge(wx, wy, cells), 0.35 + edge(wx, wy, cells * 3) * 0.9), patch)
    picture.data.set([r, g, b, 255], (y * n + x) * 4)
  }
  p.putImageData(picture, 0, 0)
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  return map
}
const slag = (edge: number, patch: number): [number, number, number] => { const k = Math.exp(-edge * (6 + 9 * (1 - patch))) * (0.35 + 0.65 * patch); return [26 + 229 * k, 9 + 120 * k * k, 6 + 26 * k ** 4] }
const skin = (edge: number, patch: number): [number, number, number] => { const k = Math.min(1, edge * 2.2 + 0.15) * (0.4 + 0.75 * patch); return [70 + 185 * Math.min(1, k * 1.2), 14 + 150 * k ** 1.5, 6 + 60 * k ** 3] }

// Her lines, tail to nose: how far down the slip, half as wide, and how deep under the top of her.
const lines: [z: number, wide: number, deep: number][] = [[-7.6, 1.7, 1.7], [-6.4, 2.9, 2.6], [-2, 3.35, 3], [3, 3.2, 2.8], [6.6, 2.4, 2.1], [9.2, 1.1, 1.1], [10.4, 0.25, 0.4]]
const shape = (z: number) => {
  const i = Math.max(1, lines.findIndex((s) => s[0] >= z)), a = lines[i < 1 ? 1 : i - 1], b = lines[Math.max(1, i)], k = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])))
  return { wide: a[1] + (b[1] - a[1]) * k, deep: a[2] + (b[2] - a[2]) * k }
}
// How much the slip falls away, going south.
const tilt = 0.075

export class Slipway extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private seams = new T.MeshBasicMaterial({ color: 0xff7a2a, fog: false })
  private metal: T.MeshBasicMaterial
  private face: T.MeshBasicMaterial
  private halo: T.MeshBasicMaterial
  private sign = new T.MeshBasicMaterial({ fog: false })
  private star = new T.Group()
  private cage: T.Object3D[] = []
  private ship = new T.Group()
  private ribs = new T.Group()
  private over = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  // What holds each floor up. It goes when the floor does.
  private legs: T.Group[] = []
  // The light coming up either side of her.
  private pit: T.Mesh[] = []
  private went: number[]
  private slabs: { mesh: T.InstancedMesh; cells: number[] }[] = []
  private sparks: T.Points<T.BufferGeometry, T.PointsMaterial>
  private embers: T.Points
  private car = new T.Group()
  private handle = new T.Group()
  private carWas = 0
  private carTo = 0
  private carAt = -1e9
  private pulled = false
  private gone: boolean[]
  private started = false
  private spot = new T.Object3D()
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2, falls = setPieces.slip.falls
    this.gone = falls.map(() => false)
    this.went = falls.map(() => -1e9)

    // ---- Underneath: everything it was making, still hot. ----
    this.metal = new T.MeshBasicMaterial({ map: crust(40, 11, slag), fog: false })
    this.metal.map?.repeat.set(4, 4)
    this.add(new T.Mesh(new T.PlaneGeometry(130, 130).rotateX(-Math.PI / 2).translate(0, pool, 0), this.metal))

    // ---- The star, in its cage, at the top of the slip. ----
    this.face = new T.MeshBasicMaterial({ map: crust(7, 9, skin), fog: false })
    this.face.map?.repeat.set(3, 2)
    this.halo = new T.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, side: T.BackSide, fog: false })
    this.star.add(new T.Mesh(new T.SphereGeometry(7, light ? 28 : 44, light ? 18 : 28), this.face))
    for (const r of [7.7, 8.8, 10.4]) this.star.add(new T.Mesh(new T.SphereGeometry(r, 28, 18), this.halo))
    for (const [i, r] of [9.6, 11, 12.4].entries()) {
      const ring: Shape[] = [tint(new T.TorusGeometry(r, 0.34, 6, light ? 36 : 60), i === 1 ? amber : girder)]
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2
        ring.push(box(Math.cos(a) * r, Math.sin(a) * r, 0, 1.2, 1.2, 1, k % 3 ? steel : rust, [0, 0, a]))
        // Claws pointing in at it.
        if (k % 2) ring.push(beam([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a) * (r - 1.7), Math.sin(a) * (r - 1.7), 0], 0.3, copper))
      }
      const g = new T.Group()
      mesh(ring, paint, g)
      g.rotation.set([0.4, 1.2, 0.2][i], [0.3, 0.2, 1.2][i], 0)
      this.cage.push(g)
      this.star.add(g)
    }
    this.star.position.set(-3, 13.5, -h - 21)
    this.add(this.star)
    // What the cage hangs from.
    const back: Shape[] = [], glows: Shape[] = []
    for (const s of [-1, 1]) {
      lattice(back, [-3 + s * 15, pool, -h - 21], [-3 + s * 15, 34, -h - 21], 2.4, girder, light ? 8 : 16)
      back.push(beam([-3 + s * 15, 13.5, -h - 21], [-3 + s * 12, 13.5, -h - 21], 1.3, amber))
    }

    // ---- The wall behind the top floor: furnace doors, ducts, and the shaft the lift comes down. ----
    const wall = -h - 1.6
    for (let i = 0; i < 9; i++) {
      const x = -w - 6 + i * 5.5, n = noise(i + 3)
      if (Math.abs(x - 11.5) < 3) continue
      back.push(box(x, 1.4 + n, wall - 0.6, 5.2, 4.6 + 2 * n, 1.2, i % 2 ? 0x4e403a : 0x453a36), box(x, 0.3, wall + 0.1, 5.4, 0.5, 0.5, amber))
      for (const k of [-1.7, 0, 1.7]) back.push(box(x + k, 2.6, wall + 0.06, 0.3, 4, 0.3, girder))
      // A door with a fire behind it, or one that's gone out.
      const on = noise(i * 5 + 1) > 0.35
      glows.push(tint(new T.PlaneGeometry(2.3, 0.5).translate(x + 0.85, 2.7, wall + 0.05), on ? 0xff7a28 : 0x3a1408, on ? 1.6 : 1), tint(new T.PlaneGeometry(1.2, 0.3).translate(x - 0.85, 3.3, wall + 0.05), on ? 0xffa040 : 0x2a0f08, 1.2))
      back.push(drum(x, 4.6 + n * 2, wall - 0.5, 0.55, 5.4, copper, 'x', 0.55, 12))
    }
    for (const x of [-20, -15, 9, 18]) back.push(drum(x, 9, wall - 1.4, 0.8, 11, rust, 'y', 0.8, 14), drum(x, 5.4, wall - 1.4, 1, 0.5, steel, 'y', 1, 14), drum(x, 11, wall - 1.4, 1, 0.5, steel, 'y', 1, 14))
    const north = new T.Group()
    mesh(back, paint, north)
    mesh(glows, this.lit, north)
    this.add(north)
    this.walls.push({ mesh: north, hidden: (at) => at.z < -h - 1 })

    // The lift: a cage in a shaft that goes a long way up.
    const lx = 27.5 - w, lz = 0.9 - h, shaft: Shape[] = [], bright: Shape[] = [], car: Shape[] = [], glass: Shape[] = []
    for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) shaft.push(box(lx + x, 13, lz + z, 0.2, 23, 0.2, amber))
    for (let y = 5.2; y < 24; y += 2.2) for (const z of [-1, 1]) shaft.push(box(lx, y, lz + z, 3, 0.14, 0.14, girder), beam([lx - 1.5, y, lz + z], [lx + 1.5, y + 2.2, lz + z], 0.09, girder))
    shaft.push(box(lx, 2.02, lz, 3.3, 0.2, 2.3, girder))
    for (let k = 0; k < 6; k++) shaft.push(box(lx - 1.4 + k * 0.56, 2.13, lz + 1.12, 0.3, 0.03, 0.18, k % 2 ? dark : 0xf0b030))
    const post = new T.Group()
    mesh(shaft, paint, post)
    this.add(post)
    this.walls.push({ mesh: post, hidden: () => true })
    car.push(box(0, 0.06, 0, 2.7, 0.12, 1.8, steel), box(0, 1.2, -0.86, 2.7, 2.2, 0.1, plate), box(0, 0.6, 0.86, 0.1, 1.1, 0.08, amber))
    for (const s of [-1, 1]) car.push(box(s * 1.3, 0.62, 0, 0.1, 1.1, 1.8, amber), box(s * 1.3, 1.2, 0.86, 0.1, 2.3, 0.1, amber))
    glass.push(tint(new T.PlaneGeometry(2.2, 0.36).translate(0, 1.7, -0.8), 0xfff0c8, 2), tint(new T.BoxGeometry(2.5, 0.03, 0.08).translate(0, 0.14, 0.86), 0x7dffb0, 2))
    mesh(car, paint, this.car)
    mesh(glass, this.lit, this.car)
    this.car.position.set(lx, 1.94, lz)
    this.add(this.car)
    // The lamp over the door: red till it's here.
    this.add(new T.Mesh(new T.BoxGeometry(0.7, 0.12, 0.12).translate(lx, 2.2, lz + 1.15), this.sign))

    // The lever. It's as tall as anybody who's ever had to hold it.
    const [cx, cy] = setPieces.slip.lever, vx = cx + 0.5 - w, vz = cy + 0.5 - h, stand: Shape[] = []
    stand.push(box(vx, 2.02, vz - 0.34, 0.6, 0.22, 0.3, amber), box(vx, 2.2, vz - 0.42, 0.5, 0.3, 0.14, girder), drum(vx, 2.2, vz - 0.32, 0.13, 0.62, steel, 'x', 0.13, 12))
    mesh(stand, paint)
    mesh([beam([0, 0, 0], [0, 0.72, 0], 0.07, steel), tint(new T.SphereGeometry(0.1, 10, 8).translate(0, 0.76, 0), 0xd8401c)], paint, this.handle)
    this.handle.position.set(vx, 2.2, vz - 0.32)
    this.add(this.handle)
    // And a cable from one to the other, so you can see which it belongs to.
    const run = new T.CatmullRomCurve3([[vx, 1.96, vz - 0.45], [vx + 1.2, 1.96, vz - 1], [lx - 2.2, 1.96, lz + 0.6], [lx - 1.5, 2.1, lz + 0.8]].map(([x, y, z]) => new T.Vector3(x, y, z)))
    mesh([tint(new T.TubeGeometry(run, 20, 0.045, 6), 0xd89020)], paint)

    // ---- Her. Ribs, half her plates, and somebody was still welding. ----
    const hull: Shape[] = [], hot: Shape[] = [], bones: Shape[] = [], n = light ? 24 : 40, from = lines[0][0], to = lines[lines.length - 1][0], step = (to - from) / n
    const around: [x: number, y: number][] = [[0, 0], [0.62, 0], [0.94, -0.16], [1, -0.5], [0.7, -0.92], [0, -1]]
    const quad = (a: T.Vector3Tuple, b: T.Vector3Tuple, c: T.Vector3Tuple, d: T.Vector3Tuple, hex: number, shade: number) => {
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3))
      g.computeVertexNormals()
      return tint(g, hex, shade)
    }
    for (let i = 0; i < n; i++) {
      const z0 = from + i * step, z1 = z0 + step, a = shape(z0), b = shape(z1)
      for (const s of [-1, 1]) for (let k = 0; k < around.length - 1; k++) {
        const [x0, y0] = around[k], [x1, y1] = around[k + 1], v = noise(i * 13 + k * 5 + s * 400)
        // Finished at the nose and hardly started at the stern.
        if (v > 0.38 + 0.62 * (i / n) + (k > 3 ? 0.4 : 0)) continue
        const at = (x: number, y: number, z: number, l: typeof a): T.Vector3Tuple => [s * x * l.wide, y * l.deep, z]
        hull.push(quad(at(x0, y0, z0, a), at(x0, y0, z1, b), at(x1, y1, z1, b), at(x1, y1, z0, a), v > 0.3 ? shell : plate, 0.8 + 0.7 * noise(i * 3 + k)))
      }
      if (i % 2 === 0) for (const s of [-1, 1]) for (let k = 0; k < around.length - 1; k++) {
        const [x0, y0] = around[k], [x1, y1] = around[k + 1]
        hull.push(beam([s * x0 * a.wide * 0.97, y0 * a.deep - 0.04, z0], [s * x1 * a.wide * 0.97, y1 * a.deep - 0.04, z0], 0.13, i % 4 ? rust : copper))
      }
      // What runs her, showing through.
      if (i > 2 && i < n * 0.75 && i % 3 === 0) hot.push(new T.BoxGeometry(1.1, 0.16, 0.34).translate(0, -0.7, z0))
    }
    hull.push(box(0, -0.62, (from + to) / 2 - 0.6, 0.7, 0.5, to - from - 2.6, dark), box(0, 0.05, 6, 0.5, 0.12, 6, plate))
    for (const s of [-1, 1]) hull.push(drum(s * 1.05, -1.1, from - 0.3, 0.72, 1.5, 0x3a332e, 'z', 0.86, 14), drum(s * 1.05, -1.1, from - 1.06, 0.6, 0.06, dark, 'z', 0.6, 14), drum(s * 1.7, -0.75, -1, 0.14, 9, copper, 'z', 0.14, 8))
    // Eyes. They're all built with eyes.
    for (const s of [-1, 1]) hot.push(new T.BoxGeometry(0.5, 0.07, 0.24).rotateY(s * 0.5).translate(s * 0.62, -0.12, 9.25))
    mesh(hull, paint, this.ship)
    const glow = new T.Mesh(mergeGeometries(hot.map((g) => g.toNonIndexed()))!, this.seams)
    this.ship.add(glow)
    // Ribs that go right up, on the end they hadn't got to. Only for the camera: they'd be in the way.
    for (let i = 0; i < 7; i++) {
      const z = -7 + i * 1.5, l = shape(z), high = 4.4 - 0.4 * i + 0.8 * noise(i + 5)
      for (const s of [-1, 1]) {
        bones.push(beam([s * l.wide, -0.4, z], [s * (l.wide + 0.5), high * 0.55, z], 0.24, rust), beam([s * (l.wide + 0.5), high * 0.55, z], [s * l.wide * 0.72, high, z], 0.22, copper))
        if (i < 6) bones.push(beam([s * (l.wide + 0.5), high * 0.55, z], [s * (l.wide + 0.5), high * 0.5, z + 1.5], 0.12, steel))
      }
    }
    mesh(bones, paint, this.ribs)
    this.ship.add(this.ribs)
    this.ship.rotation.x = tilt
    this.add(this.ship)

    // ---- What's holding the floors up, and the lip of each. ----
    const across = (y: number) => [-w + 0.5, -w + 5.5, -w + 11.6, w - 11.6, w - 5.5, w - 0.5].map((x) => [x, y + 0.5 - h] as const)
    const floor = (row: number) => heightAt(t.field, row * fieldWidth + 8)
    const under = (rows: number[], to: T.Group) => {
      const parts: Shape[] = [], hotter: Shape[] = []
      for (const row of rows) for (const [x, z] of across(row)) {
        const top = floor(row) - 0.1
        parts.push(beam([x, pool, z], [x, top, z], 0.34, girder))
        if (!light) parts.push(beam([x, pool + 2, z], [x + (x < 0 ? 4.6 : -4.6), top - 0.4, z], 0.16, rust))
      }
      const first = Math.min(...rows), last = Math.max(...rows)
      for (const s of [-1, 1]) {
        // The outside edge, and the side of the pit with the light coming up it.
        parts.push(box(s * (w + 0.12), floor(first) - 0.28, (first + last + 1) / 2 - h, 0.24, 0.6, last - first + 1, amber))
        const z0 = Math.max(5, first) - h, z1 = Math.min(18, last) + 1 - h
        if (last < 5 || z1 <= z0) continue
        const g = new T.PlaneGeometry(z1 - z0, 3.4, 1, 1).rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2).translate(s * 4.02, floor(Math.max(5, first)) - 1.75, (z0 + z1) / 2), at = g.attributes.position, c = new Float32Array(at.count * 3), hi = new T.Color(0x1a0f0b), lo = new T.Color(0xff5a18)
        for (let i = 0; i < at.count; i++) hi.clone().lerp(lo, at.getY(i) < -1 ? 1 : 0).toArray(c, i * 3)
        g.deleteAttribute('uv')
        g.setAttribute('color', new T.BufferAttribute(c, 3))
        hotter.push(g.toNonIndexed())
      }
      mesh(parts, paint, to)
      this.pit.push(mesh(hotter, this.lit, to))
    }
    falls.forEach((f) => {
      const g = new T.Group(), rows = [...new Set(f.tiles.map(([, y]) => y))]
      under([rows[0], rows[rows.length - 1]], g)
      this.legs.push(g)
      this.add(g)
      // Every plate of it, for when it goes.
      const cells = f.tiles.map(([x, y]) => y * fieldWidth + x), m = new T.InstancedMesh(new T.BoxGeometry(0.98, 0.14, 0.98), new T.MeshLambertMaterial({ color: 0x6a5a50, emissive: 0x3a1206 }), cells.length)
      m.visible = false
      this.slabs.push({ mesh: m, cells })
      this.add(m)
    })
    const still = new T.Group()
    under([0, 4], still)
    this.add(still)

    // ---- Staging and cranes, either side and over the top. ----
    for (const s of [-1, 1]) {
      const side: Shape[] = [], lamps: Shape[] = []
      for (let i = 0; i < 5; i++) {
        const z = -h + 1 + i * 5.2, x = s * (w + 4)
        lattice(side, [x, pool, z], [x, 13 + 2 * noise(i + s), z], 1.3, i % 2 ? girder : rust, light ? 7 : 14)
        for (const y of [-3.5, 1, 5.5]) if (i < 4) side.push(box(x, y, z + 2.6, 1.8, 0.14, 5.2, 0x35302c), box(x - s * 0.9, y + 0.6, z + 2.6, 0.06, 0.06, 5.2, amber))
        if (noise(i * 3 + s * 7) > 0.3) lamps.push(tint(new T.BoxGeometry(0.2, 0.2, 0.9).translate(x - s * 0.8, 5.2, z + 1.2), 0xffc070, 2))
      }
      side.push(beam([s * (w + 4), 12, -h - 2], [s * (w + 4), 12, h + 6], 0.7, amber))
      const g = new T.Group()
      mesh(side, paint, g)
      mesh(lamps, this.lit, g)
      this.add(g)
      this.walls.push({ mesh: g, hidden: (at) => at.x * s > w - 2 })
    }
    const top: Shape[] = [], bulbs: Shape[] = []
    for (const z of [-3.5, 6]) {
      top.push(box(0, 12.6, z, fieldWidth + 9, 0.9, 1, amber), box(z > 0 ? 9 : 4, 11.8, z, 2, 1, 1.6, 0x39332e), beam([z > 0 ? 9 : 4, 11.4, z], [z > 0 ? 9 : 4, 7.4, z], 0.1, dark))
      // One of them's still got a piece of her on the end.
      top.push(z > 0 ? box(9, 6.9, z, 3.4, 1, 0.24, shell, [0.2, 0.3, 0.1]) : drum(4, 7.1, z, 0.34, 0.6, steel, 'y', 0.2, 10))
      for (const x of [-12, 0, 12]) top.push(drum(x, 11.8, z, 0.6, 0.4, dark, 'y', 0.3, 12)), bulbs.push(tint(new T.CylinderGeometry(0.5, 0.5, 0.06, 12).translate(x, 11.56, z), 0xffc890, 2))
    }
    for (let i = 0; i < (light ? 5 : 10); i++) {
      const x = -14 + 28 * noise(i + 80), z = -8 + 14 * noise(i + 90), long = 2 + 5 * noise(i + 100)
      top.push(beam([x, 12.4, z], [x, 12.4 - long, z], 0.06, dark))
    }
    mesh(top, paint, this.over)
    mesh(bulbs, this.lit, this.over)
    this.add(this.over)

    const cloud = (count: number, size: number, hex: number, glow: number) => new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(count * 3), 3)), new T.PointsMaterial({ color: new T.Color(hex).multiplyScalar(glow), size, transparent: true, opacity: 0.9, depthWrite: false, fog: false }))
    this.sparks = cloud(light ? 30 : 60, 0.07, 0xffd890, 2.4)
    this.embers = cloud(light ? 70 : 180, 0.055, 0xff7a28, 2)
    this.add(this.sparks, this.embers)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.paint(0, false)
  }
  tell(t: Tactical, now: number) {
    this.slabs.forEach(({ cells }, i) => {
      const gone = t.field!.gone.includes(cells[0])
      if (gone === this.gone[i]) return
      this.gone[i] = gone
      this.went[i] = this.started && gone ? now : -1e9
    })
    const s = t.slip, held = !!s && t.units.some((u) => !u.hostile && u.hp && u.pos === s.lever), to = s?.done ? 2 : s?.here ? 0 : 1
    if (to !== this.carTo) {
      this.carWas = this.car.position.y - 1.94
      this.carTo = to
      this.carAt = this.started ? now : -1e9
    }
    this.pulled = held
    this.started = true
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0
    // It swells, and every so often it nearly doesn't come back.
    const beat = 0.62 + 0.2 * Math.sin(s * 0.9) + 0.12 * Math.sin(s * 2.3), dip = animate && noise(Math.floor(s / 1.7) + 11) > 0.82 ? 0.45 : 1
    this.face.color.setRGB(2.1, 1.5, 1.1).multiplyScalar(beat * dip)
    this.halo.opacity = 0.13 * beat * dip
    this.star.children[0].rotation.set(0.2, s * 0.05, 0.1)
    this.cage.forEach((g, i) => { g.rotation.z = s * [0.07, -0.05, 0.03][i] })
    if (this.metal.map) this.metal.map.offset.set(s * 0.004, s * 0.007)
    this.metal.color.setRGB(1.15, 0.9, 0.8).multiplyScalar(0.8 + 0.12 * Math.sin(s * 0.7))
    this.seams.color.setRGB(3, 1, 0.3).multiplyScalar(0.55 + 0.35 * Math.sin(s * 1.9))
    const age = (i: number) => (!this.gone[i] ? 0 : animate ? (now - this.went[i]) / 1000 : 99)
    this.slabs.forEach(({ mesh, cells }, i) => {
      const a = age(i)
      this.legs[i].visible = a < 3
      this.legs[i].position.y = -3.4 * Math.max(0, a - 0.5) ** 2
      this.legs[i].rotation.z = 0.05 * Math.max(0, a - 0.5) ** 2 * (i % 2 ? 1 : -1)
      mesh.visible = a > 0 && a < 3
      if (!mesh.visible) return
      cells.forEach((p, k) => {
        // From the outside in, and nothing goes level.
        const late = 0.5 * noise(p) + 0.25 * noise(Math.floor(p / 5)), fall = Math.max(0, a - late), y = [0, 0, 0.96, 0.96][i] - 0.09 - 4.9 * fall * fall
        this.spot.position.set(p % fieldWidth + 0.5 - fieldWidth / 2, y, Math.floor(p / fieldWidth) + 0.5 - fieldHeight / 2)
        this.spot.rotation.set(fall * (noise(p + 5) - 0.5) * 3, 0, fall * (noise(p + 9) - 0.5) * 3)
        this.spot.scale.setScalar(y < pool ? 0 : 1)
        this.spot.updateMatrix()
        mesh.setMatrixAt(k, this.spot.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    })
    // She shifts as each floor goes from under her nose, and then she goes.
    const jolt = (i: number) => (this.gone[i] ? 1 - Math.exp(-3 * age(i)) * Math.cos(9 * age(i)) : 0)
    const off = age(2), slide = Math.max(0, off - 1.5), run = slide * slide * 1.4
    this.ship.visible = !this.gone[2] || off < 5.6
    for (const m of this.pit) m.visible = off < 1.5
    this.ship.rotation.x = tilt + 0.018 * jolt(0) + 0.022 * jolt(1) + Math.min(0.5, run * 0.018)
    this.ship.position.set(0, 0.42 - 0.12 * jolt(0) - 0.16 * jolt(1) - run * 0.1 - Math.max(0, run - 7) ** 1.5 * 0.24, 0.5 * jolt(1) + run)
    // The lift, on its way.
    const k = animate ? Math.min(1, Math.max(0, (now - this.carAt) / 1900)) : 1, there = [0, 15, 24][this.carTo]
    this.car.position.y = 1.94 + this.carWas + (there - this.carWas) * k * k * (3 - 2 * k)
    this.sign.color.setHex(this.carTo === 0 ? 0x4aff90 : 0xff3a1c).multiplyScalar(this.carTo === 1 && animate && Math.floor(now / 500) % 2 ? 0.7 : 2.2)
    this.handle.rotation.x += ((this.pulled ? 1.05 : -0.45) - this.handle.rotation.x) * (animate ? 0.12 : 1)
    const fly = (points: T.Points, f: (i: number) => [number, number, number]) => {
      const at = points.geometry.attributes.position as T.BufferAttribute
      for (let i = 0; i < at.count; i++) at.setXYZ(i, ...f(i))
      at.needsUpdate = true
    }
    // Nobody told the welder.
    this.sparks.visible = animate && !this.gone[2] && Math.floor(s * 0.8) % 3 > 0
    if (this.sparks.visible) fly(this.sparks, (i) => { const u = (s * 1.3 + noise(i)) % 1, a = noise(i + 40) * 6.28, r = 1.6 * u * noise(i + 70); return [2.9 + Math.cos(a) * r, 0.9 + 0.9 * u - 3.4 * u * u, -4.6 + Math.sin(a) * r] })
    // And up it comes.
    const up = off - 4.9
    if (animate && up > 0 && up < 2.6) {
      this.sparks.visible = true
      fly(this.sparks, (i) => { const a = noise(i) * 6.28, r = up * (1 + 4 * noise(i + 30)), v = 9 + 9 * noise(i + 60); return [Math.cos(a) * r, Math.max(pool, pool + v * up - 6 * up * up), 18 + Math.sin(a) * r] })
      this.metal.color.multiplyScalar(1 + 1.6 * Math.max(0, 1 - up / 1.4))
    }
    this.sparks.material.size = up > 0 ? 0.5 : 0.07
    this.embers.visible = animate
    if (animate) fly(this.embers, (i) => { const u = (s * (0.05 + 0.05 * noise(i + 9)) + noise(i)) % 1, side = i % 3; return [(side ? (noise(i + 20) - 0.5) * 9 : (noise(i + 20) - 0.5) * 48) + Math.sin(s + i) * 0.4, pool + 20 * u, (noise(i + 50) - 0.5) * 34] })
  }
  relight(now: number) {
    if (this.gone[2]) this.went[2] = now
  }
  duck(lens?: T.Vector3) {
    this.halo.visible = !lens
    this.ribs.visible = this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.75 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
  }
}
