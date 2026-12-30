import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { siteFinish, siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import { atVow } from './order.ts'
import { noise } from './particles.ts'
import { beam, boulder, box, drum, tint, trunk, worked, type Shape } from './shapes.ts'
import { dirt } from './surfaces.ts'
import { spotted, type Tactical } from './tactics.ts'

// Captain Orrun's yard, on what's left of Palisade, at night. A fence of whole trees, a house, a bunkhouse, a
// smithy, a boat that's always ready to go, and in the middle of it a dead tree with a lamp for each of them.
export const palisade: Country = {
  name: 'palisade', ground: 0x6e5a66, rock: 0x6e5a66, soil: 0x241c2c, stone: 0x4e444e, stain: [1, 0.93, 1.08], relief: 'dunes', wind: 0, clad: 0x5c3a2a, trim: 0xc0903c, marks: [], masts: [],
  lamp: 0xffa850, sky: [0x2a1838, 0x07060e, 0xb05ac0], low: { sun: 0xc8b4ff, power: 3.4, from: [7, 9, -5], fill: 0x7468a4, haze: 0x140e20, disc: [0.5, 0.5, -0.7] },
}
const timber = 0x5c3a2a, oak = 0x80543a, plank = 0x6a4432, stone = 0x6a6068, iron = 0x4c4a50, dark = 0x1a1418, brass = 0xc0903c, red = 0xa03426, bone = 0xd8cbaa, bark = 0x40343a, slate = 0x3a3448, straw = 0xa88a50
const dyes = [red, 0xc88a30, 0x2f5f5c, bone, 0x6a2a3c]
const amber = 0xffa850

// Which of the three you're in, if you're in one. The house has the study upstairs.
type Hall = { l: number; a: number; r: number; b: number }
const halls: Hall[] = [{ l: 9, a: 0, r: 21, b: 8 }, { l: 6, a: 13, r: 12, b: 18 }, { l: 23, a: 12, r: 29, b: 17 }]
const col = (p: number) => p % fieldWidth, row = (p: number) => Math.floor(p / fieldWidth)
const hallOf = (p: number) => halls.findIndex(({ l, a, r, b }) => col(p) >= l && col(p) <= r && row(p) >= a && row(p) <= b)
const fence = (p: number) => col(p) === 4 && row(p) < 19 || row(p) === 19 && col(p) >= 4
export const tree = (p: number) => (col(p) === 15 || col(p) === 16) && (row(p) === 12 || row(p) === 13)
export const isTimber = (t: Tactical, p: number) => atVow(t) && t.cover.includes(p) && !t.walls.includes(p) && !t.field!.tanks.includes(p) && !t.field!.doors.includes(p)
// Lamps on poles, and where the light through a window lands.
export const yardLamps: [x: number, y: number, power: number][] = [[15.5, 12.5, 3.4], [16.2, 18, 1.7], [19.8, 18, 1.7], [18, 20.6, 1.9], [4, 21, 0.9], [11, 9.6, 1.5], [18.5, 9.5, 1.4], [23.2, 4.8, 1.3], [29.4, 5.5, 1.5], [22, 14, 1.1], [13.2, 15.6, 1.1], [30, 11, 0.8], [8, 11, 1]]
const poles: [number, number][] = [[11, 9.4], [23.4, 4.4], [8, 10.6], [30.4, 11]]

function thing(t: Tactical, p: number, x: number, z: number, y: number) {
  const n = noise(p * 7 + 3), v = noise(p * 11 + 5), one: Shape[] = [], h = hallOf(p), dye = dyes[Math.floor(v * 5)]
  if (tree(p)) return one
  const barrel = (dx: number, dz: number, s = 1) => one.push(drum(dx, 0.4 * s, dz, 0.27 * s, 0.8 * s, oak, 'y', 0.27 * s, 10), drum(dx, 0.2 * s, dz, 0.295 * s, 0.05, iron, 'y', 0.295 * s, 10), drum(dx, 0.62 * s, dz, 0.295 * s, 0.05, iron, 'y', 0.295 * s, 10))
  if (p === t.order?.fire) {
    // Where he burns things.
    one.push(drum(0, 0.1, 0, 0.34, 0.2, stone, 'y', 0.4, 10), drum(0, 0.42, 0, 0.1, 0.5, iron, 'y', 0.1, 8), drum(0, 0.7, 0, 0.2, 0.24, iron, 'y', 0.44, 12), drum(0, 0.83, 0, 0.46, 0.05, brass, 'y', 0.46, 12))
  } else if (h === 0 && y > 0) {
    if (n < 0.45) {
      // The desk, and everything he's ever been sent.
      one.push(box(0, 0.6, 0, 0.98, 0.08, 0.74, oak), box(-0.3, 0.3, 0, 0.3, 0.6, 0.66, timber), box(0.34, 0.3, 0, 0.1, 0.6, 0.66, timber), box(0.05, 0.66, 0.05, 0.36, 0.02, 0.28, bone, [0, 0.3, 0]), box(-0.28, 0.7, -0.14, 0.24, 0.12, 0.3, 0x7a5a44), drum(0.36, 0.74, -0.2, 0.05, 0.18, brass, 'y', 0.07, 7))
    } else {
      one.push(box(0, 0.6, 0, 0.96, 1.2, 0.42, timber))
      for (let s = 0; s < 3; s++) for (let i = 0; i < 5; i++) one.push(box(-0.36 + i * 0.18, 0.24 + s * 0.38, 0.2, 0.13, 0.2 + 0.1 * noise(p + i * 3 + s), 0.1, [0x7a3a30, 0x5a5a44, 0x6a5a78, bone, 0x3a4a52][Math.floor(noise(p * 3 + i + s * 7) * 5)]))
    }
  } else if (h === 0) {
    if (n < 0.35) {
      // A chest with somebody's coat on it.
      one.push(box(0, 0.28, 0, 0.92, 0.56, 0.6, timber), drum(0, 0.56, 0, 0.3, 0.92, oak, 'x', 0.3, 10), box(0, 0.4, 0.31, 0.14, 0.18, 0.04, brass))
      for (const s of [-0.34, 0.34]) one.push(drum(s, 0.56, 0, 0.315, 0.07, iron, 'x', 0.315, 10), box(s, 0.28, 0, 0.07, 0.57, 0.62, iron))
      one.push(box(0.1, 0.87, 0.06, 0.5, 0.05, 0.56, dye, [0.06, 0.3, 0]))
    } else if (n < 0.7) {
      one.push(box(0, 0.62, 0, 0.98, 0.09, 0.9, oak))
      for (const a of [-0.38, 0.38]) for (const b of [-0.34, 0.34]) one.push(box(a, 0.3, b, 0.1, 0.6, 0.1, timber))
      one.push(drum(-0.2, 0.75, 0.1, 0.07, 0.16, brass, 'y', 0.09, 8), drum(0.2, 0.69, -0.12, 0.16, 0.04, bone, 'y', 0.18, 10), box(0.2, 0.75, -0.12, 0.15, 0.09, 0.11, 0x8a4a28, [0, v * 6, 0]), box(0.1, 0.68, 0.3, 0.4, 0.02, 0.05, 0xa8b0b8, [0, 0.4, 0]))
    } else {
      // Regimental, all of it.
      one.push(box(0, 0.12, 0, 0.7, 0.24, 0.7, stone), beam([0, 0.2, 0], [0, 1.4, 0], 0.08, timber), box(0, 0.92, 0, 0.56, 0.6, 0.34, dye), box(0, 1.18, 0, 0.84, 0.18, 0.38, iron), drum(0, 1.44, 0, 0.17, 0.28, iron, 'y', 0.13, 8), box(0, 1.45, 0.15, 0.24, 0.05, 0.05, dark))
    }
  } else if (h === 1) {
    // Two to a bunk, and what they had on last.
    for (const a of [-0.45, 0.45]) for (const b of [-0.4, 0.4]) one.push(box(a, 0.6, b, 0.09, 1.2, 0.09, timber))
    for (const [k, s] of [0.28, 0.86].entries()) one.push(box(0, s, 0, 0.94, 0.08, 0.84, oak), box(0, s + 0.09, 0, 0.86, 0.1, 0.76, k ? dye : 0x7a7060), box(-0.3, s + 0.17, 0, 0.2, 0.09, 0.5, bone))
    if (n > 0.5) one.push(box(0.42, 0.14, 0.52, 0.14, 0.28, 0.16, dark), box(0.22, 0.14, 0.52, 0.14, 0.28, 0.16, dark))
  } else if (h === 2) {
    if (n < 0.4) one.push(drum(0, 0.24, 0, 0.34, 0.48, bark, 'y', 0.3, 9), box(0, 0.58, 0, 0.62, 0.2, 0.3, iron), tint(new T.ConeGeometry(0.13, 0.36, 6).rotateZ(1.57).translate(-0.46, 0.6, 0), iron), box(0, 0.7, 0, 0.7, 0.06, 0.34, 0x8a8c94), box(0.3, 0.28, 0.34, 0.08, 0.56, 0.08, oak, [0.3, 0, 0]), box(0.3, 0.56, 0.42, 0.14, 0.13, 0.24, iron))
    else if (n < 0.7) {
      one.push(box(0, 0.12, 0, 0.96, 0.24, 0.6, timber), box(0, 1, -0.14, 0.96, 0.1, 0.12, timber))
      for (const s of [-0.44, 0.44]) one.push(box(s, 0.55, -0.14, 0.08, 1.1, 0.12, timber))
      for (let i = 0; i < 5; i++) one.push(beam([-0.34 + i * 0.17, 0.2, 0.16], [-0.34 + i * 0.17, 1.4, -0.1], 0.045, i % 2 ? oak : iron), i % 2 ? tint(new T.ConeGeometry(0.06, 0.26, 4).translate(-0.34 + i * 0.17, 1.5, -0.12), 0xa8b0b8) : box(-0.34 + i * 0.17, 1.34, -0.1, 0.05, 0.22, 0.2, 0xa8b0b8))
    } else one.push(box(0, 0.34, 0, 0.9, 0.68, 0.74, stone), box(0, 0.7, 0, 0.98, 0.08, 0.82, iron), drum(0.1, 0.84, 0, 0.1, 0.24, brass, 'y', 0.16, 8), box(-0.26, 0.78, 0.1, 0.34, 0.06, 0.12, 0xa8b0b8, [0, 0.4, 0]))
  } else if (col(p) < 4 || row(p) > 19) {
    // Outside. Stumps, mostly. They had to get the fence from somewhere.
    if (n < 0.5) one.push(trunk(0, 0, 0.36, 0.52, bark, 0xa8845a, p, 16))
    else one.push(boulder(0, 0.3, 0, 0.55, 0.85, stone, p), boulder(0.42, 0.12, 0.28, 0.27, 0.9, 0x5a525c, p + 5))
  } else if (n < 0.3) {
    // Firewood.
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r > 2 ? 1 : 0); i++) { const s = 0.115 + 0.02 * noise(p + i + r * 5); one.push(drum(0, 0.13 + r * 0.21, -0.33 + i * 0.22 + (r % 2) * 0.05, s, 0.86, r % 2 ? bark : oak, 'x', s, 7), drum(0, 0.13 + r * 0.21, -0.33 + i * 0.22 + (r % 2) * 0.05, s * 0.8, 0.88, 0xa8845a, 'x', s * 0.8, 6)) }
    for (const s of [-0.36, 0.36]) one.push(box(s, 0.46, -0.48, 0.07, 0.92, 0.07, timber), box(s, 0.46, 0.46, 0.07, 0.92, 0.07, timber))
  } else if (n < 0.52) {
    barrel(-0.22, -0.16)
    barrel(0.24, 0.02, 0.9)
    barrel(-0.08, 0.32, 0.7)
  } else if (n < 0.72) {
    one.push(box(0, 0.36, 0, 0.9, 0.72, 0.8, timber), box(0, 0.75, 0, 0.98, 0.08, 0.88, oak))
    for (const s of [-1, 1]) one.push(box(s * 0.3, 0.36, 0, 0.08, 0.74, 0.86, iron), box(0, 0.36, s * 0.42, 0.1, 0.86, 0.04, oak, [0, 0, 0.9]))
    if (v > 0.4) one.push(box(0.05, 0.93, 0, 0.6, 0.3, 0.5, dye, [0, v, 0]))
  } else if (n < 0.86) {
    // A cart with one good wheel.
    one.push(box(0, 0.5, 0, 0.98, 0.1, 0.72, oak, [0, 0, 0.1]), box(0, 0.68, 0.35, 0.98, 0.3, 0.05, timber, [0, 0, 0.1]), box(0, 0.68, -0.35, 0.98, 0.3, 0.05, timber, [0, 0, 0.1]))
    for (const s of [-1, 1]) one.push(tint(new T.TorusGeometry(0.32, 0.05, 5, 14).translate(0.12, 0.34, s * 0.45), iron), box(0.12, 0.34, s * 0.45, 0.6, 0.06, 0.04, oak), box(0.12, 0.34, s * 0.45, 0.06, 0.6, 0.04, oak))
    one.push(box(-0.1, 0.72, 0, 0.6, 0.3, 0.56, straw, [0.1, 0.3, 0.1]))
  } else for (const [a, b, s] of [[0, 0, 1], [0.1, 0.05, 0.8]]) one.push(box(a, (s === 1 ? 0.22 : 0.62), b, 0.92 * s, 0.42, 0.72 * s, straw, [0, s * 0.3 + n, 0]), box(a, (s === 1 ? 0.22 : 0.62), b, 0.1, 0.44, 0.74 * s, timber, [0, s * 0.3 + n, 0]))
  const turn = Math.floor(noise(p * 3 + 1) * 4) * Math.PI / 2 + (h < 0 ? (v - 0.5) * 0.4 : 0)
  for (const g of one) g.rotateY(turn).translate(x, y, z)
  return one
}

export class Palisade extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private warm = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private torch = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private burn = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private jets = new T.MeshBasicMaterial({ color: 0, fog: false })
  private alarm = new T.MeshBasicMaterial({ color: 0, fog: false })
  private seen: T.MeshStandardMaterial
  private things = new T.Group()
  private fire = new T.Group()
  private boat = new T.Group()
  private flakes: T.InstancedMesh
  private stakes: T.InstancedMesh
  private planks: T.InstancedMesh
  private roofs: T.Group[] = []
  private arch = new T.Group()
  private near: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private known = [true, false, false]
  private key = ''
  private state = 'quiet'
  private paper = 'his'
  private heat = 0
  private away = -1e9
  private left = false
  private woken = false
  private started = false
  private peg = new T.Object3D()
  private light: boolean
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    this.light = light
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      const m = new T.Mesh(parts.length ? mergeGeometries(parts)! : new T.BufferGeometry(), material)
      for (const g of parts) g.dispose()
      to.add(m)
      return m
    }
    const w = fieldWidth / 2, h = fieldHeight / 2, at = (p: number): [number, number] => [col(p) + 0.5 - w, row(p) + 0.5 - h]
    this.seen = new T.MeshStandardMaterial({ color: 0xb8b0b0, vertexColors: true, roughness: 0.88, side: T.DoubleSide })
    this.seen.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, siteUniforms, { dirt: { value: dirt() } })
      shader.vertexShader = siteVertex(shader.vertexShader)
      shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)), true)
        .replace('#include <common>', '#include <common>\nuniform sampler2D dirt;')
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 lie=vSite.xz*1.1+vSite.y*vec2(.9,1.3);
diffuseColor.rgb*=(.7+.45*texture2D(dirt,lie*1.7).g)*(.8+.3*texture2D(dirt,lie*.31).r);`)
    }
    this.seen.customProgramCacheKey = () => 'palisade'
    worked(this.seen, '')

    // ---- The ground, going on as far as you can see. The yard's the top of a hill. ----
    const many = light ? 46 : 74, g = new T.PlaneGeometry(150, 130, many, many).rotateX(-Math.PI / 2), pos = g.attributes.position, shade = new Float32Array(pos.count * 3), c = new T.Color(), low = new T.Color(0x3a2e40), high = new T.Color(0x5e4e60)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), dx = Math.max(0, Math.abs(x) - w), dz = Math.max(0, Math.abs(z) - h), d = Math.hypot(dx, dz)
      const wave = Math.sin(x * 0.21 + 1) * 0.7 + Math.sin(z * 0.27 + x * 0.09) * 0.8 + 0.5 * (noise(i * 3) - 0.5)
      pos.setY(i, d < 26 ? -0.8 : Math.min(4, (d - 26) * 0.3) + wave * 0.5 - 0.8)
      c.copy(low).lerp(high, 0.5 + 0.4 * wave).multiplyScalar((0.8 + 0.3 * noise(i * 7)) * (1 - 0.6 * Math.min(1, d / 46))).toArray(shade, i * 3)
    }
    g.deleteAttribute('uv')
    g.setAttribute('color', new T.BufferAttribute(shade, 3))
    const flat = g.toNonIndexed()
    flat.computeVertexNormals()
    mesh([flat as Shape], paint)
    const out: Shape[] = [], shine: Shape[] = []
    // What the guns left of the town. A few of them have moved back.
    for (let i = 0; i < 46; i++) {
      const a = noise(i + 11) * 6.283, r = 32 + 20 * noise(i + 50), x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r, tall = 1.5 + 7 * noise(i + 90) ** 2, wide = 1.4 + 2 * noise(i + 4)
      if (z > 24) continue
      out.push(box(x, tall / 2 - 1, z, wide, tall + 2, wide, i % 2 ? 0x2c2430 : 0x342a34, [0, a, 0.08 * (noise(i) - 0.5)]))
      out.push(tint(new T.ConeGeometry(wide * 0.6, 1.5 + 2 * noise(i + 5), 3).scale(1, 1, 0.4).rotateY(a).translate(x, tall, z), 0x2c2430))
      if (noise(i + 31) > 0.55) for (let k = 0; k < 2; k++) shine.push(tint(new T.SphereGeometry(0.11, 5, 4).translate(x - Math.cos(a) * wide * 0.8, tall * (0.2 + 0.35 * k), z - Math.sin(a) * wide * 0.8 + k * 0.7), amber, 1.4))
    }
    // Stumps down the hill, and a few trees they couldn't use.
    for (let i = 0; i < (light ? 40 : 90); i++) {
      const a = noise(i + 3) * 6.283, k = noise(i + 71), x = Math.cos(a) * (w + 2 + 13 * k), z = Math.sin(a) * (h + 2 + 11 * k), y = 0
      if (Math.abs(x) < w + 0.8 && Math.abs(z) < h + 0.8 || x > w && Math.abs(z + 6) < 5 || x < -w && Math.abs(z - 9) < 4) continue
      if (z < 0 && x > -w + 4 && z > -h - 4) continue
      if (i % 5) out.push(trunk(x, z, 0.3, 0.36 + 0.3 * k, bark, 0x8a6a4c, i, light ? 8 : 14))
      else {
        const tip: T.Vector3Tuple = [x + (k - 0.5), y + 3.4 + 2 * k, z]
        const base = new T.Vector3(x, y - 0.2, z), top = new T.Vector3(...tip), sway = (u: number) => base.clone().lerp(top, u).add(new T.Vector3(0.14 * Math.sin(u * 5 + i), 0, 0.14 * Math.cos(u * 4 + i)))
        // Bent, forked and dead, and no two the same.
        for (let u = 0; u < 4; u++) out.push(tint(limb(sway(u / 4), sway((u + 1) / 4), 0.2 - u * 0.04, 0.16 - u * 0.04, light ? 5 : 7), bark, 0.8 + 0.3 * noise(i + u)))
        for (let b = 0; b < 6; b++) {
          const from = sway(0.35 + b * 0.1), a = b * 2.3 + i, mid = from.clone().add(new T.Vector3(Math.cos(a) * 0.75, 0.4, Math.sin(a) * 0.75)), end = mid.clone().add(new T.Vector3(Math.cos(a + 0.5) * 0.5, 0.6, Math.sin(a + 0.5) * 0.5)), other = mid.clone().add(new T.Vector3(Math.cos(a - 0.7) * 0.55, 0.15, Math.sin(a - 0.7) * 0.55))
          out.push(tint(limb(from, mid, 0.07, 0.045, 4), bark), tint(limb(mid, end, 0.045, 0.012, 3), bark), tint(limb(mid, other, 0.035, 0.01, 3), bark))
        }
      }
    }
    // The way in to the front gate.
    for (let i = 0; i < 16; i++) for (const s of [-0.8, 0.8]) out.push(box(2 + s + 0.2 * Math.sin(i), 0.02, h + 0.6 + i * 1.1, 0.34, 0.06, 1.2, 0x2c2230))

    // ---- The fence. Whole trees, sharpened, and it goes on round the back of the house. ----
    const stake = (x: number, z: number, high: number, k: number): Shape[] => {
      const r = 0.17 + 0.03 * noise(k), lean = 0.05 * (noise(k + 9) - 0.5), one = [drum(0, high / 2, 0, r, high, noise(k + 2) > 0.5 ? timber : 0x4e3328, 'y', r * 0.94, 7), tint(new T.ConeGeometry(r * 0.94, 0.42, 7).translate(0, high + 0.21, 0), oak)]
      return one.map((s) => s.rotateZ(lean).rotateX(lean).translate(x, 0, z))
    }
    const solid = t.walls.filter((p) => !t.field!.doors.includes(p)), stakes = solid.filter(fence), planks = solid.filter((p) => !fence(p)), lofty = new Set(planks.filter((p) => [-1, 1, -fieldWidth, fieldWidth].some((d) => heightAt(t.field, p + d) > 0.5 && !t.field!.steps.includes(p + d))))
    const inner: Shape[] = []
    for (const p of stakes) {
      const [x, z] = at(p), across = row(p) === 19
      for (const k of [-1, 0, 1]) inner.push(...stake(x + (across ? k * 0.33 : 0.05 * k), z + (across ? 0.05 * k : k * 0.33), 0.86 + 0.14 * noise(p * 3 + k), p * 3 + k))
      inner.push(box(x, 0.5, z + (across ? 0.2 : 0), across ? 1 : 0.1, 0.12, across ? 0.1 : 1, oak), box(x + (across ? 0 : 0.2), 0.5, z, across ? 1 : 0.1, 0.1, across ? 0.1 : 1, iron))
    }
    // Where a shell came through it. They've been meaning to see to that.
    for (const [x, z, a] of [[-11.9, -8.4, 1.2], [-11.2, -7.6, 1.9], [-12.4, -7.9, 0.6]]) inner.push(drum(0, 0, 0, 0.15, 1.6, timber, 'x', 0.17, 7).rotateY(a).translate(x, 0.14, z))
    const back: Shape[] = []
    for (let i = 0; i < 82; i++) back.push(...stake(-11.5 + i * 0.36, -h - 3.6 + 0.2 * Math.sin(i * 0.3), 2.3 + 0.35 * noise(i), i + 700))
    for (let i = 0; i < 10; i++) back.push(...stake(-11.5, -h - 3.4 + i * 0.35, 2.3 + 0.3 * noise(i), i + 900))
    for (let i = 0; i < 11; i++) back.push(...stake(w + 0.2 + i * 0.36, 8.5 + i * 0.06, 2.1 + 0.3 * noise(i), i + 800))
    back.push(box(3.2, 1.6, -h - 3.4, 29.4, 0.14, 0.12, oak))
    mesh(back, paint)

    // ---- Walls: a stone foot, planks, and a rail along the top. ----
    const isWall = new Set(planks)
    for (const p of planks) {
      const [x, z] = at(p), top = lofty.has(p) ? 1.5 : 0.86
      inner.push(box(x, 0.12, z, 1.02, 0.24, 1.02, stone), box(x, top / 2 + 0.1, z, 0.94, top - 0.2, 0.94, plank), box(x, top, z, 1.04, 0.12, 1.04, timber))
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = p + dx + dz * fieldWidth
        if (isWall.has(q) || col(p) + dx < 0 || col(p) + dx >= fieldWidth || row(p) + dz < 0) continue
        const turn = Math.atan2(dx, dz), face: Shape[] = []
        for (const s of [-0.33, 0, 0.33]) face.push(box(s, top / 2 + 0.1, 0.48, 0.3, top - 0.26, 0.04, noise(p * 5 + s * 9) > 0.5 ? 0x744c38 : 0x62402f))
        face.push(box(-0.49, top / 2, 0.5, 0.09, top, 0.07, oak))
        const lamp = noise(p * 13 + dx + dz * 2) > 0.86
        if (lamp) face.push(box(0, 0.7, 0.56, 0.05, 0.05, 0.14, iron)), shine.push(box(0, 0.6, 0.62, 0.11, 0.16, 0.11, amber).rotateY(turn).translate(x, 0, z))
        for (const s of face) inner.push(s.rotateY(turn).translate(x, 0, z))
      }
    }
    // The front of the landing upstairs.
    for (let p = 0; p < fieldWidth * fieldHeight; p++) {
      const y = heightAt(t.field, p), [x, z] = at(p)
      if (y < 0.9 || t.field!.steps.includes(p) || isWall.has(p)) continue
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = p + dx + dz * fieldWidth
        if (row(p) + dz < 0 || heightAt(t.field, q) >= y || t.field!.steps.includes(q) || isWall.has(q)) continue
        const turn = Math.atan2(dx, dz), face = [box(0, 0.86, 0.47, 1.02, 0.2, 0.1, oak), box(-0.42, 0.42, 0.42, 0.13, 0.84, 0.13, timber), box(0, 0.4, 0.3, 1, 0.8, 0.04, 0x2a1c18), box(0, 1.14, 0.47, 1.02, 0.05, 0.06, oak), ...[-0.3, 0, 0.3].map((s) => box(s, 1.04, 0.47, 0.04, 0.2, 0.04, timber))]
        for (const s of face) inner.push(s.rotateY(turn).translate(x, 0, z))
      }
    }
    // The back of the house, right on the edge.
    for (let x = 9; x <= 21; x++) inner.push(box(x + 0.5 - w, 0.75, -h - 0.2, 1, 1.5, 0.3, x % 2 ? plank : 0x62402f), box(x + 0.5 - w, 1.52, -h - 0.2, 1.02, 0.1, 0.42, timber))
    // His rug, his crest, and the study window.
    inner.push(box(1.9, 0.975, -9.3, 3.4, 0.02, 1.7, red), box(1.9, 0.98, -9.3, 3, 0.02, 1.3, 0x5c1e24), tint(new T.RingGeometry(0.36, 0.46, 20).rotateX(-1.57).translate(1.9, 0.995, -9.3), brass))
    for (const z of [-6.5, -4.5]) inner.push(box(-3, 0.012, z, 2.6, 0.02, 1.2, 0x6a2a3c))
    mesh(inner, this.seen).castShadow = !light

    // The rest of the height of them, when there's a camera down there with you.
    const tallStake = mergeGeometries([-1, 0, 1].flatMap((k) => [drum(k * 0.33, 1.5, 0.05 * k, 0.17, 1.5 + 0.2 * k * k, timber, 'y', 0.16, 7), tint(new T.ConeGeometry(0.16, 0.44, 7).translate(k * 0.33, 2.46 + 0.1 * k * k, 0.05 * k), oak)]))!, tallPlank = mergeGeometries([box(0, 1.6, 0, 0.94, 1.6, 0.94, plank), box(0, 2.42, 0, 1.06, 0.16, 1.06, timber), ...[-0.33, 0, 0.33].flatMap((s) => [box(s, 1.6, 0, 0.3, 1.5, 1.02, 0x744c38), box(0, 1.6, s, 1.02, 1.5, 0.3, 0x62402f)])])!
    this.stakes = new T.InstancedMesh(tallStake, this.seen, stakes.length)
    this.planks = new T.InstancedMesh(tallPlank, this.seen, planks.length)
    this.stakes.userData.cells = stakes
    this.planks.userData.cells = planks
    this.add(this.stakes, this.planks)

    // ---- Roofs, with the ridge turned up at both ends like a boat. ----
    for (const [i, { l, a, r, b }] of halls.entries()) {
      const roof = new T.Group(), one: Shape[] = [], hot: Shape[] = [], wide = b - a + 2, long = r - l + 1, foot = i ? 1.02 : 2.5, rise = i ? 1.5 : 2.6, rows = light ? 6 : 10
      for (const s of [-1, 1]) for (let k = 0; k < rows; k++) {
        const u = (k + 0.5) / rows, pitch = Math.atan2(rise, wide / 2)
        for (let j = 0; j < (light ? 5 : 9); j++) { const span = (long + 1.2) / (light ? 5 : 9); one.push(box(-(long + 1.2) / 2 + (j + 0.5) * span, rise * u + 0.03 * noise(j + k * 9 + i), s * wide / 2 * (1 - u), span - 0.03, 0.09, wide / 2 / rows / Math.cos(pitch) + 0.1, noise(k * 5 + j * 11 + i) > 0.6 ? 0x463e56 : slate, [s * (pitch + 0.08), 0, 0])) }
      }
      one.push(box(0, rise + 0.08, 0, long + 0.6, 0.2, 0.3, timber))
      for (const s of [-1, 1]) {
        one.push(beam([s * (long / 2 + 0.3), rise + 0.08, 0], [s * (long / 2 + 1.1), rise + 0.7, 0], 0.22, timber), beam([s * (long / 2 + 1.05), rise + 0.6, 0], [s * (long / 2 + 1.25), rise + 1.25, 0], 0.13, brass))
        for (const e of [-1, 1]) one.push(beam([s * (long / 2 + 0.5), -0.05, e * wide / 2], [s * (long / 2 + 0.5), rise + 0.1, 0], 0.16, oak))
        // The gable, planked in. A triangle's quicker made by hand.
        for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9 * 2 - 1; one.push(box(s * (long / 2 + 0.1), rise * (1 - Math.abs(u)) / 2, u * wide / 2, 0.08, rise * (1 - Math.abs(u)), wide / 9, k % 2 ? 0x62402f : 0x744c38)) }
        hot.push(box(s * (long / 2 + 0.17), rise * 0.36, 0, 0.05, 0.42, 0.6, 0xffb860))
        one.push(box(s * (long / 2 + 0.2), rise * 0.36, 0, 0.05, 0.5, 0.05, timber), box(s * (long / 2 + 0.2), rise * 0.36, 0, 0.05, 0.05, 0.68, timber))
      }
      if (i !== 1) one.push(box(long * 0.24, rise * 0.8, wide * 0.18, 0.7, 1.6, 0.7, stone), box(long * 0.24, rise * 0.8 + 0.84, wide * 0.18, 0.84, 0.14, 0.84, 0x544a54))
      if (!i) for (let k = 0; k < 6; k++) hot.push(box(-5 + k * 2, -0.9, wide / 2 - 0.44, 0.6, 0.7, 0.06, 0xffb860))
      for (const s of [...one, ...hot]) s.translate(l + long / 2 - w, foot, a + (b - a + 1) / 2 - h)
      // It's the only one with its end on the edge of the hill.
      mesh(one, paint, roof)
      mesh(hot, this.lit, roof)
      if (i) roof.userData.lift = 1.46
      this.roofs.push(roof)
      this.add(roof)
    }

    // ---- The front gate. ----
    const gate: Shape[] = [], fires: Shape[] = [], tower: Shape[] = []
    for (const s of [-1, 1]) {
      const x = 2 + s * 1.62
      tower.push(box(x, 0.6, 8.5, 0.7, 1.2, 0.8, stone), box(x, 1.24, 8.5, 0.8, 0.12, 0.9, oak), drum(x, 1.44, 8.5, 0.14, 0.26, iron, 'y', 0.3, 9))
      gate.push(box(x, 2.4, 8.5, 0.5, 2.4, 0.5, timber), box(x + s * 0.02, 2.9, 8.94, 0.8, 1.9, 0.04, red), box(x, 3.88, 8.94, 0.98, 0.09, 0.09, brass), tint(new T.RingGeometry(0.2, 0.27, 16).translate(x, 3, 8.97), bone), box(x, 2.3, 8.97, 0.56, 0.07, 0.01, brass))
      fires.push(...flame(x, 1.6, 8.5, 0.2, light ? 4 : 7, s + 5))
    }
    gate.push(box(2, 3.6, 8.5, 4.6, 0.34, 0.6, timber), box(2, 4.02, 8.5, 5.6, 0.2, 0.9, slate), beam([-0.8, 4.02, 8.5], [-1.4, 4.5, 8.5], 0.16, brass), beam([4.8, 4.02, 8.5], [5.4, 4.5, 8.5], 0.16, brass), tint(new T.TorusGeometry(0.42, 0.08, 6, 18).translate(2, 3.15, 8.6), brass))
    mesh(tower, this.seen)
    for (let x = 9; x <= 21; x++) gate.push(box(x + 0.5 - w, 2, -h - 0.2, 1, 1, 0.3, x % 2 ? plank : 0x62402f))
    mesh(gate, paint, this.arch)
    this.add(this.arch)

    // ---- Lamps on poles. ----
    for (const [x, y] of poles) {
      const px = x + 0.5 - w, pz = y + 0.5 - h
      out.push(beam([px, 0, pz], [px, 1.9, pz], 0.08, timber), beam([px, 1.85, pz], [px + 0.4, 1.95, pz], 0.06, timber), box(px + 0.38, 1.82, pz, 0.24, 0.05, 0.24, iron), box(px + 0.38, 1.46, pz, 0.24, 0.04, 0.24, iron))
      shine.push(box(px + 0.38, 1.64, pz, 0.17, 0.28, 0.17, amber))
    }
    mesh(fires, this.torch)
    // The horn on the roof of the smithy. It only does one thing.
    mesh([tint(new T.SphereGeometry(0.16, 8, 6).translate(9.6, 3.1, 4), 0xffffff)], this.alarm)

    // ---- The lamp tree. It was the only one left standing, so that's where they put them. ----
    const wood: Shape[] = [], glass: Shape[] = [], strings: Shape[] = []
    const bough = (a: T.Vector3, way: T.Vector3, long: number, thick: number, deep: number, k: number) => {
      const b = a.clone().addScaledVector(way, long)
      wood.push(tint(limb(a, b, thick, thick * (deep ? 0.66 : 0.2), deep > 1 ? 7 : 4), noise(k) > 0.5 ? bark : 0x4a3c40))
      if (deep === 1 || deep === 2 || !deep && k % 3 === 0) for (let i = 0; i < (deep ? 2 : 1); i++) {
        const hang = a.clone().lerp(b, 0.45 + 0.5 * noise(k * 3 + i)), drop = 0.16 + 0.5 * noise(k * 5 + i)
        strings.push(box(hang.x, hang.y - drop / 2, hang.z, 0.014, drop, 0.014, dark), box(hang.x, hang.y - drop, hang.z, 0.13, 0.03, 0.13, iron))
        glass.push(tint(new T.CylinderGeometry(0.055, 0.045, 0.12, 6).translate(hang.x, hang.y - drop - 0.08, hang.z), noise(k + i * 9) > 0.2 ? 0xffb050 : 0xffdc90, 1 + 0.4 * noise(k * 7 + i)))
      }
      if (!deep) return
      for (let i = 0; i < (deep > 1 ? 3 : 2); i++) {
        const turn = i * (deep > 1 ? 2.094 : 3.1416) + noise(k + i) * 1.2, spread = 0.62 + 0.4 * noise(k * 2 + i)
        const next = way.clone().multiplyScalar(0.75).add(new T.Vector3(Math.cos(turn) * spread, 0.16 + 0.2 * noise(k + i * 4), Math.sin(turn) * spread)).normalize()
        bough(b, next, long * (0.62 + 0.24 * noise(k * 4 + i)), thick * 0.56, deep - 1, k * 3 + i + 1)
      }
    }
    bough(new T.Vector3(0, -0.1, 2), new T.Vector3(0.12, 1, -0.05).normalize(), 1.2, 0.4, 4, 1)
    for (let i = 0; i < 6; i++) wood.push(beam([Math.cos(i * 1.05) * 0.2, 0.42, 2 + Math.sin(i * 1.05) * 0.2], [Math.cos(i * 1.05 + 0.2) * 0.86, 0, 2 + Math.sin(i * 1.05 + 0.2) * 0.86], 0.2, bark))
    // The ring round the bottom of it, and the ones they couldn't reach to hang.
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 6.283, x = Math.cos(a) * 0.95, z = 2 + Math.sin(a) * 0.95
      wood.push(box(x, 0.1, z, 0.4, 0.2, 0.22, stone, [0, -a + 1.57, 0]))
      if (i % 2) glass.push(tint(new T.CylinderGeometry(0.05, 0.05, 0.13, 6).translate(x * 0.98, 0.27, 2 + (z - 2) * 0.98), 0xffb050, 1.2))
    }
    mesh(wood, this.seen).castShadow = !light
    mesh(strings, this.seen)
    mesh(glass, this.warm)

    // ---- His boat. It's been ready for eleven years. ----
    const hull: Shape[] = [], trim: Shape[] = [], jet: Shape[] = []
    const ribs = light ? 14 : 22, step = 8.8 / (ribs - 1) + 0.12
    for (let i = 0; i < ribs; i++) {
      const u = i / (ribs - 1) * 2 - 1, tip = -Math.atan(0.25 * u), slab = (...a: Parameters<typeof box>) => { const [x, y, z, ...rest] = a; hull.push(box(0, 0, 0, ...rest).rotateX(tip).translate(x, y, z)) }, wide = 1.55 * Math.sqrt(1 - (u * 0.9) ** 2) + 0.1, up = 0.55 * u * u
      slab(0, 0.05 + up, u * 4.4, wide * 2, 0.62, step, i % 2 ? 0x8a3024 : red)
      slab(0, -0.36 + up, u * 4.3, wide * 1.4, 0.4, step, 0x3a2622)
      slab(0, 0.38 + up, u * 4.4, wide * 1.8, 0.1, step, oak)
      for (const s of [-1, 1]) slab(s * wide, 0.42 + up, u * 4.4, 0.14, 0.14, step * 1.1, brass)
      if (i % 4 === 2) for (const s of [-1, 1]) hull.push(drum(s * (wide + 0.02), 0.08 + up, u * 4.4, 0.3, 0.08, dyes[i % 5], 'x', 0.3, 12), drum(s * (wide + 0.07), 0.08 + up, u * 4.4, 0.09, 0.08, brass, 'x', 0.06, 8))
    }
    for (const s of [-1, 1]) hull.push(beam([0, 0.6, s * 4.4], [0, 2, s * 5.2], 0.36, timber), beam([0, 1.9, s * 5.15], [0, 2.6, s * 4.9], 0.24, brass))
    hull.push(box(0, 1.05, -1, 1.9, 1, 2.6, timber), tint(new T.CylinderGeometry(1.1, 1.1, 2.9, 12, 1, false, 0, Math.PI).rotateZ(1.5708).rotateY(1.5708).translate(0, 1.5, -1), slate))
    for (const s of [-1, 1]) {
      hull.push(drum(s * 1.7, 0.3, 2.4, 0.42, 1.9, iron, 'z', 0.5, 12), drum(s * 1.7, 0.3, 3.4, 0.5, 0.2, brass, 'z', 0.5, 12), beam([s * 1.2, 0.3, 2.2], [s * 1.7, 0.3, 2.2], 0.3, timber))
      jet.push(drum(s * 1.7, 0.3, 3.52, 0.36, 0.06, 0xffffff, 'z', 0.36, 12))
      for (let k = 0; k < 3; k++) trim.push(box(s * 0.97, 1.2, -1.8 + k * 0.8, 0.05, 0.36, 0.4, 0xffc470))
    }
    hull.push(beam([0, 1.8, 1], [0, 5, 1], 0.12, timber), box(0, 4.1, 1.7, 0.04, 1.2, 1.4, red), box(0, 4.76, 1.7, 0.08, 0.08, 1.5, brass))
    trim.push(box(0, 1.2, 0.34, 0.8, 0.4, 0.05, 0xffc470))
    mesh(hull, paint, this.boat)
    mesh(trim, this.lit, this.boat)
    mesh(jet, this.jets, this.boat)
    const [bx, bz] = at(t.order!.boat)
    this.boat.userData = { x: bx + 3.2, z: bz + 0.5 }
    this.boat.position.set(bx + 3.2, 0.85, bz + 0.5)
    this.add(this.boat)
    // What it's sitting on.
    for (const z of [-2.6, 0, 2.6]) for (const s of [-1, 1]) out.push(beam([bx + 3.2 + s * 1.2, 0.7, bz + 0.5 + z], [bx + 3.2 + s * 1.9, -0.1, bz + 0.5 + z], 0.26, timber))
    for (let i = 0; i < 9; i++) out.push(box(bx + 3.2, 0.1, bz + 0.5 - 3.8 + i * 0.95, 3.2, 0.12, 0.7, oak))
    out.push(box(bx + 1.1, 0.5, bz, 1.7, 0.07, 0.9, oak, [0, 0, 0.5]))
    for (const s of [-1, 1]) out.push(box(bx + 0.4, 0.5, bz + s * 0.62, 0.14, 1, 0.14, timber)), shine.push(box(bx + 0.4, 1.08, bz + s * 0.62, 0.16, 0.2, 0.16, amber))

    // ---- And yours. Moth said it'd be quieter than the ship. ----
    const launch = new T.Group(), skiff: Shape[] = [box(0, 0.5, 0, 2.6, 0.8, 1.7, 0x6d7680), box(1.5, 0.42, 0, 0.8, 0.56, 1.4, 0x5a626a), box(0.3, 1.15, 0, 1.4, 0.6, 1.4, 0x4c545c), box(-1, 1, 0, 0.7, 0.3, 1.8, 0xa85a24)], glint: Shape[] = [box(1.02, 1.2, 0, 0.05, 0.32, 1.1, 0x8fd8e8), box(1.92, 0.44, 0.4, 0.04, 0.12, 0.2, 0xfff0c8), box(1.92, 0.44, -0.4, 0.04, 0.12, 0.2, 0xfff0c8)]
    for (const s of [-1, 1]) skiff.push(drum(-1.3, 0.6, s * 1.05, 0.36, 1.3, 0x3a4046, 'x', 0.3, 10), box(0.2, 0.06, s * 0.8, 2.2, 0.12, 0.16, 0x2c3034), box(0, 0.62, s * 0.87, 1.2, 0.2, 0.03, 0xc88a34))
    mesh(skiff, paint, launch)
    mesh(glint, this.lit, launch)
    const [ex, ez] = at(t.exit)
    launch.position.set(ex - 3.6, 0, ez)
    this.add(launch)
    this.near.push({ mesh: launch, hidden: (v) => v.x < -w + 1 })

    // ---- The sky. It's most of what's left to look at. ----
    const stars: number[] = []
    for (let i = 0; i < (light ? 600 : 1100); i++) {
      const a = noise(i) * Math.PI * 2, y = 0.02 + 0.95 * noise(i + 900) ** 1.3, k = Math.sqrt(1 - y * y), r = 96
      stars.push(Math.cos(a) * k * r, y * r - 6, Math.sin(a) * k * r)
    }
    this.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.5, 1.3, 1.9), size: 1.8, sizeAttenuation: false, fog: false })))
    const ball = new T.SphereGeometry(20, 48, 32), bands = new Float32Array(ball.attributes.position.count * 3)
    for (let i = 0; i < ball.attributes.position.count; i++) {
      const y = ball.attributes.position.getY(i) / 20, k = 0.5 + 0.5 * Math.sin(y * 17 + 2 * Math.sin(y * 6)), side = Math.max(0, (ball.attributes.position.getX(i) * 0.6 + ball.attributes.position.getY(i) * 0.5 + ball.attributes.position.getZ(i) * 0.55) / 20)
      c.setHex(0x4c348a).lerp(new T.Color(0xb05ac0), k * 0.75).multiplyScalar(0.1 + 1.1 * side).toArray(bands, i * 3)
    }
    ball.setAttribute('color', new T.BufferAttribute(bands, 3))
    const moon = new T.Group()
    moon.add(new T.Mesh(ball, new T.MeshBasicMaterial({ vertexColors: true, fog: false })), new T.Mesh(new T.RingGeometry(25, 36, 80).rotateX(1.27), new T.MeshBasicMaterial({ color: 0x8a6cae, side: T.DoubleSide, fog: false, transparent: true, opacity: 0.55 })), new T.Mesh(new T.RingGeometry(37, 40, 80).rotateX(1.27), new T.MeshBasicMaterial({ color: 0x5c4880, side: T.DoubleSide, fog: false, transparent: true, opacity: 0.4 })))
    moon.position.set(-14, 26, -78)
    moon.rotation.z = 0.36
    this.add(moon)
    mesh(out, paint)
    mesh(shine, this.lit)

    // ---- What he throws on the fire. ----
    const [fx, fz] = at(t.order!.fire), fy = heightAt(t.field, t.order!.fire)
    this.fire.position.set(fx, fy + 0.8, fz)
    mesh(flame(0, 0.06, 0, 0.15, light ? 9 : 16, 40), this.burn, this.fire)
    this.add(this.fire)
    this.flakes = new T.InstancedMesh(new T.PlaneGeometry(0.05, 0.07), new T.MeshBasicMaterial({ color: 0xffa050, side: T.DoubleSide, fog: false }), light ? 24 : 50)
    this.flakes.visible = false
    this.fire.add(this.flakes)

    this.add(this.things)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.raise()
  }
  // How much of the walls there is over your head.
  private raise(open?: Set<number>, on = false) {
    for (const m of [this.stakes, this.planks]) {
      let n = 0
      if (on) for (const p of m.userData.cells as number[]) {
        if (open?.has(p)) continue
        this.peg.position.set(col(p) + 0.5 - fieldWidth / 2, 0, row(p) + 0.5 - fieldHeight / 2)
        this.peg.rotation.set(0, m === this.stakes && row(p) !== 19 ? Math.PI / 2 : 0, 0)
        this.peg.scale.setScalar(1)
        this.peg.updateMatrix()
        m.setMatrixAt(n++, this.peg.matrix)
      }
      m.count = n
      m.visible = n > 0
      m.instanceMatrix.needsUpdate = true
    }
  }
  tell(t: Tactical, now: number) {
    const o = t.order!, left = !!o.away
    if (left && !this.left) this.away = this.started ? now : -1e9
    this.left = left
    this.state = o.state
    this.paper = o.paper
    this.woken = !t.sneak || t.sneak.sprung
    this.heat = o.state === 'run' ? Math.max(0.25, 1 - Math.max(0, o.warm - t.round) / 6) : o.state === 'deal' || o.state === 'offer' ? 0.35 : 0
    this.started = true
    // Nobody can see in until somebody's in. The house has the front off it.
    halls.forEach(({ l, a, r, b }, i) => {
      if (!i) return
      this.known[i] = false
      for (let y = a + 1; y < b; y++) for (let x = l + 1; x < r; x++) if (spotted(t, y * fieldWidth + x)) this.known[i] = true
    })
    const mine = t.cover.filter((p) => isTimber(t, p)), key = mine.join()
    if (key === this.key) return
    this.key = key
    for (const m of this.things.children as T.Mesh[]) m.geometry.dispose()
    this.things.clear()
    const list = mine.flatMap((p) => thing(t, p, col(p) + 0.5 - fieldWidth / 2, row(p) + 0.5 - fieldHeight / 2, heightAt(t.field, p)))
    if (!list.length) return
    const m = new T.Mesh(mergeGeometries(list)!, this.seen)
    for (const g of list) g.dispose()
    m.castShadow = !this.light
    m.frustumCulled = false
    this.things.add(m)
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0, stir = (k: number) => animate ? 1 + 0.1 * Math.sin(s * 7 + k) + 0.07 * Math.sin(s * 17 + k * 3) : 1
    this.warm.color.setScalar(2.1 * (animate ? 1 + 0.06 * Math.sin(s * 1.7) : 1))
    this.torch.color.setScalar(1.7 * stir(1))
    // His fire's in all night. It's bigger with something on it.
    const on = this.paper === 'fire', big = on ? 1.6 : this.paper === 'ash' ? 1.1 : 0.9
    this.fire.scale.setScalar(big * stir(4))
    this.burn.color.setScalar((on ? 2.2 : 1.5) * stir(2))
    this.flakes.visible = on && animate
    if (this.flakes.visible) {
      for (let i = 0; i < this.flakes.count; i++) {
        const u = (s * (0.3 + 0.3 * noise(i)) + noise(i + 5)) % 1
        this.peg.position.set(Math.sin(s * 2 + i) * 0.3 * u + (noise(i + 1) - 0.5) * 0.2, 0.1 + 1.5 * u, Math.cos(s * 1.6 + i) * 0.3 * u)
        this.peg.rotation.set(s * 3 + i, i, s * 2)
        this.peg.scale.setScalar(1 - u * 0.8)
        this.peg.updateMatrix()
        this.flakes.setMatrixAt(i, this.peg.matrix)
      }
      this.flakes.instanceMatrix.needsUpdate = true
    }
    this.alarm.color.setHex(this.woken ? 0xff3018 : 0x201014).multiplyScalar(this.woken ? animate && s % 0.9 > 0.45 ? 0.5 : 2.6 : 1)
    // Up, round, and off over the edge.
    const u = this.left ? animate ? Math.min(1, (now - this.away) / 5200) : 1 : 0, { x, z } = this.boat.userData
    this.boat.visible = u < 1
    this.boat.position.set(x + 46 * u ** 3, 0.85 + 5 * Math.min(1, u * 1.6) ** 2 + 16 * u ** 3 + (animate && this.heat ? 0.05 * Math.sin(s * 3) * this.heat : 0), z - 24 * u ** 3)
    this.boat.rotation.set(-0.24 * Math.min(1, u * 3), -1.2 * Math.min(1, u * 1.5), 0.2 * Math.min(1, u * 3))
    const hot = u ? 1 : this.heat
    this.jets.color.setHex(0xff9a40).multiplyScalar(0.1 + 2.6 * hot * stir(9))
  }
  cut(_off: boolean, _now: number) {}
  relight(now: number) {
    if (this.left) this.away = now + 500
  }
  duck(lens?: T.Vector3, open?: Set<number>) {
    const vista = !lens && !open
    this.lit.color.setScalar(lens ? 0.8 : 1)
    this.raise(open, !lens)
    this.arch.visible = vista
    this.roofs.forEach((r, i) => { r.visible = open ? false : i ? !this.known[i] : vista && this.state === 'quiet'; r.position.y = vista ? r.userData.lift ?? 0 : 0 })
    for (const { mesh, hidden } of this.near) mesh.visible = !lens || !hidden(lens)
  }
}
function limb(a: T.Vector3, b: T.Vector3, r: number, r2: number, sides: number) {
  const way = b.clone().sub(a), long = way.length()
  return new T.CylinderGeometry(r2, r, long * 1.04, sides, 1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
}
function flame(x: number, y: number, z: number, r: number, many: number, k: number) {
  return Array.from({ length: many }, (_, i) => tint(new T.ConeGeometry(r * (0.4 + 0.35 * noise(k + i)), r * (1.6 + 1.6 * noise(k + i * 3)), 5).translate(x + r * 1.1 * (noise(k * 3 + i) - 0.5), y + r * 0.7, z + r * 1.1 * (noise(k * 5 + i) - 0.5)), i % 3 ? 0xff7a20 : 0xffc860, 1.4))
}
