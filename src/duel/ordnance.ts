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
  c.shadowColor = color
  c.shadowBlur = 10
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

// A stereo transient, mechanical report and a different pitch contour per gun.
export function report(ctx: AudioContext, bus: AudioNode, slot: number, enemy: boolean, hit: boolean, shield: boolean) {
  const pan = ctx.createStereoPanner()
  pan.pan.value = (enemy === hit ? -1 : 1) * 0.52
  pan.connect(bus)
  const now = ctx.currentTime
  function layer(offset: number, duration: number, hz: number, end: number, level: number, wave: OscillatorType | 'noise') {
    const start = now + offset
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    gain.connect(pan)
    if (wave === 'noise') {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const source = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter()
      source.buffer = buffer
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(hz, start)
      filter.frequency.exponentialRampToValueAtTime(end, start + duration)
      source.connect(filter).connect(gain)
      source.start(start)
    } else {
      const osc = ctx.createOscillator()
      osc.type = wave
      osc.frequency.setValueAtTime(hz, start)
      osc.frequency.exponentialRampToValueAtTime(end, start + duration)
      osc.connect(gain)
      osc.start(start)
      osc.stop(start + duration)
    }
  }
  if (hit) {
    layer(0, 0.42, shield ? 960 : 170, shield ? 252 : 39, 0.16, 'sine')
    layer(0, 0.53, shield ? 3400 : 2400, 120, 0.26, 'noise')
    if (shield) layer(0.055, 0.55, 1200, 508, 0.06, 'triangle')
  } else if (slot === 0) {
    layer(0, 0.16, 196, 1550, 0.09, 'triangle')
    layer(0.045, 0.9, 146, 24, 0.3, 'sine')
    layer(0.04, 0.7, 8700, 96, 0.42, 'noise')
  } else if (slot === 1) {
    for (let i = 0; i < 4; i++) {
      layer(i * 0.052, 0.19, 5300, 240, 0.3, 'noise')
      layer(i * 0.052, 0.27, 200 - i * 15, 50, 0.16, 'triangle')
    }
  } else if (slot === 2) {
    layer(0, 0.33, 96, 28, 0.26, 'sine')
    layer(0, 0.97, 990, 5900, 0.46, 'noise')
    layer(0.08, 0.75, 130, 580, 0.09, 'triangle')
  } else {
    layer(0, 0.6, 1750, 76, 0.13, 'triangle')
    layer(0.036, 0.5, 2010, 112, 0.12, 'sine')
    layer(0, 0.52, 9300, 1450, 0.13, 'noise')
  }
}
