import { heightAt } from './battlefield.ts'
import { Closeup, inset, type Panel } from './closeup.ts'
import { weapons } from './soldierMotion.ts'
import { Gunfire, ActionCamera } from './actionCamera.ts'
import { TacticalCamera } from './tacticalCamera.ts'
import { luminous } from './effects.ts'
import { haze, Weather } from './weather.ts'
import { flesh, type Flash } from './particles.ts'
import * as T from 'three'
import { BridgeInk } from './bridgeInk.ts'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { type Ship } from './campaign.ts'
import type { Tactical } from './tactics.ts'
import { muster, onModels } from './soldier.ts'
import { focus, stain } from './surfaces.ts'
import { Interior, type DeckStyle } from './interior.ts'
import { tileX, tileZ } from './playback.ts'
import { armour } from './hull.ts'
import { verdict } from './impact.ts'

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

const weather = new Weather()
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
function grade(next: 'space' | 'board' | 'film', outdoors = false, terrain = -1) {
  const deck = next !== 'space' && !lightMode
  renderer.toneMapping = deck ? T.ACESFilmicToneMapping : T.NoToneMapping
  renderer.toneMappingExposure = next === 'film' ? 1.75 : 1.4
  if (!lightMode) reflections ??= workshop()
  scene.environment = lightMode ? null : reflections!
  scene.environmentIntensity = next === 'film' ? 0.62 : next === 'space' ? 0.7 : 0.55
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
  backLight.intensity = deck ? (film ? 2.4 : 1.5) : next === 'space' ? 6.5 : 2
  // In space the sun's behind the ship, low and to the right.
  backLight.color.setHex(next === 'space' ? 0xffa866 : 0xa4dcff)
  backLight.position.set(...((next === 'space' ? [3.2, 1.5, -2.6] : [0, 0, -3]) as [number, number, number]))
  scene.fog = film ? new T.Fog(outdoors ? haze(terrain) : 0x18242c, outdoors ? 9 : 7, outdoors ? 46 : 40) : null
  scene.background = film ? new T.Color(outdoors ? haze(terrain) : 0x18242c) : null
}

// The optional single-file build supplies a table of embedded GLBs.
declare const RANGERS_SHIPS: Record<string, string> | undefined
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
let lightMode = false,
  still = false
const cache = new Map<string, Promise<T.Group>>()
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
function vessel(ship: Ship, x: number, y: number, angle: number) {
  const pivot = new T.Group()
  pivot.position.set(x, y, 0)
  pivot.rotation.set(pitch, angle, 0)
  stage.add(pivot)
  model(ship)
    .then((root) => {
      const body = root.clone()
      ink.prepare(body)
      pivot.add(body)
      dirty = true
      document.body.classList.add('ready')
    })
    .catch(() => {
      if (pivot.parent)
        document.querySelector('#feedback')!.textContent = 'Ship model unavailable. Reload to retry.'
    })
}
function clear(next: string) {
  renderer.shadowMap.enabled = keyLight.castShadow = next === 'deck' && !lightMode
  if (ease < 1) renderer.setPixelRatio(sharpness() * (next === 'deck' ? ease : 1))
  mode = next
  grade(next === 'deck' ? 'board' : 'space')
  stage.clear()
  if (next === 'deck' && !lightMode) stage.add(deckLights)
  dirty = true
  document.querySelectorAll('.beam, .struck').forEach((el) => el.remove())
  canvas.className = mode
}
export function configure(light: boolean, reduce: boolean) {
  still = reduce
  if (light !== lightMode) {
    lightMode = light
    ease = 1
    renderer.setPixelRatio(sharpness())
    mode = ''
    bridge()
  }
  dirty = true
}
export function bridge() {
  if (mode === 'bridge') return
  clear('bridge')
  vessel('vanguard', 0.055, 0.035, yaw)
  resize()
}
// Project shot endpoints to the screen. A beam can fade without redrawing the fleet.
function streak(a: T.Vector3, b: T.Vector3, color: number) {
  const camera = mode === 'deck' ? widened() : perspective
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

// The same words the action camera uses, over whoever it happened to.
function landed(cue: Extract<Tactical['cues'][number], { kind: 'fire' }>) {
  const field = deckCamera.field, bounds = canvas.getBoundingClientRect()
  const p = new T.Vector3(tileX(cue.to, field), heightAt(field, cue.to) + 0.9, tileZ(cue.to, field)).project(widened())
  const tag = document.createElement('div')
  tag.className = 'struck ' + (cue.down ? 'down' : cue.attack === 'suppress' ? 'pinned' : cue.struck ?? (cue.hit ? 'body' : 'wide'))
  tag.textContent = verdict(cue)
  tag.style.left = bounds.x + ((p.x + 1) * bounds.width) / 2 + 'px'
  tag.style.top = bounds.y + ((1 - p.y) * bounds.height) / 2 + 'px'
  document.body.append(tag)
  setTimeout(() => tag.remove(), 900)
}

const interior = new Interior()
const gunfire = new Gunfire()
let press: Closeup | undefined
const printer = () => (press ??= new Closeup(renderer, lightMode ? 0 : 4))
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
  document.querySelectorAll('.beam, .struck').forEach((el) => el.remove())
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
  focus.dim.value = 0.85
  focus.heat.value = Math.min(1, flashLamp.intensity / 4)
  // Light whoever the lens is on from the far side and above.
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
    printer().render(scene, cut, panel)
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
// Models arrive after the first frame of a scene. Rebuild it around them.
let refresh = () => {}
export const onSoldiers = (fn: () => void) => (refresh = fn)
onModels(() => {
  dirty = true
  refresh()
})
export const animated = () => !still && motion.matches
const aboardShip: [number, number, number] = [1.05, 0.92, 0.8]
const soils: [number, number, number][] = [[1.12, 0.86, 0.66], [0.82, 1, 1.16], [0.84, 1.02, 0.62]]
export const soldiersReady = (t: Tactical) => muster(t.units, lightMode, t.extraction)
export function deck(t: Tactical, style: DeckStyle, aboard = false) {
  if (mode !== 'deck') clear('deck')
  const wild = t.terrain >= 0 || t.field?.site === 'outpost'
  for (const l of deckLights.children) if (l.name) (l as T.PointLight).intensity = wild ? 0 : 23
  stain.value.set(...(wild ? soils[t.terrain] ?? soils[0] : aboardShip))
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
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  if (
    canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
    canvas.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h, false)
  const aspect = w / h
  perspective.aspect = aspect
  perspective.position.z = Math.max(1.38, 2.57 / aspect)
  perspective.updateProjectionMatrix()
  dirty = true
}
addEventListener('resize', resize)
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
export function draw(now: number) {
  if (mode === 'deck') {
    dirty =
      interior.paint(now, animated(), false, (muzzle, { to, hit, struck }, id) => {
        const field = deckCamera.field
        const target = new T.Vector3(tileX(to, field), heightAt(field, to) + (hit || struck === 'cover' ? 0.47 : 0.95), tileZ(to, field))
        // Stops at the cover, lands on them, or carries on past.
        const way = target.clone().sub(muzzle).setY(0).normalize()
        if (!hit) target.addScaledVector(way, struck === 'cover' ? -0.55 : 1.1)
        streak(muzzle, target, weapons[id]?.color ?? 0xff7955)
      }, landed) || dirty
    lampAt(interior.flash)
  }
  if (!dirty) return
  if (mode === 'deck') keepUp(now)
  dirty = false
  if (mode === 'bridge') ink.render(renderer, scene, perspective)
  else renderer.render(scene, mode === 'deck' ? widened() : perspective)
}
