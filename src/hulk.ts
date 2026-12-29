import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { setPieces } from './operations.ts'
import { noise } from './particles.ts'
import { tileX, tileZ } from './playback.ts'
import { weathered } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// Kestrel 9 as Brack and Hask found her: up on trestles along the north side of the breakers' yard, half her
// plates off, and not a light on. Each relay brings some of her back.

// How much of her is working: nothing, one relay, or both.
export const awake = (t: Pick<Tactical, 'plan' | 'recorder' | 'fuse'>) => t.plan !== 'breakers' ? 0 : t.fuse ? 2 : t.recorder < 0 ? 1 : 0
export const inYard = (t: Pick<Tactical, 'plan'>) => t.plan === 'breakers'
// Where the two of them are, whether or not they've been done.
export function relays(t: Pick<Tactical, 'landSeed'>) {
  const rows = [...setPieces.breakers.rows]
  if (t.landSeed % 2) rows.reverse()
  return ['*', '!'].map((c) => rows.join('').indexOf(c))
}

// Tail to nose: along, half as wide, up to, down to.
const tail = -9.2, nose = 25
const stations: [x: number, wide: number, top: number, low: number][] = [
  [tail, 2.35, 2.2, 2.1], [-6.4, 2.7, 2.6, 2.4], [-3.2, 2.7, 2.6, 2.4], [-2.7, 2.3, 2.15, 2.1], [3, 2.25, 2.1, 2], [3.4, 2.5, 2.35, 2.05],
  [8.5, 2.3, 2.1, 1.75], [9, 2, 1.8, 1.6], [15, 1.35, 1.2, 1.1], [20.5, 0.72, 0.6, 0.62], [nose, 0.06, 0.05, 0.08],
]
// Once round her, starting underneath and coming up the side that faces the yard.
const section: [z: number, y: number][] = [[0, -1], [0.55, -1], [1, -0.4], [1, 0.12], [0.6, 0.84], [0, 1], [-0.6, 0.84], [-1, 0.12], [-1, -0.4], [-0.55, -1], [0, -1]]
export const berth = { y: 3.55, z: () => -fieldHeight / 2 - 3.9 * bulk() }
// She fills the north side of the yard, however big the yard is.
export const bulk = () => fieldWidth > 20 ? 1.5 : 1
const along = (x: number) => {
  const i = Math.max(1, stations.findIndex((s) => s[0] >= x)), a = stations[i - 1], b = stations[i], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])))
  return { wide: a[1] + (b[1] - a[1]) * k, top: a[2] + (b[2] - a[2]) * k, low: a[3] + (b[3] - a[3]) * k }
}

// Plates, seams, rust and her name, painted on one long sheet that wraps round her.
function skin() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas'), w = c.width = 2048, h = c.height = 1024, p = c.getContext('2d')!
  p.fillStyle = '#7d7265'
  p.fillRect(0, 0, w, h)
  for (let row = 0; row < 26; row++) {
    const y = row * h / 26
    for (let x = -40 * noise(row), k = 0; x < w; k++) {
      const long = 38 + 90 * noise(row * 37 + k * 5), n = noise(row * 11 + k * 17 + 3)
      p.fillStyle = n > 0.86 ? '#7c4a2f' : n > 0.72 ? '#66493a' : n > 0.4 ? '#7c7165' : n > 0.16 ? '#70665c' : '#8c8172'
      p.fillRect(x, y, long, h / 26)
      p.fillStyle = '#00000055'
      p.fillRect(x, y, 2, h / 26)
      p.fillStyle = '#ffffff1c'
      p.fillRect(x + 2, y, 1.5, h / 26)
      for (let r = 6; r < long - 4; r += 12) {
        p.fillStyle = '#0000004a'
        p.fillRect(x + r, y + 4, 2, 2)
      }
      x += long
    }
    p.fillStyle = '#0000006a'
    p.fillRect(0, y, w, 2)
    p.fillStyle = '#ffffff18'
    p.fillRect(0, y + 2, w, 1.5)
  }
  // Streaks, always downhill from something.
  for (let i = 0; i < 700; i++) {
    const x = noise(i) * w, y = noise(i + 900) * h, long = 14 + 90 * noise(i + 300) ** 2
    const run = p.createLinearGradient(0, y, 0, y + long)
    run.addColorStop(0, i % 3 ? '#7a321466' : '#1a100a66')
    run.addColorStop(1, '#7a321400')
    p.fillStyle = run
    p.fillRect(x, y, 2 + 7 * noise(i + 77), long)
  }
  const at = (x: number) => (x - tail) / (nose - tail) * w
  // The side that faces the yard runs from about a sixth of the way up the sheet to a bit under half.
  const side = h * 0.71
  const hazard = (x: number, wide: number) => {
    p.save()
    p.beginPath()
    p.rect(at(x), side - 44, wide, 60)
    p.clip()
    p.fillStyle = '#d99a22'
    p.fillRect(at(x), side - 44, wide, 60)
    p.fillStyle = '#1b1611'
    for (let i = -4; i < wide / 20; i++) {
      p.beginPath()
      p.moveTo(at(x) + i * 34, side + 16)
      p.lineTo(at(x) + i * 34 + 17, side + 16)
      p.lineTo(at(x) + i * 34 + 57, side - 44)
      p.lineTo(at(x) + i * 34 + 40, side - 44)
      p.fill()
    }
    p.restore()
  }
  hazard(-5.7, 118)
  hazard(14.2, 90)
  p.font = '900 50px Impact, "Arial Narrow", sans-serif'
  p.textBaseline = 'middle'
  p.fillStyle = '#eadfc4'
  p.save()
  p.translate(at(3.95), side - 14)
  p.scale(1, 1.4)
  p.fillText('KESTREL 9', 0, 0)
  p.restore()
  // Time's had a go at that as well.
  for (let i = 0; i < 260; i++) {
    p.fillStyle = i % 2 ? '#7d7265bb' : '#7a3a1c99'
    p.fillRect(at(-6) + noise(i + 41) * at(12), side - 60 + noise(i + 13) * 90, 1 + 9 * noise(i + 5) ** 3, 1 + 4 * noise(i + 6))
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

function hull() {
  const p: number[] = [], uv: number[] = [], round = [0]
  for (let i = 1; i < section.length; i++) round.push(round[i - 1] + Math.hypot(section[i][0] - section[i - 1][0], section[i][1] - section[i - 1][1]))
  const ring = ([x, wide, top, low]: (typeof stations)[number]) => section.map(([z, y]) => [x, y > 0 ? y * top : y * low, z * wide])
  for (let i = 1; i < stations.length; i++) {
    const a = ring(stations[i - 1]), b = ring(stations[i]), ua = (stations[i - 1][0] - tail) / (nose - tail), ub = (stations[i][0] - tail) / (nose - tail)
    for (let k = 1; k < section.length; k++) {
      const v0 = round[k - 1] / round.at(-1)!, v1 = round[k] / round.at(-1)!
      p.push(...a[k - 1], ...b[k - 1], ...b[k], ...a[k - 1], ...b[k], ...a[k])
      uv.push(ua, v0, ub, v0, ub, v1, ua, v0, ub, v1, ua, v1)
    }
  }
  // The flat plate the engines come out of.
  const end = ring(stations[0])
  for (let k = 2; k < section.length - 1; k++) {
    p.push(...end[0], ...end[k], ...end[k - 1])
    uv.push(0.01, 0.01, 0.03, 0.03, 0.02, 0.05)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

type Shape = T.BufferGeometry
const colour = new T.Color()
function tint(g: Shape, hex: number, shade = 1) {
  const s = g.index ? g.toNonIndexed() : g, n = s.attributes.position.count, c = new Float32Array(n * 3)
  colour.setHex(hex).multiplyScalar(shade)
  for (let i = 0; i < n; i++) colour.toArray(c, i * 3)
  for (const name of Object.keys(s.attributes)) if (name !== 'position' && name !== 'normal') s.deleteAttribute(name)
  return s.setAttribute('color', new T.BufferAttribute(c, 3))
}
const box = (x: number, y: number, z: number, w: number, h: number, d: number, hex: number, turn: [number, number, number] = [0, 0, 0]) =>
  tint(new T.BoxGeometry(w, h, d).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(x, y, z), hex)
const drum = (x: number, y: number, z: number, r: number, long: number, hex: number, axis: 'x' | 'y' | 'z' = 'y', r2 = r, sides = 16) => {
  const g = new T.CylinderGeometry(r2, r, long, sides)
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  return tint(g.translate(x, y, z), hex)
}
// A girder from one place to another.
function beam(a: T.Vector3Tuple, b: T.Vector3Tuple, thick: number, hex: number) {
  const from = new T.Vector3(...a), to = new T.Vector3(...b), way = to.clone().sub(from), long = way.length()
  const g = new T.BoxGeometry(thick, long, thick)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.normalize()))
  return tint(g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), hex)
}
// Two rails with zigzags between them, which is all a crane is.
function lattice(out: Shape[], a: T.Vector3Tuple, b: T.Vector3Tuple, wide: number, hex: number, bays: number) {
  const from = new T.Vector3(...a), way = new T.Vector3(...b).sub(from), off = Math.abs(way.y) > Math.abs(way.x) + Math.abs(way.z) ? new T.Vector3(wide, 0, 0) : new T.Vector3(0, wide, 0)
  const spot = (k: number, s: number) => from.clone().addScaledVector(way, k).addScaledVector(off, s).toArray() as T.Vector3Tuple
  out.push(beam(spot(0, -0.5), spot(1, -0.5), wide * 0.16, hex), beam(spot(0, 0.5), spot(1, 0.5), wide * 0.16, hex))
  for (let i = 0; i < bays; i++) out.push(beam(spot(i / bays, i % 2 ? 0.5 : -0.5), spot((i + 1) / bays, i % 2 ? -0.5 : 0.5), wide * 0.1, hex))
}
const rust = 0x7a4628, dark = 0x2c231d, steel = 0x6d655a, pale = 0x8e8474

type Bulb = { mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>; stage: number; after: number; colour: T.Color }

export class Hulk extends T.Group {
  private bulbs: Bulb[] = []
  private flames: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = []
  private leads: { curve: T.CatmullRomCurve3; stage: number; cable: T.Mesh<T.BufferGeometry, T.MeshLambertMaterial> }[] = []
  private beads = new T.InstancedMesh(new T.SphereGeometry(0.085, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), 24)
  private yard?: T.Object3D
  private key = ''
  private was = 0
  private since = -1e9
  private solid = weathered(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 0.7)
  private plates?: T.MeshLambertMaterial

  // When the lights last started coming up, on the page's own clock.
  power(stage: number, now: number) {
    if (stage === this.was) return
    if (stage > this.was) this.since = now
    this.was = stage
  }
  // Start the last lot of lights over again, for the camera.
  relight(now: number) {
    this.since = now
  }
  set(t: Tactical, light: boolean) {
    const key = [light, fieldWidth, fieldHeight, t.landSeed].join()
    if (key === this.key) return
    
    this.key = key
    this.clear()
    this.bulbs = []
    this.flames = []
    this.leads = []
    const ship = new T.Group()
    ship.scale.setScalar(bulk())
    ship.position.set(0, berth.y * bulk(), berth.z())
    this.plates ??= weathered(new T.MeshLambertMaterial({ map: skin(), side: T.DoubleSide }), 0.5)
    const body = new T.Mesh(hull(), this.plates)
    ship.add(body)
    this.fit(ship, light)
    this.add(ship)
    this.wire(relays(t), t)
    this.yard = this.around(light)
    this.add(this.yard, this.beads)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
  }
  private bulb(ship: T.Group, parts: Shape[], hex: number, stage: number, after: number, glow = 2.4) {
    if (!parts.length) return
    const mesh = new T.Mesh(mergeGeometries(parts)!, new T.MeshBasicMaterial({ color: 0, fog: false }))
    for (const g of parts) g.dispose()
    this.bulbs.push({ mesh, stage, after, colour: new T.Color(hex).multiplyScalar(glow) })
    ship.add(mesh)
  }
  private fit(ship: T.Group, light: boolean) {
    const solid: Shape[] = []
    const add = (...g: Shape[]) => solid.push(...g)
    // Four engines, cold.
    const cones: [number, number][] = [[-1.18, 1], [1.18, 1], [-1.18, -1.05], [1.18, -1.05]]
    for (const [z, y] of cones) {
      add(drum(tail - 0.35, y, z, 0.98, 1.1, steel, 'x', 1.05), drum(tail - 1.5, y, z, 1.18, 1.5, 0x4c4038, 'x', 0.86), drum(tail - 2.2, y, z, 1.24, 0.2, rust, 'x'))
      for (let i = 0; i < 10; i++) add(box(tail - 1.5, y + Math.sin(i * 0.628) * 1.06, z + Math.cos(i * 0.628) * 1.06, 1.3, 0.09, 0.09, dark))
      add(drum(tail - 2.24, y, z, 1.04, 0.16, 0x0a0807, 'x'))
      const flame = new T.Mesh(new T.CircleGeometry(0.95, 24).rotateY(-Math.PI / 2).translate(tail - 2.35, y, z), new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide, fog: false }))
      this.flames.push(flame)
      ship.add(flame)
    }
    // The two big collars she's hung on.
    for (const x of [-2.95, 3.2, 8.75]) {
      const { wide, top, low } = along(x), r = 1.14
      for (let k = 1; k < section.length; k++) {
        const [z0, y0] = section[k - 1], [z1, y1] = section[k], at = (z: number, y: number): T.Vector3Tuple => [x, (y > 0 ? y * top : y * low) * r, z * wide * r]
        add(beam(at(z0, y0), at(z1, y1), x < 0 ? 0.52 : 0.34, x < 0 ? 0x86512c : rust))
      }
    }
    // Where the plates are already off: ribs, pipes and the dark.
    const bare = (x0: number, x1: number, y0: number, y1: number) => {
      for (const s of [1, -1]) {
        const z = (x: number) => s * (along(x).wide + 0.02), mid = (x0 + x1) / 2
        add(box(mid, (y0 + y1) / 2, z(mid) * 0.995, x1 - x0, y1 - y0, 0.1, 0x0c0908))
        for (let x = x0; x <= x1 + 0.01; x += 0.42) add(box(x, (y0 + y1) / 2, z(mid) + s * 0.05, 0.1, y1 - y0 + 0.12, 0.14, rust))
        for (const y of [y0, (y0 + y1) / 2, y1]) add(box(mid, y, z(mid) + s * 0.07, x1 - x0 + 0.2, 0.09, 0.12, 0x8a5830))
        for (const y of [0.3, 0.65]) add(drum(mid, y0 + (y1 - y0) * y, z(mid) + s * 0.01, 0.07, x1 - x0, 0x9a8a62, 'x'))
      }
    }
    bare(-2.2, 1.3, -0.72, 0.12)
    bare(9.6, 12.2, -0.4, 0.06)
    bare(-8.6, -7, -0.7, 0.1)
    // The tower, and everything bolted to it.
    const deck = along(1).top
    add(box(0.9, deck + 0.35, 0, 4.4, 0.8, 2.3, pale), box(1.1, deck + 1.05, 0, 2.9, 0.75, 1.75, steel), box(1.35, deck + 1.72, 0, 1.9, 0.62, 1.35, pale), box(1.35, deck + 2.08, 0, 2.2, 0.1, 1.6, rust))
    lattice(solid, [0.7, deck + 2.1, 0], [0.7, deck + 4.4, 0], 0.4, steel, 6)
    for (const [y, w] of [[3, 1.5], [3.6, 1], [4.2, 0.6]]) add(box(0.7, deck + y, 0, w, 0.06, 0.06, steel), box(0.7, deck + y, 0, 0.06, 0.06, w, steel))
    add(tint(new T.SphereGeometry(0.62, 14, 6, 0, 6.3, 0, 1.1).rotateX(1).translate(-2, deck + 1.35, 0.2), pale), drum(-2, deck + 0.7, 0, 0.09, 1.2, steel))
    // Turrets, and a gun nobody's fired in years.
    for (const [x, k] of [[5.8, 1], [11.6, 0.72], [-6.2, 0.9]]) {
      const y = along(x).top
      add(drum(x, y + 0.12 * k, 0, 0.92 * k, 0.4 * k, dark), box(x, y + 0.5 * k, 0, 1.4 * k, 0.52 * k, 1.15 * k, steel))
      for (const s of [-0.22, 0.22]) add(drum(x + 1.6 * k, y + 0.52 * k, s * k, 0.08 * k, 2.3 * k, dark, 'x'))
    }
    // Vents, lockers and odd plates, so her back isn't bare.
    for (let i = 0; i < (light ? 22 : 64); i++) {
      const x = tail + 0.8 + noise(i + 4) * 26, s = noise(i) > 0.5 ? 1 : -1, { wide, top } = along(x), k = noise(i + 60)
      const up = k > 0.5, w = 0.25 + 0.9 * noise(i + 9), h = 0.1 + 0.22 * noise(i + 19)
      if (up) add(box(x, top * 0.96, s * wide * (0.12 + 0.4 * noise(i + 31)), w, h, 0.2 + 0.4 * noise(i + 50), i % 3 ? steel : rust))
      // Nothing over her name.
      else if (s < 0 || x < 3 || x > 9) add(box(x, (noise(i + 88) - 0.75) * 0.5 * top, s * (wide + 0.03), w, 0.2 + 0.3 * noise(i + 14), 0.12 + h * 0.4, i % 4 ? 0x6a5f52 : rust))
    }
    // Chains and cut cable, hanging where the breakers left them.
    for (let i = 0; i < (light ? 10 : 26); i++) {
      const x = tail + 2 + noise(i + 7) * 24, { wide, low } = along(x), long = 0.4 + 1.5 * noise(i + 70), wideAt = (noise(i + 21) - 0.3) * 1.3 * wide
      add(beam([x, -low * 0.95, wideAt], [x + 0.1, -low - long, wideAt], 0.045, dark))
      if (i % 3 === 0) {
        const to = x + 1.8 + noise(i) * 1.5, sag = 0.5 + noise(i + 3)
        let last: T.Vector3Tuple = [x, -low * 0.7, wide * 0.85]
        for (let k = 1; k <= 7; k++) {
          const u = k / 7, now: T.Vector3Tuple = [x + (to - x) * u, -along(to).low * 0.7 - Math.sin(u * Math.PI) * sag, along(to).wide * 0.85]
          add(beam(last, now, 0.05, dark))
          last = now
        }
      }
    }
    // Two trestles, and a ramp nobody trusts.
    for (const x of [-4.8, 6.2]) {
      const ground = -berth.y, { low } = along(x)
      for (const s of [-1, 1]) {
        for (const dx of [-0.8, 0.8]) add(beam([x + dx * 1.9, ground, s * 3.1], [x + dx, -low + 0.2, s * 1.25], 0.36, rust))
        add(beam([x - 1.45, ground + 0.7, s * 2.9], [x + 1.45, ground + 0.7, s * 2.9], 0.24, 0x8a5a34), beam([x - 1.4, ground + 0.1, s * 3], [x + 1, -low - 0.3, s * 1.5], 0.16, dark), beam([x + 1.4, ground + 0.1, s * 3], [x - 1, -low - 0.3, s * 1.5], 0.16, dark))
      }
      add(box(x, -low - 0.12, 0, 2.6, 0.42, 3.6, 0x86512c))
      for (const dx of [-0.9, 0.9]) add(beam([x + dx, ground + 0.75, -2.8], [x + dx, ground + 0.75, 2.8], 0.2, rust))
    }
    add(beam([1.2, -along(1).low + 0.1, 1], [1.2, -berth.y + 0.05, 3.7], 0.12, steel))
    for (const x of [0.3, 2.1]) add(beam([x, -along(1).low + 0.1, 0.9], [x, -berth.y + 0.05, 3.7], 0.16, rust))
    for (let k = 0; k <= 9; k++) add(box(1.2, -along(1).low + 0.1 - k * (berth.y - along(1).low) / 9.6, 0.9 + k * 0.29, 1.8, 0.07, 0.16, steel))
    const mesh = new T.Mesh(mergeGeometries(solid)!, this.solid)
    for (const g of solid) g.dispose()
    ship.add(mesh)

    // ---- Her lights. The first relay does the hold and the ramp. The second does the rest of her. ----
    const port = (x: number, y: number, w = 0.26, h = 0.15) => {
      const k = Math.max(0, (y / along(x).top - 0.12) / 0.72)
      return box(x, y, along(x).wide * (1 - 0.4 * k) + 0.05, w, h, 0.07, 0xffffff)
    }
    const low: Shape[][] = [[], [], []], high: Shape[][] = [[], [], [], []]
    for (let i = 0; i < 15; i++) low[i % 3].push(port(-8.4 + i * 0.62, 0.3))
    for (let i = 0; i < 12; i++) low[i % 3].push(port(-1.9 + i * 0.29, -0.3, 0.12, 0.5))
    low.forEach((g, i) => this.bulb(ship, g, 0xffb052, 1, 0.5 + i * 0.35))
    this.bulb(ship, [-7.4, -1.4, 3.8].map((x) => box(x, -along(x).low * 0.98 - 0.06, 0.95, 0.8, 0.1, 0.5, 0xffffff)), 0xffd9a0, 1, 1.4, 4)
    this.bulb(ship, [box(1.2, -along(1).low + 0.02, 1.15, 1.5, 0.12, 0.12, 0xffffff), box(0.42, -1.65, 1.6, 0.08, 0.5, 0.08, 0xffffff), box(1.98, -1.65, 1.6, 0.08, 0.5, 0.08, 0xffffff)], 0xfff0c8, 1, 1.75, 3.4)
    // Under her name, not across it.
    for (let i = 0; i < 34; i++) {
      const x = 3.9 + i * 0.44
      high[Math.floor(i / 9)].push(port(x, x < 9 ? -0.42 : i % 7 === 6 ? 0.2 : 0.38 * along(x).top))
    }
    high.forEach((g, i) => this.bulb(ship, g, 0xffc068, 2, 0.35 + i * 0.3))
    for (const [w, y, z, x] of [[2.5, 1.12, 0.9, 1.1], [1.6, 1.78, 0.7, 1.35]])
      this.bulb(ship, Array.from({ length: 7 }, (_, i) => box(x - w / 2 + (i + 0.5) * w / 7, deck + y, z, w / 9, 0.22, 0.06, 0xffffff)).concat(Array.from({ length: 4 }, (_, i) => box(x + w / 2 + 0.17, deck + y, (i - 1.5) * 0.3, 0.06, 0.22, 0.22, 0xffffff))), y > 1.5 ? 0xaef0ff : 0xffd28a, 2, y > 1.5 ? 1.9 : 1.5, 3)
    this.bulb(ship, [box(0.7, deck + 4.5, 0, 0.14, 0.14, 0.14, 0xffffff), box(22, along(22).top + 0.05, 0, 0.14, 0.12, 0.14, 0xffffff), box(-6.4, along(-6.4).top + 0.06, 1.2, 0.16, 0.12, 0.16, 0xffffff)], 0xff4030, 2, 2.2, 5)
  }
  // A cable from each relay to the ship, so you can see what it's for.
  private wire(ends: number[], t: Tactical) {
    ends.forEach((p, i) => {
      const x = tileX(p, t.field), z = tileZ(p, t.field), big = bulk(), into = (i ? 6.4 : -3.6) * big, edge = -fieldHeight / 2
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(x + 0.2, 0.1, z - 0.42), new T.Vector3(x + 0.55, 0.07, z - 1), new T.Vector3((x * 2 + into) / 3 - 0.3, 0.07, (z + edge) / 2),
        new T.Vector3((x + into * 2) / 3 + 0.4, 0.05, edge - 0.9), new T.Vector3(into - 0.4, 0.3, berth.z() + 2.6 * big), new T.Vector3(into, (berth.y - along(into / big).low * 0.6) * big, berth.z() + along(into / big).wide * 0.8 * big),
      ])
      const cable = new T.Mesh(tint(new T.TubeGeometry(curve, 60, 0.075, 7), 0xffffff), new T.MeshLambertMaterial({ color: 0x1a1512 }))
      this.leads.push({ curve, stage: i + 1, cable })
      this.add(cable)
    })
  }
  // The rest of the yard: other people's ships, and the cranes that are waiting for this one.
  private around(light: boolean) {
    // Further out, round a bigger yard.
    const wide = fieldWidth / 16, deep = fieldHeight / 12
    const solid: Shape[] = [], hot: Shape[] = []
    // Ribs of something bigger, sinking into the mud.
    for (const [x, z, r, turn, n] of [[17, -4.5, 3.1, 0.5, 5], [-20, -7, 4, 1.2, 6], [15, 12, 2.4, -0.7, 4], [-15.5, 10.5, 2.6, 2.2, 5], [30, 3, 5, 0.2, 6], [2, 21, 3.4, 1.5, 5], [-30, -22, 7, 0.9, 6], [28, -27, 8, 0.4, 7]] as const) {
      for (let i = 0; i < n; i++) {
        const g = new T.TorusGeometry(r * (1 - i * 0.07), 0.16 + r * 0.02, 5, light ? 8 : 14, Math.PI * (0.55 + 0.4 * noise(i * 7 + x)))
        solid.push(tint(g.rotateY(Math.PI / 2).translate(i * r * 0.42, -0.4, 0).rotateY(turn).translate(x * wide, 0, z * deep), i % 2 ? rust : 0x5a3a26, 0.85))
      }
      solid.push(tint(new T.BoxGeometry(r * 0.42 * n, 0.3, 0.4).translate(r * 0.2 * n, -0.1, 0).rotateY(turn).translate(x * wide, 0, z * deep), dark))
    }
    // Cranes.
    for (const [x, z, high, reach, turn] of [[-15, -17, 13, 9, 0.35], [21, -19, 11, 8, 2.6], [38, -14, 15, 10, 3.4], [-34, -9, 15, 11, 0.1]] as const) {
      const crane: Shape[] = []
      for (const s of [-1, 1]) lattice(crane, [s * 0.9, 0, 0], [s * 0.35, high, 0], 0.7, rust, 9)
      lattice(crane, [-reach * 0.35, high, 0], [reach, high + 1.1, 0], 0.8, 0x86512c, 12)
      crane.push(box(-reach * 0.32, high - 0.3, 0, 1.5, 1.4, 1.2, dark), beam([reach * 0.86, high + 0.8, 0], [reach * 0.86, high * 0.5, 0], 0.07, dark), box(reach * 0.86, high * 0.5, 0, 0.5, 0.4, 0.3, dark))
      for (const g of crane) solid.push(g.rotateY(turn).translate(x * wide, -0.2, z * deep))
      hot.push(box(x * wide, high + 1.6, z * deep, 0.22, 0.22, 0.22, 0xffffff))
    }
    // Plate, stacked and dropped.
    for (let i = 0; i < (light ? 26 : 90); i++) {
      const a = noise(i + 2) * 6.283, far = 1 + 13 * noise(i + 12) ** 1.4, x = Math.cos(a) * (fieldWidth / 2 + far + 1), z = Math.sin(a) * (fieldHeight / 2 + far + 1)
      if (Math.abs(x) < fieldWidth / 2 + 1.8 && Math.abs(z) < fieldHeight / 2 + 1.8) continue
      const s = 0.4 + 1.4 * noise(i + 22) ** 2
      solid.push(tint(new T.BoxGeometry(s * 1.5, 0.08, s).rotateX((noise(i + 32) - 0.5) * 0.9).rotateY(noise(i + 42) * 6).translate(x, 0.05 + s * 0.12, z), i % 3 ? 0x3e332b : 0x4e3426))
    }
    const all = new T.Group(), mesh = new T.Mesh(mergeGeometries(solid)!, this.solid)
    const warn = new T.Mesh(mergeGeometries(hot)!, new T.MeshBasicMaterial({ color: new T.Color(0xff4030).multiplyScalar(3), fog: false }))
    for (const g of [...solid, ...hot]) g.dispose()
    all.add(mesh, warn)
    return all
  }
  private spot = new T.Object3D()
  // `heat` is how hard the engines are pushing, from nothing to all of it.
  paint(now: number, animate: boolean, heat = 0) {
    if (!this.key) return
    const age = animate ? (now - this.since) / 1000 : 1e9
    for (const { mesh, stage, after, colour } of this.bulbs) {
      const on = stage < this.was || (stage === this.was && age > after), young = stage === this.was ? age - after : 9
      // Old lamps catch, drop out, and catch again.
      const catching = young < 0.5 ? Number(noise(Math.floor(young * 18) + Math.round(after * 90)) > 0.45) : 1
      mesh.material.color.copy(colour).multiplyScalar(on ? catching : 0.012)
    }
    const warm = this.was === 2 ? Math.min(1, Math.max(0, age - 2.4) / 1.6) * (0.22 + heat) : 0
    for (const [i, f] of this.flames.entries()) f.material.color.setRGB(0.5, 1.35, 3).multiplyScalar(warm * (animate ? 0.88 + 0.12 * Math.sin(now * 0.021 + i * 2) : 1))
    let n = 0
    for (const { curve, stage, cable } of this.leads) {
      const live = this.was >= stage
      cable.material.color.setHex(live ? 0xc06a18 : 0x1a1512)
      cable.material.emissive.setHex(live ? 0x6a2c04 : 0)
      for (let i = 0; i < 12; i++, n++) {
        this.spot.position.copy(curve.getPointAt((i / 12 + (animate ? now * 0.00022 : 0)) % 1))
        this.spot.scale.setScalar(live ? 1 : 0)
        this.spot.updateMatrix()
        this.beads.setMatrixAt(n, this.spot.matrix)
      }
    }
    this.beads.material.color.setRGB(3.4, 1.9, 0.6)
    this.beads.instanceMatrix.needsUpdate = true
  }
  // She'd be in the way from the far side.
  duck(lens?: T.Vector3) {
    for (const o of this.children) if (o !== this.yard) o.visible = !lens || lens.z > -fieldHeight / 2
  }
}
