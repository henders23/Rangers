import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import type { Country } from './country.ts'
import { noise } from './particles.ts'
import { rolled as beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import { weathered } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// A warship with her back broken. The bow's to the north and has drifted up a deck, the stern's to the south,
// and what's between them is four decks of wiring and a lot of nothing.
export const atWreck = (t: Pick<Tactical, 'plan'>) => t.plan === 'breach'

// Starlight from one side, and whatever's still burning from the other.
export const space: Country = {
  name: 'space', ground: 0x4a4c50, rock: 0x4a4c50, soil: 0x2a2c30, stone: 0x3c3e42, stain: [1.1, 0.86, 0.68], relief: 'craters', wind: 0, clad: 0x6d7a82, trim: 0x8a4a2c, marks: [], masts: [],
  lamp: 0xff8a3c, sky: [0x05070c, 0x030408, 0xff8a3c],
  low: { sun: 0xdbe6ff, power: 5, from: [-6, 9, 3.5], fill: 0xa2afc8, haze: 0x030509, disc: [-0.62, 0.5, 0.5] },
}

const skin = [0x3a4247, 0x42484a, 0x343c41, 0x494c4b, 0x3b454c, 0x30373b], rust = 0x4e2e20, red = 0x4a2219, dark = 0x121315, steel = 0x2e3134, brown = 0x3c2a1e
// Along the ship, how wide each side, how high and how deep. The first of each lot is at the break.
type Station = [z: number, wide: number, top: number, low: number]
const bow: Station[] = [[-3.2, 20.5, 0.72, 9], [-8, 20.8, 0.72, 9.2], [-11.2, 20.6, 0.72, 9.2], [-11.3, 20.4, 3.1, 9.2], [-20, 18.6, 3.4, 8.6], [-31, 14.4, 2.6, 7], [-43, 8, 1.4, 4.6], [-54, 1.4, -0.4, 2.4]]
const stern: Station[] = [[1.2, 20.5, -0.24, 9.6], [6, 20.8, -0.24, 9.8], [11.4, 20.8, -0.24, 9.8], [11.5, 20.6, -0.9, 9.8], [22, 19.6, -1, 9.4], [36, 17, -1.5, 8.6], [44, 15.2, -2.2, 8]]
// Round one side of her, from the keel to the edge of the top deck.
const side: [across: number, up: number][] = [[0, -1], [0.5, -1], [0.82, -0.72], [1.04, -0.3], [1, 0.4], [0.93, 1]]

// Plates, rivets, runs of rust and seventy years of small stones. Mid grey, so whatever's under it keeps its colour.
function plating() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas'), n = c.width = c.height = 1024, p = c.getContext('2d')!
  p.fillStyle = '#b4b4b0'
  p.fillRect(0, 0, n, n)
  for (let y = 0, row = 0; y < n; row++) {
    const high = [64, 128, 96, 128, 64, 160, 128, 96, 160][row % 9]
    for (let x = 0, k = 0; x < n; k++) {
      const long = Math.min(n - x, 90 + 40 * Math.floor(5 * noise(row * 37 + k * 5))), v = noise(row * 11 + k * 17 + 3), tone = 150 + 75 * noise(row * 5 + k * 23)
      p.fillStyle = v > 0.9 ? '#8a5236' : v > 0.83 ? '#8b93a0' : `rgb(${tone},${tone},${tone - 5})`
      p.fillRect(x, y, long, high)
      p.fillStyle = '#ffffff30'
      p.fillRect(x + 3, y + 3, long - 4, 2)
      p.fillRect(x + 3, y + 3, 2, high - 4)
      p.fillStyle = '#000000b0'
      p.fillRect(x, y, 3, high)
      p.fillRect(x, y, long, 3)
      p.fillStyle = '#00000060'
      for (let r = 12; r < long - 6; r += 16) p.fillRect(x + r, y + 8, 3, 3), p.fillRect(x + r, y + high - 9, 3, 3)
      // A hatch, a vent, or a patch over something.
      if (v < 0.16 && long > 100 && high > 90) {
        p.fillStyle = '#4c4c4a'
        p.fillRect(x + 24, y + 24, long - 52, high - 50)
        p.fillStyle = v < 0.08 ? '#1c1c1e' : '#8d8d88'
        for (let g = 0; g < 5; g++) p.fillRect(x + 30, y + 30 + g * (high - 60) / 5, long - 64, (high - 60) / 9)
      }
      x += long
    }
    y += high
  }
  for (let i = 0; i < 260; i++) {
    const x = noise(i + 9) * n, y = noise(i + 600) * n, long = 20 + 150 * noise(i + 70) ** 2, g = p.createLinearGradient(0, y, 0, y + long)
    g.addColorStop(0, '#6a341c' + ['55', '88', 'aa'][i % 3])
    g.addColorStop(1, '#6a341c00')
    p.fillStyle = g
    p.fillRect(x, y, 2 + 9 * noise(i + 5), long)
  }
  // Where she was hit.
  for (let i = 0; i < 4; i++) {
    const x = 80 + noise(i + 31) * 860, y = 80 + noise(i + 77) * 860, r = 18 + 40 * noise(i + 4), g = p.createRadialGradient(x, y, r * 0.2, x, y, r * 1.6)
    g.addColorStop(0, '#0a0908e0')
    g.addColorStop(0.45, '#17120f90')
    g.addColorStop(1, '#17120f00')
    p.fillStyle = g
    p.fillRect(x - r * 2, y - r * 2, r * 4, r * 4)
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}
let armour: T.MeshLambertMaterial | undefined
export const armoured = () => armour ??= weathered(new T.MeshLambertMaterial({ map: plating(), vertexColors: true, side: T.DoubleSide }), 0.6)

export class Flagship extends T.Group {
  private flat = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide })
  private sparks = [0, 1, 2].map(() => new T.MeshBasicMaterial({ color: 0, fog: false }))
  private adrift: { mesh: T.Object3D; home: T.Vector3; turn: T.Vector3; go: number }[] = []
  private girders = new T.Group()
  private tall: T.Object3D[] = []
  private after: T.Object3D[] = []
  private since = -1e9
  private gone = false
  constructor(light: boolean, paint: T.Material) {
    super()
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(mergeGeometries(parts)!, material)
      for (const g of parts) g.dispose()
      m.receiveShadow = false
      to.add(m)
      return m
    }
    const armour = armoured()
    const quad = (a: T.Vector3Tuple, b: T.Vector3Tuple, c: T.Vector3Tuple, d: T.Vector3Tuple, hex: number, shade = 1) => {
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3))
      g.computeVertexNormals()
      // Along the ship one way and round her the other, wherever the plate is.
      const uv = [a, b, c, a, c, d].flatMap(([x, y, z]) => [z / 15, (Math.abs(x) - y) / 15])
      return tint(g, hex, shade).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    }
    // A wall or a floor with a lamp near it, painted as if it had been.
    const glow = (g: T.BufferGeometry, lamp: T.Vector3, power: number) => {
      const s = tint(g, 0xffffff), at = s.attributes.position, c = s.attributes.color as T.BufferAttribute, v = new T.Vector3()
      for (let i = 0; i < at.count; i++) {
        const k = power / (1 + 1.3 * v.fromBufferAttribute(at, i).distanceToSquared(lamp)), n = 0.75 + 0.5 * noise(Math.round(v.x * 7) + Math.round(v.z * 31) + Math.round(v.y * 13))
        c.setXYZ(i, 0.025 + 1.5 * k * n, 0.013 + 0.62 * k * n, 0.008 + 0.17 * k * n)
      }
      return s
    }
    const w = fieldWidth / 2, solid: Shape[] = [], roof: Shape[] = [], back: Shape[] = [], lit: Shape[] = [], shell: Record<'low' | 'roof' | 'back', Shape[]> = { low: [], roof: [], back: [] }
    // ---- The hull itself, a plate at a time. ----
    const point = ([, wide, top, low]: Station, k: number, s: number): [number, number] => [s * wide * side[k][0], side[k][1] > 0 ? top - (1 - side[k][1]) * 1.6 : -low * -side[k][1] + (1 + side[k][1]) * -1.4]
    const between = (a: Station, b: Station, u: number) => a.map((v, i) => v + (b[i] - v) * u) as Station
    for (const [half, stations] of [bow, stern].entries()) for (let i = 1; i < stations.length; i++) {
      const a = stations[i - 1], b = stations[i], long = Math.abs(b[0] - a[0]), out = half ? back : i > 3 ? roof : solid, plates = half ? shell.back : i > 3 ? shell.roof : shell.low
      const n = Math.max(1, Math.round(long / (light ? 5 : 2.6)))
      for (let j = 0; j < n; j++) {
        const from = between(a, b, j / n), to = between(a, b, (j + 1) / n)
        for (const s of [-1, 1]) for (let k = 1; k < side.length; k++) {
          // Nothing about the break is straight.
          const rag = (q: number) => i === 1 && j === 0 ? (half ? 1 : -1) * 2.2 * noise(q * 13 + s * 5 + half * 40) : 0
          const [ax, ay] = point(from, k - 1, s), [bx, by] = point(from, k, s), [cx, cy] = point(to, k, s), [dx, dy] = point(to, k - 1, s)
          const id = i * 71 + j * 17 + k * 5 + s * 3 + half * 211, r = noise(id)
          plates.push(quad([ax, ay, from[0] + rag(k - 1)], [bx, by, from[0] + rag(k)], [cx, cy, to[0]], [dx, dy, to[0]], skin[Math.floor(noise(Math.floor(id / 71)) * 6)], 1.6))
          // A strake along each seam, and somewhere it's been hit.
          if (!light && k === 4 && r > 0.3) out.push(box((bx + cx) / 2 + s * 0.12, (by + cy) / 2, (from[0] + to[0]) / 2, 0.3, 0.34, long / n * 0.86, r > 0.7 ? rust : steel))
        }
        // The top, where the fight isn't.
        const [x0, y0] = point(from, side.length - 1, 1), [x1, y1] = point(to, side.length - 1, 1), beside = i < 3
        const strips = light ? 3 : 7
        for (let k = 0; k < strips; k++) for (const s of beside ? [-1, 1] : [1]) {
          const u0 = k / strips, u1 = (k + 1) / strips, edge = w + 0.52
          const at = (x: number, u: number) => beside ? s * (edge + (x - edge) * u) : -x + 2 * x * u
          const id = i * 131 + j * 29 + k * 7 + s + half * 77, r = noise(id)
          plates.push(quad([at(x0, u0), y0, from[0]], [at(x0, u1), y0, from[0]], [at(x1, u1), y1, to[0]], [at(x1, u0), y1, to[0]], skin[1], 1.45))
          if (!light && r > 0.52) out.push(box((at(x0, (u0 + u1) / 2) + at(x1, (u0 + u1) / 2)) / 2, (y0 + y1) / 2 + 0.05, (from[0] + to[0]) / 2, Math.min(2.4, Math.abs(at(x0, u1) - at(x0, u0)) * 0.7), 0.16 + 0.2 * noise(id + 8), long / n * 0.55, r > 0.93 ? red : steel))
        }
      }
    }
    // Where the top deck drops down to the one they're fighting on.
    for (const [z, y0, y1, s] of [[-11.25, 0.5, 3.1, 1], [11.45, -0.9, -0.2, -1]] as const) for (let i = 0; i < 16; i++) {
      const x = -20 + i * 2.5
      ;(s > 0 ? roof : back).push(box(x + 1.25, (y0 + y1) / 2, z, 2.46, y1 - y0, 0.3, noise(i + z) > 0.8 ? rust : skin[i % 6]))
      if (s > 0) {
        roof.push(box(x, (y0 + y1) / 2, z + 0.3, 0.26, y1 - y0 + 0.3, 0.5, red))
        if (i % 3 === 1) lit.push(tint(new T.BoxGeometry(1, 0.3, 0.06).translate(x + 1.25, 2.2, z + 0.17), 0xff9a4a, 1.6))
      }
    }

    // ---- The break: three more decks, each with somebody's lights still on. ----
    for (const half of [0, 1]) {
      const face = half ? 1.2 : -3.2, into = half ? 1 : -1, top = half ? 0 : 0.96
      for (let d = 1; d < 4; d++) {
        const y = top - d * 2.35, wide = [0, 20, 18.6, 15][d], floor = light ? 9 : 20
        for (let i = 0; i < floor; i++) {
          const x = -wide + (i + 0.5) * 2 * wide / floor, out = 1.9 * (noise(i * 3 + d * 17 + half * 50) - 0.55)
          solid.push(box(x, y, face + into * (3 - out / 2), 2 * wide / floor - 0.04, 0.16, 6 + out, noise(i + d * 9) > 0.7 ? rust : brown))
          // The end of a beam, bent.
          if (!light && noise(i * 7 + d) > 0.35) solid.push(beam([x, y - 0.16, face + into * 1.4], [x + noise(i) - 0.5, y - 0.2 - 0.7 * noise(i + d * 5), face - into * (0.5 + 1.1 * noise(i * 9 + d))], 0.13, i % 3 ? rust : steel))
        }
        // Rooms, and what's left in them.
        const rooms = 9
        for (let i = 0; i < rooms; i++) {
          const x = -wide + (i + 0.5) * 2 * wide / rooms, on = noise(i * 5 + d * 31 + half * 7), long = 2 * wide / rooms
          solid.push(box(x - long / 2, y + 1.15, face + into * 3.2, 0.16, 2.2, 5 + 2 * noise(i + d), brown))
          const lamp = new T.Vector3(x + (on - 0.6) * 1.6, y + 1.9, face + into * 3.8), warm = on > 0.4 ? 0.5 + 0.8 * on : 0.03
          lit.push(glow(new T.PlaneGeometry(long - 0.2, 2.1, 5, 3).rotateY(half ? Math.PI : 0).translate(x, y + 1.15, face + into * 5.6), lamp, warm))
          lit.push(glow(new T.PlaneGeometry(long - 0.2, 5.4, 5, 6).rotateX(-Math.PI / 2).translate(x, y + 0.1, face + into * 2.9), lamp, warm * 0.8))
          if (on > 0.4) lit.push(tint(new T.BoxGeometry(0.9, 0.08, 0.2).translate(lamp.x, y + 2.1, lamp.z), 0xffc080, 2.4))
          if (light) continue
          solid.push(box(x + 0.3, y + 0.55, face + into * 4.7, 0.9, 1 + 0.6 * on, 0.8, on > 0.6 ? steel : rust))
          if (on > 0.6) solid.push(box(x - 0.9, y + 0.4, face + into * (2 + on), 0.7, 0.6, 0.7, 0x40361f, [0, on * 5, 0]))
        }
      }
      // The ribs she was hung on, and the skin peeling off them.
      for (const s of [-1, 1]) for (let r = 0; r < 3; r++) {
        const st = (half ? stern : bow)[0], z = face + into * (r * 1.7 - 0.5)
        for (let k = 2; k < side.length; k++) {
          const [ax, ay] = point(st, k - 1, s), [bx, by] = point(st, k, s)
          solid.push(beam([ax * 0.985, ay, z], [bx * 0.985, by, z + 0.2 * r], 0.42, r % 2 ? 0x3a261a : red))
        }
        // Past the edge of the fight they stand up like fingers.
        const [ex, ey] = point(st, side.length - 1, s), high = 1.4 + 2 * noise(r * 3 + s + half * 9)
        solid.push(beam([ex * 0.985, ey, z], [ex * 0.94, ey + high, z], 0.34, red), beam([ex * 0.94, ey + high, z], [ex * 0.94 - s * 1.2, ey + high + 0.5, z], 0.28, red))
      }
      // Cables.
      for (let i = 0; i < (light ? 8 : 26); i++) {
        const x = -18 + 36 * noise(i * 3 + half * 70), y = top - 0.3 - 5 * noise(i + 20 + half), long = 1 + 2.4 * noise(i + 33)
        const curve = new T.QuadraticBezierCurve3(new T.Vector3(x, y, face + into * 0.6), new T.Vector3(x + noise(i) - 0.5, y - 0.2, face - into * long * 0.6), new T.Vector3(x + 2 * (noise(i + 9) - 0.5), y - long, face - into * long * (0.3 + 0.5 * noise(i + 50))))
        solid.push(tint(new T.TubeGeometry(curve, light ? 4 : 8, 0.045 + 0.04 * noise(i + 3), 5), i % 5 ? 0x141416 : 0x7a5a22))
      }
    }
    // What's still holding the two of them together, a long way down.
    for (const [x, y, x2, y2] of [[-13, -6.8, -11.5, -7.4], [9, -5.6, 11, -6.4], [1.5, -8.4, -1, -8.9]]) lattice(solid, [x, y, -5], [x2, y2, 3.5], 0.9, rust, 6)

    // ---- Guns, tower and dish, up on the bow. ----
    const turret = (to: Shape[], x: number, y: number, z: number, s: number, turn: number, barrels = 2, droop = 0) => {
      const one: Shape[] = [drum(0, 0.2, 0, 2, 0.5, dark, 'y', 1.9, 20), tint(new T.CylinderGeometry(1.35, 1.8, 1.3, 8).rotateY(Math.PI / 8).translate(0, 1, 0), skin[1]), box(0.1, 1.72, 0, 1, 0.16, 1, steel), box(1.35, 1, 0, 0.5, 0.8, 1.7, rust)]
      for (let k = 0; k < barrels; k++) {
        const z0 = (k - (barrels - 1) / 2) * 0.7
        one.push(beam([1.5, 1.05, z0], [6.2, 1.25 - droop, z0], 0.3, 0x3a3f44), beam([1.5, 1.05, z0], [3.4, 1.13 - droop * 0.4, z0], 0.46, rust))
      }
      for (const g of one) to.push(g.scale(s, s, s).rotateY(turn).translate(x, y, z))
    }
    turret(roof, -10.5, 3.2, -17.5, 1.25, 2.1)
    turret(roof, 9.5, 3.2, -18.5, 1.25, 0.75, 2, 1.6)
    turret(roof, 0.5, 2.9, -28, 1.45, 1.75, 3)
    turret(roof, -15.6, 2.8, -13.8, 0.6, 2.9)
    turret(roof, 16, 2.8, -14.2, 0.6, 0.2)
    // The bridge, with its windows out.
    roof.push(box(0, 4.6, -20.5, 7.4, 2.6, 5, skin[2]), box(0, 6.7, -20.8, 5, 1.7, 3.8, skin[0]), box(0, 7.7, -20.8, 5.8, 0.24, 4.4, rust), box(-2.9, 5.2, -17.9, 1.2, 1.2, 1, steel), beam([1.4, 7.7, -21], [1.4, 12.5, -21], 0.13, steel), beam([-1.2, 7.7, -21.6], [-1.6, 10.8, -21.8], 0.1, steel), beam([0.4, 10.6, -21], [2.4, 10.6, -21], 0.08, steel))
    for (let i = 0; i < 6; i++) lit.push(tint(new T.BoxGeometry(0.6, 0.5, 0.08).translate(-2 + i * 0.8, 6.9, -18.86), i === 1 || i === 4 ? 0x9fd6ff : 0x0c1016, i === 1 ? 1.6 : 1))
    const dish = new T.SphereGeometry(2.1, 18, 7, 0, Math.PI * 2, 0, 0.95).rotateX(Math.PI).scale(1, 0.6, 1).rotateX(0.8).rotateZ(0.3)
    roof.push(tint(dish.translate(6.8, 7, -24), skin[3]), beam([6.8, 3, -24], [6.8, 6.2, -24], 0.3, steel))
    // Red frames down both flanks, the way her sisters had them.
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const z = -14.5 - i * 2.2, x = s * (18.2 - i * 0.45)
      roof.push(beam([x - s * 3, 3.2, z], [x - s * 1.4, 4.7, z], 0.34, red), beam([x - s * 1.4, 4.7, z], [x + s * 1.1, 1.4, z], 0.34, red))
    }
    // ---- The stern, kept low so there's nothing between you and the fight. ----
    turret(back, -11, -1, 25, 1, -2.3, 2, 1.4)
    turret(back, 12, -1, 27, 1, -0.6)
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 7.4
      back.push(drum(x, -4.8, 46, 3, 5, steel, 'z', 2.4, 20), drum(x, -4.8, 48.6, 3.2, 0.7, rust, 'z', 3.2, 20))
    }
    for (let i = 0; i < (light ? 6 : 16); i++) back.push(box(-16 + 32 * noise(i + 5), -0.75, 14.5 + 24 * noise(i + 60), 1.6 + 2 * noise(i), 0.5 + 0.5 * noise(i + 7), 1.4 + 2 * noise(i + 9), noise(i + 30) > 0.6 ? red : skin[i % 6]))
    // The way they came: a shuttle clamped on at the airlock, with somebody's light on.
    const boat: Shape[] = [], olive = 0x4a4b36, worn = 0x5c5a44
    const slab = (x: number, y: number, z: number, wide: number, high: number, long: number, nose: number, hex: number) => {
      // Narrower towards the front and the top.
      const g = new T.BoxGeometry(wide, high, long, 1, 1, 1), at = g.attributes.position
      for (let i = 0; i < at.count; i++) {
        const k = (at.getZ(i) < 0 ? nose : 1) * (at.getY(i) > 0 ? 0.78 : 1)
        at.setX(i, at.getX(i) * k)
        if (at.getZ(i) < 0 && at.getY(i) > 0) at.setZ(i, at.getZ(i) + long * 0.12)
      }
      g.computeVertexNormals()
      boat.push(tint(g.translate(x, y, z), hex))
    }
    slab(0, 0, 0.2, 2.9, 1.2, 4.6, 0.8, olive)
    slab(0, 0.75, 0.7, 1.7, 0.4, 2.8, 0.85, worn)
    boat.push(box(0, 0, -2.55, 1.5, 0.95, 0.9, dark), box(0, 0, -2.75, 1.9, 1.15, 0.3, 0x6a5018))
    for (const z of [-1.1, 0.1, 1.3]) boat.push(box(0, 0.04, z, 2.96, 1.16, 0.12, steel))
    for (const s of [-1, 1]) {
      boat.push(drum(s * 1.75, -0.05, 1.5, 0.52, 2.4, steel, 'z', 0.44), drum(s * 1.75, -0.05, 2.8, 0.6, 0.35, rust, 'z'), box(s * 1.75, 0.5, 1.4, 0.3, 0.16, 1.7, worn), box(s * 1.55, -0.2, -0.6, 0.5, 0.5, 1.5, olive), beam([s * 0.9, 0.95, 1.6], [s * 1.1, 1.7, 2.1], 0.07, steel))
      for (let k = 0; k < 4; k++) boat.push(box(s * 0.98, 0.5, -1.6 + k * 0.28, 0.3, 0.05, 0.14, k % 2 ? dark : 0x8a6a1c))
      lit.push(tint(new T.CircleGeometry(0.4, 14).translate(s * 1.75 - 0.5, -0.3, 17.2), 0xff7a2c, 0.6))
    }
    for (const g of boat) back.push(g.translate(-0.5, -0.25, 14.2))
    lit.push(tint(new T.BoxGeometry(1.1, 0.06, 0.34).translate(-0.5, 0.72, 13.4), 0xffd9a0, 1.3), tint(new T.BoxGeometry(1.3, 0.08, 0.08).translate(-0.5, 0.35, 11.6), 0x54ffb0, 2.4))

    mesh(solid, paint)
    mesh(shell.low, armour)
    this.tall.push(mesh(roof, paint), mesh(shell.roof, armour))
    this.after.push(mesh(back, paint), mesh(shell.back, armour))
    mesh(lit, this.flat)

    // ---- Everything that came off. ----
    for (let lump = 0; lump < (light ? 3 : 6); lump++) {
      const parts: Shape[] = [], home = new T.Vector3((noise(lump + 3) - 0.5) * 46, -4 - 8 * noise(lump + 8), -1 + 12 * (noise(lump + 13) - 0.5))
      for (let i = 0; i < 14; i++) {
        const s = 0.14 + 0.9 * noise(i + lump * 30) ** 3, at = (k: number, r: number) => (noise(i * 5 + lump * 91 + k) - 0.5) * r
        parts.push(tint(new T.BoxGeometry(s * 2, s * 0.2, s * 1.2).rotateX(at(1, 6)).rotateZ(at(2, 6)).translate(at(3, 16), at(4, 6), at(5, 9)), i % 3 ? skin[i % 6] : rust))
      }
      const m = mesh(parts, paint)
      m.position.copy(home)
      this.adrift.push({ mesh: m, home, turn: new T.Vector3(noise(lump) - 0.5, noise(lump + 1) - 0.5, noise(lump + 2) - 0.5), go: lump })
    }
    // The middle girders, for when they go.
    for (let i = 0; i < 5; i++) {
      const parts: Shape[] = [box(0, 0, 0, 1.1, 0.12, 0.9, steel), beam([-0.8, -0.2, -0.6], [0.7, -0.1, 0.8], 0.16, rust), beam([0.5, -0.2, -0.9], [-0.5, 0.1, 0.7], 0.12, red)]
      mesh(parts, paint, this.girders).position.set((i % 2) - 0.5, -0.1, -0.7 + i * 0.36)
    }
    this.add(this.girders)

    // ---- Welders, somewhere down there. ----
    this.sparks.forEach((m, i) => {
      const s = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), m)
      s.position.set([-9, 6.5, 14][i], [-1.2, -3.4, -1.1][i], [-3.6, -3.4, 1.4][i])
      this.add(s)
    })
    // ---- And a long way behind it, everything else. ----
    const stars: number[] = [], shades: number[] = [], hue = new T.Color()
    for (let i = 0; i < 1500; i++) {
      const up = noise(i * 3 + 1) * 2 - 1, a = noise(i * 3 + 2) * 6.283, r = Math.sqrt(1 - up * up) * 62
      stars.push(Math.cos(a) * r, up * 34 - 2, Math.sin(a) * r)
      hue.setHex([0xbfd4ff, 0xffffff, 0xffe2bc][i % 3]).multiplyScalar(0.35 + 1.5 * noise(i + 7) ** 4)
      shades.push(hue.r, hue.g, hue.b)
    }
    const dots = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)).setAttribute('color', new T.Float32BufferAttribute(shades, 3))
    this.add(new T.Points(dots, new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, fog: false })))
    this.traverse((o) => (o.frustumCulled = false))
    this.paint(0, false)
  }
  // The middle's gone. `now` is when it went.
  cut(gone: boolean, now: number) {
    if (gone && !this.gone) this.since = now
    this.gone = gone
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0
    for (const { mesh, home, turn, go } of this.adrift) {
      mesh.position.set(home.x + Math.sin(s * 0.05 + go) * 1.2, home.y + Math.sin(s * 0.07 + go * 2) * 0.5, home.z + Math.cos(s * 0.04 + go) * 0.6)
      mesh.rotation.set(turn.x * s * 0.12, turn.y * s * 0.12, turn.z * s * 0.12)
    }
    this.sparks.forEach((m, i) => {
      const on = animate && noise(Math.floor(s * 0.7 + i * 5) + i * 31) > 0.45 ? noise(Math.floor(s * 24) + i * 7) : 0
      m.color.setRGB(4, 5, 7).multiplyScalar(on * on)
    })
    const age = this.gone ? (animate ? s - this.since / 1000 : 99) : -1
    this.girders.visible = age >= 0 && age < 14
    if (this.girders.visible) for (const [i, g] of this.girders.children.entries()) {
      g.position.set((i % 2) - 0.5 + (noise(i) - 0.5) * age * 0.8, -0.1 - age * (0.5 + 0.35 * noise(i + 4)), -0.7 + i * 0.36 + (noise(i + 8) - 0.5) * age * 0.5)
      g.rotation.set(age * (noise(i + 1) - 0.3), age * (noise(i + 2) - 0.5), age * (noise(i + 3) - 0.6))
    }
  }
  // The guns and the tower only get in the way from the far side. With no lens it's all there.
  duck(lens?: T.Vector3) {
    for (const o of this.tall) o.visible = !lens || lens.z > -fieldHeight / 2 + 4
    for (const o of this.after) o.visible = true
  }
}
