import assert from 'node:assert/strict'
import test from 'node:test'
import { fight, newTale } from '../src/tale.ts'
import { begin, odds, send } from '../src/wing.ts'
import { find, gunOrder, step, strength } from '../src/battle.ts'
import { doctrine, interval, readout } from '../src/duel/doctrine.ts'

function encounter(id: string, index = 0) {
  const b = fight(newTale(12, 'Story'), id)
  b.aim = undefined
  send(b,-1,index)
  begin(b)
  b.paused = false
  const e = b.enemies[b.index]
  const tick = (time: number) => step(b,time,()=>0.93)
  const rail = () => {
    b.battery!.d.charges[0] = 1
    b.battery!.d.target = 'Shields'
    e.shield = 0
    const before = e.hp
    gunOrder(b,0,false)
    tick(0.6)
    return before-e.hp
  }
  return {b,e,tick,rail}
}

test('corvettes evade the third rail shot unless the reactor is jammed', () => {
  const {e,rail} = encounter('tale-black', 1)
  assert.equal(e.plan?.role,'Corvette')
  assert.ok(rail())
  assert.ok(rail())
  assert.equal(rail(),0)
  find(e,'Engines')!.jam = 4
  e.plan!.rails = 2
  assert.ok(rail())
})
test('frigates pair a shield strike with a fast shot at Weapons', () => {
  const {e,tick} = encounter('tale-convoy',1)
  assert.equal(e.plan?.role,'Frigate')
  assert.equal(e.room,1)
  e.timer = 0.03
  tick(0.05)
  assert.equal(e.room,0)
  assert.equal(e.big,false)
  assert.ok(e.load < 3)
})
test('destroyers target guns and battleship armour needs a working reactor', () => {
  const destroyer = encounter('tale-blockade')
  assert.equal(destroyer.e.plan?.role,'Destroyer')
  assert.equal(destroyer.e.room,0)
  const {b,e,rail} = encounter('tale-field')
  assert.equal(e.plan?.role,'Battleship')
  assert.ok(strength(b,e,true) > strength(b,e,false))
  const reduced = rail()
  find(e,'Engines')!.jam = 4
  assert.equal(rail(),reduced+1)
})
test('carrier launches fighters and bombers, bridge damage grounds both', () => {
  for (const big of [true,false]) {
    const {b,e,tick} = encounter('tale-convoy')
    e.big = big
    e.timer = 0.5
    tick(0.05)
    assert.ok(b.battery!.d.shots.some((x) => x.formation === (big ? 'Bombers' : 'Fighters')))
    const power = strength(b,e)
    find(e,'Bridge')!.jam = 4
    assert.ok(strength(b,e)<power)
    const off = encounter('tale-convoy')
    Object.assign(off.e,{big,timer:0.5})
    find(off.e,'Bridge')!.jam = 4
    off.tick(0.05)
    assert.ok(off.b.battery!.d.shots.every((x) => !x.formation))
  }
})
test('dreadnoughts alternate batteries and accelerate again at quarter hull', () => {
  const {b,e,tick} = encounter('tale-black')
  const p = e.plan!
  assert.equal(p.role,'Dreadnought')
  assert.equal(readout(p,1,true,true,false),'Main battery')
  e.hp = Math.floor(e.max/2)
  e.timer = 0.5
  tick(0.05)
  assert.equal(b.battery!.d.shots[0].formation,'Port')
  p.rounds++
  assert.ok(interval(p,0.25,true,false) < interval(p,0.5,true,false))
  assert.equal(interval(p,0.25,false,false),1)
  assert.equal(readout(p,0.25,true,true,false),'Overload')
})
test('wing forecasts use the class without mutating live counters, installations keep their own rules', () => {
  const {b} = encounter('tale-convoy')
  const a = b.wing[0], e = b.enemies[a.foe]
  assert.equal(a.d.plan?.role,e.plan?.role)
  const saved = {...e.plan}
  odds(a,e)
  assert.deepEqual(e.plan,saved)
  assert.equal(doctrine('machine','harvester-pylon'),undefined)
  assert.equal(doctrine('machine','defence-satellite'),undefined)
})
