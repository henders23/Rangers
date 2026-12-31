import { railCharge, travel } from './weight.ts'
import { fire } from './art.ts'
import { arsenal, type Shot } from './combat.ts'
import { glow } from './damage.ts'

type Context = CanvasRenderingContext2D
// Draw in a local frame along the line of fire. Each trail terminates on the
// hardpoint, even when a projectile is moving laterally during its flight.
export function tracer(c: Context, shot: Shot, x: number, y: number, a: number, b: number, t: number, still = false) {
  if (t < 0) return
  const color = fire[shot.gun ?? 0] ?? (shot.heavy ? '#ff9a36' : arsenal[shot.slot].color)
  // What makes one gun on a mount different from the next.
  const needle = shot.gun === 1, quick = shot.gun === 8, auto = shot.gun === 9, scatter = shot.gun === 10, swarm = shot.gun === 11, ferret = shot.gun === 12, stasis = shot.gun === 13, leech = shot.gun === 14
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
  // Carrier craft peel away after releasing their payload. The formation
  // represents one salvo, with one hit and the usual dodge window.
  if (shot.formation === 'Fighters' || shot.formation === 'Bombers') {
    const bomber = shot.formation === 'Bombers'
    const approach = Math.min(1, t / 0.7)
    const peel = 1 - (1-approach)**2
    const away = Math.max(0,(t-0.7)/0.3)
    for (const wing of [-1,0,1]) {
      const lead = distance*0.64 - Math.abs(wing)*31
      const offset = wing*(bomber ? 39 : 31)
      if (t >= 0.65) {
        const f = (t-0.65)/0.35
        ray(lead+(distance-lead)*f,offset*(1-f),lead+(distance-lead)*f-22,offset*(1-f),bomber ? 6 : 3)
      }
      c.save()
      c.translate(lead*peel + away*30, offset*peel)
      if (!still) {
        c.translate(0,(wing || 1)*away*away*85)
        c.rotate((wing || 1)*away*1.9)
      }
      c.globalAlpha = 1-away
      if (bomber) c.scale(1.35,1.35)
      ray(-30,0,-6,0,3)
      c.fillStyle = '#302932'
      c.strokeStyle = '#ffdbad'
      c.lineWidth = 1.5
      c.beginPath()
      c.moveTo(14,0); c.lineTo(-10,-10); c.lineTo(-6,0); c.lineTo(-10,10)
      c.closePath(); c.fill(); c.stroke()
      c.fillStyle = '#ff8051'
      c.fillRect(-3,-2,9,4)
      c.restore()
    }
    c.restore()
    return
  }
  if (shot.formation && u > 0) {
    const offset = shot.formation === 'Port' ? -34 : 34
    for (const dy of [offset-6,offset+6]) {
      const tail = Math.max(0,u-0.24)
      ray(distance*tail,dy*(1-tail),distance*u,dy*(1-u),4)
    }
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
    if (quick) for (const [lag, dy] of [[0, -9], [0.12, 9], [0.24, 0]]) {
      // Three light slugs, one from each barrel.
      const p = distance * Math.max(0, (u - lag) / (1 - lag))
      if (p) ray(Math.max(0, p - 95), dy * (1 - u), p, dy * (1 - u), 4)
    } else ray(needle ? Math.max(0, pos - 420) : from, 0, pos, 0, shot.heavy ? 14 : needle ? 3.4 : 8)
    if (!still) {
      c.save()
      c.globalAlpha = (1 - u) ** 2
      c.scale(1, 0.28)
      glow(c, 155, ['#fffce4', '#ffc05b99', '#ff612000'])
      c.restore()
    }
    for (let i = 0; i < (quick ? 0 : 5); i++) {
      c.beginPath()
      c.ellipse(pos - i * 28, 0, 3, 7 + i, 0, 0, Math.PI * 2)
      c.globalAlpha = 0.72 - i * 0.14
      c.strokeStyle = color
      c.lineWidth = 2
      c.stroke()
    }
  } else if (shot.slot === 1) {
    if (auto) for (let i = 0; i < 5; i++) {
      // Shells you could count, nose to tail.
      const p = distance * (u - i * 0.11 * (1 - 0.5 * u))
      if (p < 0) continue
      const off = (i % 2 ? 7 : -7) * (1 - u)
      ray(Math.max(0, p - 46), off, p, off, 7)
      c.fillStyle = '#fff4d0'
      c.beginPath()
      c.ellipse(p, off, 9, 5, 0, 0, Math.PI * 2)
      c.fill()
    } else if (scatter) for (let i = 0; i < 34; i++) {
      // A cone that keeps opening until something's in it.
      const lag = (i % 5) * 0.035, f = (u - lag) / (1 - lag)
      if (f < 0) continue
      const wide = Math.sin(i * 12.99) * 74 * f * (1 - 0.45 * f), p = distance * f
      ray(p - 8 - i % 6 * 2, wide * 0.96, p, wide, 1.8)
    } else for (let i = 0; i < 17; i++) {
      const delay = (i % 4) * 0.09
      if (u < delay) continue
      const p = distance * (u - delay) / (1 - delay)
      const off = Math.sin(i * 19.76) * Math.sin(u * Math.PI) * 43
      ray(p - 9 - (i % 7) * 4, off, p, off * 0.94, 2.5)
    }
  } else if (swarm) {
    // Six small ones on six different roads to the same place.
    for (let i = 0; i < 6; i++) {
      const lag = i * 0.045, f = (u - lag) / (1 - lag)
      if (f < 0) continue
      const wide = [-96, 62, -48, 104, -18, 30][i], road = (g: number) => Math.sin(Math.PI * g) * wide + Math.sin(g * 15 + i * 2) * 7 * (1 - g)
      for (let j = 9; j >= 1; j--) {
        const g = f - j * 0.02
        if (g < 0.03) continue
        c.globalAlpha = 0.3 - j * 0.028
        c.fillStyle = '#f4bc90'
        c.beginPath()
        c.arc(distance * g, road(g), 2 + j * 0.42, 0, Math.PI * 2)
        c.fill()
      }
      c.save()
      c.globalAlpha = 1
      c.translate(distance * f, road(f))
      c.rotate(Math.atan2(road(f + 0.02) - road(f - 0.02), distance * 0.04))
      ray(-26, 0, -4, 0, 4)
      c.fillStyle = '#f8e6cb'
      c.fillRect(-4, -2.5, 11, 5)
      c.fillStyle = '#ff4421'
      c.fillRect(7, -1.5, 4, 3)
      c.restore()
    }
  } else if (shot.slot === 2) {
    // The Ferret stays low and turns in at the last moment.
    const at = ferret ? (f: number) => 46 * Math.sin(Math.PI * f) ** 2 * (f < 0.75 ? 1 : 1 - (f - 0.75) * 2) : (f: number) => -Math.sin(Math.PI * f) * 72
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
    c.rotate(ferret ? Math.atan2(at(Math.min(1, u + 0.02)) - at(u - 0.02), distance * 0.04) : Math.atan2(-226 * Math.cos(u * Math.PI), distance))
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
    if (ferret) {
      // The nose is a drill, and it's already turning.
      c.fillStyle = '#c9d2d6'
      c.beginPath()
      c.moveTo(20, -8)
      c.lineTo(46, 0)
      c.lineTo(20, 8)
      c.fill()
      c.strokeStyle = '#39434b'
      c.lineWidth = 2
      for (let i = 0; i < 3; i++) {
        const x = 22 + ((i * 8 + u * 190) % 24), r = 8 * (46 - x) / 26
        c.beginPath()
        c.moveTo(x, -r)
        c.lineTo(x + 4, r * 0.8)
        c.stroke()
      }
    } else {
      c.fillStyle = '#ff4421'
      c.beginPath()
      c.moveTo(20, -4)
      c.lineTo(32, 0)
      c.lineTo(20, 4)
      c.fill()
    }
  } else if (stasis) {
    // Rings, one inside the next, that close on whatever they reach.
    for (let i = 0; i < 6; i++) {
      const f = u - i * 0.06
      if (f < 0) continue
      const r = (15 + 30 * Math.sin(Math.PI * Math.min(1, f + 0.12))) * (1 - i * 0.08)
      c.globalAlpha = 0.95 - i * 0.13
      c.strokeStyle = i ? color : '#f0e4ff'
      c.lineWidth = 4 - i * 0.4
      c.beginPath()
      c.ellipse(distance * f, 0, r * 0.34, r, 0, 0, Math.PI * 2)
      c.stroke()
    }
    c.translate(pos, 0)
    c.globalAlpha = 1
    glow(c, 34, ['white', '#b98cff', '#5a1dff00'])
  } else if (leech) {
    // Two cords going out, and what they've taken coming back down them.
    for (const side of [-1, 1]) {
      const road = (g: number) => side * (Math.sin(g * 11 + u * 9) * 13 + 15) * Math.sin(Math.PI * Math.min(1, g / Math.max(u, 0.01)))
      c.beginPath()
      c.moveTo(0, 0)
      for (let i = 1; i <= 40; i++) c.lineTo(pos * i / 40, road(u * i / 40))
      c.globalAlpha = 0.3
      c.strokeStyle = color
      c.lineWidth = 9
      c.stroke()
      c.globalAlpha = 1
      c.lineWidth = 2.6
      c.stroke()
      if (!still) for (let i = 0; i < 6; i++) {
        const g = u * (1 - ((i / 6 + u * 1.7) % 1))
        c.fillStyle = '#eafff3'
        c.beginPath()
        c.arc(distance * g, road(g), 4, 0, Math.PI * 2)
        c.fill()
      }
    }
    c.translate(pos, 0)
    glow(c, 28, ['white', '#6dffb0', '#00ff7700'])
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
export function impact(c: Context, x: number, y: number, slot: number, breach: boolean, age: number, still: boolean, gun = 0) {
  c.save()
  c.translate(x,y)
  const color = breach || slot === 3 ? fire[gun] ?? arsenal[slot].color : '#67dfff'
  const count = still ? 1 : gun === 9 ? 5 : gun === 11 ? 6 : gun === 10 ? 11 : gun === 8 ? 3 : slot === 1 ? 7 : 1
  for (let i = 0; i < count; i++) {
    const t = (age - i * 0.048) / (count === 1 ? 0.46 : 0.22)
    if (t < 0 || t >= 1) continue
    c.save()
    if (i) c.translate(gun === 10 ? Math.sin(i * 5.1) * 46 : i * 10 - 28, Math.sin(i * 7.2) * (gun === 10 ? 34 : 20))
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
