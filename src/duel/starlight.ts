import { drift, tilt } from './battlefield.ts'
import { glow, noiseSource } from './damage.ts'
import type { Shift } from './weight.ts'
import { every, flash, lit, lock, parting, type Star } from '../star.ts'

// The fight beside the pulsar. Same page and same ships as any other, but the light comes and goes:
// the black ship's an outline until the beam comes round, and then everything's as bright as paper.
// In the second half the camera pulls back, and it goes over the top of you.
const tau = Math.PI * 2
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (n: number) => n * n * (3 - 2 * n)
const layer = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h })
// Where the star is on the page, in each half of the fight.
const chased: Shift = [512, 112], hiding: Shift = [1070, 118]

// How much of the light there is. It takes a moment to arrive, and longer to go.
export function brightness(s: Star) {
  const long = s.state === 'away' || s.state === 'gone' ? parting : flash
  if (lit(s)) return ease(Math.min(clamp((long - s.light) / 0.3), clamp(s.light / 0.6)))
  return 0
}
// Which way the beam's pointing. A quarter turn is straight at you.
const bearing = (s: Star) => Math.PI / 2 + (Math.PI * ((lit(s) ? flash - Math.min(flash, s.light) : every - s.next) - flash / 2)) / every

function night(c: CanvasRenderingContext2D) {
  const rand = noiseSource(77)
  c.fillStyle = '#05070f'
  c.fillRect(0, 0, 1280, 720)
  c.globalCompositeOperation = 'lighter'
  // What's left of the star before this one: a torn ring, blown out from the middle.
  for (let i = 0; i < 1500; i++) {
    const a = rand() * tau, r = 330 + (rand() + rand() - 1) * 150 + 70 * Math.sin(a * 3 + 1), x = 640 + Math.cos(a) * r * 1.75, y = 250 + Math.sin(a) * r * 0.95, d = 6 + rand() ** 2 * 74
    const g = c.createRadialGradient(x, y, 0, x, y, d)
    g.addColorStop(0, rand() < 0.55 ? '#1d4a6420' : rand() < 0.5 ? '#6a2b1d1c' : '#3b2b631a')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(x - d, y - d, d * 2, d * 2)
  }
  for (let i = 0; i < 1500; i++) {
    c.globalAlpha = 0.15 + rand() * 0.6
    c.fillStyle = rand() < 0.3 ? '#ffdeb8' : '#cfe6ff'
    const r = 0.4 + rand() ** 9 * 1.5
    c.fillRect(rand() * 1280, rand() * 720, r * 1.5, r * 1.5)
  }
}
// The same place with the light on it. Pale paper, and ink running away from the star.
function noon(c: CanvasRenderingContext2D, [x, y]: Shift) {
  const rand = noiseSource(4)
  const g = c.createRadialGradient(x, y, 10, x, y, 1150)
  for (const [at, col] of [[0, '#ffffff'], [0.16, '#f4fbff'], [0.5, '#c4e2ee'], [1, '#7fb0c6']] as const) g.addColorStop(at, col)
  c.fillStyle = g
  c.fillRect(0, 0, 1280, 720)
  c.fillStyle = '#0d1420'
  for (let i = 0; i < 230; i++) {
    const a = rand() * tau, from = 190 + rand() * 520, long = 130 + rand() * 560, w = 0.0008 + rand() ** 3 * 0.0055
    c.globalAlpha = 0.25 + rand() * 0.55
    c.beginPath()
    c.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from)
    c.lineTo(x + Math.cos(a - w) * (from + long), y + Math.sin(a - w) * (from + long))
    c.lineTo(x + Math.cos(a + w) * (from + long), y + Math.sin(a + w) * (from + long))
    c.fill()
  }
}
const plate = (paint: (c: CanvasRenderingContext2D) => void) => {
  const p = layer(1920, 1080), c = p.getContext('2d')!
  c.scale(1.5, 1.5)
  paint(c)
  return p
}
// One ship cut out of the page they're drawn on, three ways: as she is, in the dark with the light
// catching one edge, and as solid ink.
type Cut = { ship: HTMLCanvasElement; dark: HTMLCanvasElement; ink: HTMLCanvasElement }
function cut(sheet: HTMLCanvasElement, side: number, rim: string, from: Shift): Cut {
  const w = sheet.width / 2, h = sheet.height
  const ship = layer(w, h), dark = layer(w, h), ink = layer(w, h), edge = layer(w, h)
  const draw = (p: HTMLCanvasElement) => {
    const c = p.getContext('2d')!
    c.drawImage(sheet, w * side, 0, w, h, 0, 0, w, h)
    return c
  }
  // Each half of the page has the other ship's bow in the corner.
  const c = ship.getContext('2d')!, k = sheet.width / 1280
  c.beginPath()
  c.moveTo((301 - 640 * side) * k, 0)
  c.lineTo((1021 - 640 * side) * k, h)
  c.lineTo(side ? w * 2 : -w, h)
  c.lineTo(side ? w * 2 : -w, 0)
  c.clip()
  draw(ship)
  const solid = (p: HTMLCanvasElement, col: string) => {
    const q = p.getContext('2d')!
    q.globalCompositeOperation = 'source-over'
    q.drawImage(hard, 0, 0)
    q.globalCompositeOperation = 'source-in'
    q.fillStyle = col
    q.fillRect(0, 0, w, h)
    return q
  }
  // The glow round the engines isn't part of the ship once everything's off.
  const hard = layer(w, h), firm = hard.getContext('2d')!
  firm.drawImage(ship, 0, 0)
  firm.globalCompositeOperation = 'destination-in'
  for (let i = 0; i < 3; i++) firm.drawImage(hard, 0, 0)
  solid(ink, '#04060c')
  const e = solid(edge, rim)
  e.globalCompositeOperation = 'destination-out'
  e.drawImage(ink, from[0] * k, from[1] * k)
  const d = solid(dark, '#070a14')
  d.globalCompositeOperation = 'source-atop'
  // Enough of the plating to know it's there.
  d.globalAlpha = 0.13
  d.drawImage(ship, 0, 0)
  d.globalAlpha = 1
  d.drawImage(edge, 0, 0)
  return { ship, dark, ink }
}

const width = (s: Star) => (s.state === 'hunted' ? 13 + 15 * s.gone : 26 + 62 * clamp(s.state === 'dark' || s.state === 'found' ? s.gone : 1))
export const underStar = (s: Star): Shift => (s.state === 'hunted' ? [chased[0] + 20, chased[1] + width(s) + 13] : [hiding[0], hiding[1] + width(s) + 16])
export function starStage(output: HTMLCanvasElement, s: Star) {
  const c = output.getContext('2d', { alpha: false })!
  const sky = plate(night), day = [chased, hiding].map((at) => plate((p) => noon(p, at)))
  const dots = layer(3, 3), dot = dots.getContext('2d')!
  dot.fillStyle = '#080a1340'
  dot.arc(1.5, 1.5, 1, 0, tau)
  dot.fill()
  let kestrel: Cut | undefined, glass: Cut | undefined, eye: Shift = [907, 245]
  let previous = '', scale = 0, struck = -9, hull = -1

  function star([x, y]: Shift, size: number, bright: number) {
    const a = bearing(s), reach = Math.cos(a), toward = Math.abs(Math.sin(a))
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.translate(x, y)
    // Two beams, one each way. Pointing at you they're short and very wide.
    for (const way of [1, -1]) {
      c.save()
      c.rotate(way * reach < 0 ? Math.PI - 0.24 : -0.24)
      const long = 1500 * Math.abs(reach) + 60, wide = size * 0.35 + 46 * toward + long * 0.055
      const g = c.createLinearGradient(0, 0, long, 0)
      const strong = 0.5 + 0.5 * toward
      g.addColorStop(0, `rgba(214,244,255,${0.75 * strong})`)
      g.addColorStop(0.3, `rgba(120,205,240,${0.26 * strong})`)
      g.addColorStop(1, 'rgba(60,130,200,0)')
      c.fillStyle = g
      c.beginPath()
      c.moveTo(0, -size * 0.3)
      c.lineTo(long, -wide)
      c.lineTo(long, wide)
      c.lineTo(0, size * 0.3)
      c.fill()
      c.restore()
    }
    glow(c, size * (5 + 9 * bright), ['#ffffff', '#a8e6ffb0', '#3d9fd040', '#1558a000'])
    c.restore()
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(x, y, size, 0, tau)
    c.fill()
    c.strokeStyle = '#0b1220'
    c.lineWidth = 2.5
    c.stroke()
  }
  // One of the cut-outs, in the place it had on the page.
  function put(img: HTMLCanvasElement, side: number, alpha: number) {
    if (alpha <= 0) return
    c.globalAlpha = alpha
    c.drawImage(img, 640 * side, 0, 640, 720)
    c.globalAlpha = 1
  }
  function chase(shifts: Shift[], angles: number[], scars: HTMLCanvasElement, time: number, light: number, lost: number, shattered: boolean, dim: number) {
    c.drawImage(sky, 0, 0, 1280, 720)
    c.globalAlpha = light
    if (light) c.drawImage(day[0], 0, 0, 1280, 720)
    c.globalAlpha = 1
    drift(c, time)
    star(chased, s.state === 'hunted' ? width(s) : 28, light)
    for (const side of [0, 1]) {
      const p = side ? glass : kestrel
      if (!p || (shattered && lost === side)) continue
      c.save()
      c.translate(...shifts[side])
      tilt(c, side, angles[side])
      const shown = side === lost ? 1 - dim : 1
      put(p.ship, side, shown)
      const half = scars.width / 2
      c.globalAlpha = shown
      c.drawImage(scars, half * side, 0, half, scars.height, 640 * side, 0, 640, 720)
      c.globalAlpha = 1
      // Black on black, till the light comes round.
      if (side && lost < 0) {
        put(p.dark, 1, 1 - light)
        c.globalCompositeOperation = 'lighter'
        c.translate(...eye)
        c.globalAlpha = (1 - light) * (0.55 + 0.25 * Math.sin(time * 3))
        glow(c, 34, ['#ffd9e6', '#ff3b5aa0', '#a0103000'])
      } else if (!side && light) {
        c.globalCompositeOperation = 'lighter'
        put(p.ship, 0, light * 0.3)
      }
      c.restore()
    }
  }
  function rings(x: number, y: number, time: number, strength: number, colour: string, size: number) {
    if (strength <= 0.02) return
    c.strokeStyle = colour
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.55 + i / 4) % 1
      c.globalAlpha = strength * (1 - p) ** 1.5
      c.lineWidth = 1.5 + 5 * strength * (1 - p)
      c.beginPath()
      c.ellipse(x, y, 40 + size * p, (40 + size * p) * 0.6, 0.5, 0, tau)
      c.stroke()
    }
    c.globalAlpha = 1
  }
  function hide(time: number, light: number, hp: number) {
    const found = s.state === 'found', over = s.state === 'away' || s.state === 'gone'
    if (hull >= 0 && hp < hull - 1) struck = time
    hull = hp
    const age = time - struck, shake = age < 1 ? 13 * (1 - age) * Math.sin(age * 46) : 0
    c.drawImage(sky, 0, 0, 1280, 720)
    c.save()
    c.translate(shake * 0.4, shake)
    if (light) {
      c.globalAlpha = light
      c.drawImage(day[1], 0, -20, 1280, 760)
      c.globalAlpha = 1
    }
    drift(c, time)
    star(hiding, width(s), light)

    // Us, small, with everything off. The page pulls back to it when the lights go.
    const back = ease(clamp(s.clock / 1.1))
    const kx = 340 + 225 * back + (s.burn ? Math.sin(time * 21) * 0.8 : 0), ky = 316 + 124 * back + Math.sin(time * 0.7) * 4, k = 1 - 0.3 * back
    c.save()
    c.translate(kx, ky)
    c.scale(k, k)
    c.translate(-340, -316)
    if (s.burn || over) {
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.translate(105, 180)
      c.rotate(0.5)
      c.scale(1.7, 0.7)
      glow(c, 105 + 10 * Math.sin(time * 27), ['#f2ffff', '#62d2ff', '#1577ff50', '#0a3cff00'])
      c.restore()
    }
    if (kestrel) {
      put(kestrel.ship, 0, 1 - back)
      put(kestrel.dark, 0, clamp(back * 1.6))
      put(kestrel.ink, 0, light * 0.75)
    }
    c.restore()
    const loud = found ? 1 : s.noise
    if (!lit(s) && !over) rings(kx, ky, time, (s.burn || s.kettle === 'whistling' ? 0.3 : 0) + loud * 0.55 * Number(s.burn || s.kettle === 'whistling' || found), s.kettle === 'whistling' ? '#ffca56' : '#9be3ff', 330)

    // It, very large. Once each way across, straight over the top.
    const turn = (s.clock + 1) / 12, f = turn % 1, way = Math.floor(turn) % 2 ? -1 : 1
    let gx = 640 + way * (f - 0.5) * 2350, gy = 205 + 22 * Math.sin(time * 0.5), g = 1.75
    let gone = 0
    if (over) {
      gone = lit(s) ? ease(clamp((parting - s.light) / (parting * 0.72))) : s.state === 'gone' ? 1 : 0
      gx += (hiding[0] - gx) * gone
      gy += (hiding[1] - gy) * gone
      g *= 1 - 0.97 * gone
    }
    if (found) {
      // It stops what it was doing.
      const turned = ease(clamp(1 - 0.35 * f))
      gx += (640 + way * 210 - gx) * 0.8 * turned
    }
    const nose: Shift = [gx - way * 60 * g, gy + 62 * g]
    if (!over && !light) {
      // Feeling about for you.
      const aim = Math.atan2(ky - nose[1], kx - nose[0]), sweep = Math.PI / 2 + Math.sin(time * 0.62) * 0.62
      const to = found ? aim : sweep + (aim - sweep) * clamp(s.noise * 1.15)
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.translate(...nose)
      c.rotate(to)
      const long = 720, wide = found ? 38 : 105 - 40 * s.noise
      const beam = c.createLinearGradient(0, 0, long, 0), strong = found ? 0.75 : 0.2 + 0.3 * s.noise
      beam.addColorStop(0, `rgba(255,90,110,${strong})`)
      beam.addColorStop(1, 'rgba(190,20,60,0)')
      c.fillStyle = beam
      c.beginPath()
      c.moveTo(0, -5)
      c.lineTo(long, -wide)
      c.lineTo(long, wide)
      c.lineTo(0, 5)
      c.fill()
      c.restore()
    }
    if (glass && back > 0) {
      c.save()
      c.globalAlpha = back
      c.translate(gx, gy)
      c.scale(g * way, g)
      c.translate(-eye0[0], -eye0[1])
      const shown = back * clamp((1 - gone) * 12)
      put(glass.dark, 1, shown)
      put(glass.ink, 1, shown * light)
      c.globalCompositeOperation = 'lighter'
      c.translate(...eye)
      c.globalAlpha = shown * (1 - light) * (0.6 + 0.3 * Math.sin(time * 3))
      glow(c, 30 + 22 * s.noise, ['#ffd9e6', '#ff3b5aa0', '#a0103000'])
      c.restore()
    }
    if (found) {
      const ready = clamp(charge)
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.translate(...nose)
      glow(c, 24 + 90 * ready, ['#fff', '#ff5a78c0', '#a0103000'])
      c.restore()
    }
    if (age < 0.9) {
      c.save()
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha = 1 - age / 0.9
      c.strokeStyle = '#ffd2da'
      c.lineWidth = 16 * (1 - age / 0.9)
      if (age < 0.35) {
        c.beginPath()
        c.moveTo(...nose)
        c.lineTo(kx, ky)
        c.stroke()
      }
      c.translate(kx, ky)
      glow(c, 90 + 170 * age, ['#fff', '#ffb45ad0', '#ff4a2060', '#80100000'])
      c.restore()
    }
    c.restore()
  }
  const eye0: Shift = [907, 245]
  let charge = 0, hp = 0
  function print(split: boolean) {
    c.fillStyle = c.createPattern(dots, 'repeat')!
    c.fillRect(0, 0, 1280, 720)
    if (!split) return
    c.save()
    c.translate(301, 0)
    c.rotate(-Math.PI / 4)
    c.fillStyle = '#050609'
    c.fillRect(-10, -18, 20, 1060)
    c.fillStyle = '#f1e8d5'
    c.fillRect(-6, -18, 12, 1060)
    c.restore()
  }
  return {
    // How long the big one's got left to load, and what it would be hitting.
    aim(left: number, ours: number) { charge = 1 - left / lock; hp = ours },
    draw(_levels: number[], shifts: Shift[], angles: number[], time: number, scars: HTMLCanvasElement, lost = -1, shattered = false, dim = 0, _entry = -1) {
      if (!kestrel) return
      const next = Math.min(1.5, Math.max(1, devicePixelRatio * Math.min(innerWidth / 1280, innerHeight / 720)))
      if (next !== scale) {
        scale = next
        output.width = Math.round(1280 * scale)
        output.height = Math.round(720 * scale)
        previous = ''
      }
      const key = [time.toFixed(3), shifts, angles, lost, shattered, dim, s.state, s.burn, s.kettle, s.light].join('/')
      if (key === previous) return
      previous = key
      c.setTransform(output.width / 1280, 0, 0, output.height / 720, 0, 0)
      const split = s.state === 'hunted' || lost >= 0
      if (split) chase(shifts, angles, scars, time, brightness(s), lost, shattered, dim)
      else hide(time, brightness(s), hp)
      print(split)
    },
    invalidate() { previous = '' },
    contact(sheet: HTMLCanvasElement, bridge?: Shift) {
      kestrel = cut(sheet, 0, '#8fd4ee', [-2, 2])
      glass = cut(sheet, 1, '#5f8fae', [2, 2])
      if (bridge) eye = bridge
      previous = ''
    },
  }
}
