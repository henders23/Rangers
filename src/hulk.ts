import * as T from 'three'
import { atRidge, Ridge } from './ridge.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { setPieces } from './operations.ts'
import { atDock, Dockside, outage } from './dockside.ts'
import { atWreck, Flagship } from './flagship.ts'
import { atProw, Frigate, lean } from './frigate.ts'
import { atMarket, Halfway } from './halfway.ts'
import { atHold, Hold } from './hold.ts'
import { atSlip, Slipway } from './slipway.ts'
import { atCity, Tower } from './tower.ts'
import { atHall } from './drum.ts'
import { Warhall } from './warhall.ts'
import { atMoon, Moon } from './moon.ts'
import { Harvester } from './harvester.ts'
import { Ruin } from './ruin.ts'
import { atAsh } from './air.ts'
import { Palisade } from './palisade.ts'
import { Prison } from './prison.ts'
import { atBrig } from './brig.ts'
import { atVow } from './order.ts'
import { atHeart } from './silence.ts'
import { noise } from './particles.ts'
import { tileX, tileZ } from './playback.ts'
import { rolled as beam, box, drum as round, lattice, tint, worked, type Shape } from './shapes.ts'
import { weathered } from './surfaces.ts'
import type { Tactical } from './tactics.ts'

// Kestrel 9 as Brack and Hask found her: up on trestles along the north side of the breakers' yard, half her
// plates off, and not a light on. Each relay brings some of her back.

// How much of her is working: nothing, one relay, or both.
export const awake = (t: Pick<Tactical, 'plan' | 'recorder' | 'fuse'>) => t.plan !== 'breakers' ? 0 : t.fuse ? 2 : t.recorder < 0 ? 1 : 0
// Wherever you can see all of her from the ground: the yard she was in, and the dock she flew to.
export const besideHer = (t: Pick<Tactical, 'plan'>) => inYard(t) || atDock(t) || atMarket(t) || atProw(t) || atRidge(t) || atAsh(t)
// Those, and the flagship. They've all got a set of their own, built round the edge of the fight.
export const staged = (t: Pick<Tactical, 'plan'>) => besideHer(t) || atWreck(t) || atHold(t) || atSlip(t) || atCity(t) || atHall(t) || atMoon(t) || atHeart(t) || atVow(t) || atBrig(t)
export const inYard = (t: Pick<Tactical, 'plan'>) => t.plan === 'breakers'
// Where the two of them are, whether or not they've been done.
export function relays(t: Pick<Tactical, 'landSeed'>) {
  const rows = [...setPieces.breakers.rows]
  if (t.landSeed % 2) rows.reverse()
  return ['*', '!'].map((c) => rows.join('').indexOf(c))
}

// Tail to nose: along, half as wide, up to, down to.
// Her lines are the ones in public/comic/kestrel-hull.webp: a block of engines, a waist full of pipes, the
// living block, and a long slab of a bow that ends in two prongs.
const tail = -9.2, nose = 23.4
const stations: [x: number, wide: number, top: number, low: number][] = [
  [tail, 2.45, 2.2, 2.1], [-8.6, 2.7, 2.45, 2.35], [-3.6, 2.7, 2.45, 2.35], [-3.2, 1.85, 1.75, 1.6], [-1.9, 1.85, 1.75, 1.6], [-1.4, 2.45, 2.15, 2.05],
  [0.4, 2.75, 2.3, 2.1], [8.4, 2.75, 2.25, 1.95], [9.3, 2.1, 1.95, 1.7], [15.5, 1.8, 1.7, 1.4], [22.2, 1.3, 1.25, 0.95], [nose, 1.02, 1, 0.6],
]
// Once round her, starting underneath and coming up the side that faces the yard.
const section: [z: number, y: number][] = [[0, -1], [0.55, -1], [1, -0.4], [1, 0.12], [0.66, 0.93], [0, 1], [-0.66, 0.93], [-1, 0.12], [-1, -0.4], [-0.55, -1], [0, -1]]
export const berth = { y: 3.55, x: (t: Pick<Tactical, 'plan'>) => (atDock(t) ? -6 : atMarket(t) || atAsh(t) ? -5 : atRidge(t) ? -3 : 0), z: () => -fieldHeight / 2 - 3.9 * bulk() }
// She fills the north side of the yard, however big the yard is.
export const bulk = () => fieldWidth > 20 ? 1.5 : 1
const along = (x: number) => {
  const i = Math.max(1, stations.findIndex((s) => s[0] >= x)), a = stations[i - 1], b = stations[i], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])))
  return { wide: a[1] + (b[1] - a[1]) * k, top: a[2] + (b[2] - a[2]) * k, low: a[3] + (b[3] - a[3]) * k }
}

// Plates, seams, rust and her name, painted on one long sheet that wraps round her.
function skin() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas'), w = c.width = 2048, h = c.height = 1024, p = c.getContext('2d')!
  p.fillStyle = '#6c7269'
  p.fillRect(0, 0, w, h)
  for (let row = 0; row < 26; row++) {
    const y = row * h / 26
    for (let x = -40 * noise(row), k = 0; x < w; k++) {
      const long = 38 + 90 * noise(row * 37 + k * 5), n = noise(row * 11 + k * 17 + 3)
      p.fillStyle = n > 0.96 ? '#69442f' : n > 0.84 ? '#61707a' : n > 0.45 ? '#6c7269' : n > 0.16 ? '#5c635d' : '#7c8279'
      p.fillRect(x, y, long, h / 26)
      p.fillStyle = '#00000055'
      p.fillRect(x, y, 2, h / 26)
      p.fillStyle = '#ffffff1c'
      p.fillRect(x + 2, y, 1.5, h / 26)
      for (let r = 6; r < long - 4; r += 12) {
        p.fillStyle = '#0000004a'
        p.fillRect(x + r, y + 4, 2, 2)
      }
      x += long
    }
    p.fillStyle = '#0000006a'
    p.fillRect(0, y, w, 2)
    p.fillStyle = '#ffffff18'
    p.fillRect(0, y + 2, w, 1.5)
  }
  // Streaks, always downhill from something.
  for (let i = 0; i < 700; i++) {
    const x = noise(i) * w, y = noise(i + 900) * h, long = 14 + 90 * noise(i + 300) ** 2
    const run = p.createLinearGradient(0, y, 0, y + long)
    run.addColorStop(0, i % 3 ? '#7a321466' : '#1a100a66')
    run.addColorStop(1, '#7a321400')
    p.fillStyle = run
    p.fillRect(x, y, 2 + 7 * noise(i + 77), long)
  }
  const at = (x: number) => (x - tail) / (nose - tail) * w
  // The side that faces the yard runs from about a sixth of the way up the sheet to a bit under half.
  const side = h * 0.71
  const hazard = (x: number, wide: number) => {
    p.save()
    p.beginPath()
    p.rect(at(x), side - 44, wide, 60)
    p.clip()
    p.fillStyle = '#d99a22'
    p.fillRect(at(x), side - 44, wide, 60)
    p.fillStyle = '#1b1611'
    for (let i = -4; i < wide / 20; i++) {
      p.beginPath()
      p.moveTo(at(x) + i * 34, side + 16)
      p.lineTo(at(x) + i * 34 + 17, side + 16)
      p.lineTo(at(x) + i * 34 + 57, side - 44)
      p.lineTo(at(x) + i * 34 + 40, side - 44)
      p.fill()
    }
    p.restore()
  }
  hazard(-5.7, 118)
  hazard(20.2, 90)
  p.font = '900 50px Impact, "Arial Narrow", sans-serif'
  p.textBaseline = 'middle'
  p.fillStyle = '#f6ecd2'
  p.save()
  p.translate(at(3.5), side - 14)
  p.scale(1.12, 1.5)
  p.fillText('KESTREL 9', 0, 0)
  p.restore()
  // Time's had a go at that as well.
  for (let i = 0; i < 260; i++) {
    p.fillStyle = i % 2 ? '#6c7269bb' : '#7a3a1c99'
    p.fillRect(at(-6) + noise(i + 41) * at(12), side - 60 + noise(i + 13) * 90, 1 + 7 * noise(i + 5) ** 3, 1 + 3 * noise(i + 6))
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

function hull() {
  const p: number[] = [], uv: number[] = [], round = [0]
  for (let i = 1; i < section.length; i++) round.push(round[i - 1] + Math.hypot(section[i][0] - section[i - 1][0], section[i][1] - section[i - 1][1]))
  const ring = ([x, wide, top, low]: (typeof stations)[number]) => section.map(([z, y]) => [x, y > 0 ? y * top : y * low, z * wide])
  for (let i = 1; i < stations.length; i++) {
    const a = ring(stations[i - 1]), b = ring(stations[i]), ua = (stations[i - 1][0] - tail) / (nose - tail), ub = (stations[i][0] - tail) / (nose - tail)
    for (let k = 1; k < section.length; k++) {
      const v0 = round[k - 1] / round.at(-1)!, v1 = round[k] / round.at(-1)!
      p.push(...a[k - 1], ...b[k - 1], ...b[k], ...a[k - 1], ...b[k], ...a[k])
      uv.push(ua, v0, ub, v0, ub, v1, ua, v0, ub, v1, ua, v1)
    }
  }
  // The flat plate the engines come out of, and the blunt end of her bow.
  for (const [end, front] of [[ring(stations[0]), false], [ring(stations.at(-1)!), true]] as const) for (let k = 2; k < section.length - 1; k++) {
    p.push(...end[0], ...end[front ? k - 1 : k], ...end[front ? k : k - 1])
    uv.push(0.01, 0.01, 0.03, 0.03, 0.02, 0.05)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

// Thin pipes and barrels get by on fewer sides.
const drum: typeof round = (x, y, z, r, long, hex, axis, r2, sides = r < 0.3 ? 7 : 14) => round(x, y, z, r, long, hex, axis, r2, sides)

const rust = 0x7a4628, dark = 0x2c231d, steel = 0x6d655a, pale = 0x8e8474
// Her own paint: two greys, the rust-red of her frames and the yellow of her cranes.
const plate = 0x757b73, shade = 0x5c645f, frame = 0x643726, amber = 0xa87722

type Bulb = { mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>; stage: number; after: number; colour: T.Color }

export class Hulk extends T.Group {
  private bulbs: Bulb[] = []
  private flames: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = []
  private leads: { curve: T.CatmullRomCurve3; stage: number; cable: T.Mesh<T.BufferGeometry, T.MeshLambertMaterial> }[] = []
  private beads = new T.InstancedMesh(new T.SphereGeometry(0.085, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), 24)
  private yard?: T.Object3D
  private dock?: Dockside | Halfway | Frigate | Ridge | Ruin
  private wreck?: Flagship
  private hold?: Hold | Slipway | Tower | Warhall | Moon | Harvester | Palisade | Prison
  private key = ''
  private was = 0
  private since = -1e9
  readonly solid = worked(weathered(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 0.7))
  private plates?: T.MeshLambertMaterial

  // When the lights last started coming up, on the page's own clock.
  power(stage: number, now: number) {
    if (stage === this.was) return
    if (stage > this.was) this.since = now
    this.was = stage
  }
  // Everything that's changed since the last look: her lights, or everybody else's.
  tell(t: Tactical, now: number) {
    this.power(atDock(t) || atMarket(t) || atProw(t) || atRidge(t) || atAsh(t) ? 2 : awake(t), now)
    if (this.dock instanceof Halfway || this.dock instanceof Frigate || this.dock instanceof Ridge || this.dock instanceof Ruin) this.dock.tell(t, now)
    else this.dock?.cut(!!outage(t), now)
    this.wreck?.cut(t.rupture?.state === 'gone', now)
    this.hold?.tell(t, now)
  }
  // Start the last lot of lights over again, for the camera.
  relight(now: number) {
    if (this.dock) return this.dock.relight(now)
    this.hold?.relight(now)
    this.since = now
  }
  set(t: Tactical, light: boolean) {
    const key = [t.plan, light, fieldWidth, fieldHeight, t.landSeed].join()
    if (key === this.key) return
    this.key = key
    this.clear()
    this.bulbs = []
    this.flames = []
    this.leads = []
    this.dock = this.wreck = this.hold = undefined
    if (atWreck(t)) {
      // Kestrel 9's standing off. This one's got enough ship in it.
      this.add(this.yard = this.wreck = new Flagship(light, this.solid))
      return
    }
    // Nor can you see her from inside somebody else's hold.
    if (atHold(t) || atSlip(t) || atCity(t) || atHall(t) || atMoon(t) || atHeart(t) || atVow(t) || atBrig(t)) {
      this.add(this.yard = this.hold = new (atSlip(t) ? Slipway : atCity(t) ? Tower : atHall(t) ? Warhall : atMoon(t) ? Moon : atHeart(t) ? Harvester : atVow(t) ? Palisade : atBrig(t) ? Prison : Hold)(light, this.solid, t))
      // She's gone in as far as the wheelhouse, and she's staying there.
      if (this.hold instanceof Harvester) {
        const her = new T.Group(), k = 1.25
        this.plates ??= weathered(new T.MeshLambertMaterial({ map: skin(), side: T.DoubleSide }), 0.5)
        her.add(new T.Mesh(hull(), this.plates))
        this.fit(her, light)
        her.scale.setScalar(k)
        her.rotation.set(0.12, 0.1, -0.05)
        her.position.set(-fieldWidth / 2 - 0.7 - nose * k, 0.6, 2.6)
        her.traverse((o) => { o.frustumCulled = false; if (o instanceof T.Mesh) o.receiveShadow = false })
        for (const b of this.bulbs) b.mesh.material.color.copy(b.colour)
        this.hold.moor(her)
      }
      return
    }
    const ship = new T.Group()
    ship.scale.setScalar(bulk())
    ship.position.set(berth.x(t), berth.y * bulk(), berth.z())
    this.plates ??= weathered(new T.MeshLambertMaterial({ map: skin(), side: T.DoubleSide }), 0.5)
    // Standing off the end of somebody else's wreck, and they aren't the same way up.
    if (atProw(t)) ship.position.add(new T.Vector3(-8, 1.6, -4)), ship.rotation.set(0.1, 0, lean)
    const body = new T.Mesh(hull(), this.plates)
    ship.add(body)
    this.fit(ship, light)
    this.add(ship)
    this.dock = atDock(t) ? new Dockside(light, this.solid) : atMarket(t) ? new Halfway(light, this.solid, t) : atProw(t) ? new Frigate(light, this.solid) : atRidge(t) ? new Ridge(light, this.solid) : atAsh(t) ? new Ruin(light, this.solid, t) : undefined
    if (!this.dock) this.wire(relays(t), t)
    this.yard = this.dock ?? this.around(light)
    this.add(this.yard, this.beads)
    this.traverse((o) => {
      o.frustumCulled = false
      if (o instanceof T.Mesh) o.receiveShadow = false
    })
  }
  private bulb(ship: T.Group, parts: Shape[], hex: number, stage: number, after: number, glow = 2.4) {
    if (!parts.length) return
    const mesh = new T.Mesh(mergeGeometries(parts)!, new T.MeshBasicMaterial({ color: 0, fog: false }))
    for (const g of parts) g.dispose()
    this.bulbs.push({ mesh, stage, after, colour: new T.Color(hex).multiplyScalar(glow) })
    ship.add(mesh)
  }
  // Her on her own and under way, lights on. art/tools/kestrel.cjs saves this as the model ship fights and maps use.
  aloft(light: boolean) {
    const ship = new T.Group()
    ship.add(new T.Mesh(hull(), new T.MeshStandardMaterial({ map: skin(), metalness: 0.3, roughness: 0.7 })))
    this.fit(ship, light, true)
    return ship
  }
  private fit(ship: T.Group, light: boolean, aloft = false) {
    const solid: Shape[] = []
    const add = (...g: Shape[]) => solid.push(...g)
    // Seven engines, cold. Four big ones and three to steer with.
    const cones: [z: number, y: number, r: number][] = [[-1.42, 1.02, 0.84], [1.42, 1.02, 0.84], [-1.42, -1.05, 0.84], [1.42, -1.05, 0.84], [0, 1.2, 0.5], [0, 0, 0.5], [0, -1.2, 0.5]]
    for (const [z, y, r] of cones) {
      const x = tail - 0.2 - r
      add(drum(x + 0.5, y, z, r * 0.8, 1.1, shade, 'x', r * 0.86), drum(x - r * 0.75, y, z, r, 1.5 * r, 0x5b5048, 'x', r * 0.74), drum(x - r * 1.5, y, z, r * 1.05, 0.2, frame, 'x'))
      for (let i = 0; i < (light ? 0 : 10); i++) add(box(x - r * 0.75, y + Math.sin(i * 0.628) * r * 0.9, z + Math.cos(i * 0.628) * r * 0.9, 1.3 * r, 0.08, 0.08, dark))
      add(drum(x - r * 1.53, y, z, r * 0.88, 0.16, 0x0a0807, 'x'))
      const flame = new T.Mesh(new T.CircleGeometry(r * 0.8, 24).rotateY(-Math.PI / 2).translate(x - r * 1.5 - 0.13, y, z), new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide, fog: false }))
      this.flames.push(flame)
      ship.add(flame)
    }
    // Stub wings either side of the engines, one pair up and one pair down.
    for (const s of [-1, 1]) for (const [y, tip] of [[1.1, 1.7], [-1.1, -2.1]]) add(beam([-7.6, y, s * 2.4], [-8.4, tip, s * 4.6], 0.3, plate), beam([-6.3, y, s * 2.4], [-7.7, tip, s * 4.6], 0.34, shade), beam([-7.15, y, s * 2.4], [-8.2, tip, s * 4.2], 0.42, plate))
    // The waist. It's all pipes and struts.
    for (const s of [-1, 1]) {
      for (const [y, r, c] of [[1.1, 0.2, frame], [0.5, 0.13, steel], [-0.9, 0.16, steel], [-1.35, 0.12, frame]]) add(drum(-2.55, y, s * 2.2, r, 2.3, c, 'x'))
      lattice(solid, [-3.7, -0.2, s * 2.3], [-1.3, -0.2, s * 2.3], 0.9, amber, 4)
      // Two cranes to load her with.
      const at = s > 0 ? -2.6 : -4.6, up = along(at).top
      add(box(at, up + 0.45, s * 1.25, 0.6, 0.9, 0.6, amber), box(at, up + 1.15, s * 1.25, 0.8, 0.6, 0.7, 0x94691f))
      const jib: T.Vector3Tuple = s > 0 ? [at + 2.7, up + 1.75, s * 2.6] : [at - 1.9, up + 3, s * 2.3]
      lattice(solid, [at, up + 1.35, s * 1.25], jib, 0.42, amber, 7)
      add(beam(jib, [jib[0], jib[1] - 1.5, jib[2]], 0.05, dark), box(jib[0], jib[1] - 1.6, jib[2], 0.2, 0.26, 0.2, dark))
    }
    // The prongs her bow ends in, and the tank slung underneath.
    for (const s of [-1, 1]) add(beam([20.6, 1.05, s * 1.22], [25, 1.35, s * 0.98], 0.32, frame), beam([21.4, 0.62, s * 1.3], [24.5, 0.92, s * 1.02], 0.34, frame), beam([21.4, 0.25, s * 1.3], [23.9, 0.5, s * 1.05], 0.34, shade))
    add(drum(18.2, -along(18.2).low + 0.05, 0.75, 0.38, 5.2, shade, 'x'), drum(21.1, -along(21).low + 0.14, 0.75, 0.38, 0.6, frame, 'x', 0.16))
    for (const s of [-1, 1]) lattice(solid, [9.6, -0.95, s * 2.02], [14.4, -0.8, s * 1.85], 0.7, amber, 8)
    // Where the plates are already off: ribs, pipes and the dark.
    const bare = (x0: number, x1: number, y0: number, y1: number) => {
      for (const s of [1, -1]) {
        const z = (x: number) => s * (along(x).wide + 0.02), mid = (x0 + x1) / 2
        add(box(mid, (y0 + y1) / 2, z(mid) * 0.995, x1 - x0, y1 - y0, 0.1, 0x0c0908))
        for (let x = x0; x <= x1 + 0.01; x += 0.42) add(box(x, (y0 + y1) / 2, z(mid) + s * 0.05, 0.1, y1 - y0 + 0.12, 0.14, rust))
        for (const y of [y0, (y0 + y1) / 2, y1]) add(box(mid, y, z(mid) + s * 0.07, x1 - x0 + 0.2, 0.09, 0.12, 0x8a5830))
        for (const y of [0.3, 0.65]) add(drum(mid, y0 + (y1 - y0) * y, z(mid) + s * 0.01, 0.07, x1 - x0, 0x9a8a62, 'x'))
      }
    }
    bare(-1.1, 1.3, -0.72, 0.12)
    bare(15.8, 18.2, -0.4, 0.06)
    bare(-8.6, -7, -0.7, 0.1)
    // The tower, and everything bolted to it.
    const deck = along(1).top
    add(box(0.9, deck + 0.35, 0, 4.4, 0.8, 2.6, shade), box(1.1, deck + 1.05, 0, 2.9, 0.75, 1.75, plate), box(1.35, deck + 1.72, 0, 1.9, 0.62, 1.35, plate), box(1.35, deck + 2.08, 0, 2.4, 0.1, 1.85, shade), box(1.5, deck + 1.42, 0, 3.4, 0.09, 2.3, shade))
    // Sloping sides, so she reads as armour and not as a house.
    for (const s of [-1, 1]) add(beam([-1.2, deck + 0.1, s * 1.5], [2.9, deck + 0.1, s * 1.5], 0.7, plate), beam([-1.35, deck + 0.1, s * 0.9], [-0.2, deck + 1.2, s * 0.6], 0.6, plate), beam([3.1, deck + 0.1, s * 0.9], [2.4, deck + 1, s * 0.6], 0.5, plate))
    for (const [x, z, h] of [[2.3, 0.6, 1.1], [2.1, -0.65, 1.5], [0.1, -0.5, 0.8]]) add(drum(x, deck + 2.1 + h / 2, z, 0.035, h, steel, 'y', 0.035, 6))
    lattice(solid, [0.7, deck + 2.1, 0], [0.7, deck + 4.4, 0], 0.4, steel, 6)
    for (const [y, w] of [[3, 1.5], [3.6, 1], [4.2, 0.6]]) add(box(0.7, deck + y, 0, w, 0.06, 0.06, steel), box(0.7, deck + y, 0, 0.06, 0.06, w, steel))
    add(tint(new T.SphereGeometry(0.62, 14, 6, 0, 6.3, 0, 1.1).rotateX(1).translate(-2, deck + 1.35, 0.2), pale), drum(-2, deck + 0.7, 0, 0.09, 1.2, steel))
    // Two big turrets forward, trained dead ahead, and smaller mounts wherever there was room.
    const gun = (x: number, y: number, z: number, k: number, long = 2.6, face = 1) => {
      add(drum(x, y + 0.1 * k, z, 1.02 * k, 0.34 * k, dark), tint(new T.CylinderGeometry(0.72 * k, 1.02 * k, 0.62 * k, 8).rotateY(0.39).translate(x, y + 0.55 * k, z), plate), box(x - 0.25 * k * face, y + 0.9 * k, z, 0.55 * k, 0.1 * k, 0.5 * k, shade))
      for (const s of [-0.26, 0.26]) add(drum(x + face * (0.8 + long / 2) * k, y + 0.6 * k, z + s * k, 0.1 * k, long * k, 0x4a5154, 'x', 0.1 * k, 8), drum(x + face * 1.15 * k, y + 0.6 * k, z + s * k, 0.16 * k, 0.75 * k, frame, 'x', 0.16 * k, 8))
    }
    gun(10.7, along(10.7).top - 0.08, 0, 1.5, 2.3)
    gun(15.9, along(15.9).top - 0.08, 0, 1.36, 2.3)
    gun(21.2, along(21.2).top - 0.1, 0, 0.4)
    gun(-7.2, along(-7).top - 0.1, 1.1, 0.55, 2.6, -1)
    for (const s of [-1, 1]) for (const [x, y] of [[9.5, 0.55], [1.35, 0.75]] as const) {
      // Guns in her sides, each in a hole of its own. They clear her name.
      const z = s * along(x).wide
      add(box(x, y, z, 1.25, 0.8, 0.35, frame), box(x, y, z + s * 0.12, 1.05, 0.62, 0.35, dark), box(x + 0.05, y, z + s * 0.3, 0.7, 0.5, 0.5, plate))
      for (const dx of [-0.16, 0.16]) add(beam([x + dx, y, z + s * 0.4], [x + dx + (x > 5 ? 0.7 : -0.9), y - 0.1, z + s * 1.75], 0.13, 0x4a5154))
    }
    // The rocket rack on its scaffold, and the frames over the hold.
    for (const dx of [-0.65, 0.65]) for (const dz of [-0.6, 0.6]) add(beam([4 + dx, deck - 0.1, 1.2 + dz], [4 + dx * 0.75, deck + 0.95, 1.2 + dz * 0.75], 0.13, frame))
    add(box(4, deck + 1, 1.2, 1.35, 0.12, 1.25, frame), box(4, deck + 1.4, 1.2, 0.9, 0.66, 0.85, plate))
    for (let i = 0; i < 6; i++) add(drum(4.5, deck + 1.25 + 0.3 * (i % 2), 0.92 + 0.27 * Math.floor(i / 2), 0.1, 0.2, 0xa8322a, 'x', 0.04, 8))
    for (const x of [5.6, 6.5, 7.4]) for (const s of [-1, 1]) add(beam([x, along(x).top + 0.42, s * 0.7], [x, along(x).top + 0.42, s * 1.45], 0.24, frame), beam([x, along(x).top + 0.42, s * 1.45], [x, 1.95, s * 2.15], 0.24, frame), beam([x, along(x).top + 0.42, s * 0.7], [x, along(x).top - 0.1, s * 0.6], 0.24, frame))
    // Vents, lockers and odd plates, so her back isn't bare.
    for (let i = 0; i < (light ? 22 : 64); i++) {
      const x = tail + 0.8 + noise(i + 4) * 26, s = noise(i) > 0.5 ? 1 : -1, { wide, top } = along(x), k = noise(i + 60)
      const up = k > 0.5, w = 0.25 + 0.9 * noise(i + 9), h = 0.1 + 0.22 * noise(i + 19)
      if (up) add(box(x, top * 0.96, s * wide * (0.12 + 0.4 * noise(i + 31)), w, h, 0.2 + 0.4 * noise(i + 50), i % 4 ? shade : frame))
      // Nothing over her name.
      else if (s < 0 || x < 3 || x > 9) add(box(x, (noise(i + 88) - 0.75) * 0.5 * top, s * (wide + 0.03), w, 0.2 + 0.3 * noise(i + 14), 0.12 + h * 0.4, i % 4 ? 0x757d78 : frame))
    }
    // Chains and cut cable, hanging where the breakers left them.
    for (let i = 0; !aloft && i < (light ? 10 : 26); i++) {
      const x = tail + 2 + noise(i + 7) * 24, { wide, low } = along(x), long = 0.4 + 1.5 * noise(i + 70), wideAt = (noise(i + 21) - 0.3) * 1.3 * wide
      add(beam([x, -low * 0.95, wideAt], [x + 0.1, -low - long, wideAt], 0.045, dark))
      if (i % 3 === 0) {
        const to = x + 1.8 + noise(i) * 1.5, sag = 0.5 + noise(i + 3)
        let last: T.Vector3Tuple = [x, -low * 0.7, wide * 0.85]
        for (let k = 1; k <= 7; k++) {
          const u = k / 7, now: T.Vector3Tuple = [x + (to - x) * u, -along(to).low * 0.7 - Math.sin(u * Math.PI) * sag, along(to).wide * 0.85]
          add(beam(last, now, 0.05, dark))
          last = now
        }
      }
    }
    // Two trestles, and a ramp nobody trusts.
    for (const x of aloft ? [] : [-4.8, 6.2]) {
      const ground = -berth.y, { low } = along(x)
      for (const s of [-1, 1]) {
        for (const dx of [-0.8, 0.8]) add(beam([x + dx * 1.9, ground, s * 3.1], [x + dx, -low + 0.2, s * 1.25], 0.36, rust))
        add(beam([x - 1.45, ground + 0.7, s * 2.9], [x + 1.45, ground + 0.7, s * 2.9], 0.24, 0x8a5a34), beam([x - 1.4, ground + 0.1, s * 3], [x + 1, -low - 0.3, s * 1.5], 0.16, dark), beam([x + 1.4, ground + 0.1, s * 3], [x - 1, -low - 0.3, s * 1.5], 0.16, dark))
      }
      add(box(x, -low - 0.12, 0, 2.6, 0.42, 3.6, 0x86512c))
      for (const dx of [-0.9, 0.9]) add(beam([x + dx, ground + 0.75, -2.8], [x + dx, ground + 0.75, 2.8], 0.2, rust))
    }
    if (!aloft) {
    add(beam([1.2, -along(1).low + 0.1, 1], [1.2, -berth.y + 0.05, 3.7], 0.12, steel))
    for (const x of [0.3, 2.1]) add(beam([x, -along(1).low + 0.1, 0.9], [x, -berth.y + 0.05, 3.7], 0.16, rust))
    for (let k = 0; k <= 9; k++) add(box(1.2, -along(1).low + 0.1 - k * (berth.y - along(1).low) / 9.6, 0.9 + k * 0.29, 1.8, 0.07, 0.16, steel))
    }
    const mesh = new T.Mesh(mergeGeometries(solid)!, this.solid)
    for (const g of solid) g.dispose()
    ship.add(mesh)

    // ---- Her lights. The first relay does the hold and the ramp. The second does the rest of her. ----
    const port = (x: number, y: number, w = 0.26, h = 0.15) => {
      const k = Math.max(0, (y / along(x).top - 0.12) / 0.72)
      return box(x, y, along(x).wide * (1 - 0.4 * k) + 0.05, w, h, 0.07, 0xffffff)
    }
    const low: Shape[][] = [[], [], []], high: Shape[][] = [[], [], [], []]
    for (let i = 0; i < 15; i++) low[i % 3].push(port(-8.4 + i * 0.62, 0.3))
    for (let i = 0; i < 12; i++) low[i % 3].push(port(-1 + i * 0.21, -0.3, 0.12, 0.5))
    low.forEach((g, i) => this.bulb(ship, g, 0xffb052, 1, 0.5 + i * 0.35))
    this.bulb(ship, [-7.4, -1.4, 3.8].map((x) => box(x, -along(x).low * 0.98 - 0.06, 0.95, 0.8, 0.1, 0.5, 0xffffff)), 0xffd9a0, 1, 1.4, 4)
    this.bulb(ship, [box(1.2, -along(1).low + 0.02, 1.15, 1.5, 0.12, 0.12, 0xffffff), box(0.42, -1.65, 1.6, 0.08, 0.5, 0.08, 0xffffff), box(1.98, -1.65, 1.6, 0.08, 0.5, 0.08, 0xffffff)], 0xfff0c8, 1, 1.75, 3.4)
    // Under her name, not across it.
    for (let i = 0; i < 34; i++) {
      const x = 3.9 + i * 0.44
      high[Math.floor(i / 9)].push(port(x, x < 9 ? -0.42 : i % 7 === 6 ? 0.2 : 0.38 * along(x).top))
    }
    high.forEach((g, i) => this.bulb(ship, g, 0xffc068, 2, 0.35 + i * 0.3))
    for (const [w, y, z, x] of [[2.5, 1.12, 0.9, 1.1], [1.6, 1.78, 0.7, 1.35]])
      this.bulb(ship, Array.from({ length: 7 }, (_, i) => box(x - w / 2 + (i + 0.5) * w / 7, deck + y, z, w / 9, 0.22, 0.06, 0xffffff)).concat(Array.from({ length: 4 }, (_, i) => box(x + w / 2 + 0.17, deck + y, (i - 1.5) * 0.3, 0.06, 0.22, 0.22, 0xffffff))), y > 1.5 ? 0xaef0ff : 0xffd28a, 2, y > 1.5 ? 1.9 : 1.5, 3)
    this.bulb(ship, [box(0.7, deck + 4.5, 0, 0.14, 0.14, 0.14, 0xffffff), box(22, along(22).top + 0.05, 0, 0.14, 0.12, 0.14, 0xffffff), box(-6.4, along(-6.4).top + 0.06, 1.2, 0.16, 0.12, 0.16, 0xffffff)], 0xff4030, 2, 2.2, 5)
  }
  // A cable from each relay to the ship, so you can see what it's for.
  private wire(ends: number[], t: Tactical) {
    ends.forEach((p, i) => {
      const x = tileX(p, t.field), z = tileZ(p, t.field), big = bulk(), into = (i ? 6.4 : -3.6) * big, edge = -fieldHeight / 2
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(x + 0.2, 0.1, z - 0.42), new T.Vector3(x + 0.55, 0.07, z - 1), new T.Vector3((x * 2 + into) / 3 - 0.3, 0.07, (z + edge) / 2),
        new T.Vector3((x + into * 2) / 3 + 0.4, 0.05, edge - 0.9), new T.Vector3(into - 0.4, 0.3, berth.z() + 2.6 * big), new T.Vector3(into, (berth.y - along(into / big).low * 0.6) * big, berth.z() + along(into / big).wide * 0.8 * big),
      ])
      const cable = new T.Mesh(tint(new T.TubeGeometry(curve, 60, 0.075, 7), 0xffffff), new T.MeshLambertMaterial({ color: 0x1a1512 }))
      this.leads.push({ curve, stage: i + 1, cable })
      this.add(cable)
    })
  }
  // The rest of the yard: other people's ships, and the cranes that are waiting for this one.
  private around(light: boolean) {
    // Further out, round a bigger yard.
    const wide = fieldWidth / 16, deep = fieldHeight / 12
    const solid: Shape[] = [], hot: Shape[] = []
    // Ribs of something bigger, sinking into the mud.
    for (const [x, z, r, turn, n] of [[17, -4.5, 3.1, 0.5, 5], [-20, -7, 4, 1.2, 6], [15, 12, 2.4, -0.7, 4], [-15.5, 10.5, 2.6, 2.2, 5], [30, 3, 5, 0.2, 6], [2, 21, 3.4, 1.5, 5], [-30, -22, 7, 0.9, 6], [28, -27, 8, 0.4, 7]] as const) {
      for (let i = 0; i < n; i++) {
        const g = new T.TorusGeometry(r * (1 - i * 0.07), 0.16 + r * 0.02, 5, light ? 8 : 14, Math.PI * (0.55 + 0.4 * noise(i * 7 + x)))
        solid.push(tint(g.rotateY(Math.PI / 2).translate(i * r * 0.42, -0.4, 0).rotateY(turn).translate(x * wide, 0, z * deep), i % 2 ? rust : 0x5a3a26, 0.85))
      }
      solid.push(tint(new T.BoxGeometry(r * 0.42 * n, 0.3, 0.4).translate(r * 0.2 * n, -0.1, 0).rotateY(turn).translate(x * wide, 0, z * deep), dark))
    }
    // Cranes.
    for (const [x, z, high, reach, turn] of [[-15, -17, 13, 9, 0.35], [21, -19, 11, 8, 2.6], [38, -14, 15, 10, 3.4], [-34, -9, 15, 11, 0.1]] as const) {
      const crane: Shape[] = []
      for (const s of [-1, 1]) lattice(crane, [s * 0.9, 0, 0], [s * 0.35, high, 0], 0.7, rust, 9)
      lattice(crane, [-reach * 0.35, high, 0], [reach, high + 1.1, 0], 0.8, 0x86512c, 12)
      crane.push(box(-reach * 0.32, high - 0.3, 0, 1.5, 1.4, 1.2, dark), beam([reach * 0.86, high + 0.8, 0], [reach * 0.86, high * 0.5, 0], 0.07, dark), box(reach * 0.86, high * 0.5, 0, 0.5, 0.4, 0.3, dark))
      for (const g of crane) solid.push(g.rotateY(turn).translate(x * wide, -0.2, z * deep))
      hot.push(box(x * wide, high + 1.6, z * deep, 0.22, 0.22, 0.22, 0xffffff))
    }
    // Plate, stacked and dropped.
    for (let i = 0; i < (light ? 26 : 90); i++) {
      const a = noise(i + 2) * 6.283, far = 1 + 13 * noise(i + 12) ** 1.4, x = Math.cos(a) * (fieldWidth / 2 + far + 1), z = Math.sin(a) * (fieldHeight / 2 + far + 1)
      if (Math.abs(x) < fieldWidth / 2 + 1.8 && Math.abs(z) < fieldHeight / 2 + 1.8) continue
      const s = 0.4 + 1.4 * noise(i + 22) ** 2
      solid.push(tint(new T.BoxGeometry(s * 1.5, 0.08, s).rotateX((noise(i + 32) - 0.5) * 0.9).rotateY(noise(i + 42) * 6).translate(x, 0.05 + s * 0.12, z), i % 3 ? 0x3e332b : 0x4e3426))
    }
    const all = new T.Group(), mesh = new T.Mesh(mergeGeometries(solid)!, this.solid)
    const warn = new T.Mesh(mergeGeometries(hot)!, new T.MeshBasicMaterial({ color: new T.Color(0xff4030).multiplyScalar(3), fog: false }))
    for (const g of [...solid, ...hot]) g.dispose()
    all.add(mesh, warn)
    return all
  }
  // Whoever's on a train: how far it's still got to go, and how high its boards are.
  carry(lane: number, now: number) {
    return this.hold instanceof Moon ? this.hold.carry(lane, now) : undefined
  }
  private spot = new T.Object3D()
  // `heat` is how hard the engines are pushing, from nothing to all of it.
  paint(now: number, animate: boolean, heat = 0) {
    if (!this.key) return
    this.dock?.paint(now, animate)
    this.wreck?.paint(now, animate)
    this.hold?.paint(now, animate)
    if (this.wreck || this.hold) return
    const age = animate ? (now - this.since) / 1000 : 1e9
    for (const { mesh, stage, after, colour } of this.bulbs) {
      const on = stage < this.was || (stage === this.was && age > after), young = stage === this.was ? age - after : 9
      // Old lamps catch, drop out, and catch again.
      const catching = young < 0.5 ? Number(noise(Math.floor(young * 18) + Math.round(after * 90)) > 0.45) : 1
      mesh.material.color.copy(colour).multiplyScalar(on ? catching : 0.012)
    }
    const warm = this.was === 2 ? Math.min(1, Math.max(0, age - 2.4) / 1.6) * (0.22 + heat) : 0
    for (const [i, f] of this.flames.entries()) f.material.color.setRGB(0.5, 1.35, 3).multiplyScalar(warm * (animate ? 0.88 + 0.12 * Math.sin(now * 0.021 + i * 2) : 1))
    let n = 0
    for (const { curve, stage, cable } of this.leads) {
      const live = this.was >= stage
      cable.material.color.setHex(live ? 0xc06a18 : 0x1a1512)
      cable.material.emissive.setHex(live ? 0x6a2c04 : 0)
      for (let i = 0; i < 12; i++, n++) {
        this.spot.position.copy(curve.getPointAt((i / 12 + (animate ? now * 0.00022 : 0)) % 1))
        this.spot.scale.setScalar(live ? 1 : 0)
        this.spot.updateMatrix()
        this.beads.setMatrixAt(n, this.spot.matrix)
      }
    }
    this.beads.material.color.setRGB(3.4, 1.9, 0.6)
    this.beads.instanceMatrix.needsUpdate = true
  }
  // She'd be in the way from the far side.
  duck(lens?: T.Vector3, open?: Set<number>) {
    this.dock?.duck(lens)
    this.wreck?.duck(lens)
    this.hold?.duck(lens, open)
    for (const o of this.children) if (o !== this.yard) o.visible = !lens || lens.z > -fieldHeight / 2
  }
}
