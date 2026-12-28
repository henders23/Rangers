import { MathUtils, Quaternion, Vector3 } from 'three'
import { Galaxy } from './galaxy.ts'
import { along, berthOf, farthest, kept, nearest, radiusOf, spotOf, tiltAt, unflat, type Spot } from './skies.ts'
import { worlds } from './starmap.ts'
import type { Flight } from './voyage.ts'

// Flying the camera about the galaxy. The buttons, names and flags are the flat chart's own, pinned to the real worlds
// every frame, so a mouse, a keyboard and a screen reader all find what they always did.
type Pose = { x: number; y: number; z: number; far: number; yaw: number; tilt: number }
const level = 5, { clamp, lerp } = MathUtils
let galaxy: Galaxy | undefined, failed = false
let mode: 'off' | 'map' | 'world' | 'flight' = 'off'
let frame: HTMLElement | undefined, sky: HTMLElement | undefined
let now: Pose = { x: 0, y: level, z: 0, far: 100, yaw: 0, tilt: 0 }, want: Pose = { ...now }
// Where you'd left the map, for when you come back off a planet's page.
let kept_: Pose | undefined, home = '', opened = false
let rate = 7, running = 0, last = 0, drawn = '', stirred = true
let held: { x: number; y: number; turn: boolean; at: Vector3 | undefined; yaw: number; tilt: number } | 'small' | undefined
let moved = false, diving = 0, pass = false, over = ''
let throwing = { x: 0, z: 0, at: 0 }
let trip: { way: Spot[]; lengths: number[]; whole: number; began: number; ms: number; from: number; to: number; trouble: boolean; done: () => void; ended: boolean; gone: number; leg: number; pulling?: boolean; reach: (leg: number) => void } | undefined
type Tag = { el: HTMLElement; id: string; tags: HTMLElement; flags: HTMLElement | null; rank: number; w: number; h: number; fw: number }
let tags: Tag[] = [], warns: { el: HTMLElement; at: Vector3 }[] = [], kestrel: HTMLElement | null = null

const still = () => document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches
const pinned = typeof location !== 'undefined' && new URLSearchParams(location.search).get('map') === '3d'
const v = new Vector3(), q = new Vector3(), turnTo = new Quaternion()

function make(light: boolean, retry: () => void) {
  if (galaxy && galaxy.light !== light) {
    galaxy.dispose()
    galaxy = undefined
  }
  if (galaxy || failed) return galaxy
  try {
    galaxy = new Galaxy(light, () => {
      if (galaxy?.broken) giveUp(retry)
      stir()
    })
    galaxy.set(Object.keys(worlds).filter((id) => !worlds[id].from).map((id) => ({ id, ruined: false })), [], 0)
  } catch {
    failed = true
  }
  return galaxy
}
function giveUp(retry: () => void) {
  if (failed) return
  failed = true
  const landing = trip
  trip = undefined
  cancelAnimationFrame(running)
  running = 0
  mode = 'off'
  frame?.classList.remove('deep', 'ready')
  galaxy?.canvas.remove()
  galaxy?.dispose()
  galaxy = undefined
  // Put the chart's own places back.
  for (const { el } of [...tags, ...warns]) el.style.transform = ''
  for (const { el } of tags) el.style.setProperty('--w', worlds[el.dataset.act!.split(':')[1]].size + 'px')
  if (landing) landing.done()
  else retry()
}
let again: () => void = () => {}

// Get it ready while they're reading something else, a bit at a time.
let warming = 0
function warmUp(light: boolean) {
  clearTimeout(warming)
  warming = window.setTimeout(function go() {
    if (mode !== 'off' || document.hidden) return
    if (make(light, again)?.work()) warming = window.setTimeout(go, 90)
  }, 1600)
}

// Called whenever a page is drawn. True if the galaxy's looking after it.
export function deep(ui: HTMLElement, light: boolean, retry: () => void) {
  again = retry
  const was = mode, before = frame
  sky = ui.querySelector<HTMLElement>('.sky') ?? undefined
  frame = sky?.parentElement ?? ui.querySelector<HTMLElement>('.place[data-world]') ?? undefined
  held = undefined
  diving = 0
  over = ''
  tags = []
  warns = []
  if (!frame || failed || !make(light, retry)) {
    mode = 'off'
    cancelAnimationFrame(running)
    running = 0
    if (!failed && ui.querySelector('.aboard')) warmUp(light)
    return false
  }
  const g = galaxy!
  clearTimeout(warming)
  frame.classList.add('deep')
  frame.classList.toggle('ready', g.ready)
  if (before !== frame || g.canvas.parentElement !== frame) frame.prepend(g.canvas)
  g.fit(frame)
  g.trouble(0)
  drawn = ''
  if (sky) chart(g, was)
  else page(frame.dataset.world!, was)
  if (still()) now = { ...want }
  // Something to look at straight away, not a blank until the next frame.
  if (g.ready) show(performance.now(), 0)
  if (!running) running = requestAnimationFrame(tick)
  stir()
  return true
}
const wide = () => (frame ? frame.clientWidth / Math.max(1, frame.clientHeight) : 1.7)
function chart(g: Galaxy, was: typeof mode) {
  const here = sky!.dataset.home!, buttons = [...sky!.querySelectorAll<HTMLElement>('.planet')], mission = Number(sky!.dataset.mission)
  const id = (el: HTMLElement) => el.dataset.act!.split(':')[1]
  g.set(buttons.map((el) => ({ id: id(el), ruined: el.classList.contains('ruined') })), [...sky!.querySelectorAll<SVGLineElement>('[data-lane]')].map((l) => {
    const [a, b] = l.dataset.lane!.split('-')
    return { key: l.dataset.lane!, a, b, bad: l.classList.contains('bad') }
  }), mission)
  tags = buttons.map((el) => ({ el, id: id(el), tags: el.querySelector<HTMLElement>('.tags')!, flags: el.querySelector<HTMLElement>('.flags'), rank: el.classList.contains('tale') ? 0 : el.classList.contains('side') ? 1 : id(el) === here ? 2 : el.querySelector('.tags small') ? 3 : 4, w: 0, h: 0, fw: 0 })).sort((a, b) => a.rank - b.rank)
  warns = [...sky!.querySelectorAll<HTMLElement>('.warn')].map((el) => {
    const [a, b] = el.dataset.between!.split(' ')
    return { el, at: new Vector3(...along(spotOf(a), spotOf(b), 0.5)) }
  })
  kestrel = sky!.querySelector('.kestrel')
  const flying = !!frame!.closest('.flying')
  g.mark(flying ? new Set([...sky!.querySelectorAll<SVGLineElement>('.lit')].map((l) => l.dataset.lane!)) : new Set())
  const [x, , z] = spotOf(here)
  if (home !== here) {
    const [sx, sz] = kept(x, z, 46, farthest(wide()))
    kept_ = { x: sx, y: level, z: sz, far: 46, yaw: 0, tilt: 0 }
  }
  home = here
  mode = 'map'
  if (!flying) {
    want = { ...(kept_ ?? now) }
    rate = 5
    // The first time, you see the lot before you see where you are.
    if (!opened) {
      now = { x: 0, y: 0, z: 3, far: farthest(wide()) * 1.25, yaw: 0.7, tilt: 0.12 }
      rate = 1.5
    } else if (was === 'off') now = { ...want, far: want.far * 1.25 }
    opened = true
    controls(frame!)
  }
  if (!trip) dock(here)
}
function page(id: string, was: typeof mode) {
  const [x, y, z] = spotOf(id), r = radiusOf(id), h = frame!.clientHeight, most = Math.min(frame!.clientWidth * 0.8, h)
  mode = 'world'
  want = { x, y: y + r * 0.1, z, far: (r * h) / (2 * Math.tan(MathUtils.degToRad(21)) * 0.36 * most), yaw: 0.12, tilt: -0.1 }
  rate = 4
  if (was === 'off') now = { ...want, far: want.far * 1.7, yaw: want.yaw - 0.35 }
  frame!.addEventListener('pointerdown', (e) => {
    if (!e.button) held = { x: e.clientX, y: e.clientY, turn: true, at: undefined, yaw: want.yaw, tilt: want.tilt }
  })
  if (home) dock(home)
}

function look(p: Pose) {
  const g = galaxy!, up = clamp(tiltAt(p.far) + p.tilt, 0.06, 1.5)
  g.camera.position.set(p.x + p.far * Math.sin(p.yaw) * Math.cos(up), p.y + p.far * Math.sin(up), p.z + p.far * Math.cos(p.yaw) * Math.cos(up))
  g.camera.lookAt(p.x, p.y, p.z)
  g.camera.updateMatrixWorld()
}
// What's under the pointer, at the height the worlds hang.
function under(cx: number, cy: number, p = want) {
  const g = galaxy!, box = frame!.getBoundingClientRect()
  look(p)
  v.set(((cx - box.left) / box.width) * 2 - 1, 1 - ((cy - box.top) / box.height) * 2, 0.5).unproject(g.camera).sub(g.camera.position).normalize()
  if (v.y > -0.04) v.y = -0.04
  const far = Math.min(220, (level - g.camera.position.y) / v.y)
  return new Vector3().copy(g.camera.position).addScaledVector(v, far)
}
function bound() {
  const far = farthest(wide())
  want.far = clamp(want.far, nearest, far)
  ;[want.x, want.z] = kept(want.x, want.z, want.far, far)
  want.y = lerp(level, 1, clamp((want.far - 50) / 60, 0, 1))
}
function zoomBy(by: number, cx: number, cy: number) {
  const a = under(cx, cy)
  want.far *= by
  want.far = clamp(want.far, nearest, farthest(wide()))
  const b = under(cx, cy)
  want.x += a.x - b.x
  want.z += a.z - b.z
  bound()
  rate = 8
  stir()
}
function controls(on: HTMLElement) {
  const light = (e: Event) => {
    const el = (e.target as Element).closest<HTMLElement>('.planet'), way = el?.dataset.way?.split(' ') ?? [], id = el?.dataset.act?.split(':')[1] ?? ''
    if (id === over) return
    over = id
    galaxy?.mark(new Set(way.slice(1).map((next, i) => [next, way[i]].sort().join('-'))), id)
    drawn = ''
    stir()
  }
  sky!.addEventListener('pointerover', light)
  on.addEventListener('pointerleave', light)
  sky!.addEventListener('focusin', (e) => {
    light(e)
    const el = e.target as HTMLElement, id = el.dataset.act?.split(':')[1]
    if (id && worlds[id] && el.matches(':focus-visible')) visit(id, Math.min(want.far, 46))
  })
  on.addEventListener('wheel', (e) => {
    e.preventDefault()
    if (held || diving) return
    zoomBy(Math.exp(clamp(e.deltaY * (e.deltaMode ? 33 : 1), -240, 240) * 0.0018), e.clientX, e.clientY)
  }, { passive: false })
  on.addEventListener('contextmenu', (e) => e.preventDefault())
  on.addEventListener('pointerdown', (e) => {
    moved = false
    if (diving || (e.target as Element).closest('.find')) return
    if (e.button === 0 && (e.target as Element).closest('.small')) {
      held = 'small'
      return jump(e)
    }
    const turn = e.button === 2 || e.button === 1 || e.shiftKey
    if (e.button === 1) e.preventDefault()
    want = { ...now, y: want.y }
    held = { x: e.clientX, y: e.clientY, turn, at: turn ? undefined : under(e.clientX, e.clientY), yaw: want.yaw, tilt: want.tilt }
    throwing = { x: 0, z: 0, at: 0 }
  })
  // Letting go at the end of a drag isn't a press. A press on a world goes there first, then opens its page.
  on.addEventListener('click', (e) => {
    const dragged = moved, el = (e.target as Element).closest<HTMLElement>('.planet')
    moved = false
    if (dragged || diving) return e.stopPropagation()
    if (!el || pass || still() || !galaxy?.ready) return
    e.stopPropagation()
    kept_ = { ...want }
    const id = el.dataset.act!.split(':')[1], [x, y, z] = spotOf(id)
    want = { x, y, z, far: radiusOf(id) * 5, yaw: want.yaw * 0.4, tilt: -0.08 }
    rate = 5.5
    diving = window.setTimeout(() => {
      diving = 0
      if (!el.isConnected) return
      pass = true
      el.click()
      pass = false
    }, 520)
    stir()
  }, true)
  on.addEventListener('dragstart', (e) => e.preventDefault())
}
function visit(id: string, far: number) {
  const [x, , z] = spotOf(id)
  want = { ...want, x, z, far }
  bound()
  rate = 5
  stir()
}
function jump(e: PointerEvent) {
  const box = frame!.querySelector('.small')!.getBoundingClientRect()
  ;[want.x, want.z] = [((e.clientX - box.left) / box.width - 0.5) * 124, ((e.clientY - box.top) / box.height - 0.5) * 73.7]
  bound()
  rate = 9
  stir()
}
if (typeof addEventListener !== 'undefined') {
  addEventListener('pointermove', (e) => {
    if (!held || mode === 'off' || !frame?.isConnected) return
    if (held === 'small') return jump(e)
    const dx = e.clientX - held.x, dy = e.clientY - held.y
    if (!moved && Math.hypot(dx, dy) < 5) return
    moved = true
    frame.classList.add('held')
    if (held.turn) {
      want.yaw = held.yaw - dx * 0.006
      want.tilt = clamp(held.tilt + dy * 0.004, -0.75, 0.7)
      rate = 14
    } else if (held.at) {
      const at = under(e.clientX, e.clientY), mx = held.at.x - at.x, mz = held.at.z - at.z
      want.x += mx
      want.z += mz
      throwing = { x: mx, z: mz, at: performance.now() }
      bound()
      // It sticks to your hand.
      now = { ...want }
    }
    stir()
  })
  addEventListener('pointerup', () => {
    // Let go while it's moving and it carries on a bit.
    if (held && held !== 'small' && !held.turn && moved && mode === 'map' && performance.now() - throwing.at < 60 && !still()) {
      want.x += clamp(throwing.x * 9, -14, 14)
      want.z += clamp(throwing.z * 9, -14, 14)
      bound()
      rate = 4
    }
    held = undefined
    frame?.classList.remove('held')
    stir()
  })
  addEventListener('resize', () => {
    drawn = ''
    stir()
  })
  addEventListener('keydown', (e) => {
    if (mode !== 'map' || trip || !frame?.isConnected || frame.closest('.flying') || e.ctrlKey || e.metaKey || !['+', '=', '-'].includes(e.key)) return
    const box = frame.getBoundingClientRect()
    zoomBy(e.key === '-' ? 1.25 : 0.8, box.left + box.width / 2, box.top + box.height / 2)
  })
  // You've seen it before. Any press and she's there.
  for (const press of ['pointerdown', 'keydown']) addEventListener(press, (e) => {
    // Unless it's the button for stopping early.
    if ((e.target as Element | null)?.closest?.('.passage') || (e as KeyboardEvent).key === 'Tab') return
    if (trip && performance.now() - trip.began > 350) land()
  }, true)
}
export function deepFind(target?: string) {
  if (mode !== 'map' || !home) return false
  want.yaw = Math.round(want.yaw / (Math.PI * 2)) * Math.PI * 2
  want.tilt = 0
  visit(target ?? home, 32)
  return true
}

// Moored, nose towards the middle of things.
let nose = new Vector3(1, 0, 0.25), roll = 0, swell = 1
function dock(id: string) {
  galaxy!.ship.position.set(...berthOf(id))
  nose.set(1, 0.02, 0.35)
  roll = 0
}
export function deepFlight(ui: HTMLElement, { way, from, to }: Flight, done: () => void, reach: (leg: number) => void) {
  if (mode !== 'map' || !galaxy || way.length < 2) return false
  ui.querySelector<HTMLElement>('.aboard')!.inert = true
  const spots = way.map(berthOf), lengths = spots.slice(1).map((b, i) => Math.hypot(...b.map((n, k) => n - spots[i][k]) as Spot))
  const whole = lengths.reduce((a, b) => a + b, 0), first = lengths[0] * from, end = whole - lengths.at(-1)! * (1 - to), far = end - first
  trip = { way: spots, lengths, whole, began: performance.now(), ms: Math.max(Math.min(6800, 1100 + far * 62), lengths.length * 1500), from: first, to: end, trouble: to < 1, done, ended: false, gone: first, leg: 0, reach }
  place(trip, first)
  rate = 2.6
  frame!.classList.add('under-way')
  kept_ = undefined
  home = ''
  stir()
  return true
}
// Somebody's changed their mind. Ease off from however fast she's going and stop at the next one.
export function deepShorten({ way, to }: Flight) {
  const t = trip
  if (!t || way.length === t.way.length) return
  t.way = t.way.slice(0, way.length)
  t.lengths = t.lengths.slice(0, way.length - 1)
  t.whole = t.lengths.reduce((a, b) => a + b, 0)
  const now = performance.now(), k = clamp((now - t.began) / t.ms, 0, 1), speed = ((t.to - t.from) * (k < 0.5 ? 4 * k : 4 * (1 - k))) / t.ms
  t.from = t.gone
  t.to = t.whole - t.lengths.at(-1)! * (1 - to)
  t.trouble = to < 1
  t.began = now
  t.ms = clamp((2 * (t.to - t.from)) / Math.max(speed, 1e-4), 350, 2600)
  t.pulling = true
}
function place(t: NonNullable<typeof trip>, gone: number) {
  let leg = 0
  t.gone = gone
  while (leg < t.lengths.length - 1 && gone > t.lengths[leg]) gone -= t.lengths[leg++]
  if (leg !== t.leg) t.reach((t.leg = leg))
  const at = (f: number): Spot => along(t.way[leg], t.way[leg + 1], f), f = Math.min(1, gone / t.lengths[leg])
  galaxy!.ship.position.set(...at(f))
  v.set(...at(Math.min(1, f + 0.03))).sub(q.set(...at(Math.max(0, f - 0.03)))).normalize()
  return v
}
function land() {
  const t = trip
  if (!t || t.ended) return
  t.ended = true
  trip = undefined
  galaxy?.trouble(0)
  galaxy?.thrust(0)
  t.done()
}
function voyage(ms: number, dt: number) {
  const t = trip!, g = galaxy!, k = clamp((ms - t.began) / t.ms, 0, 1), eased = t.pulling ? 1 - (1 - k) ** 2 : k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
  const ahead = place(t, lerp(t.from, t.to, eased)).clone(), bend = Math.atan2(ahead.x, ahead.z) - Math.atan2(nose.x, nose.z), off = Math.atan2(Math.sin(bend), Math.cos(bend))
  roll += (clamp(-off * 1.6, -0.9, 0.9) - roll) * (1 - Math.exp(-dt * 5))
  nose.lerp(ahead, 1 - Math.exp(-dt * 4)).normalize()
  g.thrust(0.4 + 4 * k * (1 - k))
  // Stay behind her shoulder. Turn the short way round.
  const behind = Math.atan2(-nose.x, -nose.z) + 0.62, p = g.ship.position
  want = { x: p.x + nose.x * 1.6, y: p.y + 0.2, z: p.z + nose.z * 1.6, far: 9 + 3.5 * Math.sin(k * Math.PI), yaw: now.yaw + Math.atan2(Math.sin(behind - now.yaw), Math.cos(behind - now.yaw)), tilt: -0.02 }
  rate = lerp(2.4, 6, Math.min(1, k * 4))
  if (t.trouble && k > 0.72) {
    const s = (k - 0.72) / 0.28
    g.trouble(s * (0.6 + 0.4 * Math.sin(ms * 0.02)))
    want.x += Math.sin(ms * 0.09) * 0.12 * s
    want.y += Math.sin(ms * 0.13) * 0.1 * s
  }
  if (k === 1) land()
}

function stir() {
  stirred = true
  if (mode !== 'off' && !running) running = requestAnimationFrame(tick)
}
function tick(ms: number) {
  running = 0
  const g = galaxy
  if (!g || !frame?.isConnected || mode === 'off') {
    // The page went while she was under way. She's there as far as the rules go.
    if (trip) land()
    last = 0
    return
  }
  const dt = last ? Math.min(0.5, (ms - last) / 1000) : 0.016
  if (!g.ready) {
    // Two bits of painting a frame, and the page fades up when it's done.
    const more = g.work(2)
    if (trip) trip.began = performance.now()
    if (more) {
      last = ms
      running = requestAnimationFrame(tick)
      if (sky) show(ms, 0)
      return
    }
    frame.classList.add('ready')
    stirred = true
  } else if (g.work() || g.ready) frame.classList.add('ready')
  if (still()) {
    now = { ...want }
    if (stirred) show(ms, 0)
    stirred = false
    last = 0
    return
  }
  const was = trip
  if (trip) voyage(ms, dt)
  if (was && !trip) return stir()
  if (last && !pinned && !g.pace(ms - last)) return giveUp(again)
  last = ms
  show(ms, dt)
  running ||= requestAnimationFrame(tick)
}
function show(ms: number, dt: number) {
  const g = galaxy!, k = 1 - Math.exp(-dt * rate)
  for (const name of ['x', 'y', 'z', 'yaw', 'tilt'] as const) now[name] += (want[name] - now[name]) * k
  now.far *= (want.far / now.far) ** k
  if (rate < 3 && mode === 'map' && !trip) rate += dt * 1.6
  const p = mode === 'world' && !still() ? { ...now, yaw: now.yaw + Math.sin(ms * 0.00012) * 0.22 } : now
  if (g.fit(frame!)) drawn = ''
  look(p)
  // She's drawn bigger than she is from far off, or you'd never find her.
  swell += ((trip ? 1.9 : clamp(now.far * 0.052, 0.62, 3.6) * (mode === 'world' ? 0.8 : 1)) - swell) * (dt ? 1 - Math.exp(-dt * 5) : 1)
  const size = swell, ship = g.ship
  ship.scale.setScalar(size)
  if (!trip && home && mode !== 'off') {
    const [x, y, z] = berthOf(home)
    ship.position.set(x - size * 0.34, y + size * 0.16 + (still() ? 0 : Math.sin(ms * 0.0012) * 0.05 * size), z)
  }
  ship.up.set(0, 1, 0)
  q.copy(ship.position).add(nose)
  ship.lookAt(q)
  ship.quaternion.multiply(turnTo.setFromAxisAngle(q.set(0, 0, 1), roll))
  if (!trip) g.thrust(0.05)
  if (g.ready) g.draw(still() ? 9 : ms / 1000, now.far)
  if (sky) pin(p)
}

// Put every name, flag and button where its world is.
function pin(p: Pose) {
  const g = galaxy!, w = frame!.clientWidth, h = frame!.clientHeight
  const key = [p.x, p.y, p.z, p.far, p.yaw, p.tilt].map((n) => n.toFixed(3)).join() + w + 'x' + h + over
  const project = (at: Vector3): [number, number, number] => {
    v.copy(at)
    const d = v.distanceTo(g.camera.position)
    v.project(g.camera)
    return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h, v.z < 1 ? d : -1]
  }
  if (kestrel) {
    const [x, y, d] = project(g.ship.position)
    kestrel.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
    kestrel.style.visibility = d < 0 ? 'hidden' : ''
  }
  if (key === drawn) return
  drawn = key
  const t = clamp(w / (sky!.closest('.one') ? 940 : 1242), 0.8, 1.9) * lerp(0.95, 0.76, clamp((p.far - 30) / 60, 0, 1)), lens = h / 2 / Math.tan(MathUtils.degToRad(21))
  sky!.style.setProperty('--t', t.toFixed(3))
  frame!.classList.toggle('whole', p.far > farthest(wide()) * 0.9)
  const spots = tags.map((tag) => {
    const one = g.globes.get(tag.id)!, [x, y, d] = project(one.at)
    return { tag, one, x, y, d, r: d > 0 ? (one.radius / d) * lens : 0 }
  })
  const taken: number[][] = []
  const clash = (box: number[]) => taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])
  if (kestrel) {
    const [x, y] = project(g.ship.position)
    taken.push([x - 80 * t, y - 40 * t, x + 30 * t, y])
  }
  // The one you're pointing at always gets its name.
  for (const s of [...spots].sort((a, b) => Number(b.tag.id === over) - Number(a.tag.id === over))) {
    const { tag, x, y, d, r } = s, { el } = tag, off = d < 0 || x < -r - 90 || x > w + r + 90 || y < -r - 60 || y > h + r + 60
    const lost = off || spots.some((o) => o !== s && o.d > 0 && o.d < d && Math.hypot(o.x - x, o.y - y) < o.r * 0.92)
    const size = Math.max(34, r * 2)
    el.style.setProperty('--w', size.toFixed(1) + 'px')
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`
    el.style.zIndex = String(tag.id === over ? 900 : Math.max(1, Math.round(400 - d)))
    el.classList.toggle('lost', lost)
    if (lost) continue
    if (!tag.w) {
      tag.w = tag.tags.offsetWidth / t
      tag.h = tag.tags.offsetHeight / t
      tag.fw = tag.flags ? tag.flags.offsetWidth / t : 0
    }
    const top = y + size * 0.44, box = [x - (tag.w * t) / 2, top, x + (tag.w * t) / 2, top + tag.h * t]
    const hush = tag.id !== over && clash(box)
    el.classList.toggle('hush', hush)
    if (!hush) taken.push(box)
    if (tag.flags) taken.push([x - (tag.fw * t) / 2, y - size / 2 - 46 * t, x + (tag.fw * t) / 2, y - size / 2])
  }
  for (const { el, at } of warns) {
    const [x, y, d] = project(at)
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(45deg)`
    el.style.visibility = d < 0 || spots.some((o) => o.d > 0 && Math.hypot(o.x - x, o.y - y) < o.r + 6) || clash([x - 12 * t, y - 12 * t, x + 12 * t, y + 12 * t]) ? 'hidden' : ''
  }
  const seen = frame!.querySelector('.seen')
  if (seen) {
    const box = frame!.getBoundingClientRect(), at = [[0, 0.06], [1, 0.06], [1, 1], [0, 1]].map(([x, y]) => {
      const m = under(box.left + x * box.width, box.top + y * box.height, p)
      return unflat(clamp(m.x, -90, 90), clamp(m.z, -60, 60)).map(Math.round).join(' ')
    })
    seen.setAttribute('d', 'M' + at.join('L') + 'Z')
    look(p)
  }
}
