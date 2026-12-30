import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldCells, fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import { atBrig, eyes, isGate, notice, stare } from './brig.ts'
import type { Country } from './country.ts'
import { siteFinish, siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import { noise } from './particles.ts'
import { beam, box, drum, tint, type Shape } from './shapes.ts'
import { dirt } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// Prison tender 12. A cell block with an engine on the end of it: one long hall, bars down both sides, and a glass
// room at the far end where somebody can see all of it. They've painted it since the last time anybody escaped.
export const tender: Country = {
  name: 'tender', ground: 0x7a8482, rock: 0x7a8482, soil: 0x20282a, stone: 0x4a5254, stain: [0.94, 1, 1.02], relief: 'dunes', wind: 0, clad: 0x5a6a68, trim: 0xc8622a, marks: [], masts: [],
  lamp: 0xd4ecff, sky: [0x0c1218, 0x04060a, 0x6a88a8], low: { sun: 0xdcecff, power: 2.1, from: [-5, 10, 5], fill: 0x5c7480, haze: 0x080c10, disc: [0.6, 0.4, -0.7] },
}
const steel = 0x6c777c, dull = 0x495256, dark = 0x1a1e20, green = 0x55756c, cream = 0xb9b6a2, orange = 0xc8622a, suit = 0xd86a24, white = 0xd8dcd6, yellow = 0xc99a2c, blue = 0x35506a, wood = 0x7a5a3c, hullPlate = 0x8a969a, card = 0x9a7a50
const glow = { transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor } as const
const col = (p: number) => p % fieldWidth, row = (p: number) => Math.floor(p / fieldWidth)
export const isFixture = (t: Tactical, p: number) => atBrig(t) && t.cover.includes(p) && !t.walls.includes(p) && !t.field!.tanks.includes(p) && !t.field!.doors.includes(p)
// Tubes, all the way down the hall and along both the back ways. One of them flickers.
export const tubes: [x: number, y: number, power: number][] = [
  [8.5, 10, 1.9], [12.5, 10, 1.9], [16.5, 10, 1.9], [20.5, 10, 1.9], [24, 10, 1.7], [29, 8, 1.6], [29, 12.5, 1.6], [3, 9, 1.7], [3, 13, 1.2], [3, 2, 1], [3, 19, 1],
  [9, 1.5, 1.2], [15, 1.5, 1.2], [21, 1.5, 1.2], [9, 19.5, 1.2], [15, 19.5, 1.2], [21, 19.5, 1.2], [28.5, 2, 1.2], [28, 18, 1.2],
]
const inCell = (p: number) => col(p) > 6 && col(p) < 22 && [4, 5, 15, 16].includes(row(p)) || col(p) > 26 && row(p) > 19
const glazed = (p: number) => col(p) === 26 && row(p) > 5 && row(p) < 15

// Somebody in orange, with their hands on the bars.
function inmate(x: number, z: number, i: number, turn: number, tash = false): Shape[] {
  const n = noise(i * 7 + 2), h = 0.98 + 0.14 * n, skin = [0xd0a078, 0x7a5238, 0xe0b894, 0x9a6a4c][i % 4], hair = [0x2a1d16, 0x8a8a86, 0x5a3520, 0x1a1a1c][(i + 1) % 4], coat = tash ? blue : suit
  const one = [
    box(-0.07, h * 0.24, 0, 0.1, h * 0.48, 0.13, tash ? dark : suit), box(0.07, h * 0.24, 0, 0.1, h * 0.48, 0.13, tash ? dark : suit), box(0, h * 0.62, 0, 0.28, h * 0.34, 0.17, coat), box(0, h * 0.7, 0.088, 0.16, 0.05, 0.01, tash ? yellow : white),
    tint(new T.SphereGeometry(0.083, 8, 6).scale(1, 1.2, 1).translate(0, h * 0.91, 0.01), skin), tint(new T.SphereGeometry(0.088, 8, 5, 0, 6.3, 0, 1.5).scale(1, 1.1, 1).translate(0, h * 0.925, -0.008), hair),
  ]
  for (const s of [-1, 1]) one.push(beam([s * 0.16, h * 0.76, 0], [s * 0.19, h * 0.62, 0.13], 0.075, coat), beam([s * 0.19, h * 0.62, 0.13], [s * 0.14, h * 0.78, 0.26], 0.06, tash ? coat : skin))
  if (tash) one.push(box(0, h * 0.885, 0.085, 0.13, 0.032, 0.03, 0x6a4a30), box(0, h * 0.99, 0.01, 0.2, 0.05, 0.2, blue), box(0, h * 0.965, 0.1, 0.2, 0.02, 0.1, dark))
  return one.map((g) => g.rotateY(turn).translate(x, 0, z))
}

// What there is to hide behind, and most of it's bolted down.
function thing(t: Tactical, p: number, x: number, z: number, y: number, lit: Shape[]) {
  const n = noise(p * 7 + 3), v = noise(p * 11 + 5), one: Shape[] = [], shine: Shape[] = []
  if (y > 0) {
    // The control room. Every light on it is a door, or a camera, or somebody's tea going cold.
    one.push(box(0, 0.34, 0, 0.96, 0.68, 0.62, dull), box(0, 0.72, 0.06, 1, 0.08, 0.74, steel), box(0, 0.98, -0.2, 0.94, 0.5, 0.12, dark, [-0.16, 0, 0]))
    for (let i = 0; i < 3; i++) shine.push(box(-0.3 + i * 0.3, 0.99, -0.125, 0.26, 0.3, 0.02, i === Math.floor(n * 3) ? 0x9fe0c0 : 0x4a86a0, [-0.16, 0, 0]))
    for (let i = 0; i < 10; i++) shine.push(box(-0.4 + (i % 5) * 0.2, 0.775, 0.12 + Math.floor(i / 5) * 0.16, 0.07, 0.03, 0.07, noise(p + i * 3) > 0.7 ? 0xff5030 : noise(p + i) > 0.5 ? 0xffc050 : 0x52d08a))
    one.push(drum(0.36, 0.82, 0.32, 0.05, 0.1, white, 'y', 0.05, 8))
  } else if (inCell(p)) {
    // A bunk, a blanket and a bucket.
    one.push(box(0, 0.36, 0, 0.98, 0.08, 0.7, steel), box(0, 0.44, 0, 0.94, 0.09, 0.64, white), box(0.14, 0.5, 0, 0.62, 0.07, 0.68, v > 0.5 ? 0x8a5a4a : 0x5f6f78), box(-0.36, 0.52, 0, 0.18, 0.08, 0.42, cream))
    for (const s of [-1, 1]) one.push(box(s * 0.45, 0.6, -0.33, 0.06, 1.2, 0.06, dull))
    one.push(box(0, 1.02, -0.06, 0.96, 0.07, 0.6, steel), box(0, 1.09, -0.06, 0.92, 0.08, 0.54, 0x7a8288), drum(0.34, 0.13, 0.42, 0.13, 0.26, steel, 'y', 0.15, 10))
  } else if (col(p) < 6) {
    if (n < 0.4) {
      // Reception. Name, number, everything out of your pockets.
      one.push(box(0, 0.4, 0, 0.98, 0.8, 0.56, green), box(0, 0.83, 0.02, 1.04, 0.07, 0.68, steel), box(0, 0.2, 0.285, 0.98, 0.12, 0.02, orange), box(-0.2, 0.88, 0, 0.34, 0.03, 0.26, white, [0, 0.3, 0]), box(0.26, 0.93, -0.06, 0.26, 0.14, 0.2, card))
      shine.push(box(0.26, 1.02, 0.1, 0.05, 0.02, 0.05, 0xff5030))
    } else if (n < 0.72) {
      // A trolley of the things they put on your wrists.
      one.push(box(0, 0.3, 0, 0.9, 0.06, 0.56, steel), box(0, 0.72, 0, 0.9, 0.06, 0.56, steel))
      for (const a of [-0.42, 0.42]) for (const b of [-0.25, 0.25]) one.push(box(a, 0.46, b, 0.05, 0.84, 0.05, dull), drum(a, 0.05, b, 0.06, 0.05, dark, 'z', 0.06, 8))
      for (let i = 0; i < 6; i++) one.push(tint(new T.TorusGeometry(0.09, 0.022, 5, 10).rotateX(1.57 + 0.3 * noise(i + p)).translate(-0.33 + (i % 3) * 0.3, 0.77 + 0.02 * i, -0.12 + 0.24 * Math.floor(i / 3)), yellow))
      one.push(box(0.1, 0.44, 0, 0.6, 0.22, 0.42, suit))
    } else one.push(box(0, 0.36, 0, 0.94, 0.72, 0.86, blue), box(0, 0.74, 0, 1, 0.07, 0.92, dull), box(0, 0.4, 0.44, 0.5, 0.26, 0.02, white), box(0, 0.94, 0, 0.6, 0.34, 0.5, card, [0, v, 0]))
  } else if (row(p) > 6 && row(p) < 14 && col(p) < 26) {
    if (n < 0.55) {
      // Dinner's at six. It's all one piece, so that nobody can throw it.
      one.push(box(0, 0.6, 0, 0.94, 0.07, 0.74, steel), box(0, 0.3, 0, 0.16, 0.6, 0.16, dull), box(0, 0.03, 0, 0.5, 0.05, 0.5, dull))
      for (const [a, b] of [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]]) one.push(drum(a * 0.92, 0.34, b * 0.92, 0.13, 0.05, orange, 'y', 0.13, 10), beam([a * 0.92, 0.32, b * 0.92], [a * 0.3, 0.2, b * 0.3], 0.05, dull))
      for (let i = 0; i < 2; i++) one.push(box(-0.24 + i * 0.46, 0.65, 0.1 - i * 0.2, 0.32, 0.03, 0.24, i ? 0x4a86a0 : 0x8a9a8c, [0, noise(p + i), 0]), drum(-0.3 + i * 0.46, 0.7, 0.1 - i * 0.2, 0.045, 0.09, white, 'y', 0.055, 7))
    } else if (n < 0.8) {
      // Where a warder sits.
      one.push(box(0, 0.42, 0, 0.8, 0.84, 0.8, green), box(0, 0.87, 0, 0.9, 0.08, 0.9, steel), box(0, 0.2, 0, 0.82, 0.12, 0.82, orange), box(0.1, 0.96, 0, 0.3, 0.1, 0.2, dark), drum(-0.24, 0.96, 0.16, 0.05, 0.1, white, 'y', 0.05, 8))
      shine.push(box(0.1, 0.98, 0.11, 0.22, 0.05, 0.01, 0x9fe0c0))
    } else {
      // Somebody's halfway through the floor.
      one.push(box(0, 0.36, 0, 0.72, 0.4, 0.5, yellow), box(0, 0.6, 0, 0.78, 0.08, 0.56, dull), beam([0.1, 0.4, 0], [0.42, 1.36, 0.12], 0.04, wood), box(-0.2, 0.7, 0, 0.2, 0.14, 0.3, white))
      for (const a of [-0.28, 0.28]) for (const b of [-0.2, 0.2]) one.push(drum(a, 0.08, b, 0.08, 0.06, dark, 'z', 0.08, 8))
    }
  } else if (n < 0.45) {
    // Lost property. Everything anybody ever came aboard with, in a box with a number on.
    for (const s of [-0.46, 0.46]) one.push(box(s, 0.62, 0, 0.05, 1.24, 0.6, dull))
    for (let k = 0; k < 3; k++) {
      one.push(box(0, 0.1 + k * 0.42, 0, 0.94, 0.05, 0.6, steel))
      for (let i = 0; i < 3; i++) if (noise(p * 3 + k * 5 + i) > 0.18) one.push(box(-0.3 + i * 0.3, 0.25 + k * 0.42, 0.02, 0.25, 0.25, 0.46, noise(p + k + i * 4) > 0.75 ? blue : card), box(-0.3 + i * 0.3, 0.26 + k * 0.42, 0.255, 0.13, 0.09, 0.01, white))
    }
  } else if (n < 0.75) {
    // The laundry.
    one.push(box(0, 0.42, 0, 0.9, 0.56, 0.66, 0x8a9296), box(0, 0.7, 0, 0.96, 0.05, 0.72, dull), box(0, 0.74, 0, 0.8, 0.14, 0.56, suit, [0.05, 0.1, 0.06]), box(0.15, 0.84, 0.06, 0.4, 0.12, 0.34, noise(p) > 0.5 ? white : suit, [0, 0.6, 0.2]))
    for (const a of [-0.36, 0.36]) for (const b of [-0.26, 0.26]) one.push(drum(a, 0.07, b, 0.07, 0.06, dark, 'z', 0.07, 8))
  } else {
    for (const s of [-0.24, 0.24]) one.push(box(s, 0.62, 0, 0.44, 1.24, 0.6, s > 0 ? green : 0x4c6a62), box(s, 0.95, 0.31, 0.26, 0.03, 0.02, dark), box(s, 0.88, 0.31, 0.26, 0.03, 0.02, dark), box(s + 0.14, 0.6, 0.31, 0.03, 0.12, 0.03, steel))
    one.push(box(0, 1.27, 0, 0.98, 0.06, 0.66, dull))
  }
  // Up against whatever's behind it.
  const back = [[0, -1, 0], [0, 1, Math.PI], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2]].find(([dx, dz]) => t.walls.includes(p + dx + dz * fieldWidth))
  const turn = back ? back[2] : Math.floor(v * 4) * Math.PI / 2
  for (const g of [...one, ...shine]) g.rotateY(turn).translate(x, y, z)
  lit.push(...shine)
  return one
}

// Painted on: big figures in front of every cell, and on the side of her.
function sign(text: string, wide: number, high: number, ink: string) {
  const c = document.createElement('canvas')
  c.width = wide
  c.height = high
  const g = c.getContext('2d')!
  g.font = `900 ${high * 0.86}px "Arial Narrow", Impact, "Liberation Sans Narrow", Arial, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = ink
  g.fillText(text, wide / 2, high * 0.54, wide * 0.96)
  // Forty years of boots.
  g.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 90; i++) {
    g.globalAlpha = 0.5 * noise(i + text.length)
    g.fillRect(noise(i * 3 + text.length) * wide, noise(i * 5 + 1) * high, 2 + 14 * noise(i + 9), 1 + 4 * noise(i + 2))
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

type Gate = { p: number; leaf: T.Object3D; all: T.Group; lamp: T.MeshBasicMaterial; open: boolean; since: number }
type Cam = { head: T.Group; ray: T.Object3D; want: number; now: number; at: number }

export class Prison extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private tubes = new T.MeshBasicMaterial({ color: 0xffffff, fog: false })
  private bad = new T.MeshBasicMaterial({ color: 0, fog: false })
  private sirens = new T.MeshBasicMaterial({ color: 0xff3018, ...glow })
  private rays = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, ...glow })
  private board = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private seen: T.MeshStandardMaterial
  private things = new T.Group()
  private gates: Gate[] = []
  private cams: Cam[] = []
  private people: T.Mesh[] = []
  private cobb: T.Object3D
  private other: T.Object3D
  private lead = new T.Vector3()
  private walked = 0
  private high: T.InstancedMesh
  private panes: T.Group = new T.Group()
  private roof = new T.Group()
  private over = new T.Group()
  private boat = new T.Group()
  private beacons = new T.Group()
  private lever = new T.Group()
  private red = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xff3a20, ...glow }))
  private gold = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffa020, ...glow }))
  private near: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private key = ''
  private looked = ''
  private dark = false
  private loud = false
  private state = 'quiet'
  private started = false
  private vista = false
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
    const w = fieldWidth / 2, h = fieldHeight / 2, at = (p: number): [number, number] => [col(p) + 0.5 - w, row(p) + 0.5 - h], field = t.field!
    this.seen = new T.MeshStandardMaterial({ color: 0xc4c8c6, vertexColors: true, roughness: 0.7, metalness: 0.1, side: T.DoubleSide })
    this.seen.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, siteUniforms, { dirt: { value: dirt() } })
      shader.vertexShader = siteVertex(shader.vertexShader)
      shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)), true)
        .replace('#include <common>', '#include <common>\nuniform sampler2D dirt;')
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 lie=vSite.xz*1.1+vSite.y*vec2(.9,1.3);
diffuseColor.rgb*=(.76+.36*texture2D(dirt,lie*1.7).g)*(.84+.24*texture2D(dirt,lie*.31).r);`)
    }
    this.seen.customProgramCacheKey = () => 'warhall'

    // ---- Walls: two coats of paint, a stripe, and whatever runs along the top. ----
    const solid = t.walls.filter((p) => !field.doors.includes(p)), isWall = new Set(solid), inner: Shape[] = [], shine: Shape[] = []
    const window = solid.filter(glazed), plain = solid.filter((p) => !glazed(p))
    for (const p of solid) {
      const [x, z] = at(p), glass = glazed(p), top = glass ? 1.08 : 0.92
      inner.push(box(x, top / 2, z, 0.94, top, 0.94, dull), box(x, top + 0.03, z, 1.01, 0.07, 1.01, glass ? orange : 0x3a4346))
      const along = isWall.has(p - 1) || isWall.has(p + 1)
      if (!glass) inner.push(along ? drum(x, top + 0.09, z - 0.2, 0.05, 1, steel, 'x', 0.05, 6) : drum(x - 0.2, top + 0.09, z, 0.05, 1, steel, 'z', 0.05, 6), along ? drum(x, top + 0.09, z + 0.1, 0.035, 1, orange, 'x', 0.035, 6) : drum(x + 0.1, top + 0.09, z, 0.035, 1, orange, 'z', 0.035, 6))
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = p + dx + dz * fieldWidth
        if (isWall.has(q) || col(p) + dx < 0 || col(p) + dx >= fieldWidth || row(p) + dz < 0 || row(p) + dz >= fieldHeight) continue
        const turn = Math.atan2(dx, dz), face = [box(0, 0.07, 0.48, 1, 0.14, 0.05, dark), box(0, 0.33, 0.475, 0.985, 0.38, 0.03, inCell(q) ? 0x7c8a86 : green), box(0, 0.55, 0.48, 1, 0.055, 0.035, orange), box(0, 0.74, 0.475, 0.985, 0.32, 0.03, cream)]
        const k = noise(p * 13 + dx * 3 + dz * 7)
        if (k > 0.82) face.push(box(0, 0.7, 0.52, 0.42, 0.26, 0.07, steel), ...[-0.08, 0, 0.08].map((y) => box(0, 0.7 + y, 0.56, 0.34, 0.03, 0.02, dark)))
        else if (k > 0.66) shine.push(box(0, 0.78, 0.52, 0.44, 0.07, 0.05, 0xd8f0ff).rotateY(turn).translate(x, 0, z))
        else if (k > 0.56) face.push(box(0.1, 0.62, 0.51, 0.2, 0.3, 0.06, orange), box(0.1, 0.62, 0.545, 0.12, 0.06, 0.02, white))
        for (const s of face) inner.push(s.rotateY(turn).translate(x, 0, z))
      }
    }
    // The floor's painted too: where they queue, and where they aren't to stand.
    for (const z of [-3.1, 2.1]) for (let i = 0; i < (light ? 9 : 18); i++) inner.push(box(-8.5 + (i + 0.5) * 17 / (light ? 9 : 18), 0.012, z, light ? 1.4 : 0.72, 0.01, 0.07, yellow))
    inner.push(box(0.6, 0.011, -0.5, 16.4, 0.008, 1.7, 0x5f7370), box(0.6, 0.012, -1.4, 16.4, 0.01, 0.06, orange), box(0.6, 0.012, 0.4, 16.4, 0.01, 0.06, orange))
    // The front of the control room, and a rail so that nobody falls on a prisoner.
    for (const p of fieldCells) {
      const y = heightAt(field, p), [x, z] = at(p)
      if (y < 0.9 || field.steps.includes(p) || isWall.has(p)) continue
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = p + dx + dz * fieldWidth
        if (row(p) + dz < 0 || col(p) + dx >= fieldWidth || heightAt(field, q) >= y || field.steps.includes(q) || isWall.has(q)) continue
        const turn = Math.atan2(dx, dz)
        for (const s of [box(0, 0.5, 0.46, 1.02, 0.96, 0.06, green), box(0, 0.88, 0.49, 1.02, 0.1, 0.04, orange), box(0, 1.3, 0.46, 1.02, 0.05, 0.05, steel), box(-0.48, 1.12, 0.46, 0.05, 0.4, 0.05, steel)]) inner.push(s.rotateY(turn).translate(x, 0, z))
      }
    }
    // ---- The desk. Nine switches, and a handle with a cover on it that somebody's left up. ----
    const [dx, dz] = at(t.brig?.desk ?? 10 * fieldWidth + 30), dy = heightAt(field, t.brig?.desk ?? 10 * fieldWidth + 30)
    inner.push(box(dx + 0.36, dy + 0.4, dz, 0.42, 0.8, 1.5, dull), box(dx + 0.32, dy + 0.84, dz, 0.56, 0.08, 1.6, steel, [0, 0, 0.2]), box(dx + 0.52, dy + 1.12, dz, 0.1, 0.56, 1.6, green))
    const keys: Shape[] = []
    for (let i = 0; i < 9; i++) keys.push(box(dx + 0.2 + 0.16 * Math.floor(i / 5), dy + 0.87 + 0.03 * Math.floor(i / 5), dz - 0.62 + (i % 5) * 0.2, 0.08, 0.05, 0.08, i === 8 ? 0x58e090 : 0xff6a30), box(dx + 0.465, dy + 1.2, dz - 0.62 + (i % 5) * 0.24, 0.02, 0.18, 0.18, i % 3 ? 0x3f7a8c : 0x8fd0b8))
    mesh(keys, this.board)
    mesh([box(0, 0.16, 0, 0.05, 0.34, 0.05, steel), box(0, 0.35, 0, 0.12, 0.1, 0.26, 0xe03a20)], paint, this.lever)
    this.lever.position.set(dx + 0.24, dy + 0.86, dz + 0.58)
    this.add(this.lever)
    mesh(inner, this.seen).castShadow = !light
    mesh(shine, this.lit)

    // The rest of the height of them, when there's a camera down there with you.
    const tallWall = mergeGeometries([box(0, 1.75, 0, 0.94, 1.7, 0.94, dull), box(0, 1.7, 0, 1, 1.5, 0.98, cream), box(0, 1.7, 0, 0.98, 1.5, 1, cream), box(0, 1.16, 0, 1.03, 0.08, 1.03, orange), box(0, 2.52, 0, 1.06, 0.16, 1.06, steel), box(0, 2.2, 0, 1.04, 0.05, 1.04, green)])!
    this.high = new T.InstancedMesh(tallWall, this.seen, plain.length)
    this.high.userData.cells = plain
    this.add(this.high)
    // And the glass.
    const frames: Shape[] = [], sheet: Shape[] = []
    for (const p of window) {
      const [x, z] = at(p)
      frames.push(box(x, 1.75, z - 0.48, 0.12, 1.4, 0.07, steel), box(x, 2.5, z, 0.3, 0.16, 1.04, orange), box(x, 1.14, z, 0.3, 0.08, 1.04, steel))
      sheet.push(tint(new T.PlaneGeometry(0.96, 1.3).rotateY(-Math.PI / 2).translate(x, 1.8, z), 0x1c3a40))
    }
    mesh(frames, paint, this.panes)
    mesh(sheet, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, ...glow }), this.panes)
    this.add(this.panes)

    // ---- Bars. ----
    const bars = fieldCells.filter((p) => isGate(t, p))
    for (const [i, p] of bars.entries()) {
      const [x, z] = at(p), all = new T.Group(), leaf = new T.Group(), rails: Shape[] = [], lamp = new T.MeshBasicMaterial({ fog: false })
      for (let k = 0; k < 7; k++) rails.push(drum(-0.39 + k * 0.13, 0.47, 0, 0.022, 0.92, 0xaab4b8, 'y', 0.022, light ? 5 : 7))
      for (const y of [0.06, 0.5, 0.9]) rails.push(box(0, y, 0, 0.92, 0.06, 0.07, y === 0.5 ? orange : steel))
      rails.push(box(0.3, 0.5, 0, 0.2, 0.2, 0.13, dark))
      mesh(rails, paint, leaf)
      all.add(leaf)
      mesh([box(-0.5, 0.48, 0, 0.09, 0.96, 0.62, orange), box(0.5, 0.48, 0, 0.09, 0.96, 0.62, orange), box(0, 0.97, 0, 1.08, 0.07, 0.62, dull)], paint, all)
      const front = row(p) === 6 ? 1 : -1
      all.add(new T.Mesh(new T.BoxGeometry(0.62, 0.055, 0.1).translate(0, 0.98, front * 0.3), lamp))
      all.position.set(x, 0, z)
      this.add(all)
      this.gates.push({ p, leaf, all, lamp, open: false, since: -1e9 })
      // Which one it is, on the floor outside.
      const plate = new T.Mesh(new T.PlaneGeometry(0.9, 0.66).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: sign(String(i + 1).padStart(2, '0'), 128, 96, '#e8e2c8'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
      plate.position.set(x, 0.022, z + front * 0.98)
      this.add(plate)
    }
    // Whoever's behind them.
    for (const [i, g] of (t.crossing?.groups ?? []).entries()) {
      const north = i < 3, p = t.brig ? t.brig.doors[i] : g.pos, [x, z] = at(p), s = north ? -1 : 1
      this.people.push(mesh([...inmate(x - 0.2, z + s * 0.52, i * 2, north ? 0 : Math.PI), ...inmate(x + 0.24, z + s * 0.62, i * 2 + 1, north ? 0.2 : Math.PI - 0.2)], paint))
    }
    const [cx, cz] = at(t.brig?.cobb ?? 20 * fieldWidth + 30)
    // Arms folded. He's told them who he is.
    this.cobb = mesh(inmate(0, 0, 2, 0, true), paint)
    this.other = mesh(inmate(0, 0, 5, 0), paint)
    this.lead.set(cx, 0, cz)
    this.cobb.position.copy(this.lead)
    this.cobb.rotation.y = Math.PI * 0.8

    // ---- Cameras, each on its arm. ----
    for (const c of t.brig?.cams ?? []) {
      const [x, z] = at(c.at), head = new T.Group(), ray = new T.Group()
      mesh([drum(x, 1.05, z, 0.05, 2.1, dull, 'y', 0.06, 8), drum(x, 0.05, z, 0.2, 0.1, dark, 'y', 0.16, 10), box(x, 0.5, z, 0.16, 0.22, 0.16, orange)], paint)
      mesh([box(0.06, 0, 0, 0.5, 0.2, 0.22, white), box(0.06, 0.12, 0, 0.56, 0.04, 0.28, orange), drum(0.36, 0, 0, 0.09, 0.14, dark, 'x', 0.09, 12)], paint, head)
      head.add(new T.Mesh(new T.SphereGeometry(0.06, 8, 6).translate(0.43, 0, 0), this.bad))
      const cone = new T.ConeGeometry(notice * 0.3, notice, light ? 20 : 36, 1, true).rotateZ(Math.PI / 2).translate(notice / 2, 0, 0), many = cone.attributes.position.count, shade = new Float32Array(many * 3)
      for (let i = 0; i < many; i++) {
        const k = Math.max(0, 1 - cone.attributes.position.getX(i) / notice) ** 1.2
        shade.set([0.3 * k, 0.1 * k, 0.05 * k], i * 3)
      }
      cone.setAttribute('color', new T.BufferAttribute(shade, 3))
      ray.add(new T.Mesh(cone, this.rays))
      ray.position.x = 0.42
      head.add(ray)
      head.position.set(x, 2.12, z)
      head.rotation.order = 'YXZ'
      this.add(head)
      this.cams.push({ head, ray, want: 0, now: 0, at: 0 })
    }
    this.add(this.red, this.gold)

    // ---- What's going to go off when somebody notices. ----
    const lens: Shape[] = [], horns: Shape[] = []
    for (const [x, z] of [[-9, -3.7], [-9, 2.7], [-0.5, -3.7], [-0.5, 2.7], [9.6, -3.7], [9.6, 2.7], [-13, -8], [12, -9.4], [13, 6], [3, 9.6], [3, -10]]) {
      horns.push(box(x, 1.12, z, 0.2, 0.12, 0.2, dark))
      lens.push(drum(x, 1.24, z, 0.085, 0.15, 0xffffff, 'y', 0.07, 8))
      const g = new T.PlaneGeometry(2.8, 0.5).translate(1.4, 0, 0).rotateX(-Math.PI / 2), c = new Float32Array(12)
      for (let i = 0; i < 4; i++) if (g.attributes.position.getX(i) < 1) c.set([1, 1, 1], i * 3)
      const spin = new T.Mesh(g.setAttribute('color', new T.BufferAttribute(c, 3)), this.sirens)
      spin.position.set(x, 1.24, z)
      this.beacons.add(spin)
    }
    this.sirens.vertexColors = true
    this.sirens.side = T.DoubleSide
    mesh(horns, paint)
    mesh(lens, this.bad)
    this.add(this.beacons)

    // ---- Overhead. Only there when you're looking along it. ----
    const deck: Shape[] = [], strip: Shape[] = [], top = 3.05
    deck.push(box(0, top + 0.1, 0, fieldWidth, 0.2, fieldHeight, 0x343c40))
    for (let i = 0; i <= 10; i++) deck.push(box(-w + i * 3.2, top - 0.1, 0, 0.24, 0.3, fieldHeight, dull))
    for (const [z, r, c] of [[-2.9, 0.16, steel], [-2.5, 0.09, orange], [2, 0.16, steel], [1.6, 0.09, green], [-9.6, 0.14, steel], [9.4, 0.14, steel]]) deck.push(drum(0, top - 0.24, z, r, fieldWidth, c, 'x', r, 8))
    for (const [x, y] of tubes) {
      const X = x + 0.5 - w, Z = y + 0.5 - h
      deck.push(box(X, top - 0.14, Z, 1.8, 0.1, 0.36, white))
      for (const s of [-0.09, 0.09]) strip.push(box(X, top - 0.21, Z + s, 1.66, 0.05, 0.07, 0xffffff))
    }
    // A walk down the middle of the hall, for looking down through.
    deck.push(box(0.4, 2.3, -0.5, 17.4, 0.05, 0.9, 0x2c3438))
    for (const s of [-0.45, 0.45]) {
      deck.push(box(0.4, 2.62, -0.5 + s, 17.4, 0.04, 0.04, orange), box(0.4, 2.3, -0.5 + s, 17.4, 0.1, 0.05, steel))
      for (let i = 0; i < 12; i++) deck.push(box(-8 + i * 1.52, 2.46, -0.5 + s, 0.04, 0.34, 0.04, steel))
    }
    for (let i = 0; i < 6; i++) deck.push(drum(-7.4 + i * 3.1, 2.7, -0.5, 0.03, 0.8, dull, 'y', 0.03, 5))
    mesh(deck, paint, this.over)
    mesh(strip, this.tubes, this.over)
    this.add(this.over)

    // ---- Outside: the edge of the deck, and then the whole ugly length of her. ----
    const rim: Shape[] = [], shell: Shape[] = [], ports: Shape[] = [], lamps: Shape[] = []
    for (const s of [-1, 1]) {
      rim.push(box(0, -0.35, s * (h + 0.45), fieldWidth + 1.8, 1.1, 0.9, hullPlate), box(0, 0.24, s * (h + 0.3), fieldWidth + 1.8, 0.1, 0.6, orange), box(0, -2.6, s * (h - 0.5), fieldWidth + 1, 3.6, 0.8, dull))
      for (let i = 0; i <= 8; i++) rim.push(box(-w + i * 4, -1.1, s * (h + 0.6), 0.5, 3, 1.1, steel))
      for (let i = 0; i < 16; i++) if (noise(i * 3 + s) > 0.45) ports.push(box(-w + 1 + i * 2, -1.7, s * (h - 0.08), 0.6, 0.22, 0.06, noise(i + s * 4) > 0.5 ? 0xffd090 : 0x9cc4d8))
      shell.push(box(0, 1.9, s * (h + 0.5), fieldWidth + 1.8, 3.4, 0.7, hullPlate), box(0, 3.7, s * (h - 1.3), fieldWidth + 1.8, 0.5, 4.2, dull, [s * 0.16, 0, 0]))
      for (let i = 0; i <= 16; i++) shell.push(box(-w + i * 2, 1.9, s * (h + 0.9), i % 4 ? 0.12 : 0.6, 3.6, 0.3, i % 4 ? dull : steel))
      for (let i = 0; i < 16; i++) {
        const x = -w + 1 + i * 2
        if (i > 4 && i < 11) continue
        shell.push(box(x, 2.4, s * (h + 0.86), 1, 0.34, 0.06, dark))
        if (noise(i * 7 + s) > 0.35) lamps.push(box(x, 2.4, s * (h + 0.9), 0.9, 0.22, 0.04, noise(i + 3) > 0.6 ? 0xffd090 : 0xa8d4e8))
        for (let b = 0; b < 4; b++) shell.push(box(x - 0.3 + b * 0.2, 2.4, s * (h + 0.94), 0.04, 0.34, 0.04, steel))
      }
      shell.push(box(0, 0.7, s * (h + 0.87), fieldWidth + 1.8, 0.5, 0.05, orange))
      const name = new T.Mesh(new T.PlaneGeometry(10.4, 2.1), new T.MeshLambertMaterial({ map: sign('TENDER 12', 1024, 200, '#f0e8d0'), transparent: true, side: T.DoubleSide }))
      name.position.set(0, 2.15, s * (h + 1.08))
      name.rotation.y = s > 0 ? 0 : Math.PI
      this.roof.add(name)
    }
    for (const s of [-1, 1]) rim.push(box(s * (w + 0.45), -0.35, 0, 0.9, 1.1, fieldHeight + 1.8, hullPlate), box(s * (w - 0.4), -2.6, 0, 0.8, 3.6, fieldHeight - 1, dull))
    rim.push(box(0, -4.6, 0, fieldWidth - 3, 0.6, fieldHeight - 4, dark))
    shell.push(box(0, 3.6, 0, fieldWidth + 1.4, 0.5, fieldHeight - 3, hullPlate), box(4, 4.3, 0, 15, 1, 5, steel), box(12.8, 5.2, 0, 4.4, 2.2, 6.4, hullPlate), box(12.8, 6.4, 0, 4.8, 0.24, 6.8, orange), box(-9, 4.1, 0, 4, 0.7, 8, dull))
    for (let i = 0; i < 6; i++) lamps.push(box(10.56, 5.6, -2.5 + i, 0.06, 0.6, 0.76, 0x9fe0d0))
    for (let i = 0; i < 8; i++) shell.push(box(-14 + i * 4, 3.95, (i % 2 ? 1 : -1) * 6, 1.6, 0.4 + 0.5 * noise(i), 1.6, i % 3 ? dull : steel))
    // Searchlights, and an aerial with a red light on it.
    shell.push(beam([12.8, 6.4, 1.6], [12.8, 10, 1.6], 0.12, steel), beam([11.8, 9, 1.6], [13.8, 9, 1.6], 0.07, steel))
    // Four engines, and there's nothing pretty about those either.
    for (const y of [-1.4, 2]) for (const z of [-6.4, 6.4]) {
      rim.push(...(y < 0 ? [drum(w + 2.6, y - 0.4, z, 1.8, 3.6, dull, 'x', 2.3, light ? 14 : 22), drum(w + 4.3, y - 0.4, z, 2.4, 0.3, orange, 'x', 2.4, light ? 14 : 22)] : []))
      if (y > 0) shell.push(drum(w + 2.2, y, z, 1.4, 2.8, dull, 'x', 1.8, light ? 14 : 22), drum(w + 3.5, y, z, 1.9, 0.3, steel, 'x', 1.9, light ? 14 : 22))
      if (y < 0) ports.push(drum(w + 4.42, y - 0.4, z, 1.9, 0.1, 0x68b8ff, 'x', 1.9, light ? 14 : 22))
    }
    shell.push(box(-w - 0.5, 1.9, -6.6, 0.7, 3.4, 10.4, hullPlate), box(-w - 0.5, 1.9, 6.6, 0.7, 3.4, 9, hullPlate), box(-w - 0.5, 3, 0.2, 0.7, 1.2, 4, hullPlate), box(w + 0.5, 1.9, 0, 0.7, 3.4, fieldHeight + 1, hullPlate))
    mesh(rim, paint)
    mesh(shell, paint, this.roof)
    mesh(ports, this.lit)
    mesh(lamps, this.lit, this.roof)
    this.add(this.roof)

    // ---- The boat Moth's parked under the only window that doesn't open. ----
    const [ex, ez] = at(t.exit), hull: Shape[] = [], hints: Shape[] = []
    hull.push(box(-4.2, 0.55, 0, 4.6, 1.5, 2.3, 0x59635c), box(-7, 0.4, 0, 1.6, 1, 1.9, 0x4c554f), box(-7.9, 0.25, 0, 0.6, 0.6, 1.4, 0x3c4440), box(-3.8, 1.42, 0, 3, 0.4, 1.8, 0x4a534d), box(-4.2, 0.5, 0, 4.7, 0.2, 2.4, 0xa85a24), box(-1.3, 0.75, 0, 1.4, 1.6, 1.7, dull), box(-0.95, 0.75, 0, 0.3, 1.9, 2, orange))
    for (const s of [-1, 1]) hull.push(drum(-3, 0.5, s * 1.6, 0.5, 2.6, 0x3a4246, 'x', 0.42, 14), drum(-1.8, 0.5, s * 1.6, 0.56, 0.2, 0xa85a24, 'x', 0.56, 14), beam([-4, 0.6, s * 1.1], [-3.2, 0.5, s * 1.6], 0.24, dull)), hints.push(box(-7.2, 0.72, s * 0.62, 0.7, 0.3, 0.76, 0x8fd8e0), box(-5, 0.95, s * 1.16, 0.5, 0.24, 0.04, 0xffc470))
    for (let i = 0; i < 4; i++) hints.push(box(-0.78, 0.35 + i * 0.32, 1.04, 0.1, 0.1, 0.05, 0x40ff90))
    mesh(hull, paint, this.boat)
    mesh(hints, this.lit, this.boat)
    this.boat.position.set(ex - 0.5, 0, ez)
    this.add(this.boat)
    this.near.push({ mesh: this.boat, hidden: (v) => v.x < -w - 1 })

    // ---- And nothing else for a long way. ----
    const dots: number[] = []
    for (let i = 0; i < (light ? 600 : 1100); i++) {
      const a = noise(i) * Math.PI * 2, y = -0.95 + 1.9 * noise(i + 900), k = Math.sqrt(1 - y * y), r = 96
      dots.push(Math.cos(a) * k * r, y * r, Math.sin(a) * k * r)
    }
    this.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(dots, 3)), new T.PointsMaterial({ color: new T.Color(1.4, 1.6, 1.9), size: 1.8, sizeAttenuation: false, fog: false })))
    const ball = new T.SphereGeometry(34, 56, 36), bands = new Float32Array(ball.attributes.position.count * 3), c = new T.Color(), haze = new T.Color(0x9fc8d8)
    for (let i = 0; i < ball.attributes.position.count; i++) {
      const X = ball.attributes.position.getX(i) / 34, Y = ball.attributes.position.getY(i) / 34, Z = ball.attributes.position.getZ(i) / 34, k = 0.5 + 0.5 * Math.sin(Y * 23 + 2.4 * Math.sin(X * 5 + Y * 4) + Math.sin(Z * 9)), day = Math.max(0, X * -0.62 + Y * 0.62 + Z * 0.48)
      c.setHex(0x2a4a5c).lerp(haze, k * 0.7).multiplyScalar(0.03 + 0.95 * day).toArray(bands, i * 3)
    }
    ball.setAttribute('color', new T.BufferAttribute(bands, 3))
    const world = new T.Mesh(ball, new T.MeshBasicMaterial({ vertexColors: true, fog: false }))
    world.position.set(18, -30, -58)
    this.add(world)

    this.add(this.things)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
    this.raise(undefined, false)
  }
  private raise(open: Set<number> | undefined, on: boolean) {
    let n = 0
    if (on) for (const p of this.high.userData.cells as number[]) {
      if (open?.has(p)) continue
      this.peg.position.set(col(p) + 0.5 - fieldWidth / 2, 0, row(p) + 0.5 - fieldHeight / 2)
      this.peg.rotation.set(0, 0, 0)
      this.peg.scale.setScalar(1)
      this.peg.updateMatrix()
      this.high.setMatrixAt(n++, this.peg.matrix)
    }
    this.high.count = n
    this.high.visible = this.panes.visible = n > 0
    this.high.instanceMatrix.needsUpdate = true
  }
  tell(t: Tactical, now: number) {
    const b = t.brig
    if (!b) return
    this.dark = b.dark
    this.loud = !t.sneak || t.sneak.sprung
    this.state = b.state
    this.lever.rotation.z = b.state === 'all' ? -1.1 : 0.5
    this.gates.forEach((g, i) => {
      const open = !t.walls.includes(g.p)
      if (open !== g.open) g.since = this.started ? now + i * 90 : -1e9
      g.open = open
      g.lamp.color.setHex(open ? 0x46ff90 : g.p === b.door || b.doors.includes(g.p) ? 0xff3418 : 0xffaa3a).multiplyScalar(1.7)
    })
    this.people.forEach((m, i) => { m.visible = t.crossing!.groups[i].state === 'hiding' })
    // He goes wherever whoever's got him goes, half a step behind and talking.
    const by = t.units.find((u) => !u.hostile && u.id === b.with)
    if (by) this.lead.set(col(by.pos) + 0.5 - fieldWidth / 2 + 0.3, heightAt(t.field, by.pos), row(by.pos) + 0.5 - fieldHeight / 2 + 0.24)
    if (!this.started) this.cobb.position.copy(this.lead)
    this.cobb.visible = t.casualty === 'Sergeant Cobb'
    this.other.visible = !this.cobb.visible
    this.cams.forEach((c, i) => {
      const { ways, now: k } = b.cams[i], want = -ways[k] * Math.PI / 2, off = Math.atan2(Math.sin(want - c.want), Math.cos(want - c.want))
      if (Math.abs(off) < 0.01) return
      c.now = this.started ? c.now : want
      c.want += off
      c.at = now
      if (!this.started) c.now = c.want
    })
    this.started = true
    // Where not to stand, and where not to be standing.
    const watch = [b.guns, b.dark, b.cams.map((c) => c.now), Object.values(b.face), this.loud, t.cover.length, t.units.map((u) => u.hostile && u.hp ? u.pos : 0), t.field!.sight.size].join()
    if (watch !== this.looked) {
      this.looked = watch
      const { now: hot, next } = eyes(t, fieldCells)
      for (const [m, cells] of [[this.red, hot], [this.gold, next]] as const) {
        m.geometry.dispose()
        m.geometry = cells.length ? mergeGeometries(cells.map((p) => new T.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2).translate(col(p) + 0.5 - fieldWidth / 2, heightAt(t.field, p) + 0.03, row(p) + 0.5 - fieldHeight / 2)))! : new T.BufferGeometry()
      }
    }
    for (const c of this.cams) c.ray.scale.setScalar(b.guns ? stare / notice : 1)
    const mine = t.cover.filter((p) => isFixture(t, p)), key = mine.join()
    if (key === this.key) return
    this.key = key
    for (const m of this.things.children as T.Mesh[]) m.geometry.dispose()
    this.things.clear()
    const lit: Shape[] = [], list = mine.flatMap((p) => thing(t, p, col(p) + 0.5 - fieldWidth / 2, row(p) + 0.5 - fieldHeight / 2, heightAt(t.field, p), lit))
    for (const [parts, material] of [[list, this.seen], [lit, this.board]] as const) {
      if (!parts.length) continue
      const m = new T.Mesh(mergeGeometries(parts)!, material)
      for (const g of parts) g.dispose()
      m.castShadow = !this.light && material === this.seen
      m.frustumCulled = false
      this.things.add(m)
    }
  }
  paint(now: number, animate: boolean) {
    const s = animate ? now / 1000 : 0, beat = animate ? 0.5 + 0.5 * Math.sin(s * 7) : 1
    // One of the tubes has been on its way out for a year.
    this.tubes.color.setHex(this.loud ? 0xffb0a0 : 0xe4f4ff).multiplyScalar(this.loud ? 0.9 : 1.7 * (animate && noise(Math.floor(s * 9)) > 0.94 ? 0.6 : 1))
    this.board.color.setScalar((this.loud ? 1 + 0.9 * beat : 1.5) * (this.vista ? 0.6 : 1))
    this.bad.color.setHex(this.loud || !this.dark ? 0xff3018 : 0x200a08).multiplyScalar(this.loud ? 0.6 + 2 * beat : this.dark ? 1 : 1.8)
    this.beacons.visible = this.loud
    const step = animate ? Math.min(0.1, (now - this.walked) / 1000) * 3.4 : 99, off = this.lead.clone().sub(this.cobb.position), far = off.length()
    this.walked = now
    if (far > 0.01) {
      this.cobb.position.addScaledVector(off, Math.min(1, step / far))
      if (Math.hypot(off.x, off.z) > 0.05) this.cobb.rotation.y = Math.atan2(off.x, off.z)
    }
    this.other.position.copy(this.cobb.position)
    this.other.rotation.copy(this.cobb.rotation)
    this.rays.color.setScalar(this.vista ? 0.4 : 1)
    this.sirens.color.setHex(0xff2a10).multiplyScalar(this.vista ? 0.26 : 0.34)
    if (this.loud) this.beacons.children.forEach((b, i) => (b.rotation.y = s * 4.4 + i * 1.3))
    this.gates.forEach(({ leaf, open, since }) => {
      const u = animate ? Math.max(0, Math.min(1, (now - since) / 620)) : 1, k = u * u * (3 - 2 * u)
      leaf.position.x = 0.86 * (open ? k : 1 - k)
    })
    for (const c of this.cams) {
      // While it's being filmed it can't keep still.
      const u = animate ? Math.min(1, (now - c.at) / 900) : 1
      c.now += (c.want - c.now) * (u >= 1 ? 1 : 0.12)
      c.head.rotation.set(0, c.now + (this.vista && !this.dark && animate ? 0.55 * Math.sin(s * 0.9 + c.head.position.x) : 0), this.dark ? -0.9 : -0.34)
      c.ray.visible = !this.dark && !this.loud
      c.ray.scale.y = c.ray.scale.z = this.vista ? 0.7 : c.ray.scale.x
    }
    const pulse = animate ? 0.86 + 0.14 * Math.sin(s * 3) : 1
    this.red.material.color.setHex(0xff3418).multiplyScalar(0.3 * pulse)
    this.gold.material.color.setHex(0xffa020).multiplyScalar(0.15 * pulse)
  }
  cut(_off: boolean, _now: number) {}
  // Everything goes again, for the camera.
  relight(now: number) {
    const all = this.gates.filter((g) => g.open)
    if (this.state === 'all' || this.state === 'one') all.forEach((g, i) => (g.since = now + 500 + i * 170))
  }
  duck(lens?: T.Vector3, open?: Set<number>) {
    const vista = this.vista = !lens && !open
    this.raise(open, !lens)
    for (const g of this.gates) g.all.scale.y = lens ? 1 : 2.2
    this.roof.visible = this.over.visible = vista
    this.red.visible = this.gold.visible = !!lens
    this.lit.color.setScalar(lens ? 0.9 : 1.2)
    for (const { mesh, hidden } of this.near) mesh.visible = !lens || !hidden(lens)
  }
}
