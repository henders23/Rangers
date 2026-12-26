import test from 'node:test'
import assert from 'node:assert/strict'
import { comeHome, fight, land, newTale, party, taleKey } from '../src/tale.ts'
import { act, endTurn, living, updateSight, canFinish } from '../src/tactics.ts'
import { chain, planMove, threat } from '../src/manoeuvres.ts'
import { readSlot, secondKey, secondWatch, writeSlot } from '../src/secondWatch.ts'
import { intervene, pledge, standBy, grudge } from '../src/shipMemory.ts'
import { fieldOrders, shipbook } from '../src/shipbook.ts'
import { detail, record } from '../src/watch.ts'
import { startRupture, tear } from '../src/rupture.ts'
import { installField } from '../src/battlefield.ts'
import { walk } from './coyotes.ts'

function deck(force: 'human' | 'veyri') {
  const g = newTale(3, 'Captain')
  g.tale!.mission = 3
  const t = land(g, 'tale-hull')
  t.force = force
  t.walls = []
  t.cover = []
  t.drift = false
  t.wave = 0
  t.field!.loft.clear()
  t.field!.steps = []
  t.field!.live = []
  t.field!.gone = []
  const [a, b] = living(t,false)
  const enemies = t.units.filter(u => u.hostile)
  const e = enemies[0]
  for (const u of enemies) Object.assign(u,{hp:0,inbound:false})
  Object.assign(e,{pos:87,hp:10,range:6})
  a.pos = 84
  b.pos = 100
  updateSight(t)
  planMove(t)
  return {g,t,a,b,e,enemies}
}

test('telegraphed displacement and retreat resolve on the exact advertised tile', () => {
  for (const force of ['human','veyri'] as const) {
    const {t,a,e} = deck(force)
    const p = threat(t)!
    assert.ok(!p.stopped && fieldOrders(t).includes(p.text))
    endTurn(t, () => 0.99)
    assert.equal((force === 'human' ? e : a).pos,p.to)
    assert.equal(t.cues.filter(c => c.kind === 'fire').length,force === 'human' ? 1 : 0)
  }
})

test('pinning, blocking, bracing, moving or losing sight interrupts the plan', () => {
  for (const action of ['pin','block','brace','move','fog']) {
    const {t,a,b,e} = deck('veyri')
    const p = threat(t)!
    if (action === 'pin') e.suppressed = true
    if (action === 'block') b.pos = p.to
    if (action === 'brace') a.guard = true
    if (action === 'move') a.pos--
    if (action === 'fog') t.field!.sight.delete(e.pos)
    assert.ok(threat(t)!.stopped,action)
    const before = a.pos
    endTurn(t, () => 0.99)
    assert.equal(a.pos,before)
  }
  const {t} = deck('human')
  t.detail!.mode = 'Story'
  planMove(t)
  assert.equal(threat(t),undefined)
})

test('the glass preview matches a cascading kill and a braced bystander is safe', () => {
  const {t,a,b,enemies} = deck('veyri')
  const [first,second,third] = enemies
  for (const [i,u] of [first,second,third].entries()) Object.assign(u,{pos:85+i,husk:true,hp:3})
  b.pos = 103
  b.guard = true
  const hp = b.hp
  updateSight(t)
  const preview = chain(t,first)
  assert.equal(preview.get(third),3)
  assert.equal(preview.get(a),1)
  assert.ok(!preview.has(b))
  act(t,'melee',t.units.indexOf(first),()=>0)
  assert.equal(third.hp,0)
  assert.deepEqual(t.cues.slice(0,3).map(c => c.kind),['fire','blast','blast'])
  assert.equal(b.hp,hp)
})

test('both new collapses leave a longer route and no isolated deck in either orientation', () => {
  for (const id of ['tale-haul','tale-seal']) for (const flip of [0,1]) {
    const t = land(newTale(),id)
    t.field = undefined
    t.landSeed = flip
    installField(t,'wreck')
    const before = walk(t,t.exit)
    startRupture(t)
    tear(t)
    const after = walk(t,t.exit)
    assert.ok(after.get(t.objective)! > before.get(t.objective)!,id)
    for (const pos of before.keys()) if (!t.field!.gone.includes(pos)) assert.ok(after.has(pos),id+' '+pos)
  }
})

test('a friend can take a hit once, only in reach and with enough HP, and the bunk remembers', () => {
  const g = newTale(), m = g.tale!.watch!
  m.bonds.push('0:1')
  assert.ok(!pledge(g,1,2))
  assert.ok(pledge(g,1,0))
  const t = land(g,'tale-hull'), [a,b] = living(t,false)
  a.hp = 0
  b.pos = 180
  intervene(t,a)
  assert.equal(a.hp,0)
  b.pos = a.pos+1
  b.hp = 3
  assert.ok(!standBy(t)?.ready)
  b.hp = 5
  intervene(t,a)
  assert.equal(a.hp,1)
  assert.equal(b.hp,2)
  assert.ok(!standBy(t))
  record(g,'tale-hull','Hulk',true,undefined,t)
  assert.ok(!m.pledge)
  assert.match(shipbook(g,'quarters-1',String),/took a hit for/)
})

test('a broken promise costs trust until the pair helps each other', () => {
  const g = newTale(), m = g.tale!.watch!
  m.bonds.push('0:1','1:2')
  m.quarrels = [{who:1,gone:2,word:'go',end:'left',told:1}]
  const t = land(g,'tale-hull')
  assert.ok(grudge(m,1))
  assert.deepEqual(t.detail!.bonds,['1:2'])
  t.detail!.helped.push('0:1')
  record(g,'tale-hull','Hulk',true,undefined,t)
  assert.ok(detail(m,'tale-hull',1).bonds.includes('0:1'))
})

test('heavy battle damage leaves an inspectable patch after repairs', () => {
  const g = newTale()
  const battle = fight(g,'tale-ambush')
  battle.hp = 0
  comeHome(g,'tale-ambush',false,{battle})
  g.hull = 100
  assert.match(shipbook(g,'quarters',String),/sb:plate-1/)
  assert.match(shipbook(g,'plate-1',String),/60 hull/)
})

function finished() {
  const g = newTale(9,'Captain')
  Object.assign(g.tale!, {mission:12,step:'home',box:'sold',choice:'stayed',truth:'truth',ledger:'leaked',pact:'shared',wray:'cleared',late:'humans',pods:'covered',heart:'line'})
  return g
}
test('second watch has a separate recoverable checkpoint and never touches the original', () => {
  const store = new Map<string,string>()
  const storage = { getItem:(k:string)=>store.get(k) ?? null, setItem:(k:string,v:string)=>store.set(k,v) }
  assert.equal(secondWatch(newTale()),undefined)
  const original = finished()
  writeSlot(storage,original)
  const raw = store.get(taleKey)
  const second = secondWatch(readSlot(storage,taleKey)!)!
  writeSlot(storage,second)
  second.day++
  assert.throws(()=>writeSlot({...storage,setItem(k,v){if(k === secondKey) throw Error('quota');store.set(k,v)}},second))
  assert.equal(readSlot(storage,secondKey)!.day,1)
  writeSlot(storage,second)
  assert.equal(readSlot(storage,secondKey)!.day,2)
  store.set(secondKey,'{')
  assert.equal(readSlot(storage,secondKey)!.day,1)
  assert.equal(store.get(taleKey),raw)
})

test('second watch remembers both endings, remixes the flagship and posts Old Iron', () => {
  for (const heart of ['ship','line']) {
    const original = finished()
    Object.assign(original.tale!,{heart})
    const g = secondWatch(original)!
    assert.deepEqual(party(g),[0,6,10,2])
    const t = land(g,'tale-hull'), ordinary = land(newTale(1,'Captain'),'tale-hull')
    assert.equal(t.meds,ordinary.meds+Number(heart === 'ship'))
    assert.equal(t.units[0].ap,ordinary.units[0].ap+Number(heart === 'line'))
    assert.equal(t.recorder,ordinary.objective)
    assert.ok(walk(t,t.exit).has(t.objective))
    for (const e of t.units.filter(u=>u.hostile)) Object.assign(e,{inbound:false,hp:0})
    assert.ok(!canFinish(t))
    t.units[0].pos = t.objective
    act(t,'secure')
    assert.equal(t.objective,ordinary.objective)
    assert.equal(t.carrier,-1)
    assert.equal(land(g,'tale-docks').objective,land(newTale(),'tale-docks').recorder)
    assert.ok(land(g,'tale-hall').units.some(u=>u.name === 'Old Iron'))
  }
})
