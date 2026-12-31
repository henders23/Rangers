import { onClock, type Ship } from './combat.ts'
import type { Shift } from './weight.ts'

type Context = CanvasRenderingContext2D
// A friend flies alongside whoever she's fighting. Kestrel 9 goes at them head on.
const abreast = [[340,316],[907,245]], opposed = [[318,365],[948,292]]
export const layout = (facing: boolean) => facing ? opposed : abreast
// Where the two of them are on the page now, and which way their decks run: down to the right, or up to it.
export const origins = abreast.map((at) => [...at])
export let slope = 1
export function arrange(facing: boolean) {
  layout(facing).forEach((at, side) => { origins[side] = [...at] })
  slope = facing ? -1 : 1
}
export const critical = (s: Ship) => s.hull > 0 && s.hull * 4 <= s.max

// Rotate the plate, its damage and every aim point around the same centre.
export function list(s: Ship, side: number, time: number) {
  const strain = Math.max(0, 1 - s.hull / s.max * 1.65)
  return (side ? -1 : 1) * strain * (0.098 + 0.035 * Math.sin(time * 0.83 + side))
}
export function tilt(c: Context, side: number, angle: number) {
  if (!angle) return
  const [x,y] = origins[side]
  c.translate(x,y)
  c.rotate(angle)
  c.translate(-x,-y)
}
export function moved(side: number, x: number, y: number, shift: Shift, angle: number): Shift {
  const [a,b] = origins[side], cos = Math.cos(angle), sin = Math.sin(angle)
  return [a + shift[0] + (x-a)*cos - (y-b)*sin, b + shift[1] + (x-a)*sin + (y-b)*cos]
}

// Sample two parallel lines along the drive axis through the opaque hull.
// This also handles illustrated ships without a 3D engine socket.
export function drives(mask: ImageData, side: number, illustrated = false, facing = false): Shift[] {
  const [x,y] = layout(facing)[side], scale = mask.width / 1280, sign = facing ? (side ? 1 : -1) : side && !illustrated ? 1 : -1, fall = facing ? -0.55 : 0.55
  const sockets: Shift[] = []
  for (const offset of [-17,17]) {
    for (let r=307; r>36; r--) {
      const u=x+sign*r, v=y+sign*r*fall+offset
      const at = Math.floor(v*scale)*mask.width + Math.floor(u*scale)
      if (mask.data[at*4+3] < 240) continue
      sockets.push([u,v])
      break
    }
  }
  return sockets
}
export function exhaust(c: Context, ship: Ship, side: number, sockets: Shift[], time: number, tired = false) {
  const reactor = ship.parts.Reactor
  if (!ship.hull || !reactor.hp || reactor.jam) return
  const power = reactor.hp / 3
  const thrust = power * (0.88 + 0.12*Math.sin(time*8) + (1-power)*0.36*Math.sin(time*22))
  for (const [i, [x,y]] of sockets.entries()) {
    // Two of the four never light. The others keep cutting out.
    if (tired && (i % 2 || Math.sin(time*2.3 + i*1.7) + Math.sin(time*5.9 + i) > 0.9)) continue
    c.save()
    c.translate(x,y)
    c.rotate(0.5 * slope + (x > origins[side][0] ? 0 : Math.PI))
    // She's got eight of these, and they're small.
    const many = sockets.length > 2
    c.scale((0.35 + thrust) * (many ? 0.8 : 1), many ? 0.21 : 0.26)
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = 0.23 + thrust*0.54
    const jet = c.createRadialGradient(0,0,0,0,0,58)
    jet.addColorStop(0,'#ecffff')
    jet.addColorStop(0.28, side || tired ? '#ff9162' : '#55ceff')
    jet.addColorStop(1, side || tired ? '#fa340000' : '#108aff00')
    c.fillStyle = jet
    c.fillRect(-10,-58,68,116)
    c.restore()
  }
}

export function drift(c: Context, time: number) {
  for (let i=1; i<=34; i++) {
    const size = i%9 ? 0.3 + (i%6)*0.09 : 1.75
    c.save()
    // Keep the larger wrecks clear of the lower control strip.
    const y = i%9 ? i*157 : [0, 143, 487, 438][i/9]
    c.translate((i*379 + time*size*6)%1420-70, (y + time*size*1.3)%710-70)
    c.rotate(i*2.6+time*0.054)
    c.scale(size,size)
    c.globalAlpha = 0.62
    c.fillStyle = '#111722'
    c.strokeStyle = '#84919f'
    c.beginPath()
    c.moveTo(-7,-3); c.lineTo(5,-4); c.lineTo(9,1); c.lineTo(3,3); c.lineTo(-6,2)
    c.closePath(); c.fill(); c.stroke()
    if (size > 1) {
      c.fillStyle = '#536172'
      c.fillRect(-18,-2,19,2); c.fillRect(-6,-7,6,5); c.fillRect(-4,4,15,2)
      c.fillStyle = '#ff9453'
      c.fillRect(1,-2,2,2)
      c.fillRect(14,6,1,1)
    }
    c.restore()
  }
}

// One evacuation per ship, even if the captain switches between contacts.
export function evacuation() {
  const launches = new WeakMap<object,number>()
  return (key: object, ship: Ship, clock: number) => {
    if (critical(ship) && !launches.has(key)) launches.set(key, clock)
    const start = launches.get(key)
    return start === undefined ? -1 : onClock(clock-start)
  }
}
export function pods(c: Context, side: number, age: number) {
  if (age < 0 || age > 9) return
  for (let i=0;i<3;i++) {
    const t = age - i*0.82
    if (t < 0 || t > 7) continue
    const sign = side ? 1 : -1
    const [x,y] = origins[side], angle = (side ? 0 : Math.PI) + sign*(0.82+i*0.28)
    c.save()
    c.translate(x + sign*45, y+36)
    c.rotate(angle)
    c.translate(54*t + 26*(t+Math.exp(-t)-1),0)
    c.globalAlpha = Math.min(1,7-t)
    c.fillStyle = '#ff9c40'
    c.fillRect(-18,-1.5,18,3)
    c.fillStyle = '#111723'
    c.fillRect(-6,-5,14,10)
    c.fillStyle = '#fff0ca'
    c.fillRect(-5,-4,10,8)
    c.fillStyle = '#ea5525'
    c.fillRect(-3,-4,3,8)
    c.fillStyle = '#74efff'
    c.fillRect(4,-2,3,4)
    c.restore()
  }
}
