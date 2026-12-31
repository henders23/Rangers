import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { decodeCheckpoint } from '../src/save.ts'
import { gunOrder, step, type Battle } from '../src/battle.ts'
import { launch, partWay } from '../src/founding.ts'
import { shipNotice } from '../src/notices.ts'
import { clears, jammed, look, rusty } from '../src/rust.ts'
import { fight, newTale, signOn } from '../src/tale.ts'
import { view } from './look.ts'

function home(mission: number) {
  const g = newTale(3, 'Captain')
  signOn(g)
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', at: 'marrow', choice: 'stayed', ...(mission > 3 && { truth: 'truth', ledger: 'leaked' }) })
  return g
}
// Until the feed sticks, or it's clear it isn't going to.
function wait(b: Battle, seconds = 40) {
  Object.assign(b, { deployed: true, deploying: false, paused: false })
  for (let t = 0; t < seconds && !jammed(b) && b.hp > 0; t += 0.1) {
    b.hp = b.full
    step(b, 0.1, () => 0.5)
    b.paused = false
  }
  return jammed(b)
}

test('the railgun jams once a fight, clears itself, and clears faster with a boot', () => {
  const start = () => { const b = fight(home(2), 'tale-field'); assert.ok(wait(b)); return b }
  const b = start(), d = b.battery!.d
  assert.match(shipNotice(b, 'tale-field', new Set(['heavy']))![2], /jammed/)
  d.charges[0] = 1
  d.locks[0] = 'Weapons'
  const fired = d.fired
  step(b, 0.5, () => 0.5)
  assert.equal(d.fired, fired, 'a jammed gun can’t fire, locked or not')
  for (let t = 0; t < clears; t += 0.1) { b.hp = b.full; b.paused = false; step(b, 0.1, () => 0.5) }
  assert.ok(!jammed(b) && d.fired > fired)
  assert.ok(!wait(b, 60), 'only once')
  const c = start()
  gunOrder(c, 0, false)
  c.paused = false
  for (let t = 0; t < 1; t += 0.1) step(c, 0.1, () => 0.5)
  assert.ok(!jammed(c))
})

test('the plate stops one heavy salvo a fight, and the Krell guns answer it', () => {
  assert.equal(fight(home(5), 'tale-grid').plate, undefined)
  const b = fight(home(7), 'tale-siege')
  assert.equal(b.hull, 'kestrel-hull-krell')
  Object.assign(b, { deployed: true, deploying: false, paused: false })
  const e = b.enemies[0], big = () => {
    Object.assign(b, { shield: 0, hp: b.full, dodging: false, paused: false })
    Object.assign(e, { hp: e.max, big: true, to: 'p', timer: 0.01, shield: 0 })
    step(b, 0.05, () => 0.99)
    return b.full - b.hp
  }
  assert.equal(big(), 0)
  assert.match(b.event, /plate held/)
  assert.ok(shipNotice(b, 'tale-siege', new Set(['heavy']))![0] === 'plate')
  const before = e.hp
  for (const x of b.enemies) x.timer = 99
  b.paused = false
  step(b, 3, () => 0.99)
  assert.ok(e.hp < before, 'they answered')
  assert.ok(big() > 0, 'only once')
})
