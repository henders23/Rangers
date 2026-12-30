import * as T from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import type { DeckStyle } from './interior.ts'
import { lie, spot, type Country } from './country.ts'
import { dressAround, dressLand, type Style } from './deckSet.ts'
import { Dressing, kitReady } from './kit.ts'
import { noise } from './particles.ts'
import { ground } from './miniatures.ts'
import { surfaces, weathered } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// Whatever the deck is a piece of, sliced open at waist height. Nothing out
// here is walkable, and nothing stands taller than the cut.
type Point = [number, number]
type Place = 'vanguard' | 'raider' | 'machine' | 'alien' | 'station' | 'wreck' | 'post' | 'outpost' | 'liner' | 'counting' | 'tollhouse' | 'marigold'
export function placeOf(t: Tactical, style: DeckStyle, aboard: boolean): Place {
  const site = t.field?.site
  if (aboard && (style === 'vanguard' || style === 'raider' || style === 'machine' || style === 'alien')) return style
  if (t.plan === 'ninth') return 'liner'
  if (t.plan === 'toll') return 'tollhouse'
  if (t.look === 'archive') return 'counting'
  if (t.look === 'lodgings') return 'marigold'
  if (site === 'hangar') return t.raid ? 'raider' : 'vanguard'
  if (site === 'lab') return 'alien'
  if (site === 'foundry') return 'machine'
  return site ?? 'station'
}
// Half outlines, tail to nose. Each clears the board by at least two tiles' worth of deck.
const outlines: Record<Exclude<Place, 'post' | 'outpost'>, Point[]> = {
  vanguard: [[-14.6, 2.6], [-14.6, 5.4], [-11.8, 6.1], [-11, 8.7], [-3, 8.7], [-2, 9.5], [4.5, 9.5], [5.6, 8.5], [10, 7.7], [15.5, 6.2], [20, 3.4], [23.5, 1.5]],
  raider: [[-11.6, 2.2], [-13.8, 4.2], [-12.6, 8], [-9.4, 9.9], [-5, 8.4], [3, 8.4], [5.2, 10.4], [9.6, 9.7], [12.2, 6.4], [17, 5.2], [21.5, 2.4], [16.8, 1.1]],
  machine: [[-13, 4], [-13, 8], [-10.4, 9.8], [-4, 9.8], [-3.2, 8.7], [3.2, 8.7], [4, 9.8], [10.4, 9.8], [12.6, 8], [12.6, 4.8], [16.4, 4.8], [18, 3], [18, 1]],
  alien: Array.from({ length: 22 }, (_, i): Point => {
    const a = Math.PI * (1 - (i + 0.5) / 22)
    const swell = 1 + 0.045 * Math.sin(a * 9)
    return [1.6 + 15.6 * Math.cos(a) * (Math.cos(a) > 0 ? 1.12 : 0.94), 9.7 * Math.sin(a) ** 0.72 * swell]
  }),
  station: [[-12.4, 3], [-12.4, 6.6], [-9.4, 9.4], [9.4, 9.4], [12.4, 6.6], [12.4, 3]],
  // A yacht. All of it pointing the same way, and none of it for anything.
  liner: [[-15.5, 1.4], [-14.2, 4.6], [-11, 7.4], [-5, 8.8], [3, 9], [9.5, 8], [15, 5.8], [20.5, 3.2], [26, 0.7]],
  counting: [[-10.8, 3], [-10.8, 9.2], [-6.4, 9.2], [-6.4, 10.6], [6.4, 10.6], [6.4, 9.2], [10.8, 9.2], [10.8, 3]],
  tollhouse: [[-17, 1.6], [-17, 3.6], [-11.6, 4.6], [-11.6, 8.6], [-8, 10.2], [8, 10.2], [11.6, 8.6], [11.6, 4.6], [17, 3.6], [17, 1.6]],
  // An old freighter that somebody's bolted houses onto.
  marigold: [[-13.6, 3], [-13.6, 7], [-10.6, 7.4], [-10.6, 9.6], [-5.6, 9.6], [-5.4, 8.4], [-0.6, 8.4], [-0.4, 10.2], [4.4, 10.2], [4.6, 8.6], [10.8, 8.2], [13.6, 5.4], [14, 2]],
  wreck: [[-14, 2.4], [-14.4, 5.6], [-11.4, 8.9], [-2, 8.9], [0.4, 8.1], [4, 9.2], [7.4, 8.3], [9.6, 9], [11.3, 7.2], [10.6, 5], [12.9, 3.6], [11.7, 1.2]],
}
const skins: Record<Place, [skin: number, deck: number, cut: number, lamp: number]> = {
  vanguard: [0x59646b, 0x2b3134, 0xa3aeb2, 0xffb65a],
  raider: [0x503c33, 0x2a2422, 0x80614f, 0xff6a38],
  machine: [0x4c4b5a, 0x25252d, 0x8f8ba6, 0xc79cff],
  alien: [0x33494a, 0x1c292b, 0x5f827c, 0x7fe3c8],
  station: [0x64625c, 0x2b2c2e, 0xa39a86, 0xffb566],
  wreck: [0x4a3d36, 0x211d1b, 0x80604a, 0xff6a38],
  liner: [0xb0a48c, 0x3a2820, 0xe2cf9e, 0xffd9a0],
  counting: [0x56615a, 0x2c342f, 0x93a188, 0x9be08a],
  tollhouse: [0x5e5c54, 0x2b2c2e, 0xb8953c, 0xffc93c],
  marigold: [0x6e4a30, 0x33281f, 0xa87a4a, 0xffa648],
  post: [0x4d4a46, 0x35332f, 0x77716a, 0x9fd0b8],
  outpost: [0x6d5646, 0x5a4638, 0x84705c, 0xffc476],
}
const cut = 0.62
const inside = -0.2
const keel = -2.7

function tidy(shape: T.BufferGeometry, tint: number, shade: (x: number, y: number, z: number) => number = () => 1) {
  const g = shape.index ? shape.toNonIndexed() : shape
  g.computeVertexNormals()
  const at = g.attributes.position
  const colors = new Float32Array(at.count * 3)
  const uv = new Float32Array(at.count * 2)
  const c = new T.Color()
  for (let i = 0; i < at.count; i++) {
    c.setHex(tint).multiplyScalar(shade(at.getX(i), at.getY(i), at.getZ(i))).toArray(colors, i * 3)
    uv[i * 2] = at.getX(i) * 0.33 + at.getY(i) * 0.2
    uv[i * 2 + 1] = at.getZ(i) * 0.33 + at.getY(i) * 0.33
  }
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
  g.setAttribute('color', new T.BufferAttribute(colors, 3))
  g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  return g
}
const box = (x: number, y: number, z: number, w: number, h: number, d: number, tint: number, turn = 0) =>
  tidy(new T.BoxGeometry(w, h, d).rotateY(turn).translate(x, y, z), tint)
const tube = (x: number, y: number, z: number, r: number, long: number, tint: number, axis: 'x' | 'y' | 'z', r2 = r) => {
  const g = new T.CylinderGeometry(r2, r, long, 14)
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  return tidy(g.translate(x, y, z), tint)
}
// The same, but rounded off instead of faceted.
function smooth(shape: T.BufferGeometry, tint: number, shade?: (x: number, y: number, z: number) => number) {
  shape.computeVertexNormals()
  const g = shape.toNonIndexed()
  const normals = g.attributes.normal.clone()
  return tidy(g, tint, shade).setAttribute('normal', normals)
}
// Move an outline in or out along the average of its neighbouring edges.
function offset(loop: Point[], by: number): Point[] {
  return loop.map(([x, z], i) => {
    const [ax, az] = loop[(i + loop.length - 1) % loop.length], [bx, bz] = loop[(i + 1) % loop.length]
    const d = Math.hypot(bx - ax, bz - az) || 1
    return [x + (by * (bz - az)) / d, z - (by * (bx - ax)) / d]
  })
}
function band(low: Point[], y0: number, high: Point[], y1: number, tint: number, shade?: (x: number, y: number, z: number) => number) {
  const p: number[] = []
  low.forEach(([x, z], i) => {
    const j = (i + 1) % low.length
    const [x2, z2] = low[j], [u, v] = high[i], [u2, v2] = high[j]
    p.push(x, y0, z, u, y1, v, x2, y0, z2, x2, y0, z2, u, y1, v, u2, y1, v2)
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  return tidy(g, tint, shade)
}
function plate(loop: Point[], y: number, tint: number, shade?: (x: number, y: number, z: number) => number) {
  const g = new T.ShapeGeometry(new T.Shape(loop.map(([x, z]) => new T.Vector2(x, -z))))
  return tidy(g.rotateX(-Math.PI / 2).translate(0, y, 0), tint, shade)
}
const within = (loop: Point[], x: number, z: number) => {
  let hit = false
  loop.forEach(([ax, az], i) => {
    const [bx, bz] = loop[(i + 1) % loop.length]
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit
  })
  return hit
}
const clearOfBoard = (x: number, z: number, gap: number) => Math.abs(x) > fieldWidth / 2 + gap || Math.abs(z) > fieldHeight / 2 + gap

// The fight is lit. Everything around it falls away into the dark.
function dusk(g: T.BufferGeometry, level: number, cold: boolean, reach = 5) {
  const at = g.attributes.position, c = g.attributes.color
  for (let i = 0; i < at.count; i++) {
    const d = Math.max(Math.abs(at.getX(i)) - fieldWidth / 2, Math.abs(at.getZ(i)) - fieldHeight / 2, 0)
    const k = level * (cold ? 0.16 + 0.84 * Math.exp(-d / 3.2) : 0.36 + 0.64 * Math.exp(-d / reach))
    // Greyer, too, and blue with distance.
    const grey = (c.getX(i) + c.getY(i) + c.getZ(i)) / 3, g = cold ? 0.6 : 0.3
    c.setXYZ(i, (c.getX(i) * (1 - g) + grey * g) * k * (cold ? 0.6 : 0.74), (c.getY(i) * (1 - g) + grey * g) * k * (cold ? 0.8 : 0.86), (c.getZ(i) * (1 - g) + grey * g) * k * (cold ? 1.08 : 1.02))
  }
}
// Cheaper cousins of the boulders on the board: weathered lumps, never gemstones.
function lump(x: number, y: number, z: number, s: number, seed: number, tint: number, shade?: (x: number, y: number, z: number) => number) {
  const g = mergeVertices(new T.IcosahedronGeometry(s, s > 0.45 ? 3 : 1).deleteAttribute('normal').deleteAttribute('uv'))
  const at = g.attributes.position, p = new T.Vector3()
  for (let i = 0; i < at.count; i++) {
    p.fromBufferAttribute(at, i).divideScalar(s)
    const wave = (k: number, q: number) => Math.sin(p.x * k + q + seed) * Math.sin(p.y * k * 1.3 + q * 2) * Math.sin(p.z * k * 0.9 + q * 3 + seed)
    p.multiplyScalar(s * (1 + 0.5 * wave(2.3, 1) + 0.3 * wave(5, 4) + 0.14 * wave(11, 2)))
    at.setXYZ(i, p.x * 1.25, p.y * 0.75, p.z)
  }
  return smooth(g.rotateY(seed).translate(x, y, z), tint, shade)
}

const muted = (hex: number) => new T.Color(hex).multiplyScalar(0.5).getHex()
// What the rooms next door are for. Nobody files things on a warship or welds on a yacht.
function furnish(place: Place, i: number, j: number, x: number, z: number, k: number, solid: T.BufferGeometry[], lit: T.BufferGeometry[], skin: number, cap: number, lamp: number) {
  const row = ((j % 3) + 3) % 3, col = ((i % 5) + 5) % 5
  const strip = () => lit.push(box(x, inside + 0.055, z, 0.5, 0.03, 0.09, lamp))
  if (place === 'counting') {
    // Filing, floor to ceiling, nine floors of it.
    if (row !== 1 && col !== 3) {
      solid.push(box(x, 0.1, z, 1, 0.6, 0.34, skin), box(x, 0.41, z, 1, 0.03, 0.38, cap))
      if (k > 0.8) lit.push(box(x + 0.2, 0.43, z, 0.12, 0.03, 0.2, lamp))
    }
  } else if (place === 'tollhouse') {
    // Lanes, and a booth to stop you using them.
    if (col === 2 && row === 1) solid.push(box(x, 0.12, z, 0.8, 0.62, 0.7, skin), box(x, 0.44, z, 0.95, 0.04, 0.85, cap))
    else if (row === 1) strip()
    else if (row === 0 && k > 0.55) solid.push(box(x, -0.08, z + 0.4, 0.9, 0.2, 0.14, i % 2 ? 0x8a6d1c : 0x1c1c1c))
  } else if (place === 'liner') {
    if (row === 1 && k > 0.3) solid.push(box(x, inside + 0.06, z, 1, 0.02, 0.86, 0x4a1a1c))
    else if (col === 1 && k > 0.4) solid.push(box(x, -0.02, z, 0.86, 0.26, 0.6, 0x9a8f7c), box(x - 0.33, 0.14, z, 0.16, 0.1, 0.5, 0xb8b0a0))
    else if (k > 0.84) solid.push(tube(x, -0.02, z, 0.34, 0.05, cap, 'y'), tube(x, -0.1, z, 0.05, 0.2, cap, 'y'))
  } else if (place === 'machine') {
    // Racks. Somebody's in every one of them.
    if (row !== 1 && k > 0.12) {
      solid.push(box(x, 0.12, z, 0.42, 0.66, 0.7, skin), box(x, 0.46, z, 0.46, 0.03, 0.74, cap))
      if (k > 0.45) lit.push(box(x, 0.48, z, 0.05, 0.02, 0.5, lamp))
    }
  } else if (place === 'marigold') {
    if (k > 0.72) for (const y of [0, 1]) solid.push(box(x, -0.08 + y * 0.26, z, 0.9, 0.09, 0.44, [0x5a3a3a, 0x3a4a5a, 0x5a5236][(i * 7 + j + y + 90) % 3]))
    else if (k > 0.58) solid.push(box(x, 0, z, 0.5, 0.4, 0.5, skin), box(x, 0.21, z, 0.54, 0.03, 0.54, cap))
    else if (k < 0.08) strip()
  } else if (place === 'alien') {
    if (k > 0.8) solid.push(tube(x, 0.02, z, 0.36, 0.44, skin, 'y', 0.2), tube(x, 0.26, z, 0.16, 0.05, cap, 'y'))
    else if (k < 0.1) lit.push(tube(x, inside + 0.05, z, 0.16, 0.03, lamp, 'y'))
  } else if (k > 0.88) solid.push(box(x, 0.08, z, 0.66, 0.52, 0.56, skin), box(x, 0.35, z, 0.5, 0.04, 0.42, cap))
  else if (k > 0.8) solid.push(tube(x, 0.08, z, 0.27, 0.54, skin, 'y'))
  else if (k < 0.07) strip()
  else if (k < 0.16) for (const s of [-0.2, 0, 0.2]) solid.push(tube(x, inside + 0.12, z + s, 0.06, 1, cap, 'x'))
}
export class Surround extends T.Group {
  private key = ''
  readonly shell = new T.Group()
  private rooms = new Dressing()
  private style?: Style
  private paint: T.MeshLambertMaterial
  private stone: T.MeshLambertMaterial
  private glow = new T.MeshBasicMaterial({ vertexColors: true })
  constructor() {
    super()
    this.add(this.shell, this.rooms)
    // Dead matt. Any sheen at all and the key light bleaches every deck to the
    // same beige, however dark it's painted.
    this.paint = weathered(new T.MeshLambertMaterial({ map: (surfaces.shell as T.MeshStandardMaterial).map }), 0.9)
    this.stone = weathered(new T.MeshLambertMaterial({ map: (ground as T.MeshStandardMaterial).map }), 1.2)
    for (const m of [this.paint, this.stone]) {
      m.vertexColors = true
      m.color.setHex(0xffffff)
      m.side = T.DoubleSide
    }
  }
  set(place: Place, country: Country, light: boolean, style?: Style) {
    this.style = kitReady(light) ? style : undefined
    const key = [place, country.name, light, this.style?.wall, fieldWidth, fieldHeight].join()
    if (key === this.key) return
    this.key = key
    for (const mesh of [...this.shell.children]) {
      mesh.removeFromParent()
      ;(mesh as T.Mesh).geometry.dispose()
    }
    this.rooms.visible = false
    const solid: T.BufferGeometry[] = [], lit: T.BufferGeometry[] = [], rock: T.BufferGeometry[] = []
    if (place === 'outpost') this.land(solid, lit, rock, country, light)
    else if (place === 'post') this.asteroid(solid, lit, rock, light)
    else this.hull(place, solid, lit, light)
    for (const [parts, material] of [[solid, this.paint], [lit, this.glow], [rock, this.stone]] as const) {
      if (!parts.length) continue
      const whole = mergeGeometries(parts)
      if (material !== this.glow) dusk(whole, country.low ? 2 : place === 'outpost' ? 1.7 : 1.5, place !== 'outpost', country.low ? 14 : 5)
      const mesh = new T.Mesh(whole, material)
      mesh.receiveShadow = material !== this.glow
      mesh.frustumCulled = false
      this.shell.add(mesh)
      for (const g of parts) g.dispose()
    }
  }
  private hull(place: Exclude<Place, 'post' | 'outpost'>, solid: T.BufferGeometry[], lit: T.BufferGeometry[], light: boolean) {
    const [skin, deck, edge, lamp] = skins[place]
    // A bigger deck is a piece of a bigger ship.
    const half = outlines[place].map(([x, z]): Point => [x * fieldWidth / 16, z * fieldHeight / 12])
    // Clockwise from above, so offsets push outwards.
    let loop: Point[] = [...half.map(([x, z]): Point => [x, -z]), ...half.map(([x, z]): Point => [x, z]).reverse()]
    if (place === 'wreck')
      // Bitten off towards the bow.
      loop = loop.flatMap(([x, z], i): Point[] => {
        const [bx, bz] = loop[(i + 1) % loop.length]
        if (x < 6 && bx < 6) return [[x, z]]
        return [0, 0.25, 0.5, 0.75].map((k): Point => {
          const r = k ? 1.1 * (noise(i * 7 + k * 20) - 0.5) : 0
          return [x + (bx - x) * k + r, z + (bz - z) * k + r * 0.6]
        })
      })
    const thick = 0.42
    const inner = offset(loop, -thick), belly = offset(loop, -2.1)
    const dim = (_: number, y: number) => 0.32 + 0.68 * Math.max(0, (y - keel) / (cut - keel))
    solid.push(
      // Under the floors next door, not level with them.
      plate(inner, inside - 0.07, deck),
      band(inner, inside, inner, cut, skin, () => 0.6),
      band(inner, cut, loop, cut, new T.Color(edge).multiplyScalar(0.7).getHex()),
      band(loop, cut, offset(loop, 0.3), -0.5, skin, dim),
      band(offset(loop, 0.3), -0.5, belly, keel, skin, dim),
    )
    // Frames: the ribs a hull is hung on, cut through with everything else.
    loop.forEach(([x, z], i) => {
      const [bx, bz] = loop[(i + 1) % loop.length]
      const long = Math.hypot(bx - x, bz - z), turn = -Math.atan2(bz - z, bx - x)
      const n = Math.max(1, Math.round(long / 1.6))
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n, px = x + (bx - x) * u, pz = z + (bz - z) * u
        const nx = (bz - z) / long, nz = -(bx - x) / long
        if (place !== 'wreck' || noise(i * 9 + k) > 0.25) solid.push(box(px - nx * 0.6, 0.12, pz - nz * 0.6, 0.16, 0.7, 0.5, edge, turn))
        if (light) continue
        // Outer skin: panels, seams and a line of lit ports.
        if ((i + k) % 2) solid.push(box(px + nx * 0.17, 0.06, pz + nz * 0.17, long / n * 0.8, 0.5, 0.14, skin, turn))
        if (place === 'wreck' ? noise(i * 5 + k) > 0.86 : place === 'liner' ? k === 0 : (i * 3 + k) % 4 === 0)
          lit.push(box(px + nx * 0.29, -0.16, pz + nz * 0.29, 0.34, 0.09, 0.06, lamp, turn))
      }
    })
    this.compartments(place, inner, solid, lit, light)
    if (place === 'station' || place === 'tollhouse') this.docks(solid, lit, light)
    else this.drive(place, half, solid, lit)
    if (place === 'wreck')
      // What came off is still keeping pace.
      for (let i = 0; i < (light ? 14 : 44); i++) {
        const a = (noise(i + 2) - 0.5) * 2.4, far = 13.5 + 11 * noise(i + 40)
        const s = 0.2 + 1.1 * noise(i + 80) ** 2
        const g = new T.BoxGeometry(s * 1.7, s * 0.16, s).rotateX(noise(i) * 6).rotateZ(noise(i + 5) * 6)
        solid.push(tidy(g.translate(Math.cos(a) * far, -2.4 + 2.6 * noise(i + 11), Math.sin(a) * far * 0.8), i % 3 ? skin : edge))
      }
    if (place === 'vanguard' || place === 'raider' || place === 'machine') {
      // Hull guns either side, trained forward.
      for (const s of [-1, 1]) for (const x of place === 'machine' ? [-7.4, 7.4] : [0.8, -9.6]) {
        const z = s * ((place === 'machine' ? 10.1 : x > 0 ? 9.3 : 9.6))
        solid.push(tube(x, -0.1, z, 0.72, 0.5, skin, 'y', 0.6), box(x + 0.15, 0.28, z, 1, 0.34, 0.8, edge))
        for (const k of [-0.18, 0.18]) solid.push(tube(x + 1.35, 0.3, z + k, 0.07, 1.7, 0x222426, 'x'))
      }
    }
  }
  // Rooms next door, lights off. They tell you the deck carries on without you.
  private compartments(place: Place, inner: Point[], solid: T.BufferGeometry[], lit: T.BufferGeometry[], light: boolean) {
    const [skin, deck, edge, lamp] = skins[place]
    const free = (x: number, z: number, r: number) => clearOfBoard(x, z, 0.35 + r) &&
      [[-r, -r], [r, -r], [r, r], [-r, r]].every(([a, b]) => within(inner, x + a, z + b))
    if (this.style) {
      this.rooms.visible = true
      return dressAround(this.rooms, this.style, place, light, free)
    }
    for (let i = -28; i <= 28; i++) for (let j = -22; j <= 22; j++) {
      const x = i + 0.5, z = j + 0.5, k = noise(i * 57 + j * 13 + 900)
      if (!free(x, z, 0.44)) continue
      if (!light) solid.push(tidy(new T.BoxGeometry(0.93, 0.05, 0.93).translate(x, inside + 0.02, z), deck, () => 0.72 + 0.5 * noise(i * 31 + j * 7 + 400)))
      // Partition walls on a coarse grid, with gaps where doors would be.
      const cap = muted(edge)
      if (((i % 5) + 5) % 5 === 0 && Math.abs(j) !== 3) solid.push(box(x, 0.1, z, 0.2, 0.62, 1, skin), box(x, 0.415, z, 0.22, 0.03, 1, cap))
      else if (light) continue
      else furnish(place, i, j, x, z, k, solid, lit, skin, cap, lamp)
    }
  }
  private drive(place: Place, half: Point[], solid: T.BufferGeometry[], lit: T.BufferGeometry[]) {
    const [skin, , edge] = skins[place]
    const back = Math.min(...half.map(([x]) => x))
    const count = place === 'machine' ? 3 : place === 'alien' ? 2 : 4
    for (let i = 0; i < count; i++) {
      const z = (i - (count - 1) / 2) * (place === 'alien' ? 4 : 2.3)
      const r = place === 'alien' ? 1 : 0.85
      solid.push(tube(back - 0.5, -0.95, z, r * 1.15, 2.2, skin, 'x', r * 0.8), tube(back - 1.7, -0.95, z, r * 1.3, 0.3, edge, 'x'))
      // The wreck has been cold for seventy years.
      if (place !== 'wreck') lit.push(tube(back - 1.87, -0.95, z, r * 1.02, 0.04, place === 'alien' ? 0x4fd8c0 : place === 'machine' ? 0x9a72e8 : place === 'raider' ? 0xff7a3c : 0x6fc4ff, 'x'))
    }
  }
  private docks(solid: T.BufferGeometry[], lit: T.BufferGeometry[], light: boolean) {
    const [skin, deck, edge, lamp] = skins.station
    for (const [dx, dz, from] of [[1, 0, 12.4], [-1, 0, 12.4], [0, 1, 9.4], [0, -1, 9.4]]) {
      const turn = dz ? Math.PI / 2 : 0
      const at = (d: number) => [dx * (from + d), dz * (from + d)] as const
      const [ax, az] = at(2.4), [nx, nz] = at(6.4)
      solid.push(box(ax, -0.75, az, 5.4, 1.3, 2.3, skin, turn), box(ax, -0.08, az, 5.4, 0.06, 1.7, deck, turn))
      for (const s of [-1, 1]) solid.push(box(ax + dz * s, 0.06, az + dx * s, 5.4, 0.36, 0.2, edge, turn))
      for (let k = 0; k < 4; k++) {
        const [x, z] = at(0.6 + k * 1.3)
        solid.push(box(x, -0.7, z, 0.24, 1.5, 2.6, edge, turn))
        lit.push(box(x, -0.03, z, 0.4, 0.03, 0.08, lamp, turn))
      }
      solid.push(tube(nx, -0.7, nz, 2.5, 1.7, skin, 'y', 2.2), tube(nx, 0.2, nz, 1.7, 0.14, edge, 'y'), tube(nx, 0.29, nz, 1.3, 0.06, deck, 'y'))
      if (!light) for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4
        lit.push(box(nx + Math.cos(a) * 2, 0.18, nz + Math.sin(a) * 2, 0.16, 0.05, 0.16, k % 2 ? lamp : 0xff4a3a))
      }
    }
    // Solar wings off the corners.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      solid.push(tube(sx * 14.4, -0.9, sz * 9.8, 0.13, 7, edge, 'x'))
      for (let k = 0; k < 4; k++) {
        const x = sx * (13.2 + k * 1.5)
        solid.push(box(x, -0.85, sz * 11.7, 1.34, 0.07, 3.3, 0x1c2b40), box(x, -0.8, sz * 11.7, 1.34, 0.03, 0.07, edge))
      }
    }
  }
  private asteroid(solid: T.BufferGeometry[], lit: T.BufferGeometry[], rock: T.BufferGeometry[], light: boolean) {
    const [skin, soil, edge, lamp] = skins.post
    const loop = Array.from({ length: 110 }, (_, i): Point => {
      const a = -i / 110 * Math.PI * 2, r = 1 + 0.035 * (noise(i * 3 + 5) - 0.5) + 0.07 * Math.sin(a * 3) + 0.04 * Math.sin(a * 7 + 1) + 0.02 * Math.sin(a * 17)
      return [15.6 * Math.cos(a) * r, 12 * Math.sin(a) * r]
    }).reverse()
    const dim = (_: number, y: number) => 0.25 + 0.75 * Math.max(0, (y + 7) / 7)
    const mid = offset(loop, 0.9), low = offset(loop, -4), base = offset(loop, -8)
    rock.push(plate(loop, -0.42, soil), band(loop, -0.42, mid, -1.7, skin, dim), band(mid, -1.7, low, -4.6, skin, dim), band(low, -4.6, base, -7, skin, dim))
    for (let i = 0; i < (light ? 50 : 230); i++) {
      const a = noise(i + 3) * 6.283, r = 0.55 + 0.5 * noise(i + 70)
      const x = 15.6 * Math.cos(a) * r, z = 12 * Math.sin(a) * r, s = 0.16 + (clearOfBoard(x, z, 3.6) ? 0.85 : 0.5) * noise(i + 140) ** 3
      if (!clearOfBoard(x, z, 0.5 + s) || !within(loop, x, z)) continue
      rock.push(lump(x, -0.42 + s * 0.15, z, s, i, i % 3 ? skin : edge))
    }
    // The ear itself, folded flat enough to see over.
    const bowl = new T.SphereGeometry(2, 24, 8, 0, Math.PI * 2, 0, 1.05).scale(1, 0.7, 1).rotateX(Math.PI).rotateZ(-0.3)
    solid.push(tidy(bowl.translate(13.2, 1.3, -4.6), 0x8b8f8a), tube(13.2, -0.1, -4.6, 0.3, 1.2, edge, 'y'), tube(13.4, 0.6, -4.6, 0.05, 1.3, edge, 'y'))
    for (const [x, z] of [[-11.6, -5], [-11.8, 4.6], [10.8, 6.4]]) {
      solid.push(tube(x, 0, z, 0.06, 0.9, edge, 'y'))
      lit.push(tube(x, 0.48, z, 0.1, 0.1, 0xff4a3a, 'y'))
    }
    for (const s of [-1, 1]) solid.push(box(-10.6, -0.2, s * 1.5, 3.6, 0.36, 0.14, edge))
    lit.push(box(-10.6, -0.34, 0, 3, 0.03, 0.1, lamp))
  }
  private land(solid: T.BufferGeometry[], lit: T.BufferGeometry[], rock: T.BufferGeometry[], country: Country, light: boolean) {
    const { soil, stone } = country
    // Lamplight runs out before the ground does.
    const away = (x: number, z: number) => Math.max(Math.abs(x) - fieldWidth / 2, Math.abs(z) - fieldHeight / 2, 0)
    const dusk = 60 * Math.max(1, fieldWidth / 16) ** 3
    const fade = (x: number, _: number, z: number) => 0.05 + 0.6 * Math.exp(-(away(x, z) ** 2) / dusk)
    // Same number of corners as a plain sheet, but gathered in where anybody's looking.
    const n = light ? 90 : 130, reach = 60
    const sheet = new T.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2)
    const at = sheet.attributes.position
    const spread = (v: number) => reach * (0.32 * v + 0.68 * v * Math.abs(v) ** 2.2)
    // One row of corners sits exactly on the edge of the board, so the ground never climbs over it or gapes.
    const hem = (v: number, half: number) => Math.abs(Math.abs(v) - half) < 0.36 ? Math.sign(v) * (half + 0.005) : v
    for (let i = 0; i < at.count; i++) {
      const x = hem(spread(at.getX(i)), fieldWidth / 2), z = hem(spread(at.getZ(i)), fieldHeight / 2), d = Math.max(0, away(x, z) - 0.6)
      // Level with the squad's boots where the board stops, tucked under it inside.
      const under = Math.abs(x) < fieldWidth / 2 && Math.abs(z) < fieldHeight / 2
      at.setXYZ(i, x, (under ? -0.3 : -0.015) + lie(country, x, z, d)[0] - Math.min(0.5, d * 0.03), z)
    }
    if (country.name !== 'breakers') rock.push(smooth(sheet, soil, (x, y, z) => fade(x, y, z) * lie(country, x, z, away(x, z))[1]))
    // With the kit in, the near stones and everything they left behind come off the same sheet as the board.
    if (this.style) {
      this.rooms.visible = true
      dressLand(this.rooms, country, light)
    }
    for (let i = 0; i < (light ? 40 : 160); i++) {
      const a = noise(i + 1) * 6.283, far = (this.style ? 14 : 9) + 20 * noise(i + 33) ** 1.3, s = 0.12 + 1.5 * noise(i + 66) ** 4 * Math.min(1, (far - 8) / 8)
      const x = Math.cos(a) * far * 1.15, z = Math.sin(a) * far * 0.95
      if (!clearOfBoard(x, z, (this.style ? 5 : s > 0.5 ? 3 : 0.4) + s * 1.4)) continue
      rock.push(lump(x, lie(country, x, z, away(x, z))[0] - 0.25 + s * 0.15, z, s, i, i % 4 ? stone : soil, fade))
    }
    for (const [side, along, out, high] of country.masts) {
      const [x, z] = spot(side, along, out, fieldWidth, fieldHeight), h = high * 0.62
      solid.push(tube(x, h / 2, z, 0.05, h, stone, 'y', 0.03), box(x + 0.16, h * 0.84, z, 0.62, 0.03, 0.03, stone), box(x - 0.1, h * 0.72, z, 0.4, 0.03, 0.03, stone), box(x, h * 0.6, z, 0.03, 0.03, 0.46, stone))
      lit.push(tube(x, h + 0.04, z, 0.07, 0.08, 0xff4a3a, 'y'))
    }
  }
}
