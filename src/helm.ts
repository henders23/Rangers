import { berth, high, wide, worlds } from './starmap.ts'
import { nextUp, passing, type Flight } from './voyage.ts'
import { deep, deepFind, deepFlight, deepShorten } from './orbit.ts'

// Moving the chart about: drag it, turn the wheel, or press the small one. It stays where you left it
// between pages, and goes along with the ship when she's flying.
const start = 0.8, closest = 1.8
let zoom = start, x = 0, y = 0
let sky: HTMLElement | undefined, frame: HTMLElement, home = ''
let held: { x: number; y: number; left: number; top: number } | 'small' | undefined
let moved = false, gliding = 0
let aim: { zoom: number; x: number; y: number; mx: number; my: number } | undefined

// The chart's drawn for a page 1280 across. Everything on it grows with the window.
const unit = () => frame.clientWidth / (frame.closest('.one') ? 940 : 1242)
const furthest = () => Math.min(frame.clientHeight / high, frame.clientWidth / wide) / unit()
const scale = () => zoom * unit()
// Keep the edges at the edges, or the chart in the middle when there's room round it.
const inside = (n: number, view: number, whole: number) => (whole <= view ? (whole - view) / 2 : Math.max(0, Math.min(whole - view, n)))
const still = () => document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches

function put() {
  if (!sky?.isConnected) return
  zoom = Math.max(furthest(), Math.min(closest, zoom))
  const k = scale()
  x = inside(x, frame.clientWidth, wide * k)
  y = inside(y, frame.clientHeight, high * k)
  sky.style.transform = `translate(${-x}px, ${-y}px) scale(${k})`
  // Names, flags and the ship shrink less than the planets, so they can still be read.
  sky.style.setProperty('--t', String(zoom < 1 ? Math.min(1 / zoom, 2.1) : 1))
  frame.classList.toggle('whole', zoom < furthest() * 1.08)
  const box = { x: Math.max(0, x / k), y: Math.max(0, y / k), width: Math.min(wide, frame.clientWidth / k), height: Math.min(high, frame.clientHeight / k) }
  frame.querySelector('.seen')!.setAttribute('d', `M${box.x} ${box.y}h${box.width}v${box.height}h${-box.width}z`)
}
function towards(px: number, py: number, how: number) {
  const k = scale(), to = [inside(px * k - frame.clientWidth / 2, frame.clientWidth, wide * k), inside(py * k - frame.clientHeight / 2, frame.clientHeight, high * k)]
  x += (to[0] - x) * how
  y += (to[1] - y) * how
  put()
}
function stop() {
  cancelAnimationFrame(gliding)
  aim = undefined
}
function glide(px: number, py: number) {
  stop()
  if (still()) return towards(px, py, 1)
  let n = 0
  const go = () => {
    if (!sky?.isConnected || n++ > 45) return
    towards(px, py, 0.16)
    gliding = requestAnimationFrame(go)
  }
  go()
}
// Whatever's under the pointer stays under the pointer.
function zoomBy(by: number, mx: number, my: number) {
  const k = scale(), to = Math.max(furthest(), Math.min(closest, (aim?.zoom ?? zoom) * by))
  stop()
  aim = { zoom: to, x: (x + mx) / k, y: (y + my) / k, mx, my }
  const go = () => {
    if (!aim || !sky?.isConnected) return
    const near = still() || Math.abs(aim.zoom / zoom - 1) < 0.004
    zoom = near ? aim.zoom : zoom + (aim.zoom - zoom) * 0.28
    x = aim.x * scale() - aim.mx
    y = aim.y * scale() - aim.my
    put()
    if (near) aim = undefined
    else gliding = requestAnimationFrame(go)
  }
  go()
}
export function findShip(ui: HTMLElement, target?: string) {
  if (deepFind(target)) return
  const at = target ?? ui.querySelector<HTMLElement>('.sky')?.dataset.home
  if (at) glide(worlds[at].x, worlds[at].y)
}

// Called every time a page is drawn. Without a chart on it there's nothing to do.
export function helm(ui: HTMLElement, laptop = false) {
  stop()
  held = undefined
  // The real thing if the machine's up to it, or the flat chart if it isn't.
  if (deep(ui, laptop, () => helm(ui, laptop))) {
    sky = undefined
    return
  }
  const next = ui.querySelector<HTMLElement>('.sky')
  sky = next ?? undefined
  if (!sky) return
  frame = sky.parentElement!
  // Look at the ship when she's somewhere new.
  if (sky.dataset.home !== home) {
    home = sky.dataset.home!
    towards(worlds[home].x, worlds[home].y, 1)
  } else put()
  // Point at a planet and the way there lights up.
  const light = (e: Event) => {
    const way = (e.target as Element).closest<HTMLElement>('.planet')?.dataset.way?.split(' ') ?? []
    const lit = new Set(way.slice(1).map((id, i) => [id, way[i]].sort().join('-')))
    for (const line of sky!.querySelectorAll<SVGLineElement>('[data-lane]')) line.classList.toggle('lit', lit.has(line.dataset.lane!))
  }
  if (frame.closest('.flying')) return
  sky.addEventListener('pointerover', light)
  sky.addEventListener('focusin', (e) => {
    light(e)
    const at = (e.target as HTMLElement).dataset.act?.split(':')[1]
    if (at && worlds[at] && (e.target as HTMLElement).matches(':focus-visible')) glide(worlds[at].x, worlds[at].y)
  })
  frame.addEventListener('wheel', (e) => {
    e.preventDefault()
    if (held) return
    const box = frame.getBoundingClientRect(), turn = Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode ? 33 : 1)))
    zoomBy(Math.exp(-turn * 0.0018), e.clientX - box.left, e.clientY - box.top)
  }, { passive: false })
  frame.addEventListener('pointerdown', (e) => {
    moved = false
    if (e.button || (e.target as Element).closest('.find')) return
    stop()
    if ((e.target as Element).closest('.small')) {
      held = 'small'
      jump(e)
    } else held = { x: e.clientX, y: e.clientY, left: x, top: y }
  })
  // Letting go at the end of a drag isn't a press.
  frame.addEventListener('click', (e) => {
    if (moved) e.stopPropagation()
    moved = false
  }, true)
  frame.addEventListener('dragstart', (e) => e.preventDefault())
}
function jump(e: PointerEvent) {
  const box = frame.querySelector('.small')!.getBoundingClientRect(), k = scale()
  x = ((e.clientX - box.left) / box.width) * wide * k - frame.clientWidth / 2
  y = ((e.clientY - box.top) / box.height) * high * k - frame.clientHeight / 2
  put()
}
addEventListener('pointermove', (e) => {
  if (!held || !sky?.isConnected) return
  if (held === 'small') return jump(e)
  const dx = e.clientX - held.x, dy = e.clientY - held.y
  if (!moved && Math.hypot(dx, dy) < 5) return
  moved = true
  frame.classList.add('held')
  x = held.left - dx
  y = held.top - dy
  put()
})
addEventListener('pointerup', () => {
  held = undefined
  if (sky) frame.classList.remove('held')
})
addEventListener('resize', put)
addEventListener('keydown', (e) => {
  if (!sky?.isConnected || frame.closest('.flying') || e.ctrlKey || e.metaKey || !['+', '=', '-'].includes(e.key)) return
  zoomBy(e.key === '-' ? 0.8 : 1.25, frame.clientWidth / 2, frame.clientHeight / 2)
})

// The trip along the bottom of the page: where she's been, where she's going, and a way to stop early.
export type Orders = { pass: (lane: number) => void; stop: (lane: number) => boolean }
function passage(ui: HTMLElement, flight: Flight, orders: Orders) {
  const whole = [...flight.way, ...flight.rest], bar = document.createElement('div')
  let lane = 0, over = false
  bar.className = 'passage'
  bar.innerHTML = `<ol>${whole.map((id) => `<li>${worlds[id].name}</li>`).join('')}</ol><button type="button" class="plain"></button>`
  const list = [...bar.querySelectorAll('li')], button = bar.querySelector('button')!
  const show = () => {
    const last = over ? flight.way.length - 1 : whole.length - 1
    list.forEach((li, i) => {
      li.className = i <= lane ? 'been' : i === lane + 1 ? 'next' : ''
      li.hidden = i > last
    })
    button.hidden = !over && !passing(flight, lane)
    button.disabled = over
    button.textContent = (over ? 'Putting in at ' : 'Put in at ') + worlds[nextUp(flight, lane)].name
  }
  button.addEventListener('click', () => {
    if (over || !orders.stop(lane)) return
    over = true
    deepShorten(flight)
    show()
  })
  show()
  // Nowhere to stop on the way to next door.
  if (whole.length > 2) ui.append(bar)
  return {
    reach(next: number) {
      if (next === lane) return
      lane = next
      orders.pass(lane)
      show()
    },
    done: () => bar.remove(),
  }
}

// Fly her a lane at a time, with the chart keeping up. She's seen from above, so she just turns to face the way she's going.
export function flying(ui: HTMLElement, flight: Flight, land: () => void, orders: Orders) {
  const { way, from } = flight, bar = passage(ui, flight, orders), done = () => {
    bar.done()
    land()
  }
  if (deepFlight(ui, flight, done, bar.reach)) return
  const ship = ui.querySelector<HTMLElement>('.kestrel')
  if (!ship || way.length < 2) return done()
  ui.querySelector<HTMLElement>('.aboard')!.inert = true
  ship.classList.add('under-way')
  const spots = way.map((id) => worlds[id])
  let leg = 0, began = 0
  let [px, py] = berth(way[0]), heading = 0
  const tick = (now: number) => {
    // Somebody's turned the page. She's already there as far as the rules go.
    if (!ship.isConnected) return done()
    began ||= now
    const a = spots[leg], b = spots[leg + 1], first = leg ? 0 : from, end = flight.way.length - 2, final = leg === end ? flight.to : 1
    const far = Math.hypot(b.x - a.x, b.y - a.y), k = Math.min(1, (now - began) / ((260 + far * 1.7) * (final - first))), f = first + (final - first) * k
    const sx = a.x + (b.x - a.x) * f, sy = a.y + (b.y - a.y) * f
    // Ease off the berth and into each turn.
    px += (sx - px) * (leg || from ? 1 : Math.min(1, k * 4))
    py += (sy - py) * (leg || from ? 1 : Math.min(1, k * 4))
    const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90, off = ((turn - heading + 540) % 360) - 180
    heading += off * (from && !leg && began === now ? 1 : 0.18)
    ship.style.left = px + 'px'
    ship.style.top = py + 'px'
    ship.style.setProperty('--turn', heading + 'deg')
    towards(px, py, 0.08)
    if (k === 1) {
      leg++
      began = now
      if (leg > end) return void setTimeout(done, 250)
      bar.reach(leg)
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
