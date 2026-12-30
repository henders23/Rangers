import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import type { Country } from './country.ts'
import { noise } from './particles.ts'
import { beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import type { Tactical } from './tactics.ts'

// Emberley Station, dock four. One great shed with six hundred people living up its walls, Kestrel 9 along
// one side of it, and the only ship that was ever going to take Hask home along the other.
export const atDock = (t: Pick<Tactical, 'plan'>) => t.plan === 'dock'
// Nought while Brack's locked up. One once the power's off and he isn't.
export const outage = (t: Pick<Tactical, 'plan' | 'units'>) => Number(atDock(t) && !t.units.some((u) => u.held))

const plain = { ground: 0x6c6a66, rock: 0x6c6a66, soil: 0x4a4744, stone: 0x5a5652, stain: [1, 0.9, 0.78] as [number, number, number], relief: 'dunes' as const, wind: 0, clad: 0x6d655a, trim: 0xb8652c, marks: [], masts: [] }
// The shed's got no sun. What it's got is lamps, and then it hasn't.
export const sheds: Country[] = [
  { ...plain, name: 'dock', lamp: 0xffb65a, sky: [0x1d1714, 0x0c0b0d, 0xffb65a], low: { sun: 0xffc27a, power: 3.6, from: [-4, 9, 5], fill: 0x8a94b4, haze: 0x17120f, disc: [-0.3, 0.75, 0.6] } },
  { ...plain, name: 'dock-dark', lamp: 0xff4a30, sky: [0x0a0c14, 0x05060a, 0xff4a30], low: { sun: 0x9cb8ee, power: 3.2, from: [8, 6, 1], fill: 0x9db4ee, haze: 0x070910, disc: [0.86, 0.36, 0.1] } },
]

const wall = 0x3a332e, girder = 0x5c4030, plate = 0x34312f, blue = 0x4d6c86, deep = 0x3a5268, rust = 0x7a4628, bone = 0xa89a84, dark = 0x1d1a19
// Tail to jaw: along, half as wide, up to, down to.
const hull: [number, number, number, number][] = [[-12, 2.6, 2.2, 2], [-9, 3.4, 2.9, 2.4], [-3, 3.5, 3, 2.5], [-2, 3, 2.6, 2.3], [6, 2.8, 2.4, 2.2], [10, 2.2, 1.7, 2], [13, 1.6, 0.9, 1.6]]
const ring: [number, number][] = [[-0.5, -1], [0.5, -1], [1, -0.45], [1, 0.35], [0.55, 1], [-0.55, 1], [-1, 0.35], [-1, -0.45]]

export class Dockside extends T.Group {
  private lamps = new T.MeshBasicMaterial({ color: 0xffffff, fog: false })
  private homes = new T.MeshBasicMaterial({ color: 0xffffff, fog: false })
  private spare = new T.MeshBasicMaterial({ color: 0, fog: false })
  private jets = new T.MeshBasicMaterial({ color: 0, fog: false })
  private ports = new T.MeshBasicMaterial({ color: new T.Color(0.7, 2, 2.2), fog: false })
  // What hangs from the roof, and anything else you only see from the ground.
  private roof = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private krell = new T.Group()
  private since = -1e9
  private off = false
  constructor(light: boolean, paint: T.Material) {
    super()
    const w = fieldWidth / 2, h = fieldHeight / 2
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      if (!parts.length) return
      const m = new T.Mesh(mergeGeometries(parts)!, material)
      for (const g of parts) g.dispose()
      m.receiveShadow = false
      to.add(m)
      return m
    }
    const north = -h - 21, south = h + 16, west = -w - 21, east = w + 46, high = 36
    // ---- The floor, in plates, with the two berths marked out on it. ----
    const floor: Shape[] = [], step = light ? 8 : 4
    for (let x = west; x < east; x += step) for (let z = north; z < south; z += step) {
      const n = noise(Math.round(x * 7 + z * 131))
      floor.push(box(x + step / 2, -0.62 - 0.03 * n, z + step / 2, step - 0.05, 0.3, step - 0.05, n > 0.9 ? 0x3b322c : n > 0.5 ? plate : 0x302d2c))
    }
    const line = (x: number, z: number, wide: number, deep: number) => floor.push(box(x, -0.46, z, wide, 0.02, deep, 0xa9781f))
    line(-4, -h - 1.3, 40, 0.22)
    line(w + 1.6, 3, 0.22, 17)
    line(w + 16, 11.6, 29, 0.22)
    line(w + 16, -5.6, 29, 0.22)
    // Rails for the cranes, and pipes nobody's sure about.
    for (const z of [h + 3.4, h + 5.2]) floor.push(box(8, -0.42, z, 80, 0.1, 0.16, 0x6d655a))
    // Freight, round the edges of the fight.
    for (let i = 0; i < (light ? 16 : 40); i++) {
      const side = i % 4, k = noise(i + 3), x = side === 0 ? -w - 4 - 12 * k : side === 1 ? -w + 3 + 2 * w * k : side === 2 ? w + 4 + 20 * k : -w - 5 - 11 * k
      const z = side === 0 ? -h + 4 + 2 * h * noise(i + 50) : side === 1 ? h + 8 + 5 * noise(i + 50) : side === 2 ? h + 1.5 + 8 * noise(i + 50) : h + 1 + 9 * noise(i + 50)
      const tall = 1 + Math.floor(noise(i + 90) * 2.6), turn = (noise(i + 20) > 0.6 ? Math.PI / 2 : 0) + (noise(i + 21) - 0.5) * 0.12
      for (let j = 0; j < tall; j++) {
        const hex = [0x6a3d28, 0x3f5660, 0x6a5a2c, 0x4a4a46][Math.floor(noise(i * 5 + j) * 4)], y = -0.45 + j * 1.6 + 0.78
        const one = [box(0, 0, 0, 3.8, 1.5, 1.6, hex)]
        for (let r = -4; r <= 4; r++) for (const s of [-1, 1]) one.push(box(r * 0.42, 0, s * 0.82, 0.1, 1.4, 0.05, hex === 0x4a4a46 ? 0x5a5a54 : 0x2c2520))
        for (const g of one) floor.push(g.rotateY(turn).translate(x, y, z))
      }
    }
    // Two dock cranes on their rails.
    for (const [x, turn] of [[-w - 3, 0.5], [w * 0.75, -0.35]] as const) {
      const crane: Shape[] = []
      for (const s of [-1, 1]) lattice(crane, [s * 1.1, -0.4, 0], [s * 0.5, 11, 0], 0.7, girder, 8)
      lattice(crane, [-4, 11, 0], [9, 12.4, 0], 0.9, 0x86602c, 10)
      crane.push(box(-3.6, 10.7, 0, 1.6, 1.5, 1.3, dark), beam([8.4, 12, 0], [8.4, 6.5, 0], 0.08, dark), box(8.4, 6.4, 0, 0.6, 0.5, 0.4, dark))
      for (const g of crane) g.rotateY(turn).translate(x, 0, h + 4.3)
      // They'd be in the way of the fight from above.
      mesh(crane, paint, this.roof)
    }
    mesh(floor, paint)

    // ---- The walls, which are where everybody lives. ----
    const side = (run: number, seed: number, door?: [number, number]) => {
      const solid: Shape[] = [], lit: Shape[] = [], strips: Shape[] = [], gap = (x: number) => !!door && x > door[0] && x < door[1]
      const n = Math.round(run / 5)
      for (let i = 0; i <= n; i++) {
        const x = -run / 2 + i * run / n
        if (gap(x)) continue
        solid.push(box(x, high / 2, 0.9, 0.7, high, 1.4, girder), beam([x, high - 6, 1], [x, high, 5], 0.4, girder))
        if (i === n || gap(x + run / n / 2)) continue
        const mid = x + run / n / 2
        solid.push(box(mid, high / 2, -0.2, run / n, high, 0.5, wall))
        // Four floors of front doors, walkways and washing.
        for (let f = 0; f < 7; f++) {
          const y = 3.4 + f * 4
          solid.push(box(mid, y - 1.3, 1.2, run / n, 0.16, 1.9, 0x4a3c32), box(mid, y - 0.5, 2.1, run / n, 0.06, 0.06, 0x7a5a3a))
          for (let k = 0; k < 3; k++) {
            const wx = mid + (k - 1) * run / n * 0.29, v = noise(seed + i * 31 + f * 7 + k * 3)
            solid.push(box(wx, y, 0.12, 1.15, 1.35, 0.14, [0x5a4636, 0x46525a, 0x5c5230][Math.floor(v * 3)]))
            if (v > 0.36) lit.push(tint(new T.BoxGeometry(0.78, 0.62, 0.06).translate(wx, y + 0.16, 0.23), v > 0.82 ? 0x9fd0e0 : v > 0.6 ? 0xffb45c : 0xff8a3a, 1.7))
            if (!light && v > 0.7) solid.push(box(wx + 0.2, y - 0.76, 2.12, 0.55, 0.6, 0.03, [0x8a3b30, 0xb0a48c, 0x4a6a80][Math.floor(v * 37) % 3]))
          }
        }
        if (i % 2) strips.push(box(x + 0.0, 4.2, 1.75, 0.2, 0.7, 0.14, 0xffffff))
      }
      if (door) {
        // The way out, as big as the ship that uses it, with the night on the other side.
        const mid = (door[0] + door[1]) / 2, wide = door[1] - door[0]
        solid.push(box(mid, (high + 19) / 2, 0.4, wide + 2, high - 19, 1.6, wall), box(mid, 19.6, 0.9, wide + 2, 1.4, 2.4, 0x6a4a2c))
        for (const x of door) solid.push(box(x, high / 2, 0.7, 1.4, high, 2.4, 0x6a4a2c))
        for (let k = 0; k < 14; k++) solid.push(box(door[0] + 0.2, k * 1.7 + 0.6, 1.96, 1.3, 0.8, 0.06, k % 2 ? 0xb58422 : dark), box(door[1] - 0.2, k * 1.7 + 0.6, 1.96, 1.3, 0.8, 0.06, k % 2 ? 0xb58422 : dark))
      }
      return { solid, lit, strips }
    }
    const raise = (made: ReturnType<typeof side>, x: number, z: number, turn: number, hidden: (at: T.Vector3) => boolean) => {
      const g = new T.Group()
      mesh(made.solid, paint, g)
      const windows = mesh(made.lit, this.homes, g)
      if (windows) (windows.material as T.MeshBasicMaterial).vertexColors = true
      mesh(made.strips, this.spare, g)
      g.position.set(x, -0.5, z)
      g.rotation.y = turn
      this.walls.push({ mesh: g, hidden })
      this.add(g)
    }
    const across = (west + east) / 2, down = (north + south) / 2
    raise(side(east - west, 5), across, north, 0, (at) => at.z < north + 2)
    raise(side(south - north, 200, [-8, 19]), east, down, -Math.PI / 2, (at) => at.x > w + 4)
    raise(side(east - west, 400), across, south, Math.PI, () => true)
    raise(side(south - north, 600), west, down, Math.PI / 2, (at) => at.x < -w - 2)

    // Out past the doors.
    const stars = new T.BufferGeometry(), dots: number[] = []
    for (let i = 0; i < 500; i++) dots.push(east + 25 + 20 * noise(i), -20 + 70 * noise(i + 1000), down - 45 + 90 * noise(i + 2000))
    stars.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
    const sky = new T.Points(stars, new T.PointsMaterial({ color: new T.Color(1.6, 1.9, 2.4), size: 0.17, fog: false }))
    const night = new T.Mesh(new T.PlaneGeometry(130, 90).rotateY(-Math.PI / 2).translate(east + 46, 12, down), new T.MeshBasicMaterial({ color: 0x0b1626, fog: false }))
    const moon = new T.Mesh(new T.SphereGeometry(9, 32, 20).translate(east + 40, 10, down + 13), new T.MeshLambertMaterial({ color: 0xc4703c, emissive: 0x2a0f06, fog: false }))
    this.add(sky, night, moon)
    this.walls.push({ mesh: night, hidden: (at) => at.x > east }, { mesh: moon, hidden: () => false })

    // ---- The roof: trusses, chains and big tin lampshades. ----
    const truss: Shape[] = [], shades: Shape[] = [], bulbs: Shape[] = []
    for (let x = west + 6; x < east - 4; x += 22) lattice(truss, [x, high - 2, north], [x, high - 2, south], 2.4, girder, 14)
    for (let i = 0; i < 24; i++) {
      const x = west + 10 + (i % 6) * 13.5, z = north + 8 + Math.floor(i / 6) * 12.5, y = 16 + 3 * noise(i)
      truss.push(beam([x, y, z], [x, high - 2, z], 0.06, dark))
      shades.push(tint(new T.CylinderGeometry(0.25, 1.15, 0.7, 14, 1, true).translate(x, y, z), 0x54462f))
      bulbs.push(tint(new T.SphereGeometry(0.42, 10, 8).translate(x, y - 0.32, z), 0xffffff))
    }
    for (let i = 0; i < (light ? 10 : 34); i++) {
      const x = west + 6 + noise(i + 7) * (east - west - 14), z = north + 6 + noise(i + 77) * (south - north - 12)
      truss.push(beam([x, high - 2, z], [x, high - 4 - 7 * noise(i + 170), z], 0.09, dark))
    }
    mesh([...truss, ...shades], paint, this.roof)
    mesh(bulbs, this.lamps, this.roof)
    this.add(this.roof)

    // ---- The Krell ship. Blue plate, bone and bad temper, pointing at the door. ----
    const body: Shape[] = [], glow: Shape[] = [], fire: Shape[] = []
    const at = ([x, wide, top, low]: (typeof hull)[number], [z, y]: [number, number]) => new T.Vector3(x, y * (y > 0 ? top : low), z * wide)
    for (let i = 1; i < hull.length; i++) for (let k = 0; k < ring.length; k++) {
      const [a, b, c, d] = [at(hull[i - 1], ring[k]), at(hull[i], ring[k]), at(hull[i], ring[(k + 1) % ring.length]), at(hull[i - 1], ring[(k + 1) % ring.length])]
      const g = new T.BufferGeometry().setFromPoints([a, c, b, a, d, c])
      g.computeVertexNormals()
      const n = noise(i * 13 + k * 5)
      body.push(tint(g, n > 0.75 ? 0x6a4a3a : n > 0.4 ? blue : deep))
    }
    const back = new T.BufferGeometry().setFromPoints(ring.slice(1, -1).flatMap((_, k) => [at(hull[0], ring[0]), at(hull[0], ring[k + 1]), at(hull[0], ring[k + 2])]))
    back.computeVertexNormals()
    body.push(tint(back, dark))
    // Straps, plates, spines along her back.
    for (const x of [-9, -5.5, -2, 2, 6]) {
      const i = Math.max(1, hull.findIndex((s) => s[0] >= x)), s = hull[i]
      for (let k = 0; k < ring.length; k++) body.push(beam(at([x, s[1] * 1.03, s[2] * 1.03, s[3] * 1.03], ring[k]).toArray(), at([x, s[1] * 1.03, s[2] * 1.03, s[3] * 1.03], ring[(k + 1) % ring.length]).toArray(), 0.32, rust))
    }
    const spike = (x: number, y: number, z: number, long: number, thick: number, turn: [number, number, number]) => body.push(tint(new T.ConeGeometry(thick, long, 7).translate(0, long / 2, 0).rotateX(turn[0]).rotateZ(turn[2]).rotateY(turn[1]).translate(x, y, z), bone))
    for (let i = 0; i < 9; i++) spike(-1 + i * 1.3, 2.5 - i * 0.08, 0, 1.1 - i * 0.04, 0.16, [0, 0, 0.5])
    // The jaw.
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      spike(12 + k * 0.4, 0.7, s * (0.5 + k * 0.45), 2.6 - k * 0.3, 0.24, [0, 0, -1.9])
      spike(12 + k * 0.4, -1.5, s * (0.5 + k * 0.45), 2.8 - k * 0.3, 0.26, [0, 0, -1.2])
    }
    // Fins, with teeth along the edge.
    for (const s of [-1, 1]) {
      for (const [x, long, out] of [[-6, 4.4, 5.4], [8, 2.4, 3.4]]) {
        body.push(box(x, -0.6, s * (2 + out / 2), long, 0.34, out, blue, [s * 0.12, 0, 0]), box(x, -0.6 - s * s * 0.3, s * (2 + out), long + 0.4, 0.5, 0.4, rust))
        for (let k = 0; k < 4; k++) spike(x + (k - 1.5) * long / 4, -0.9, s * (2.1 + out), 1, 0.15, [s * 1.35, 0, 0])
      }
      // Her guns.
      body.push(box(3, 0.4, s * 3.3, 2, 1, 1.1, 0x5a5f62))
      for (const y of [0.15, 0.6]) body.push(drum(5.2, y, s * 3.4, 0.13, 3.4, dark, 'x'))
    }
    // The tower.
    body.push(box(-5, 3.6, 0, 3.6, 1.6, 2.8, deep), box(-4.8, 4.9, 0, 2.4, 1.2, 1.9, blue), box(-4.6, 5.7, 0, 2.8, 0.2, 2.3, rust), beam([-5.4, 5.7, 0.4], [-5.4, 8.4, 0.4], 0.08, dark), beam([-4.6, 5.7, -0.3], [-4.6, 7.6, -0.3], 0.08, dark))
    glow.push(box(-3.56, 5.1, 0, 0.08, 0.22, 1.5, 0xffffff), box(-4.8, 5.1, 0.97, 1.9, 0.2, 0.06, 0xffffff), box(-4.8, 5.1, -0.97, 1.9, 0.2, 0.06, 0xffffff), box(-6.04, 5.1, 0, 0.08, 0.22, 1.3, 0xffffff))
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) glow.push(box(-8 + i * 1.5, 0.5, s * 3.46, 0.42, 0.16, 0.08, 0xffffff))
    // Three engines, which is the end that everybody sees.
    for (const [y, z, r] of [[1.6, -1.7, 1.35], [1.6, 1.7, 1.35], [-0.9, 0, 1.15]]) {
      body.push(drum(-13, y, z, r, 3.4, 0x5a5f62, 'x', r * 1.06), drum(-14.8, y, z, r * 1.12, 0.5, rust, 'x'))
      for (let i = 0; i < 10; i++) body.push(box(-13, y + Math.sin(i * 0.628) * r * 1.06, z + Math.cos(i * 0.628) * r * 1.06, 2.8, 0.12, 0.12, dark))
      fire.push(tint(new T.CircleGeometry(r * 0.94, 24).rotateY(-Math.PI / 2).translate(-15.07, y, z), 0xffffff))
    }
    mesh(body, paint, this.krell)
    mesh(glow, this.ports, this.krell)
    mesh(fire, this.jets, this.krell)
    this.add(this.krell)
    this.traverse((o) => (o.frustumCulled = false))
    this.paint(0, false, 0)
  }
  // The power's off. `now` is when it went.
  cut(off: boolean, now: number) {
    if (off && !this.off) this.since = now
    this.off = off
  }
  relight(now: number) {
    if (this.off) this.since = now
  }
  private berth = new T.Vector3()
  paint(now: number, animate: boolean, _heat = 0) {
    const age = !this.off ? -1 : animate ? (now - this.since) / 1000 : 1e9
    // They go one after another, and the last ones think about it.
    const dying = age < 0 ? 1 : age < 0.7 ? Number(noise(Math.floor(age * 22) + 3) > 0.35 + age * 0.6) : 0
    this.lamps.color.setRGB(3.4, 2.3, 1.1).multiplyScalar(0.02 + dying)
    this.homes.color.setScalar(age < 0 ? 1 : age < 1 ? 0.15 + 0.85 * Number(noise(Math.floor(age * 15) + 40) > age) : 0.05)
    this.spare.color.setRGB(3.2, 0.35, 0.16).multiplyScalar(age < 1 ? 0.03 : 0.75 + 0.25 * Math.sin(now * 0.004))
    // She was always going to leave on time.
    const go = Math.max(0, age - 1.1), u = Math.min(go, 60)
    this.jets.color.setRGB(0.6, 1.7, 3.4).multiplyScalar(age < 0 ? 0.03 : Math.min(1.5, go * 0.9) * (animate ? 0.9 + 0.1 * Math.sin(now * 0.05) : 1) + 0.03)
    this.berth.set(fieldWidth / 2 + 19.5, 3.6 + (age < 0 ? 0 : Math.min(3.4, go ** 2 * 0.55)), 3 - Math.min(1.2, u * 0.25))
    this.krell.position.copy(this.berth).setX(this.berth.x + (u > 1 ? 1.3 * (u - 1) ** 2 : 0))
    this.krell.rotation.set(Math.sin(u * 1.3) * 0.025, 0, Math.min(0.05, u * 0.02))
    this.krell.visible = u < 12
  }
  // Only what's behind the fight. With no lens it's being filmed, and it's all there.
  duck(lens?: T.Vector3) {
    this.roof.visible = !lens
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
    if (lens && lens.x > fieldWidth / 2 + 3) this.krell.visible = false
  }
}
