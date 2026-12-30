import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { noise } from './particles.ts'
import { beam, box, drum, tint, type Shape } from './shapes.ts'
import { atHeart, shutCells, willSwap } from './silence.ts'
import type { Tactical } from './tactics.ts'

// Inside the Harvester. Black glass in rusty ribs, going on for longer than the ship does, and a face in every
// pillar that's got room for one. Kestrel 9 has come in through the wall at the near end, and hasn't stopped steaming.
export const harvester: Country = {
  name: 'harvester', ground: 0x3a3248, rock: 0x3a3248, soil: 0x14101c, stone: 0x2c2638, stain: [1, 0.92, 1.1], relief: 'dunes', wind: 0, clad: 0x3a3248, trim: 0x9a5426, marks: [], masts: [],
  lamp: 0xc05cff, sky: [0x120a1c, 0x050308, 0x8a4cc8], low: { sun: 0xffb884, power: 2, from: [-6, 9, 5], fill: 0x7a5cb8, haze: 0x0e0816, disc: [0.5, 0.25, 0.7] },
}
const night = 0x14101e, slate = 0x241c34, rust = 0x5e3a28, ember = 0x865030, violet = 0xb060ff, red = 0x9c2018, yellow = 0xd8a428
// Half of what there is to hide behind has got somebody in it.
export const inGlass = (t: Tactical, p: number) => atHeart(t) && noise(p * 5 + 2) < 0.52 && t.cover.includes(p) && !t.walls.includes(p) && !t.field!.doors.includes(p) && !t.field!.tanks.includes(p) && !t.calls?.some((c) => c.at === p)
const glow = { transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor } as const
const slabs = 950

// Somebody pressing against it from the inside, with their mouth open. About a hundred triangles each.
function face(light: boolean) {
  const across = light ? 6 : 10, down = light ? 8 : 14, g = new T.PlaneGeometry(1, 1.5, across, down), at = g.attributes.position
  const dent = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2)
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), r = Math.min(1, Math.hypot(x / 0.5, y / 0.75))
    at.setZ(i, 0.34 * Math.sqrt(1 - r * r) + 0.16 * dent(x, y, 0, 0.02, 0.09, 0.2) - 0.17 * (dent(x, y, -0.19, 0.16, 0.12, 0.09) + dent(x, y, 0.19, 0.16, 0.12, 0.09)) - 0.22 * dent(x, y, 0, -0.38, 0.13, 0.13))
    if (r >= 1) at.setXYZ(i, x * 0.5 / Math.max(0.5, Math.abs(x)) * 0.86, y * 0.92, 0)
  }
  g.computeVertexNormals()
  const flat = g.toNonIndexed(), spot = flat.attributes.position, shades: number[] = [], c = new T.Color(), lip = new T.Color(slate), lit = new T.Color(0x8a5cd0)
  // The same as the glass round the edge, brighter where they're pushing hardest, and nothing at all behind the eyes.
  for (let i = 0; i < spot.count; i++) {
    const x = spot.getX(i), y = spot.getY(i), k = Math.max(0, 1 - Math.hypot(x / 0.5, y / 0.75)), hole = Math.max(dent(x, y, -0.19, 0.16, 0.11, 0.08), dent(x, y, 0.19, 0.16, 0.11, 0.08), dent(x, y, 0, -0.38, 0.12, 0.12))
    c.copy(lip).lerp(lit, Math.min(1, k * 1.7)).multiplyScalar(1 - 0.92 * hole).toArray(shades, i * 3)
  }
  flat.deleteAttribute('uv')
  return flat.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
}
// A bay of wall: a sheet of glass in three pieces, and the rib it hangs off.
function bay(t: Tactical, p: number, solid: Set<number>, glass: Shape[], ribs: Shape[], hot: Shape[]) {
  const col = p % fieldWidth, row = Math.floor(p / fieldWidth), x = col + 0.5 - fieldWidth / 2, z = row + 0.5 - fieldHeight / 2, up = (col ? solid.has(p - 1) : false) || solid.has(p + 1)
  const a: Shape[] = [box(0, 0.5, 0, 1, 1, 0.5, night)], b: Shape[] = [box(0, 1.01, 0, 1, 0.07, 0.62, ember), box(0, 0.06, 0, 1, 0.14, 0.72, rust)], c: Shape[] = []
  for (const s of [-1, 1]) {
    a.push(tint(new T.ConeGeometry(0.46, 0.86, 3).scale(1, 1, 0.34).rotateY(s > 0 ? 0 : Math.PI).translate(0, 0.54, s * 0.27), p % 3 ? slate : 0x322646))
    b.push(beam([-0.5, 0.1, s * 0.33], [-0.5, 1, s * 0.27], 0.11, rust), beam([-0.46, 0.12, s * 0.3], [0, 0.98, s * 0.36], 0.05, ember), beam([0.46, 0.12, s * 0.3], [0, 0.98, s * 0.36], 0.05, ember))
    if (noise(p * 7 + s) > 0.55) c.push(box(0, 0.15, s * 0.375, 0.6, 0.035, 0.02, 0xffa040))
  }
  for (const [from, to] of [[a, glass], [b, ribs], [c, hot]]) for (const g of from) to.push(g.rotateY(up ? 0 : Math.PI / 2).translate(x, 0, z))
}
type Slab = { group: T.Group; key: string; up: boolean; since: number; edge: T.MeshBasicMaterial; door: number }
type Voice = { at: T.Vector3; done: boolean; since: number; light: T.MeshBasicMaterial; ring: T.Mesh }

export class Harvester extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private vein = new T.MeshBasicMaterial({ color: violet, fog: false })
  private glass = new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x2c1e48, side: T.DoubleSide, flatShading: true })
  private skin = new T.MeshPhongMaterial({ vertexColors: true, shininess: 28, specular: 0x4c3474, side: T.DoubleSide })
  private over = new T.Group()
  private inner = new T.Group()
  private forest: { group: T.Group; hidden: (at: T.Vector3) => boolean }[] = []
  private core = new T.Group()
  private shaft: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private slabs: Slab[] = []
  private voices: Voice[] = []
  private streams: T.CatmullRomCurve3[] = []
  private beads: T.InstancedMesh
  private pull: T.InstancedMesh
  private calling?: [T.Vector3, T.Vector3]
  private peg = new T.Object3D()
  private key = ''
  private started = false
  private flat = false
  private last: boolean
  private light: boolean
  private mask: T.BufferGeometry
  private people = new T.Group()
  private seen: T.Material
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    this.light = light
    this.seen = paint
    this.last = !!t.holding
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2, mask = this.mask = face(light)
    if (this.last) this.vein.color.setHex(0xff3c50)

    // ---- The floor goes on. Plates of it, and something running about underneath. ----
    const deck: Shape[] = [], seams: Shape[] = []
    for (let i = -11; i <= 11; i++) for (let k = -9; k <= 9; k++) {
      const x = i * 4 + (k % 2 ? 2 : 0), z = k * 3.5, n = noise(i * 31 + k * 7 + 400)
      deck.push(tint(new T.CylinderGeometry(2.28, 2.3, 0.3, 6).translate(x, -0.22 - 0.07 * n, z), 0x2a2140, 0.7 + 0.8 * n))
      if ((Math.abs(x) > w + 1 || Math.abs(z) > h + 1) && n > 0.45) {
        const a = Math.floor(n * 60) * Math.PI / 3
        seams.push(beam([x + 2.3 * Math.sin(a), -0.05, z + 2.3 * Math.cos(a)], [x + 2.3 * Math.sin(a + Math.PI / 3), -0.05, z + 2.3 * Math.cos(a + Math.PI / 3)], 0.07, 0xffffff))
      }
    }
    mesh(deck, this.glass)
    mesh(seams, this.vein)
    // Where the room stops and the rest of it starts.
    const lip: Shape[] = [], strip: Shape[] = []
    for (const s of [-1, 1]) {
      lip.push(box(0, -0.03, s * (h + 0.22), fieldWidth + 0.9, 0.16, 0.44, rust))
      for (let i = 0; i < 16; i++) strip.push(box(-w + 1 + i * 2, 0.06, s * (h + 0.24), 1.2, 0.03, 0.09, i % 5 === 3 ? 0x502810 : 0xffa040))
      if (s > 0) lip.push(box(w + 0.22, -0.03, 0, 0.44, 0.16, fieldHeight, rust))
      else for (const z of [-1, 1]) lip.push(box(-w - 0.22, -0.03, z * 7.2, 0.44, 0.16, 7.6, rust))
    }
    mesh(lip, paint)
    mesh(strip, this.lit)

    // ---- Pillars, and who's in them. ----
    const spots: [x: number, z: number, side: number][] = []
    for (let i = -10; i <= 10; i++) for (let k = -8; k <= 8; k++) {
      const x = i * 4.4 + (k % 2 ? 2.2 : 0) + (noise(i * 5 + k * 11 + 90) - 0.5), z = k * 3.9 + (noise(i * 3 + k * 17 + 30) - 0.5)
      if (Math.abs(x) < w + 2.4 && Math.abs(z) < h + 2.4 || x < 0 && Math.abs(z) < 7.5 || x > w && Math.abs(z) < 6.4) continue
      if (light && Math.abs(x) + Math.abs(z) * 1.3 > 52) continue
      spots.push([x, z, z < -h - 1 ? 0 : z > h + 1 ? 1 : x > 0 ? 2 : 3])
    }
    const hex = new T.CylinderGeometry(0.92, 1, 1, 6).toNonIndexed(), hidden = [(at: T.Vector3) => at.z < -2, (at: T.Vector3) => at.z > -8, (at: T.Vector3) => at.x > 6, (at: T.Vector3) => at.x < -6]
    hex.deleteAttribute('uv')
    tint(hex, 0x382a54)
    // Black by the time it gets to the roof.
    for (let i = 0, c = hex.attributes.color, p = hex.attributes.position; i < c.count; i++) if (p.getY(i) > 0) c.setXYZ(i, 0.012, 0.008, 0.022)
    for (let s = 0; s < 4; s++) {
      const mine = spots.filter((p) => p[2] === s), g = new T.Group(), posts = new T.InstancedMesh(hex, this.glass, mine.length), faces: T.Matrix4[] = [], bands: Shape[] = []
      mine.forEach(([x, z], i) => {
        const seed = i * 13 + s * 97, tall = 9 + 9 * noise(seed), r = 0.75 + 0.5 * noise(seed + 1), near = Math.max(Math.abs(x) - w, Math.abs(z) - h) < 9
        this.peg.position.set(x, tall / 2 - 0.2, z)
        this.peg.rotation.set(0, Math.PI / 6, 0)
        this.peg.scale.set(r, tall, r)
        this.peg.updateMatrix()
        posts.setMatrixAt(i, this.peg.matrix)
        const turn = Math.round(Math.atan2(-x * 0.6, -z) / (Math.PI / 3)) * Math.PI / 3
        // Only the nearest ones have got anybody you could name.
        if (near) for (let k = 0; k < (light ? 4 : 6); k++) {
          const a = turn + (k % 3 === 2 ? 1 : k % 3 === 1 ? -1 : 0) * Math.PI / 3 * Number(k > 0), y = 1.5 + k * (light ? 2.3 : 1.7) + noise(seed + k) * 0.8
          if (y > tall - 1) break
          this.peg.position.set(x + Math.sin(a) * r * 0.8, y, z + Math.cos(a) * r * 0.8)
          this.peg.rotation.set(0.08, a, (noise(seed + k * 3) - 0.5) * 0.5)
          this.peg.scale.setScalar(r * (1 + 0.25 * noise(seed + k * 5)))
          this.peg.updateMatrix()
          faces.push(this.peg.matrix.clone())
        }
        if (near || !light) for (const y of [0.1, tall * 0.52]) bands.push(drum(x, y, z, r * 1.08, 0.2, rust, 'y', r * 1.08, 6).rotateY(0))
      })
      g.add(posts)
      const crowd = new T.InstancedMesh(mask, this.skin, faces.length)
      faces.forEach((m, i) => crowd.setMatrixAt(i, m))
      g.add(crowd)
      mesh(bands, paint, g)
      g.userData.tall = true
      this.forest.push({ group: g, hidden: hidden[s] })
      this.add(g)
    }

    // ---- Ribs overhead, one after another until you can't see them. ----
    const bones: Shape[] = [], panes: Shape[] = [], lamps: Shape[] = []
    for (let i = -8; i <= 9; i++) {
      const x = i * 5 - 2, point = (k: number): T.Vector3Tuple => {
        const u = Math.abs(k), s = Math.sign(k)
        return [x, 14.5 - 14.5 * u ** 1.9 + 0.2, s * (h + 4.6) * Math.sin(u * Math.PI / 2) ** 0.9]
      }
      const n = 5
      for (let k = -n; k < n; k++) {
        const a = point(k / n), b = point((k + 1) / n), far = Math.abs(i) > 5
        bones.push(beam(a, b, far ? 0.5 : 0.66, i % 2 ? rust : 0x6a3820))
        if (!far) bones.push(beam([a[0], a[1] - 0.45, a[2] * 0.96], [b[0], b[1] - 0.45, b[2] * 0.96], 0.16, ember))
        if (i === 9 || light && far) continue
        // Black triangles between them, not all at the same slant.
        const next = (p: T.Vector3Tuple): T.Vector3Tuple => [p[0] + 5, p[1], p[2]], tri = (p: T.Vector3Tuple, q: T.Vector3Tuple, r: T.Vector3Tuple, seed: number) => {
          const mid = p.map((v, j) => (v + q[j] + r[j]) / 3), g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([p, q, r].flatMap((v) => v.map((e, j) => mid[j] + (e - mid[j]) * 0.93 + (j === 1 ? 0.35 : 0))), 3))
          g.computeVertexNormals()
          panes.push(tint(g, slate, 0.7 + 0.9 * noise(seed)))
        }
        if (noise(i * 11 + k * 3 + 70) > 0.12) tri(a, b, next(a), i * 9 + k)
        if (noise(i * 7 + k * 5 + 20) > 0.12) tri(b, next(b), next(a), i * 9 + k + 50)
        if (Math.abs(k + 0.5) === 1.5) lamps.push(box(x + 0.1, a[1] - 0.8, (a[2] + b[2]) / 2 * 0.95, 0.2, 0.1, 0.9, 0xffa850))
      }
    }
    mesh(bones, paint, this.over)
    mesh(panes, this.glass, this.over)
    mesh(lamps, this.lit, this.over)
    this.add(this.over)

    // ---- What they came in through. ----
    const torn: Shape[] = [], cuts: Shape[] = []
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2, r = 4.4 + 1.6 * noise(i + 4), y = 3 + Math.sin(a) * r, z = Math.cos(a) * r * 1.2
      if (y < -0.4) continue
      torn.push(tint(new T.ConeGeometry(0.9 + noise(i) * 0.7, 3 + 2 * noise(i + 8), 3).scale(1, 1, 0.16).rotateY(noise(i + 3)).rotateX(-a + Math.PI / 2 + (noise(i + 5) - 0.5) * 0.5).rotateZ(-0.35).translate(-w - 4.6, y + 0.4, z), slate, 0.8 + noise(i)))
      if (i % 2) cuts.push(beam([-w - 4.3, 3 + Math.sin(a + 0.1) * (r - 0.6), Math.cos(a + 0.1) * (r - 0.6) * 1.2], [-w - 4.7, 3 + Math.sin(a + 0.16) * (r + 1.6), Math.cos(a + 0.16) * (r + 1.6) * 1.2], 0.05, i % 3 ? 0xff4a24 : 0xffa050))
    }
    for (let i = 0; i < (light ? 14 : 34); i++) {
      const x = -w - 0.8 - 5 * noise(i + 50), z = (noise(i + 60) - 0.5) * 13, s = 0.25 + 0.8 * noise(i + 70) ** 2
      if (Math.abs(z) < 2.4) continue
      torn.push(tint(new T.TetrahedronGeometry(s, 0).scale(1.3, 0.5, 1).rotateY(i).translate(x, s * 0.16, z), i % 4 ? slate : 0x6e6458))
    }
    const hole = new T.Group()
    mesh(torn, this.glass, hole)
    mesh(cuts, this.lit, hole)
    this.forest.push({ group: hole, hidden: (at) => at.x < -8 })
    this.add(hole)

    // ---- The middle. Everybody who ever called, stacked. ----
    const trunk: Shape[] = [], rings: Shape[] = [], lines: Shape[] = [], cx = w + 5.2
    trunk.push(drum(cx, 13, 0, 2.4, 27, slate, 'y', 1.9, 6), drum(cx, 0.4, 0, 4.2, 0.9, night, 'y', 3.4, 6))
    for (let i = 0; i < 7; i++) rings.push(tint(new T.TorusGeometry(2.55 - i * 0.05, 0.16, 5, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 6 * 0).translate(cx, 1 + i * 3.4, 0), i % 2 ? rust : ember))
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6 * 0
      lines.push(beam([cx + 2.45 * Math.sin(a), 0.8, 2.45 * Math.cos(a)], [cx + 1.98 * Math.sin(a), 26, 1.98 * Math.cos(a)], 0.1, 0xffffff))
      const b = a + Math.PI / 6
      rings.push(beam([cx + 3.6 * Math.sin(b), 0, 3.6 * Math.cos(b)], [cx + 2.2 * Math.sin(b), 3.6, 2.2 * Math.cos(b)], 0.34, rust))
    }
    mesh(trunk, this.glass, this.core)
    mesh(rings, paint, this.core)
    mesh(lines, this.vein, this.core)
    const crowd: T.Matrix4[] = []
    for (let k = 0; k < 7; k++) for (let i = 0; i < 6; i++) {
      const a = (i + 0.5) * Math.PI / 3, y = 2.5 + k * 3.4
      for (const s of light ? [0] : [-0.5, 0.5]) {
        this.peg.position.set(cx + 1.98 * Math.sin(a) + s * Math.cos(a), y + s * 0.9, 1.98 * Math.cos(a) - s * Math.sin(a))
        this.peg.rotation.set(0, a, (noise(k * 6 + i) - 0.5) * 0.5)
        this.peg.scale.setScalar(light ? 1.4 : 1)
        this.peg.updateMatrix()
        crowd.push(this.peg.matrix.clone())
      }
    }
    const them = new T.InstancedMesh(mask, this.skin, crowd.length)
    crowd.forEach((m, i) => them.setMatrixAt(i, m))
    this.shaft = new T.Mesh(new T.CylinderGeometry(2.9, 3.6, 27, 18, 1, true).translate(cx, 13, 0), new T.MeshBasicMaterial({ ...glow, color: 0x180830, side: T.DoubleSide }))
    this.core.add(them, this.shaft)
    this.add(this.core)
    // Threads of it, running in from all round.
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1, z = s * (h + 3 + 2 * noise(i)), x = -14 + 6 * noise(i + 9) + (i >> 1) * 6
      this.streams.push(new T.CatmullRomCurve3([new T.Vector3(x, 3 + 4 * noise(i + 3), z * 1.2), new T.Vector3(x + 4, 6 + 3 * noise(i + 5), z), new T.Vector3((x + cx) / 2 + 3, 8 + 2 * noise(i), z * 0.8), new T.Vector3(cx - 1, 9 + 5 * noise(i + 7), s * 2)]))
    }
    const thread = this.streams.map((c) => tint(new T.TubeGeometry(c, light ? 14 : 28, 0.035, 4), 0xffffff))
    this.over.add(mesh(thread, this.vein, this.over))
    this.beads = new T.InstancedMesh(new T.OctahedronGeometry(0.13, 0), new T.MeshBasicMaterial({ color: new T.Color(0xc080ff).multiplyScalar(2), fog: false }), this.streams.length * 9)
    this.over.add(this.beads)
    this.pull = new T.InstancedMesh(new T.OctahedronGeometry(0.12, 0), new T.MeshBasicMaterial({ color: new T.Color(0xb060ff).multiplyScalar(2), fog: false }), 26)

    // ---- Doors. They come up out of the floor. ----
    t.doorways!.forEach((d, door) => {
      for (const cells of [d.open, d.shut]) {
        const g = new T.Group(), body: Shape[] = [], edge = new T.MeshBasicMaterial({ color: 0xffa040, fog: false }), x = cells.reduce((s, p) => s + p % fieldWidth, 0) / cells.length + 0.5 - w, z = cells.reduce((s, p) => s + Math.floor(p / fieldWidth), 0) / cells.length + 0.5 - h, side = cells[0] % fieldWidth === cells[1] % fieldWidth
        const turn = (a: Shape[]) => a.map((s) => s.rotateY(side ? Math.PI / 2 : 0))
        body.push(box(0, 0.5, 0, 1.96, 1, 0.3, night))
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) body.push(tint(new T.ConeGeometry(0.4, 0.9, 3).scale(1, i % 2 ? -1 : 1, 0.25).rotateY(s > 0 ? 0 : Math.PI).translate((i - 1) * 0.6, 0.5, s * 0.16), i % 2 ? 0x3a2c54 : slate))
        mesh(turn(body), this.glass, g)
        mesh(turn([box(0, 1.02, 0, 1.96, 0.06, 0.34, 0xffffff)]), edge, g)
        const sill = mesh(turn([-1, 1].map((s) => box(0, 0.035, s * 0.42, 1.8, 0.02, 0.05, 0xffffff))), edge)
        sill.position.set(x, 0, z)
        mesh(turn([box(0, 0.012, 0, 1.96, 0.02, 0.8, 0x1c1628)]), paint).position.set(x, 0, z)
        g.position.set(x, 0, z)
        this.add(g)
        this.slabs.push({ group: g, key: cells.join(), up: false, since: -1e9, edge, door })
      }
    })

    // ---- And the ones who are calling. ----
    for (const c of t.calls ?? []) {
      const x = c.at % fieldWidth + 0.5 - w, z = Math.floor(c.at / fieldWidth) + 0.5 - h, y = heightAt(t.field, c.at), g = new T.Group(), post: Shape[] = [], shine: Shape[] = [], light2 = new T.MeshBasicMaterial({ color: violet, fog: false })
      post.push(drum(0, 1.05, 0, 0.44, 2.1, slate, 'y', 0.34, 6), tint(new T.ConeGeometry(0.34, 0.7, 6).translate(0, 2.45, 0), 0x382a56))
      for (let i = 0; i < 6; i++) shine.push(beam([0.45 * Math.sin(i * 1.0472), 0.05, 0.45 * Math.cos(i * 1.0472)], [0.35 * Math.sin(i * 1.0472), 2.1, 0.35 * Math.cos(i * 1.0472)], 0.035, 0xffffff))
      mesh(post, this.glass, g)
      mesh([drum(0, 0.08, 0, 0.56, 0.16, rust, 'y', 0.5, 6)], paint, g)
      mesh(shine, light2, g)
      for (let i = 0; i < 3; i++) {
        const m = new T.Mesh(mask, this.skin), a = i * 2.094 + 0.5236
        m.position.set(0.31 * Math.sin(a), 1.35, 0.31 * Math.cos(a))
        m.rotation.y = a
        m.scale.setScalar(0.56)
        const eyes = mesh([box(-0.19, 0.16, 0.22, 0.13, 0.06, 0.02, 0xffffff), box(0.19, 0.16, 0.22, 0.13, 0.06, 0.02, 0xffffff), box(0, -0.38, 0.14, 0.16, 0.2, 0.02, 0xffffff)], light2, m)
        eyes.position.z = 0.02
        g.add(m)
      }
      const ring = new T.Mesh(new T.RingGeometry(0.92, 1, 6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...glow, color: 0x6a2ca8 }))
      ring.position.y = 0.05
      g.add(ring)
      g.position.set(x, y, z)
      this.add(g)
      this.voices.push({ at: new T.Vector3(x, y + 1.3, z), done: c.done, since: -1e9, light: light2, ring })
    }

    // ---- And in the last room, the thing Munoz brought. ----
    if (this.last) {
      const run = new T.CatmullRomCurve3([[cx - 2.6, 1.4, 1.6], [w + 1.6, 0.3, 4], [w + 1.7, 0.22, h - 1], [w - 1, 0.22, h + 1.5], [6, 0.22, h + 1.2], [-6, 0.22, h + 1.7], [-w + 1, 0.22, h + 1.3], [-w - 1.8, 0.22, h - 3], [-w - 1.7, 0.3, 3.4], [-w - 3.4, 1.6, 2.2]].map((p) => new T.Vector3(...p as T.Vector3Tuple)))
      const lead = [tint(new T.TubeGeometry(run, light ? 70 : 130, 0.21, light ? 7 : 10), red)], up = new T.Vector3(0, 1, 0)
      for (let i = 1; i < 46; i++) {
        const g = new T.CylinderGeometry(0.235, 0.235, 0.16, light ? 7 : 10, 1, true).applyQuaternion(new T.Quaternion().setFromUnitVectors(up, run.getTangentAt(i / 46))), p = run.getPointAt(i / 46)
        lead.push(tint(g.translate(p.x, p.y, p.z), yellow))
      }
      lead.push(box(cx - 2.7, 1.4, 1.6, 0.9, 1, 0.9, 0x5a4a3c), box(cx - 3.16, 1.6, 1.6, 0.06, 0.4, 0.6, yellow))
      mesh(lead, paint)
      mesh([box(cx - 3.2, 1.2, 1.4, 0.05, 0.1, 0.1, 0xff5030), box(cx - 3.2, 1.2, 1.75, 0.05, 0.1, 0.1, 0x60ff90)], this.lit)
    }
    this.add(this.inner, this.pull, this.people)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
  }
  moor(her: T.Group) {
    this.add(her)
    this.forest.unshift({ group: her, hidden: (at) => at.x < -14 })
  }
  tell(t: Tactical, now: number) {
    t.doorways!.forEach((d, i) => {
      const move = willSwap(t, d), shut = d.shut.join()
      for (const s of this.slabs) {
        if (s.door !== i) continue
        s.edge.color.setHex(move ? 0xff3a30 : 0xffa040).multiplyScalar(move ? 1.5 : 1.1)
        if (s.up === (s.key === shut)) continue
        s.up = !s.up
        s.since = this.started ? now : -1e9
      }
    })
    t.calls?.forEach((c, i) => {
      const v = this.voices[i]
      if (v.done !== c.done) v.done = c.done, v.since = this.started ? now : -1e9
    })
    const c = t.calling, u = c && t.units[c.unit], v = c && this.voices[c.call]
    this.calling = u?.hp && v ? [v.at, new T.Vector3(u.pos % fieldWidth + 0.5 - fieldWidth / 2, heightAt(t.field, u.pos) + 1.2, Math.floor(u.pos / fieldWidth) + 0.5 - fieldHeight / 2)] : undefined
    this.started = true
    const off = shutCells(t), cells = t.walls.filter((p) => !off.has(p) && !t.field!.doors.includes(p)), here = t.cover.filter((p) => inGlass(t, p)), key = cells.join() + '|' + here.join()
    if (key === this.key) return
    this.key = key
    for (const m of [...this.inner.children, ...this.people.children] as T.Mesh[]) if (m.geometry !== this.mask) m.geometry.dispose()
    this.inner.clear()
    this.people.clear()
    this.fill(t, here)
    const glass: Shape[] = [], ribs: Shape[] = [], hot: Shape[] = [], solid = new Set(t.walls)
    for (const p of cells) bay(t, p, solid, glass, ribs, hot)
    for (const [list, material] of [[glass, this.glass], [ribs, this.seen], [hot, this.lit]] as const) {
      if (!list.length) continue
      const m = new T.Mesh(mergeGeometries(list)!, material)
      for (const g of list) g.dispose()
      m.castShadow = !this.light && material === this.glass
      m.frustumCulled = false
      this.inner.add(m)
    }
  }
  // Broken off short, or not finished growing.
  private fill(t: Tactical, here: number[]) {
    if (!here.length) return
    const posts: Shape[] = [], feet: Shape[] = [], faces = new T.InstancedMesh(this.mask, this.skin, here.length * 3)
    here.forEach((p, i) => {
      const x = p % fieldWidth + 0.5 - fieldWidth / 2, y = heightAt(t.field, p), z = Math.floor(p / fieldWidth) + 0.5 - fieldHeight / 2, n = noise(p * 3), tall = 0.86 + 0.24 * n
      const post = new T.CylinderGeometry(0.3 + 0.05 * n, 0.4, tall, 6), at = post.attributes.position
      for (let k = 0; k < at.count; k++) if (at.getY(k) > 0) at.setY(k, at.getY(k) + at.getX(k) * (n - 0.5) * 1.1 + at.getZ(k) * 0.4)
      posts.push(tint(post.rotateY(n * 6).translate(x, y + tall / 2, z), 0x32264c))
      feet.push(drum(x, y + 0.04, z, 0.5, 0.1, rust, 'y', 0.45, 6))
      for (let k = 0; k < 4; k++) posts.push(tint(new T.TetrahedronGeometry(0.09 + 0.08 * noise(p + k), 0).translate(x + 0.44 * Math.sin(k * 1.7 + p), y + 0.08, z + 0.44 * Math.cos(k * 1.7 + p)), 0x4a3870))
      for (let k = 0; k < 3; k++) {
        const a = n * 6 + k * Math.PI * 2 / 3 + Math.PI / 6
        this.peg.position.set(x + 0.28 * Math.sin(a), y + 0.5 + 0.12 * noise(p + k * 7), z + 0.28 * Math.cos(a))
        this.peg.rotation.set(-0.08, a, (noise(p * 2 + k) - 0.5) * 0.4)
        this.peg.scale.setScalar(0.42)
        this.peg.updateMatrix()
        faces.setMatrixAt(i * 3 + k, this.peg.matrix)
      }
    })
    for (const [list, material] of [[posts, this.glass], [feet, this.seen]] as const) {
      const m = new T.Mesh(mergeGeometries(list)!, material)
      for (const g of list) g.dispose()
      m.castShadow = !this.light && material === this.glass
      m.frustumCulled = false
      this.people.add(m)
    }
    faces.frustumCulled = false
    this.people.add(faces)
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0, high = this.flat ? 1.1 : 2.5
    for (const d of this.slabs) {
      const u = animate ? Math.max(0, Math.min(1, (now - d.since) / slabs)) : 1, k = u * u * (3 - 2 * u), up = d.up ? k : 1 - k
      d.group.scale.y = high
      d.group.position.y = (up - 1) * (high + 0.12)
      d.group.visible = up > 0.01
    }
    // They breathe, a bit, and not together.
    const breath = animate ? 0.8 + 0.2 * Math.sin(s * 1.3) : 0.9
    this.vein.color.setHex(this.last ? 0xff3c50 : violet).multiplyScalar(0.75 * breath)
    this.skin.color.setHex(this.last ? 0xff8a9a : 0xffffff).multiplyScalar(0.55 + 0.75 * breath)
    this.shaft.material.color.setHex(this.last ? 0x2c0610 : 0x180830).multiplyScalar(breath)
    for (const [i, v] of this.voices.entries()) {
      const gone = v.done ? animate ? Math.min(1, (now - v.since) / 1600) : 1 : 0, loud = this.calling?.[0] === v.at ? 1.5 + 0.5 * Math.sin(s * 5) : 0.9 + 0.2 * Math.sin(s * 2 + i)
      v.light.color.setHex(violet).multiplyScalar(Math.max(0.04, loud * (1 - gone)))
      const w = animate ? (s * (this.calling?.[0] === v.at ? 0.8 : 0.35) + i * 0.3) % 1 : 0.4
      v.ring.visible = gone < 1
      v.ring.scale.setScalar(0.6 + 1.5 * w)
      ;(v.ring.material as T.MeshBasicMaterial).color.setHex(0x6a2ca8).multiplyScalar((1 - w) * (1 - gone))
    }
    if (this.over.visible) {
      let n = 0
      for (const c of this.streams) for (let i = 0; i < 9; i++, n++) {
        this.peg.position.copy(c.getPointAt((i / 9 + s * 0.05) % 1))
        this.peg.rotation.set(s, i, 0)
        this.peg.scale.setScalar(1)
        this.peg.updateMatrix()
        this.beads.setMatrixAt(n, this.peg.matrix)
      }
      this.beads.instanceMatrix.needsUpdate = true
    }
    this.pull.visible = !!this.calling
    if (this.calling) {
      const [a, b] = this.calling
      for (let i = 0; i < this.pull.count; i++) {
        const u = (i / this.pull.count + s * 0.16) % 1
        this.peg.position.lerpVectors(a, b, u)
        this.peg.position.y += 0.9 * Math.sin(u * Math.PI) + 0.1 * Math.sin(u * 9 + s * 3)
        this.peg.position.z += 0.12 * Math.sin(u * 14 + s * 2)
        this.peg.rotation.set(s * 2, i, 0)
        this.peg.scale.setScalar(1.3 - 0.7 * u)
        this.peg.updateMatrix()
        this.pull.setMatrixAt(i, this.peg.matrix)
      }
      this.pull.instanceMatrix.needsUpdate = true
    }
  }
  cut(_off: boolean, _now: number) {}
  relight(now: number) {
    for (const s of this.slabs) if (s.since > 0) s.since = now + 700
  }
  // From above you only want what's on the floor, and nothing in front of it.
  duck(lens?: T.Vector3, open?: Set<number>) {
    this.flat = !!lens || !!open?.size
    this.over.visible = !lens
    this.inner.scale.y = this.flat ? 1.1 : 2.5
    for (const { group, hidden } of this.forest) {
      group.visible = !lens || !hidden(lens)
      if (group.userData.tall) group.position.y = lens ? -5.5 : 0
    }
    this.core.visible = !lens || lens.x < fieldWidth / 2
  }
}
