import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { siteFinish, siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import { atHall, onBeat, stopped } from './drum.ts'
import { noise } from './particles.ts'
import { beam, box, drum, tint, worked, type Shape } from './shapes.ts'
import { dirt } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// The Citadel-Drift, and the hall in the middle of it. Four hundred years of dinners, a drum the size of a
// house at the far end, and something black and shiny that's been let into the skin of it.
export const warhall: Country = {
  name: 'warhall', ground: 0x7a6a5c, rock: 0x7a6a5c, soil: 0x2a2220, stone: 0x5a4c42, stain: [1.06, 0.94, 0.86], relief: 'dunes', wind: 0, clad: 0x7a4a3c, trim: 0xb08430, marks: [], masts: [],
  lamp: 0xffa04a, sky: [0x1a1218, 0x070508, 0xc87848], low: { sun: 0xffc890, power: 2.3, from: [-6, 9, 5], fill: 0x7a6480, haze: 0x140d10, disc: [0.8, 0.45, 0.25] },
}
const timber = 0x5c3a2a, oak = 0x80543a, stone = 0x6a5e56, dark = 0x1c1614, brass = 0xc0903c, iron = 0x4c4a50, house = 0xa03426, bone = 0xd8cbaa, hide = 0xc49c6c, night = 0x0c0a14
const dyes = [house, 0xc88a30, 0x2f5f5c, bone, 0x6a2a3c]

const within = (p: number, l: number, a: number, r: number, b: number) => p % fieldWidth >= l && p % fieldWidth <= r && Math.floor(p / fieldWidth) >= a && Math.floor(p / fieldWidth) <= b
// The drum's on the plan as cover, because it is. It isn't furniture.
export const inDrum = (p: number) => within(p, 30, 8, 31, 13)
export const hearth = (p: number) => within(p, 8, 10, 9, 11) || within(p, 14, 10, 15, 11) || within(p, 6, 19, 7, 20)
const table = (p: number) => within(p, 6, 8, 18, 8) || within(p, 6, 13, 18, 13)
export const isTrophy = (t: Tactical, p: number) => atHall(t) && t.cover.includes(p) && !t.field!.tanks.includes(p) && !t.field!.doors.includes(p) && !t.walls.includes(p)

// What there is to hide behind.
function fitting(t: Tactical, p: number, x: number, z: number, y: number, light: boolean, fire: Shape[]) {
  const n = noise(p * 7 + 3), v = noise(p * 11 + 5), dye = dyes[Math.floor(v * 5)], one: Shape[] = [], flip = t.landSeed % 2 ? -1 : 1
  const row = Math.floor(p / fieldWidth), col = p % fieldWidth
  const flames = (dx: number, dy: number, dz: number, r: number, many: number) => {
    for (let i = 0; i < many; i++) fire.push(tint(new T.ConeGeometry(r * (0.4 + 0.35 * noise(p + i)), r * (1.6 + 1.6 * noise(p + i * 3)), 5).translate(x + dx + r * 1.1 * (noise(p * 3 + i) - 0.5), y + dy + r * 0.7, z + dz + r * 1.1 * (noise(p * 5 + i) - 0.5)), i % 3 ? 0xff7a20 : 0xffc860, 1.7))
  }
  if (inDrum(p)) return one
  if (hearth(p)) {
    // A quarter of a fire. There's another three quarters next to it.
    const l = [8, 14, 6].find((c) => col === c || col === c + 1)!, sx = col === l ? 1 : -1, sz = (row % 2 === (row > 15 ? 1 : 0) ? 1 : -1) * flip
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * 0.3927
      one.push(box(sx * 0.5 - sx * Math.cos(a) * 0.82, 0.24, sz * 0.5 - sz * Math.sin(a) * 0.82, 0.34, 0.48 + 0.1 * noise(p + i), 0.36, i % 2 ? stone : 0x7c7068, [0, sx * sz * a, 0]))
    }
    one.push(box(sx * 0.2, 0.1, sz * 0.2, 0.7, 0.2, 0.7, 0x2a1c16), beam([sx * 0.5, 0.52, sz * 0.5], [-sx * 0.05, 0.16, sz * 0.05], 0.15, 0x34221a), beam([sx * 0.45, 0.42, sz * 0.05], [sx * 0.05, 0.16, sz * 0.4], 0.13, 0x40281c))
    // Something's on.
    one.push(beam([-sx * 0.34, 0, -sz * 0.34], [sx * 0.5, 1.5, sz * 0.5], 0.05, iron))
    if (sx > 0 && sz > 0) one.push(drum(0.5, 0.86, 0.5, 0.26, 0.34, iron, 'y', 0.32, 10), drum(0.5, 1.05, 0.5, 0.35, 0.05, dark, 'y', 0.35, 10), beam([0.5, 1.05, 0.5], [0.5, 1.5, 0.5], 0.03, iron))
    flames(sx * 0.3, 0.18, sz * 0.3, 0.3, light ? 3 : 5)
  } else if (table(p)) {
    // One long table each side. Nobody's cleared up.
    one.push(box(0, 0.62, 0, 1.01, 0.1, 0.8, oak), box(0, 0.68, 0, 1.01, 0.012, 0.34, house), box(0, 0.32, 0, 0.12, 0.6, 0.6, timber), box(0, 0.06, 0, 0.18, 0.12, 0.72, timber))
    for (const s of [-1, 1]) one.push(box(0, 0.34, s * 0.62, 0.96, 0.07, 0.22, timber), box(0.3, 0.16, s * 0.62, 0.08, 0.32, 0.18, dark))
    const things = light ? 3 : 5
    for (let i = 0; i < things; i++) {
      const k = noise(p * 3 + i * 7), a = -0.4 + i * 0.8 / (things - 1), b = (i % 2 ? 1 : -1) * 0.26
      if (k < 0.4) one.push(drum(a, 0.76, b, 0.06, 0.16, brass, 'y', 0.075, 7))
      else if (k < 0.75) one.push(drum(a, 0.7, b, 0.13, 0.03, bone, 'y', 0.15, 9), box(a, 0.74, b, 0.12, 0.07, 0.08, 0x8a4a28, [0, k * 9, 0]))
      else one.push(drum(a, 0.7, b, 0.05, 0.05, bone, 'y', 0.05, 6), box(a, 0.79, b, 0.03, 0.13, 0.03, bone))
      if (k >= 0.75) fire.push(tint(new T.ConeGeometry(0.03, 0.1, 4).translate(x + a, y + 0.9, z + b), 0xffc860, 1.8))
    }
  } else if (row < 5) {
    // The gallery: everything they've ever taken off anybody.
    if (n < 0.36) {
      // Somebody's armour, on a post.
      one.push(box(0, 0.12, 0, 0.8, 0.24, 0.8, stone), beam([0, 0.2, 0], [0, 1.5, 0], 0.08, timber), box(0, 0.98, 0, 0.56, 0.6, 0.34, dye), box(0, 1.24, 0, 0.84, 0.18, 0.38, iron), drum(0, 1.52, 0, 0.17, 0.3, iron, 'y', 0.13, 8), box(0, 1.53, 0.15, 0.24, 0.05, 0.05, dark), beam([0.44, 0.1, 0.1], [0.5, 1.95, 0.1], 0.05, oak), tint(new T.ConeGeometry(0.08, 0.32, 5).translate(0.505, 2.08, 0.1), 0xa8b0b8))
    } else if (n < 0.68) {
      // A rack of shields, all of them used.
      for (const s of [-0.42, 0.42]) one.push(beam([s, 0, 0.12], [s, 1.12, -0.1], 0.08, timber))
      one.push(box(0, 0.2, 0.08, 0.96, 0.08, 0.3, timber), box(0, 0.94, -0.06, 0.96, 0.07, 0.1, timber))
      for (const s of [-0.23, 0.23]) one.push(drum(s, 0.56, 0.12, 0.3, 0.07, dyes[Math.floor(noise(p + s * 10) * 5)], 'z', 0.3, 12), drum(s, 0.56, 0.17, 0.09, 0.07, brass, 'z', 0.06, 8), box(s, 0.56, 0.165, 0.5, 0.05, 0.02, iron, [0, 0, 0.8]))
    } else {
      // Off the front of a ship.
      one.push(box(0, 0.2, 0, 0.84, 0.4, 0.84, stone), box(0, 0.42, 0, 0.92, 0.07, 0.92, brass), drum(0, 0.75, 0, 0.3, 0.6, iron, 'y', 0.2, 6), tint(new T.IcosahedronGeometry(0.34, 0).scale(1, 0.8, 1.3).translate(0, 1.2, 0), n > 0.85 ? bone : 0x8a94a0))
      for (const s of [-1, 1]) one.push(beam([s * 0.2, 1.26, 0], [s * 0.52, 1.72, -0.16], 0.08, bone))
    }
  } else if (row > 16 && col < 13) {
    // The kitchens.
    if (n < 0.4) for (const [a, b, h] of [[-0.24, -0.1, 0.8], [0.25, 0.08, 0.7], [0.02, 0.32, 0.5]]) one.push(drum(a, h / 2, b, 0.2, h, oak, 'y', 0.2, 9), drum(a, h * 0.25, b, 0.225, 0.05, iron, 'y', 0.225, 9), drum(a, h * 0.75, b, 0.225, 0.05, iron, 'y', 0.225, 9))
    else if (n < 0.7) one.push(box(0, 0.36, 0, 0.94, 0.72, 0.7, timber), box(0, 0.76, 0, 1, 0.1, 0.78, oak), box(-0.15, 0.86, 0.05, 0.4, 0.13, 0.24, 0x9a3c30), box(0.3, 0.92, 0, 0.05, 0.26, 0.18, 0xa8b0b8, [0.2, 0.3, 0]), drum(0.26, 0.87, -0.22, 0.09, 0.13, bone, 'y', 0.11, 8))
    else for (const [a, b, h] of [[-0.22, 0, 0.5], [0.24, 0.1, 0.44], [0, -0.26, 0.6], [0.05, 0.02, 0.84]]) one.push(tint(new T.IcosahedronGeometry(0.27, 1).scale(1, 0.95, 0.9).translate(a, h - 0.22, b), 0xa08a64))
  } else if (row > 16 && col > 13 && col < 20) {
    // The armoury. Most of it's in use.
    one.push(box(0, 0.1, 0, 0.96, 0.2, 0.6, timber), box(0, 0.98, -0.16, 0.96, 0.1, 0.12, timber))
    for (const s of [-0.44, 0.44]) one.push(box(s, 0.55, -0.16, 0.08, 1.1, 0.12, timber))
    for (let i = 0; i < 5; i++) one.push(beam([-0.34 + i * 0.17, 0.2, 0.16], [-0.34 + i * 0.17, 1.36, -0.12], 0.045, i % 2 ? oak : iron), i % 2 ? tint(new T.ConeGeometry(0.06, 0.26, 4).translate(-0.34 + i * 0.17, 1.46, -0.14), 0xa8b0b8) : box(-0.34 + i * 0.17, 1.3, -0.12, 0.05, 0.22, 0.2, 0xa8b0b8))
  } else if (row > 16) {
    // Where the drums go when they're split.
    const r = 0.36
    one.push(drum(-0.08, r + 0.02, 0, r, 0.7, dye, 'x', r, 12), drum(-0.45, r + 0.02, 0, r * 0.94, 0.05, hide, 'x', r * 0.94, 12), drum(0.28, r + 0.02, 0, r + 0.03, 0.07, brass, 'x', r + 0.03, 12), drum(-0.4, r + 0.02, 0, r + 0.03, 0.07, brass, 'x', r + 0.03, 12))
    if (n > 0.5) one.push(drum(0.12, 0.98, 0.04, 0.24, 0.46, dyes[Math.floor(n * 5)], 'y', 0.24, 10), drum(0.12, 1.22, 0.04, 0.23, 0.03, hide, 'y', 0.23, 10))
    else one.push(box(0.4, 0.22, 0.3, 0.3, 0.44, 0.34, oak))
  } else if (col > 22 || n < 0.4) {
    // A fire in a basket.
    for (let i = 0; i < 3; i++) one.push(beam([Math.cos(i * 2.09) * 0.34, 0, Math.sin(i * 2.09) * 0.34], [Math.cos(i * 2.09 + 0.5) * 0.2, 0.62, Math.sin(i * 2.09 + 0.5) * 0.2], 0.06, iron))
    one.push(drum(0, 0.74, 0, 0.24, 0.3, iron, 'y', 0.38, 10), drum(0, 0.9, 0, 0.4, 0.05, brass, 'y', 0.4, 10), box(0, 0.24, 0, 0.7, 0.4, 0.5, dye), box(0, 0.45, 0, 0.76, 0.06, 0.56, timber))
    flames(0, 0.9, 0, 0.2, light ? 3 : 5)
  } else if (n < 0.7) {
    // A chair that belongs to somebody.
    one.push(box(0, 0.3, 0.05, 0.72, 0.1, 0.66, oak), box(0, 0.38, 0.08, 0.6, 0.08, 0.54, dye), box(0, 0.86, -0.3, 0.76, 1.1, 0.1, timber), tint(new T.CylinderGeometry(0.38, 0.38, 0.1, 10, 1, false, -1.57, 3.14).rotateX(-1.57).translate(0, 1.4, -0.3), timber), drum(0, 1.32, -0.23, 0.14, 0.06, brass, 'z', 0.14, 10))
    for (const s of [-1, 1]) one.push(box(s * 0.35, 0.56, 0.05, 0.1, 0.09, 0.66, timber), box(s * 0.33, 0.26, 0.3, 0.1, 0.52, 0.1, timber), box(s * 0.33, 0.15, -0.26, 0.1, 0.3, 0.1, timber))
  } else {
    one.push(drum(0, 0.42, 0, 0.36, 0.84, oak, 'y', 0.36, 12), drum(0, 0.18, 0, 0.39, 0.07, iron, 'y', 0.39, 12), drum(0, 0.66, 0, 0.39, 0.07, iron, 'y', 0.39, 12), drum(0, 0.86, 0, 0.3, 0.05, 0x8a4a28, 'y', 0.3, 12), drum(0.12, 0.95, 0.08, 0.07, 0.16, brass, 'y', 0.09, 7), box(0.5, 0.16, 0.24, 0.3, 0.32, 0.3, timber))
  }
  // Half of what's against a wall has its back to it.
  if (!hearth(p) && !table(p) && flip < 0) for (const g of one) g.rotateY(Math.PI)
  for (const g of one) g.translate(x, y, z)
  return one
}

// Walls inside it: stone, then planks, then something carved along the top.
function partition(t: Tactical, p: number, x: number, z: number) {
  const one: Shape[] = [box(0, 0.17, 0, 1.02, 0.34, 0.96, stone), box(0, 0.64, 0, 1, 0.62, 0.84, timber), box(0, 0.98, 0, 1.02, 0.13, 1, oak), box(0, 0.36, 0, 1.02, 0.05, 0.98, brass)]
  const free = (q: number) => q >= 0 && q < fieldWidth * fieldHeight && !t.walls.includes(q), col = p % fieldWidth
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    if (dx && (col + dx < 0 || col + dx >= fieldWidth) || !free(p + dx + dz * fieldWidth)) continue
    const turn = Math.atan2(dx, dz), g: Shape[] = []
    for (const s of [-0.34, 0, 0.34]) g.push(box(s, 0.64, 0.43, 0.27, 0.56, 0.05, s ? 0x6a4432 : 0x744c38))
    if (p % 3 === 0) g.push(drum(0, 0.66, 0.48, 0.2, 0.06, dyes[p % 5], 'z', 0.2, 10), drum(0, 0.66, 0.52, 0.06, 0.05, brass, 'z', 0.04, 6))
    for (const s of g) one.push(s.rotateY(turn))
  }
  for (const g of one) g.translate(x, 0, z)
  return one
}

// Something long and red, with the house's drum on it.
function banner(x: number, y: number, z: number, wide: number, long: number, turn: number, dye: number, light: boolean) {
  const g: Shape[] = [box(0, 0.06, 0, wide + 0.3, 0.1, 0.1, brass), box(0, -long / 2, 0, wide, long, 0.04, dye), box(0, -long - 0.02, 0, wide, 0.12, 0.05, brass)]
  for (const s of [-1, 1]) g.push(tint(new T.ConeGeometry(wide / 4, wide / 3, 3, 1).rotateX(Math.PI).scale(1, 1, 0.1).translate(s * wide / 4, -long - wide / 6, 0), dye))
  const r = wide * 0.32
  for (const s of light ? [1] : [-1, 1]) {
    g.push(tint(new T.RingGeometry(r * 0.78, r, 16).translate(0, 0, 0.03).rotateY(s > 0 ? 0 : Math.PI).translate(0, -long * 0.4, 0), bone), box(0, -long * 0.4, s * 0.03, r * 1.5, r * 0.16, 0.01, bone, [0, 0, 0.7]), box(0, -long * 0.4, s * 0.03, r * 1.5, r * 0.16, 0.01, bone, [0, 0, -0.7]))
    g.push(box(0, -long * 0.72, s * 0.03, wide * 0.7, 0.08, 0.01, brass), box(0, -long * 0.78, s * 0.03, wide * 0.5, 0.06, 0.01, brass))
  }
  for (const s of g) s.rotateY(turn).translate(x, y, z)
  return g
}

const R = 4.5, skinAt = 14.3, beat = 0.62

export class Warhall extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private fire = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private seen: T.MeshStandardMaterial
  private things = new T.Group()
  private flames = new T.Group()
  private inner = new T.Group()
  private over = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private drum = new T.Group()
  private skin!: T.Mesh
  private arms: T.Group[] = []
  // What's been put in it, what's spread from that, and what it does to the room.
  private glass = new T.Group()
  private vein = new T.MeshBasicMaterial({ color: 0x9a4cff, fog: false })
  private wave: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private shards: T.InstancedMesh
  private key = ''
  private light: boolean
  private beating = false
  private first = false
  private filming = false
  private quiet = false
  private went = -1e9
  private began = 0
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
    this.seen = new T.MeshStandardMaterial({ color: 0xb0b0b0, vertexColors: true, roughness: 0.85, side: T.DoubleSide })
    this.seen.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, siteUniforms, { dirt: { value: dirt() } })
      shader.vertexShader = siteVertex(shader.vertexShader)
      shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)), true)
        .replace('#include <common>', '#include <common>\nuniform sampler2D dirt;')
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 lie=vSite.xz*1.1+vSite.y*vec2(.9,1.3);
diffuseColor.rgb*=(.7+.45*texture2D(dirt,lie*1.7).g)*(.8+.3*texture2D(dirt,lie*.31).r);`)
    }
    this.seen.customProgramCacheKey = () => 'warhall'
    worked(this.seen, 'stone')

    // ---- What it's all standing on, and what else is out there. ----
    const base: Shape[] = [box(0, -0.36, 0, fieldWidth + 5, 0.5, fieldHeight + 5, 0x40363a), box(0, -1.4, 0, fieldWidth + 8, 1.7, fieldHeight + 8, 0x3a3230)]
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.283, r = 1.04 + 0.25 * noise(i), deep = 4 + 7 * noise(i + 40)
      base.push(tint(new T.ConeGeometry(3 + 2 * noise(i + 9), deep, 5).rotateX(Math.PI).translate(Math.cos(a) * (w + 2) * r, -2 - deep / 2, Math.sin(a) * (h + 2) * r), [0x342c30, 0x40363a, 0x2c262c][i % 3]))
    }
    mesh(base, paint)
    const dots: number[] = []
    for (let i = 0; i < 700; i++) {
      const a = noise(i) * 6.28, e = noise(i + 700) * 2.6 - 1.3
      dots.push(Math.cos(a) * Math.cos(e) * 118, Math.sin(e) * 118, Math.sin(a) * Math.cos(e) * 118)
    }
    this.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(dots, 3)), new T.PointsMaterial({ color: new T.Color(1.9, 1.5, 1.6), size: 1.6, sizeAttenuation: false, fog: false })))

    // ---- The long walls: stone to begin with, then carving, then windows. ----
    const side = (s: number) => {
      const g = new T.Group(), a: Shape[] = [], shine: Shape[] = [], z = s * (h + 0.5), gallery = s * flip < 0
      a.push(box(0, 1.6, z, fieldWidth + 2, 3.8, 0.9, stone), box(0, 3.5, z - s * 0.1, fieldWidth + 2, 0.3, 1.1, brass), box(0, 6.4, z + s * 0.2, fieldWidth + 2, 5.6, 0.6, timber), box(0, 9.2, z - s * 0.1, fieldWidth + 2, 0.4, 1.1, oak))
      for (let i = 0; i <= 8; i++) {
        const x = -w + i * 4
        a.push(box(x, 4.4, z - s * 0.42, 0.7, 9.4, 0.5, timber), box(x, 3.5, z - s * 0.5, 0.95, 0.5, 0.7, brass))
        // A face on every post. They're all somebody.
        a.push(box(x, 5.1, z - s * 0.72, 0.5, 0.8, 0.3, oak), box(x, 5, z - s * 0.92, 0.14, 0.34, 0.16, oak), box(x, 5.6, z - s * 0.74, 0.74, 0.16, 0.4, brass))
        for (const e of [-0.13, 0.13]) shine.push(tint(new T.BoxGeometry(0.09, 0.05, 0.03).translate(x + e, 5.24, z - s * 0.88), 0xffb050, 1.2))
        if (i === 8) continue
        const mid = x + 2
        // What's out of the window: more of it, with the lights on.
        shine.push(tint(new T.BoxGeometry(1.5, 3, 0.08).translate(mid, 6.7, z - s * 0.12), 0x2a1c3c), tint(new T.BoxGeometry(1.5, 0.7, 0.09).translate(mid, 5.6, z - s * 0.12), 0x5c2c40), tint(new T.CircleGeometry(0.34 + 0.2 * noise(i + s), 14).rotateY(s > 0 ? Math.PI : 0).translate(mid + 0.4 * (noise(i) - 0.5), 7.1, z - s * 0.17), i % 3 ? 0x8a6a9a : 0xe0a070))
        for (let k = 0; k < 7; k++) shine.push(tint(new T.BoxGeometry(0.05, 0.05, 0.02).translate(mid - 0.65 + noise(i * 9 + k) * 1.3, 5.5 + 2.5 * noise(i + k * 3), z - s * 0.17), 0xffe0b0, 1.4))
        a.push(box(mid, 6.7, z - s * 0.2, 0.09, 3, 0.1, dark), box(mid, 6.4, z - s * 0.2, 1.5, 0.09, 0.1, dark), box(mid, 8.3, z - s * 0.2, 1.8, 0.24, 0.3, brass), box(mid, 5.1, z - s * 0.2, 1.8, 0.2, 0.4, oak))
        if (i % 2 === 0) a.push(...banner(mid, 4.9, z - s * 0.62, 1.4, gallery ? 2.4 : 3, s > 0 ? Math.PI : 0, i % 4 ? 0x7c2a30 : house, light))
        else {
          a.push(drum(mid, 3.05, z - s * 0.6, 0.62, 0.14, dyes[i % 5], 'z', 0.62, 16), drum(mid, 3.05, z - s * 0.68, 0.66, 0.07, brass, 'z', 0.6, 16), drum(mid, 3.05, z - s * 0.74, 0.17, 0.12, brass, 'z', 0.1, 8))
          for (const k of [-1, 1]) a.push(beam([mid - k * 0.85, 2.3, z - s * 0.55], [mid + k * 0.85, 3.9, z - s * 0.55], 0.07, oak))
        }
      }
      mesh(a, paint, g)
      mesh(shine, this.lit, g)
      this.walls.push({ mesh: g, hidden: (at) => at.z * s > -1 })
      this.add(g)
    }
    side(-1)
    side(1)

    // ---- The doors you've come in by, and nobody's shut them. ----
    const west: Shape[] = [], glow: Shape[] = []
    for (const s of [-1, 1]) {
      west.push(box(-w - 0.5, 4.4, s * 7, 0.9, 9.4, 8.6, stone), box(-w - 0.2, 4, s * 2.75, 0.9, 8.4, 0.6, timber), box(-w + 0.1, 2.9, s * 2.75, 0.5, 0.4, 0.9, brass))
      const leaf: Shape[] = [box(0, 3.4, 0, 0.24, 7, 2.5, timber)]
      for (let i = 0; i < 4; i++) leaf.push(box(0.14, 0.9 + i * 1.7, 0, 0.08, 0.24, 2.4, iron))
      for (let i = 0; i < 5; i++) leaf.push(box(0.12, 3.4, -1 + i * 0.5, 0.05, 6.8, 0.06, dark))
      leaf.push(tint(new T.TorusGeometry(0.34, 0.06, 5, 14).rotateY(1.57).translate(0.26, 2.6, -s * 0.7), brass))
      for (const g of leaf) west.push(g.translate(0, 0, -s * 1.25).rotateY(-s * 1.15).translate(-w - 0.1, 0, s * 2.6))
      west.push(...banner(-w + 0.06, 8, s * 6.4, 2.2, 4.6, Math.PI / 2, house, light))
      glow.push(tint(new T.SphereGeometry(0.2, 8, 6).translate(-w + 0.3, 3.4, s * 3.6), 0xffa040, 1.8))
      west.push(drum(-w + 0.3, 3.14, s * 3.6, 0.1, 0.4, iron, 'y', 0.24, 8))
    }
    west.push(box(-w - 0.4, 8, 0, 0.9, 1.6, 6, timber), box(-w + 0.1, 7.5, 0, 0.4, 0.5, 5.6, brass), drum(-w + 0.15, 8.3, 0, 0.7, 0.2, bone, 'x', 0.7, 18), box(-w - 3, 0, 0, 5, 0.1, 5, stone))
    const door = new T.Group()
    mesh(west, paint, door)
    mesh(glow, this.lit, door)
    this.walls.push({ mesh: door, hidden: (at) => at.x < 2 })
    this.add(door)
    const east: Shape[] = [box(w + 7, 4.4, 0, 0.8, 9.4, fieldHeight + 4, timber), box(w + 3.4, 0.9, 0, 7, 1.9, fieldHeight + 2, stone)]
    for (const s of [-1, 1]) {
      east.push(box(w + 3.5, 4.4, s * (h + 0.5), 7.4, 9.4, 0.8, timber), ...banner(w + 6.4, 9, s * 8.2, 2.6, 6, -Math.PI / 2, house, light))
      // Two of the people who built it.
      const x = w + 1.6, z = s * 7.4
      east.push(box(x, 2.3, z, 1.8, 0.9, 1.8, stone), box(x, 3.5, z, 0.9, 1.6, 1.2, 0x7c7068), box(x, 4.9, z, 1.1, 1.4, 1.7, 0x7c7068), box(x - 0.1, 6, z, 0.7, 0.9, 0.7, 0x857a70), box(x - 0.45, 5.95, z, 0.1, 0.1, 0.5, dark), box(x - 0.5, 4.2, z, 0.4, 0.3, 2, 0x7c7068))
      for (const k of [-1, 1]) east.push(beam([x, 6.4, z + k * 0.3], [x + 0.1, 7.2, z + k * 0.75], 0.2, bone), beam([x - 0.7, 1.9, z + k * 0.8], [x - 0.7, 6.9, z + k * 0.8], 0.09, iron))
    }
    const end = new T.Group()
    mesh(east, paint, end)
    this.walls.push({ mesh: end, hidden: (at) => at.x > -2 })
    this.add(end)

    // ---- Overhead. It was a ship once, and then it was the other way up. ----
    const roof: Shape[] = []
    for (let i = 0; i <= 9; i++) {
      const x = -w + i * 4, arch = (a: number): T.Vector3Tuple => [x, 9 + 4.6 * Math.sin(a), -Math.cos(a) * (h + 0.3)]
      for (let k = 0; k < 8; k++) roof.push(beam(arch(k * 0.3927), arch((k + 1) * 0.3927), 0.55, timber))
      roof.push(beam([x, 10.4, -8], [x, 10.4, 8], 0.34, oak))
      if (i === 9) continue
      for (let k = 0; k < 8; k++) {
        const a = arch(k * 0.3927 + 0.196), g = new T.BoxGeometry(4, 0.1, 4.7)
        roof.push(tint(g.rotateX(Math.atan2(Math.cos(k * 0.3927 + 0.196) * 4.6, Math.sin(k * 0.3927 + 0.196) * h) * -1).translate(x + 2, a[1] + 0.4, a[2]), k % 2 ? 0x2c1e1a : 0x34241e))
      }
      if (i < 5) for (const s of [-1, 1]) roof.push(...banner(x + 0.1, 10.2, s * 3.6, 1.7, 3.4, Math.PI / 2, dyes[(i + (s > 0 ? 2 : 0)) % 5 === 3 ? 0 : (i + (s > 0 ? 2 : 0)) % 5], light))
    }
    const candles: Shape[] = []
    for (const x of [-11, -4, 3]) {
      roof.push(tint(new T.TorusGeometry(1.5, 0.09, 5, 20).rotateX(1.57).translate(x, 6.4, 0), iron))
      for (let i = 0; i < 3; i++) roof.push(beam([x + 1.5 * Math.cos(i * 2.09), 6.4, 1.5 * Math.sin(i * 2.09)], [x, 9.6, 0], 0.04, iron))
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628
        roof.push(drum(x + 1.5 * Math.cos(a), 6.56, 1.5 * Math.sin(a), 0.05, 0.24, bone, 'y', 0.05, 5))
        candles.push(tint(new T.ConeGeometry(0.07, 0.24, 5).translate(x + 1.5 * Math.cos(a), 6.8, 1.5 * Math.sin(a)), 0xffc060, 1.8))
      }
    }
    mesh(roof, paint, this.over)
    mesh(candles, this.fire, this.over)
    this.add(this.over)

    // ---- Underfoot, and along the edge of the gallery. ----
    const laid: Shape[] = []
    for (const [k, s] of [2, 1.7, 0.5].entries()) laid.push(box(-4.7, 0.014 + k * 0.005, 0, 22, 0.012, s, [brass, house, 0x7c2a30][k]))
    for (let i = 0; i < 11; i++) laid.push(box(-14.5 + i * 2, 0.03, 0, 0.34, 0.012, 0.34, bone, [0, 0.785, 0]))
    laid.push(box(12, 1.934, 0, 3.6, 0.012, 3.4, house), box(12, 1.94, 0, 3.2, 0.012, 3, 0x5c1e24), tint(new T.RingGeometry(0.9, 1.1, 28).rotateX(-1.57).translate(12, 1.95, 0), brass))
    const rail = -6 * flip
    for (let i = 0; i <= 24; i++) laid.push(box(-11 + i * 0.75, 1.18, rail, 0.1, 0.46, 0.1, timber))
    laid.push(box(-2, 1.43, rail, 18, 0.09, 0.15, oak), box(-2, 0.99, rail, 18, 0.07, 0.17, brass))
    for (let i = 0; i < 6; i++) laid.push(box(-10 + i * 3.2, 0.62, rail + 0.06 * flip, 0.9, 0.62, 0.04, dyes[i % 5]), box(-10 + i * 3.2, 0.62, rail + 0.09 * flip, 0.3, 0.3, 0.02, bone, [0, 0, 0.785]))
    mesh(laid, this.seen)

    // ---- The drum. Lie it down and you could live in it. ----
    const shell: Shape[] = [drum(3, R, 0, R, 6, 0x7c2c22, 'x', R, light ? 28 : 44)]
    for (const x of [0.12, 1.6, 4.4, 5.9]) shell.push(drum(x, R, 0, R + 0.16, 0.3, x < 1 ? brass : iron, 'x', R + 0.16, light ? 28 : 44))
    for (let i = 0; i < 20; i++) {
      const a = i * 0.314
      shell.push(beam([0.2, R + Math.cos(a) * (R + 0.2), Math.sin(a) * (R + 0.2)], [1.6, R + Math.cos(a + 0.157) * (R + 0.2), Math.sin(a + 0.157) * (R + 0.2)], 0.09, hide), beam([1.6, R + Math.cos(a + 0.157) * (R + 0.2), Math.sin(a + 0.157) * (R + 0.2)], [0.2, R + Math.cos(a + 0.314) * (R + 0.2), Math.sin(a + 0.314) * (R + 0.2)], 0.09, hide))
      shell.push(drum(-0.02, R + Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02), 0.13, 0.16, bone, 'x', 0.07, 6))
    }
    // Every house that's ever eaten here, round the rim.
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236
      shell.push(box(3, R + Math.cos(a) * (R + 0.02), Math.sin(a) * (R + 0.02), 2, 0.1, 1.1, dyes[i % 5], [a, 0, 0]), box(3, R + Math.cos(a) * (R + 0.08), Math.sin(a) * (R + 0.08), 0.6, 0.1, 0.5, bone, [a, 0, 0]))
    }
    for (const s of [-1, 1]) for (const x of [0.9, 5]) shell.push(beam([x, -0.1, s * 4.6], [x, 2.6, s * 3.9], 0.6, timber), beam([x, 0, s * 4.8], [x, 0.5, s * 1.6], 0.5, oak))
    for (const s of [-1, 1]) shell.push(box(0.2, 5, s * (R + 0.75), 0.6, 10.2, 0.6, timber), box(0.2, 10.2, s * (R + 0.75), 0.9, 0.4, 0.9, brass), box(-0.06, 5.2, s * (R + 0.75), 0.2, 1, 0.9, iron))
    shell.push(box(0.2, 9.7, 0, 0.5, 0.5, 2 * R + 1.5, timber))
    for (const s of [-1, 1]) shell.push(beam([0.1, 9.9, s * 0.3], [0, 11, s * 1.6], 0.24, bone), beam([0, 11, s * 1.6], [-0.2, 12, s * 1.9], 0.14, bone))
    shell.push(box(-0.05, 9.7, 0, 0.5, 1, 0.9, bone), box(-0.32, 9.8, 0, 0.1, 0.14, 0.7, dark))
    mesh(shell, paint, this.drum)
    const skin: Shape[] = [tint(new T.CircleGeometry(R - 0.05, 40).rotateY(-1.57), hide)]
    skin.push(tint(new T.RingGeometry(R * 0.8, R * 0.86, 40).rotateY(-1.57).translate(-0.02, 0, 0), house), tint(new T.RingGeometry(R * 0.55, R * 0.58, 36).rotateY(-1.57).translate(-0.02, 0, 0), 0x7c4a30))
    for (let i = 0; i < 16; i++) skin.push(tint(new T.CircleGeometry(0.24, 3).rotateZ(1.57).translate(0, R * 0.68, 0).rotateZ(i * 0.3927).rotateY(-1.57).translate(-0.02, 0, 0), i % 2 ? house : 0x7c4a30))
    this.skin = mesh(skin, paint, this.drum)
    this.skin.position.set(-0.05, R, 0)
    // It doesn't match anything. It was let in with a chisel.
    const lump: Shape[] = [], cracks: Shape[] = []
    lump.push(tint(new T.IcosahedronGeometry(1.25, 1).scale(0.3, 1.1, 0.9), night))
    for (let i = 0; i < 9; i++) lump.push(tint(new T.ConeGeometry(0.24, 1.1 + noise(i) * 0.9, 4).translate(0, 1.3 + 0.2 * noise(i + 4), 0).rotateX(i * 0.698 + 0.3 * noise(i)).rotateZ(0.18), night))
    for (let i = 0; i < 11; i++) {
      let a = i * 0.571, r = 1.1
      for (let k = 0; k < 5; k++) {
        const b = a + (noise(i * 7 + k) - 0.5) * 0.5, q = r + 0.35 + 0.35 * noise(i + k * 5)
        if (q > R - 0.4) break
        cracks.push(beam([-0.05, Math.cos(a) * r, Math.sin(a) * r], [-0.05, Math.cos(b) * q, Math.sin(b) * q], 0.09 - k * 0.014, 0xffffff))
        a = b
        r = q
      }
    }
    for (let i = 0; i < 7; i++) cracks.push(beam([-0.38, (noise(i) - 0.5) * 1.8, (noise(i + 5) - 0.5) * 1.3], [-0.36, (noise(i + 9) - 0.5) * 2, (noise(i + 14) - 0.5) * 1.5], 0.05, 0xffffff))
    mesh(lump, new T.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x7a6ab0, side: T.DoubleSide }), this.glass)
    mesh(cracks, this.vein, this.glass)
    this.glass.position.set(-0.12, R, 0)
    this.drum.add(this.glass)
    // Two arms to hit it with, worked from the platform.
    for (const s of [-1, 1]) {
      const arm = new T.Group(), a: Shape[] = [beam([0, 0, 0], [-3.5, 0, 0], 0.26, timber), drum(-3.5, 0, 0, 0.55, 1.5, hide, 'z', 0.55, 12), drum(-3.5, 0, 0, 0.6, 0.3, house, 'z', 0.6, 12), drum(0, 0, 0, 0.32, 0.8, iron, 'y', 0.32, 10), box(-1.2, 0, 0, 0.5, 0.4, 0.4, brass)]
      mesh(a, paint, arm)
      arm.position.set(-0.5, R + s * 0.9, s * (R + 0.75))
      this.arms.push(arm)
      this.drum.add(arm)
    }
    this.drum.position.set(skinAt, 1.9, 0)
    this.add(this.drum)
    this.shards = new T.InstancedMesh(new T.TetrahedronGeometry(0.42, 0), new T.MeshPhongMaterial({ color: night, shininess: 90, specular: 0x7a6ab0 }), light ? 18 : 34)
    this.shards.visible = false
    this.add(this.shards)
    this.wave = new T.Mesh(new T.RingGeometry(0.9, 1, 56), new T.MeshBasicMaterial({ color: 0, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false, fog: false }))
    this.wave.rotation.x = -Math.PI / 2
    this.wave.position.set(skinAt, 0.05, 0)
    this.add(this.wave, this.things, this.flames, this.inner)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.paint(0, false)
  }
  tell(t: Tactical, now: number) {
    const quiet = stopped(t), beating = onBeat(t)
    if (quiet !== this.quiet) this.went = this.started ? now : -1e9
    if (beating && !this.beating) this.began = now
    this.quiet = quiet
    this.beating = beating
    this.first = t.round === 1 && !quiet
    this.started = true
    const mine = t.cover.filter((p) => isTrophy(t, p)), key = mine.join() + '|' + t.walls.join()
    if (key === this.key) return
    this.key = key
    for (const g of [this.things, this.flames, this.inner]) {
      for (const m of g.children as T.Mesh[]) m.geometry.dispose()
      g.clear()
    }
    const fire: Shape[] = [], parts = mine.flatMap((p) => fitting(t, p, p % fieldWidth + 0.5 - fieldWidth / 2, Math.floor(p / fieldWidth) + 0.5 - fieldHeight / 2, heightAt(t.field, p), this.light, fire))
    for (const [list, material, to] of [[parts, this.seen, this.things], [fire, this.fire, this.flames], [t.walls.filter((p) => !t.field!.doors.includes(p)).flatMap((p) => partition(t, p, p % fieldWidth + 0.5 - fieldWidth / 2, Math.floor(p / fieldWidth) + 0.5 - fieldHeight / 2)), this.seen, this.inner]] as const) {
      if (!list.length) continue
      const m = new T.Mesh(mergeGeometries([...list])!, material)
      for (const g of list) g.dispose()
      m.castShadow = m.receiveShadow = !this.light && material === this.seen
      m.frustumCulled = false
      to.add(m)
    }
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0, since = animate ? (now - this.went) / 1000 : 99
    this.fire.color.setScalar(animate ? 0.9 + 0.12 * Math.sin(s * 11) + 0.08 * Math.sin(s * 17.3) : 1)
    // Two and a rest, two and a rest. Between beats they just hold them out.
    const u = (now - this.began) / 1000 / beat, n = Math.floor(u), f = u - n, going = this.beating || this.first && this.filming, on = going && animate, hit = (i: number) => on && n % 4 < 3 && n % 2 === i % 2
    let thump = 0
    for (const [i, arm] of this.arms.entries()) {
      const side = i ? 1 : -1
      // Out along the hall, or flat on the skin.
      const swing = this.quiet ? 0.12 : hit(i) ? (f < 0.72 ? 0.35 * Math.sin(f / 0.72 * Math.PI / 2) * 0.35 : 1 - 0.1 * (f - 0.72)) : on && n && (n - 1) % 4 < 3 && (n - 1) % 2 === i % 2 ? Math.max(0.12, 1 - f * 2.2) : 0.12
      arm.rotation.y = side * swing * 1.42
      if (hit(i) && f >= 0.72) thump = 1
    }
    if (on && n && (n - 1) % 4 < 3) thump = Math.max(thump, Math.exp(-f * 4))
    this.skin.position.x = -0.05 + 0.12 * thump
    this.glass.position.x = -0.12 + 0.12 * thump
    const dead = this.quiet
    this.vein.color.setHex(0x9a4cff).multiplyScalar(dead ? Math.max(0, 1 - since) * 2 : (going ? 1.1 : 0.55 + (animate ? 0.12 * Math.sin(s * 2) : 0)) + 1.4 * thump)
    // It lets go all at once.
    const age = dead ? since - 0.9 : -1
    this.glass.visible = age < 0
    this.shards.visible = age >= 0 && age < 90
    if (this.shards.visible) {
      const k = this.drum.scale.x, cx = this.drum.position.x, cy = this.drum.position.y + R * k
      for (let i = 0; i < this.shards.count; i++) {
        const a = noise(i) * 6.28, r = Math.sqrt(noise(i + 7)) * 1.2 * k, y0 = cy + Math.cos(a) * r, floor = 2, g = 7.5, up = 1.4 * noise(i + 3), drop = (up + Math.sqrt(up * up + 2 * g * (y0 - floor))) / g, v = Math.min(age, drop)
        this.peg.position.set(cx - 0.3 - (0.5 + 1.5 * noise(i + 11)) * v, Math.max(floor, y0 + up * v - g / 2 * v * v), Math.sin(a) * r + (noise(i + 13) - 0.5) * 2.4 * v)
        this.peg.rotation.set(v * 6 * noise(i + 15), v * 5 * noise(i + 17), i)
        this.peg.scale.setScalar((0.5 + 0.9 * noise(i + 19)) * k)
        this.peg.updateMatrix()
        this.shards.setMatrixAt(i, this.peg.matrix)
      }
      this.shards.instanceMatrix.needsUpdate = true
    }
    const old = on && (n % 4 < 3 && f >= 0.72 ? f - 0.72 : (n - 1) % 4 < 3 && n ? f + 0.28 : -1)
    this.wave.visible = old !== false && old >= 0
    if (this.wave.visible) {
      this.wave.scale.setScalar(6 + 24 * (old as number))
      this.wave.material.color.setHex(0x8a3cff).multiplyScalar(0.13 * (1 - (old as number)) ** 1.5)
    }
  }
  cut(_off: boolean, _now: number) {}
  relight(now: number) {
    if (this.quiet) this.went = now
  }
  // On the board it's only as big as the space it stands in, or you'd never see who's behind it.
  duck(lens?: T.Vector3) {
    this.filming = !lens
    this.over.visible = !lens
    this.drum.scale.setScalar(lens ? 0.7 : 1)
    this.inner.scale.y = lens ? 1.1 : 2.5
    this.drum.visible = !lens || lens.x < fieldWidth / 2
    this.lit.color.setScalar(lens ? 0.75 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
  }
}
