import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { countries, lie } from './country.ts'
import { noise } from './particles.ts'
import { beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import type { Tactical } from './tactics.ts'
import { deep, type Lane } from './wagons.ts'

// The moonlet. A mine at the bottom of a crater, cutting ice for people who stopped answering eleven years ago,
// a dish on the rim to tell them it's ready, and something black parked over the top of it all.
export const atMoon = (t: Pick<Tactical, 'plan'>) => t.plan === 'dials'

const iron = 0x59626c, dark = 0x1a1e24, amber = 0xb8802c, rust = 0x7a4a30, pale = 0xa4adb6, frost = 0x74aed0, sheer = 0x2f6f9c, wood = 0x6a5642
// How high a flat car's boards are, and how tall the ice is when somebody's looking over the top of it.
export const boards = 0.34
const low = 0.66
type Train = { group: T.Group; ice: T.Object3D; from: number; to: number; since: number; lane: Lane }
const run = 1500

// Ice as it comes out of the ground: square where the saw's been and not where it hasn't.
function block(x: number, long: number, seed: number, light: boolean) {
  const g = new T.BoxGeometry(long, 1.42, 1.62, light ? 2 : 4, light ? 2 : 3, light ? 2 : 3), at = g.attributes.position
  for (let i = 0; i < at.count; i++) {
    const a = at.getX(i), b = at.getY(i), c = at.getZ(i), k = Math.round(a * 9) * 13 + Math.round(b * 9) * 31 + Math.round(c * 9) * 7 + seed
    at.setXYZ(i, a + (noise(k) - 0.5) * 0.12, b + (b > 0.6 ? -0.2 * noise(k + 1) : 0), c + (noise(k + 2) - 0.5) * 0.12)
  }
  const flat = g.toNonIndexed()
  flat.computeVertexNormals()
  const out = tint(flat, frost), col = out.attributes.color as T.BufferAttribute, p = out.attributes.position, c = new T.Color(), deepBlue = new T.Color(sheer), white = new T.Color(0xa8d4ea)
  for (let i = 0; i < p.count; i++) {
    const face = Math.floor(i / 3), up = p.getY(i) / 1.42 + 0.5
    c.copy(deepBlue).lerp(white, Math.min(1, up * 0.62 + 0.36 * noise(face * 3 + seed))).toArray(col.array, i * 3)
  }
  return out.translate(x, boards + 0.73, 0)
}

export class Moon extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private eye = new T.MeshBasicMaterial({ color: 0x1a2a30, fog: false })
  private marks: T.MeshBasicMaterial[] = []
  private waves: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>[] = []
  private dish = new T.Group()
  private wheel = new T.Group()
  private over = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private trains: Train[] = []
  private due = -1
  private left = 0
  private woke = 1e18
  private shouted = -1e9
  private started = false
  private high = 1
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2, lanes = t.wagons!.lanes, rows = lanes.map((l) => l.row + deep / 2 - h)
    const deepIce = new T.Color(0xb09a80), land = countries.find((c) => c.name === 'moonlet')!

    // ---- The crater. Flat where the rails go, and up to the rim everywhere else. ----
    const across = 128, down = 108, n = light ? 64 : 104, m = light ? 54 : 88
    const ground = new T.PlaneGeometry(across, down, n, m).rotateX(-Math.PI / 2), at = ground.attributes.position, shades: number[] = []
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i), z = at.getZ(i), d = Math.max(Math.abs(x) - w, Math.abs(z) - h)
      const [up, shade] = lie(land, x * 0.8, z * 0.8, Math.max(0, d)), rail = Math.min(...rows.map((r) => Math.abs(z - r)))
      const wall = T.MathUtils.smoothstep(d, 6, 25) * (7 + 4 * Math.sin(Math.atan2(z, x) * 5) + 3 * noise(i * 3)) + Math.max(0, d - 24) * 0.12
      const cut = d < 11 && Math.abs(x) > w ? T.MathUtils.smoothstep(rail, 1.4, 3) : 1
      at.setY(i, d < 0.6 ? -0.5 : -0.06 + (Math.max(-0.4, up) * 0.9 * Math.min(1, d / 5) + wall) * cut)
      shades.push(shade * (0.82 + 0.3 * noise(i * 7)) * (0.55 + 0.45 * T.MathUtils.smoothstep(d, 0, 9)))
    }
    const colours = new Float32Array(at.count * 3), c = new T.Color()
    for (let i = 0; i < at.count; i++) c.setHex(0x555a64).multiplyScalar(shades[i]).toArray(colours, i * 3)
    ground.deleteAttribute('uv')
    ground.setAttribute('color', new T.BufferAttribute(colours, 3))
    const flat = ground.toNonIndexed()
    flat.computeVertexNormals()
    mesh([flat as Shape], paint)
    const rocks: Shape[] = []
    for (let i = 0; i < (light ? 40 : 110); i++) {
      const a = noise(i + 7) * Math.PI * 2, far = 1.2 + 12 * noise(i + 40) ** 1.6, x = Math.cos(a) * (w + far), z = Math.sin(a) * (h + far)
      if (Math.abs(x) < w + 0.8 && Math.abs(z) < h + 0.8 || rows.some((r) => Math.abs(z - r) < 2)) continue
      const s = 0.25 + 1.2 * noise(i + 60) ** 3
      rocks.push(tint(new T.IcosahedronGeometry(s, 0).scale(1, 0.75, 1).rotateY(i).translate(x, s * 0.2, z), 0x545962, 0.7 + 0.5 * noise(i + 2)))
    }
    mesh(rocks, paint)

    // ---- Rails, and the holes they come out of. ----
    const track: Shape[] = [], glow: Shape[] = [], mouths = new T.Group(), mouth: Shape[] = []
    lanes.forEach((lane, i) => {
      const z = rows[i], from = -w - 11, to = lane.to === undefined ? w + 11 : lane.to + 1 - w
      for (const s of [-0.52, 0.52]) track.push(box((from + to) / 2, 0.05, z + s, to - from, 0.07, 0.08, 0x868e96), box((from + to) / 2, 0.02, z + s, to - from, 0.03, 0.2, 0x3c3630))
      for (let x = from; x < to; x += light ? 1 : 0.62) track.push(box(x, 0.012, z, 0.2, 0.03, 1.66, wood, [0, (noise(x * 9 + i) - 0.5) * 0.08, 0]))
      for (const end of [-1, 1]) {
        if (end > 0 && lane.to !== undefined) {
          // This one stops at the foot of the ridge, against a pile of sleepers.
          for (const s of [-0.6, 0.6]) track.push(beam([to, 0, z + s], [to + 0.1, 1, z + s], 0.16, amber))
          track.push(box(to + 0.02, 0.62, z, 0.2, 0.26, 1.7, 0xa03a22))
          continue
        }
        const x = end * (w + 8.4)
        for (const s of [-1.5, 1.5]) mouth.push(box(x, 1.4, z + s, 0.8, 3, 0.5, 0x4a5058))
        mouth.push(box(x, 3, z, 0.9, 0.6, 3.8, 0x4a5058), box(x + end * 0.5, 1.3, z, 0.2, 2.9, 2.7, 0x05070a), box(x - end * 0.42, 3, z, 0.08, 0.34, 3.2, amber))
        glow.push(box(x - end * 0.5, 2.55, z, 0.1, 0.12, 1.2, 0xffc070))
      }
    })
    mesh(track, paint)
    mesh(mouth, paint, mouths)
    this.add(mouths)
    // Where they're cutting it, all along the south side. Steps, saw marks and a line of lamps.
    const face: Shape[] = [], hung: Shape[] = [], cliff = new T.Group()
    for (let i = 0; i < (light ? 22 : 40); i++) {
      const k = i / (light ? 22 : 40), x = -w + 1 + k * 27, tall = 0.7 + 2.4 * noise(i + 11), back = h + 1.6 + 1.8 * noise(i + 31)
      const g = new T.BoxGeometry(1.1 + 0.6 * noise(i), tall, 1.7, 1, 2, 1)
      const p = g.attributes.position
      for (let j = 0; j < p.count; j++) p.setX(j, p.getX(j) + (noise(j * 3 + i * 17) - 0.5) * 0.2)
      const one = tint(g.translate(x, tall / 2 - 0.1, back), i % 3 ? frost : sheer, 0.6 + 0.4 * noise(i + 3))
      one.computeVertexNormals()
      face.push(one)
      if (i % 5 === 2) face.push(beam([x, 0, back - 1.1], [x, 1.9, back - 1.1], 0.06, iron)), hung.push(box(x, 1.95, back - 1.1, 0.3, 0.1, 0.16, 0xffc070))
    }
    mesh(face, paint, cliff)
    mesh(hung, this.lit, cliff)
    this.add(cliff)
    this.walls.push({ mesh: cliff, hidden: (p) => p.z > h - 3 })
    // What's left of a shift: sledges, drums, a saw nobody's sharpened.
    const left: Shape[] = []
    for (const [x, z, turn] of [[-w - 3, -6, 0.4], [-w - 2.6, 4, 1.1], [w + 2.4, 5.6, 2], [2, -h - 2.6, 0.2], [-9, -h - 3.2, 0.7]]) {
      const one = [box(0, 0.3, 0, 2, 0.1, 1.1, wood), box(0, 0.12, 0.45, 2.3, 0.16, 0.1, iron), box(0, 0.12, -0.45, 2.3, 0.16, 0.1, iron), tint(new T.BoxGeometry(1.1, 0.8, 0.8).translate(-0.2, 0.75, 0), frost, 0.85), drum(0.75, 0.6, 0.1, 0.24, 0.6, rust, 'y', 0.24, 10)]
      for (const g of one) left.push(g.rotateY(turn).translate(x, 0, z))
    }
    mesh(left, paint)

    // ---- The winding house's headframe. It's still turning. ----
    const tower: Shape[] = [], hx = 6, hz = 4.5, top = 10.5
    for (const [dx, dz] of [[-2, -1.6], [-2, 1.6], [2, -1.6], [2, 1.6]]) lattice(tower, [hx + dx, 0.8, hz + dz], [hx + dx * 0.35, top, hz + dz * 0.5], 0.5, iron, light ? 7 : 12)
    for (let k = 1; k < 4; k++) { const s = 1 - 0.65 * k / 4; tower.push(box(hx, 0.8 + k * 2.4, hz - 1.6 * (1 - k / 8), 4 * s, 0.14, 0.14, iron), box(hx, 0.8 + k * 2.4, hz + 1.6 * (1 - k / 8), 4 * s, 0.14, 0.14, iron)) }
    tower.push(beam([hx + 7, 0.8, hz], [hx + 0.6, top, hz], 0.3, iron), box(hx, top + 0.1, hz, 2, 0.2, 2.2, amber), beam([hx - 1.4, top + 0.9, hz], [hx - 1.4, 1, hz], 0.05, dark), beam([hx + 1.4, top + 0.9, hz], [hx + 5.4, 1.2, hz], 0.05, dark))
    mesh(tower, paint, this.over)
    const spokes: Shape[] = [tint(new T.TorusGeometry(1.4, 0.11, 6, light ? 18 : 30), amber), drum(0, 0, 0, 0.2, 0.5, dark, 'z')]
    for (let i = 0; i < 6; i++) spokes.push(beam([0, 0, 0], [Math.cos(i * Math.PI / 3) * 1.4, Math.sin(i * Math.PI / 3) * 1.4, 0], 0.07, amber))
    mesh(spokes, paint, this.wheel)
    this.wheel.position.set(hx, top + 1.5, hz)
    this.over.add(this.wheel)
    this.add(this.over)

    // ---- The dish, on the rim behind the second dial. ----
    const bowl: Shape[] = [], mast: Shape[] = [], dx = 10, dz = -h - 8, up = 8.6, r = 7.4
    bowl.push(tint(new T.SphereGeometry(r, light ? 24 : 36, light ? 7 : 10, 0, Math.PI * 2, 0, 0.95).rotateX(Math.PI).translate(0, r, 0), pale))
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bowl.push(beam([0, -0.25, 0], [Math.cos(a) * 5.9, 3, Math.sin(a) * 5.9], 0.16, iron)) }
    for (let i = 0; i < 3; i++) { const a = i * 2.094; bowl.push(beam([Math.cos(a) * 5, 2, Math.sin(a) * 5], [0, 7, 0], 0.13, iron)) }
    bowl.push(drum(0, 7, 0, 0.5, 0.9, amber), drum(0, -0.8, 0, 1, 1.6, iron))
    mesh(bowl, paint, this.dish)
    const heart = new T.Mesh(new T.SphereGeometry(0.62, 14, 10).translate(0, 6.3, 0), this.eye)
    this.dish.add(heart)
    this.dish.position.set(dx, up, dz)
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mast.push(beam([dx + a * 3, -0.5, dz + b * 3], [dx + a * 0.9, up - 1, dz + b * 0.9], 0.36, iron))
    for (let k = 0; k < 4; k++) mast.push(box(dx, 1 + k * 1.9, dz, 5.4 - k, 0.16, 5.4 - k, iron))
    // Up the front of it, so anybody can see how long they've got.
    for (let k = 0; k < 3; k++) {
      const mat = new T.MeshBasicMaterial({ color: 0x20120c, fog: false })
      this.marks.push(mat)
      mast.push(box(dx, 2 + k * 1.5, dz + 3.1 - k * 0.55, 1.7, 1, 0.24, dark))
      mesh([box(dx, 2 + k * 1.5, dz + 3.26 - k * 0.55, 1.3, 0.62, 0.1, 0xffffff)], mat)
    }
    const stand = mesh(mast, paint)
    this.add(this.dish)
    this.walls.push({ mesh: stand, hidden: (p) => p.z < -h + 2 }, { mesh: this.dish, hidden: (p) => p.z < -h + 2 })
    // The cable from the first dial to the second.
    const lead: Shape[] = []
    let last: T.Vector3Tuple = [5.4, 0.05, 1.8]
    for (const next of [[5.4, 0.05, -2.6], [7.5, 0.06, -3.4], [7.5, 0.05, -10.4], [9.4, 0.4, -h - 4]] as T.Vector3Tuple[]) lead.push(beam(last, next, 0.09, dark)), last = next
    mesh(lead, paint)

    // ---- What it sounds like, if you could see it. ----
    for (let i = 0; i < 3; i++) {
      const ring = new T.Mesh(new T.RingGeometry(0.93, 1, light ? 48 : 80).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xa8ecff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, fog: false }))
      ring.position.set(dx, 0.5 + i * 0.25, dz)
      ring.visible = false
      this.waves.push(ring)
      this.add(ring)
    }

    // ---- Overhead. It's a hundred times the size of anything else here, and it hasn't moved. ----
    const ship: Shape[] = [], slit: Shape[] = [], parked = new T.Group()
    for (let i = 0; i < 9; i++) {
      const k = i / 8 - 0.5, thick = 5.4 * (1 - 1.5 * k * k), wide = 15 * (1 - 1.9 * Math.abs(k) ** 1.6)
      ship.push(tint(new T.CylinderGeometry(wide * 0.5, wide * 0.2, 8, 6, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 6).scale(1, thick / wide, 1).rotateY(Math.PI / 2).translate(k * 62, noise(i) * 0.7, 0), 0x10131a, 0.8 + 0.5 * noise(i + 4)))
      if (i > 0 && i < 8) for (const s of [-1, 1]) ship.push(beam([k * 62 + 1, 0, s * wide * 0.12], [k * 62 - 5, -thick * 0.5 - 4 - 4 * noise(i + s), s * wide * 0.5], 0.7, 0x0c0e14))
    }
    for (let i = 0; i < 26; i++) slit.push(box(-26 + i * 2 + noise(i), -1.4 + noise(i + 9), 5.4 - 0.0065 * (i * 2 - 26) ** 2, 0.9 * noise(i + 5), 0.1, 0.14, 0x8a5cff))
    mesh(ship, paint, parked)
    mesh(slit, this.lit, parked)
    parked.position.set(0, 27, -52)
    parked.rotation.set(0.16, 0.24, -0.07)
    this.add(parked)
    // What they go round. It's there so there's something for the ship to be in front of.
    const world = new T.SphereGeometry(34, light ? 36 : 56, light ? 24 : 40).toNonIndexed(), wp = world.attributes.position, wc = new Float32Array(wp.count * 3), sun = new T.Vector3(-0.72, 0.42, 0.55).normalize(), v = new T.Vector3()
    for (let i = 0; i < wp.count; i++) {
      v.fromBufferAttribute(wp, i).normalize()
      const band = 0.5 + 0.5 * Math.sin(v.y * 19 + Math.sin(v.x * 3) * 0.8 + 1.7 * Math.sin(v.y * 7)), day = Math.max(0.02, v.dot(sun))
      c.setHex(0x3a5a78).lerp(deepIce, band).multiplyScalar(0.75 * day ** 0.8).toArray(wc, i * 3)
    }
    world.deleteAttribute('uv')
    world.deleteAttribute('normal')
    world.setAttribute('color', new T.BufferAttribute(wc, 3))
    const planet = new T.Mesh(world, new T.MeshBasicMaterial({ vertexColors: true, fog: false }))
    planet.position.set(4, 34, -92)
    this.add(planet)
    const stars: number[] = []
    for (let i = 0; i < 700; i++) {
      const a = noise(i) * Math.PI * 2, y = 0.06 + 0.9 * noise(i + 900) ** 1.3, far = 96, k = Math.sqrt(1 - y * y)
      stars.push(Math.cos(a) * k * far, y * far, Math.sin(a) * k * far)
    }
    this.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.1, 1.25, 1.5), size: 1.7, sizeAttenuation: false, fog: false })))
    mesh(glow, this.lit)

    // ---- The trains. ----
    this.trains = lanes.map((lane, i) => {
      const group = new T.Group(), body: Shape[] = [], ice: Shape[] = [], lamps: Shape[] = [], cargo = new T.Group()
      for (const car of lane.cars.matchAll(/o+|_+/g)) {
        const x = car.index!, long = car[0].length, mid = x + long / 2
        body.push(box(mid, boards - 0.05, 0, long - 0.12, 0.1, 1.72, car[0][0] === '_' ? wood : iron), box(mid, boards - 0.15, 0.8, long - 0.08, 0.14, 0.1, amber), box(mid, boards - 0.15, -0.8, long - 0.08, 0.14, 0.1, amber), box(x + long, boards - 0.14, 0, 0.26, 0.08, 0.2, dark))
        for (const a of [-0.32, 0.32]) for (const s of [-0.54, 0.54]) body.push(drum(mid + a * long, 0.15, s, 0.15, 0.09, dark, 'z', 0.15, light ? 8 : 14))
        if (car[0][0] === '_') {
          // Boards, and a rail at each end to hang on to.
          for (let k = 0; k < 6; k++) body.push(box(x + 0.2 + k * (long - 0.4) / 5, boards + 0.005, 0, 0.27, 0.02, 1.66, wood, [0, 0, 0]))
          for (const s of [-0.82, 0.82]) body.push(beam([x + 0.1, boards, s], [x + 0.1, boards + 0.5, s], 0.05, amber), beam([x + long - 0.1, boards, s], [x + long - 0.1, boards + 0.5, s], 0.05, amber))
        } else {
          ice.push(block(mid, long - 0.34, i * 50 + x, light))
          for (const a of [-0.24, 0.24]) ice.push(box(mid + a * long, boards + 0.72, 0, 0.09, 1.5, 1.76, 0x2c3036))
        }
      }
      for (const [x, s] of [[0.02, -1], [lane.cars.length - 0.02, 1]]) lamps.push(box(x + s * 0.03, boards + 0.12, 0.5, 0.08, 0.16, 0.24, s === lane.dir ? 0xffdca0 : 0xff5030), box(x + s * 0.03, boards + 0.12, -0.5, 0.08, 0.16, 0.24, s === lane.dir ? 0xffdca0 : 0xff5030))
      mesh(body, paint, group)
      mesh(ice, paint, cargo).castShadow = !light
      mesh(lamps, this.lit, group)
      group.add(cargo)
      group.position.z = rows[i]
      this.add(group)
      return { group, ice: cargo, from: lane.at, to: lane.at, since: -1e9, lane }
    })
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.paint(0, false)
  }
  tell(t: Tactical, now: number) {
    t.wagons!.lanes.forEach((lane, i) => {
      const r = this.trains[i]
      r.lane = lane
      if (r.to === lane.at) return
      r.from = this.started ? this.where(r, now) : lane.at
      r.to = lane.at
      r.since = this.started ? now : -1e9
    })
    const due = t.shout?.next ?? -1
    if (due >= 0 && this.due < 0) this.woke = this.started ? now : -1e9
    else if (due > this.due && this.due >= 0) this.shouted = this.started ? now + 500 : -1e9
    if (due < 0) this.woke = 1e18
    this.due = due
    this.left = due < 0 ? 0 : Math.max(0, due - t.round)
    this.started = true
  }
  relight(now: number) {
    if (this.shouted > 0) this.shouted = now + 500
    else if (this.due >= 0) this.woke = now
  }
  // Heavy things start slowly and stop with a bump.
  private where(r: Train, now: number) {
    const u = Math.max(0, Math.min(1, (now - r.since) / run))
    return r.from + (r.to - r.from) * u * u * (3 - 2 * u)
  }
  // Where somebody aboard is, while it's still getting there.
  carry(lane: number, now: number): [along: number, up: number] {
    const r = this.trains[lane]
    return [this.where(r, now) - r.to, boards]
  }
  paint(now: number, animate: boolean) {
    const w = fieldWidth / 2
    for (const r of this.trains) {
      const x = animate ? this.where(r, now) : r.to, moving = animate && Math.abs(x - r.to) > 0.01
      r.group.position.set(x - w, moving ? 0.012 * Math.sin(now * 0.05) : 0, r.group.position.z)
      r.ice.scale.y = this.high
    }
    this.wheel.rotation.z = animate ? now * 0.0006 : 0.3
    // Up at the ship until somebody touches it. Then down at whoever that was.
    const u = this.due < 0 ? 0 : animate ? Math.max(0, Math.min(1, (now - this.woke) / 2200)) : 1, k = u * u * (3 - 2 * u)
    const age = (now - this.shouted) / 1000, kick = animate && age > 0 && age < 1.4 ? Math.exp(-age * 4) * Math.sin(age * 38) * 0.05 : 0
    this.dish.rotation.set(-0.5 + 1.35 * k + kick, 0, 0.25 - 0.15 * k)
    const throb = animate ? 0.6 + 0.4 * Math.sin(now * (this.left ? 0.004 : 0.014)) : 1
    if (k > 0.05) this.eye.color.setRGB(0.6, 2, 2.6).multiplyScalar(k * throb * (this.left ? 1 : 1.7) + (age > 0 && age < 0.6 ? 3 * (1 - age / 0.6) : 0))
    else this.eye.color.setHex(0x1a2a30)
    // Lit from the bottom. All three, and it's coming.
    this.marks.forEach((mat, i) => mat.color.setHex(this.due >= 0 && i < 3 - this.left && k > i / 3 ? (this.left ? 0xffa030 : 0xff3a1c) : 0x20120c).multiplyScalar(this.due >= 0 && i < 3 - this.left ? 1.6 * (this.left ? 1 : throb) : 1))
    this.waves.forEach((ring, i) => {
      const v = (age - i * 0.16) / 1.5
      ring.visible = animate && v > 0 && v < 1
      if (!ring.visible) return
      ring.scale.setScalar(2 + 44 * v)
      ring.material.opacity = 0.34 * (1 - v)
    })
  }
  // With no lens it's being filmed, and everything's as tall as it really is.
  duck(lens?: T.Vector3) {
    this.high = lens ? low : 1
    this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.9 : 1.5)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
    for (const r of this.trains) r.ice.scale.y = this.high
  }
}
