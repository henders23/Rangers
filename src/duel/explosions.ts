import { beacons, meltdown } from './cinema.ts'
import type { Shift } from './weight.ts'
import { splitAt, wreckDuration } from './weight.ts'
import { cloud, glow, noiseSource, sprite } from './damage.ts'
import { origins as centers, slope } from './battlefield.ts'

type Context = CanvasRenderingContext2D
type Burst = {x:number; y:number; start:number; size:number; kind:'ion'|'fire'|'core'}
const tau = Math.PI*2
const clamp = (x:number) => Math.max(0,Math.min(1,x))
const systemReduced = matchMedia('(prefers-reduced-motion: reduce)').matches

// Hot, turbulent gas cools to a sooty shell. Two different scales of noise
// give the plume a rolling edge and small incandescent pockets inside it.
const fireballs=Array.from({length:18},(_,i)=>sprite(116,116,(x,y)=>{
  y=2*y-1
  const age=i/17
  const r=Math.hypot(x,y)
  const n=cloud(x*3-age, y*3+age*2)
  const grain=cloud(x*12+n*3,y*12+age*3)
  const edge=0.43+0.52*n+0.25*grain-r
  const heat=clamp(1.12+1.5*(n-0.5)+0.88*(grain-0.5)-age*1.52-r*0.51)
  const ash=10+grain*39+n*22
  return [ash+heat*505,ash*0.77+heat*heat*368,ash*0.65+heat**4*226,clamp(edge*9)*255]
}))
// Combine the many translucent clouds at the resolution of their noise
// before scaling up the plume. Sparks, fragments and shock fronts stay sharp.
const cloudLayer=document.createElement('canvas')
cloudLayer.width=cloudLayer.height=208
const gas=cloudLayer.getContext('2d')!
// Reuse the light falloff instead of evaluating a full-screen gradient
// for each of the overlapping flashes on every frame.
const flashes = new Map<string, HTMLCanvasElement>()
function flash(c:Context,radius:number,colors:string[]){
  if(c.globalAlpha<0.005) return
  const key=colors.join()
  let tile=flashes.get(key)
  if(!tile){
    tile=document.createElement('canvas')
    tile.width=tile.height=160
    const ctx=tile.getContext('2d')!
    ctx.translate(80,80)
    glow(ctx,80,colors)
    flashes.set(key,tile)
  }
  c.drawImage(tile,-radius,-radius,2*radius,2*radius)
}
function blast(c:Context, b:Burst, time:number, reduced:boolean) {
  const core=b.kind==='core', ion=b.kind==='ion'
  const t=(time-b.start)/(core?2.45:1.24)
  if(t<0 || t>=1) return
  const rand=noiseSource(Math.floor(b.x*53+b.y))
  const radius=b.size
  const hot=ion?'#73eaff':'#ffb444'
  const reach=1-(1-t)**4
  c.save()
  c.translate(b.x,b.y)
  c.globalCompositeOperation='lighter'
  c.globalAlpha=(1-t)**2
  flash(c,radius*(1.1+reach),['#ffffff',hot,'#fb472a55','#d0220900'])
  // Project the expanding pressure front into the hull plane.
  c.save()
  c.rotate(-0.19)
  c.scale(1,0.34)
  const ring=radius*(0.24+3.6*reach)
  c.globalAlpha=clamp(1-2.15*t)
  c.beginPath(); c.arc(0,0,ring,0,tau)
  c.strokeStyle=hot;c.lineWidth=radius*0.075;c.globalAlpha*=0.24;c.stroke()
  c.globalAlpha*=4;c.lineWidth=core?3:1.6;c.stroke()
  c.restore()
  if(!ion){
    c.globalCompositeOperation='source-over'
    gas.setTransform(1,0,0,1,0,0)
    gas.clearRect(0,0,208,208)
    gas.translate(104,104)
    gas.scale(62/radius,62/radius)
    for(let i=0;i<(core?30:14);i++){
      const angle=i*2.4
      const extent=rand()**0.57
      const dist=extent*reach*radius*0.95
      const r=radius*(0.24+0.4*rand())*(0.48+0.84*reach)*(1-extent*0.29)
      const age=clamp(t*0.95+extent*0.23+rand()*0.14-0.14)
      gas.save()
      gas.translate(Math.cos(angle)*dist,Math.sin(angle)*dist*0.83)
      gas.rotate(angle+t*(rand()*2-1))
      gas.globalAlpha=clamp((1-t)*1.8)
      gas.drawImage(fireballs[Math.floor(age*17)],-r,-r,r*2,r*2)
      gas.restore()
    }
    const half=radius*104/62
    c.globalAlpha=1
    c.drawImage(cloudLayer,-half,-half,half*2,half*2)
  }
  c.globalCompositeOperation='lighter'
  c.globalAlpha=clamp(1-t*2.1)
  flash(c,radius*(0.56+reach*0.5),['#fff','#fff9bb',hot+'aa',ion?'#1177ff00':'#ff340000'])
  c.save()
  c.scale(1,0.065)
  c.globalAlpha=clamp(1-t*3.5)*(reduced?0.23:1)
  flash(c,radius*(core?2.75:1.9),['#fff',hot+'99',hot+'00'])
  c.restore()
  // Ballistic ejecta keep their own velocity as the gas behind them cools.
  for(let i=0;i<(core?165:53);i++){
    const angle=rand()*tau, speed=0.3+rand()**2*3.3
    const d=radius*(0.16+speed*(t+0.46*reach))
    const fade=clamp(1-t*(0.9+rand()*1.4))
    const length=(0.035+rand()*0.25)*radius*(1-t), width=rand()*1.7+0.6
    const chip=i%4===0?5+rand()*4:0
    if(!fade) continue
    c.save()
    c.rotate(angle)
    c.globalAlpha=fade
    c.fillStyle=i%4===0?'#fffbe6':hot
    c.fillRect(d,0,-length,width)
    if(i%4===0){
      c.translate(d,0)
      c.rotate(11*t+i)
      c.globalCompositeOperation='source-over'
      c.fillStyle='#130f12'
      c.fillRect(-3,-2,chip,4)
      c.fillStyle=hot
      c.fillRect(-3,-2,6,1.5)
    }
    c.restore()
  }
  c.restore()
}

// Separate the actual rendered armour and its battle scars into irregular
// plates. Give each plate a radial impulse, spin and independent tumble.
function splitHull(side:number,mask:HTMLCanvasElement,scars:HTMLCanvasElement){
  const rand=noiseSource(619)
  const [cx,cy]=centers[side]
  const grid=Array.from({length:9},(_,j)=>Array.from({length:13},(_,i)=>[
    (i-6)*61+(rand()-0.5)*40,(j-4)*64+(rand()-0.5)*43,
  ]))
  // Read back the last damaged hull once, then cut the fragments from that
  // snapshot. Repeated readbacks of the 2MP decal layer stall the hit frame.
  const sheet=document.createElement('canvas')
  sheet.width=1280;sheet.height=720
  const flat=sheet.getContext('2d',{willReadFrequently:true})!
  flat.drawImage(mask,0,0,1280,720)
  flat.drawImage(scars,0,0,1280,720)
  const atlas=document.createElement('canvas')
  atlas.width=12*120;atlas.height=8*120
  const ctx=atlas.getContext('2d',{willReadFrequently:true})!
  const pieces: {u:number;top:number; x:number; y:number; vx:number; vy:number; spin:number; roll:number}[]=[]
  for(let j=0;j<8;j++) for(let i=0;i<12;i++){
    const vertices=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]]
    const x=(i-5.5)*61,y=(j-3.5)*64
    if(Math.abs(x*0.5-slope*y*0.866)>197 || Math.abs(x*0.866+slope*y*0.5)>335) continue
    const u=i*120,top=j*120
    ctx.save()
    ctx.translate(u+60-x,top+60-y)
    ctx.beginPath();ctx.rect(side?640-cx:-cx,-cy,640,720);ctx.clip()
    ctx.beginPath()
    for(const [a,b] of vertices) ctx.lineTo(a,b)
    ctx.clip()
    ctx.drawImage(sheet,cx+x-60,cy+y-60,120,120,x-60,y-60,120,120)
    const a=Math.atan2(y,x)+(rand()-0.5)*1.5, v=28+rand()*88
    ctx.restore()
    pieces.push({u,top,x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),spin:rand()*4-2,roll:rand()*5-2.5})
  }
  return (c:Context,dt:number)=>{
    if(dt>=wreckDuration-splitAt) return
    c.save()
    c.translate(cx,cy)
    c.globalCompositeOperation='source-over'
    c.globalAlpha=clamp(1-(dt/(wreckDuration-splitAt))**2)
    for(const part of pieces){
      c.save()
      c.translate(part.x+part.vx*dt,part.y+part.vy*dt)
      c.rotate(part.spin*dt)
      c.scale(Math.cos(part.roll*dt),1)
      c.drawImage(atlas,part.u,part.top,120,120,-60,-60,120,120)
      c.restore()
    }
    c.restore()
  }
}

export function explosions(game: HTMLElement, mask:HTMLCanvasElement, scars:HTMLCanvasElement,
  reduced=systemReduced) {
  const hulls = game.querySelector<HTMLElement>('#hulls')!
  let bursts:Burst[]=[]
  let finale: {side:number; start:number; reactor?:Shift; rescue:boolean; pieces:ReturnType<typeof splitHull>} | undefined
  return {
    get active(){return !!bursts.length},
    disable(x:number,y:number,time:number,ion:boolean){
      bursts.push({x,y,start:time,size:84,kind:ion?'ion':'fire'})
    },
    destroy(side:number,time:number,reactor?:Shift,rescue=false){
      game.classList.add('ending')
      game.dataset.lost=String(side)
      const [x,y]=centers[side]
      finale={side,start:time,reactor,rescue,pieces:reduced?()=>{}:splitHull(side,mask,scars)}
      for(const [delay,along,r] of [
        [0,-174,54],[0.27,-121,38],[0.56,-75,78],[0.81,-31,49],
        [1.12,95,82],[1.37,147,66],[1.53,210,78],[splitAt,0,234],
        [splitAt+0.36,-145,116],[splitAt+0.69,93,94],[splitAt+1.18,184,64],
      ]){
        bursts.push({x:x+along*0.866,y:y+along*0.5*slope,start:time+delay,size:r,kind:r>120?'core':'fire'})
      }
    },
    draw(c:Context,time:number){
      c.save()
      c.shadowBlur=0
      c.globalAlpha=1
      if(finale){
        const dt=time-finale.start-splitAt
        if(dt>=0){
          game.classList.add('shattered')
          if(!reduced) finale.pieces(c,dt)
          if(!reduced && dt<0.65){
            const shift=8*(1-dt/0.65)**2
            hulls.style.translate=shift*Math.sin(dt*71)+'px '+shift*Math.cos(dt*56)+'px'
          } else hulls.style.translate=''
        }
      }
      for(const b of bursts) {
        blast(c,b,time,reduced)
      }
      if(finale?.reactor && !reduced){
        const age = time-finale.start
        meltdown(c,finale.reactor,age)
        if(finale.rescue) beacons(c,finale.side,age)
      }
      bursts=bursts.filter(b=>time-b.start<(b.kind==='core'?2.45:1.24))
      c.restore()
    },
    reset(){
      bursts=[];finale=undefined
      game.classList.remove('ending','shattered')
      hulls.style.translate=''
      game.style.removeProperty('--zoom')
      delete game.dataset.phase
      delete game.dataset.wreck
      delete game.dataset.lost
    },
  }
}
