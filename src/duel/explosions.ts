import { cloud, glow, noiseSource, sprite } from './damage.ts'
import { centers } from './models.ts'

type Context = CanvasRenderingContext2D
type Burst = {x:number; y:number; start:number; size:number; kind:'ion'|'fire'|'core'; sounded?:boolean}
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
  glow(c,radius*(1.1+reach),['#ffffff',hot,'#fb472a55','#d0220900'])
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
    for(let i=0;i<(core?30:14);i++){
      const angle=i*2.4
      const extent=rand()**0.57
      const dist=extent*reach*radius*0.95
      const r=radius*(0.24+0.4*rand())*(0.48+0.84*reach)*(1-extent*0.29)
      const age=clamp(t*0.95+extent*0.23+rand()*0.14-0.14)
      c.save()
      c.translate(Math.cos(angle)*dist,Math.sin(angle)*dist*0.83)
      c.rotate(angle+t*(rand()*2-1))
      c.globalAlpha=clamp((1-t)*1.8)
      c.drawImage(fireballs[Math.floor(age*17)],-r,-r,r*2,r*2)
      c.restore()
    }
  }
  c.globalCompositeOperation='lighter'
  c.globalAlpha=clamp(1-t*2.1)
  glow(c,radius*(0.56+reach*0.5),['#fff','#fff9bb',hot+'aa',ion?'#1177ff00':'#ff340000'])
  c.save()
  c.scale(1,0.065)
  c.globalAlpha=clamp(1-t*3.5)*(reduced?0.23:1)
  glow(c,radius*(core?2.75:1.9),['#fff',hot+'99',hot+'00'])
  c.restore()
  // Ballistic ejecta keep their own velocity as the gas behind them cools.
  for(let i=0;i<(core?165:53);i++){
    const angle=rand()*tau, speed=0.3+rand()**2*3.3
    const d=radius*(0.16+speed*(t+0.46*reach))
    const fade=clamp(1-t*(0.9+rand()*1.4))
    c.save()
    c.rotate(angle)
    c.globalAlpha=fade
    c.fillStyle=i%4===0?'#fffbe6':hot
    c.fillRect(d,0,-(0.035+rand()*0.25)*radius*(1-t),rand()*1.7+0.6)
    if(i%4===0){
      c.translate(d,0)
      c.rotate(11*t+i)
      c.globalCompositeOperation='source-over'
      c.fillStyle='#130f12'
      c.fillRect(-3,-2,5+rand()*4,4)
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
  const pieces: {tile:HTMLCanvasElement; x:number; y:number; vx:number; vy:number; spin:number; roll:number}[]=[]
  for(let j=0;j<8;j++) for(let i=0;i<12;i++){
    const vertices=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]]
    const x=(i-5.5)*61,y=(j-3.5)*64
    if(Math.abs(x*0.5-y*0.866)>197 || Math.abs(x*0.866+y*0.5)>335) continue
    const tile=document.createElement('canvas')
    tile.width=tile.height=120
    const ctx=tile.getContext('2d',{willReadFrequently:true})!
    ctx.translate(60-x,60-y)
    ctx.beginPath();ctx.rect(side?640-cx:-cx,-cy,640,720);ctx.clip()
    ctx.beginPath()
    for(const [a,b] of vertices) ctx.lineTo(a,b)
    ctx.clip()
    for(const source of [mask,scars]) ctx.drawImage(source,-cx,-cy,1280,720)
    const a=Math.atan2(y,x)+(rand()-0.5)*1.5, v=40+rand()*140
    pieces.push({tile,x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),spin:rand()*4-2,roll:rand()*5-2.5})
  }
  return (c:Context,dt:number)=>{
    c.save()
    c.translate(cx,cy)
    c.globalCompositeOperation='source-over'
    c.globalAlpha=clamp(1-dt*0.35)
    for(const part of pieces){
      c.save()
      c.translate(part.x+part.vx*dt,part.y+part.vy*dt)
      c.rotate(part.spin*dt)
      c.scale(Math.cos(part.roll*dt),1)
      c.drawImage(part.tile,-60,-60)
      c.restore()
    }
    c.restore()
  }
}

// A short, sharp crack, followed by a descending low-frequency rumble.
function boom(audio:AudioContext|undefined,core:boolean,ion:boolean){
  if(!audio) return
  const t=audio.currentTime, duration=core?2.5:0.79
  const sound=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate)
  const samples=sound.getChannelData(0)
  for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  const noise=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain()
  noise.buffer=sound
  filter.frequency.setValueAtTime(9000,t)
  filter.frequency.exponentialRampToValueAtTime(ion?1300:420,t+duration*0.36)
  gain.gain.setValueAtTime(core?0.4:0.19,t)
  gain.gain.exponentialRampToValueAtTime(0.001,t+duration)
  noise.connect(filter).connect(gain).connect(audio.destination)
  noise.start(t)
  const bass=audio.createOscillator(), low=audio.createGain()
  bass.frequency.setValueAtTime(ion?780:146,t)
  bass.frequency.exponentialRampToValueAtTime(core?30:53,t+duration*0.26)
  low.gain.setValueAtTime(core?0.34:0.13,t)
  low.gain.exponentialRampToValueAtTime(0.001,t+duration)
  bass.connect(low).connect(audio.destination)
  bass.start(t);bass.stop(t+duration)
}

export function explosions(game: HTMLElement, mask:HTMLCanvasElement, scars:HTMLCanvasElement,
  context:()=>AudioContext|undefined, reduced=systemReduced) {
  let bursts:Burst[]=[]
  let finale: {side:number; start:number; pieces:ReturnType<typeof splitHull>} | undefined
  return {
    get active(){return !!bursts.length},
    disable(x:number,y:number,time:number,ion:boolean){
      bursts.push({x,y,start:time,size:84,kind:ion?'ion':'fire'})
    },
    destroy(side:number,time:number){
      game.classList.add('ending')
      game.dataset.lost=String(side)
      const [x,y]=centers[side]
      finale={side,start:time,pieces:splitHull(side,mask,scars)}
      for(const [delay,along,r] of [[0,-174,58],[0.2,131,72],[0.38,-75,83],[0.56,210,54],[0.68,0,202],[1.07,-145,106],[1.29,93,84]]){
        bursts.push({x:x+along*0.866,y:y+along*0.5,start:time+delay,size:r,kind:r>120?'core':'fire'})
      }
    },
    draw(c:Context,time:number){
      c.save()
      c.shadowBlur=0
      c.globalAlpha=1
      if(finale){
        const dt=time-finale.start-0.68
        if(dt>=0){
          game.classList.add('shattered')
          if(!reduced) finale.pieces(c,dt)
          if(!reduced && dt<0.65){
            const shift=8*(1-dt/0.65)**2
            game.style.translate=shift*Math.sin(dt*71)+'px '+shift*Math.cos(dt*56)+'px'
          } else game.style.translate=''
        }
      }
      for(const b of bursts) {
        if(!b.sounded && time>=b.start) {
          boom(context(),b.kind==='core',b.kind==='ion')
          b.sounded=true
        }
        blast(c,b,time,reduced)
      }
      bursts=bursts.filter(b=>time-b.start<(b.kind==='core'?2.45:1.24))
      c.restore()
    },
    reset(){
      bursts=[];finale=undefined
      game.classList.remove('ending','shattered')
      game.style.translate=''
      delete game.dataset.lost
    },
  }
}
