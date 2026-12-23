import './comic.css'
import { sky, shield } from './space.ts'
import { models } from './models.ts'
import { drawing } from './art.ts'
import {
  advance, arsenal, boost, boostText, detail, fire, flightTime, incoming, jump,
  jumpReady, newDuel, online, ready, reserve, systems, type System, type Event,
} from './combat.ts'

const el = (id: string) => document.getElementById(id)!
const button = (id: string) => el(id) as HTMLButtonElement
const game = el('battle')
const overlays = el('overlay')
const panels = [...document.querySelectorAll<HTMLCanvasElement>('.panel canvas')]
const tracer = (el('tracer') as HTMLCanvasElement).getContext('2d', { willReadFrequently: true })!
let duel = newDuel(), help = false, loaded = false, sound = false
let resetCamera = () => {}
const icons: Record<string,string> = {
  play:'M6 4L19 12 6 20Z', pause:'M8 4V20M16 4V20', sound:'M4 9H8L14 4V20L8 15H4ZM17 8Q22 12 17 16M20 4Q27 12 20 20',
  mute:'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M16 15L22 9', shield:'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z',
  wrench:'M15 3A6 6 0 0 0 9 11L2 18L6 22L13 15A6 6 0 0 0 21 8L17 11L13 7L16 3Z',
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

// Keep the callouts on separate rails while the pickup points rotate with
// the real mesh. The same points are used for fire, hits and damage smoke.
const tags = [
  [[373,246],[524,315],[175,499],[337,540]],
  [[872,60],[1119,210],[655,121],[890,387]],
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
function place(side:number,k:System,x:number,y:number) {
  const pin=pins[side][systems.indexOf(k)]
  pin.point=[x,y]
  const a = pin.line.children
  a[0].setAttribute('d','M'+pin.x+' '+pin.y+'L'+x+' '+y)
  a[1].setAttribute('cx',String(x))
  a[1].setAttribute('cy',String(y))
  a[2].setAttribute('transform','translate('+x+' '+y+')')
  a[2].setAttribute('d','M-6 -14H-14V-6 M6 -14H14V-6 M14 6V14H6 M-6 14H-14V6')
}
const weapons = arsenal.map((w,i)=>{
  const node = document.createElement('button')
  node.className='weapon'
  node.innerHTML='<div class="case"><em>'+(i+1)+'</em><strong>'+w.name+'</strong>'+drawing(i)+'<footer><i></i><span></span></footer></div><small></small>'
  node.onclick=()=>{duel.slot=i;paint();tone(360+70*i,0.065)}
  el('guns').append(node)
  return node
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
  set(el('status'),(['Weapons','Shields','Reactor'] as const).map((k,i)=>
    '<span class="'+(online(d.us,k)?'':'hurt')+'">'+icon(['wrench','shield','bolt'][i])+['WPN','SHD','PWR'][i]+'</span>').join(''))
  const jumpPct = Math.floor(d.jump*100)
  set(el('ftl'),'FTL <b>'+(jumpReady(d)?'Ready':jumpPct+'%')+'</b>')
  const watts = !reserve(d)?(online(d.us,'Reactor')?10:8):d.priority?16:12
  set(el('watts'),watts+'/16')
  set(el('meter'),cells(16,watts,'power'))
  el('meter').dataset.tip = hint('Reactor · '+watts+'/16',!reserve(d)?'Repair the reactor to recover reserve power.':d.priority?'Reserve routed to '+d.priority+'.':'Select a friendly system to route 4 reserve power and prioritise repairs.')
  set(el('lock'),'Targeting <b>Enemy '+d.target+'</b>')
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
  weapons.forEach((b,i)=>{
    const w=arsenal[i],pct=Math.floor(d.charges[i]*100),empty=i===2&&!d.ammo
    const live=ready(d,i)
    b.className='weapon'+(live?' loaded':'')+(d.slot===i?' chosen':'')
    b.setAttribute('aria-pressed',String(d.slot===i))
    b.style.setProperty('--pct',(empty?0:pct)+'%')
    set(b.querySelector('footer span')!,empty?'0':pct+'%')
    set(b.querySelector('small')!,empty?'Empty':!online(d.us,'Weapons')?'Offline':(live?'Ready':i===2?'Loading':'Charging')+(i===2?' ×'+d.ammo:''))
    b.dataset.tip=hint(w.name+' · '+w.seconds+'s',w.tip+'<br>Press '+(i+1)+' to select.')
  })
  const fireButton=button('fire')
  fireButton.disabled=!loaded || !ready(d,d.slot)
  set(fireButton,!online(d.us,'Weapons')?'Offline':d.slot===2&&!d.ammo?'Empty':d.charges[d.slot]<1?'Charging':'Fire')
  fireButton.dataset.tip=hint('Fire · Enter', 'Launch '+arsenal[d.slot].name+' at enemy '+d.target.toLowerCase()+'. Firing resumes combat.')
  button('jump').disabled=!jumpReady(d)
  button('jump').style.setProperty('--jump',jumpPct+'%')
  button('jump').dataset.tip=hint('FTL jump · '+jumpPct+'%',jumpReady(d)?'Leave the fight.':'Charge for 28 seconds with the bridge and reactor online. Boost the bridge to escape sooner.')
  set(el('pause'),icon(d.paused?'play':'pause')+(d.paused?d.started?'Resume':'Engage':'Pause'))
  el('pause').dataset.tip=hint('Tactical pause · Space', 'Stop time to select targets, weapons and repair priorities.')
  set(el('sound'),icon(sound?'sound':'mute'))
  el('sound').dataset.tip=hint('Sound effects',sound?'Mute audio.':'Enable audio.')
  el('help').dataset.tip=hint('How to play · ?', 'Open the combat guide or restart.')
  if (d.result && overlays.hidden) showPanel(false)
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
  const [x,y]=point(shot.enemy?0:1,shot.target)
  if(hit && !shot.miss) {
    hits.push({x,y,born:duel.time,color:arsenal[shot.slot].color})
    const shell=panels[shot.enemy?0:1].parentElement!
    shell.classList.add('flash')
    setTimeout(()=>shell.classList.remove('flash'),180)
  }
  tone(hit?125:[440,185,240,950][shot.slot],hit?0.36:0.24,true)
  shown='<b style="color:'+(shot.enemy?'#ff9587':'#acdfff')+'">'+(shot.enemy?'Vanguard':'Harrower')+' / '+e.text+'</b>'
  messageUntil=duel.time+1.9
}
function effects() {
  const c=tracer
  c.clearRect(0,0,1280,720)
  c.globalCompositeOperation='lighter'
  for(const shot of duel.shots) {
    const [x,y]=point(shot.enemy?1:0,'Weapons')
    const [a,b]=point(shot.enemy?0:1,shot.target)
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
  hits=hits.filter(h=>duel.time-h.born<0.72)
  for(const h of hits){
    const t=(duel.time-h.born)/0.72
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
}
function shoot(){
  if(!loaded || help || duel.result) return
  const e=fire(duel)
  if(e)event(e)
  paint()
}
function toggle() {
  if(!loaded||help||duel.result) return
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
  const report=result==='Victory'?'Harrower destroyed. Vanguard holds the Dead Zone.':result==='Escaped'?'Jump complete. Vanguard cleared the Dead Zone.':'Vanguard lost. The Synth Collective controls the sector.'
  overlays.innerHTML='<section role="dialog" aria-modal="true" class="modal"><h1>'+(guide?'Captain’s field guide':result)+'</h1>'+
    (guide?`<p><strong>1. Break their shields.</strong> Select an enemy label, choose a weapon with 1–4 and press Fire or Enter. Start with flak, then hit the exposed hull with the railgun. Missiles ignore shields. Ion jams systems through shields.</p>
    <p><strong>2. Watch the enemy lock.</strong> Select a label on Vanguard to send repair crews and route four reserve power units. Click again to release. A damaged reactor can cut the reserve. Damaged systems also repair slowly on their own.</p>
    <p><strong>3. Destroy the Harrower or jump out.</strong> FTL charges during combat. Boost the bridge to jump sooner. Hover over systems and weapons for details.</p>
    <p><strong>Space</strong> pauses time. Firing resumes it. Drag either model to rotate it. Double-click to reset the view.</p><button id="close">Back to duel</button>`:
    '<p>'+report+'</p><p>Time in combat · '+Math.floor(duel.time)+'s &nbsp; / &nbsp; Shots fired · '+duel.fired+' &nbsp; / &nbsp; Hull · '+duel.us.hull+'</p>')+
    '<button id="reset">New duel</button></section>'
  if(guide) button('close').onclick=closePanel
  button('reset').onclick=()=>{
    duel=newDuel();shown='';hits=[];messageUntil=0;resetCamera();effects();closePanel()
  }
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
  if (!b.dataset.tip || help) return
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
button('fire').onclick=shoot
button('pause').onclick=toggle
button('help').onclick=()=>showPanel(true)
button('jump').onclick=()=>{jump(duel);paint()}
button('sound').onclick=()=>{sound=!sound;tone(710,0.16);paint()}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return
  if(e.repeat){e.preventDefault();return}
  if(help){ if(e.key==='Escape'&&!duel.result)closePanel();return }
  if(e.key==='?'||e.key==='Escape')showPanel(true)
  else if(e.code==='Space')toggle()
  else if(e.key==='Enter')shoot()
  else if(/^[1-4]$/.test(e.key))weapons[Number(e.key)-1].click()
  else return
  e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){duel.paused=true;paint()}})
let last=performance.now(),hud=0
function frame(now:number){
  if(!duel.paused&&!duel.result&&!help){
    const events=advance(duel,Math.min(0.25,(now-last)/1000))
    for(const e of events)event(e)
    if(duel.time>messageUntil)shown=''
    if(now-hud>80 || events.length){paint();hud=now}
    if(duel.shots.length||hits.length||events.length) effects()
  }
  last=now
  requestAnimationFrame(frame)
}
paint()
models(el('hulls') as HTMLCanvasElement,place).then(reset=>{
  resetCamera=reset;loaded=true;el('load').hidden=true;paint()
}).catch(err=>{
  console.error(err)
  el('load').textContent='3D unavailable · Enable WebGL 2 and reload'
})
requestAnimationFrame(frame)
