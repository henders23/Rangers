import test from 'node:test'
import assert from 'node:assert/strict'
import { mark, nextPlate, readScars } from '../src/duel/hull.ts'
import { newDuel, advance, fire, flightTime, incoming, toggleLock, power, gunPower, online, ready, systems, boost } from '../src/duel/combat.ts'

test('the first salvo is manual and tactical pause freezes both weapons and shots', () => {
  const d = newDuel()
  const initial = structuredClone(d)
  advance(d, 40)
  assert.deepEqual(d, initial)
  assert.equal(fire(d)?.shot.slot, 1)
  assert.equal(fire(d), undefined)
  d.paused = true
  const paused = structuredClone(d)
  advance(d, 40)
  assert.deepEqual(d, paused)
  d.paused = false
  advance(d, flightTime + 0.02)
  assert.equal(d.them.shields, 0)
  assert.equal(d.them.hull, d.them.max)
})

test('a missile bypasses shields, keeps its original lock, consumes ammo and damages the targeted system', () => {
  for (const name of systems) {
    const d = newDuel()
    d.target = name
    d.slot = 2
    d.charges[2] = 1
    fire(d)
    d.target = name === 'Bridge' ? 'Reactor' : 'Bridge'
    advance(d, 0.7)
    assert.equal(d.them.hull, d.them.max - 3)
    assert.equal(d.them.parts[name].hp, 1)
    assert.equal(d.them.parts[d.target].hp, 3)
    assert.equal(d.ammo, 3)
    d.charges[2] = 1
    d.ammo = 0
    assert.ok(!ready(d, 2))
  }
})

test('ion disables enemy weapons through the barrier and charging resumes after recovery', () => {
  const d = newDuel()
  d.slot = 3
  d.charges[3] = 1
  fire(d)
  advance(d, 0.8)
  assert.equal(d.them.shields, 2)
  assert.ok(!online(d.them, 'Weapons'))
  const held = d.enemyCharge
  advance(d, 4)
  assert.equal(d.enemyCharge, held)
  advance(d, 1)
  assert.ok(d.enemyCharge > held)
})

test('every announced enemy target takes real system damage or a jam', () => {
  const targets = new Set()
  for (let i = 0; i < 8; i++) {
    const d = newDuel()
    d.us.shields = 0
    d.salvo = i
    const {target, slot} = incoming(d)
    targets.add(target)
    d.paused = false
    d.enemyCharge = 0.99
    advance(d, 0.74)
    const p = d.us.parts[target]
    assert.ok(slot === 3 ? p.jam > 0 : p.hp < 3)
  }
  assert.equal(targets.size, systems.length)
})

test('repair priority works during a brownout and restores reactor reserve', () => {
  const d = newDuel()
  d.us.parts.Reactor.hp = 1
  d.priority = 'Reactor'
  d.paused = false
  assert.ok(!boost(d, 'Reactor'))
  advance(d, 3.15)
  assert.ok(boost(d, 'Reactor'))
  d.us.parts.Weapons.hp = 0
  assert.equal(fire(d), undefined)
  d.priority = 'Weapons'
  advance(d, 3.1)
  assert.ok(online(d.us,'Weapons'))
})


test('active gunnery wins, inactivity loses and neither result can be undone by firing or locking', () => {
  for (const active of [false,true]) {
    const d = newDuel()
    d.paused = false
    for (let i = 0; i < 130 && !d.result; i++) {
      if (active) for (const slot of [1,0,2,3]) {
        d.slot = slot
        if (fire(d)) break
      }
      advance(d, 0.8)
    }
    assert.equal(d.result, active ? 'Victory' : 'Defeat')
    const final = structuredClone(d)
    fire(d)
    advance(d,10)
    toggleLock(d, 1)
    assert.deepEqual(d,final)
  }
})

test('two locks keep distinct targets, survive pause, repeat and toggle off independently', () => {
  const d = newDuel()
  d.target = 'Shields'
  toggleLock(d,1)
  d.target = 'Weapons'
  toggleLock(d,0)
  d.target = 'Bridge'
  assert.ok(!d.paused)
  const shots = advance(d,1.8).filter(e=>e.type==='shot')
  assert.deepEqual(shots.map(e=>e.shot.target),['Shields','Weapons'])
  d.paused=true
  toggleLock(d,0)
  assert.ok(d.paused)
  assert.deepEqual(advance(d,50),[])
  d.paused=false
  const second=advance(d,9).filter(e=>e.type==='shot'&&!e.shot.enemy)
  assert.ok(second.length>0)
  assert.ok(second.every(e=>e.shot.target==='Shields'))
  toggleLock(d,1)
  assert.ok(!advance(d,4).some(e=>e.type==='shot'&&!e.shot.enemy))
})

test('locks wait for working guns and disengage on last missile', () => {
  const d = newDuel()
  d.us.parts.Weapons.jam=1
  d.ammo=1
  d.charges[2]=1
  toggleLock(d,2)
  assert.equal(gunPower(d),0)
  advance(d,0.75)
  assert.equal(d.ammo,1)
  advance(d,0.5)
  assert.equal(d.ammo,0)
  toggleLock(d,2)
  assert.equal(d.locks[2],null)
  assert.equal(d.fired,1)
})

test('gun and total power track boosts and damage',()=>{
  const d = newDuel()
  assert.deepEqual([gunPower(d),power(d)],[3,12])
  d.priority='Weapons'
  assert.deepEqual([gunPower(d),power(d)],[4,16])
  d.priority='Shields'
  assert.deepEqual([gunPower(d),power(d)],[3,16])
  d.us.parts.Reactor.hp=1
  assert.deepEqual([gunPower(d),power(d)],[2,8])
})

test('only a penetrating physical hit marks a hull',()=>{
  for(const slot of [0,1,2,3]) for(const cells of [0,4]){
    const d=newDuel()
    d.them.shields=cells
    d.charges[slot]=1
    fire(d,slot)
    const e=advance(d,0.75).find(e=>e.type==='impact')
    assert.equal(e?.breach,slot===2 || (cells===0 && slot!==3))
  }
})

test('Kestrel 9 plate scars survive repeated battles and never grow beyond the fitted locations',()=>{
  let scars=readScars(null)
  for(let i=0;i<20;i++) for(const k of systems) {
    assert.equal(nextPlate(scars,0,k),i%6)
    mark(scars,0,k,i%3)
    const loaded=readScars(JSON.stringify(scars))
    assert.deepEqual(scars,loaded)
    scars=loaded
  }
  assert.equal(scars.length,24)
  assert.deepEqual(readScars('corrupted'),[])
  assert.deepEqual(readScars('[null,{"target":"Bridge","index":999}]'),[])
})

test('entering an outage triggers one explosion per disable, including ion outages',()=>{
  for(const slot of [0,1,2,3]){
    const d=newDuel()
    d.them.shields=0
    d.them.parts.Weapons.hp=1
    for(let salvo=0;salvo<2;salvo++){
      d.charges[slot]=1
      fire(d,slot)
      const hit=advance(d,0.7).find(e=>e.type==='impact')
      assert.equal(hit?.disabled,salvo===0)
    }
  }
})
