import test from 'node:test'
import assert from 'node:assert/strict'
import { newDuel, advance, fire, flightTime, incoming, jump, jumpReady, online, ready, systems, boost } from '../src/duel/combat.ts'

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

test('boosting the bridge enables an early escape, while a jam blocks the jump', () => {
  const d = newDuel()
  d.priority = 'Bridge'
  jump(d)
  assert.equal(d.result, '')
  d.paused = false
  advance(d, 16)
  // The third incoming volley damaged the reactor and interrupted reserve power.
  assert.equal(d.us.parts.Reactor.hp, 1)
  assert.ok(!jumpReady(d))
  advance(d, 4.5)
  assert.ok(jumpReady(d))
  d.us.parts.Bridge.jam = 1
  jump(d)
  assert.equal(d.result, '')
  advance(d, 1.1)
  jump(d)
  assert.equal(d.result, 'Escaped')
})

test('active gunnery wins, inactivity loses and neither result can be undone by firing or jumping', () => {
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
    jump(d)
    assert.deepEqual(d,final)
  }
})
