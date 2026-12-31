import { tilt, exhaust, pods, slope } from './battlefield.ts'
import type { Shift } from './weight.ts'
import { systems, type Duel, type System } from './combat.ts'
import { mark, nextPlate, offset, readScars, scarKey, type Scar } from './hull.ts'

type Context = CanvasRenderingContext2D
type Point = [number, number]
const tau = 2 * Math.PI
export function noiseSource(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function glow(c: Context, radius: number, colors: string[]) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  c.fillStyle = g
  c.fillRect(-radius,-radius,2*radius,2*radius)
}

// Bake heat discolouration, shrapnel, exposed sheared edges, a recessed
// breach and soot separately. Preserve each scar's silhouette as it cools.
function breach(c: Context, scar: Scar, x: number, y: number) {
  const rand = noiseSource(scar.seed)
  const rail = scar.weapon === 0, flak = scar.weapon === 1
  const size = (flak ? 0.67 : rail ? 0.92 : 1.1) * (0.9 + rand()*0.22)
  c.save()
  c.translate(x,y)
  c.rotate((rail ? -1 : 1) * Math.PI/6 + (rand()-0.5)*0.17)
  c.scale(size*(rail?1.42:1),size*(rail?0.64:0.82))
  glow(c,40,['#050303ff','#0e0908eb','#3920178f','#493a3000'])
  for (let i=0; i<195; i++) {
    const a=rand()*tau, r=9+28*rand()**2
    c.save()
    c.rotate(a)
    c.translate(r,0)
    c.globalAlpha = (1-r/41)*(0.3+rand()*0.7)
    c.fillStyle=rand()<0.15?'#9f5c2e':'#0f0b0b'
    c.fillRect(0,-1,rand()*13+1,rand()*3+0.5)
    c.restore()
  }
  // Cracks fork away from the ruptured armour in the direction of travel.
  for (let j=0; j<12; j++) {
    c.save()
    c.rotate(rand()*tau)
    c.beginPath()
    c.moveTo(7,0)
    const length = 14 + rand()*22
    for (let d=9; d<length; d+=3+rand()*5) c.lineTo(d,rand()*5-2.5)
    c.strokeStyle='#100d0b'
    c.lineWidth=rand()*1.6+0.4
    c.stroke()
    c.translate(0,0.9)
    c.strokeStyle='#efc69688'
    c.lineWidth=0.55
    c.stroke()
    c.restore()
  }
  const n=38
  const edge: Point[] = Array.from({length:n},(_,i)=>{
    const a=tau*i/n, r=7+rand()*6.5+2*Math.sin(a*5)
    return [r*Math.cos(a),r*Math.sin(a)]
  })
  function hole(scale:number, color:string){
    c.beginPath()
    for(const [u,v] of edge) c.lineTo(scale*u,scale*v)
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  hole(1.44,'#170f0a')
  for (let i=0; i<n; i++){
    const [u,v]=edge[i], [a,b]=edge[(i+1)%n]
    const r=1.04+rand()**2*0.89
    c.beginPath()
    c.moveTo(u*0.78,v*0.78)
    c.lineTo(u*r,v*r)
    c.lineTo(a*1.23,b*1.23)
    c.lineTo(a*0.77,b*0.77)
    c.fillStyle=['#3f322c','#8d7763','#251d1a','#54443b','#201718','#854322'][Math.floor(rand()*6)]
    c.fill()
    c.beginPath()
    c.moveTo(u*r,v*r)
    c.lineTo(a*1.23,b*1.23)
    c.lineWidth=rand()+0.25
    c.strokeStyle=rand()<0.55?'#ddd3b6aa':'#150c08'
    c.stroke()
  }
  hole(1,'#120e0c')
  hole(0.86,'#040506')
  c.save()
  c.clip()
  for (let i=0; i<4; i++) {
    const y=-9+i*5
    c.fillStyle='#35231e'
    c.fillRect(-12,y,7+rand()*13,1.6)
    c.fillStyle='#af7052'
    c.fillRect(-12,y,rand()*7,0.7)
  }
  c.restore()
  for (let i=0; i<(flak?19:9); i++) {
    const angle=rand()*tau, r=15+rand()*20
    const u=r*Math.cos(angle),v=r*Math.sin(angle),w=0.5+rand()*(flak?3.7:1.7)
    c.fillStyle='#c1a58d'
    c.beginPath();c.arc(u,v+0.8,w,0,tau);c.fill()
    c.fillStyle='#0b0907'
    c.beginPath();c.arc(u,v,w,0,tau);c.fill()
  }
  c.restore()
}

// A tileable turbulent density field, shared by the smoke and jets. Advect
// separate octaves vertically so tongues of flame split and roll as they rise.
const rng = noiseSource(341)
const field = Float32Array.from({length:16384}, rng)
function noise(x:number,y:number){
  const a=Math.floor(x), b=Math.floor(y)
  const u=x-a, v=y-b, s=u*u*(3-2*u), t=v*v*(3-2*v)
  const i=(b&127)*128, j=((b+1)&127)*128
  const k=a&127, l=(a+1)&127
  return (1-t)*((1-s)*field[i+k]+s*field[i+l])+t*((1-s)*field[j+k]+s*field[j+l])
}
export function cloud(x:number,y:number) {
  return noise(x,y)*0.5+noise(2*x,2*y)*0.27+noise(4*x,4*y)*0.15+noise(8*x,8*y)*0.08
}
export function sprite(width:number,height:number,fill:(x:number,y:number)=>number[]) {
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const c=canvas.getContext('2d')!
  const pixels=c.createImageData(width,height)
  for(let j=0;j<height;j++) for(let i=0;i<width;i++)
    pixels.data.set(fill(i/width*2-1,j/height),4*(i+j*width))
  c.putImageData(pixels,0,0)
  return canvas
}
const smoke = Array.from({length:5},(_,i)=>sprite(72,72,(x,y)=>{
  const density=cloud(x*3+i*9,y*6)
  const light=8+134*density**2+58*(1-y)**2
  return [light,light*0.95,light*0.91,Math.max(0,0.55+1.11*density-Math.hypot(x,2*y-1))*255]
}))
const jets=Array.from({length:32},(_,i)=>sprite(64,88,(x,y)=>{
  const a=i*tau/32, u=3*Math.sin(a),v=3*Math.cos(a)
  const n=cloud(x*4+u,y*3+v)
  const curl=(cloud(y*3-v,u)-0.5)*(1-y)
  const heat=1.19*y-Math.abs(x+curl)*1.48+(n-0.54)*1.94-5.3*Math.max(0,y-0.76)
  return [255,heat*342-15,heat*330-180,Math.min(heat*840,(1-y)*2000)]
}))
function vent(c:Context, time:number, severity:number, seed:number) {
  const strength=0.8+severity*0.19
  c.save()
  c.scale(strength,strength)
  for(let j=11;j>=0;j--){
    const age=(time*0.74+j/12)%1
    const r=16+age*26
    const x=-age*(40+Math.sin(seed+j)*15)+Math.sin(j*6.9+time*4)*7
    c.globalAlpha=Math.min(0.96,1.55*(1-age))
    c.drawImage(smoke[j%5],x-r,-15-81*age-r,2*r,2*r)
  }
  c.globalAlpha=1
  c.globalCompositeOperation='lighter'
  glow(c,41+5*Math.sin(time*13),['#ff9b3bdd','#ff5a0975','#ef390a33','#ff310000'])
  for(let j=-1;j<=1;j++){
    const h=(j===0?62:40)*(0.91+0.15*Math.sin(time*15+j*8))
    const frame=Math.floor(time*23+seed%32+j*9+32)%32
    c.save()
    c.translate(j*7,0.22*h-1)
    c.rotate(-0.27+j*0.27)
    c.globalAlpha=j===0?1:0.83
    c.drawImage(jets[frame],-h*0.36,-h,h*0.72,h)
    c.restore()
  }
  for(let j=0;j<18;j++){
    const f=(time*1.7+j*0.39)%1
    c.globalAlpha=1-f
    c.fillStyle=j%3?'#ff8e31':'#fff7b4'
    c.fillRect(f*(Math.sin(j*77)*34-12),-f*(28+j*2),1.4,3)
  }
  c.restore()
}

export function damageLayer(mask: HTMLCanvasElement, decals: Context, fx: Context,
  point:(side:number,k:System)=>number[], plates?:Scar[][], drawn=[false,false]) {
  const scars: Scar[][] = plates ?? [[],[]]
  let persistent=true
  if(!plates) try { scars[0]=readScars(localStorage.getItem(scarKey)) } catch { persistent=false }
  const save=()=>{
    if(plates) return
    try { localStorage.setItem(scarKey,JSON.stringify(scars[0])) } catch { persistent=false }
  }
  // The plate offsets were measured on the modelled hulls. On a drawn ship,
  // pull any that miss her back towards the system they belong to.
  const outline=drawn.includes(true) ? mask.getContext('2d')! : undefined
  const found=new Map<string,Point>()
  function location(side:number,target:System,index:number):Point{
    const [x,y]=point(side,target)
    let [u,v]=offset(side,target,index,slope)
    if(!drawn[side]||!outline) return [x+u,y+v]
    const key=side+target+index
    let site=found.get(key)
    if(!site){
      const k=mask.width/1280
      for(let i=0;i<4&&!outline.getImageData(Math.round((x+u)*k),Math.round((y+v)*k),1,1).data[3];i++){u*=0.6;v*=0.6}
      found.set(key,site=[x+u,y+v])
    }
    return site
  }
  // A scar is deterministic. Rasterise its chipped edges only once, even
  // when later impacts overlap it or replace one of the six occupied sites.
  const cache=new WeakMap<Scar,HTMLCanvasElement>()
  function stamp(change?:Point){
    const radius=80
    decals.save()
    decals.scale(mask.width/1280,mask.height/720)
    if(change){
      decals.beginPath()
      decals.rect(Math.floor(change[0]-radius-1),Math.floor(change[1]-radius-1),radius*2+3,radius*2+3)
      decals.clip()
    }
    decals.clearRect(0,0,1280,720)
    scars.forEach((hull,side)=>hull.forEach(s=>{
      const [x,y]=location(side,s.target,s.index)
      if(change && (Math.abs(x-change[0])>radius*2+3||Math.abs(y-change[1])>radius*2+3)) return
      let tile=cache.get(s)
      if(!tile){
        tile=document.createElement('canvas')
        tile.width=tile.height=radius*3
        const c=tile.getContext('2d')!
        c.scale(1.5,1.5)
        breach(c,s,radius,radius)
        cache.set(s,tile)
      }
      decals.drawImage(tile,x-radius,y-radius,radius*2,radius*2)
    }))
    decals.globalCompositeOperation='destination-in'
    decals.drawImage(mask,0,0,1280,720)
    decals.restore()
  }
  stamp()
  let active=false
  function animate(d:Duel, shifts:Shift[], angles:number[], sockets:Shift[][], ages:number[], still:boolean, finish=0) {
    if(active) fx.clearRect(0,0,1280,720)
    active=false
    for(const side of [0,1]) {
      fx.save()
      fx.translate(...shifts[side])
      tilt(fx, side, angles[side])
      const ship = side ? d.them : d.us
      const time = still ? 0 : d.time + finish
      if (!still && !finish) {
        active = true
        exhaust(fx, ship, side, sockets[side], time, !side && d.tired)
      }
      // Damage control can put the guns back in service before a yard
      // replaces the plates. Vent only from real breaches, never from
      // abstract hull loss (for example the damaged starting ship).
      const lost = 1 - ship.hull / ship.max
      let leaks = Math.floor(lost * 5)
      for (let i = scars[side].length - 1; leaks > 0 && i >= 0; i--) {
        const s = scars[side][i]
        if (ship.parts[s.target].hp < 3 && scars[side].findLast(a => a.target === s.target) === s) continue
        active = true
        fx.save()
        fx.translate(...location(side,s.target,s.index))
        if (lost >= 0.6 && leaks % 2 === 1) {
          fx.scale(0.65,0.65)
          vent(fx,time + s.seed % 31,2,s.seed)
        } else {
          // Condensation streams out normal to the torn plate.
          fx.rotate(-0.45 + s.seed % 19 / 20)
          fx.globalCompositeOperation = 'lighter'
          glow(fx,22,['#d9fcffbb','#92cdff00'])
          for (let j = 0; j < 10; j++) {
            const t = (time * 1.3 + j / 10 + s.seed % 7 * 0.13) % 1
            const r = 4 + 17 * t
            fx.globalAlpha = (1-t) * 0.68
            fx.drawImage(smoke[j%5], -r + Math.sin(j*7)*t*8, -85*t-r, r*2, r*2)
          }
        }
        fx.restore()
        leaks--
      }
      for(const k of systems){
        const p=(side ? d.them : d.us).parts[k]
        if(p.hp===3&&!p.jam) continue
        active=true
        const s=scars[side].findLast(s=>s.target===k)
        if(s&&p.hp<3){
          fx.save()
          fx.translate(...location(side,k,s.index))
          vent(fx,time+(s.seed%101),3-p.hp,s.seed)
          fx.restore()
        }
        if(p.jam || (!still && !p.hp && (time + side + systems.indexOf(k)*0.37)%1.8 < 0.22)){
          fx.save()
          const [x,y]=point(side,k)
          fx.translate(x,y)
          const rand=noiseSource(Math.floor(time*20))
          glow(fx,36,['#dcfaff','#48bfff88','#1462ff00'])
          fx.strokeStyle='#b3faff';fx.lineWidth=1.5
          for(let i=0;i<6;i++){
            fx.beginPath();fx.moveTo(0,0)
            for(let j=1;j<=5;j++) fx.lineTo(j*7,rand()*16-8)
            fx.stroke();fx.rotate(tau/6)
          }
          fx.restore()
        }
      }
      fx.restore()
      if (!still && !finish) pods(fx, side, ages[side])
    }
  }
  return {
    animate,
    hasScar(side:number,k:System){return scars[side].some(s=>s.target===k)},
    get persistent(){return persistent},
    get count(){return scars[0].length},
    aim(side:number,target:System){return location(side,target,nextPlate(scars[side],side,target))},
    impact(side:number,target:System,weapon:number) {
      const site=nextPlate(scars[side],side,target)
      mark(scars[side],side,target,weapon)
      if(!side) save()
      stamp(location(side,target,site))
    },
    reset(refit:boolean){
      if(refit){ scars[0]=[]; save() }
      scars[1]=[]
      stamp()
      fx.clearRect(0,0,1280,720)
    },
  }
}
