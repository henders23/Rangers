import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { type Ship } from './campaign.ts'
import { type Battle, type Shot } from './battle.ts'
import { active, cells, col, moves, row, type Tactical } from './tactics.ts'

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
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
const scene = new T.Scene()
const perspective = new T.PerspectiveCamera(34, 1, 0.01, 100)
const ortho = new T.OrthographicCamera(-4.15, 4.15, 3.1, -3.1, 0.1, 100)
ortho.position.set(0, 9, 6)
ortho.lookAt(0, 0, 0)
const stage = new T.Group()
scene.add(stage, new T.HemisphereLight(0xe1efff, 0x475e85, 1.85))
function light(color: number, intensity: number, x: number, y: number, z: number) {
  const l = new T.DirectionalLight(color, intensity)
  l.position.set(x, y, z)
  scene.add(l)
}
light(0xffe7bf, 4.3, 3, 5, -2)
light(0x81b9ff, 2.4, -4, 1, 2)
light(0xa4dcff, 2, 0, 0, -3)
// The optional single-file build supplies a table of embedded GLBs.
declare const RANGERS_SHIPS: Record<string, string> | undefined
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
let lightMode = false,
  still = false
const cache = new Map<string, Promise<T.Group>>()
const objects = new Map<string, T.Group>()
let mode = '',
  dirty = true,
  yaw = 2.18,
  pitch = 0.345,
  zoom = 1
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
const plasma = new T.SpriteMaterial({
  map: new T.CanvasTexture(spriteCanvas),
  blending: T.AdditiveBlending,
  depthWrite: false,
})
function engineGlow(root: T.Group) {
  for (const x of [-0.095, -0.055, 0, 0.055, 0.095])
    for (const y of [0.014, -0.052]) {
      const glow = new T.Sprite(plasma)
      glow.position.set(x, y, -0.501)
      glow.scale.setScalar(0.054)
      root.add(glow)
      const halo = glow.clone()
      halo.scale.setScalar(0.125)
      halo.material = plasma.clone()
      halo.material.opacity = 0.14
      root.add(halo)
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
          if (ship === 'vanguard') engineGlow(root)
          return root
        }),
    )
  return cache.get(path)!
}
function vessel(id: string, ship: Ship, x: number, y: number, size: number, angle: number) {
  const pivot = new T.Group()
  pivot.position.set(x, y, 0)
  pivot.scale.setScalar(size)
  pivot.rotation.set(0.32, angle, 0)
  objects.set(id, pivot)
  stage.add(pivot)
  model(ship)
    .then((root) => {
      pivot.add(root.clone())
      dirty = true
      if (id === 'hero') document.body.classList.add('ready')
    })
    .catch(() => {
      if (pivot.parent)
        document.querySelector('#feedback')!.textContent = 'Ship model unavailable. Reload to retry.'
    })
}
function clear(next: string) {
  mode = next
  objects.clear()
  stage.clear()
  dirty = true
  document.querySelectorAll('.beam').forEach((el) => el.remove())
  canvas.className = mode
}
export function configure(light: boolean, reduce: boolean) {
  still = reduce
  if (light !== lightMode) {
    lightMode = light
    renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1 : 1.6))
    mode = ''
    bridge()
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
export function encounter(b: Battle) {
  clear('battle')
  vessel('p', 'vanguard', -0.54, b.flight.length ? 0.015 : -0.04, b.flight.length ? 0.75 : 0.86, 2.18)
  b.flight.forEach((ship, i) =>
    vessel(
      'f' + i,
      ship.model,
      b.flight.length === 1 ? -0.55 : -0.8 + i * 0.46,
      -0.275,
      0.355,
      ship.model === 'raider' ? -1.08 : 2.1,
    ),
  )
  b.allies.forEach((_, i) =>
    vessel('a' + i, 'escort', -0.75 + i * 0.42, b.flight.length ? 0.215 : 0.225, 0.36, 2.0),
  )
  b.enemies.forEach((e, i) =>
    vessel(
      'e' + i,
      e.model,
      0.54,
      b.enemies.length === 1 ? 0 : (b.flight.length ? 0.12 : 0.165) - i * 0.34,
      b.enemies.length === 1 ? 0.88 : 0.61,
      e.model === 'raider' ? 2.09 : -1.05,
    ),
  )
  resize()
}
export function syncShips(b: Battle) {
  const flagship = objects.get('p')!
  const heading = b.broadside ? 2.94 : 2.18
  if (flagship.rotation.y !== heading) {
    flagship.rotation.y = heading
    dirty = true
  }
  const sync = (id: string, hp: number) => {
    const obj = objects.get(id)!
    if (obj.visible !== !!hp) {
      obj.visible = !!hp
      dirty = true
    }
  }
  b.flight.forEach((s, i) => sync('f' + i, s.hp))
  b.allies.forEach((hp, i) => sync('a' + i, hp))
  b.enemies.forEach((e, i) => sync('e' + i, e.hp))
  for (const s of b.shots.splice(0)) beam(s)
}
// Project shot endpoints to the screen. A beam can fade without redrawing the fleet.
function streak(a: T.Vector3, b: T.Vector3, color: number) {
  const camera = mode === 'deck' ? ortho : perspective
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
function beam(s: Shot) {
  const a = objects.get(s.from)!.position.clone(),
    b = objects.get(s.to)!.position.clone()
  if (s.kind === 'miss') b.y += 0.25
  a.z = b.z = 0.15
  streak(a, b, s.kind === 'torpedo' ? 0xffba44 : s.from.startsWith('e') ? 0xff533d : 0x79efff)
}

// Shared primitives keep tactical rebuilds bounded as the player spends actions.
const cube = new T.BoxGeometry()
const sphere = new T.SphereGeometry(0.5, 12, 10)
const materials = new Map<number, T.MeshStandardMaterial>()
function block(
  root: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
  round = false,
) {
  if (!materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.87, metalness: 0.15 }))
  const mesh = new T.Mesh(round ? sphere : cube, materials.get(c))
  mesh.scale.set(w, h, d)
  mesh.position.set(x, y, z)
  root.add(mesh)
}
function pawn(root: T.Group, bot: boolean, color: number) {
  const metal = 0x26384c
  block(root, 0, 0.013, 0, 0.54, 0.024, 0.54, 0x081019, true)
  block(root, 0, 0.375, 0.118, 0.215, 0.14, 0.055, 0x172737)
  block(root, 0, 0.38, 0.15, 0.15, 0.05, 0.01, bot ? 0xff2222 : 0x7feaff)
  block(root, 0, 0.73, 0, 0.127, 0.06, 0.19, color)
  if (bot) {
    block(root, 0.1, 0.77, 0, 0.03, 0.18, 0.03, 0xff5533)
    block(root, -0.1, 0.77, 0, 0.03, 0.18, 0.03, 0xff5533)
  }
  for (const dir of [-1, 1]) {
    block(root, 0.103 * dir, 0.16, 0, 0.133, 0.29, 0.16, metal)
    block(root, 0.103 * dir, 0.053, 0.04, 0.15, 0.1, 0.22, 0x101822)
    block(root, 0.22 * dir, 0.375, 0, 0.13, 0.19, 0.22, color)
    block(root, 0.215 * dir, 0.264, 0.09, 0.1, 0.16, 0.135, metal)
  }
  block(root, 0, 0.35, 0, 0.337, 0.29, 0.225, color)
  block(root, 0, 0.395, -0.134, 0.28, 0.23, 0.11, metal)
  block(root, 0, 0.61, 0, 0.34, 0.32, 0.32, bot ? 0x762133 : 0xd9e5ea, !bot)
  block(root, 0, 0.62, 0.14, 0.258, 0.078, 0.075, bot ? 0xff8b69 : 0x36d6ff)
  block(root, 0.18, 0.32, 0.2, 0.11, 0.1, 0.42, 0x101827)
}
function location(p: number, y = 0) {
  return new T.Vector3(col(p) - 3.5, y, row(p) - 2.5)
}
export function deck(t: Tactical) {
  clear('deck')
  const options = active(t).ap ? moves(t, active(t)) : []
  for (const p of cells) {
    const tile = new T.Group()
    tile.position.copy(location(p))
    stage.add(tile)
    // Armored bridge deck with a recessed control plinth and perimeter lighting.
    const consoleTile = t.objective === p && t.carrier < 0
    const sel = active(t).pos === p
    const edge = sel ? 0xffba4e : options.includes(p) ? 0x409cba : 0x2c4257
    block(tile, 0, -0.1, 0, 0.98, 0.16, 0.98, edge)
    block(tile, 0, -0.05, 0, 0.91, 0.1, 0.91, sel ? 0x855936 : options.includes(p) ? 0x163e58 : 0x0b1929)
    for (const dir of [-1, 1]) block(tile, 0.362 * dir, 0.005, 0.36, 0.085, 0.012, 0.03, edge)
    if (t.objective >= 0) {
      if (row(p) === 0 || row(p) === 5) {
        const z = row(p) === 0 ? -0.47 : 0.47
        block(tile, 0, 0.052, z, 0.99, 0.17, 0.09, 0x395367)
        block(tile, 0, 0.144, z, 0.66, 0.014, 0.04, 0x75cae5)
      }
      if (col(p) === 0 || col(p) === 7) {
        const x = col(p) === 0 ? -0.47 : 0.47
        block(tile, x, 0.04, 0, 0.08, 0.13, 0.91, 0x51687b)
        block(tile, x, 0.115, 0, 0.04, 0.01, 0.57, 0xffad40)
      }
      if (consoleTile) {
        block(tile, 0, 0.036, 0, 0.8, 0.062, 0.8, 0xa9661d)
        block(tile, 0, 0.08, 0, 0.68, 0.04, 0.68, 0x56361d)
        block(tile, 0, 0.13, -0.28, 0.68, 0.16, 0.15, 0xffbd46)
        for (const x of [-0.3, 0.3]) block(tile, x, 0.105, 0, 0.038, 0.013, 0.51, 0xffdb77)
      }
    }
    if (t.extraction && t.exit === p) {
      for (const x of [-0.36, 0.36]) block(tile, x, 0.048, 0, 0.08, 0.05, 0.78, 0x48ffab)
    }
    if (t.walls.includes(p)) {
      block(tile, 0, 0.29, 0, 0.78, 0.58, 0.66, 0x42576d)
      block(tile, 0, 0.58, 0, 0.86, 0.05, 0.72, 0x101825)
      for (let j = -2; j <= 2; j++) {
        block(tile, j * 0.145, 0.615, 0, 0.075, 0.02, 0.5, 0xffab3b)
        tile.children.at(-1)!.rotation.y = 0.38
      }
    } else if (t.cover.includes(p)) {
      block(tile, 0, 0.19, 0, 0.72, 0.37, 0.67, 0x685647)
      block(tile, 0, 0.38, 0, 0.76, 0.072, 0.7, 0x9d7448)
      block(tile, 0, 0.42, 0, 0.31, 0.02, 0.53, 0x493c31)
      for (const z of [-0.13, 0, 0.13]) block(tile, 0, 0.435, z, 0.19, 0.02, 0.045, 0xe2ae50)
      for (const d of [-1, 1]) block(tile, d * 0.235, 0.22, 0, 0.06, 0.41, 0.725, 0x433c36)
    }
    const u = t.units.find((x) => x.hp && x.pos === p)
    if (u) {
      const man = new T.Group()
      pawn(man, u.hostile, u.hostile ? 0xff4f42 : sel ? 0xffad40 : 0x44aaca)
      if (!u.hostile) {
        const tint = [0xf69446, 0x489bff, 0xe2feff, 0xe8be57, 0xbe79ff, 0xffae2d][u.id]
        block(man, 0, 0.759, 0, 0.22, 0.045, 0.18, tint)
        if (u.role === 'Gunner' || u.role === 'Sentry')
          block(man, 0.18, 0.34, 0.31, 0.18, 0.14, 0.49, 0x455465)
        if (u.role === 'Medic') block(man, -0.2, 0.47, 0, 0.18, 0.08, 0.18, 0x22ffcb)
        if (u.watch) block(man, 0, 0.05, 0.29, 0.52, 0.04, 0.08, 0x72ffb3)
      }
      man.rotation.y = u.hostile ? -1 : 1
      tile.add(man)
    }
  }
  resize()
  for (const [a, b] of t.traces.splice(0)) streak(location(a, 0.45), location(b, 0.45), 0xffab56)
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
  perspective.position.z =
    mode === 'inspect'
      ? Math.max(1.37, 2.32 / aspect)
      : mode === 'battle'
        ? Math.max(1.3, 3.95 / aspect)
        : Math.max(1.38, 2.57 / aspect) / zoom
  perspective.updateProjectionMatrix()
  dirty = true
}
addEventListener('resize', resize)
let drag: number[] | undefined
canvas.onpointerdown = (e) => {
  if (mode !== 'bridge' && mode !== 'inspect') return
  canvas.setPointerCapture(e.pointerId)
  drag = [e.clientX, e.clientY]
}
canvas.onpointermove = (e) => {
  if (!drag) return
  if (mode === 'inspect') {
    inspectionAngle += (e.clientX - drag[0]) * 0.009
    drag = [e.clientX, e.clientY]
    dirty = true
    return
  }
  yaw += (e.clientX - drag[0]) * 0.009
  pitch = T.MathUtils.clamp(pitch + (e.clientY - drag[1]) * 0.009, -1.48, 1.48)
  drag = [e.clientX, e.clientY]
  dirty = true
}
canvas.onlostpointercapture = () => (drag = undefined)
canvas.onwheel = (e) => {
  if (mode === 'bridge') {
    zoom = T.MathUtils.clamp(zoom - e.deltaY * 0.001, 0.7, 1.5)
    resize()
  }
}
export function recenter() {
  pitch = 0.345
  yaw = 2.18
  zoom = 1
  resize()
}
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
let lastPaint = 0
export function draw(now: number, animate: boolean) {
  // Stop continuous motion on slow renderers. Controls and fire effects always redraw.
  if (
    animate &&
    !still &&
    motion.matches &&
    now - lastPaint > (lightMode ? 50 : 33) &&
    now - lastPaint < 180 &&
    mode !== 'deck'
  ) {
    dirty = true
  }
  if (!dirty) return
  const time = !still && motion.matches ? now / 1000 : 0
  if (mode === 'bridge')
    objects
      .get('hero')!
      .rotation.set(pitch + 0.009 * Math.sin(time * 0.5), yaw + 0.016 * Math.sin(time * 0.35), 0)
  if (mode === 'inspect')
    objects.get('display')!.rotation.set(0.39, inspectionAngle + 0.015 * Math.sin(time), 0)
  if (mode === 'battle' && animate) {
    let i = 0
    for (const obj of objects.values()) {
      obj.rotation.x = 0.32 + 0.045 * Math.sin(time * 0.7 + i++)
      obj.position.z = 0.018 * Math.sin(time * 0.9 + i)
    }
  }
  lastPaint = now
  renderer.render(scene, mode === 'deck' ? ortho : perspective)
  dirty = false
}
