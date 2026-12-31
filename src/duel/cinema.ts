import { origins } from './battlefield.ts'
import { glow, noiseSource } from './damage.ts'
import { splitAt, wreckDuration, type Shift } from './weight.ts'

type Canvas = CanvasRenderingContext2D
const tau = Math.PI * 2
const clamp = (t:number) => Math.min(1, Math.max(0,t))
export const arrivalTime = 1.65
export const quietAt = splitAt + 2.05
export const installation = (look?: string) => look === 'defence-satellite' || look === 'harvester-core' || look === 'harvester-pylon'

// The portal lies behind the arriving contact. The hull and its shield share
// one projection while it decelerates into the plane of the battle.
export function arrival(c:Canvas, t:number) {
  const p = clamp(t/0.96)
  const depth = (1-p)**3
  const [x,y] = origins[1]
  c.translate(x+285*depth,y-117*depth)
  c.scale(1-0.9*depth,1-0.9*depth)
  c.translate(-x,-y)
  c.globalAlpha *= clamp(t*3.2)
}
export function wake(c:Canvas,t:number) {
  if (t >= 1.12) return
  const p = t/1.12, alpha = Math.sin(Math.PI*p)
  const rand = noiseSource(1281)
  c.save()
  c.translate(origins[1][0]+123,origins[1][1]-62)
  c.rotate(-0.37)
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = alpha * 0.85
  c.save()
  c.scale(0.56,1)
  glow(c,315,['#fffffe','#71eaff','#3758ee88','#1558fd00'])
  c.restore()
  for (let i=0;i<96;i++) {
    const y = (rand()-0.5)*550, x = 320*((rand()+p*1.2)%1)-115
    c.globalAlpha = alpha*(1-Math.abs(y)/285)*rand()
    c.fillStyle = i%3 ? '#95eaff' : '#fff'
    c.fillRect(x,y,-60-rand()*190,rand()*2+0.5)
  }
  for (let i=0;i<3;i++) {
    c.beginPath()
    const r = 35+235*Math.sin(Math.PI*clamp(p*1.22-i*0.1))
    c.ellipse(-i*33,0,r*0.4,r,0,0,tau)
    c.strokeStyle = '#adebff'
    c.lineWidth = 3-i
    c.globalAlpha = alpha*(0.85-i*0.2)
    c.stroke()
  }
  c.restore()
}
export function prime(c:Canvas, point:Shift, side:number, time:number) {
  const t = clamp((time-0.72-side*0.12)/0.8)
  if (!t || t===1) return
  c.save()
  c.translate(...point)
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = Math.sin(t*Math.PI)
  const color = side ? '#ff7548' : '#62e9ff'
  glow(c,22+t*37,['#fff',color+'9a',color+'00'])
  c.strokeStyle = color
  c.lineWidth = 2
  for(let i=0;i<8;i++){
    c.rotate(tau/8)
    c.beginPath()
    c.arc(0,0,10+46*(1-t)**2,0,0.54)
    c.stroke()
  }
  c.restore()
}

// Magnetic confinement fails at the reactor, then the pressure wave catches
// the rest of the hull. Draw on top of the first local fires, under the split.
export function meltdown(c:Canvas, reactor:Shift, t:number) {
  if(t<0 || t>splitAt+0.85) return
  const p = clamp(t/splitAt), after = clamp((t-splitAt)/0.85)
  const rand = noiseSource(229+Math.floor(t*16))
  c.save()
  c.translate(...reactor)
  c.globalCompositeOperation='lighter'
  c.globalAlpha = p*(1-after)
  glow(c,40+92*p,['#fff','#81eaffbf','#4053ff40','#214aff00'])
  if(!after) {
    for(let i=0;i<8;i++) {
      c.rotate(tau/8)
      c.beginPath()
      c.moveTo(0,0)
      for(let j=1;j<=8;j++) c.lineTo(j*(6+14*p), (rand()-0.5)*32)
      c.strokeStyle = '#a8efff'
      c.lineWidth = 0.6+rand()*1.9
      c.stroke()
    }
  }
  c.rotate(-0.18)
  c.scale(1,0.33)
  const radius = 16+100*(1-p)+560*(1-(1-after)**2)
  c.beginPath()
  c.arc(0,0,radius,0,tau)
  c.strokeStyle='#bfeaff'
  c.lineWidth=after ? 6 : 3
  c.stroke()
  c.scale(1,0.18)
  glow(c,30+320*p*p,['#fff','#86efffce','#72afff00'])
  c.restore()
}

export function beacons(c:Canvas,side:number,time:number) {
  const t = time-quietAt
  if(t<0 || time>wreckDuration) return
  const [cx,cy] = origins[side]
  c.save()
  c.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++){
    const pulse = (t*1.22+i*0.37)%1
    c.save()
    c.translate(cx+(i-1)*(125+t*14),cy+(i===1 ? -64 : 68)+t*(8-i*5))
    c.globalAlpha=clamp(t*3)*(1-pulse)
    c.strokeStyle='#82ffde'
    c.lineWidth=2
    c.beginPath()
    c.arc(0,0,6+pulse*35,0,tau)
    c.stroke()
    c.globalAlpha=clamp(t*3)
    glow(c,14,['#fff','#56ffd9aa','#14ffb600'])
    c.fillStyle='#dcfff7'
    c.fillRect(-3,-3,6,6)
    c.restore()
  }
  c.restore()
}
