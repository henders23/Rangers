import * as T from 'three'
import type { Ship } from './campaign.ts'
import type { Roster } from './roster.ts'
import { figure, Parts } from './miniatures.ts'
import { weathered } from './surfaces.ts'
import { globe } from './planets.ts'
import { pose, sequence } from './playback.ts'
import { fill, muster } from './soldier.ts'
import { deploy, type Tactical } from './tactics.ts'

// What the contact scene is looking at. Set before the scene is raised.
export const stranger = { ship: 'escort' as Ship, lamp: 0xffb35c }
export type Scene = 'title' | 'gate' | 'drift' | 'signal' | 'rangers' | 'vanguard' | 'reckoning' | 'dawn' | 'watchman' | 'contact'
// The second caption in each frame starts at the turn.
const part = (scene: Scene, seconds: number, heading: string, one: string, two: string) => ({ scene, seconds, heading, text: one + two, turn: one.length })
export const story = [
  part('gate', 11.4, 'The Meridian frontier',
    'The war’s been over four years. Nobody won it. ',
    'They just ran out of kids to send. What’s left out here is three tired armies, and one gate.'),
  part('drift', 11.6, 'Echo Drift',
    'Nine days back, three colony ships went into Echo Drift. Four thousand people. Farmers, mostly. ',
    'Not one of them came out.'),
  part('signal', 11.9, 'The tape',
    'Patrol says pirates. Veyri say machines. Me, I’ve heard the tape. ',
    'That’s their captain talking, all right. He just never stops to breathe.'),
  part('rangers', 12.6, 'The charter',
    'So they send for us. Rangers. Search and rescue, says the charter. Page one: bring them home. ',
    'There’s a page nine, too. That one’s for whoever took them.'),
  part('vanguard', 11.8, 'RNS Vanguard',
    'You’ve got an old ship, a bad squad, and both pages, Captain. ',
    'Which one you read from is up to you. Just don’t tell us afterwards you had no choice.'),
]

const ease = (x: number) => {
  const v = T.MathUtils.clamp(x, 0, 1)
  return v * v * (3 - 2 * v)
}
const mix = T.MathUtils.lerp
// A small repeatable generator keeps the star field identical between visits.
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function glowTexture() {
  const size = 64
  const pixels = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const r = Math.hypot((i % size) - 31.5, Math.floor(i / size) - 31.5) / 32
    pixels.set([255, 255, 255, 255 * Math.max(0, 1 - r) ** 2.6], i * 4)
  }
  const map = new T.DataTexture(pixels, size, size)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// A star is a hard point with a long, thin falloff. Half floats keep it from
// banding into rings across a dark sky.
function starTexture() {
  const size = 256
  const pixels = new Uint16Array(size * size * 4)
  const one = T.DataUtils.toHalfFloat(1)
  for (let i = 0; i < size * size; i++) {
    const r = Math.min(1, Math.hypot((i % size) - 127.5, Math.floor(i / size) - 127.5) / 127)
    const edge = (1 - r) ** 2
    const v = 9 * Math.max(0, 1 - r / 0.045) ** 0.5 + (0.03 / (r + 0.035) - 0.028) * edge
    pixels.set([one, one, one, 0], i * 4)
    pixels.fill(T.DataUtils.toHalfFloat(Math.max(0, v)), i * 4, i * 4 + 3)
    pixels[i * 4 + 3] = one
  }
  const map = new T.DataTexture(pixels, size, size, T.RGBAFormat, T.HalfFloatType)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

declare const RANGERS_ART: Record<string, string> | undefined
function art(name: string) {
  const path = '/' + name + '.webp'
  const map = new T.TextureLoader().load(typeof RANGERS_ART === 'undefined' ? path : RANGERS_ART[path])
  map.colorSpace = T.SRGBColorSpace
  return map
}
let cloud: T.CanvasTexture | undefined
function haze() {
  if (cloud) return cloud
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!, next = random(17)
  for (let i = 0; i < 26; i++) {
    const a = next() * 6.283, d = next() * 34, r = 12 + next() * 20
    const x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d
    const fade = g.createRadialGradient(x, y, 0, x, y, r)
    fade.addColorStop(0, 'rgba(255,255,255,.2)')
    fade.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = fade
    g.fillRect(0, 0, 128, 128)
  }
  return (cloud = new T.CanvasTexture(c))
}
// The title cuts between three set-ups for as long as nobody presses anything.
const cuts = [22, 13, 12]
export function titleShot(t: number) {
  let at = t % cuts.reduce((a, b) => a + b), shot = 0
  while (at >= cuts[shot]) at -= cuts[shot++]
  // The first shot opens the show, so only the cuts after it dip to black.
  const dim = Math.max(0, 1 - at / 0.7, 1 - (cuts[shot] - at) / 0.7)
  return { shot, u: at / cuts[shot], dim }
}
type Update = (seconds: number, progress: number, aspect: number) => void

// The title screen and the opening share one small set: a star field, a
// planet, the gate, the fleet models and the same squad used in combat.
export class Cinema {
  readonly camera = new T.PerspectiveCamera(32, 16 / 9, 0.05, 400)
  readonly group = new T.Group()
  private glow = glowTexture()
  private stars = this.field(1800, 41, 90, 210, 0.85)
  private world = globe(1, true)
  private halo: T.Sprite
  private sun: T.Sprite
  private key = new T.DirectionalLight(0xffdfb8, 3.4)
  private rim = new T.DirectionalLight(0x62b9ff, 3)
  private fill = new T.HemisphereLight(0x9fc4ff, 0x1a1210, 0.7)
  private accent = new T.PointLight(0xff4a26, 0, 30, 1.6)
  private props = new T.Group()
  private update: Update = () => {}
  private crew: { key: string; parts: Parts; paint: (time: number, facing?: number) => void } | undefined
  private model: (ship: Ship) => Promise<T.Group>
  private changed: () => void
  constructor(model: (ship: Ship) => Promise<T.Group>, changed: () => void) {
    this.model = model
    this.changed = changed
    // The squad stands close to the origin, so one tight shadow map is enough.
    this.key.castShadow = true
    this.key.shadow.mapSize.set(2048, 2048)
    Object.assign(this.key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 22 })
    this.key.shadow.normalBias = 0.012
    this.key.shadow.bias = -0.0003
    this.halo = this.sprite(0x4aa8ff, 0.5)
    this.sun = this.sprite(0xffd9a0, 0.95)
    this.sun.material.map = starTexture()
    this.group.add(this.stars, this.world, this.halo, this.sun, this.key, this.key.target, this.rim, this.fill,
      this.accent, this.props)
  }
  private sprite(color: number, opacity: number) {
    return new T.Sprite(new T.SpriteMaterial({
      map: this.glow, color, opacity, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    }))
  }
  private field(count: number, seed: number, near: number, far: number, size: number, color?: number) {
    const next = random(seed)
    const at = new Float32Array(count * 3), tint = new Float32Array(count * 3)
    const shade = new T.Color()
    for (let i = 0; i < count; i++) {
      const y = 2 * next() - 1, a = 2 * Math.PI * next(), r = near + (far - near) * next()
      const flat = Math.sqrt(1 - y * y)
      at.set([r * flat * Math.cos(a), r * y, r * flat * Math.sin(a)], i * 3)
      if (color === undefined) shade.setHSL(next() < 0.7 ? 0.59 : 0.09, 0.5, 0.35 + 0.6 * next() ** 3)
      else shade.setHex(color).multiplyScalar(0.3 + 0.7 * next())
      shade.toArray(tint, i * 3)
    }
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.BufferAttribute(at, 3))
    shape.setAttribute('color', new T.BufferAttribute(tint, 3))
    return new T.Points(shape, new T.PointsMaterial({
      size, map: this.glow, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      fog: false, toneMapped: false,
    }))
  }
  private planet(low: number, high: number, salt: number, x: number, y: number, z: number, radius: number, sky: number) {
    const u = this.world.material.uniforms
    u.low.value.setHex(low)
    u.high.value.setHex(high)
    u.salt.value = salt
    this.world.position.set(x, y, z)
    this.world.scale.setScalar(radius)
    this.halo.material.color.setHex(sky)
    this.halo.position.set(x, y, z - radius * 0.4)
    this.halo.scale.setScalar(radius * 2.5)
    this.halo.material.opacity = 0.16
  }
  private ship(name: Ship, size: number, cold = false) {
    const pivot = new T.Group()
    pivot.scale.setScalar(size)
    this.props.add(pivot)
    this.model(name).then((root) => {
      if (!pivot.parent) return
      const body = root.clone()
      // Nobody's home. Nothing's lit.
      if (cold) body.traverse((o) => (o.visible = !(o instanceof T.Sprite)))
      pivot.add(body)
      this.changed()
    }, () => {})
    return pivot
  }
  // The crossing: three nested rings carrying a slow procession of beacons.
  private gate(radius: number) {
    const ring = new T.Group()
    const steel = weathered(new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.55 }), 0.7 / radius)
    const box = new T.BoxGeometry()
    const next = random(97)
    const plates = new T.InstancedMesh(box, steel, 1500)
    const lamps = new T.InstancedMesh(box, new T.MeshBasicMaterial(), 420)
    const spot = new T.Object3D(), shade = new T.Color()
    plates.count = lamps.count = 0
    // Everything hangs off an angle, a distance from the rim and a depth.
    const put = (mesh: T.InstancedMesh, a: number, out: number, z: number, w: number, h: number, d: number, tint: number, glow = 1, lean = 0) => {
      const r = radius * (1 + out)
      spot.position.set(Math.cos(a) * r, Math.sin(a) * r, z * radius)
      spot.rotation.set(0, 0, a + lean)
      spot.scale.set(w * radius, h * radius, d * radius)
      spot.updateMatrix()
      mesh.setMatrixAt(mesh.count, spot.matrix)
      mesh.setColorAt(mesh.count++, shade.setHex(tint).multiplyScalar(glow))
    }
    const tones = [0x3b3e40, 0x4a4b49, 0x2b2e31, 0x565048, 0x38332f]
    const turn = Math.PI * 2
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * turn, step = turn / 120
      // Pressure spine, then armour that never quite lines up.
      put(plates, a, 0, 0, 0.042, step * 1.05, 0.1, 0x202326)
      if (next() > 0.1) put(plates, a, 0.036 + next() * 0.008, 0, 0.022 + next() * 0.018, step * (0.72 + 0.24 * next()), 0.13 + next() * 0.05, tones[Math.floor(next() * 5)])
      put(plates, a, -0.032, i % 2 ? 0.038 : -0.038, 0.014, step * 0.8, 0.026, 0x34373a)
      for (const z of [0.063, -0.063]) if (next() > 0.4) put(plates, a + next() * step * 0.4, next() * 0.02, z, 0.02 + next() * 0.024, step * (0.2 + next() * 0.4), 0.012 + next() * 0.028, tones[Math.floor(next() * 5)])
      put(lamps, a, -0.044, 0, 0.004, step * 0.34, 0.012, 0x7fd8ff, i % 3 ? 1.6 : 3.2)
    }
    // Eight engine houses, with the masts and radiators bolted on over the years.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * turn + 0.12, main = k % 2 === 0 ? 1.35 : 0.85
      put(plates, a, 0.045, 0, 0.13 * main, 0.17 * main, 0.24 * main, 0x3d3f3f)
      put(plates, a, 0.12 * main, 0, 0.06 * main, 0.11 * main, 0.16 * main, 0x514b43)
      put(plates, a, -0.045 * main, 0, 0.05 * main, 0.06 * main, 0.1 * main, 0x26292c)
      for (const side of [-1, 1]) {
        put(plates, a + side * 0.105 * main, 0.05, 0, 0.075 * main, 0.05 * main, 0.17 * main, 0x2e3134)
        put(plates, a + side * 0.05 * main, 0.19 * main, 0.03 * side, 0.11 * main, 0.006, 0.006, 0x5a5a58)
        put(plates, a + side * 0.17 * main, 0.09, 0, 0.09 * main, 0.012, 0.15 * main, 0x443a33, 1, side * 0.25)
        put(lamps, a + side * 0.05 * main, 0.245 * main, 0.03 * side, 0.007, 0.007, 0.007, 0xff3a20, 4)
      }
      for (let i = 0; i < 26; i++) {
        const side = i % 2 ? 1 : -1
        put(plates, a + (next() - 0.5) * 0.15 * main, 0.045 + (next() - 0.5) * 0.11 * main, side * 0.12 * main, 0.01 + next() * 0.03, 0.01 + next() * 0.04, 0.012 + next() * 0.03, tones[Math.floor(next() * 5)])
        if (i < 13) put(lamps, a + (next() - 0.5) * 0.14 * main, 0.045 + (next() - 0.5) * 0.1 * main, side * 0.124 * main, 0.003, 0.004, 0.004, next() > 0.2 ? 0xffc880 : 0x9fdcff, 1.8)
      }
    }
    const veil = this.sprite(0x2f88c4, 0.1)
    veil.scale.setScalar(radius * 2.3)
    ring.add(plates, lamps, veil)
    this.props.add(ring)
    return ring
  }
  private lineup(roster: Roster, count: number, light: boolean) {
    const slots = [...roster.slots, ...roster.members.map((_, id) => id).sort((a, b) => Number(roster.members[b].hired) - Number(roster.members[a].hired) || a - b).filter((id) => !roster.slots.includes(id))].slice(0, count)
    const units = slots.map((id) => {
        const preview: Tactical = deploy(false, false, { ...roster, slots: [id] })
        return { preview, unit: preview.units[0] }
      })
    fill.value = 0
    const skinned = muster(units.map(({ unit }) => unit), light)
    const key = JSON.stringify([units.map(({ unit }) => unit), light, skinned])
    if (this.crew?.key !== key) {
      const parts = new Parts(260 * count)
      parts.light = light
      const actors = units.map(({ unit }, i) => figure(parts, unit, i))
      // The leader stands forward. Ranks fall back on alternating sides.
      const places = [[0, 0.12], [-0.6, -0.5], [0.6, -0.34], [1.3, -0.95], [-1.2, -1.15], [0.1, -1.3]]
      const angles = [0.06, 0.34, -0.3, -0.42, 0.42, 0]
      let first = true
      const paint = (time: number, facing = 0) => {
        actors.forEach((place, i) => {
          const still = pose(units[i].preview, 0, sequence([]), 0)
          place({ ...still, alive: true, x: places[i][0], y: 0, z: places[i][1], angle: angles[i] + facing,
            crouch: 0, run: 0, healing: 0 }, time * 1.4 + i * 1.7, -1)
        })
        parts.update(first)
        first = false
      }
      this.crew = { key, parts, paint }
    }
    this.props.add(this.crew.parts.group)
    return this.crew
  }
  // Behind the squad after a job: ribbed bulkheads, a shuttered bay and crates.
  private hangar() {
    const steel = weathered(new T.MeshStandardMaterial({ metalness: 0.5, roughness: 0.62 }), 1.2)
    const piece = (w: number, h: number, d: number, x: number, y: number, z: number, color: number, lit = false) => {
      const mat = lit ? new T.MeshBasicMaterial({ color }) : steel.clone()
      if (!lit) weathered(mat as T.MeshStandardMaterial, 1.2)
      ;(mat as T.MeshStandardMaterial).color.setHex(color)
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
      mesh.position.set(x, y, z)
      mesh.castShadow = mesh.receiveShadow = !lit
      this.props.add(mesh)
      return mesh
    }
    piece(26, 0.2, 14, 0, -0.27, -2, 0x23262a)
    piece(26, 7, 0.3, 0, 3, -5.6, 0x2a2e31)
    for (let i = -5; i <= 5; i++) {
      piece(0.34, 7, 0.6, i * 2.1, 3, -5.3, 0x34383a)
      piece(1.55, 1.5, 0.14, i * 2.1 + 1.05, 0.75, -5.35, i % 3 ? 0x3c4144 : 0x5a4233)
      if (i % 2) piece(0.9, 0.05, 0.05, i * 2.1 + 1.05, 2.3, -5.2, 0xff5a34, true)
    }
    for (let i = 0; i < 9; i++) piece(3.8, 0.26, 0.12, -2.1, 0.12 + i * 0.3, -5.12, i % 2 ? 0x4b4a45 : 0x413f3b)
    for (const [w, h, x, z, color] of [[1, 0.9, 2.7, -3.2, 0x4d4636], [0.8, 0.6, 3.6, -2.6, 0x3a4346], [0.7, 0.5, 2.6, -3.1, 0x5b3326], [1.2, 1.1, -3.4, -3.7, 0x41484a]])
      piece(w, h, 0.8, x, (color === 0x5b3326 ? 0.9 : 0) - 0.17 + h / 2, z, color).rotation.y = x * 0.2
    for (const y of [3.7, 4]) piece(26, 0.12, 0.12, 0, y, -4.9, 0x4e3f34)
  }
  // The big window in the hangar wall. Everybody stands this side of it.
  private bay() {
    const steel = weathered(new T.MeshStandardMaterial({ metalness: 0.4, roughness: 0.75 }), 1.3)
    const piece = (w: number, h: number, d: number, x: number, y: number, z: number, color: number, lean = 0) => {
      const mat = weathered(steel.clone(), 1.3)
      mat.color.setHex(color)
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
      mesh.position.set(x, y, z)
      mesh.rotation.z = lean
      mesh.castShadow = mesh.receiveShadow = true
      this.props.add(mesh)
    }
    const lamp = (w: number, h: number, x: number, y: number, z: number, color: number, glow: number) => {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, 0.03), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(glow) }))
      mesh.position.set(x, y, z)
      this.props.add(mesh)
    }
    piece(16, 0.2, 1.4, 0, -0.16, -3.1, 0x202427)
    piece(16, 0.34, 0.4, 0, 0.1, -3.5, 0x33383a)
    piece(16, 0.06, 0.5, 0, 0.3, -3.45, 0x4a4d4b)
    piece(16, 1.6, 0.6, 0, 3.86, -3.5, 0x2a2f32)
    piece(16, 0.09, 0.7, 0, 3.02, -3.45, 0x4a4338)
    for (const y of [3.2, 3.36]) piece(16, 0.07, 0.07, 0, y, -3.12, y > 3.3 ? 0x5a3a28 : 0x3f4649)
    for (const x of [-4.35, 4.1]) {
      piece(0.62, 5, 0.62, x, 1.6, -3.45, 0x363c3f)
      piece(0.3, 5, 0.12, x, 1.6, -3.1, 0x5a4233)
      for (let k = 0; k < 5; k++) piece(0.7, 0.05, 0.68, x, 0.5 + k * 0.6, -3.44, 0x202427)
      lamp(0.05, 0.34, x + (x < 0 ? 0.24 : -0.24), 2.3, -3.06, 0xff5a34, 1.6)
      piece(1.3, 0.24, 0.4, x + (x < 0 ? 0.62 : -0.62), 2.72, -3.5, 0x31373a, x < 0 ? 0.7 : -0.7)
    }
    piece(0.075, 3.2, 0.16, -1.95, 1.6, -3.5, 0x2c3235)
    for (const x of [5.5, 6.7, 7.9]) piece(1.1, 4, 0.5, x, 1.6, -3.3, 0x3a4042)
  }
  // The dry dock behind the crew: painted, a long way back, over the rail.
  private dock() {
    const back = new T.Mesh(new T.PlaneGeometry(19, 10.73), new T.MeshBasicMaterial({ map: this.dockyard ??= art('dock'), color: 0xc8c8c8 }))
    back.position.set(0.2, 4.7, -9)
    const pit = new T.Mesh(new T.PlaneGeometry(40, 6), new T.MeshBasicMaterial({ color: 0x04090c }))
    pit.position.set(0, -3.6, -8.9)
    this.props.add(back, pit)
  }
  private dockyard?: T.Texture
  // A landing pad with years of boots, fuel and bad approaches on it.
  private platform(indoors = false) {
    const next = random(23)
    const base = weathered(new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.5, roughness: 0.6 }), 1.3)
    const plates = new T.InstancedMesh(new T.BoxGeometry(), base, 700)
    const lamps = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 60)
    plates.count = lamps.count = 0
    plates.castShadow = plates.receiveShadow = true
    const spot = new T.Object3D(), shade = new T.Color()
    const put = (mesh: T.InstancedMesh, x: number, y: number, z: number, w: number, h: number, d: number, tint: number, glow = 1, turn = 0) => {
      spot.position.set(x, y, z)
      spot.rotation.set(0, turn, 0)
      spot.scale.set(w, h, d)
      spot.updateMatrix()
      mesh.setMatrixAt(mesh.count, spot.matrix)
      mesh.setColorAt(mesh.count++, shade.setHex(tint).multiplyScalar(glow))
    }
    const wide = 9, deep = 5
    put(plates, 0, -0.14, 0, wide * 1.12, 0.2, deep * 1.12, 0x15181a)
    // Deck plates, each a slightly different age.
    for (let x = -wide / 2 + 0.375; x < wide / 2; x += 0.75)
      for (let z = -deep / 2 + 0.375; z < deep / 2; z += 0.75) {
        const old = next()
        put(plates, x, -0.045 - next() * 0.005, z, 0.735, 0.09, 0.735, old > 0.9 ? 0x4a3527 : old > 0.5 ? 0x34383a : 0x2b2f32)
        if (old < 0.16) for (let i = 0; i < 5; i++) put(plates, x, 0.002, z - 0.24 + i * 0.12, 0.6, 0.012, 0.03, 0x181b1d)
      }
    if (indoors) {
      this.props.add(plates)
      return
    }
    // Worn hazard edging, rail posts and approach lamps.
    for (let i = 0; i < 40; i++) {
      const x = -wide / 2 + (i + 0.5) * (wide / 40)
      if (next() > 0.14) put(plates, x, 0.002, -deep / 2 + 0.11, wide / 40, 0.008, 0.15, i % 2 ? 0x8f5a1c : 0x131415)
    }
    for (let i = 0; i <= 9; i++) {
      const x = -wide / 2 + i
      put(plates, x, 0.2, -deep / 2 - 0.06, 0.05, 0.5, 0.05, 0x3a3d3e)
      put(lamps, x, 0.47, -deep / 2 - 0.06, 0.035, 0.03, 0.035, i % 3 ? 0xffa040 : 0xff3020, 2.6)
      if (i < 9 && i !== 4) for (const y of [0.24, 0.42]) put(plates, x + 0.5, y, -deep / 2 - 0.06, 1, 0.022, 0.022, 0x4c4a46)
    }
    for (const [x, z, w, h, d, color, turn] of [
      [2.7, -1.6, 0.8, 0.52, 0.6, 0x4a4334, 0.2], [2.75, -1.62, 0.5, 0.3, 0.42, 0x5b3326, -0.3],
      [3.5, -1.2, 0.6, 0.66, 0.6, 0x363f40, -0.1], [-2.7, -1.75, 0.9, 0.44, 0.55, 0x3c4142, -0.25], [-3.5, -1.3, 0.6, 0.6, 0.6, 0x4a4334, 0.4],
    ]) {
      const up = color === 0x5b3326 ? 0.52 : 0
      put(plates, x, up + h / 2, z, w, h, d, color, 1, turn)
      put(plates, x, up + h * 0.5, z, w * 1.03, 0.035, d * 1.03, 0x1f2224, 1, turn)
      put(plates, x, up + h - 0.02, z, w * 1.03, 0.04, d * 1.03, 0x2b2e2f, 1, turn)
    }
    this.props.add(plates, lamps)
  }
  mount(name: Scene, roster: Roster, light: boolean) {
    // Free what the last scene uploaded. A shared model just uploads again if it's needed.
    for (const prop of this.props.children)
      if (prop !== this.crew?.parts.group) prop.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) o.geometry.dispose()
      })
    this.props.clear()
    this.accent.intensity = 0
    this.key.intensity = 3.4
    this.key.color.setHex(0xffdfb8)
    this.rim.color.setHex(0x62b9ff)
    this.rim.intensity = 3
    this.fill.intensity = 0.7
    this.fill.color.setHex(0x9fc4ff)
    this.sun.visible = this.stars.visible = true
    this.world.visible = this.halo.visible = true
    this.key.position.set(-6, 5, 5)
    this.rim.position.set(5, 3, -6)
    this.sun.material.color.setHex(0xffd9a0)
    this.sun.material.opacity = 0.95
    if (name === 'gate') this.crossing()
    else if (name === 'dawn') this.crossing(true)
    else this[name](roster, light)
  }
  private title(roster: Roster, light: boolean) {
    this.planet(0x1d3040, 0xb5794a, 12, -10, -26, -62, 34, 0x3d8dff)
    this.sun.position.set(-34, 13, -90)
    this.sun.scale.setScalar(46)
    this.platform()
    this.bay()
    const crew = this.lineup(roster, 4, light)
    const ship = this.ship('vanguard', 9.5)
    this.accent.color.setHex(0xff5a12)
    // Somebody else's war, a long way off: hulls trading fire above the horizon.
    const far = [[5.5, 5.4, 'escort'], [9.5, 7.2, 'escort'], [16.5, 6.1, 'machine']] as const
    far.forEach(([x, y, name], i) => {
      const body = this.ship(name, 1.7 + (i === 2 ? 1 : 0))
      body.position.set(x, y, -34)
      body.rotation.set(0.15, i === 2 ? -0.9 : 1.9, 0)
    })
    const next = random(88)
    const flashes = Array.from({ length: 9 }, (_, i) => {
      const flash = this.sprite(i % 3 ? 0xffa45c : 0x9fd8ff, 0)
      const [x, y] = far[i % 3]
      flash.position.set(x + (next() - 0.5) * 2, y + (next() - 0.5) * 0.7, -33.5)
      this.props.add(flash)
      return { flash, beat: 2.3 + next() * 3.1, at: next() * 5, size: 0.7 + next() * 1.9 }
    })
    const tracers = Array.from({ length: 12 }, (_, i) => {
      const line = new T.Mesh(new T.BoxGeometry(0.62, 0.028, 0.028), new T.MeshBasicMaterial({
        color: i % 2 ? 0xff7a45 : 0x8fdcff, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      }))
      this.props.add(line)
      const from = far[i % 2 ? 2 : i % 4 ? 1 : 0], to = far[i % 2 ? (i % 4 === 1 ? 0 : 1) : 2]
      return { line, from, to, beat: 1.7 + next() * 1.6, at: next() * 4, lift: (next() - 0.5) * 0.8 }
    })
    // And the smoke off it, lit from underneath, blowing across behind them.
    const smoke = Array.from({ length: 16 }, (_, i) => {
      const puff = new T.Sprite(new T.SpriteMaterial({ map: haze(), color: i % 3 ? 0x2a2a30 : 0x7a3a1c, transparent: true, depthWrite: false, opacity: 0 }))
      this.props.add(puff)
      return { puff, at: i / 16 + next() * 0.05, turn: next() * 6, high: next() }
    })
    const embers = this.field(150, 52, 1.2, 6, 0.028, 0xff9a52)
    const motes = this.field(260, 53, 1.5, 9, 0.02, 0x9fc6de)
    this.props.add(embers, motes)
    this.update = (t, _, aspect) => {
      const drift = Math.sin(t * 0.11)
      const { shot, u } = titleShot(t)
      this.world.rotation.y = t * 0.008
      embers.rotation.set(t * 0.031, t * 0.05, t * 0.022)
      motes.rotation.set(-t * 0.012, t * 0.021, 0)
      flashes.forEach(({ flash, beat, at, size }) => {
        const age = (t + at) % beat
        flash.material.opacity = 0.95 * Math.exp(-age * 5)
        flash.scale.setScalar(size * (0.5 + Math.min(1, age * 6)))
      })
      tracers.forEach(({ line, from, to, beat, at, lift }) => {
        const k = ((t + at) % beat) / 0.8
        line.visible = k < 1
        line.position.set(mix(from[0], to[0], k), mix(from[1], to[1] + lift, k), -33.6)
        line.rotation.z = Math.atan2(to[1] + lift - from[1], to[0] - from[0])
      })
      // Something on the pad is still burning, just out of frame.
      this.accent.position.set(2.7, 0.75, -1.5)
      this.accent.intensity = 15 + 2.6 * Math.sin(t * 7.3) + 1.6 * Math.sin(t * 12.7 + 1)
      smoke.forEach(({ puff, at, turn, high }) => {
        const k = (at + t * 0.022) % 1
        puff.position.set(3.4 - 4.6 * k, 0.1 + (1.5 + high) * k ** 0.7, -2.3 - high * 1.4)
        puff.scale.setScalar(0.7 + 2.6 * k)
        puff.material.rotation = turn + t * 0.05
        puff.material.opacity = 0.5 * Math.min(1, k * 6) * (1 - k) ** 1.2
      })
      crew.paint(t)
      // She's holding station. She doesn't turn round for people to look at.
      ship.position.set(2.5, 3.1, -11)
      ship.rotation.set(0.2, 1.98, 0)
      this.rim.intensity = 7
      this.fill.intensity = 1.5
      this.key.intensity = 5.2
      const wide = aspect > 1.15
      if (!wide || shot === 0) {
        // Low and slow, coming in on four people who have done this before.
        const near = ease(Math.min(1, u * 1.15))
        const reach = wide ? mix(4.7, 3.95, near) : 5.6 / Math.max(0.62, aspect)
        this.camera.position.set((wide ? -0.3 * aspect : 0.2) + drift * 0.08, wide ? mix(0.8, 0.52, near) : 0.86, reach)
        this.camera.lookAt((wide ? -0.27 * aspect : 0.2) + drift * 0.03, wide ? mix(1.02, 0.98, near) : 0.35, -2)
      } else if (shot === 1) {
        // Along the rank at eye level, keeping everyone right of the menu.
        const x = mix(1.15, -0.42, u)
        this.key.intensity = 2.6
        this.rim.intensity = 8
        this.camera.position.set(x - 0.42, 0.93, 1.62)
        this.camera.lookAt(x - 0.5, 0.82, -0.4)
      } else {
        // Under the keel as she comes over.
        ship.position.set(mix(-1.2, 3.4, u), 2.7, -7)
        ship.rotation.set(-0.16, 1.92, 0.05)
        this.camera.position.set(-1.9, 0.62, 4.9)
        this.camera.lookAt(mix(-1.1, -0.3, u), 2.05, -6)
      }
    }
  }
  private crossing(home = false) {
    this.planet(0x1d3c50, 0x93905c, 31, 26, -21, -74, 27, 0x58b6ff)
    this.sun.position.set(-52, 20, -120)
    this.sun.scale.setScalar(52)
    if (home) {
      // Morning on the far side, for the first time in seventy years.
      this.sun.position.set(17, 9, -118)
      this.sun.scale.setScalar(120)
      this.sun.material.color.setHex(0xffb45e)
      this.key.color.setHex(0xffb06a)
      this.key.position.set(4, 3, -6)
      this.key.intensity = 5
      this.rim.color.setHex(0xffd2a0)
      this.fill.intensity = 1
    }
    const ring = this.gate(5.2)
    ring.position.set(3.4, 1.7, -22)
    ring.rotation.y = -0.42
    const fleet = ((home ? ['escort', 'escort', 'alien', 'escort'] : ['escort', 'alien', 'machine']) as Ship[]).map((name, i) => ({ body: this.ship(name, 1.9), i }))
    this.update = (t, u) => {
      ring.rotation.z = t * 0.03
      this.world.rotation.y = t * 0.01
      for (const { body, i } of fleet) {
        const s = u * 0.72 + i * 0.13 - 0.05
        // Going out they shrink into the ring. Coming home they grow out of it.
        const k = home ? 1 - s : s
        body.position.set(mix(-4.6, 3.1, k) + (i - 1) * 0.5, mix(-1.3, 1.6, k) + (i - 1) * 0.9, mix(-3.5, -21, k))
        if (home) body.lookAt(-9, -3, 6)
        else body.lookAt(3.4, 1.7, -22)
        body.rotateZ(Math.sin(t * 0.4 + i) * 0.06)
      }
      this.camera.position.set(mix(-2.4, 0.4, ease(u)), mix(0.6, 1.1, u), mix(6.4, 2.8, ease(u)))
      this.camera.lookAt(mix(0.2, 2.1, ease(u)), 0.9, -14)
    }
  }
  private drift() {
    this.world.visible = this.halo.visible = false
    this.sun.position.set(6, 4, -95)
    this.sun.scale.setScalar(80)
    this.sun.material.color.setHex(0x3a6d8f)
    const dust = this.field(1500, 7, 3, 34, 0.13, 0x3f7f98)
    const debris = this.field(260, 19, 2, 13, 0.07, 0xbfe6ff)
    // Hull plate, torn frames and frozen cargo, all of it still turning.
    const next = random(61)
    const shards = Array.from({ length: 90 }, () => {
      const near = next() ** 2
      return {
        at: new T.Vector3((next() - 0.5) * (5 + 14 * near), (next() - 0.5) * (3 + 8 * near), -1 - next() * 17),
        size: new T.Vector3(0.03 + 0.24 * next() ** 3, 0.008 + 0.02 * next(), 0.03 + 0.2 * next() ** 2),
        turn: next() * 6, rate: 0.05 + 0.3 * next(),
      }
    })
    const scrap = new T.InstancedMesh(new T.BoxGeometry(), weathered(new T.MeshStandardMaterial({ color: 0x5a6266, metalness: 0.6, roughness: 0.5 }), 1.2), shards.length)
    scrap.frustumCulled = false
    const spot = new T.Object3D()
    this.props.add(dust, debris, scrap)
    this.key.color.setHex(0x8fd0e6)
    this.key.position.set(5, 6, -6)
    this.fill.intensity = 0.32
    const lamps: T.Sprite[] = []
    const convoy = [0, 1, 2].map((i) => {
      const body = this.ship('escort', 2.7 - i * 0.2)
      const lamp = this.sprite(0xffb765, 1)
      lamp.scale.setScalar(0.2)
      lamp.position.set(0, 0.03, -0.45)
      body.add(lamp)
      lamps.push(lamp)
      return body
    })
    this.update = (t, u) => {
      dust.rotation.y = t * 0.012
      debris.rotation.y = -t * 0.02
      debris.rotation.x = t * 0.008
      shards.forEach(({ at, size, turn, rate }, i) => {
        spot.position.copy(at)
        spot.rotation.set(turn + t * rate, turn * 2 + t * rate * 0.6, turn)
        spot.scale.copy(size)
        spot.updateMatrix()
        scrap.setMatrixAt(i, spot.matrix)
      })
      scrap.instanceMatrix.needsUpdate = true
      convoy.forEach((body, i) => {
        body.position.set(-1.5 + i * 1.45 + u * 0.5, 0.55 - i * 0.5, -1.4 - i * 2.8 - u * 1.8)
        body.rotation.set(0.12 + 0.05 * i + u * 0.12 * (i - 1), 2.7 + u * 0.09, u * 0.16 * (i - 1))
        // One by one, the convoy goes dark.
        const out = ease((u - 0.36 - i * 0.14) / 0.05)
        const flicker = out > 0 && out < 1 ? Math.abs(Math.sin(t * 34)) : 1
        lamps[i].material.opacity = (1 - out) * flicker
      })
      const fade = ease((u - 0.36) / 0.5)
      this.key.intensity = mix(5, 1.3, fade)
      this.rim.intensity = mix(3.4, 0.8, fade)
      this.sun.material.opacity = mix(0.75, 0.22, fade)
      this.camera.position.set(mix(1.8, 0.4, ease(u)), mix(0.9, 0.35, u), mix(4.4, 3.4, u))
      this.camera.lookAt(0.2, 0.05, -5)
    }
  }
  private signal() {
    this.planet(0x201426, 0x7c4650, 77, -30, 16, -80, 20, 0xb04bff)
    this.sun.position.set(24, 4, -110)
    this.sun.scale.setScalar(44)
    this.rim.color.setHex(0xb070ff)
    this.rim.intensity = 4
    this.key.position.set(5, 3, 3)
    this.key.intensity = 3.4
    this.fill.intensity = 0.7
    this.accent.color.setHex(0xff3c22)
    const alien = this.ship('alien', 3.1)
    const machine = this.ship('machine', 7)
    const raider = this.ship('raider', 2.4)
    const waves = [0, 1, 2, 3].map(() => {
      const wave = new T.Mesh(new T.RingGeometry(0.985, 1, 96), new T.MeshBasicMaterial({
        color: 0xd18bff, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending,
      }))
      this.props.add(wave)
      return wave
    })
    this.update = (t, u) => {
      const turn = ease((u - 0.3) / 0.35)
      raider.position.set(mix(-1.5, -6.5, ease(u / 0.42)), mix(0.35, 1.7, u), mix(-1.6, 3, ease(u / 0.42)))
      raider.rotation.set(0.12, -0.95, -0.25)
      alien.position.set(1.05 + 0.15 * u, -0.45, -3.2)
      alien.rotation.set(0.2, -0.75 - 0.2 * u, 0.05 * Math.sin(t * 0.5))
      machine.position.set(-1.9, 1.7, mix(-25, -13, turn))
      machine.rotation.set(0.1, 0.55 + 0.06 * u, 0)
      waves.forEach((wave, i) => {
        const s = (t * 0.27 + i / 4) % 1
        wave.position.copy(machine.position)
        wave.scale.setScalar(1 + s * 15)
        wave.lookAt(this.camera.position)
        wave.material.opacity = (1 - s) * 0.5 * turn
      })
      this.accent.position.set(-2.4, 1.2, 0.8)
      this.accent.intensity = (1 - turn) * 26 + turn * 7 * (0.6 + 0.4 * Math.sin(t * 9))
      this.camera.position.set(mix(0.5, -0.3, ease(u)), 0.35, mix(4.6, 3.7, u))
      this.camera.lookAt(mix(-0.5, 0, turn), mix(0.15, 0.55, turn), -5)
    }
  }
  private rangers(roster: Roster, light: boolean) {
    this.world.visible = this.halo.visible = this.sun.visible = this.stars.visible = false
    this.dock()
    this.platform()
    const crew = this.lineup(roster, 4, light)
    this.key.color.setHex(0xffc48a)
    this.key.position.set(-5, 5, 4)
    this.rim.color.setHex(0x6fc3c8)
    this.rim.intensity = 6
    this.fill.color.setHex(0x8fc0c4)
    this.fill.intensity = 0.7
    this.accent.color.setHex(0xffa04a)
    this.accent.position.set(3, 1, -2.4)
    const sparks = this.field(120, 52, 1.2, 6, 0.022, 0xffa860)
    this.props.add(sparks)
    this.update = (t, u) => {
      crew.paint(t)
      sparks.rotation.set(t * 0.02, t * 0.03, 0)
      this.key.intensity = mix(1.8, 5.8, ease(u / 0.35))
      this.accent.intensity = 3.5
      // One slow pull back from the leader's shoulder to all four of them.
      const k = ease(u)
      this.camera.position.set(mix(-0.5, 0.2, k), mix(0.92, 0.7, k), mix(2.1, 4.4, k))
      this.camera.lookAt(mix(-0.08, 0.25, k), mix(0.88, 0.72, k), -0.6)
    }
  }
  // One chair, one Ranger, and the road.
  private watchman(roster: Roster, light: boolean) {
    this.planet(0x1d3c50, 0x93905c, 31, -30, -26, -80, 27, 0x58b6ff)
    this.sun.position.set(26, 10, -120)
    this.sun.scale.setScalar(70)
    this.platform()
    this.bay()
    const ring = this.gate(7)
    ring.position.set(6, 5, -34)
    ring.rotation.y = -0.3
    const crew = this.lineup(roster, 1, light)
    this.rim.intensity = 7
    this.fill.intensity = 0.5
    this.update = (t, u) => {
      ring.rotation.z = t * 0.03
      crew.paint(t * 0.6, mix(2.5, 2.8, u))
      this.key.intensity = mix(3.4, 1.4, ease(u))
      this.camera.position.set(mix(-0.9, -0.3, ease(u)), mix(1.05, 1.35, u), mix(1.9, 5.2, ease(u)))
      this.camera.lookAt(mix(0.1, 1.1, ease(u)), mix(0.85, 1.5, u), -4)
    }
  }
  // After the job, in the hangar. One work light, one alarm lamp and nowhere to look.
  private reckoning(roster: Roster, light: boolean) {
    this.world.visible = this.halo.visible = this.sun.visible = this.stars.visible = false
    this.hangar()
    this.platform(true)
    const crew = this.lineup(roster, 4, light)
    this.key.color.setHex(0xffc48f)
    this.key.position.set(-3.5, 5, 1.2)
    this.rim.color.setHex(0xff2f1c)
    this.rim.position.set(4, 1.6, -4)
    this.fill.intensity = 0.2
    this.accent.color.setHex(0xff3018)
    this.accent.position.set(2.6, 2.2, -1.4)
    this.update = (t, _, aspect) => {
      crew.paint(t * 0.7)
      this.key.intensity = 4.4 + 0.2 * Math.sin(t * 13) * Math.sin(t * 1.7)
      this.rim.intensity = 5
      this.accent.intensity = 6 + 5 * Math.max(0, Math.sin(t * 1.6))
      const wide = aspect > 1.15
      const drift = Math.sin(t * 0.09)
      const x = wide ? -0.33 * aspect : 0.1
      this.camera.position.set(x + 0.12 * drift, 0.8, wide ? 2.75 : 3.4)
      this.camera.lookAt(x + 0.05 * drift, wide ? 0.72 : 0.3, -1)
    }
  }
  // Something out there with its lights off. A searchlight goes over it, slowly.
  private contact() {
    this.planet(0x101a24, 0x2c3c4a, 26, 30, -16, -80, 20, 0x3a7a9a)
    this.sun.position.set(26, 12, -110)
    this.sun.scale.setScalar(26)
    this.sun.material.color.setHex(0x8fb4c8)
    this.key.intensity = 1.35
    this.key.color.setHex(0xa9cbe0)
    this.fill.intensity = 0.42
    this.rim.intensity = 4.5
    this.rim.position.set(6, 4, -9)
    const ship = this.ship(stranger.ship, 7.5, true)
    ship.position.set(-4, 0.3, -7.6)
    this.accent.color.setHex(stranger.lamp)
    const dust = this.field(700, 23, 2, 16, 0.05, 0x8fc4dc)
    const lamp = this.sprite(stranger.lamp, 0)
    lamp.scale.setScalar(0.32)
    this.props.add(lamp)
    this.update = (t) => {
      ship.rotation.set(0.22 + Math.sin(t * 0.07) * 0.06, 0.9 + t * 0.018, 0.18 + Math.sin(t * 0.05) * 0.1)
      dust.position.x = Math.sin(t * 0.04) * 0.6
      // The beam comes round every nine seconds, and there's one light still on.
      const pass = (t / 9) % 1
      this.accent.intensity = 46 * Math.max(0, Math.sin(pass * Math.PI)) ** 3
      this.accent.position.set(mix(-7, 2.5, pass), 1.6, -1.2)
      lamp.position.set(-3, 0.75, -5.2)
      lamp.material.opacity = (Math.sin(t * 1.7) + Math.sin(t * 4.1) > -0.6 ? 0.8 : 0.05)
      this.camera.position.set(Math.sin(t * 0.05) * 0.5, 0.35, 4.6)
      this.camera.lookAt(0.1, 0.1, -5)
    }
  }
  private vanguard() {
    this.planet(0x1d3c50, 0x93905c, 31, -21, -23, -70, 27, 0x58b6ff)
    this.sun.position.set(20, 9, -120)
    this.sun.scale.setScalar(60)
    const ship = this.ship('vanguard', 6.4)
    const wing = [this.ship('escort', 1.25), this.ship('escort', 1.25)]
    const ring = this.gate(9)
    ring.position.set(5, 3, -58)
    ring.rotation.y = -0.2
    this.rim.intensity = 5
    this.update = (t, u) => {
      ring.rotation.z = t * 0.03
      const s = ease(u * 0.5 + 0.1) * 2
      ship.position.set(mix(-2.6, 2.6, s), mix(-0.3, 1.2, s), mix(-3.5, -23, s))
      ship.lookAt(5, 3, -58)
      wing.forEach((body, i) => {
        body.position.copy(ship.position).add(new T.Vector3(i ? 3 : -3, i ? -0.7 : 1.3, -1.5 + i))
        body.quaternion.copy(ship.quaternion)
      })
      this.camera.position.set(mix(2.9, 0.6, ease(u)), mix(0.55, 1.35, u), 4.4)
      this.camera.lookAt(mix(-0.6, 2, ease(u)), mix(0.2, 1.1, u), -12)
    }
  }
  // How far right to slide the picture, for a page with words down the left of it.
  paint(seconds: number, progress: number, aspect: number, aside = 0) {
    this.camera.aspect = aspect
    // Hold the horizontal framing on tall windows.
    this.camera.fov = aspect < 1.5 ? Math.min(72, 2 * T.MathUtils.radToDeg(Math.atan(0.43 / aspect))) : 32
    this.update(seconds, progress, aspect)
    if (aside) this.camera.setViewOffset(aspect, 1, -aside * aspect, 0, aspect, 1)
    else this.camera.clearViewOffset()
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    // The visible star lights the world, with a little cheat towards the lens.
    const sun = this.world.material.uniforms.light.value as T.Vector3
    sun.copy(this.sun.position).sub(this.world.position).normalize().transformDirection(this.camera.matrixWorldInverse)
    sun.z = Math.abs(sun.z) * 0.25 + 0.06
    sun.normalize()
    this.stars.position.copy(this.camera.position)
  }
}
