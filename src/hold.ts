import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import type { Country } from './country.ts'
import { deep, type Box } from './freight.ts'
import { noise } from './particles.ts'
import { rolled as beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import { weathered } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// The freight hold of the Carriage Paid. Three lines of rails down the middle, racks to the roof on every side,
// and a pair of doors at the far end that anything on the rails can go straight out of.
export const atHold = (t: Pick<Tactical, 'plan'>) => t.plan === 'carrier'

export const hold: Country = {
  name: 'hold', ground: 0x5d6260, rock: 0x5d6260, soil: 0x3c403f, stone: 0x4c504e, stain: [1.05, 0.93, 0.8], relief: 'dunes', wind: 0, clad: 0x5f6e68, trim: 0xc07a24, marks: [], masts: [],
  lamp: 0xffc27a, sky: [0x111a1c, 0x07090b, 0xffb25a], low: { sun: 0xffe2bc, power: 3.5, from: [6, 9, 5], fill: 0x86a3b0, haze: 0x0a1012, disc: [0.5, 0.7, 0.4] },
}
// Where the floor stops, just past the doors.
export const sill = () => fieldWidth / 2 + 5.6
const girder = 0x4a504e, wall = 0x3d4745, dark = 0x131517, amber = 0xc58a26, steel = 0x7d8583, rust = 0x7a4628
// Further off, the same colours with less light on them.
const dim = (g: Shape, by: number) => {
  const c = g.attributes.color as T.BufferAttribute, grey = 0.45
  for (let i = 0; i < c.count; i++) {
    const [r, g, b] = [c.getX(i), c.getY(i), c.getZ(i)], m = (r + g + b) / 3
    c.setXYZ(i, (r + (m - r) * grey) * by, (g + (m - g) * grey) * by, (b + (m - b) * grey) * by)
  }
  return g
}
const paints = [0xa8482c, 0x2f6f73, 0xc08a34, 0x57704a, 0x7d8a90, 0x8a3b30, 0x3d5f8a, 0x9a8f78], cream = 0xcfc6a8
// How tall they are looked down on, and how tall they really are.
const low = 1.2, tall = 2

// Ribs, rivets, a number and thirty years of forklift. Grey, so it takes whatever colour it's put on.
function ribs() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas'), w = c.width = 1024, h = c.height = 512, p = c.getContext('2d')!
  p.fillStyle = '#c8c8c4'
  p.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 32) {
    const g = p.createLinearGradient(x, 0, x + 32, 0)
    for (const [at, s] of [[0, '#ffffff'], [0.34, '#e6e6e2'], [0.42, '#6e6e6c'], [0.62, '#8a8a88'], [0.9, '#a8a8a4'], [1, '#ffffff']] as const) g.addColorStop(at, s)
    p.fillStyle = g
    p.fillRect(x, 26, 32, h - 52)
  }
  // The label, and a barcode nobody's scanned.
  p.fillStyle = '#efe9d6'
  p.fillRect(610, 120, 300, 170)
  p.fillStyle = '#26282a'
  p.font = '700 74px Arial'
  p.fillText('CP 87', 636, 196)
  for (let i = 0; i < 34; i++) p.fillRect(636 + i * 7.4, 214, 1.5 + 4 * noise(i), 52)
  for (let i = 0; i < 12; i++) {
    p.fillStyle = i % 2 ? '#2a2a28' : '#f0b030'
    p.beginPath()
    p.moveTo(60 + i * 26, h - 70)
    p.lineTo(86 + i * 26, h - 70)
    p.lineTo(66 + i * 26, h - 34)
    p.lineTo(40 + i * 26, h - 34)
    p.fill()
  }
  for (let i = 0; i < 90; i++) {
    const x = noise(i) * w, y = noise(i + 200) * h, long = 20 + 170 * noise(i + 60) ** 2, g = p.createLinearGradient(0, y, 0, y + long)
    g.addColorStop(0, '#5a2e18' + ['66', '99', 'bb'][i % 3])
    g.addColorStop(1, '#5a2e1800')
    p.fillStyle = g
    p.fillRect(x, y, 2 + 8 * noise(i + 9), long)
  }
  for (let i = 0; i < 26; i++) {
    p.strokeStyle = i % 2 ? '#00000070' : '#ffffff80'
    p.lineWidth = 2 + 3 * noise(i)
    p.beginPath()
    p.moveTo(noise(i + 5) * w, noise(i + 15) * h)
    p.lineTo(noise(i + 5) * w + 120 * noise(i + 25), noise(i + 15) * h + 20 * (noise(i + 35) - 0.5))
    p.stroke()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
let skin: T.MeshLambertMaterial | undefined

// A container a unit high, standing on the rails with its left end at nought.
function container(b: Box, i: number, light: boolean) {
  const long = b.long - 0.1, wide = deep - 0.24, hue = b.clerk ? cream : paints[i % paints.length], sides: Shape[] = [], trim: Shape[] = [], shine: Shape[] = []
  const panel = (w: number, x: number, y: number, z: number, turn: number, up = false) => {
    const g = new T.PlaneGeometry(w, up ? wide : 0.9), uv = g.attributes.uv.clone()
    if (up) g.rotateX(-Math.PI / 2)
    g.rotateY(turn).translate(x, y, z)
    // The writing stays the same size however long it is.
    const flat = g.toNonIndexed(), from = Array.from({ length: g.index!.count }, (_, k) => g.index!.getX(k))
    const at = from.flatMap((k) => [up ? uv.getX(k) * w / 9 : uv.getX(k) * w / 4, up ? 0.3 + uv.getY(k) * 0.12 : uv.getY(k)])
    sides.push(tint(flat, hue, up ? 1.05 : 1).setAttribute('uv', new T.Float32BufferAttribute(at, 2)))
  }
  const mid = b.long / 2
  panel(long, mid, 0.52, wide / 2, 0)
  panel(long, mid, 0.52, -wide / 2, Math.PI)
  panel(wide, mid + long / 2, 0.52, 0, Math.PI / 2)
  panel(wide, mid - long / 2, 0.52, 0, -Math.PI / 2)
  panel(long, mid, 0.97, 0, 0, true)
  const edge = b.clerk ? 0x8a3b30 : [0x3a2a22, 0x2a3436, 0x4a3a20][i % 3]
  for (const s of [-1, 1]) {
    for (const y of [0.06, 0.96]) trim.push(box(mid, y, s * wide / 2, long + 0.06, 0.08, 0.08, edge), box(mid + s * long / 2, y, 0, 0.08, 0.08, wide + 0.06, edge))
    for (const z of [-1, 1]) trim.push(box(mid + s * long / 2, 0.5, z * wide / 2, 0.12, 0.98, 0.12, edge))
    // The bars on the end that opens, and the wheels.
    if (!light) for (const z of [-0.55, -0.2, 0.2, 0.55]) trim.push(box(mid + s * (long / 2 + 0.03), 0.5, z * wide / 2, 0.04, 0.84, 0.04, steel))
    for (let k = 0; k < b.long; k++) trim.push(drum(0.5 + k, 0.04, s * 0.5, 0.09, 0.1, dark, 'z', 0.09, 8))
  }
  for (let k = 0; k < (light ? 0 : b.long * 2); k++) trim.push(box(0.25 + k * 0.5, 0.985, 0, 0.09, 0.03, wide - 0.1, hue === cream ? 0xb0a88c : edge))
  if (b.clerk) {
    // Somebody's home. A window either side with a light on, a counter, and a sign on the roof.
    for (const s of [-1, 1]) {
      shine.push(tint(new T.BoxGeometry(1.5, 0.4, 0.03).translate(mid - 0.6, 0.6, s * (wide / 2 + 0.02)), 0xffcf80, 0.72))
      trim.push(box(mid - 0.6, 0.36, s * (wide / 2 + 0.1), 1.7, 0.05, 0.24, 0x8a3b30), box(mid - 0.6, 0.83, s * (wide / 2 + 0.03), 1.7, 0.05, 0.08, 0x8a3b30))
      for (const x of [-0.75, -0.25, 0.25, 0.75]) trim.push(box(mid - 0.6 + x, 0.6, s * (wide / 2 + 0.04), 0.04, 0.44, 0.04, 0x8a3b30))
      // One small clerk, with its head down.
      trim.push(box(mid - 0.75, 0.5, s * (wide / 2 + 0.035), 0.24, 0.2, 0.03, 0x4a5a60), box(mid - 0.75, 0.66, s * (wide / 2 + 0.035), 0.18, 0.13, 0.03, 0x4a5a60))
    }
    trim.push(box(mid + 0.9, 1.06, 0, 0.5, 0.14, 0.5, 0x8a3b30))
  } else if (i % 3 === 1) shine.push(tint(new T.BoxGeometry(0.1, 0.06, 0.1).translate(mid + long / 2 - 0.1, 1.02, wide / 2 - 0.1), 0xffa030, 1.6))
  return { sides, trim, shine }
}

type Rolling = { group: T.Group; from: number; to: number; since: number; box: Box; z: number; out: boolean; beacon?: T.Mesh }

export class Hold extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private seal = new T.MeshBasicMaterial({ fog: false })
  private call = new T.MeshBasicMaterial({ fog: false, color: 0xffc23a })
  private boxes: Rolling[][] = []
  private leaves: { mesh: T.Object3D; side: number }[] = []
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private over = new T.Group()
  private dust: T.Points
  private opened = -1e9
  private open = false
  private started = false
  private high = low
  private cut?: Set<number>
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    skin ??= weathered(new T.MeshLambertMaterial({ map: ribs(), vertexColors: true, side: T.DoubleSide }), 0.8)
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2, east = w + 5, west = -w - 9, north = -h - 7, south = h + 9, roof = 17
    // ---- Racks to the roof, down both sides and across the end you came in at. ----
    const racks = (run: number, seed: number) => {
      const solid: Shape[] = [], shine: Shape[] = [], n = Math.round(run / 4.6), step = run / n
      solid.push(box(0, roof / 2, -1.6, run, roof, 0.4, wall))
      for (let i = 0; i <= n; i++) for (const z of [-1.2, 1.2]) solid.push(box(-run / 2 + i * step, roof / 2, z, 0.28, roof, 0.28, i % 4 ? girder : amber))
      for (let i = 0; i < n; i++) for (let f = 0; f < 6; f++) {
        const x = -run / 2 + (i + 0.5) * step, y = f * 2.7, v = noise(seed + i * 17 + f * 5)
        solid.push(box(x, y + 0.06, 1.2, step, 0.2, 0.18, amber), box(x, y, 0, step, 0.1, 2.4, 0x2c3231))
        if (v < 0.16) continue
        const hue = paints[Math.floor(v * 40) % paints.length], long = v > 0.5 ? step - 0.6 : step * 0.42
        for (const at of v > 0.5 ? [0] : [-step * 0.23, step * 0.23]) {
          solid.push(box(x + at, y + 1.1, 0, long, 1.9, 2, hue))
          for (let r = 0; r < (light ? 0 : Math.round(long / 0.5)); r++) solid.push(box(x + at - long / 2 + 0.25 + r * 0.5, y + 1.1, 1.03, 0.16, 1.7, 0.06, hue))
          if (noise(seed + i * 3 + f * 29) > 0.45) shine.push(tint(new T.BoxGeometry(0.5, 0.22, 0.04).translate(x + at - long * 0.3, y + 1.65, 1.08), v > 0.8 ? 0x7fe0d0 : 0xffb050, 0.9))
        }
      }
      // A strip light along the front of every other floor.
      for (const y of [5.3, 10.7]) for (let i = 0; i < n; i++) if (noise(seed + i + y) > 0.25) shine.push(tint(new T.BoxGeometry(step * 0.6, 0.08, 0.1).translate(-run / 2 + (i + 0.5) * step, y - 0.12, 1.34), 0xffe0b0, 1.1))
      for (const g of solid) dim(g, 0.5)
      return { solid, shine }
    }
    const raise = (made: { solid: Shape[]; shine: Shape[] }, x: number, z: number, turn: number, hidden: (at: T.Vector3) => boolean) => {
      const g = new T.Group()
      mesh(made.solid, paint, g)
      mesh(made.shine, this.lit, g)
      g.position.set(x, 0, z)
      g.rotation.y = turn
      this.walls.push({ mesh: g, hidden })
      this.add(g)
    }
    const across = (west + east) / 2, down = (north + south) / 2
    raise(racks(east - west, 40), across, north, 0, (at) => at.z < north + 3)
    raise(racks(east - west, 300), across, south, Math.PI, () => true)
    raise(racks(south - north, 700), west, down, Math.PI / 2, (at) => at.x < -w - 3)

    // ---- The doors, and what's the other side of them. ----
    const jamb: Shape[] = [], strip: Shape[] = [], gap = 8.2, door = 9
    for (const s of [-1, 1]) {
      const from = gap, to = Math.abs(s > 0 ? south : north) + 2, mid = s * (from + to) / 2
      jamb.push(box(east, roof / 2, mid, 1, roof, to - from, wall), box(east - 0.2, door / 2, s * gap, 1.8, door + 1, 1, amber))
      for (let k = 0; k < 11; k++) jamb.push(box(east - 1.12, 0.45 + k * 0.85, s * gap, 0.05, 0.42, 1.02, k % 2 ? dark : 0xe0a030))
      for (let k = 0; k < 4; k++) jamb.push(beam([east - 0.6, k * 4 + 1, s * (gap + 1.4)], [east - 0.6, k * 4 + 4, s * (gap + 4)], 0.3, girder))
    }
    jamb.push(box(east, (door + roof) / 2, 0, 1, roof - door, gap * 2, wall), box(east - 0.2, door + 0.4, 0, 1.8, 1.2, gap * 2 + 1.6, amber))
    for (let k = 0; k < 7; k++) strip.push(box(east - 1.15, door + 0.4, (k - 3) * 2.2, 0.06, 0.5, 1.2, 0xffffff))
    const end = new T.Group()
    mesh(jamb, paint, end)
    mesh(strip, this.seal, end)
    for (const s of [-1, 1]) {
      const leaf: Shape[] = [box(0, door / 2, s * gap / 2, 0.7, door, gap, 0x5d6b68)]
      for (let k = 0; k < 5; k++) leaf.push(box(-0.42, 1 + k * 1.75, s * gap / 2, 0.2, 0.34, gap - 0.4, girder))
      for (let k = 0; k < 9; k++) leaf.push(box(-0.4, 0.5 + k, s * 0.35, 0.16, 0.5, 0.6, k % 2 ? dark : 0xe0a030))
      leaf.push(beam([-0.5, 0.6, s * 1], [-0.5, door - 0.6, s * (gap - 0.6)], 0.4, 0x6a7a76), drum(-0.5, door / 2, s * 2.4, 0.8, 0.3, amber, 'x', 0.8, 18))
      const m = mesh(leaf, paint, end)
      m.position.x = east
      this.leaves.push({ mesh: m, side: s })
    }
    end.add(new T.Mesh(box(east + 0.75, -0.6, 0, 0.3, 1.2, 60, 0x2c3231), paint))
    const stars: number[] = []
    for (let i = 0; i < 500; i++) stars.push(east + 34 + 16 * noise(i), 76 * noise(i + 900) - 38, 90 * noise(i + 400) - 45)
    end.add(
      new T.Mesh(new T.PlaneGeometry(190, 190).rotateY(-Math.PI / 2).translate(east + 60, 6, 0), new T.MeshBasicMaterial({ color: 0x050a14, fog: false })),
      new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.6, 1.9, 2.4), size: 2, sizeAttenuation: false, fog: false })),
      new T.Mesh(new T.SphereGeometry(13, 40, 24).translate(east + 44, 1, -13), new T.MeshLambertMaterial({ color: 0xb0764a, emissive: 0x1c0d06, fog: false })),
    )
    this.add(end)
    this.walls.push({ mesh: end, hidden: (at) => at.x > w + 3 })

    // ---- Rails, all the way out and all the way back. ----
    const track: Shape[] = []
    for (const lane of t.freight!.lanes) {
      const z = lane.row + deep / 2 - h
      for (const s of [-1, 1]) track.push(box((west + east) / 2, 0.03, z + s * 0.5, east - west, 0.06, 0.09, 0x6e7472), box((west + east) / 2, 0.012, z + s * 0.97, east - west, 0.014, 0.06, 0x7a5a20))
      for (let x = -w - 8; x < east; x += light ? 1.5 : 0.75) track.push(box(x, 0.01, z, 0.22, 0.02, 1.5, 0x2c2622))
    }
    mesh(track, paint)
    // ---- What's round the edge: loaders, pallets, and a yellow line nobody's allowed over. ----
    const edge: Shape[] = []
    for (let i = 0; i < (light ? 12 : 30); i++) {
      const k = noise(i * 3 + 7), d = 1.1 + 5 * noise(i + 31), side = i % 3
      const [x, z] = side < 2 ? [-w + 2 * w * k, h + d] : [-w - d, -h + 2 * h * k]
      if (side === 2 && t.freight!.lanes.some((l) => Math.abs(z - (l.row + 1 - h)) < 1.8)) continue
      const v = noise(i + 60), hue = paints[i % paints.length]
      edge.push(box(x, 0.08, z, 1.3, 0.14, 1, 0x6a4c30))
      if (v > 0.35) for (let j = 0; j < 1 + Math.floor(v * 2.4); j++) edge.push(box(x, 0.5 + j * 0.74, z, 1.1, 0.7, 0.86, j % 2 ? 0x7a5a38 : hue, [0, (noise(i + j) - 0.5) * 0.2, 0]))
      else edge.push(drum(x - 0.3, 0.5, z, 0.27, 0.76, hue, 'y', 0.27, 12), drum(x + 0.32, 0.5, z + 0.1, 0.27, 0.76, rust, 'y', 0.27, 12))
    }
    // Two stock lifters with nothing to do.
    for (const [x, z, turn] of [[-w - 4, h - 1.5, 0.6], [7, h + 3.6, 2.4]]) {
      const one: Shape[] = [box(0, 0.7, 0, 1.7, 0.8, 1.2, amber), box(-0.5, 1.5, 0, 0.8, 0.9, 1.1, 0x39433f), box(1, 1.6, 0, 0.16, 3, 1, girder), box(1.6, 0.3, -0.3, 1.2, 0.08, 0.16, steel), box(1.6, 0.3, 0.3, 1.2, 0.08, 0.16, steel)]
      for (const a of [-0.55, 0.55]) for (const b of [-0.62, 0.62]) one.push(drum(a, 0.32, b, 0.32, 0.24, dark, 'z', 0.32, 14))
      for (const g of one) edge.push(g.rotateY(turn).translate(x, 0, z))
    }
    for (const g of edge) dim(g, 0.42)
    mesh(edge, paint)
    // ---- Overhead: the crane that put them there, and lamps in cages. ----
    const beams: Shape[] = [], bulbs: Shape[] = []
    for (let x = -w - 6; x <= w + 3; x += 7.5) {
      lattice(beams, [x, roof - 1.2, north], [x, roof - 1.2, south], 1.6, girder, light ? 6 : 14)
      for (const z of [-7, 0, 7]) beams.push(beam([x, roof - 2, z], [x, 9.4, z], 0.06, dark), drum(x, 9.2, z, 0.62, 0.4, 0x2c3231, 'y', 0.3, 12)), bulbs.push(tint(new T.CylinderGeometry(0.5, 0.5, 0.08, 14).translate(x, 8.98, z), 0xffdca0, 1.8))
    }
    for (const z of [-h - 1, h + 1]) beams.push(box(across, 11.6, z, east - west, 0.5, 0.4, amber))
    beams.push(box(-3, 11.9, 0, 1.4, 0.7, fieldHeight + 3, amber), box(-3, 11.2, -3, 1.8, 0.9, 1.6, 0x39433f), beam([-3, 10.8, -3], [-3, 7.8, -3], 0.09, dark), box(-3, 7.5, -3, 2.6, 0.24, 1.7, amber))
    mesh(beams, paint, this.over)
    mesh(bulbs, this.lit, this.over)
    this.add(this.over)

    // ---- And the cargo. ----
    let n = 0
    this.boxes = t.freight!.lanes.map((lane) => lane.boxes.map((b) => {
      const { sides, trim, shine } = container(b, n++, light), group = new T.Group()
      mesh(sides, skin!, group)
      const frame = mesh(trim, paint, group)
      if (shine.length) mesh(shine, this.lit, group)
      for (const m of group.children as T.Mesh[]) m.castShadow = !light && m !== frame
      const one: Rolling = { group, from: b.at, to: b.at, since: -1e9, box: b, z: lane.row + deep / 2 - h, out: false }
      if (b.clerk) {
        const m = new T.Mesh(new T.OctahedronGeometry(0.3), this.call)
        m.position.set(b.long / 2, 1.9, 0)
        group.add(one.beacon = m)
      }
      this.add(group)
      return one
    }))
    const specks: number[] = []
    for (let i = 0; i < 260; i++) specks.push(noise(i) * 34, 0.2 + 6 * noise(i + 300) ** 2, (noise(i + 600) - 0.5) * 15)
    this.dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(specks, 3)), new T.PointsMaterial({ color: 0xcfd8d8, size: 0.07, transparent: true, opacity: 0.55, depthWrite: false }))
    this.add(this.dust)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.paint(0, false)
  }
  // Where everything's got to. The ones that have gone out of the doors aren't on the list any more.
  tell(t: Tactical, now: number) {
    const f = t.freight!
    f.lanes.forEach((lane, i) => this.boxes[i]?.forEach((r, k) => {
      const b = lane.boxes[k], to = b ? b.at : fieldWidth + 26
      if (r.to !== to) {
        r.from = this.started ? this.where(r, now) : to
        r.to = to
        r.since = this.started ? now : -1e9
      }
      r.out = !b
      if (r.beacon) r.beacon.visible = !!t.task?.spots.length && f.open
    }))
    if (f.open && !this.open) this.opened = this.started ? now : -1e9
    this.open = f.open
    this.started = true
  }
  // Heavy things start slowly and stop with a bump. Whatever's going out of the doors keeps going.
  private where(r: Rolling, now: number) {
    const u = Math.max(0, Math.min(1, (now - r.since) / (r.out ? 3600 : 1250)))
    return r.from + (r.to - r.from) * (r.out ? u * u * 0.6 + u * 0.4 : u * u * (3 - 2 * u))
  }
  paint(now: number, animate: boolean) {
    const w = fieldWidth / 2
    for (const lane of this.boxes) for (const r of lane) {
      const x = animate ? this.where(r, now) : r.to, past = Math.max(0, x - fieldWidth - 6)
      r.group.visible = !(r.out && x >= r.to - 0.1)
      r.group.position.set(x - w, past * past * 0.012, r.z)
      r.group.rotation.set(past * 0.02 * Math.sign(r.z || 1), past * 0.012, past * 0.03)
      r.group.scale.y = this.tall(r)
      if (r.beacon) {
        r.beacon.rotation.y = animate ? now * 0.002 : 0
        r.beacon.scale.y = 1 / this.tall(r)
      }
    }
    const age = !this.open ? 0 : animate ? Math.min(1, (now - this.opened) / 2600) : 1, k = age * age * (3 - 2 * age)
    for (const { mesh, side } of this.leaves) mesh.position.z = side * 7.7 * k
    const blink = animate && this.open ? 0.5 + 0.5 * Math.sin(now * 0.007) : 1
    this.seal.color.setHex(this.open ? 0xff3a1c : 0xffa030).multiplyScalar(this.open ? 0.5 + 2 * blink : 0.8)
    this.dust.visible = this.open && animate
    if (this.dust.visible) this.dust.position.x = -w + ((now * 0.006) % 6)
  }
  relight(now: number) {
    if (this.open) this.opened = now
  }
  // Cut down like the walls are, if somebody's being filmed from the other side of it.
  private tall({ box: b, z }: Rolling) {
    if (!this.cut?.size || this.high === low) return this.high
    for (let y = Math.round(z + fieldHeight / 2) - 1, i = 0; i < deep; i++) for (let x = Math.max(0, b.at); x < b.at + b.long; x++) if (this.cut.has((y + i) * fieldWidth + x)) return 0.8
    return this.high
  }
  // With no lens it's being filmed, and they're as tall as they really are.
  duck(lens?: T.Vector3, open?: Set<number>) {
    this.cut = open
    this.high = lens ? low : tall
    this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.7 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
    for (const lane of this.boxes) for (const r of lane) r.group.scale.y = this.tall(r)
  }
}
