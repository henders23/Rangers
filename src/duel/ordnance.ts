import { arsenal, type Shot } from './combat.ts'
import { glow } from './damage.ts'

type Context = CanvasRenderingContext2D
// Draw in a local frame along the line of fire. Each trail terminates on the
// hardpoint, even when a projectile is moving laterally during its flight.
export function tracer(c: Context, shot: Shot, x: number, y: number, a: number, b: number, t: number) {
  const color = arsenal[shot.slot].color
  const distance = Math.hypot(a - x, b - y),
    u = Math.min(1, Math.max(0, t))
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
  if (u < 0.35) {
    c.save()
    c.globalAlpha = 1 - u / 0.35
    c.scale(1.8, 1)
    glow(c, 42, ['white', color, '#ff8c1400'])
    c.restore()
  }
  const pos = distance * u

  if (shot.slot === 0) {
    const from = Math.max(0, pos - 240)
    ray(from, 0, pos, 0, 5)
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
      const p = pos - Math.sin(Math.PI * u) * (i % 5) * 15
      const off = Math.sin(i * 19.76) * Math.sin(u * Math.PI) * 43
      ray(p - 9 - (i % 7) * 4, off, p, off * 0.94, 2.5)
    }
  } else if (shot.slot === 2) {
    const at = (f: number) => -Math.sin(Math.PI * f) * 72
    for (let j = 20; j >= 1; j--) {
      const f = u - j * 0.013
      if (f < 0) continue
      c.globalAlpha = 0.36 - j * 0.017
      c.fillStyle = '#f4bc90'
      c.beginPath()
      c.arc(distance * f, at(f) + Math.sin(j) * 2, 4 + j * 0.54, 0, Math.PI * 2)
      c.fill()
    }
    c.globalAlpha = 1
    c.translate(pos, at(u))
    c.rotate(Math.atan2(-226 * Math.cos(u * Math.PI), distance))
    ray(-44, 0, 0, 0, 7)
    c.fillStyle = '#f8e6cb'
    c.fillRect(0, -4, 20, 8)
    c.fillStyle = '#ff4421'
    c.beginPath()
    c.moveTo(20, -4)
    c.lineTo(32, 0)
    c.lineTo(20, 4)
    c.fill()
  } else {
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
