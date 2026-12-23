import './comic.css'
import { sky, shield } from './space.ts'
import { damageLayer } from './damage.ts'
import { explosions } from './explosions.ts'
import { models } from './models.ts'
import { drawing } from './art.ts'
import {
  advance, arsenal, boost, boostText, detail, fire, flightTime, incoming, gunPower, power, toggleLock,
  newDuel, online, ready, reserve, systems, type System, type Event,
} from './combat.ts'

const el = (id: string) => document.getElementById(id)!
const button = (id: string) => el(id) as HTMLButtonElement
const game = el('battle')
const overlays = el('overlay')
const panels = [...document.querySelectorAll<HTMLCanvasElement>('.panel canvas')]
const tracer = (el('tracer') as HTMLCanvasElement).getContext('2d', { willReadFrequently: true })!
let duel = newDuel(), help = false, loaded = false, sound = true

let finishTime = 0
let blasts: ReturnType<typeof explosions> | undefined
let damage: ReturnType<typeof damageLayer> | undefined
const icons: Record<string,string> = {
  play:'M6 4L19 12 6 20Z', pause:'M8 4V20M16 4V20', sound:'M4 9H8L14 4V20L8 15H4ZM17 8Q22 12 17 16M20 4Q27 12 20 20',
  mute:'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M16 15L22 9', shield:'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z',
  lock:'M6 10V8a6 6 0 0 1 12 0v2M4 10H20V22H4ZM12 14V18',
  aim:'M12 0V7M12 17V24M0 12H7M17 12H24M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0',
  bolt:'M13 1L4 14H11L10 23L20 10H13Z',
}
const icon = (k:string) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const hint = (title:string,text:string) => '<strong>'+title+'</strong>'+text
let scale = 1
function fit() {
  scale = Math.min(innerWidth/1280,innerHeight/720)
  game.style.transform='translate(-50%,-50%) scale('+scale+')'
}
fit()
window.addEventListener('resize',fit)
sky(el('sky') as HTMLCanvasElement)
panels.forEach((c,i)=>shield(c,!!i))

// Fixed label rails with projected subsystem hardpoints.
const tags = [
  [[342,146],[503,304],[125,402],[289,490]],
  [[882,54],[1140,248],[643,111],[843,395]],
]
const pins = tags.map((labels,side)=>labels.map(([x,y],index)=>{
  const k = systems[index]
  const key = side+'-'+k
  el('pins').insertAdjacentHTML('beforeend','<button class="pin" id="pin'+key+'" data-side="'+side+'" style="left:'+x+'px;top:'+y+'px">'+k+'<span class="hp"></span><small></small></button>')
  el('lines').insertAdjacentHTML('beforeend','<g id="line'+key+'"><path/><circle r="4"/><path class="cross"/></g>')
  const node = button('pin'+key)
  node.setAttribute('aria-label',(side?'Target enemy ':'Assign reserve and repairs to ')+k)
  node.onclick=()=>{
    if (side) duel.target=k
    else duel.priority=duel.priority===k?null:k
    paint()
    clearTimeout(timer)
    el('tip').hidden=true
    tone(520,0.06)
  }
  return { node, line: el('line'+key), x, y, point:[x,y] }
}))
function redrawPins(){
  pins.forEach((labels,side)=>labels.forEach(({point},i)=>place(side,systems[i],point[0],point[1])))
}
function place(side:number,k:System,x:number,y:number) {
  const pin=pins[side][systems.indexOf(k)]
  pin.point=[x,y]
  // Leave the torn plate visible instead of covering its centre with the pin.
  const setback=damage?.hasScar(side,k)?16:0
  const length=Math.hypot(x-pin.x,y-pin.y)
  x+=(pin.x-x)*setback/length
  y+=(pin.y-y)*setback/length
  const a = pin.line.children
  a[0].setAttribute('d','M'+pin.x+' '+pin.y+'L'+x+' '+y)
  a[1].setAttribute('cx',String(x))
  a[1].setAttribute('cy',String(y))
  a[2].setAttribute('transform','translate('+x+' '+y+')')
  a[2].setAttribute('d','M-6 -14H-14V-6 M6 -14H14V-6 M14 6V14H6 M-6 14H-14V6')
}
const weapons = arsenal.map((w,i)=>{
  const node = document.createElement('article')
  node.className='weapon'
  node.innerHTML=`<header><em>${i+1}</em><strong>${w.name}</strong><small></small></header>
    <div class="display">${drawing(i)}<div class="supply"><output></output><span class="pips"></span></div></div>
    <div class="charge"><i></i></div>
    <footer><button class="fire">Fire</button><button class="auto">${icon('lock')}<span>Lock fire</span></button></footer>`
  const manual=node.querySelector<HTMLButtonElement>('.fire')!
  const auto=node.querySelector<HTMLButtonElement>('.auto')!
  manual.setAttribute('aria-label','Fire '+w.name)
  auto.setAttribute('aria-label','Lock fire '+w.name)
  manual.onclick=()=>shoot(i)
  auto.onclick=()=>{
    if (!loaded || help || duel.result) return
    toggleLock(duel,i)
    tone(duel.locks[i]?620:310,0.09)
    paint()
  }
  node.querySelector('header')!.dataset.tip=hint(w.name+' · '+w.seconds+'s',w.tip)
  el('guns').append(node)
  return {node,manual,auto}
})
function set(node:Element,html:string) {
  if (node.getAttribute('data-last')===html) return
  node.innerHTML=html
  node.setAttribute('data-last',html)
}
const cells = (n:number,filled:number,accent='') => Array.from({length:n},(_,i)=>
  '<i class="'+(i<filled?'on '+(i>=12 && accent==='power'?'over':accent):'')+'"></i>').join('')
function bar(id:string, current:number,max:number,n:number,accent='') {
  set(el(id),cells(n,Math.ceil(n*current/max),accent))
  el(id).setAttribute('aria-label',current+' of '+max)
  el(id).dataset.tip = hint(id.includes('Hull')?'Hull integrity':'Shield strength',current+' / '+max)
}
function hintFor(side:number,k:System) {
  const s=side?duel.them:duel.us
  const p=s.parts[k]
  return hint((side?'Target ':'Manage ')+k+' · '+p.hp+'/3',detail[k]+'<br>'+
    (side?'Click to lock this system.':(duel.priority===k?'Click to release priority.':'Click to direct repairs and reserve power.')+'<br>'+boostText[k]+'.'))
}
let shown = ''
let messageUntil = 0
function paint() {
  const d=duel
  game.classList.toggle('running',!d.paused && !d.result && !help)
  bar('ourHull',d.us.hull,d.us.max,12,d.us.hull<7?'bad':d.us.hull<14?'warn':'')
  bar('ourShield',d.us.shields,4,4)
  bar('enemyHull',d.them.hull,d.them.max,12)
  bar('enemyShield',d.them.shields,4,12)
  const next = incoming(d)
  const attack = online(d.them,'Weapons')
  set(el('threat'),attack ? 'Lock on '+next.target+' · '+Math.floor(d.enemyCharge*100)+'%' : 'Enemy weapons offline')
  el('warning').style.setProperty('--charge',d.enemyCharge*100+'%')
  el('threat').dataset.tip = hint('Incoming · '+arsenal[next.slot].name,'Enemy targeting your '+next.target.toLowerCase()+'. The weapon fires at 100%.')
  const watts = power(d)
  set(el('hullValue'),d.us.hull+'/'+d.us.max)
  set(el('shieldValue'),d.us.shields+'/4')
  set(el('watts'),watts+'/16')
  set(el('meter'),cells(16,watts,'power'))
  el('meter').dataset.tip = hint('Reactor · '+watts+'/16',!reserve(d)?'Repair the reactor to recover reserve power.':d.priority?'Reserve routed to '+d.priority+'.':'Select a friendly system to route 4 reserve power and prioritise repairs.')
  set(el('lock'),icon('aim')+'Target <strong>Enemy '+d.target+'</strong>')
  set(el('message'),shown)
  for (const side of [0,1]) {
    const s = side?d.them:d.us
    panels[side].style.opacity = String(s.shields?0.41+s.shields*0.1475:0)
    pins[side].forEach(({node,line},i)=>{
      const k=systems[i], p=s.parts[k]
      const focus=side?d.target===k:d.priority===k
      const down=!online(s,k)
      const danger=!side && attack && d.enemyCharge>0.64 && next.target===k
      node.className='pin'+(focus?side?' locked':' boosted':'')+(down?' down':'')+(danger?' incoming':'')
      node.setAttribute('aria-pressed',String(focus))
      set(node.querySelector('.hp')!,cells(3,p.hp))
      set(node.querySelector('small')!,p.jam>0?'Ion '+Math.ceil(p.jam)+'s':danger?'Incoming':!p.hp?'Offline':!side&&focus?boost(d,k)?'+4 PWR':'Repair':p.hp<3?'Repair '+Math.floor(p.repair/9*100)+'%':'')
      line.style.setProperty('--pin',danger?'#ff705c':focus?side?'#ffc057':'#95eeff':'#f8f2dd')
      line.children[2].setAttribute('visibility',focus || danger?'visible':'hidden')
      node.dataset.tip=hintFor(side,k)
    })
  }
  weapons.forEach(({node,manual,auto},i)=>{
    const w=arsenal[i], pct=Math.floor(d.charges[i]*100), empty=i===2&&!d.ammo
    const live=ready(d,i), lock=d.locks[i]
    node.classList.toggle('loaded',live)
    node.classList.toggle('locked',!!lock)
    node.style.setProperty('--pct',(empty?0:pct)+'%')
    set(node.querySelector('small')!,empty?'Empty':!online(d.us,'Weapons')?'Offline':(live?'Ready':pct+'%')+(i===2?' ×'+d.ammo:''))
    const supply=node.querySelector<HTMLElement>('.supply')!
    set(supply.querySelector('output')!,icon('bolt')+'Power')
    set(supply.querySelector('.pips')!,cells(4,gunPower(d)))
    supply.dataset.tip=hint('Gun power · '+gunPower(d)+'/4','Boost Weapons to increase power to all four guns. The long bar tracks their charge.')
    manual.disabled=!live||!loaded
    manual.dataset.tip=hint('Fire · '+(i+1),w.tip+'<br>Single shot at enemy '+d.target.toLowerCase()+'.')
    auto.disabled=empty||!loaded||!!d.result
    auto.setAttribute('aria-pressed',String(!!lock))
    set(auto.querySelector('span')!,lock || 'Lock fire')
    auto.dataset.tip=hint('Lock fire · Shift + '+(i+1),lock?'Firing at '+lock.toLowerCase()+'. Click to stop.':'Repeat fire at '+d.target.toLowerCase()+' whenever ready. Click again to stop.')
  })
  set(el('pause'),icon(d.paused?'play':'pause')+(d.paused?d.started?'Resume':'Engage':'Pause'))
  el('pause').dataset.tip=hint('Tactical pause · Space', 'Stop time to select targets, weapons and repair priorities.')
  set(el('sound'),icon(sound?'sound':'mute'))
  el('sound').dataset.tip=hint('Sound effects',sound?'Mute audio.':'Enable audio.')
  el('help').dataset.tip=hint('How to play · ?', 'Open the combat guide or restart.')
  button('help').disabled=button('pause').disabled=!!d.result
  if (d.result) {
    set(el('threat'),d.result==='Victory'?'Signal lost':'Engagement ended')
    set(el('message'),'')
  }
}
let audio: AudioContext | undefined
function tone(hz:number,duration:number,rough=false) {
  if (!sound) return
  audio ??= new AudioContext()
  if (audio.state==='suspended') void audio.resume()
  const osc=audio.createOscillator(),gain=audio.createGain(), now=audio.currentTime
  osc.type=rough?'sawtooth':'triangle'
  osc.frequency.setValueAtTime(hz,now)
  osc.frequency.exponentialRampToValueAtTime(hz*0.23,now+duration)
  gain.gain.setValueAtTime(0.08,now)
  gain.gain.exponentialRampToValueAtTime(0.0001,now+duration)
  osc.connect(gain).connect(audio.destination)
  osc.start();osc.stop(now+duration)
}
type Hit = { x:number; y:number; born:number; color:string }
let hits: Hit[]=[]
function point(side:number,k:System) {return pins[side][systems.indexOf(k)].point}
function event(e:Event) {
  const { shot } = e, hit = e.type==='impact'
  const side=shot.enemy?0:1
  const [x,y]=e.breach ? damage!.aim(side,shot.target) : point(side,shot.target)
  if (e.breach) {damage!.impact(side,shot.target,shot.slot);redrawPins()}
  if(e.disabled) blasts?.disable(x,y,duel.time,shot.slot===3)
  if(hit && !shot.miss && !e.disabled) {
    hits.push({x,y,born:duel.time,color:arsenal[shot.slot].color})
    const shell=panels[shot.enemy?0:1].parentElement!
    shell.classList.add('flash')
    setTimeout(()=>shell.classList.remove('flash'),180)
  }
  tone(hit?125:[440,185,240,950][shot.slot],hit?0.36:0.24,true)
  shown='<b style="color:'+(shot.enemy?'#ff9587':'#acdfff')+'">'+(shot.enemy?'Mantis':'Harrower')+' / '+e.text+'</b>'
  messageUntil=duel.time+1.9
}
function effects() {
  const c=tracer
  c.clearRect(0,0,1280,720)
  c.globalCompositeOperation='lighter'
  c.shadowBlur=0
  for(const shot of duel.result ? [] : duel.shots) {
    const [x,y]=point(shot.enemy?1:0,'Weapons')
    const penetrates=shot.slot===2 || (shot.slot!==3 && !(shot.enemy?duel.us:duel.them).shields)
    const [a,b]=penetrates?damage!.aim(shot.enemy?0:1,shot.target):point(shot.enemy?0:1,shot.target)
    const f=1-shot.left/flightTime
    const color=arsenal[shot.slot].color
    c.shadowColor=color;c.shadowBlur=14
    for(let n=0;n<(shot.slot===1?6:1);n++){
      const q=Math.max(0,f-0.19)
      const offset=n?Math.sin(n*37)*21:0
      c.beginPath()
      c.moveTo(x+(a-x)*q,y+(b-y)*q+offset)
      c.lineTo(x+(a-x)*f,y+(b-y)*f+offset+(shot.miss?-110*f:0))
      c.strokeStyle=color;c.lineWidth=n?2:7;c.stroke()
      c.strokeStyle='#fff';c.lineWidth=2;c.stroke()
    }
  }
  hits=hits.filter(h=>duel.time+finishTime-h.born<0.72)
  for(const h of hits){
    const t=(duel.time+finishTime-h.born)/0.72
    c.shadowColor=h.color;c.shadowBlur=10;c.globalAlpha=1-t
    const g=c.createRadialGradient(h.x,h.y,0,h.x,h.y,72)
    g.addColorStop(0,'white');g.addColorStop(0.33,h.color);g.addColorStop(1,'#f8572300')
    c.fillStyle=g;c.fillRect(h.x-72,h.y-72,144,144)
    c.strokeStyle='#ffca70';c.lineWidth=2
    for(let j=0;j<24;j++){
      const a=j*2.4, r=t*(43+8*(j%9))
      c.beginPath();c.moveTo(h.x+r*Math.cos(a),h.y+r*Math.sin(a))
      c.lineTo(h.x+(r+13)*Math.cos(a),h.y+(r+13)*Math.sin(a));c.stroke()
    }
    c.globalAlpha=1
  }
  blasts?.draw(c,duel.time+finishTime)
}
function shoot(i: number){
  if(!loaded || help || duel.result) return
  const e=fire(duel,i)
  if(e)event(e)
  paint()
}
function toggle() {
  if(!loaded||help||duel.result) return
  if(!duel.started) tone(410,0.12)
  duel.started=true
  duel.paused=!duel.paused
  paint()
}
function showPanel(guide:boolean) {
  help=true
  game.classList.remove('running')
  for (const child of game.querySelectorAll<HTMLElement>(':scope > *:not(#overlay)')) child.inert=true
  overlays.hidden=false
  el('tip').hidden=true
  const result=duel.result
  const report=result==='Victory'?'Harrower destroyed. Mantis holds the Dead Zone.':'Mantis lost. The Synth Collective controls the sector.'
  overlays.innerHTML='<section role="dialog" aria-modal="true" class="modal"><h1>'+(guide?'Captain’s field guide':result)+'</h1>'+
    (guide?`<p><strong>1. Aim and fire.</strong> Click an enemy system. Fire shoots once when charged. Lock Fire repeats on that system until you click it again. Each gun can hold a different target.</p>
    <p><strong>2. Break their shields.</strong> Open with flak, then fire the railgun. Missiles bypass shields. Ion blasts jam systems. The long bars show charge and the four small bars show power.</p>
    <p><strong>3. Protect Mantis.</strong> Click a friendly system for priority repairs and reserve power. Click again to release. A reactor hit can cut reserve power.</p>
    <p><strong>Space</strong> pauses time. <strong>1–4</strong> fire once and resume. <strong>Shift + 1–4</strong> toggle locks. You can change locks while paused.</p><button id="close">Back to duel</button>`:
    '<p>'+report+'</p><p>Time in combat · '+Math.floor(duel.time)+'s &nbsp; / &nbsp; Shots fired · '+duel.fired+' &nbsp; / &nbsp; Hull · '+duel.us.hull+'</p>')+
    '<button id="reset">New duel</button>'+
    (damage?.count?`<div class="refit"><span>Mantis · ${damage.count} scar${damage.count===1?'':'s'} retained${damage.persistent?'':' this session'}</span><button id="refit">Refit &amp; restart</button></div>`:'')+'</section>'
  if(guide) button('close').onclick=closePanel
  function restart(refit:boolean) {
    blasts?.reset()
    finishTime=0
    damage?.reset(refit)
    if(loaded) redrawPins()
    duel=newDuel();shown='';hits=[];messageUntil=0;effects();closePanel()
  }
  button('reset').onclick=()=>restart(false)
  if(el('refit')) button('refit').onclick=()=>restart(true)
  button(guide?'close':'reset').focus()
}
function closePanel(){
  help=false
  overlays.hidden=true
  for (const child of game.querySelectorAll<HTMLElement>(':scope > *:not(#overlay)')) child.inert=false
  paint()
}
function showTip(b:HTMLElement){
  const tip=el('tip')
  if (!b.dataset.tip || help || duel.result) return
  tip.innerHTML=b.dataset.tip
  tip.hidden=false
  const r=b.getBoundingClientRect(),p=game.getBoundingClientRect()
  const x=(r.left+r.width/2-p.left)/scale, y=(r.top-p.top)/scale
  tip.style.left=Math.min(1258-tip.offsetWidth,Math.max(22,x-tip.offsetWidth/2))+'px'
  tip.style.top=(y>315?y-tip.offsetHeight-12:y+r.height/scale+12)+'px'
}
let timer=0
game.onpointerover=e=>{
  const b=(e.target as Element).closest<HTMLElement>('[data-tip]')
  clearTimeout(timer)
  el('tip').hidden=true
  if(b)timer=window.setTimeout(()=>showTip(b),480)
}
game.onpointerdown=()=>{clearTimeout(timer);el('tip').hidden=true}
game.onpointerout=()=>{clearTimeout(timer);el('tip').hidden=true}
button('pause').onclick=toggle
button('help').onclick=()=>showPanel(true)
button('sound').onclick=()=>{
  sound=!sound
  if (!sound) {void audio?.close();audio=undefined}
  tone(710,0.16);paint()
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return
  if(e.repeat){e.preventDefault();return}
  if(help){ if(e.key==='Escape'&&!duel.result)closePanel();return }
  if(duel.result || !loaded) return
  if(e.key==='?'||e.key==='Escape')showPanel(true)
  else if(e.code==='Space')toggle()
  else if(/^Digit[1-4]$/.test(e.code)){
    const gun=weapons[Number(e.code.slice(-1))-1]
    if (e.shiftKey) gun.auto.click()
    else gun.manual.click()
  }
  else return
  e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){duel.paused=true;paint()}})
let last=performance.now(),hud=0
function frame(now:number){
  if(duel.result && !help && !document.hidden) {
    finishTime+=Math.max(0,Math.min(0.25,(now-last)/1000))
    effects()
    if(finishTime>=3.45) showPanel(false)
  } else if(!duel.paused&&!duel.result&&!help){
    const events=advance(duel,Math.min(0.25,(now-last)/1000))
    for(const e of events)event(e)
    if(duel.result) {
      blasts?.destroy(duel.result==='Victory'?1:0,duel.time)
      el('tip').hidden=true
    }
    if(duel.time>messageUntil)shown=''
    if(now-hud>80 || events.length){paint();hud=now}
    if(duel.shots.length||hits.length||events.length||blasts?.active) effects()
    damage?.animate(duel)
  }
  last=now
  requestAnimationFrame(frame)
}
paint()
models(el('hulls') as HTMLCanvasElement,place).then(mask=>{
  const context=(id:string)=>(el(id) as HTMLCanvasElement).getContext('2d',{willReadFrequently:true})!
  blasts=explosions(game,mask,el('scars') as HTMLCanvasElement,()=>sound?audio:undefined)
  damage=damageLayer(mask,context('scars'),context('vents'),point)
  redrawPins()
  loaded=true;el('load').hidden=true;paint()
}).catch(err=>{
  console.error(err)
  el('load').textContent='3D unavailable · Enable WebGL 2 and reload'
})
requestAnimationFrame(frame)
