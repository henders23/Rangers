import { heightAt } from './battlefield.ts'
import { DeckInk, inset, white, type Panel } from './deckInk.ts'
import { inkOf } from './fieldScene.ts'
import { weapons } from './soldierMotion.ts'
import { Gunfire, ActionCamera } from './actionCamera.ts'
import { TacticalCamera } from './tacticalCamera.ts'
import { Orrery } from './planets.ts'
import { Atlas } from './atlas.ts'
import type { system } from './survey.ts'
import { Effects, lossEffect, luminous } from './effects.ts'
import { FleetFire } from './fleetFire.ts'
import { flicker, hurt, reopen, wound, woundOf } from './breach.ts'
import { haze, Weather } from './weather.ts'
import { flesh, type Flash } from './particles.ts'
import * as T from 'three'
import { BridgeInk } from './bridgeInk.ts'
import { FilmStock } from './filmStock.ts'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { type Ship } from './campaign.ts'
import type { Battle, Shot } from './battle.ts'
import { ownRooms, roomAt } from './decks.ts'
import type { Tactical } from './tactics.ts'
import { muster, onModels } from './soldier.ts'
import { focus, stain } from './surfaces.ts'
import { Interior, type DeckStyle } from './interior.ts'
import { tileX, tileZ } from './playback.ts'
import { armour, recoat } from './hull.ts'
import { Cinema, stranger, type Scene } from './cinema.ts'
import type { Roster } from './roster.ts'

const canvas = document.querySelector('canvas')!
function createRenderer() {
  try {
    return new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  } catch (err) {
    document.querySelector('#feedback')!.textContent =
      'WebGL 2 is unavailable. Enable graphics acceleration in your browser and reload.'
    throw err
  }
}
const renderer = createRenderer()
const ink = new BridgeInk()
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
const scene = new T.Scene()
const perspective = new T.PerspectiveCamera(34, 1, 0.01, 100)
export const deckCamera = new TacticalCamera()

const fx = new Effects()
const guns = new FleetFire()
const weather = new Weather()
// Ships that have lost their last hull point keep tumbling for a moment.
const dying = new Map<string, number>()
// The same ship twice, each half clipped at a ragged break, drifting apart.
type Hulk = { halves: T.Group[]; planes: T.Plane[][]; skins: { mat: T.MeshStandardMaterial; color: T.Color }[]; bursts: number }
const hulks = new Map<string, Hulk>()
const breaks = [[0, 0, 1, 0.03], [0.5, 0.3, 0.81, 0.05]].map(([x, y, z, d]) => new T.Plane(new T.Vector3(x, y, z), d))
function split(ship: T.Object3D): Hulk {
  const hulk: Hulk = { halves: [], planes: [], skins: [], bursts: 0 }
  for (const side of [1, -1]) {
    const half = ship.clone() as T.Group
    const planes = breaks.map((p) => p.clone())
    half.traverse((o) => {
      if (o instanceof T.Sprite) o.visible = false
      if (!(o instanceof T.Mesh)) return
      const mats = (Array.isArray(o.material) ? o.material : [o.material]).map((m: T.Material) => {
        const mat = m.clone() as T.MeshStandardMaterial
        reopen(m, mat)
        mat.clippingPlanes = planes
        mat.side = T.DoubleSide
        if (mat.color) hulk.skins.push({ mat, color: mat.color.clone() })
        return mat
      })
      o.material = mats.length > 1 ? mats : mats[0]
    })
    half.userData.side = side
    half.visible = true
    stage.add(half)
    hulk.halves.push(half)
    hulk.planes.push(planes)
  }
  return hulk
}
let evading = 0
// The worst fire in the battle lights the plating round it.
const blaze = new T.PointLight(0xff6a22, 0, 0.9, 1.4)
let pan = 0, push = 0
const stage = new T.Group()
const sky = new T.HemisphereLight(0xe1efff, 0x475e85, 1.85)
scene.add(stage, sky)
function light(color: number, intensity: number, x: number, y: number, z: number) {
  const l = new T.DirectionalLight(color, intensity)
  l.position.set(x, y, z)
  scene.add(l)
  return l
}
renderer.localClippingEnabled = true
const keyLight = light(0xffe7bf, 4.3, 6, 10, -4)
keyLight.shadow.mapSize.set(2048, 2048)
Object.assign(keyLight.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 0.1, far: 26 })
keyLight.shadow.camera.updateProjectionMatrix()
keyLight.shadow.normalBias = 0.017
keyLight.shadow.bias = -0.0002
renderer.shadowMap.type = T.PCFShadowMap
const coolLight = light(0x81b9ff, 2.4, -4, 1, 2)
const backLight = light(0xa4dcff, 2, 0, 0, -3)
// Low-angle fill separates the two sides of the deck. Keep the strategic
// ship lighting independent and skip local lights on reduced graphics.
const deckLights = new T.Group()
for (const [x, z, color] of [[-5, 2, 0x51caff], [4, -2, 0xff8331]]) {
  // Coloured light belongs to ships. Outdoors these go dark.
  const pool = new T.PointLight(color, 23, 9, 2)
  pool.name = 'pool'
  pool.position.set(x, 2.3, z)
  deckLights.add(pool)
}
// Muzzle flashes and explosions share one lamp, always present at zero.
const flashLamp = new T.PointLight(0xffb878, 0, 7, 1.8)
deckLights.add(flashLamp)
// A bounce card beside the lens keeps faces readable between the bulkheads.
const bounce = new T.PointLight(0xffe4c8, 0, 8, 1.6)
// And one behind whoever we're looking at, to cut them out of the dark.
const rim = new T.PointLight(0x9fd4ff, 0, 7, 1.5)
deckLights.add(rim)
deckLights.add(bounce)
function lampAt(flash?: Flash) {
  flashLamp.intensity = flash?.power ?? 0
  if (flash?.power) {
    flashLamp.position.copy(flash.at)
    flashLamp.color.setHex(flash.color)
  }
}
// A dark workshop with a few strip lights, seen only in reflections.
function workshop() {
  const room = new T.Scene()
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: number, glow: number) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(glow), side: T.DoubleSide }))
    mesh.position.set(x, y, z)
    room.add(mesh)
  }
  box(20, 10, 20, 0, 3, 0, 0x2b3138, 1)
  box(20, 0.1, 20, 0, -1.9, 0, 0x191613, 1)
  for (const x of [-5, 0, 5]) box(0.8, 0.1, 9, x, 7.6, 0, 0xffe6c4, 9)
  box(0.1, 1.2, 8, -9.6, 3, 0, 0x7fb4e0, 4)
  box(8, 0.8, 0.1, 0, 2, 9.6, 0xff9a55, 3)
  const maker = new T.PMREMGenerator(renderer)
  const map = maker.fromScene(room, 0.03).texture
  maker.dispose()
  return map
}
let reflections: T.Texture | undefined
// Combat is lit like film stock. Space scenes keep their original exposure.
function grade(next: 'space' | 'battle' | 'board' | 'film' | 'set', outdoors = false, terrain = -1) {
  const war = next === 'battle' || next === 'space'
  const deck = next !== 'space' && !war && !lightMode
  renderer.toneMapping = deck ? T.ACESFilmicToneMapping : T.NoToneMapping
  renderer.toneMappingExposure = next === 'film' ? 1.75 : next === 'set' ? 1.15 : 1.4
  if (deck || (war && !lightMode)) reflections ??= workshop()
  scene.environment = deck || (war && !lightMode) ? reflections! : null
  scene.environmentIntensity = next === 'set' ? 0.46 : next === 'film' ? 0.62 : war ? 0.7 : 0.55
  const film = next === 'film'
  sky.intensity = deck ? (film ? 2.1 : 1) : 1.85
  sky.color.setHex(deck ? 0xd5dde2 : 0xe1efff)
  sky.groundColor.setHex(deck ? 0x3a332c : 0x475e85)
  keyLight.intensity = deck ? (film ? 3.5 : 4.6) : 4.3
  keyLight.color.setHex(film ? 0xffd9ab : next === 'board' ? 0xfff0dc : 0xffe7bf)
  coolLight.intensity = deck ? (film ? 1.7 : 1.9) : 2.4
  coolLight.color.setHex(film ? 0x7fb4d8 : 0x81b9ff)
  deckLights.children.forEach((l, i) => {
    if (i > 1 || !(l instanceof T.PointLight)) return
    l.color.setHex(film ? [0x7f97a0, 0xd07a3c][i] : [0x51caff, 0xff8331][i])
    l.intensity = film ? [12, 17][i] : 23
    // Hang them above the bulkheads for close-ups.
    l.position.y = film ? 3.5 : 2.3
    l.distance = film ? 12 : 9
  })
  backLight.intensity = deck ? (film ? 2.4 : 1.5) : war ? 6.5 : 2
  // In a battle the sun's behind them, low and to the right, where the picture says it is.
  backLight.color.setHex(war ? 0xffa866 : 0xa4dcff)
  backLight.position.set(...((war ? [3.2, 1.5, -2.6] : [0, 0, -3]) as [number, number, number]))
  scene.fog = film ? new T.Fog(outdoors ? haze(terrain) : 0x18242c, outdoors ? 9 : 7, outdoors ? 46 : 40) : null
  scene.background = film ? new T.Color(outdoors ? haze(terrain) : 0x18242c) : null
}

// The optional single-file build supplies a table of embedded GLBs.
declare const RANGERS_SHIPS: Record<string, string> | undefined
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
let lightMode = false,
  still = false
const cache = new Map<string, Promise<T.Group>>()
const objects = new Map<string, T.Group>()
let mode = '',
  dirty = true
// Kestrel 9's good side.
const yaw = 2.18, pitch = 0.345
const spriteCanvas = document.createElement('canvas')
spriteCanvas.width = spriteCanvas.height = 128
const ctx = spriteCanvas.getContext('2d')!
const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
for (const [r, c] of [
  [0, '#ffffff'],
  [0.19, '#ccffff'],
  [0.34, '#38aaffbb'],
  [0.62, '#147bff40'],
  [1, '#026aff00'],
] as const)
  grad.addColorStop(r, c)
ctx.fillStyle = grad
ctx.fillRect(0, 0, 128, 128)
// The same flame without the blue in it, to be coloured by whoever's burning it.
const emberCanvas = document.createElement('canvas')
emberCanvas.width = emberCanvas.height = 64
const emberCtx = emberCanvas.getContext('2d')!
const emberGrad = emberCtx.createRadialGradient(32, 32, 0, 32, 32, 32)
for (const [r, c] of [[0, '#ffffff'], [0.3, '#ffffffcc'], [0.6, '#ffffff40'], [1, '#ffffff00']] as const) emberGrad.addColorStop(r, c)
emberCtx.fillStyle = emberGrad
emberCtx.fillRect(0, 0, 64, 64)
const ember = new T.CanvasTexture(emberCanvas)
const plasma = new T.SpriteMaterial({
  map: new T.CanvasTexture(spriteCanvas),
  ...luminous,
})
// Where the fire comes out of each hull. Raiders were modelled the other way round, which is raiders all over.
type Burners = { at: [number, number][]; z: number; size: number; tint: number }
const pairs = (list: [number, number][]) => list.flatMap(([x, y]): [number, number][] => (x ? [[-x, y], [x, y]] : [[0, y]]))
const burners: Partial<Record<Ship, Burners>> = {
  vanguard: { at: pairs([[0.095, 0.014], [0.055, 0.014], [0, 0.014], [0.095, -0.052], [0.055, -0.052], [0, -0.052]]), z: -0.501, size: 0.054, tint: 0xffffff },
  escort: { at: pairs([[0.1, -0.012], [0.05, -0.02], [0, -0.012]]), z: -0.505, size: 0.062, tint: 0xffffff },
  alien: { at: pairs([[0, 0], [0.045, 0]]), z: -0.503, size: 0.08, tint: 0x5cffb0 },
  machine: { at: pairs([[0, 0.05], [0.06, 0.01], [0, -0.1]]), z: -0.503, size: 0.07, tint: 0xd070ff },
  raider: { at: pairs([[0.05, -0.08], [0.08, -0.02], [0, -0.03]]), z: 0.505, size: 0.075, tint: 0xff6a20 },
}
const hot = new T.SpriteMaterial({ map: ember, color: 0xff5a18, ...luminous })
const hotHaze = hot.clone()
hotHaze.opacity = 0.2
function engineGlow(root: T.Group, ship: Ship) {
  const set = burners[ship]
  if (!set) return
  const core = ship === 'vanguard' || ship === 'escort' ? plasma : new T.SpriteMaterial({ map: ember, color: set.tint, ...luminous })
  const haze = core.clone()
  haze.opacity = 0.14
  for (const [x, y] of set.at) {
    const glow = new T.Sprite(core)
    glow.position.set(x, y, set.z)
    glow.scale.setScalar(set.size)
    const halo = new T.Sprite(haze)
    halo.position.copy(glow.position)
    halo.scale.setScalar(set.size * 2.3)
    root.add(glow, halo)
  }
}
function model(ship: Ship) {
  const path = '/ships/' + (lightMode ? 'light/' : '') + ship + '.glb'
  if (!cache.has(path))
    cache.set(
      path,
      loader
        .loadAsync(typeof RANGERS_SHIPS === 'undefined' ? path : RANGERS_SHIPS[path])
        .then(({ scene: root }) => {
          engineGlow(root, ship)
          root.updateMatrixWorld(true)
          if (!lightMode) root.traverse((o) => {
            if (o instanceof T.Mesh) armour(o.material as T.MeshStandardMaterial, o.matrixWorld.clone())
          })
          return root
        }),
    )
  return cache.get(path)!
}
const rest = new WeakMap<T.Object3D, number>()
function vessel(id: string, ship: Ship, x: number, y: number, size: number, angle: number, paint = 0) {
  const pivot = new T.Group()
  pivot.position.set(x, y, 0)
  pivot.scale.setScalar(size)
  pivot.rotation.set(0.32, angle, 0)
  objects.set(id, pivot)
  rest.set(pivot, y)
  stage.add(pivot)
  model(ship)
    .then((root) => {
      const body = root.clone()
      if (mode === 'bridge' && id === 'hero') ink.prepare(body)
      if (id === 'wreck') body.traverse((o) => (o.visible = !(o instanceof T.Sprite)))
      if (paint)
        body.traverse((o) => {
          if (!(o instanceof T.Mesh)) return
          o.material = recoat(o.material as T.MeshStandardMaterial)
          o.material.color.multiply(new T.Color(paint))
        })
      if (mode === 'battle' && !lightMode && objects.get(id) === pivot) {
        const foe = id.startsWith('e')
        wound(pivot, body, foe ? 1 : -1)
        if (foe && ship !== 'alien' && ship !== 'machine')
          body.traverse((o) => {
            if (!(o instanceof T.Sprite)) return
            o.material = o.material.opacity < 1 ? hotHaze : hot
            o.scale.multiplyScalar(1.15)
          })
      }
      pivot.add(body)
      dirty = true
      if (id === 'hero') document.body.classList.add('ready')
    })
    .catch(() => {
      if (pivot.parent)
        document.querySelector('#feedback')!.textContent = 'Ship model unavailable. Reload to retry.'
    })
}
function clear(next: string) {
  renderer.shadowMap.enabled = keyLight.castShadow = (next === 'deck' || next === 'cinema') && !lightMode
  if (mode === 'survey' || mode === 'sector') canvas.removeAttribute('style')
  if (mode === 'cinema') {
    scene.remove(cinema!.group)
    renderer.setPixelRatio(Math.min(devicePixelRatio, lightMode ? 1 : 1.6))
    scene.add(...daylight)
    scene.background = null
    playingScene = ''
  }
  if (ease < 1) renderer.setPixelRatio(sharpness() * (next === 'deck' ? ease : 1))
  mode = next
  grade(next === 'deck' ? 'board' : next === 'cinema' ? 'set' : next === 'battle' ? 'battle' : 'space')
  objects.clear()
  stage.clear()
  if (next === 'deck' && !lightMode) stage.add(deckLights)
  fx.clear()
  guns.reset()
  dying.clear()
  hulks.clear()
  evading = 0
  perspective.position.x = perspective.position.y = pan = push = 0
  perspective.zoom = 1
  perspective.rotation.set(0, 0, 0)
  perspective.updateProjectionMatrix()
  dirty = true
  document.querySelectorAll('.beam').forEach((el) => el.remove())
  canvas.className = mode
}
export function configure(light: boolean, reduce: boolean) {
  still = reduce
  if (light !== lightMode) {
    lightMode = light
    ease = 1
    renderer.setPixelRatio(sharpness())
    if (mode === 'cinema') playingScene = ''
    else {
      mode = ''
      bridge()
    }
  }
  dirty = true
}
export function bridge() {
  if (mode === 'bridge') return
  clear('bridge')
  vessel('hero', 'vanguard', 0.055, 0.035, 1, yaw)
  resize()
}
let inspection: Ship | undefined
let inspectionAngle = 0
export function inspect(ship: Ship) {
  if (mode === 'inspect' && inspection === ship) return
  clear('inspect')
  inspection = ship
  inspectionAngle = ship === 'raider' ? -1.08 : 2.1
  vessel('display', ship, 0, 0, 1, inspectionAngle)
  resize()
}
// Whose decks are open, and where on the picture they sit. Left to right, as a
// fraction of the canvas: your side's cards, you, them, their side's cards.
let decks: { left: boolean; right: boolean; small: boolean[] } | undefined
let open = 0
// The ship on the picture, which lags behind the one you picked while a wreck clears.
export const showing = () => open
let waiting = false
const lean = 0.2
function berthOf(id: string) {
  const { left, right, small } = decks!
  const from = left ? 0.155 : 0.035, to = right ? 0.845 : 0.965
  const room = to - from - 0.075
  if (id === 'p') return { x: from + room * 0.28, width: room * 0.56 }
  const i = Number(id.slice(1))
  return { x: to - room * 0.22, width: room * 0.44 * (small[i] ? 0.72 : 1) }
}
export function encounter(b: Battle) {
  clear('battle')
  stage.add(fx.group, guns, blaze)
  decks = { left: b.allies.length + b.flight.length > 0, right: b.enemies.length > 1, small: b.enemies.map((e) => e.rooms.length < 4) }
  open = b.index
  vessel('p', 'vanguard', 0, 0, 1, Math.PI / 2)
  b.enemies.forEach((e, i) => vessel('e' + i, e.model, 0, 0, 1, e.model === 'raider' ? Math.PI / 2 : -Math.PI / 2))
  for (const obj of objects.values()) obj.rotation.x = Math.PI / 2 - lean
  b.enemies.forEach((e, i) => (objects.get('e' + i)!.visible = i === open && !!e.hp))
  resize()
}
// Put both ships where their rooms are going to be drawn.
function moor() {
  if (!decks) return
  const tall = 2 * perspective.position.z * Math.tan(T.MathUtils.degToRad(perspective.fov / 2)), wide = tall * perspective.aspect
  for (const [id, obj] of objects) {
    if (dying.has(id)) continue
    const at = berthOf(id)
    obj.position.set((at.x - 0.5) * wide, id === 'p' ? -0.02 * tall : -0.02 * tall, 0)
    obj.scale.setScalar(Math.min(at.width * wide, tall * 0.95))
    rest.set(obj, obj.position.y)
  }
}
// The rectangle a ship covers on the page, for laying its rooms over it.
export function outline(id: string) {
  const obj = mode === 'battle' ? objects.get(id) : undefined
  if (!obj) return
  const w = canvas.clientWidth, h = canvas.clientHeight
  const p = obj.position.clone().project(perspective)
  const tall = 2 * perspective.position.z * Math.tan(T.MathUtils.degToRad(perspective.fov / 2))
  const length = (obj.scale.x / tall) * h * perspective.zoom
  return { x: canvas.offsetLeft + ((p.x + 1) / 2) * w, y: canvas.offsetTop + ((1 - p.y) / 2) * h, length }
}
export function syncShips(b: Battle) {
  let wreck = false
  const sync = (id: string, hp: number, captured = false) => {
    const obj = objects.get(id)!
    if (obj.visible !== !!hp && !dying.has(id)) {
      const effect = lossEffect(id, captured)
      if (!hp && effect && animated()) {
        const size = effect === 'hit' ? 0.52 : 1
        if (effect === 'wreck') {
          wreck = true
          guns.lose(obj.position, obj.scale.x, performance.now() + 180)
          dying.set(id, performance.now())
        } else fx.burst(obj.position, obj.scale.x * size, effect)
      }
      if (hp || !dying.has(id)) obj.visible = !!hp
      dirty = true
    }
  }
  sync('p', b.hp)
  // One of theirs at a time. The next one waits until the last has finished coming apart.
  const going = b.enemies.some((e, i) => !e.hp && dying.has('e' + i) && performance.now() - dying.get('e' + i)! < 2200)
  b.enemies.forEach((e, i) => {
    const obj = objects.get('e' + i)!
    if (i === open) sync('e' + i, e.hp, e.captured)
    else if (!dying.has('e' + i) && obj.visible) {
      obj.visible = false
      dirty = true
    }
  })
  waiting = open !== b.index && !!b.enemies[b.index].hp
  if (waiting && !going) {
    const was = objects.get('e' + open)!
    if (!dying.has('e' + open)) was.visible = false
    open = b.index
    objects.get('e' + open)!.visible = true
    dirty = true
  }
  const smoulder = (id: string, hp: number, max: number, seed: number) => {
    const obj = objects.get(id)!
    const heat = hp > 0 ? (0.62 - hp / max) / 0.62 : 0
    if (!dying.has(id)) hurt(obj, heat)
    const w = woundOf(obj)
    if (w) w.far.value = Math.min(0.62, Math.max(0, -obj.position.z * 1.15))
    return heat > 0 && animated() ? [{ at: obj.position, size: obj.scale.x, heat, seed, ship: woundOf(obj)?.found ? obj : undefined, seats: woundOf(obj)?.seats.value }] : []
  }
  guns.fires = [
    ...smoulder('p', b.hp, b.full, 5),
    ...b.enemies.flatMap((e, i) => (i === open ? smoulder('e' + i, e.captured ? 0 : e.hp, e.max, 31 + i * 17) : [])),
  ]
  for (const id of b.breaks.splice(0)) {
    const obj = objects.get(id)
    if (!obj || !animated()) continue
    const now = performance.now() + 380
    guns.lose(obj.position.clone().add(new T.Vector3(0.16 * obj.scale.x, 0, 0)), obj.scale.x * 0.5, now)
    guns.lose(obj.position.clone().add(new T.Vector3(-0.14 * obj.scale.x, 0.02, 0)), obj.scale.x * 0.34, now + 420)
  }
  evading = b.burn > 0 ? 1 - b.burn / 1.8 : 0
  for (const s of b.shots.splice(0)) if (animated()) volley(b, s)
  return wreck
}
// Project shot endpoints to the screen. A beam can fade without redrawing the fleet.
function streak(a: T.Vector3, b: T.Vector3, color: number) {
  const camera = mode === 'deck' ? widened() : mode === 'survey' ? orrery.camera : mode === 'sector' ? atlas!.camera : perspective
  camera.updateMatrixWorld()
  const bounds = canvas.getBoundingClientRect()
  const screen = (v: T.Vector3) => {
    const p = v.project(camera)
    return new T.Vector2(
      bounds.x + ((p.x + 1) * bounds.width) / 2,
      bounds.y + ((1 - p.y) * bounds.height) / 2,
    )
  }
  const start = screen(a),
    delta = screen(b).sub(start)
  const line = document.createElement('div')
  line.className = 'beam'
  Object.assign(line.style, {
    color: '#' + color.toString(16).padStart(6, '0'),
    left: start.x + 'px',
    top: start.y + 'px',
    width: delta.length() + 'px',
    transform: 'rotate(' + delta.angle() + 'rad)',
  })
  canvas.after(line)
  setTimeout(() => line.remove(), 500)
}
// Where a shot leaves from or lands. Ships that are only cards shoot from the edge.
function muzzle(b: Battle, id: string, at?: number) {
  const obj = objects.get(id), n = Number(id.slice(1))
  if (!obj?.visible) {
    const tall = 2 * perspective.position.z * Math.tan(T.MathUtils.degToRad(perspective.fov / 2))
    return new T.Vector3((id[0] === 'e' ? 0.5 : -0.5) * tall * perspective.aspect * 0.98, (0.26 - n * 0.16) * tall, 0.14)
  }
  const along = id === 'p' ? ownRooms[at ?? 0] : at === undefined || at < 0 ? 0.3 + 0.4 * Math.random() : roomAt(b.enemies[n], at)
  const p = obj.position.clone()
  p.x += (along - 0.5) * obj.scale.x
  p.z += 0.14 * obj.scale.x
  return p
}
function volley(b: Battle, s: Shot) {
  const from = s.from === 'p' ? muzzle(b, 'p', 0) : s.from[0] === 'e' ? muzzle(b, s.from, 0) : muzzle(b, s.from)
  const to = muzzle(b, s.to, s.room)
  const target = objects.get(s.to), size = target?.visible ? target.scale.x : 0.3
  if (s.kind === 'miss') to.y += 0.34 * size
  if (s.shielded && target?.visible) to.x = target.position.x + Math.sign(from.x - target.position.x) * target.scale.x * 0.5
  guns.shoot({
    from, to, size: size * 0.8,
    color: s.kind === 'torpedo' ? 0xffba44 : s.from.startsWith('e') ? 0xff4a2c : 0x79dfff,
    kind: s.kind === 'torpedo' ? 'torpedo' : s.heavy ? 'heavy' : 'gun',
    end: s.kind === 'miss' ? 'miss' : s.shielded ? 'shield' : 'hull',
  })
}

const orrery = new Orrery()
let chartSeed = -1
export function survey(sys: ReturnType<typeof system>) {
  if (mode !== 'survey' || chartSeed !== sys.seed) {
    clear('survey')
    chartSeed = sys.seed
    vessel('wreck', sys.wreck, 0, 0, 1, sys.wreck === 'raider' ? -1 : 2.05)
    orrery.mount(stage, sys, objects.get('wreck')!)
  }
  resize()
}
// The sector chart. Ships are where the war and the timetable say they are.
let atlas: Atlas | undefined
let chartKey = ''
export function sector(control: number[], port: number, fleets: { model: Ship; port: number }[]) {
  atlas ??= new Atlas()
  const key = [control, port, fleets.map((f) => f.model + f.port)].join('|')
  if (mode !== 'sector' || chartKey !== key) {
    clear('sector')
    chartKey = key
    vessel('hero', 'vanguard', 0, 0, 1, 2.05)
    const crowd = [1, 1, 1, 1, 1, 1]
    fleets.forEach((f, i) => vessel('fleet' + i, f.model, 0, 0, 1, f.model === 'raider' ? -1 : 2.05))
    atlas.mount(stage, control, [
      { ship: objects.get('hero')!, port, slot: 0 },
      ...fleets.map((f, i) => ({ ship: objects.get('fleet' + i)!, port: f.port, slot: crowd[f.port]++ })),
    ])
  }
  resize()
}
export function sail(voyage?: { path: number[]; u: number }) {
  if (atlas) atlas.voyage = voyage
  dirty = true
}
const interior = new Interior()
const gunfire = new Gunfire()
let film: FilmStock | undefined
let press: DeckInk | undefined
const printer = () => (press ??= new DeckInk(renderer, lightMode ? 0 : 4))
const tint = new T.Color()
// A squad fight has to move smoothly before anything else. If this machine can't keep up, the shadows
// get a little softer, and then the picture does, until it can.
let ease = 1, frames = 0, late = 0, spent = 0, atFirst = 0, lastDeck = 0
const sharpness = () => Math.min(devicePixelRatio, lightMode ? 1 : 1.6)
function soften(by: number, shadows: number) {
  ease = by
  if (keyLight.shadow.mapSize.x !== shadows) {
    keyLight.shadow.mapSize.set(shadows, shadows)
    keyLight.shadow.map?.dispose()
    keyLight.shadow.map = null
  }
  renderer.setPixelRatio(sharpness() * ease)
  resize()
}
export function keepUp(now: number) {
  const gap = now - lastDeck
  lastDeck = now
  // A pause isn't a slow frame, and nor is the odd one that turns up late.
  if (gap > 250 || atFirst < 0) return
  late += Number(gap > 21)
  spent += gap
  if (++frames < 45) return
  if (late > 15) {
    atFirst ||= spent
    if (keyLight.shadow.mapSize.x > 1024) soften(1, 1024)
    else if (ease > 0.74) soften(Math.max(0.74, ease * 0.86), 1024)
    else if (spent > atFirst * 0.9) {
      // None of it helped, so it's not the picture that's slow. Have it sharp.
      soften(1, 2048)
      atFirst = -1
    }
  }
  frames = late = spent = 0
}
// Run one shot through behind the scenes, so the machine isn't still getting its paint ready when the first real one lands.
export function rehearse(t: Tactical) {
  const target = t.units.findIndex((u) => u.hostile)
  if (target < 0) return
  const { selected: actor } = t
  const action = new ActionCamera(t, [{ kind: 'fire', from: t.units[actor].pos, to: t.units[target].pos, actor, target, hit: true, down: false } as Tactical['cues'][number]])
  beginAction(t, action.sightlines(t))
  for (const u of [0, 0.3, 0.48]) drawAction(t, action, action.track.duration * u)
  endAction()
}
// The slant of the gutter between two pictures, across for each unit up.
const slant = 0.2
export function beginAction(t: Tactical, sightlines?: Set<number>) {
  document.querySelectorAll('.beam').forEach((el) => el.remove())
  canvas.classList.add('filming')
  stage.add(gunfire, weather)
  weather.set(t.terrain >= 0 || t.field?.site === 'outpost', t.terrain)
  interior.film(t, lightMode, sightlines)
  grade('film', t.terrain >= 0 || t.field?.site === 'outpost', t.terrain)
  resize()
}
export function drawAction(t: Tactical, action: ActionCamera, time: number) {
  const sample = action.sample(t, time, canvas.clientWidth / canvas.clientHeight)
  if (!sample) return
  const muzzle = interior.closeup(t, action.track, time, sample.cue.actor)
  gunfire.visible = sample.cue.kind === 'fire'
  if (sample.cue.kind === 'fire') gunfire.paint(sample.cue, sample.u, sample.enemy, muzzle, t.units[sample.cue.actor].id, t.field, flesh(t.units[sample.cue.target].body))
  lampAt(sample.cue.kind === 'fire' ? gunfire.flash : interior.flash)
  weather.paint(action.camera.position, time / 1000)
  focus.a.value.copy(sample.subject)
  focus.b.value.copy(sample.other)
  focus.dim.value = 0.3
  focus.heat.value = Math.min(1, flashLamp.intensity / 4)
  const scenery = [...interior.scenery, gunfire, weather]
  // Light whoever the lens is on from the far side and above, then print them.
  const shoot = (lens: T.PerspectiveCamera, subject: T.Vector3, panel?: Panel) => {
    rim.position.copy(subject).addScaledVector(lens.getWorldDirection(new T.Vector3()).setY(0).normalize(), 1.45).setY(Math.max(subject.y, 0.5) + 1.7)
    rim.intensity = 22
    bounce.position.copy(lens.position).y += 0.9
    bounce.intensity = 5.5
    // Somebody's gone down out of the light. The lamp follows them to the floor.
    if (sample.cue.kind === 'fire' && sample.cue.down && sample.u > 0.5 && panel?.side !== -1) {
      const settle = Math.min(1, (sample.u - 0.5) / 0.22)
      bounce.position.lerp(subject.clone().setY(subject.y + 1.15), 0.5 * settle)
      bounce.intensity = 5.5 + 5 * settle
    }
    const share = panel?.side === 1 ? 0.5 : 1 - 0.5 * sample.split
    const cut = !panel ? lens : inset(deckLens, lens, panel.side === 1 ? 2 * panel.x - 0.5 : share - 1, 0, share, 1)
    printer().render(scene, cut, lens, scenery, white, true, panel)
  }
  if (!sample.split) shoot(action.camera, sample.subject)
  else {
    // The second picture comes in from the right and pushes the first one over.
    const x = 1.1 - 0.6 * sample.split
    shoot(action.camera, sample.subject, { x, lean: slant, side: -1 })
    shoot(action.reverse, sample.other, { x, lean: slant, side: 1 })
  }
  return sample
}
export function endAction() {
  canvas.classList.remove('filming')
  stage.remove(gunfire, weather)
  bounce.intensity = rim.intensity = focus.dim.value = 0
  lampAt()
  grade('board')
  resize()
}
// The title and the opening bring their own set, camera and lights.
let cinema: Cinema | undefined
const daylight = scene.children.filter((c) => c instanceof T.Light)
const space = new T.Color(0x02060d)
let playingScene = '',
  sceneTime = 0,
  sceneProgress = 0
export function stageScene(name: Scene, roster: Roster) {
  if (mode === 'cinema' && playingScene === name) return
  if (mode !== 'cinema') {
    clear('cinema')
    cinema ??= new Cinema(model, () => (dirty = true))
    // Have the whole cast ready before anybody's cue, or the first one on stage stops the show.
    if (!lightMode) for (const ship of ['vanguard', 'escort', 'alien', 'machine', 'raider'] as Ship[])
      model(ship).then((root) => root.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        const { map, normalMap, roughnessMap } = o.material as T.MeshStandardMaterial
        for (const x of [map, normalMap, roughnessMap]) if (x) renderer.initTexture(x)
      })).catch(() => {})
    scene.remove(...daylight)
    scene.add(cinema.group)
    scene.background = space
  }
  playingScene = name
  cinema!.mount(name, roster, lightMode)
  dirty = true
  resize()
}
// Models arrive after the first frame of a scene. Rebuild it around them.
let refresh = () => {}
export const onSoldiers = (fn: () => void) => (refresh = fn)
onModels(() => {
  playingScene = ''
  dirty = true
  refresh()
})
// Same scene, different ship.
export function contact(ship: Ship) {
  if (stranger.ship !== ship) playingScene = ''
  stranger.ship = ship
  stageScene('contact', { slots: [] } as unknown as Roster)
}
let sceneAside = 0
export function direct(seconds: number, progress: number, aside = 0) {
  sceneAside = aside
  sceneTime = animated() ? seconds : 4
  sceneProgress = animated() ? progress : 0.55
}
export const animated = () => !still && motion.matches
const aboardShip: [number, number, number] = [1.05, 0.92, 0.8]
const soils: [number, number, number][] = [[1.12, 0.86, 0.66], [0.82, 1, 1.16], [0.84, 1.02, 0.62]]
export const soldiersReady = (t: Tactical) => muster(t.units, lightMode, t.extraction)
export function deck(t: Tactical, style: DeckStyle, aboard = false) {
  if (mode !== 'deck') clear('deck')
  const wild = t.terrain >= 0 || t.field?.site === 'outpost'
  for (const l of deckLights.children) if (l.name) (l as T.PointLight).intensity = wild ? 0 : 23
  stain.value.set(...(wild ? soils[t.terrain] ?? soils[0] : aboardShip))
  tint.setRGB(...inkOf(t))
  interior.mount(stage, t, style, lightMode, animated(), deckCamera.camera.position.z > 0.1, aboard)
  resize()
}
export const deckWait = (t: Tactical) => animated() ? interior.waiting(t.cues) : 0
export const walkers = () => interior.walkers
export function deckTime() {
  return animated() ? interior.remaining : 0
}
// The canvas runs behind the whole console, but tiles are clicked on a 3:2
// window in it. Widen the lens so that both still agree on every corner.
const deckLens = new T.Camera()
function widened() {
  const camera = deckCamera.camera
  const board = document.querySelector('.board')?.getBoundingClientRect()
  const full = canvas.getBoundingClientRect()
  if (!board?.width || !full.width) return camera
  const sx = board.width / full.width, sy = board.height / full.height
  const cx = (2 * (board.x - full.x) + board.width) / full.width - 1
  const cy = 1 - (2 * (board.y - full.y) + board.height) / full.height
  return inset(deckLens, camera, cx, cy, sx, sy)
}
export function resize() {
  if (mode === 'survey' || mode === 'sector') {
    const box = document.querySelector('.systemScene')!.getBoundingClientRect()
    Object.assign(canvas.style, {
      left: box.left + 'px',
      top: box.top + 'px',
      width: box.width + 'px',
      height: box.height + 'px',
    })
  } else if (canvas.style.width) canvas.removeAttribute('style')
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  if (
    canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
    canvas.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h, false)
  const aspect = w / h
  if (mode === 'survey') orrery.resize(renderer, w, h)
  if (mode === 'sector') atlas!.resize(renderer, w, h)
  perspective.aspect = aspect
  perspective.position.z =
    mode === 'inspect'
      ? Math.max(1.37, 2.32 / aspect)
      : mode === 'battle'
        ? 2.4
        : Math.max(1.38, 2.57 / aspect)
  perspective.updateProjectionMatrix()
  if (mode === 'battle') moor()
  dirty = true
}
addEventListener('resize', resize)
let drag: number[] | undefined
canvas.onpointerdown = (e) => {
  // The ship on the bridge is a picture, not a toy. The fleet yard's you can turn.
  if (mode !== 'inspect') return
  canvas.setPointerCapture(e.pointerId)
  drag = [e.clientX, e.clientY]
}
canvas.onpointermove = (e) => {
  if (!drag) return
  inspectionAngle += (e.clientX - drag[0]) * 0.009
  drag = [e.clientX, e.clientY]
  dirty = true
}
canvas.onlostpointercapture = () => (drag = undefined)
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
let lastPaint = 0
let strain = 0
let lastCall = 0
let turns = 0
// How long the screen takes between refreshes, near enough.
let beat = 16
export function draw(now: number, animate: boolean) {
  // Count refreshes for the filmed scenes. Counting milliseconds drops the odd
  // frame whenever one turns up early, and a slow pan shows every one of them.
  beat += (Math.min(40, now - lastCall) - beat) * 0.05
  lastCall = now
  // Stop continuous motion on slow renderers. Controls and fire effects always redraw.
  if (
    (animate || mode === 'survey' || mode === 'sector' || mode === 'cinema') &&
    !still &&
    motion.matches &&
    (mode === 'cinema' ? !(turns++ % (beat < 5.5 ? 3 : beat < 9.4 ? 2 : 1)) : now - lastPaint > (lightMode ? 50 : 33)) &&
    (now - lastPaint < 180 || mode === 'cinema') &&
    mode !== 'deck' && mode !== 'bridge'
  ) {
    dirty = true
  }
  if (mode === 'cinema') {
    // A sharp picture that stutters is worse than a soft one that doesn't.
    const gap = now - lastPaint
    if (dirty && lastPaint && gap < 400) strain += (gap - strain) * 0.06
    if (strain > 24 && renderer.getPixelRatio() > 1) {
      strain = 0
      renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * 0.8))
      resize()
    }
  }
  if (mode === 'deck') {
    dirty =
      interior.paint(now, animated(), false, (muzzle, to, hit, id) => {
        const field = deckCamera.field
        const target = new T.Vector3(tileX(to, field), heightAt(field, to) + (hit ? 0.47 : 0.95), tileZ(to, field))
        streak(muzzle, target, weapons[id]?.color ?? 0xff7955)
      }) || dirty
    lampAt(interior.flash)
  }
  if (mode === 'battle') {
    const shells = fx.draw(now, lightMode)
    const hero = objects.get('p')
    if (hero) {
      const k = Math.sin(Math.PI * evading)
      if (evading || hero.rotation.z) dirty = true
      hero.rotation.z = animated() ? -0.12 * k : 0
      hero.position.y = rest.get(hero)! - 0.16 * k
      guns.flare = k > 0.02 && animated() ? { at: hero.position.clone().add(new T.Vector3(-0.43 * hero.scale.x, -0.05, 0.1)), size: hero.scale.x, k } : undefined
    }
    if (dying.size) guns.fires = guns.fires.filter((f) => f.seed !== 7 && f.seed !== 20)
    const next = [...objects].some(([id, o]) => id[0] === 'e' && o.visible && !dying.has(id)) || waiting
    for (const [id, born] of dying) {
      const obj = objects.get(id), age = (now - born) / 1000
      if (!obj) continue
      obj.rotation.z += 0.004 * Math.min(1, age)
      obj.position.y -= 0.0006 * Math.min(1, age)
      obj.position.y -= 0.0004 * Math.min(3, age)
      if (age < 0.42) continue
      if (!hulks.has(id)) {
        obj.visible = false
        hulks.set(id, split(obj))
      }
      const hulk = hulks.get(id)!, t = age - 0.42
      const apart = 0.16 * (1 - Math.exp(-t * 1.3)) + 0.035 * t
      hulk.halves.forEach((half, n) => {
        const { side } = half.userData
        half.scale.copy(obj.scale)
        half.rotation.set(obj.rotation.x + side * 0.1 * t, obj.rotation.y + side * 0.05 * t, obj.rotation.z - side * 0.13 * t)
        half.position.copy(obj.position)
        half.translateZ(side * apart * obj.scale.x)
        // If there's another one behind her, she drops out of the way.
        if (age > 1.5 && next) half.position.y -= 0.9 * (age - 1.5) ** 2
        half.updateMatrixWorld(true)
        // Keep the piece on its own side of either break, so the tear is stepped.
        hulk.planes[n].forEach((p, k) => {
          p.copy(breaks[k])
          if (side < 0) p.negate()
          p.applyMatrix4(half.matrixWorld)
        })
      })
      const burnt = Math.min(1, t / 2.2)
      for (const { mat, color } of hulk.skins) {
        mat.color.copy(color).multiplyScalar(1 - 0.8 * burnt)
        mat.emissive?.setRGB(0.5, 0.1, 0.02).multiplyScalar(0.55 * Math.exp(-t * 1.6))
      }
      // The magazines go a moment after the reactor does.
      if (hulk.bursts < 2 && t > 0.5 + hulk.bursts * 0.75) {
        const half = hulk.halves[hulk.bursts++]
        guns.lose(half.position, obj.scale.x * 0.55, now)
      }
      hulk.halves.forEach((half, n) => guns.fires.push({ at: half.position, size: obj.scale.x * 0.7, heat: 0.9 * Math.max(0, 1 - t / 7), seed: 7 + n * 13 }))
      if (t > 9) for (const half of hulk.halves) half.visible = false
    }
    flicker.value = now * 0.001
    const worst = guns.fires.reduce<(typeof guns.fires)[number] | undefined>((a, f) => (!a || f.heat * f.size > a.heat * a.size ? f : a), undefined)
    blaze.intensity = worst ? worst.heat * (0.55 + 0.25 * Math.sin(now * 0.013) + 0.15 * Math.sin(now * 0.037)) : 0
    if (worst) blaze.position.copy(worst.at).add(new T.Vector3(0, 0.08, 0.26 * worst.size))
    if (guns.draw(now, lightMode) || shells) dirty = true
    const kick = animated() ? guns.jolt(now) : 0
    const shake = kick * 0.007
    // The lens hangs off another ship: it drifts, and it flinches towards a hit.
    const sway = animated() && animate ? 1 : 0
    pan += ((sway ? Math.sin(now * 0.00017) * 0.012 : 0) - pan) * 0.04
    push += (kick * 0.012 - push) * 0.12
    perspective.position.x = pan + Math.sin(now * 0.071) * shake
    perspective.position.y = pan * 0.35 + Math.sin(now * 0.093 + 1) * shake
    perspective.zoom = 1 + push
    perspective.lookAt(0, 0, 0)
    perspective.updateProjectionMatrix()
  }
  if (!dirty) return
  const time = !still && motion.matches ? now / 1000 : 0
  if (mode === 'bridge')
    objects
      .get('hero')!
      .rotation.set(pitch, yaw, 0)
  if (mode === 'inspect')
    objects.get('display')!.rotation.set(0.39, inspectionAngle + 0.015 * Math.sin(time), 0)
  if (mode === 'battle' && animate && animated()) {
    let i = 0
    for (const obj of objects.values()) {
      obj.rotation.x = Math.PI / 2 - lean + 0.02 * Math.sin(time * 0.6 + i++)
    }
  }
  if (mode === 'survey') orrery.spin(time)
  if (mode === 'sector') atlas!.spin(time)
  if (mode === 'cinema') cinema!.paint(sceneTime, sceneProgress, canvas.clientWidth / canvas.clientHeight, sceneAside)
  lastPaint = now
  if (mode === 'bridge') {
    ink.render(renderer, scene, perspective)
    dirty = false
    return
  }
  if (mode === 'cinema' && !lightMode) {
    ;(film ??= new FilmStock(renderer, scene)).render(cinema!.camera, sceneTime, 0, 0.88)
    dirty = false
    return
  }
  if (mode === 'deck') {
    keepUp(now)
    printer().render(scene, widened(), deckCamera.camera, interior.scenery, tint)
    dirty = false
    return
  }
  renderer.render(
    scene,
    mode === 'survey' ? orrery.camera : mode === 'sector' ? atlas!.camera : mode === 'cinema' ? cinema!.camera : perspective,
  )
  dirty = false
}
