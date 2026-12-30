import { siteUniforms } from './deckLight.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { nextOut } from './lights.ts'
import { setPieces } from './operations.ts'
import { noise } from './particles.ts'
import { beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import type { Tactical } from './tactics.ts'

// Listening Post 40, at night, in the snow. One lit yard between a bunkhouse and the listening room, a ridge
// across the middle of it, and a gully down the side that never had a light.
export const atRidge = (t: Pick<Tactical, 'plan'>) => t.plan === 'post'

const snow = 0x94a4b6, rock = 0x343b44, iron = 0x4c565c, dark = 0x1c2126, orange = 0xa85a24, pale = 0x8d979a
// Lamp posts: column, row, and how high the ground is. Each goes out with the stretch it stands in.
const posts: [number, number, number][] = [[9, 1, 0], [20, 1, 0], [10, 5, 0], [18, 5, 0], [10, 11, 0.96], [17, 9, 0.96], [23, 10, 0.96], [10, 15, 0], [23, 15, 0], [4, 17, 0]]
const spot = (x: number, y: number): [number, number] => [x + 0.5 - fieldWidth / 2, y + 0.5 - fieldHeight / 2]
const stretch = (y: number) => setPieces.post.wiring.parts.findIndex(({ from, to }) => y >= from && y <= to)
export const lit = 0xffb060
export const postLamps = (t: Tactical) => posts.map(([x, y]) => {
  const [px, pz] = spot(x, y), p = y * fieldWidth + x
  return { x: px, z: pz, on: t.lights?.dark.has(p) ? 0 : nextOut(t)?.cells.includes(p) ? 0.5 : 1 }
})

export class Ridge extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private bulbs: { mat: T.MeshBasicMaterial; part: number }[] = []
  private red = new T.MeshBasicMaterial({ color: 0xff3a20, fog: false })
  private dish = new T.Group()
  private near: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private gone = 0
  private next = -1
  private went = -1e9
  private started = false
  constructor(light: boolean, paint: T.Material) {
    super()
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2

    // ---- Snow, heaped up all round, with the rock showing where it's too steep to lie. ----
    const land = (side: 'w' | 'e' | 's') => {
      const along = side === 's' ? 74 : 56, n = light ? 26 : 44, m = light ? 9 : 14
      const g = new T.PlaneGeometry(along, 1, n, m), at = g.attributes.position, colours = new Float32Array(at.count * 3), c = new T.Color(), white = new T.Color(snow), stone = new T.Color(rock)
      const high: number[] = []
      for (let i = 0; i < at.count; i++) {
        const u = at.getX(i), d = (0.5 - at.getY(i)) ** 1.6 * 30, steep = side === 'e' ? 1.7 : side === 'w' ? 0.75 : 0.5
        const wave = 1.1 * Math.sin(u * 0.33 + (side === 'e' ? 2 : 0)) + 0.8 * Math.sin(u * 0.81 + d * 0.3) + 0.5 * noise(Math.round(u * 3) * 17 + Math.round(d * 2) * 5)
        const rise = Math.max(0, d - 0.5)
        const y = -0.05 + Math.min(1, rise / 2.2) * steep * 1.3 + rise * 0.2 * steep + wave * Math.min(1, rise / 4) * 0.9 * steep
        high.push(y)
        const out = d + 0.2
        if (side === 's') at.setXYZ(i, u, y, h + out)
        else at.setXYZ(i, side === 'e' ? w + out : -w - out, y, u + 6)
      }
      for (let i = 0; i < at.count; i++) {
        const q = Math.min(at.count - 1, i + n + 1), climb = Math.abs(high[q] - high[i]) / Math.max(0.2, Math.hypot(at.getX(q) - at.getX(i), at.getZ(q) - at.getZ(i)))
        c.copy(white).lerp(stone, Math.min(1, Math.max(0, (climb - 0.34) * 2.6))).multiplyScalar((0.85 + 0.15 * noise(i * 7)) * (0.4 + 0.6 * T.MathUtils.smoothstep(Math.max(Math.abs(at.getX(i)) - w, at.getZ(i) - h), 0, 11))).toArray(colours, i * 3)
      }
      g.deleteAttribute('uv')
      g.setAttribute('color', new T.BufferAttribute(colours, 3))
      const flat = g.toNonIndexed()
      flat.computeVertexNormals()
      const m2 = mesh([flat as Shape], paint)
      return m2
    }
    land('w')
    land('e')
    land('s')
    // Drifts against whatever was standing up, and a cap of it on the crates.
    const drift: Shape[] = [], { rows } = setPieces.post
    const heap = (x: number, y: number, z: number, rx: number, ry: number, rz: number, turn = 0) => drift.push(tint(new T.SphereGeometry(1, light ? 7 : 10, light ? 3 : 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(rx, ry, rz).rotateY(turn).translate(x, y, z), snow, 0.9 + 0.2 * noise(x * 7 + z)))
    const open = (x: number, y: number) => rows[y]?.[x] !== undefined && !'#D'.includes(rows[y][x])
    const inside = (x: number, y: number) => (x >= 1 && x <= 8 && y >= 7 && y <= 15) || (x >= 12 && x <= 22 && y >= 14 && y <= 19) || (x >= 24 && x <= 28 && y >= 3 && y <= 6)
    const up = (x: number, y: number) => (x >= 10 && x <= 23 && y >= 9 && y <= 11 ? 0.96 : 0)
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      const [px, pz] = spot(x, y), n = noise(x * 31 + y * 7)
      if (c === '#') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(x + dx, y + dy) && !inside(x + dx, y + dy) && noise(x * 5 + y * 11 + dx) > 0.35)
        heap(px + dx * 0.56, up(x + dx, y + dy) - 0.02, pz + dy * 0.56, dx ? 0.26 : 0.62, 0.2 + 0.2 * n, dy ? 0.26 : 0.62)
      if (c === 'C' && !inside(x, y)) heap(px + 0.1, up(x, y) - 0.03, pz + 0.34, 0.5 + 0.2 * n, 0.2, 0.24, n)
    }))
    // Snow along the top of the ridge.
    for (let y = 9; y <= 11; y++) for (let x = 10; x <= 23; x++) { const [px, pz] = spot(x, y); drift.push(box(px, 0.93, pz, 1.01, 0.07, 1.01, snow, [0, 0, 0])) }
    for (let i = 0; i < (light ? 26 : 60); i++) {
      const a = noise(i + 7) * Math.PI * 2, x = Math.cos(a) * (w + 1 + 3 * noise(i)), z = Math.sin(a) * (h + 1 + 2 * noise(i + 3))
      if (z < -h + 0.5) continue
      drift.push(tint(new T.IcosahedronGeometry(0.4 + 1.3 * noise(i + 60) ** 2, 0).scale(1, 0.8, 1).rotateY(i).translate(x, 0.1, z), rock, 0.8 + 0.4 * noise(i + 2)))
    }
    mesh(drift, paint)
    // The gully's far wall, all rock, with ice hanging off it.
    const wall: Shape[] = []
    for (let i = 0; i < (light ? 16 : 30); i++) {
      const z = -1.5 + i * 12.5 / (light ? 16 : 30), s = 1 + 0.8 * noise(i + 5)
      wall.push(tint(new T.IcosahedronGeometry(s, 0).scale(0.8, 1.25, 1).rotateY(i * 2).translate(w + 1.1 + 0.4 * noise(i), 0.4 * s, z), rock, 0.8 + 0.4 * noise(i)))
      if (i % 3 === 0) for (let k = 0; k < 3; k++) wall.push(tint(new T.ConeGeometry(0.07, 0.6 + 0.6 * noise(i + k), 5).rotateX(Math.PI).translate(w + 0.3, 1 + 0.2 * k, z + k * 0.2), 0x9cc4dc))
    }
    const cliff = new T.Group()
    mesh(wall, paint, cliff)
    this.add(cliff)

    // ---- Lamp posts. ----
    setPieces.post.wiring.parts.forEach((_, part) => {
      const pole: Shape[] = [], bulb: Shape[] = []
      for (const [x, y, foot] of posts) {
        if (stretch(y) !== part) continue
        const [px, pz] = spot(x, y), s = px > 0 ? -1 : 1
        pole.push(beam([px, foot, pz], [px, foot + 2.7, pz], 0.08, iron), drum(px, foot + 0.1, pz, 0.15, 0.2, orange), beam([px, foot + 2.65, pz], [px + s * 0.5, foot + 2.78, pz], 0.06, iron), drum(px + s * 0.5, foot + 2.74, pz, 0.24, 0.1, dark), box(px, foot + 1.3, pz, 0.18, 0.32, 0.14, orange))
        bulb.push(drum(px + s * 0.5, foot + 2.66, pz, 0.17, 0.05, 0xffffff))
      }
      // The window lights and the strip over each door go with them.
      if (part === 0) for (const x of [14, 20]) { const [px, pz] = spot(x, 14); bulb.push(tint(new T.BoxGeometry(1.1, 0.16, 0.04).translate(px, 0.62, pz - 0.54), 0xffffff)) }
      if (part === 1) for (const y of [9, 12]) { const [px, pz] = spot(8, y); bulb.push(tint(new T.BoxGeometry(0.04, 0.16, 0.9).translate(px + 0.54, 0.62, pz), 0xffffff)) }
      mesh(pole, paint)
      const mat = new T.MeshBasicMaterial({ fog: false })
      mesh(bulb, mat)
      this.bulbs.push({ mat, part })
    })

    // ---- What they were listening with. ----
    const ear: Shape[] = [], mast: Shape[] = [], tips: Shape[] = []
    const bowl = new T.SphereGeometry(5.2, light ? 18 : 28, 7, 0, Math.PI * 2, 0, 0.95).rotateX(Math.PI)
    ear.push(tint(bowl.translate(0, 5.2, 0), pale), drum(0, -0.5, 0, 0.7, 1.4, iron), beam([1.9, 1, 0], [0, 4.4, 0], 0.09, iron), beam([-1.2, 1, 1.6], [0, 4.4, 0], 0.09, iron), beam([-1.2, 1, -1.6], [0, 4.4, 0], 0.09, iron), drum(0, 4.4, 0, 0.3, 0.5, orange))
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ear.push(beam([0, -0.15, 0], [Math.cos(a) * 4, 2.1, Math.sin(a) * 4], 0.12, iron)) }
    // Snow's settled in the bottom of it.
    ear.push(tint(new T.CylinderGeometry(1.9, 1.9, 0.1, 18).translate(0.5, 0.45, 0), snow))
    mesh(ear, paint, this.dish)
    this.dish.position.set(-w - 8, 8.6, 5.5)
    this.dish.rotation.set(0.35, 0, -0.75)
    this.add(this.dish)
    for (const [dx, dz] of [[1.4, 1.4], [1.4, -1.4], [-1.4, 1.4], [-1.4, -1.4]]) mast.push(beam([-w - 8 + dx * 1.5, -0.5, 5.5 + dz * 1.5], [-w - 8 + dx * 0.4, 7.8, 5.5 + dz * 0.4], 0.24, iron))
    for (let k = 0; k < 4; k++) mast.push(box(-w - 8, 1.4 + k * 1.8, 5.5, 3.8 - k * 0.65, 0.12, 3.8 - k * 0.65, iron))
    const aerials: [number, number, number][] = [[-w - 3, 9, -3], [w + 4, 11, 2.5], [-9, 12, h + 5], [4, 14, h + 7], [15, 10, h + 5], [w + 6, 9, -8]]
    for (const [x, high, z] of aerials) {
      lattice(mast, [x, 0, z], [x, high, z], 0.4, iron, light ? 8 : 16)
      for (const k of [0.6, 0.78, 0.92]) mast.push(box(x, high * k, z, 2.2 - k, 0.05, 0.05, iron), box(x, high * k, z, 0.05, 0.05, 2.2 - k, iron))
      for (const a of [0.5, 2.6, 4.7]) mast.push(beam([x, high * 0.8, z], [x + Math.cos(a) * 3, 0.2, z + Math.sin(a) * 3], 0.025, dark))
      tips.push(new T.SphereGeometry(0.14, 8, 6).translate(x, high + 0.15, z))
    }
    // Wires from one to the next, sagging with ice.
    for (let i = 1; i < aerials.length - 1; i++) {
      const [x0, y0, z0] = aerials[i - 1], [x1, y1, z1] = aerials[i], from = new T.Vector3(x0, y0 * 0.9, z0), to = new T.Vector3(x1, y1 * 0.9, z1)
      mast.push(tint(new T.TubeGeometry(new T.QuadraticBezierCurve3(from, from.clone().lerp(to, 0.5).add(new T.Vector3(0, -2.6, 0)), to), light ? 6 : 12, 0.03, 4), dark))
    }
    mesh(mast, paint)
    mesh(tips, this.red)

    // ---- On the hut: a stub of a mast and the flag they never took in. ----
    const hut: Shape[] = [], [hx, hz] = spot(21, 19)
    hut.push(beam([hx, 0.8, hz], [hx, 4.4, hz], 0.07, iron), box(hx + 0.42, 4, hz, 0.8, 0.5, 0.03, 0x7a3a2a, [0, 0.3, 0]))
    const pole = new T.Group()
    mesh(hut, paint, pole)
    this.add(pole)
    this.near.push({ mesh: pole, hidden: (at) => at.z > 6 }, { mesh: cliff, hidden: (at) => at.x > w - 4 })

    // ---- Sky: stars where the cloud's broken, and the glow of somebody else's war. ----
    const stars: number[] = []
    for (let i = 0; i < 600; i++) {
      const a = noise(i) * Math.PI * 2, y = 0.1 + 0.85 * noise(i + 900) ** 1.4, r = 78, k = Math.sqrt(1 - y * y)
      stars.push(Math.cos(a) * k * r, y * r, Math.sin(a) * k * r)
    }
    this.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(0.9, 1.1, 1.5), size: 1.7, sizeAttenuation: false, fog: false })))
    mesh([tint(new T.SphereGeometry(6, 28, 18).translate(26, 24, 66), 0xc8d6e4, 0.8)], this.lit)
    this.paint(0, false)
  }
  tell(t: Tactical, now: number) {
    const l = t.lights
    if (!l) return
    if (l.out > this.gone) this.went = this.started ? now : -1e9
    this.gone = l.out
    this.next = nextOut(t) ? l.out : -1
    this.started = true
  }
  relight(now: number) {
    if (this.gone) this.went = now
  }
  paint(now: number, animate: boolean) {
    const age = animate ? (now - this.went) / 1400 : 9
    const stutter = noise(Math.floor(age * 14) + 3) > 0.35 + age * 0.5, h = fieldHeight / 2
    for (const { mat, part } of this.bulbs) {
      // The last stretch to go stutters first.
      const dying = part === this.gone - 1 && age < 1 ? (stutter ? 1 : 0.08) : 0
      const on = part >= this.gone ? part === this.next && animate ? 0.55 + 0.45 * noise(Math.floor(now / 90)) : 1 : dying
      mat.color.setHex(on > 0.05 ? lit : 0x15181c).multiplyScalar(on > 0.05 ? 3.6 * on : 1)
    }
    const last = setPieces.post.wiring.parts[this.gone - 1]
    if (last) siteUniforms.flare.value.set(last.from - h, last.to + 1 - h, age < 1 && stutter ? 0.8 : 0)
    else siteUniforms.flare.value.z = 0
    this.red.color.setHex(0xff3018).multiplyScalar(animate && Math.floor(now / 1100) % 2 ? 0.25 : 2)
    if (animate) this.dish.rotation.y = Math.sin(now * 0.00006) * 0.5
  }
  cut(_off: boolean, _now: number) {}
  duck(lens?: T.Vector3) {
    for (const { mesh, hidden } of this.near) mesh.visible = !lens || !hidden(lens)
  }
}
