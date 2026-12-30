import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { siteFinish, siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import { setPieces } from './operations.ts'
import { noise } from './particles.ts'
import { beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import { dirt } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// Castigon Ring. A block of flats round a yard, with grid control on the top floor, and the rest of the city
// going up and over the top of you. Half of it's dark, because two very big guns are using the power.
export const atCity = (t: Pick<Tactical, 'plan'>) => t.plan === 'city'
// Whether the key's out of the wall. It's in somebody's pocket, or it's been dropped, but it isn't in the wall.
export const unkeyed = (t: Tactical) => atCity(t) && (t.carrier >= 0 || t.objective !== spot(t))
const spot = (t: Pick<Tactical, 'landSeed'>) => {
  const rows = [...setPieces.city.rows]
  if (t.landSeed % 2) rows.reverse()
  return rows.join('').indexOf('*')
}

export const ringcity: Country = {
  name: 'ring', ground: 0x74767a, rock: 0x74767a, soil: 0x3a4048, stone: 0x5a6068, stain: [0.96, 0.98, 1.04], relief: 'dunes', wind: 0, clad: 0x9a8f7c, trim: 0x3f7f86, marks: [], masts: [],
  lamp: 0xffbe72, sky: [0x1a2436, 0x060911, 0x86a8d8], low: { sun: 0xbfd2ff, power: 2.7, from: [-5, 9, -4], fill: 0x7a86ac, haze: 0x0d1422, disc: [0.4, 0.55, 0.85] },
}
const concrete = 0x59606a, slab = 0x474d56, dark = 0x171a20, brass = 0xb98a3c, wood = 0x6a4a30, pale = 0xc4b594, steel = 0x7c858c, rust = 0x7a4a30, leaf = 0x4d6b3a, gun = 0x3c4450
const cloth = [0xb8402f, 0x2f7f78, 0xd09a34, 0x8a4a72, 0x3f6a94, 0xd8cdb4], plaster = [0x6f7f80, 0x8a7560, 0x7a6a78, 0x5f7a70, 0x94694e]

// Whose room's whose: left, top, right and bottom, without the walls.
const homes = [[0, 0, 5, 2], [26, 0, 31, 2], [6, 10, 9, 11], [25, 10, 28, 11]], control = [12, 0, 19, 2], shop = [15, 17, 19, 18]
const within = ([l, a, r, b]: number[], x: number, y: number) => x >= l && x <= r && y >= a && y <= b
const about = ([l, a, r, b]: number[], x: number, y: number) => x >= l - 1 && x <= r + 1 && y >= a - 1 && y <= b + 1
export const grid = (p: number) => about(control, p % fieldWidth, Math.floor(p / fieldWidth))
// Everybody's painted their own.
export const plasterOf = (p: number) => {
  const i = [...homes, shop].findIndex((r) => about(r, p % fieldWidth, Math.floor(p / fieldWidth)))
  return i < 0 ? 0x7c8c94 : [0xb8805c, 0x6f9a8c, 0xc2a05c, 0xa87286, 0x6c8fa8][i]
}
export const indoors = (t: Tactical) => atCity(t) && t.units.some((u) => !u.hostile && u.hp > 0 && [...homes].some((r) => within(r, u.pos % fieldWidth, Math.floor(u.pos / fieldWidth))))
export const isFitting = (t: Tactical, p: number) => atCity(t) && t.cover.includes(p) && !t.field!.tanks.includes(p) && !t.field!.doors.includes(p) && !t.walls.includes(p)

// What there is to hide behind. It's all somebody's.
function fitting(p: number, x: number, z: number, y: number, light: boolean) {
  const n = noise(p * 7 + 3), v = noise(p * 11 + 5), col = p % fieldWidth, row = Math.floor(p / fieldWidth), hue = cloth[Math.floor(v * 6)], one: Shape[] = []
  const pot = (dx: number, dz: number, r: number, h: number) => {
    one.push(drum(dx, h * 0.3, dz, r * 0.8, h * 0.6, 0x9a5a3a, 'y', r, 8))
    for (let i = 0; i < (light ? 3 : 5); i++) one.push(tint(new T.IcosahedronGeometry(r * (0.75 + 0.4 * noise(p + i)), 0).translate(dx + r * (noise(p + i * 3) - 0.5), h * 0.75 + r * 0.6 * i * 0.6, dz + r * (noise(p + i * 5) - 0.5)), i % 2 ? leaf : 0x64803f))
  }
  if (within(control, col, row)) {
    // Somebody else's switchboard.
    one.push(box(0, 0.42, 0, 0.92, 0.84, 0.5, 0x4a5560), box(0, 0.9, -0.08, 0.92, 0.16, 0.34, 0x36404a, [-0.4, 0, 0]), box(0, 0.42, 0.26, 0.8, 0.62, 0.03, 0x5e6a74))
    for (let i = 0; i < 8; i++) one.push(box(-0.33 + (i % 4) * 0.22, 0.3 + 0.26 * Math.floor(i / 4), 0.285, 0.12, 0.14, 0.03, [brass, 0xb8402f, 0x2f7f78, dark][(i + p) % 4]))
  } else if (homes.some((h) => within(h, col, row))) {
    if (n < 0.34) {
      // A bed, and it's been slept in.
      one.push(box(0, 0.24, 0, 0.72, 0.2, 0.94, wood), box(0, 0.38, 0.05, 0.68, 0.14, 0.86, pale), box(0, 0.46, 0.16, 0.72, 0.08, 0.62, hue), box(0.05, 0.5, -0.3, 0.42, 0.1, 0.22, 0xe0d8c4, [0, 0.2, 0.05]), box(0, 0.5, -0.47, 0.74, 0.62, 0.05, wood))
      one.push(box(0, 0.74, -0.47, 0.8, 0.06, 0.09, 0x80603f))
    } else if (n < 0.67) {
      // Tea.
      one.push(box(0, 0.6, 0, 0.92, 0.06, 0.66, 0x8a6844), box(0, 0.635, 0, 0.5, 0.012, 0.68, hue))
      for (const a of [-1, 1]) for (const b of [-1, 1]) one.push(box(a * 0.4, 0.29, b * 0.27, 0.06, 0.58, 0.06, wood))
      one.push(drum(-0.2, 0.72, 0.05, 0.09, 0.14, 0xd8d0c0, 'y', 0.07, 8), drum(0.14, 0.67, -0.1, 0.05, 0.08, 0xb8402f, 'y', 0.05, 7), drum(0.28, 0.67, 0.12, 0.05, 0.08, 0x3f6a94, 'y', 0.05, 7), box(-0.55, 0.34, 0.1, 0.3, 0.06, 0.34, wood), box(-0.68, 0.56, 0.1, 0.05, 0.5, 0.34, wood))
    } else {
      // A dresser with everything they own on it.
      one.push(box(0, 0.36, 0, 0.9, 0.72, 0.46, plaster[Math.floor(v * 5)]), box(0, 0.74, 0, 0.96, 0.05, 0.52, wood))
      for (let i = 0; i < 6; i++) one.push(box(-0.22 + (i % 2) * 0.44, 0.17 + 0.2 * Math.floor(i / 2), 0.24, 0.38, 0.15, 0.03, 0x4a3a2c))
      one.push(box(-0.24, 0.92, 0, 0.3, 0.28, 0.24, dark), box(0.16, 0.86, -0.05, 0.16, 0.2, 0.03, brass, [-0.2, 0.2, 0]), drum(0.36, 0.86, 0.04, 0.06, 0.2, hue, 'y', 0.08, 8))
    }
  } else if (within(shop, col, row)) {
    // Two washing machines and a basket.
    for (const s of [-1, 1]) one.push(box(s * 0.24, 0.4, 0, 0.45, 0.8, 0.56, 0xb8c0c0), drum(s * 0.24, 0.42, 0.29, 0.15, 0.04, steel, 'z', 0.15, 12), drum(s * 0.24, 0.42, 0.31, 0.11, 0.03, 0x24323c, 'z', 0.11, 12), box(s * 0.24, 0.72, 0.285, 0.36, 0.08, 0.02, 0x3f6a94))
    one.push(box(0.1, 0.87, 0, 0.5, 0.14, 0.34, hue), box(0.05, 0.96, 0, 0.4, 0.08, 0.26, pale, [0, 0.4, 0]))
  } else if (heightless(row, col)) {
    // The yard and the street: beds with somebody's vegetables in, benches, and a barrow.
    if (n < 0.5) {
      one.push(box(0, 0.24, 0, 0.96, 0.48, 0.9, 0x6c645a), box(0, 0.47, 0, 0.84, 0.04, 0.78, 0x3a2c20))
      for (let i = 0; i < (light ? 4 : 7); i++) one.push(tint(new T.IcosahedronGeometry(0.15 + 0.09 * noise(p + i), 0).scale(1, 1.2, 1).translate(-0.28 + 0.28 * (i % 3), 0.6 + 0.08 * noise(i), -0.24 + 0.24 * Math.floor(i / 3)), [leaf, 0x6a8a44, 0x3f5c38][i % 3]))
      if (v > 0.6) for (const s of [-0.3, 0.3]) one.push(beam([s, 0.45, 0], [s, 1.1, 0], 0.03, wood))
    } else if (n < 0.76) {
      one.push(box(0, 0.36, 0.02, 0.98, 0.34, 0.6, hue), box(0, 0.55, 0.02, 1, 0.06, 0.64, wood), drum(-0.3, 0.2, 0.34, 0.2, 0.06, dark, 'z', 0.2, 12), drum(0.3, 0.2, 0.34, 0.2, 0.06, dark, 'z', 0.2, 12), box(-0.2, 0.68, 0, 0.34, 0.2, 0.36, 0x8a6a44), box(0.22, 0.66, 0.04, 0.3, 0.16, 0.3, 0x5a6a4a))
      for (const s of [-0.46, 0.46]) one.push(box(s, 0.86, -0.22, 0.04, 0.66, 0.04, wood))
      one.push(box(0, 1.2, -0.08, 1.06, 0.04, 0.56, hue, [0.2, 0, 0]))
    } else one.push(box(0, 0.42, 0, 0.94, 0.84, 0.5, 0x3a6a70), box(0, 0.88, 0, 1, 0.08, 0.56, 0x2a4a50), box(0, 0.5, 0.255, 0.6, 0.3, 0.02, pale), drum(0.62, 0.34, 0.1, 0.2, 0.68, 0x565c60, 'y', 0.22, 10))
  } else if (n < 0.45) {
    pot(-0.24, 0.05, 0.22, 0.62)
    pot(0.24, -0.06, 0.2, 0.5)
    one.push(box(0, 0.12, 0.3, 0.94, 0.24, 0.24, 0x8a5a3a), box(0, 0.26, 0.3, 0.88, 0.1, 0.2, leaf))
  } else if (n < 0.75) {
    // A rack of washing.
    for (const s of [-0.44, 0.44]) one.push(beam([s, 0, -0.2], [s, 1, 0], 0.04, wood), beam([s, 0, 0.2], [s, 1, 0], 0.04, wood))
    one.push(beam([-0.48, 1, 0], [0.48, 1, 0], 0.035, wood))
    for (let i = 0; i < 3; i++) one.push(box(-0.3 + i * 0.3, 0.66, 0.02, 0.26, 0.66 - 0.16 * noise(p + i), 0.05, cloth[(i + p) % 6], [0.03, 0, 0]))
    one.push(box(0, 0.14, 0.02, 0.5, 0.28, 0.36, 0x9a7a4a))
  } else {
    one.push(box(0, 0.38, 0, 0.9, 0.76, 0.6, plaster[Math.floor(v * 5)]), box(0, 0.78, 0, 0.96, 0.05, 0.66, slab), drum(-0.2, 0.95, 0, 0.14, 0.28, steel, 'y', 0.12, 10), box(0.22, 0.88, 0, 0.3, 0.16, 0.3, hue))
  }
  for (const g of one) g.translate(x, y, z)
  return one
}
const heightless = (row: number, col: number) => row > 13 || (row > 7 && col > 10 && col < 21)

// A block of flats, facing the way you're looking from: walls, windows, balconies and what's hung over them.
function flats(run: number, floors: number, seed: number, light: boolean) {
  const solid: Shape[] = [], shine: Shape[] = [], n = Math.round(run / 3.4), step = run / n, high = 2.7
  solid.push(box(0, floors * high / 2, -1.6, run, floors * high, 3, concrete), box(0, floors * high + 0.2, -1.5, run + 0.6, 0.5, 3.6, slab))
  for (let i = 0; i < n; i++) {
    const x = -run / 2 + (i + 0.5) * step, k = noise(seed + i * 7)
    solid.push(box(x - step / 2, floors * high / 2, 0.1, 0.3, floors * high, 0.8, slab))
    if (k > 0.6) solid.push(drum(x + step * 0.42, floors * high / 2, 0.15, 0.09, floors * high, rust, 'y', 0.09, 6))
    for (let f = 0; f < floors; f++) {
      const y = f * high, v = noise(seed + i * 31 + f * 11), out = v > 0.3 ? 0.9 : 0.25
      solid.push(box(x, y + 1.35, -0.05, step - 0.4, 2.2, 0.16, plaster[Math.floor(noise(seed + i + f * 3) * 5)]))
      if (f) solid.push(box(x, y + 0.04, out / 2, step - 0.2, 0.12, out, slab), box(x, y + 0.5, out, step - 0.25, 0.07, 0.07, brass))
      if (f && !light) for (let b = 0; b < 5; b++) solid.push(box(x - step * 0.4 + b * step * 0.2, y + 0.28, out, 0.05, 0.46, 0.05, dark))
      for (const s of [-1, 1]) {
        const u = noise(seed + i * 13 + f * 5 + s * 3), on = u > 0.42
        shine.push(tint(new T.PlaneGeometry(0.86, 1.1).translate(x + s * step * 0.22, y + 1.45, 0.05), on ? (u > 0.9 ? 0x8fc4e0 : u > 0.66 ? 0xffb860 : 0xe08a44) : 0x151b26, on ? 0.95 : 1))
        // Somebody's in.
        if (on && u > 0.74) shine.push(tint(new T.PlaneGeometry(0.22, 0.62).translate(x + s * step * 0.22 + 0.2 * (u - 0.8), y + 1.2, 0.07), 0x2a1a14))
      }
      if (f && v > 0.52) for (let c = 0; c < 3; c++) solid.push(box(x - step * 0.28 + c * step * 0.26, y + 0.18, out + 0.06, 0.5, 0.55 + 0.4 * noise(seed + c + i), 0.03, cloth[Math.floor(noise(seed * 3 + i * 5 + f + c) * 6)]))
    }
  }
  return { solid, shine }
}

const radius = 58, strips = 11

export class Tower extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private seen: T.MeshStandardMaterial
  private things = new T.Group()
  private over = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  // Each stretch of the city, from here on round.
  private stretch: { lights: T.PointsMaterial; land: T.MeshBasicMaterial; glow: T.MeshBasicMaterial; hue: T.Color }[] = []
  private barrels: T.Group[] = []
  private charge = new T.MeshBasicMaterial({ color: 0xff3a20, fog: false })
  private frame = new T.Group()
  private heap = new T.Group()
  private slabs: T.InstancedMesh
  private cells: { x: number; y: number; row: number }[]
  private dust: T.Points<T.BufferGeometry, T.PointsMaterial>
  private key = ''
  private light: boolean
  private out = false
  private fell = false
  private went = [-1e9, -1e9]
  private started = false
  private peg = new T.Object3D()
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    this.light = light
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2, flip = t.landSeed % 2 ? -1 : 1
    this.seen = new T.MeshStandardMaterial({ color: 0xa0a0a0, vertexColors: true, roughness: 0.9, side: T.DoubleSide })
    this.seen.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, siteUniforms, { dirt: { value: dirt() } })
      shader.vertexShader = siteVertex(shader.vertexShader)
      shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)), true)
        .replace('#include <common>', '#include <common>\nuniform sampler2D dirt;')
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 lie=vSite.xz*1.1+vSite.y*vec2(.9,1.3);
diffuseColor.rgb*=(.7+.45*texture2D(dirt,lie*1.7).g)*(.8+.3*texture2D(dirt,lie*.31).r);`)
    }
    this.seen.customProgramCacheKey = () => 'flat'

    // ---- The city: the ground you're standing on, going away and up until it's the sky. ----
    const from = 0.16, to = 2.9, arc = (to - from) / strips, wide = 46, mid = -h - 3
    const onRing = (g: Shape, x: number, up: number, a: number) => g.translate(0, up, 0).rotateX(a).translate(x, radius - 1.6 - Math.cos(a) * radius, mid - Math.sin(a) * radius)
    const city = new T.Group()
    for (let s = 0; s < strips; s++) {
      const a0 = from + s * arc, ground: Shape[] = [], glow: Shape[] = [], dots: number[] = [], tones: number[] = []
      // One bit of it's missing. It's been missing since the spring.
      const broken = s === 5
      for (let k = 0; k < 4; k++) {
        const a = a0 + (k + 0.5) * arc / 4, l = radius * arc / 4 + 0.3
        for (let b = 0; b < 5; b++) {
          if (broken && noise(k * 7 + b * 3) > 0.4) continue
          ground.push(onRing(tint(new T.BoxGeometry(wide / 5 - 0.5, 0.8, l), [0x222a36, 0x2a3340, 0x283038][(b + k + s) % 3]), (b - 2) * wide / 5, 0, a))
        }
        for (const e of [-1, 1]) if (!broken || k % 3) ground.push(onRing(tint(new T.BoxGeometry(1.4, 3, l), slab), e * (wide / 2 + 0.4), 0.8, a))
      }
      for (let i = 0; i < (light ? 9 : 18); i++) {
        const a = a0 + noise(s * 31 + i) * arc, x = (noise(s * 17 + i * 3) - 0.5) * (wide - 5), tall = (1.5 + 6 * noise(s + i * 5) ** 2) * (s ? 1 : 0.6), across = 1.6 + 2.4 * noise(s * 5 + i)
        if (broken && i % 3) continue
        ground.push(onRing(tint(new T.BoxGeometry(across, tall, across), [0x39424f, 0x434a54, 0x343c49][i % 3]), x, tall / 2, a))
        for (let k = 0; k < (light ? 3 : 6); k++) glow.push(onRing(tint(new T.BoxGeometry(across * 0.16, 0.24, 0.1).translate((noise(i * 7 + k) - 0.5) * across * 0.8, 0, across / 2 + 0.03), noise(i + k * 3) > 0.3 ? 0xffb860 : 0x9fd0f0), x, 0.4 + (tall - 0.8) * noise(k * 5 + i), a))
      }
      // Streets, from a long way up.
      for (let i = 0; i < (light ? 90 : 190); i++) {
        const street = i % 3 === 0, a = a0 + (street ? Math.round(noise(i + s * 7) * 5) / 5 : noise(i + s * 7)) * arc, x = (street ? noise(i * 3 + s) : Math.round(noise(i * 3 + s) * 11) / 11) - 0.5
        if (broken && Math.abs(x) < 0.3) continue
        const v = new T.Vector3(0, 0.6, 0).applyAxisAngle(new T.Vector3(1, 0, 0), a).add(new T.Vector3(x * (wide - 3), radius - 1.6 - Math.cos(a) * radius, mid - Math.sin(a) * radius))
        dots.push(...v.toArray())
        tones.push(...new T.Color(noise(i) > 0.25 ? 0xffc27a : 0xa8d0ff).toArray())
      }
      // There's no sun up there. What shows is haze, and more of it the further off it is.
      const far = s / strips
      for (const g of ground) {
        const n = g.attributes.normal, c = g.attributes.color
        for (let i = 0; i < c.count; i++) {
          const k = 0.75 + 0.35 * n.getZ(i) + 0.3 * n.getY(i)
          c.setXYZ(i, c.getX(i) * k * 1.5 + 0.012 + 0.02 * far, c.getY(i) * k * 1.6 + 0.02 + 0.035 * far, c.getZ(i) * k * 2 + 0.045 + 0.07 * far)
        }
      }
      const land = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
      mesh(ground, land, city)
      const shine = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), lights = new T.PointsMaterial({ vertexColors: true, size: 2, sizeAttenuation: false, fog: false, transparent: true })
      if (glow.length) mesh(glow, shine, city)
      city.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(dots, 3)).setAttribute('color', new T.Float32BufferAttribute(tones, 3)), lights))
      this.stretch.push({ lights, land, glow: shine, hue: new T.Color(1, 1, 1) })
    }
    // Spokes, and what's on the other end of them.
    const hub: Shape[] = []
    for (const x of [-19, 19]) lattice(hub, [x, radius - 1.6, mid], [x, radius - 1.6 - Math.cos(1.9) * radius, mid - Math.sin(1.9) * radius], 1.6, 0x333c48, 12)
    mesh(hub, paint, city)
    const stars: number[] = []
    for (let i = 0; i < 500; i++) {
      const a = noise(i) * 6.28, e = noise(i + 700) * 1.2 - 0.1
      stars.push(Math.cos(a) * Math.cos(e) * 118, Math.sin(e) * 118 + 8, Math.sin(a) * Math.cos(e) * 118)
    }
    city.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.4, 1.6, 2.2), size: 1.6, sizeAttenuation: false, fog: false })))
    // Wray, eight minutes out.
    const fleet: Shape[] = [], lamps: Shape[] = []
    for (const [x, y, z, k] of [[22, 34, -70, 1], [29, 31, -74, 0.75], [16, 38, -78, 0.7]]) {
      fleet.push(box(x, y, z, 7 * k, 1.1 * k, 1.5 * k, 0x5a6878), box(x - 1.6 * k, y + 0.9 * k, z, 1.8 * k, 0.9 * k, 1 * k, 0x6a7888), beam([x + 3 * k, y, z], [x + 5 * k, y - 0.2, z], 0.6 * k, 0x4a5868))
      for (let i = 0; i < 6; i++) lamps.push(tint(new T.BoxGeometry(0.3 * k, 0.14 * k, 0.1).translate(x - 2.6 * k + i * k, y + 0.1, z + 0.8 * k), 0xffe0a8, 1.6))
      lamps.push(tint(new T.SphereGeometry(0.42 * k, 8, 6).translate(x - 3.7 * k, y, z), 0x7fc4ff, 2))
    }
    mesh(fleet, paint, city)
    mesh(lamps, this.lit, city)
    this.add(city)

    // ---- Two guns. They're meant to point the other way. ----
    for (const s of [-1, 1]) {
      const x = s * 15, z = -h - 13, base: Shape[] = [], top: Shape[] = [], tube: Shape[] = [], hot: Shape[] = []
      base.push(drum(x, 1.6, z, 4.6, 6.4, slab, 'y', 3.6, 16), drum(x, 5, z, 3.9, 0.7, brass, 'y', 3.9, 16))
      for (let i = 0; i < 8; i++) base.push(box(x + 3.9 * Math.cos(i * 0.785), 2, z + 3.9 * Math.sin(i * 0.785), 0.5, 6, 0.5, gun, [0, -i * 0.785, 0]))
      top.push(tint(new T.SphereGeometry(3.3, 16, 8, 0, 6.3, 0, 1.6).translate(x, 5.2, z), gun), box(x, 6.6, z + 2.6, 2.4, 1.4, 1.2, slab), box(x, 5.7, z - 0.4, 7.2, 1, 3.2, slab))
      mesh([...base, ...top], paint)
      const arm = new T.Group()
      for (const b of [-1.5, 1.5]) {
        tube.push(drum(b, 0, 5.4, 0.62, 10.8, gun, 'z', 0.5, 12), drum(b, 0, 2.2, 0.95, 3.4, slab, 'z', 0.95, 12), drum(b, 0, 10.4, 0.78, 1.1, steel, 'z', 0.78, 12))
        hot.push(tint(new T.CircleGeometry(0.42, 14).translate(b, 0, 10.97), 0xffffff), box(b, 0.98, 2.2, 0.3, 0.1, 2.6, 0xffffff))
        for (let i = 0; i < 4; i++) tube.push(drum(b, 0, 4.6 + i * 1.3, 0.7, 0.24, brass, 'z', 0.7, 12))
      }
      mesh(tube, paint, arm)
      mesh(hot, this.charge, arm)
      arm.position.set(x, 6.8, z)
      // Up over the ring, at whatever's coming.
      arm.rotation.order = 'YXZ'
      arm.rotation.y = Math.PI + s * 0.3
      this.barrels.push(arm)
      this.add(arm)
    }

    // ---- The street, and the flats round it. ----
    const street: Shape[] = [box(0, -0.35, 5, 74, 0.5, fieldHeight + 26, 0x59606a)]
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) street.push(box(s * (w + 4.4), -0.09, -h + 1 + i * 3, 0.18, 0.02, 1.5, 0xa89a70))
    for (let i = 0; i < 12; i++) street.push(box(-w + 1.5 + i * 2.7, -0.09, h + 3.4, 1.5, 0.02, 0.18, 0xa89a70))
    for (const s of [-1, 1]) street.push(box(s * (w + 1), -0.06, 1, 1.9, 0.14, fieldHeight + 4, 0x6c727a))
    street.push(box(0, -0.06, h + 1, fieldWidth + 4, 0.14, 1.9, 0x6c727a))
    const pools: Shape[] = [], heads: Shape[] = []
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1, z = -h + 2 + i * 2.2, x = s * (w + 1.3)
      street.push(beam([x, 0, z], [x, 3.1, z], 0.09, dark), beam([x, 3.1, z], [x - s * 0.7, 3.3, z], 0.07, dark))
      heads.push(tint(new T.BoxGeometry(0.5, 0.07, 0.2).translate(x - s * 0.8, 3.24, z), 0xffc880, 1.8))
      const pool = tint(new T.CircleGeometry(3.4, 20).rotateX(-Math.PI / 2).translate(x + s * 0.4, 0.03, z), 0x6a4a26), c = pool.attributes.color, at = pool.attributes.position
      for (let v = 0; v < c.count; v++) if (Math.hypot(at.getX(v) - x - s * 0.4, at.getZ(v) - z) > 1) c.setXYZ(v, 0, 0, 0)
      pools.push(pool)
    }
    mesh(heads, this.lit)
    mesh(pools, new T.MeshBasicMaterial({ vertexColors: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false, fog: false }))
    mesh(street, paint)
    const raise = (made: ReturnType<typeof flats>, x: number, z: number, turn: number, hidden: (at: T.Vector3) => boolean) => {
      const g = new T.Group()
      mesh(made.solid, paint, g)
      mesh(made.shine, this.lit, g)
      g.position.set(x, -0.1, z)
      g.rotation.y = turn
      this.walls.push({ mesh: g, hidden })
      this.add(g)
    }
    raise(flats(30, 6, 210, light), w + 9, 0, -Math.PI / 2, (at) => at.x > w + 1)
    raise(flats(30, 5, 640, light), -w - 9, 0, Math.PI / 2, (at) => at.x < -w - 1)
    raise(flats(46, 5, 410, light), 0, h + 9, Math.PI, () => true)

    // ---- The back of this one: the roof line, tanks and aerials, and the big brass dial that says what it is. ----
    const back: Shape[] = [], signs: Shape[] = [], wall = -h - 0.5
    back.push(box(0, 1.6, wall - 0.4, fieldWidth + 1, 4.4, 0.8, concrete), box(0, 3.86, wall - 0.4, fieldWidth + 1.6, 0.24, 1.2, slab))
    for (let i = 0; i < 16; i++) {
      const x = -w + 1 + i * 2, on = noise(i * 5 + 2) > 0.35
      back.push(box(x, 2.9, wall + 0.02, 1.2, 1.1, 0.1, slab))
      signs.push(tint(new T.PlaneGeometry(0.9, 0.8).translate(x, 2.9, wall + 0.09), on ? (i > 5 && i < 10 ? 0x9fe0f0 : 0xffb860) : 0x141a24, on ? 0.9 : 1))
    }
    for (const x of [-12, 9.5]) back.push(drum(x, 5, wall - 1.4, 1.1, 2.2, rust, 'y', 1.1, 12), drum(x, 6.2, wall - 1.4, 1.2, 0.3, slab, 'y', 0.3, 12))
    for (const [x, y] of [[-5, 3.2], [5.5, 2.4], [13.5, 3.4]]) back.push(beam([x, 3.9, wall - 0.8], [x, 3.9 + y, wall - 0.8], 0.08, steel), box(x, 3.5 + y, wall - 0.8, 1.2, 0.05, 0.05, steel), box(x, 3.1 + y, wall - 0.8, 0.8, 0.05, 0.05, steel))
    back.push(tint(new T.TorusGeometry(1.15, 0.13, 6, 24).translate(0, 5.3, wall - 0.3), brass), drum(0, 5.3, wall - 0.34, 1.1, 0.08, dark, 'z', 1.1, 24), box(0, 4.1, wall - 0.3, 0.4, 0.5, 0.2, brass))
    for (let i = 0; i < 12; i++) signs.push(tint(new T.BoxGeometry(0.06, 0.24, 0.04).translate(0, 0.88, 0).rotateZ(i * 0.5236).translate(0, 5.3, wall - 0.26), 0xffd890, 1.4))
    const north = new T.Group()
    mesh(back, paint, north)
    mesh(signs, this.lit, north)
    this.add(north)
    this.walls.push({ mesh: north, hidden: (at) => at.z < -h + 1 })

    // ---- Rugs. ----
    const rugs: Shape[] = []
    for (const [i, [l, a, r, b]] of homes.entries()) {
      const y = i < 2 ? 1.92 : 0.96, cx = (l + r + 1) / 2 - w, cz = ((a + b + 1) / 2 - h) * flip
      for (const [k, s] of [1, 0.82, 0.5].entries()) rugs.push(box(cx, y + 0.012 + k * 0.004, cz, (i < 2 ? 3 : 2.6) * s, 0.012, 1.3 * s, cloth[(i * 2 + k * 3) % 6]))
    }
    mesh(rugs, this.seen)
    // Who's in, from outside.
    const panes: Shape[] = [], frames: Shape[] = [], shut = new Set(t.field?.doors)
    for (const [i, [l, a, r, b]] of [...homes, shop].entries()) {
      const y = i < 2 ? 1.92 : i < 4 ? 0.96 : 0
      for (const [row, s] of [[a - 1, -1], [b + 1, 1]]) for (let x = l; x <= r; x += 2) {
        if (row < 0 || shut.has(row * fieldWidth + x) || shut.has(row * fieldWidth + x + 1)) continue
        const px = x + 1 - w, pz = (row + 0.5 - h) * flip + s * flip * 0.51, on = noise(x * 7 + row) > 0.2
        frames.push(box(px, y + 0.5, pz, 0.92, 0.56, 0.06, 0xd8c8a4), box(px, y + 0.2, pz + s * flip * 0.08, 1, 0.09, 0.2, wood))
        if (!light) for (let k = 0; k < 4; k++) frames.push(tint(new T.IcosahedronGeometry(0.09, 0).translate(px - 0.36 + k * 0.24, y + 0.29, pz + s * flip * 0.09), k % 2 ? leaf : cloth[(x + k) % 6]))
        panes.push(tint(new T.BoxGeometry(0.76, 0.42, 0.03).translate(px, y + 0.51, pz + s * flip * 0.03), on ? 0xffa850 : 0x1c2430, on ? 0.9 : 1), tint(new T.BoxGeometry(0.03, 0.42, 0.04).translate(px, y + 0.51, pz + s * flip * 0.035), 0x5a4a34))
      }
    }
    mesh(frames, this.seen)
    mesh(panes, this.lit)

    // ---- Washing and lamps, over the yard. ----
    const lines: Shape[] = [], bulbs: Shape[] = []
    for (let k = 0; k < 5; k++) {
      const z = (-h + 8.5 + k * 1.25) * flip, y0 = 2.9 + 0.8 * noise(k), y1 = 2.9 + 0.8 * noise(k + 9), at = (u: number): T.Vector3Tuple => [-5 + 10 * u, y0 + (y1 - y0) * u - 0.7 * Math.sin(Math.PI * u), z + (noise(k + 4) - 0.5) * u]
      for (let i = 0; i < 12; i++) {
        lines.push(beam(at(i / 12), at((i + 1) / 12), 0.02, dark))
        const [x, y, zz] = at((i + 0.5) / 12), n = noise(k * 13 + i)
        if (k % 2) bulbs.push(tint(new T.SphereGeometry(0.08, 7, 5).translate(x, y - 0.14, zz), i % 3 ? 0xffb860 : 0x6fd8d0, 1.3))
        else if (n > 0.25) lines.push(box(x, y - 0.32, zz, 0.42 + 0.2 * n, 0.44 + 0.3 * noise(i + k), 0.03, cloth[Math.floor(n * 6)], [0, 0, 0.05 * (n - 0.5)]))
      }
    }
    for (const x of [-5, 5]) for (let k = 0; k < 5; k++) lines.push(beam([x, 1, (-h + 8.5 + k * 1.25) * flip], [x, 3.8, (-h + 8.5 + k * 1.25) * flip], 0.06, wood))
    mesh(lines, paint, this.over)
    mesh(bulbs, this.lit, this.over)
    this.add(this.over)

    // ---- The west stairs: a cage somebody bolted on afterwards, props, and a lot of red tape. ----
    const weak = setPieces.city.weak.tiles, rows = [...new Set(weak.map(([, y]) => y))]
    this.cells = weak.map(([x, y]) => ({ x: x + 0.5 - w, y: (y + 0.5 - h) * flip, row: rows.indexOf(y) }))
    const z0 = 4 - h, z1 = 9 - h, bars: Shape[] = []
    for (const x of [-w - 0.12, 5.05 - w]) for (const z of [z0, z1]) bars.push(beam([x, -0.1, z * flip], [x, 3.7, z * flip], 0.13, brass))
    for (const z of [z0, z1]) bars.push(beam([-w - 0.12, 3.6, z * flip], [5.05 - w, 3.6, z * flip], 0.1, brass))
    for (const x of [-w - 0.12, 5.05 - w]) bars.push(beam([x, 3.6, z0 * flip], [x, 3.6, z1 * flip], 0.1, brass))
    bars.push(beam([-w - 0.14, 0, z0 * flip], [-w - 0.14, 3.5, z1 * flip], 0.08, rust), beam([-w - 0.14, 3.5, z0 * flip], [-w - 0.14, 0, z1 * flip], 0.08, rust))
    // Props that weren't on the drawings.
    for (const z of [5, 7]) bars.push(beam([-w - 2.6, -0.1, (z - h) * flip], [-w - 0.1, 1.7, (z - h) * flip], 0.16, wood), box(-w - 2.6, 0.02, (z - h) * flip, 0.6, 0.12, 0.6, wood))
    for (let i = 0; i < 9; i++) bars.push(box(-w + 0.3 + i * 0.56, 2.95 - 0.1 * Math.sin(i / 8 * 3.14), z1 * flip, 0.34, 0.09, 0.02, i % 2 ? 0xe0d8c8 : 0xc03a28))
    mesh(bars, paint, this.frame)
    this.frame.position.set(-w, 0, 0)
    for (const c of this.frame.children) c.position.x = w
    this.add(this.frame)
    this.slabs = new T.InstancedMesh(new T.BoxGeometry(0.98, 0.18, 0.98), new T.MeshLambertMaterial({ color: 0x6c6a66 }), this.cells.length)
    this.slabs.visible = false
    this.add(this.slabs)
    const mess: Shape[] = []
    for (let i = 0; i < (light ? 60 : 120); i++) {
      const x = noise(i + 3) * 5 - w, z = (4 + 5 * noise(i + 50) - h) * flip, high = 0.55 * Math.sin(Math.PI * (x + w) / 5) * noise(i + 90), s = 0.2 + 0.6 * noise(i + 20) ** 2
      mess.push(box(x, high, z, s * 1.4, s * 0.4, s, [slab, concrete, 0x6c6a66, rust][i % 4], [noise(i) * 1.4 - 0.7, noise(i + 9) * 6, noise(i + 12) * 1.4 - 0.7]))
    }
    for (let i = 0; i < 9; i++) mess.push(beam([noise(i) * 5 - w, 0.1, (4 + 5 * noise(i + 5) - h) * flip], [noise(i + 11) * 5 - w, 0.3 + noise(i + 2), (4 + 5 * noise(i + 15) - h) * flip], 0.07, i % 2 ? brass : rust))
    mesh(mess, paint, this.heap)
    this.add(this.heap)
    this.dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array((light ? 60 : 160) * 3), 3)), new T.PointsMaterial({ color: 0x9a9288, size: 0.9, transparent: true, opacity: 0, depthWrite: false }))
    this.add(this.dust, this.things)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.paint(0, false)
  }
  tell(t: Tactical, now: number) {
    const fell = t.rupture?.state === 'gone', out = this.out || unkeyed(t)
    if (out !== this.out) this.went[0] = this.started ? now : -1e9
    if (fell !== this.fell) this.went[1] = this.started ? now : -1e9
    this.out = out
    this.fell = fell
    this.started = true
    const mine = t.cover.filter((p) => isFitting(t, p)), key = mine.join()
    if (key === this.key) return
    this.key = key
    for (const m of this.things.children as T.Mesh[]) m.geometry.dispose()
    this.things.clear()
    if (!mine.length) return
    const parts = mine.flatMap((p) => fitting(p, p % fieldWidth + 0.5 - fieldWidth / 2, Math.floor(p / fieldWidth) + 0.5 - fieldHeight / 2, heightAt(t.field, p), this.light)), m = new T.Mesh(mergeGeometries(parts)!, this.seen)
    for (const g of parts) g.dispose()
    m.castShadow = m.receiveShadow = !this.light
    m.frustumCulled = false
    this.things.add(m)
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0, since = (i: number) => (animate ? (now - this.went[i]) / 1000 : 99)
    // The power goes back where it came from, one stretch at a time.
    const back = this.out ? since(0) - 1.6 : -1
    this.stretch.forEach(({ lights, land, glow, hue }, i) => {
      const age = back - i * 0.26, on = age > 0 ? (age < 0.5 && animate && noise(Math.floor(age * 22) + i * 7) > 0.55 ? 0.35 : 1) : i < 2 ? 0.55 : i % 4 === 3 ? 0.3 : 0.07
      lights.opacity = Math.min(1, on)
      hue.setScalar(on * (age > 0 ? 1.15 + 0.9 * Math.exp(-age * 1.6) : 1))
      lights.color.copy(hue)
      glow.color.copy(hue)
      land.color.setScalar(0.8 + 0.5 * on)
    })
    const down = this.out ? Math.min(1, Math.max(0, since(0) - 0.35) / 2.4) : 0, k = down * down * (3 - 2 * down)
    for (const arm of this.barrels) arm.rotation.x = -0.72 + 0.84 * k + (down === 1 && animate ? 0.03 * Math.exp(-(since(0) - 2.75) * 3) * Math.sin(since(0) * 14) : 0)
    this.charge.color.setHex(0xff3a20).multiplyScalar(this.out ? Math.max(0.05, 1.6 * (1 - down * 1.6)) : 1.5 + 0.7 * Math.sin(s * 3.2))
    // And there go the stairs.
    const age = this.fell ? since(1) - 0.5 : -9
    this.frame.visible = age < 2.4
    this.frame.rotation.z = 0.2 * Math.max(0, age - 0.15) ** 2.2
    this.frame.position.y = -1.3 * Math.max(0, age - 0.5) ** 2
    this.heap.visible = age > 0.55
    this.slabs.visible = age > -0.6 && age < 1.6
    if (this.slabs.visible) {
      this.cells.forEach(({ x, y, row }, i) => {
        // From the bottom up.
        const fall = Math.max(0, age - 0.1 * (4 - row) - 0.18 * noise(i))
        this.peg.position.set(x, Math.max(0.1, [1.83, 1.83, 1.5, 1.05, 0.87][row] - 5.5 * fall * fall), y)
        this.peg.rotation.set(fall * (noise(i + 5) - 0.5) * 3, 0, fall * (noise(i + 9) - 0.5) * 3)
        this.peg.updateMatrix()
        this.slabs.setMatrixAt(i, this.peg.matrix)
      })
      this.slabs.instanceMatrix.needsUpdate = true
    }
    this.dust.visible = animate && age > 0.4 && age < 6
    if (this.dust.visible) {
      const u = (age - 0.4) / 5.6, at = this.dust.geometry.attributes.position as T.BufferAttribute, w = fieldWidth / 2, h = fieldHeight / 2, z = this.cells[12].y
      for (let i = 0; i < at.count; i++) {
        const a = noise(i) * 6.28, r = (1.5 + 5 * noise(i + 30)) * (1 - Math.exp(-u * 5))
        at.setXYZ(i, Math.min(h * 2, 2.5 - w + Math.cos(a) * r), 0.2 + 2.6 * noise(i + 60) * (1 - Math.exp(-u * 4)), z + Math.sin(a) * r)
      }
      at.needsUpdate = true
      this.dust.material.opacity = 0.3 * (1 - u) ** 1.5
      this.dust.material.size = 0.7 + 1.6 * u
    }
  }
  cut(_off: boolean, _now: number) {}
  // Once more, for the camera.
  relight(now: number) {
    if (this.fell) this.went[1] = now
    else if (this.out) this.went[0] = now
  }
  duck(lens?: T.Vector3) {
    this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.7 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
  }
}
