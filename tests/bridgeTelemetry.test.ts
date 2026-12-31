import test from 'node:test'
import assert from 'node:assert/strict'
import { fight, newTale } from '../src/tale.ts'
import { find, projectBattery, step } from '../src/battle.ts'
import { begin } from '../src/wing.ts'
import { advance, flightTime, newDuel, onClock } from '../src/duel/combat.ts'
import { critical, evacuation, list, moved, origins } from '../src/duel/battlefield.ts'
import { threat } from '../src/duel/telemetry.ts'

function battle() {
  const b = fight(newTale(32,'Captain'), 'tale-convoy')
  begin(b)
  Object.assign(b.enemies[b.index], {big:true, timer:3, load:6, room:2, to:'p'})
  return b
}
test('impact countdown follows the combat clock, pause and engine damage', () => {
  const b = battle(), e = b.enemies[b.index]
  const read = () => threat(projectBattery(b), b)!
  assert.equal(read().seconds, 6)
  assert.equal(read().target, 'Reactor')
  assert.equal(read().charge, 0.5)
  b.paused = true
  step(b, 2)
  assert.equal(read().seconds, 6)
  b.paused = false
  step(b, 0.5)
  assert.ok(Math.abs(read().seconds - 5) < 1e-6)
  find(e,'Engines')!.jam = 3
  assert.ok(Math.abs(read().seconds - 5/0.55) < 1e-6)
  find(e,'Guns')!.jam = 1
  assert.equal(read(), undefined)
})
test('off-screen heavy fire takes priority unless that duel is frozen', () => {
  const b = battle(), d = projectBattery(b), e = b.enemies[b.index]
  b.paired = false
  const other = structuredClone(e)
  other.name = 'Second ship'
  b.enemies.push(other)
  e.big = false
  assert.equal(threat(d,b)?.source, other.name)
  b.paired = true
  assert.equal(threat(d,b)?.heavy, false)
  e.to = 'a0'
  assert.equal(threat(d,b)?.direct, false)
})
test('wing duels track a launched missile until impact even when guns go down', () => {
  const d = newDuel()
  d.paused = false
  d.enemyCharge = 1
  advance(d, 0.05)
  d.them.parts.Weapons.hp = 0
  const shot = threat(d)!
  assert.ok(shot.heavy)
  assert.equal(shot.target,'Reactor')
  assert.ok(shot.seconds <= onClock(flightTime))
  advance(d,flightTime)
  assert.equal(threat(d), undefined)
})
test('critical hull launches one evacuation per ship and keeps labels aligned while listing', () => {
  const {us,them} = newDuel(), age = evacuation()
  assert.equal(list(us,0,1),0)
  assert.equal(age(us,us,2),-1)
  us.hull = us.max / 4
  assert.ok(critical(us))
  assert.equal(age(us,us,3),0)
  assert.equal(age(us,us,4),2)
  assert.equal(age(them,them,4),-1)
  us.hull++
  assert.equal(critical(us),false)
  us.hull--
  assert.equal(age(us,us,8),10)
  const [x,y] = origins[0], angle = list(us,0,4)
  const [u,v] = moved(0,x+100,y,[3,4],angle)
  assert.ok(v>y+4)
  assert.ok(Math.abs(Math.hypot(u-x-3,v-y-4)-100)<1e-6)
})
