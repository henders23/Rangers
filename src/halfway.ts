import * as T from 'three'
import { atRidge } from './ridge.ts'
import { atSlip } from './slipway.ts'
import { atCity } from './tower.ts'
import { atHall } from './drum.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import type { Country } from './country.ts'
import { siteFinish, siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import { atDock } from './dockside.ts'
import { atWreck } from './flagship.ts'
import { atProw } from './frigate.ts'
import { atHold } from './hold.ts'
import { atMoon } from './moon.ts'
import { atAsh } from './air.ts'
import { atVow } from './order.ts'
import { atBrig } from './brig.ts'
import { atHeart } from './silence.ts'
import { noise } from './particles.ts'
import { tileX, tileZ } from './playback.ts'
import { setPieces } from './operations.ts'
import { beam, box, drum, lattice, tint, type Shape } from './shapes.ts'
import { dirt } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// Halfway. Nobody owns it, everybody shops there. A market on the quay at berth nine, four floors of
// front doors round three sides of it, and Kestrel 9 along the fourth with a clamp on each end.
export const atMarket = (t: Pick<Tactical, 'plan'>) => t.plan === 'docks'
// Places with a set of their own, so nothing else has to be put round the edge.
export const ownSet = (t: Pick<Tactical, 'plan'>) => atDock(t) || atWreck(t) || atMarket(t) || atHold(t) || atProw(t) || atRidge(t) || atSlip(t) || atCity(t) || atHall(t) || atMoon(t) || atHeart(t) || atAsh(t) || atVow(t) || atBrig(t)

export const halfway: Country = {
  name: 'halfway', ground: 0x6c6a66, rock: 0x6c6a66, soil: 0x4a4744, stone: 0x5a5652, stain: [1, 0.93, 0.86], relief: 'dunes', wind: 0, clad: 0x6d655a, trim: 0x2f7f78, marks: [], masts: [],
  lamp: 0xffb25a, sky: [0x141a24, 0x07090f, 0xffb25a], low: { sun: 0xffd2a0, power: 3.3, from: [-5, 9, 5], fill: 0x8f9fc4, haze: 0x0c1119, disc: [-0.4, 0.8, 0.55] },
}
const wall = 0x39404a, girder = 0x4d4a48, dark = 0x15171b, gold = 0xc08a24, wood = 0x6a4a30, rust = 0x7a4628
const cloth = [0xb8402f, 0x2f7f78, 0xd09a34, 0x7a3f6a, 0x3f6a94, 0xc4622c], pale = 0xbfb090
const signs = [0xff5a3c, 0x3fe0d0, 0xffc040, 0xff5fa8, 0x7fb0ff]

// The bit with the stalls in it: everything between the freight and the arrivals hall.
const inMarket = (t: Tactical, p: number) => {
  const x = p % fieldWidth, y = Math.floor(p / fieldWidth), row = t.landSeed % 2 ? fieldHeight - 1 - y : y
  return x > 8 && x < 23 && row > 2 && row < 15 && heightAt(t.field, p) === 0
}
export const isStall = (t: Tactical, p: number) => atMarket(t) && t.cover.includes(p) && p !== t.field!.generator && !t.field!.tanks.includes(p) && !t.field!.doors.includes(p) && !t.walls.includes(p) && inMarket(t, p)
// Where the clamps are held, whether or not they've been cut.
const hold = (t: Pick<Tactical, 'landSeed'>) => {
  const rows = [...setPieces.docks.rows]
  if (t.landSeed % 2) rows.reverse()
  return ['*', '!'].map((c) => rows.join('').indexOf(c))
}
const cut = (t: Tactical) => t.fuse ? 2 : t.recorder < 0 ? 1 : 0

function stall(p: number, x: number, z: number, y: number, light: boolean) {
  const n = noise(p * 7 + 3), hue = cloth[Math.floor(noise(Math.floor(p / 2) * 5) * cloth.length)], one: Shape[] = [], kind = Math.floor(n * 4)
  one.push(box(0, 0.3, 0.04, 0.96, 0.6, 0.62, wood), box(0, 0.62, 0.06, 1.02, 0.06, 0.74, 0x8a6a44), box(0, 0.33, 0.37, 0.9, 0.44, 0.03, hue))
  for (const s of [-1, 1]) one.push(box(s * 0.45, 0.3, 0.38, 0.07, 0.6, 0.05, 0x3a2a1c))
  one.push(box(0, 0.05, 0.38, 0.96, 0.1, 0.05, 0x3a2a1c), box(0, 0.56, 0.39, 0.96, 0.06, 0.05, 0x3a2a1c))
  // Whatever they're selling.
  const count = light ? 5 : 11
  if (kind === 0) for (const z of [-0.2, 0.3]) one.push(box(0, 0.7, z, 0.96, 0.1, 0.035, 0x5a3f28, [z > 0 ? 0.25 : 0, 0, 0]))
  if (kind === 0) for (let i = 0; i < count; i++) one.push(tint(new T.IcosahedronGeometry(0.085, light ? 0 : 1).translate(-0.38 + (i % 6) * 0.152, 0.72 + Math.floor(i / 6) * 0.05, -0.08 + 0.22 * Math.floor(i / 6)), [0xd8742a, 0x8fa83a, 0xc23a30][Math.floor(noise(p + i) * 3)]))
  else if (kind === 1) for (let i = 0; i < 4; i++) one.push(drum(-0.33 + i * 0.22, 0.75, 0, 0.085, 0.2 + 0.1 * noise(p + i), [0x9a7a3a, 0x7a3a28, 0x4a6a6a, 0xb8a888][i], 'y', 0.07, 8))
  else if (kind === 2) for (let i = 0; i < 4; i++) one.push(drum(-0.33 + i * 0.22, 0.73, 0.02, 0.085, 0.5 + 0.12 * noise(i + p), cloth[(i + p) % 6], 'z', 0.085, light ? 7 : 12), drum(-0.33 + i * 0.22, 0.73, 0.02, 0.025, 0.7, 0x4a3a2a, 'z', 0.025, 5))
  else one.push(box(-0.22, 0.75, 0, 0.42, 0.2, 0.36, 0x454a50), drum(0.2, 0.78, 0, 0.14, 0.26, 0x8a8d90, 'y', 0.12, 10), drum(0.2, 0.93, 0, 0.05, 0.08, dark, 'y', 0.05, 6))
  // Every other one's got a roof, set back so you can see who's behind it.
  if (p % 2) {
    for (const s of [-1, 1]) one.push(box(s * 0.46, 0.72, -0.28, 0.045, 1.44, 0.045, 0x4a3a2a))
    const strips = 6
    for (let i = 0; i < strips; i++) one.push(box(-0.5 + (i + 0.5) / strips, 1.36, -0.02, 1 / strips - 0.004, 0.035, 0.68, i % 2 ? hue : pale, [0.34, 0, 0]), box(-0.5 + (i + 0.5) / strips, 1.2, 0.31, 1 / strips - 0.004, 0.13, 0.02, i % 2 ? hue : pale))
  } else one.push(...[[0.3, 0.12, 0.34, 0.24, 0x7a5a34], [-0.2, 0.09, 0.3, 0.18, 0x5a6a4a]].flatMap(([x, y, w, h, hex]) => [box(x, y, 0.55, w, h, 0.24, hex), box(x, y * 2 + 0.005, 0.55, w - 0.06, 0.012, 0.18, dark), ...[-1, 1].map((s) => box(x + s * w * 0.42, y, 0.55, 0.035, h + 0.03, 0.27, 0x4a3420))]))
  for (const g of one) g.translate(x, y, z)
  return one
}
// Somebody a long way off, in a coat.
const figure = (x: number, y: number, z: number, i: number): Shape[] => {
  const h = 0.92 + 0.2 * noise(i * 7), coat = [0x8c5a3a, 0x4d6a72, 0xb79a5c, 0x6a4a5e, 0x5a6a4a, 0x7a3a30][i % 6]
  return [box(x, y + h * 0.2, z, 0.2, h * 0.4, 0.13, dark), box(x, y + h * 0.57, z, 0.36, h * 0.4, 0.19, coat, [0, noise(i) * 3, 0]), tint(new T.IcosahedronGeometry(0.095, 1).translate(x, y + h * 0.89, z), [0xc99a78, 0x7a5238, 0xe0b894, 0x9a6a4c][i % 4]), tint(new T.IcosahedronGeometry(0.1, 0).translate(x, y + h * 0.95, z - 0.02), [0x2a1d16, 0x8a8a86, 0x5a3520][i % 3])]
}

export class Halfway extends T.Group {
  private lit = new T.MeshBasicMaterial({ vertexColors: true, fog: false })
  private seen: T.MeshStandardMaterial
  private stalls = new T.Group()
  private crowd = new T.Group()
  private over = new T.Group()
  private walls: { mesh: T.Object3D; hidden: (at: T.Vector3) => boolean }[] = []
  private jaws: { top: T.Group; since: number; off: boolean }[] = []
  private lamps: T.MeshBasicMaterial[] = []
  private key = ''
  private light: boolean
  constructor(light: boolean, paint: T.Material, t: Tactical) {
    super()
    this.light = light
    const w = fieldWidth / 2, h = fieldHeight / 2
    // Stalls are part of the fight, so they go dark with it.
    this.seen = new T.MeshStandardMaterial({ color: 0x8c8c8c, vertexColors: true, roughness: 0.9, side: T.DoubleSide })
    this.seen.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, siteUniforms, { dirt: { value: dirt() } })
      shader.vertexShader = siteVertex(shader.vertexShader)
      // Boards, with the paint worn off where people lean on them.
      shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)), true)
        .replace('#include <common>', '#include <common>\nuniform sampler2D dirt;')
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 lie=vSite.xz*1.1+vSite.y*vec2(.9,1.3);
float worn=texture2D(dirt,lie*.31).r, fine=texture2D(dirt,lie*1.7).g, grain=texture2D(dirt,vec2((vSite.x+vSite.z)*.35,vSite.y*4.+(vSite.x-vSite.z)*.05)).g;
float seam=smoothstep(.0,.06,fract(vSite.y*6.+.02))*smoothstep(1.,.95,fract(vSite.y*6.+.02));
diffuseColor.rgb*=(.55+.75*grain)*(.7+.6*fine)*mix(.72,1.,seam);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.14,.09),smoothstep(.4,.95,worn)*.3);`)
    }
    this.seen.customProgramCacheKey = () => 'stall'
    const mesh = (parts: Shape[], material: T.Material, to: T.Object3D = this) => {
      if (!parts.length) return
      const m = new T.Mesh(mergeGeometries(parts)!, material)
      for (const g of parts) g.dispose()
      m.receiveShadow = false
      to.add(m)
      return m
    }
    const north = -h - 25, south = h + 9, west = -w - 9, east = w + 11, high = 26
    // ---- Three sides of shops with people living over them. ----
    const front = (run: number, seed: number) => {
      const solid: Shape[] = [], shine: Shape[] = [], n = Math.round(run / 4.4), step = run / n
      for (let i = 0; i < n; i++) {
        const x = -run / 2 + (i + 0.5) * step, k = noise(seed + i * 7), out = 0.5 + 1.5 * k
        solid.push(box(x, high / 2, -0.4, step, high, 0.6, wall), box(x - step / 2, high / 2, 0.3, 0.34, high, 0.9, girder))
        for (let f = 0; f < 6; f++) {
          const y = f * 3.5, v = noise(seed + i * 31 + f * 11), deep = f === 0 ? 0 : out * (v > 0.35 ? 1 : 0.2)
          if (f) solid.push(box(x, y + 1.6, deep / 2, step - 0.5, 3.1, deep + 0.2, [0x3f4f58, 0x5a4a3c, 0x4a4256, 0x3a5450, 0x5c3a30][Math.floor(v * 5)]), box(x, y + 0.02, deep / 2 + 0.7, step, 0.12, deep + 1.4, 0x4a4038), box(x, y + 0.85, deep + 1.36, step, 0.05, 0.05, 0x8a7048))
          const face = deep + 0.12
          if (!f) {
            // The shop: a lit front, a shutter, or a queue.
            const open = k > 0.3
            shine.push(tint(new T.BoxGeometry(step - 1, 1.9, 0.06).translate(x, 1.25, 0.05), open ? (v > 0.5 ? 0xffb45c : 0xffd9a0) : 0x1a1e24, open ? 0.8 : 1))
            for (let s = 0; s < 7; s++) solid.push(box(x - step / 2 + 0.55 + s * (step - 1.1) / 6, 1.25, 0.12, 0.05, 1.9, 0.05, dark))
            const hue = cloth[Math.floor(v * 6)]
            for (let s = 0; s < 8; s++) solid.push(box(x - step / 2 + 0.4 + (s + 0.5) * (step - 0.8) / 8, 2.5, 0.75, (step - 0.8) / 8, 0.05, 1.5, s % 2 ? hue : pale, [0.32, 0, 0]))
            shine.push(tint(new T.BoxGeometry(step * 0.62, 0.5, 0.1).translate(x, 3.1, 0.5), signs[Math.floor(noise(seed + i * 3) * 5)], 1.5))
            solid.push(box(x, 3.1, 0.42, step * 0.7, 0.66, 0.1, dark))
          } else for (const s of [-1, 0, 1]) {
            const u = noise(seed + i * 13 + f * 5 + s * 3)
            if (u > 0.34) shine.push(tint(new T.BoxGeometry(0.72, 0.9, 0.05).translate(x + s * step * 0.28, y + 1.75, face), u > 0.85 ? 0x9fd0e0 : u > 0.6 ? 0xffb45c : 0xd87a3a, 0.9))
            if (!light && u < 0.4) solid.push(box(x + s * step * 0.28, y + 0.55, deep + 1.4, 0.6, 0.7, 0.03, cloth[Math.floor(u * 15) % 6]))
          }
          // A sign hung out from the side of the building.
          if (f === 1 || (f === 2 && v > 0.6)) shine.push(tint(new T.BoxGeometry(0.1, 1.7, 0.7).translate(x + step * 0.42, y + 1.9, deep + 1.5), signs[Math.floor(v * 5)], 1.4))
        }
      }
      return { solid, shine }
    }
    const raise = (made: ReturnType<typeof front>, x: number, z: number, turn: number, hidden: (at: T.Vector3) => boolean) => {
      const g = new T.Group()
      mesh(made.solid, paint, g)
      mesh(made.shine, this.lit, g)
      g.position.set(x, 0, z)
      g.rotation.y = turn
      this.walls.push({ mesh: g, hidden })
      this.add(g)
    }
    const down = (north + south) / 2
    raise(front(south - north, 200), east, down, -Math.PI / 2, (at) => at.x > w + 3)
    raise(front(south - north, 600), west, down, Math.PI / 2, (at) => at.x < -w - 2)
    raise(front(east - west, 400), (east + west) / 2, south, Math.PI, () => true)
    // ---- The fourth side's a hole the size of a ship, with the weather kept out by a hum. ----
    const mouth: Shape[] = [], strip: Shape[] = []
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
      const a = (k / 8) * Math.PI / 2, b = ((k + 1) / 8) * Math.PI / 2, r = 27, y = -1
      if (k < 8) mouth.push(beam([s * Math.cos(a) * r, y + Math.sin(a) * 22, north], [s * Math.cos(b) * r, y + Math.sin(b) * 22, north], 2.4, girder)), strip.push(tint(beam([s * Math.cos(a) * 25.7, y + Math.sin(a) * 20.7, north + 0.9], [s * Math.cos(b) * 25.7, y + Math.sin(b) * 20.7, north + 0.9], 0.22, 0xffffff), 0x46d8d0, 1.4))
    }
    for (const s of [-1, 1]) mouth.push(box(s * 31, high / 2, north + 1, 9, high, 2, wall))
    mouth.push(box(0, 25, north + 0.5, 60, 8, 1.6, wall))
    const stars: number[] = []
    for (let i = 0; i < 420; i++) stars.push(-46 + 92 * noise(i), 44 * noise(i + 900) - 8, north - 22 - 8 * noise(i + 400))
    const sky = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(stars, 3)), new T.PointsMaterial({ color: new T.Color(1.5, 1.8, 2.3), size: 2, sizeAttenuation: false, fog: false }))
    const planet = new T.Mesh(new T.SphereGeometry(17, 40, 24).translate(13, 9, north - 28), new T.MeshLambertMaterial({ color: 0x3f7f9c, emissive: 0x081a26, fog: false }))
    const ring = new T.Mesh(new T.RingGeometry(21, 29, 64).rotateX(1.25).rotateZ(0.3).translate(13, 9, north - 28), new T.MeshBasicMaterial({ color: 0x6a5a48, side: T.DoubleSide, fog: false, transparent: true, opacity: 0.6 }))
    const back = new T.Group()
    mesh(mouth, paint, back)
    mesh(strip, this.lit, back)
    back.add(sky, planet, ring, new T.Mesh(new T.PlaneGeometry(130, 90).translate(0, 8, north - 40), new T.MeshBasicMaterial({ color: 0x060b16, fog: false })))
    this.add(back)
    this.walls.push({ mesh: back, hidden: (at) => at.z < north + 2 })

    // ---- Round the edge of the fight: barrows, freight and everybody who hasn't gone home. ----
    const edge: Shape[] = [], folk: Shape[] = []
    const beside = (i: number): [number, number] => {
      const side = i % 5, k = noise(i * 3 + 7), d = 0.9 + 3.6 * noise(i + 31)
      return side < 2 ? [-w - d, -h + 2 * h * k] : side < 4 ? [w + d, -h + 2 * h * k] : [-w + 2 * w * k, h + d]
    }
    for (let i = 0; i < (light ? 14 : 34); i++) {
      const [x, z] = beside(i + 100), v = noise(i + 60)
      if (v > 0.55) edge.push(...stall(i * 2 + 1, x, z, 0, true))
      else if (v > 0.3) for (let j = 0; j < 1 + Math.floor(v * 5); j++) edge.push(box(x, 0.4 + j * 0.82, z, 1.2, 0.78, 0.9, [0x6a3d28, 0x3f5660, 0x6a5a2c][(i + j) % 3], [0, v * 9, 0]))
      else edge.push(drum(x, 0.45, z, 0.3, 0.9, i % 2 ? 0x3f6a94 : rust, 'y', 0.3, 12), drum(x + 0.6, 0.45, z + 0.2, 0.3, 0.9, 0x6a5a2c, 'y', 0.3, 12))
    }
    for (let i = 0; i < (light ? 24 : 70); i++) {
      const [x, z] = beside(i * 3 + 11)
      folk.push(...figure(x, 0, z, i))
    }
    mesh(edge, this.seen)
    mesh(folk, this.seen, this.crowd)
    // Yellow line along the quay, and bollards.
    const quay: Shape[] = []
    for (let i = 0; i < 16; i++) quay.push(box(-w + 1 + i * 2, 0.012, -h - 0.55, 1.1, 0.02, 0.16, gold))
    for (let i = 0; i < 6; i++) quay.push(drum(-w + 2.6 + i * 5.4, 0.22, -h - 0.95, 0.2, 0.44, dark, 'y', 0.26, 10))
    mesh(quay, paint)

    // ---- Lanterns, and the roof they hang from. Only in the way from above. ----
    const strings: Shape[] = [], bulbs: Shape[] = []
    for (let k = 0; k < 7; k++) {
      const z = -h + 3 + k * 2.3, y = 3.9 + 0.5 * noise(k), n = 15, x0 = -8.5 - 2 * noise(k + 4), x1 = 8 + 2.5 * noise(k + 8), to = z + 3 * (noise(k + 12) - 0.5)
      const at = (u: number): T.Vector3Tuple => [x0 + (x1 - x0) * u, y - 1.5 * Math.sin(Math.PI * u) + 0.25 * Math.sin(9 * u), z + (to - z) * u]
      for (let i = 0; i < n; i++) {
        strings.push(beam(at(i / n), at((i + 1) / n), 0.02, dark))
        const [x, yy, zz] = at((i + 0.5) / n)
        bulbs.push(tint(new T.SphereGeometry(0.085, 8, 6).scale(1, 1.25, 1).translate(x, yy - 0.18, zz), [0xffa040, 0xff6a3a, 0xffd070, 0x4fd8c8][(i + k) % 4], 0.95))
      }
      for (const x of [x0, x1]) strings.push(beam([x, 0, x === x0 ? z : to], [x, y, x === x0 ? z : to], 0.07, 0x4a3a2a))
    }
    for (let x = -24; x <= 24; x += 12) lattice(strings, [x, high - 3, north + 3], [x, high - 3, south], 1.8, girder, 10)
    mesh(strings, paint, this.over)
    mesh(bulbs, this.lit, this.over)
    this.add(this.over)

    // ---- Two gold clamps, holding on to her. ----
    for (const p of hold(t)) {
      const x = Math.max(-w + 3, Math.min(w - 3, tileX(p, t.field))), top = new T.Group(), z = -h - 1.6, foot: Shape[] = [], arm: Shape[] = []
      foot.push(box(0, 0.7, 0, 2.6, 1.4, 1.7, 0x3a3630), box(0, 1.5, 0, 2.1, 0.3, 1.4, gold))
      for (const s of [-1, 1]) {
        arm.push(beam([s * 0.75, 0, 0], [s * 0.75, 3.2, -0.5], 0.42, gold), beam([s * 0.75, 3.2, -0.5], [s * 0.75, 4.5, -2.1], 0.4, gold), beam([s * 0.75, 0.5, 0.35], [s * 0.75, 2.8, -0.2], 0.16, 0x8a8d90))
        for (let i = 0; i < 4; i++) arm.push(box(s * 0.75, 0.5 + i * 0.75, 0.13 - i * 0.12, 0.44, 0.28, 0.46, dark))
      }
      arm.push(box(0, 4.6, -2.3, 2.3, 0.7, 0.8, 0x4a4038), box(0, 2.2, -0.35, 1.7, 0.4, 0.3, gold))
      const bulb = new T.MeshBasicMaterial({ color: 0xffffff, fog: false })
      this.lamps.push(bulb)
      for (const s of [-1, 1]) mesh([box(s * 1.12, 1.75, 0.5, 0.22, 0.22, 0.22, 0xffffff)], bulb, top)
      const base = mesh(foot, paint)!
      base.position.set(x, 0, z)
      mesh(arm, paint, top)
      top.position.set(x, 1.5, z)
      this.add(top)
      this.jaws.push({ top, since: -1e9, off: false })
    }
    this.add(this.stalls, this.crowd)
    this.traverse((o) => (o.frustumCulled = false))
  }
  // Which clamps are off, which stalls are left, and whether anybody's still shopping.
  tell(t: Tactical, now: number) {
    this.jaws.forEach((j, i) => {
      const off = cut(t) > i
      if (off && !j.off) j.since = now
      j.off = off
    })
    this.crowd.visible = !t.market?.fire
    const mine = t.cover.filter((p) => isStall(t, p)), key = mine.join()
    if (key === this.key) return
    this.key = key
    for (const m of this.stalls.children as T.Mesh[]) m.geometry.dispose()
    this.stalls.clear()
    if (!mine.length) return
    const parts = mine.flatMap((p) => stall(p, tileX(p, t.field), tileZ(p, t.field), 0, this.light)), m = new T.Mesh(mergeGeometries(parts)!, this.seen)
    for (const g of parts) g.dispose()
    m.castShadow = m.receiveShadow = !this.light
    m.frustumCulled = false
    this.stalls.add(m)
  }
  paint(now: number, animate: boolean) {
    this.jaws.forEach((j, i) => {
      const age = !j.off ? 0 : animate ? Math.min(1, (now - j.since) / 900) : 1, k = 1 - (1 - age) ** 3
      j.top.rotation.x = 0.75 * k
      const blink = animate ? 0.55 + 0.45 * Math.sin(now * 0.005 + i) : 1
      this.lamps[i].color.setHex(j.off ? 0x3cff9a : 0xff7a20).multiplyScalar(j.off ? 2 : 2.6 * blink)
    })
  }
  cut(_off: boolean, _now: number) {}
  relight(_now: number) {}
  // With no lens it's being filmed, and it's all there.
  duck(lens?: T.Vector3) {
    this.over.visible = !lens
    this.lit.color.setScalar(lens ? 0.62 : 1)
    for (const { mesh, hidden } of this.walls) mesh.visible = !lens || !hidden(lens)
    for (const j of this.jaws) j.top.visible = !lens || lens.z > -fieldHeight / 2
  }
}
