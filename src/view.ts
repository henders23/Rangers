import { atDock, outage, sheds } from './dockside.ts'
import { atRidge } from './ridge.ts'
import { atMoon } from './moon.ts'
import { harvester } from './harvester.ts'
import { atAsh } from './air.ts'
import { ruin } from './ruin.ts'
import { atVow } from './order.ts'
import { palisade } from './palisade.ts'
import { tender } from './prison.ts'
import { atBrig } from './brig.ts'
import { atHeart } from './silence.ts'
import { atWreck, space } from './flagship.ts'
import { atMarket, halfway, ownSet } from './halfway.ts'
import { atProw } from './frigate.ts'
import { atHold, hold } from './hold.ts'
import { atSlip, slipway } from './slipway.ts'
import { atCity, ringcity } from './tower.ts'
import { atHall } from './drum.ts'
import { warhall } from './warhall.ts'
import { berth, bulk } from './hulk.ts'
import { fieldHeight, fieldWidth, fitField, heightAt } from './battlefield.ts'
import { Bloom, Finish } from './finish.ts'
import { kitReady, onKit } from './kit.ts'
import { onPeople } from './people.ts'
import { Closeup, inset, type Panel } from './closeup.ts'
import { gunId } from './opposition.ts'
import { Gunfire, ActionCamera } from './actionCamera.ts'
import { TacticalCamera } from './tacticalCamera.ts'
import { luminous } from './effects.ts'
import { countryOf, type Country } from './country.ts'
import { Weather } from './weather.ts'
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
import { tileX, tileZ, tour } from './playback.ts'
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
// What's doing the drawing, for the test report.
export function graphics() {
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info')
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
}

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
  // On film the lens is close enough for it to bleach somebody's face.
  flashLamp.intensity = (flash?.power ?? 0) * (focus.dim.value ? 0.4 : 1)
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
// Where the light comes from when nobody's said otherwise.
const high = new T.Vector3(6, 10, -4)
function grade(next: 'space' | 'board' | 'film', land?: Country) {
  const deck = next !== 'space' && !lightMode
  renderer.toneMapping = deck ? T.ACESFilmicToneMapping : T.NoToneMapping
  renderer.toneMappingExposure = next === 'film' ? 1.75 : 1.4
  if (!lightMode) reflections ??= workshop()
  scene.environment = lightMode ? null : reflections!
  scene.environmentIntensity = next === 'film' ? 0.62 : next === 'space' ? 0.7 : 0.42
  const film = next === 'film'
  sky.intensity = deck ? (film ? 1.5 : 0.62) : 1.85
  sky.color.setHex(deck ? 0xd5dde2 : 0xe1efff)
  sky.groundColor.setHex(deck ? 0x3a332c : 0x475e85)
  keyLight.intensity = deck ? (film ? 3.2 : 3.1) : 4.3
  keyLight.color.setHex(film ? 0xffd9ab : next === 'board' ? 0xfff0dc : 0xffe7bf)
  coolLight.intensity = deck ? (film ? 1.5 : 1.7) : 2.4
  coolLight.color.setHex(film ? 0x7fb4d8 : next === 'board' ? 0xb4cbe6 : 0x81b9ff)
  // From beside the lens on the board, so nobody's all silhouette.
  coolLight.position.set(...((next === 'board' ? [-5, 4, 6] : [-4, 1, 2]) as [number, number, number]))
  deckLights.children.forEach((l, i) => {
    if (i > 1 || !(l instanceof T.PointLight)) return
    l.color.setHex(film ? [0x7f97a0, 0xd07a3c][i] : [0x51caff, 0xff8331][i])
    l.intensity = film ? [12, 17][i] : 6
    // Hang them above the bulkheads for close-ups.
    l.position.y = film ? 3.5 : 2.3
    l.distance = film ? 12 : 9
  })
  backLight.intensity = deck ? (film ? 2.4 : 1) : next === 'space' ? 6.5 : 2
  // In space the sun's behind the ship, low and to the right.
  backLight.color.setHex(next === 'space' ? 0xffa866 : 0xa4dcff)
  backLight.position.set(...((next === 'space' ? [3.2, 1.5, -2.6] : [0, 0, -3]) as [number, number, number]))
  scene.fog = film ? new T.Fog(land ? land.sky[0] : 0x18242c, land ? 9 : 7, land ? 46 : 40) : null
  scene.background = film ? new T.Color(land ? land.sky[0] : 0x18242c) : null
  // The sun's nearly down, so it comes in from the side, and everything a long way off goes the same colour.
  const low = next === 'space' ? undefined : land?.low
  keyLight.position.copy(high)
  if (!low) return
  keyLight.position.set(...(film ? low.disc : low.from))
  if (film) keyLight.position.multiplyScalar(11)
  keyLight.color.setHex(low.sun)
  keyLight.intensity = low.power
  sky.color.setHex(low.fill)
  sky.groundColor.setHex(land!.snow ? 0x2a3444 : 0x5a3020)
  sky.intensity = film ? 1.7 : 2.3
  if (!film) {
    scene.fog = new T.Fog(low.haze, 34 * fieldWidth / 16, 74 * fieldWidth / 16)
    scene.background = new T.Color(low.haze)
  }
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
  vanguard: { at: pairs([[0.048, 0.035], [0.048, -0.036]]), z: -0.506, size: 0.08, tint: 0xffffff },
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
  standing = undefined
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
// Where a tile is from where you're sitting: which ear, and how far off.
export function earshot(p: number) {
  const field = deckCamera.field
  const at = new T.Vector3(tileX(p, field), heightAt(field, p) + 0.9, tileZ(p, field)).project(widened())
  return { pan: Math.max(-0.75, Math.min(0.75, at.x * 0.6)), far: Math.max(0, Math.min(0.6, (Math.hypot(at.x, at.y) - 0.5) * 0.4)) }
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
const printer = () => (press ??= new Closeup(renderer, lightMode ? 0 : samples, lightMode ? undefined : glowing()))
// A squad fight has to move smoothly before anything else. If this machine can't keep up, the shadows
// get a little softer, and then the picture does, until it can.
// Everything on the board goes through the same finish. Reduced graphics goes straight to the screen.
let bloom: Bloom | undefined, finish: Finish | undefined
const glowing = () => (bloom ??= new Bloom(renderer))
const finisher = () => (finish ??= new Finish(renderer, glowing(), samples))
let samples = 4, ease = 1, frames = 0, late = 0, spent = 0, atFirst = 0, lastDeck = 0
const sharpness = () => Math.min(devicePixelRatio, lightMode ? 1 : 1.6)
function soften(by: number, shadows: number, smooth = shadows > 1024 ? 4 : 2) {
  ease = by
  samples = smooth
  finish?.edges(samples)
  if (!lightMode) press?.edges(samples)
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
    // Rough edges are better than a stutter.
    else if (samples) soften(ease, 1024, 0)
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
  beginAction(t, action.sightlines(t), action.track)
  for (const u of [0, 0.3, 0.48]) drawAction(t, action, action.track.duration * u)
  endAction()
}
// The slant of the gutter between two pictures, across for each unit up.
const slant = 0.2
const landOf = (t: Tactical) => atDock(t) ? sheds[outage(t)] : atWreck(t) || atProw(t) ? space : atMarket(t) ? halfway : atHold(t) ? hold : atSlip(t) ? slipway : atCity(t) ? ringcity : atHall(t) ? warhall : atHeart(t) ? harvester : atAsh(t) ? ruin : atVow(t) ? palisade : atBrig(t) ? tender : t.terrain >= 0 || t.field?.site === 'outpost' ? countryOf(t) : undefined
let standing: Country | undefined
// Where the camera stands and what it looks at, from the start of a look at the ship to the end of it.
type Move = [from: T.Vector3Tuple, to: T.Vector3Tuple, look: T.Vector3Tuple, then: T.Vector3Tuple, lens: number]
const looks: Record<'arrive' | 'first' | 'both' | 'berth' | 'leaving' | 'wreck' | 'market' | 'hold' | 'doors' | 'prow' | 'out' | 'ridge' | 'dark' | 'slip' | 'launch' | 'city' | 'key' | 'stairs' | 'hall' | 'hush' | 'moon' | 'dial' | 'loud' | 'heart' | 'adrift' | 'stand' | 'ruin' | 'air' | 'yard' | 'offer' | 'burn' | 'sail' | 'tender' | 'desk' | 'free' | 'his', Move[]> = {
  arrive: [[[-9.6, 1.15, 4.6], [-8.4, 1.75, 4.1], [1.5, 3.1, -9.5], [2.5, 3.5, -9.5], 46]],
  first: [[[-6.4, 1.1, -1.2], [-5.2, 1.35, -1.5], [-2.2, 3, -9.8], [-0.4, 3.3, -9.8], 56]],
  // Past her nose and down the dock, to the ship that's going without him. Then that ship going.
  berth: [[[-10.6, 1.35, -10.2], [-9.4, 1.9, -10], [14, 3.4, -4.4], [22, 4.4, -2], 50]],
  // Between the two halves of her, and then where they've come in.
  wreck: [[[-31, 3.4, 7.5], [-26, 1.6, 2.6], [2, -1.5, -5], [6, -0.6, -4], 48], [[7, 3.2, 21], [5.2, 2.6, 18.4], [-3, 1.6, 0], [-4, 1.4, -4], 50]],
  // Over the stalls to the ship, and then along the quay to what's holding her.
  market: [[[-8.6, 1.25, 4.4], [-6.6, 2.3, 2.6], [1.5, 2.6, -10], [3, 3.8, -13], 52], [[-15.5, 2.1, -5], [-12, 2.5, -6.2], [-4, 3, -14], [6, 3.6, -14], 52]],
  // In at the sorting end, low between two rails, and then up at what's holding the roof on.
  hold: [[[-22, 1.35, 2.9], [-15.6, 1.6, 2.6], [-6, 1.5, 0], [2, 2, -1], 50], [[12, 6.4, 8.6], [8, 5.2, 8.4], [-6, 1.2, -4], [-10, 1, -3], 52]],
  // Straight down the middle as the doors go.
  doors: [[[3, 2.9, 2.2], [5.4, 2.5, 1.5], [21, 3.6, 0], [26, 3.6, 0], 54]],
  // Along her side from the break, and then the door.
  prow: [[[-29, 8, -15], [-26, 5.4, -10], [2, 0.5, 0], [4, 0, 4], 50], [[-4.6, 2.5, 3.4], [-1.6, 1.7, 5.8], [0.5, 1, 10.5], [0.5, 1, 11], 48]],
  // Whoever's been behind it for four days.
  out: [[[4.4, 2.2, 4.2], [2.6, 1.7, 5], [0.5, 1, 11], [0.4, 0.9, 10], 46]],
  // Down the hill at the only lights there are, and then along the yard at the door.
  ridge: [[[-21, 9.5, 15], [-17, 6.4, 12], [-2, 0.5, 0], [2, 0, -2], 50], [[-6.4, 1.6, 1.4], [-3.4, 1.35, 2], [1.5, 0.9, 5.5], [1.6, 0.9, 6], 48]],
  // Inside the listening room, as they go out.
  dark: [[[-3, 1.75, 8.1], [-2.3, 1.5, 7.8], [1.4, 0.75, 5.6], [1.9, 0.75, 5.7], 52]],
  // Under her nose, up the length of her at the star, and then the lever from the lift.
  slip: [[[-7.4, 1.3, 16.5], [-5.4, 2.6, 14.6], [0.5, 4.2, -8], [-1, 6.4, -16], 52], [[13.6, 4.4, -5.6], [12.4, 3.6, -5], [5.4, 2.4, -8], [5.4, 2.3, -8.2], 50]],
  // From the top, as she goes.
  launch: [[[-3.4, 6.6, -10], [-1.6, 5.4, -7.6], [0.6, -1, 1], [0, -4.5, 13], 60]],
  // Up from the yard at the washing, the guns and the rest of the city, and then the stairs from underneath.
  city: [[[2.5, 1.7, 13.5], [1.5, 2.9, 11.5], [0, 8, -14], [0, 13, -24], 56], [[-5.6, 1.6, 4.4], [-6.6, 1.9, 3.6], [-13.4, 1.6, -4.6], [-13.6, 2, -5], 50]],
  // Out over the roof as they go down, and the lights come up.
  key: [[[-3, 5.2, -2.5], [-1.5, 6.4, -3.6], [6, 7.5, -22], [0, 26, -46], 62]],
  // From the yard.
  stairs: [[[-22.5, 2.2, 2.4], [-21.2, 2.9, 1.6], [-13.2, 1.2, -4.6], [-13.4, 0.7, -4.4], 50]],
  // Down the length of it from the doors, over the tables at the drum, and then from up in the gallery.
  hall: [[[-15.2, 1.5, 0.4], [-11.6, 2.5, 0.2], [6, 3.6, 0], [14, 5.4, 0], 56], [[-3.5, 4.6, -8.6], [1.2, 4.2, -7.8], [13, 4.2, 1], [14, 4.4, 0.4], 54]],
  // It lets go.
  hush: [[[5.8, 3.4, 3.4], [4.4, 3.1, 2.4], [14.3, 5.6, -0.2], [14.3, 4.2, 0], 56]],
  // Down into the crater past the headframe to the dish, and up at what's parked over it. Then along the rails.
  moon: [[[-21, 6.4, 10], [-17, 4, 7.4], [5, 6, -12], [6, 9, -18], 54], [[-13.4, 1.3, 3], [-11, 1.7, 2.6], [2, 1.4, 0.4], [6, 2.4, -1], 52]],
  // It comes round to see who that was.
  dial: [[[3.4, 1.7, -7.4], [2.2, 2, -5.8], [9.6, 8.4, -19], [9.6, 7.8, -18], 56]],
  // From down among them.
  loud: [[[-10.4, 3.3, 0.2], [-11.6, 4.2, 0.4], [3.4, 3.4, -10], [2.4, 2.6, -9], 54]],
  // Back at what she did to the wall, then down the length of it to the thing in the middle, over everybody in the glass.
  heart: [[[-7, 1.5, -5.6], [-8.6, 2.3, -4.8], [-20, 3, 1.4], [-20, 3.4, 1.4], 58], [[-14.6, 3.4, 5.6], [-9.4, 4.6, 4.4], [8, 2.4, -1], [18, 7.5, 0], 54]],
  // A door going down in front of whoever isn't looking at it.
  adrift: [[[-10.4, 1.6, -1.6], [-9.6, 2, -2.2], [-5.6, 1.3, -5.8], [-5.6, 1.6, -6], 54]],
  // The middle, with the cable in it, and then what's outside.
  stand: [[[8.4, 2.2, 3.4], [9.2, 3, 2.6], [20, 4, 0], [21, 9, 0], 56], [[15.6, 2.3, -4], [15.2, 2.9, -3.4], [10.6, 0.9, 1.4], [8, 1, 1], 60]],
  // Over the crew's heads at what used to be the market. Then along the wall to a door, and somebody behind it.
  ruin: [[[8.4, 1.9, -11.9], [5.4, 4, -11.6], [-2, 1, 0], [-8, 2.6, 6], 60], [[-13.4, 1.5, 9.2], [-10.2, 1.05, 7.2], [-6, 1, 5.6], [-5.8, 0.75, 6.4], 48]],
  // It's open, and everything that isn't nailed down is going out past them.
  air: [[[-11.6, 1.2, 8.4], [-12.4, 2.6, 8.8], [-6, 0.9, 6.2], [-4, 1.6, 3.4], 56]],
  // Over the front gate at the tree and the house behind it. Then under the lamps, up at the only window that matters.
  yard: [[[3.4, 3.4, 21], [2.6, 5.4, 15.5], [0.4, 2.2, 0], [0.2, 2.6, -2], 50], [[4.6, 1.5, 6.4], [3, 1.3, 5], [-0.6, 3, -3], [-0.6, 4, -6], 56]],
  // Him, and what he's holding.
  offer: [[[0.6, 1.9, -7.4], [1, 1.95, -7.9], [2.5, 1.6, -9.5], [2.5, 1.65, -9.5], 40], [[5, 2.2, -7.6], [4.6, 2.1, -7.8], [2.2, 1.5, -9.4], [2.2, 1.5, -9.4], 44], [[1.2, 1.8, -8.6], [1.4, 1.85, -8.8], [2.5, 1.7, -9.5], [2.5, 1.72, -9.5], 32]],
  burn: [[[1.4, 1.9, -8.6], [1.8, 1.9, -8.9], [3.5, 1.8, -10.5], [3.5, 2, -10.5], 42], [[8.6, 2.2, -0.6], [10, 2.5, -1], [18.7, 1.3, -6], [18.7, 1.5, -6], 46]],
  sail: [[[9.4, 1.3, -1.2], [9.2, 1.7, -1.8], [18.7, 1.4, -6], [27, 9, -13], 52]],
  // All of her, and your boat under her chin. Then down the hall, at whoever's in, and up at whoever's watching.
  tender: [[[-33, 9, 28], [-27, 5.5, 25], [-1, 0.5, 4], [1, 0.5, 2], 46], [[-4.6, 1.2, -1.5], [-4.1, 1.1, -2], [-3.4, 0.85, -5.4], [-3.4, 0.85, -5.4], 46], [[-7.6, 1.5, 1.9], [-4.8, 1.4, 1.7], [4, 1.3, -1], [8, 1.5, -0.8], 52], [[2.6, 1.4, 1.5], [4.4, 1.5, 1.2], [12, 2, -0.6], [13, 2.1, -0.6], 50]],
  // Nine switches.
  desk: [[[13, 2.8, -1.9], [13.5, 2.5, -1.4], [14.9, 1.9, -0.4], [15, 1.9, -0.3], 46]],
  // From up there, as they go.
  free: [[[1.6, 2.3, 1.2], [-0.4, 1.9, 0.9], [-4.6, 0.7, -4.6], [-5.6, 0.7, -4.6], 58]],
  // Just the one.
  his: [[[13.7, 1.7, 6], [14.2, 1.5, 6.4], [15.4, 0.95, 9], [15.5, 0.95, 9.2], 46]],
  leaving: [[[8.6, 2.7, -2.6], [10, 3.1, -2.4], [34, 5, 2.4], [40, 7, 1.6], 50]],
  both: [[[-3.4, 1, -1.8], [-1.6, 1.3, -1.6], [3, 4.6, -9.9], [4.6, 4.8, -9.9], 54], [[-17.4, 1.6, -5.4], [-16, 1.9, -4.4], [-7, 3.7, -9.9], [-6, 3.8, -9.9], 46]],
}
// The same looks at her in a bigger yard. The first one's from behind the crew, wherever they've come in.
const wide: typeof looks = {
  ...looks,
  arrive: [[[-17.4, 1.7, 11.8], [-16.6, 2.5, 10.4], [2, 4.6, -16], [4, 5.4, -16], 48]],
}
const looked = (kind: keyof typeof looks) => {
  const by = bulk()
  if (by === 1 || !['arrive', 'first', 'both'].includes(kind)) return looks[kind]
  const out = ([x, y, z]: T.Vector3Tuple): T.Vector3Tuple => [x * by, y * by, berth.z() + (z + 9.9) * by]
  return kind === 'arrive' ? wide.arrive : looks[kind].map(([a, b, c, d, lens]): Move => [out(a), out(b), out(c), out(d), lens])
}
const vistaLens = new T.PerspectiveCamera(46, 16 / 9, 0.05, 140)
export function beginVista(t: Tactical, relight: boolean) {
  document.querySelectorAll('.beam, .struck').forEach((el) => el.remove())
  if (mode !== 'deck') clear('deck')
  canvas.classList.add('filming')
  stage.add(weather)
  tour.on = atBrig(t) && t.round === 1 && !relight
  const land = landOf(t)
  weather.set(!!land && (!ownSet(t) || atRidge(t) || atMoon(t)), countryOf(t))
  interior.ready(t, lightMode)
  interior.film(t, lightMode)
  interior.wake(t, relight)
  grade('film', land)
  if (scene.fog instanceof T.Fog) scene.fog.near = 16 * bulk(), scene.fog.far = 70 * bulk()
  resize()
}
export function drawVista(t: Tactical, kind: keyof typeof looks, seconds: number, long: number) {
  const cuts = looked(kind), n = Math.min(cuts.length - 1, Math.floor(seconds / long * cuts.length)), [from, to, look, then, lens] = cuts[n]
  const u = seconds / long * cuts.length - n, k = u * u * (3 - 2 * u) * 0.6 + u * 0.4
  const mix = (a: T.Vector3Tuple, b: T.Vector3Tuple) => new T.Vector3(...a).lerp(new T.Vector3(...b), k)
  vistaLens.aspect = canvas.clientWidth / canvas.clientHeight
  vistaLens.fov = lens
  vistaLens.position.copy(mix(from, to))
  vistaLens.lookAt(mix(look, then))
  vistaLens.updateProjectionMatrix()
  vistaLens.updateMatrixWorld()
  interior.stand(t, performance.now(), kind === 'both' ? 0.75 * Math.max(0, Math.min(1, (seconds - 2.6) / 1.6)) : 0)
  weather.paint(vistaLens.position, performance.now() / 1000)
  focus.dim.value = bounce.intensity = rim.intensity = 0
  lampAt()
  printer().render(scene, vistaLens)
}
export function beginAction(t: Tactical, sightlines?: Set<number>, track?: ActionCamera['track']) {
  document.querySelectorAll('.beam, .struck').forEach((el) => el.remove())
  canvas.classList.add('filming')
  stage.add(gunfire, weather)
  const land = landOf(t)
  weather.set(!!land && (!ownSet(t) || atRidge(t) || atMoon(t)), countryOf(t))
  interior.film(t, lightMode, sightlines, track)
  grade('film', land)
  resize()
}
export function drawAction(t: Tactical, action: ActionCamera, time: number) {
  const sample = action.sample(t, time, canvas.clientWidth / canvas.clientHeight)
  if (!sample) return
  const muzzle = interior.closeup(t, action.track, time, sample.cue.actor)
  gunfire.visible = sample.cue.kind === 'fire'
  if (sample.cue.kind === 'fire') gunfire.paint(sample.cue, sample.u, sample.enemy, muzzle, gunId(t.units[sample.cue.actor]), t.field, flesh(t.units[sample.cue.target].body))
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
    if (lightMode) {
      // No lamps on Laptop graphics, so two of the lights it already has stand in for them: one beside the lens, one behind.
      const flash = panel?.side === 1 ? 0 : Math.min(1, flashLamp.intensity / 4)
      coolLight.position.copy(bounce.position).sub(subject).normalize()
      if (flash) coolLight.position.lerp(flashLamp.position.clone().sub(subject).normalize(), 0.5 * flash)
      coolLight.color.setHex(0xffe4c8).lerp(flashLamp.color, 0.6 * flash)
      coolLight.intensity = 2.6 + 2.6 * flash
      backLight.position.copy(rim.position).sub(subject)
      backLight.intensity = 2.6
    }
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
  tour.on = false
  canvas.classList.remove('filming')
  stage.remove(gunfire, weather)
  bounce.intensity = rim.intensity = focus.dim.value = 0
  lampAt()
  grade('board', standing)
  resize()
}
// Models arrive after the first frame of a scene. Rebuild it around them.
let refresh = () => {}
export const onSoldiers = (fn: () => void) => (refresh = fn)
for (const arrive of [onModels, onKit, onPeople]) arrive(() => {
  dirty = true
  refresh()
})
export const animated = () => !still && motion.matches
const aboardShip: [number, number, number] = [1.05, 0.92, 0.8]
export const dressed = () => kitReady(lightMode)
export const soldiersReady = (t: Tactical) => muster(t.units, lightMode, t.extraction)
export function deck(t: Tactical, style: DeckStyle, aboard = false) {
  if (mode !== 'deck') clear('deck')
  fitField(t)
  // The light's worked out once for each place.
  if (standing !== landOf(t)) grade('board', standing = landOf(t))
  const wild = t.terrain >= 0 || t.field?.site === 'outpost'
  // Shadows reach as far as the deck does, and no further.
  const box = t.field ? 0.55 * Math.hypot(fieldWidth, fieldHeight) : 8, lens = keyLight.shadow.camera
  if (lens.right !== box) {
    Object.assign(lens, { left: -box, right: box, top: box, bottom: -box })
    lens.updateProjectionMatrix()
  }
  for (const l of deckLights.children) if (l.name) (l as T.PointLight).intensity = wild ? 0 : 6
  stain.value.set(...(wild ? countryOf(t).stain : aboardShip))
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
    dirty = interior.paint(now, animated(), false, landed, deckCamera.camera.position) || dirty
    lampAt(interior.flash)
  }
  if (!dirty) return
  if (mode === 'deck') keepUp(now)
  dirty = false
  // People standing about breathing don't need their shadows drawn again every time.
  renderer.shadowMap.autoUpdate = mode !== 'deck'
  renderer.shadowMap.needsUpdate ||= mode === 'deck' && (interior.busy || ++breath % 5 === 0)
  if (mode === 'bridge') ink.render(renderer, scene, perspective)
  else if (mode === 'deck' && !lightMode) finisher().render(scene, widened())
  else renderer.render(scene, mode === 'deck' ? widened() : perspective)
  renderer.shadowMap.autoUpdate = true
}
let breath = 0
