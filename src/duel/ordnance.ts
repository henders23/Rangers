import { railCharge, travel } from './weight.ts'
import { arsenal, type Shot } from './combat.ts'
import { glow } from './damage.ts'

type Context = CanvasRenderingContext2D
// Draw in a local frame along the line of fire. Each trail terminates on the
// hardpoint, even when a projectile is moving laterally during its flight.
export function tracer(c: Context, shot: Shot, x: number, y: number, a: number, b: number, t: number, still = false) {
  if (t < 0) return
  const color = shot.heavy ? '#ff9a36' : arsenal[shot.slot].color
  const distance = Math.hypot(a - x, b - y),
    u = travel(shot.slot, t)
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(b - y, a - x))
  function ray(from: number, dy: number, to: number, end: number, width: number) {
    c.beginPath()
    c.moveTo(from, dy)
    c.lineTo(to, end)
    const alpha = c.globalAlpha
    c.strokeStyle = color
    c.globalAlpha = alpha * 0.16
    c.lineWidth = width * 3.4
    c.stroke()
    c.globalAlpha = alpha
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
    c.strokeStyle = '#fff6dd'
    c.lineWidth = width * 0.32
    c.stroke()
  }
  if (shot.slot === 0 && t < railCharge) {
    const charge = t / railCharge
    c.globalAlpha = charge
    glow(c, 18 + charge * (shot.heavy ? 60 : 44), ['#fff', shot.heavy ? '#ff972399' : '#76bcff99', '#1d6dff00'])
    if (!still) for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4)
      ray(60 - charge * 42, 0, 8, 0, 1.5)
    }
    c.restore()
    return
  }
  if (!still && u < 0.35) {
    c.save()
    c.globalAlpha = 1 - u / 0.35
    c.scale(shot.slot === 0 ? 3.2 : 1.8, 1)
    glow(c, 42, ['white', color, '#ff8c1400'])
    c.restore()
  }
  const pos = distance * u

  if (shot.slot === 0) {
    const from = Math.max(0, pos - 240)
    ray(from, 0, pos, 0, shot.heavy ? 14 : 8)
    if (!still) {
      c.save()
      c.globalAlpha = (1 - u) ** 2
      c.scale(1, 0.28)
      glow(c, 155, ['#fffce4', '#ffc05b99', '#ff612000'])
      c.restore()
    }
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.ellipse(pos - i * 28, 0, 3, 7 + i, 0, 0, Math.PI * 2)
      c.globalAlpha = 0.72 - i * 0.14
      c.strokeStyle = color
      c.lineWidth = 2
      c.stroke()
    }
  } else if (shot.slot === 1) {
    for (let i = 0; i < 17; i++) {
      const delay = (i % 4) * 0.09
      if (u < delay) continue
      const p = distance * (u - delay) / (1 - delay)
      const off = Math.sin(i * 19.76) * Math.sin(u * Math.PI) * 43
      ray(p - 9 - (i % 7) * 4, off, p, off * 0.94, 2.5)
    }
  } else if (shot.slot === 2) {
    const at = (f: number) => -Math.sin(Math.PI * f) * 72
    for (let j = 20; j >= 1; j--) {
      const f = u - j * 0.013
      if (f < 0.07) continue
      c.globalAlpha = 0.36 - j * 0.017
      c.fillStyle = '#f4bc90'
      c.beginPath()
      c.arc(distance * f, at(f) + Math.sin(j) * 2, 4 + j * 0.54, 0, Math.PI * 2)
      c.fill()
    }
    c.globalAlpha = 1
    c.translate(pos, at(u))
    c.rotate(Math.atan2(-226 * Math.cos(u * Math.PI), distance))
    if (shot.heavy) c.scale(1.32, 1.65)
    if (u > 0.07) {
      ray(-26 - 52 * u, 0, 0, 0, 8)
      glow(c, 25, ['white', '#ffb048dd', '#ff460000'])
    }
    c.fillStyle = '#f8e6cb'
    c.fillRect(0, -4, 20, 8)
    if (shot.heavy) {
      c.fillStyle = '#392f28'
      c.fillRect(4, -4, 3, 8)
      c.fillRect(11, -4, 3, 8)
    }
    c.fillStyle = '#ff4421'
    c.beginPath()
    c.moveTo(20, -4)
    c.lineTo(32, 0)
    c.lineTo(20, 4)
    c.fill()
  } else {
    if (!still) {
      c.save()
      c.globalAlpha = 1 - u
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 1; i <= 36; i++)
        c.lineTo(pos * i / 36, Math.sin(i * 14 + u * 29) * 14 * Math.sin(i * Math.PI / 36))
      c.strokeStyle = color
      c.lineWidth = 3
      c.stroke()
      c.restore()
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.moveTo(pos, 0)
      for (let i = 1; i < 22; i++)
        c.lineTo(pos - i * 6, Math.sin(i * 6.96 + j * 26 + u * 65) * (5 + j * 5) + Math.cos(i * 9.4) * 6)
      c.globalAlpha = 1 - j * 0.27
      c.strokeStyle = j ? color : '#fff'
      c.lineWidth = 2
      c.stroke()
    }
    c.translate(pos, 0)
    c.globalAlpha = 1
    glow(c, 30, ['white', '#6cfaff', '#0088ff00'])
  }
  c.restore()
}

// Separate contact with the field from a plate being punched out. The
// flash dies first, followed by a line of flak hits and cooling fragments.
export function impact(c: Context, x: number, y: number, slot: number, breach: boolean, age: number, still: boolean) {
  c.save()
  c.translate(x,y)
  const color = breach ? arsenal[slot].color : '#67dfff'
  const count = slot === 1 && !still ? 7 : 1
  for (let i = 0; i < count; i++) {
    const t = (age - i * 0.048) / (count === 1 ? 0.46 : 0.22)
    if (t < 0 || t >= 1) continue
    c.save()
    if (i) c.translate(i * 10 - 28, Math.sin(i * 7.2) * 20)
    c.globalAlpha = (1 - t) ** 2 * (still ? 0.35 : 1)
    glow(c, count > 1 ? 44 : slot === 2 ? 150 : 105, ['white', color, color + '00'])
    if (!still) {
      c.rotate(0.52)
      c.strokeStyle = color
      c.lineWidth = 4 - 3 * t
      const r = (count > 1 ? 40 : 145) * Math.sqrt(t)
      c.beginPath()
      c.ellipse(0, 0, r, r * (breach ? 0.38 : 0.75), 0, 0, Math.PI * 2)
      c.stroke()
    }
    c.restore()
  }
  if (breach && !still) {
    c.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 30; i++) {
      const t = age / (i % 3 ? 0.55 : 1.45)
      if (t >= 1) continue
      c.save()
      c.rotate(i * 2.4)
      c.translate(10 + t * (50 + i % 9 * 17), 0)
      c.globalAlpha = 1 - t
      if (i % 3) {
        c.fillStyle = i % 2 ? '#fff4cb' : '#ff9d42'
        c.fillRect(-16 * (1-t), 0, 17 * (1-t), 2)
      } else {
        c.rotate(i + t * 6)
        c.scale(1, Math.cos(t * 9 + i))
        c.fillStyle = '#1d2026'
        c.fillRect(-6,-3,12,6)
        c.fillStyle = t < 0.4 ? '#ffb565' : '#989ea2'
        c.fillRect(-6,-3,12,2)
      }
      c.restore()
    }
  }
  c.restore()
}
