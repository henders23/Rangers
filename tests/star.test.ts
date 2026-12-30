import assert from 'node:assert/strict'
import test from 'node:test'
import { aim, canDodge, evade, gunOrder, outcome, step, type Battle } from '../src/battle.ts'
import { maxHull } from '../src/campaign.ts'
import { shipNotice } from '../src/notices.ts'
import { moment } from '../src/radio.ts'
import { boil, canBurn, engines, hidden, lift, lit, loudness, near } from '../src/star.ts'
import { fight, newTale, signOn } from '../src/tale.ts'
import { dice, duel } from './coyotes.ts'

function chase(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', seed = 1) {
  const g = newTale(seed, mode)
  Object.assign(g.tale!, { mission: 3, choice: 'stayed' })
  signOn(g)
  g.hull = maxHull(g)
  return fight(g, 'tale-chase')
}
const run = (b: Battle, until: () => boolean, max = 400) => {
  for (let i = 0; i < max * 20 && !until() && !outcome(b); i++) {
    b.paused = false
    step(b, 0.05, () => 0.99)
    b.battery!.events.length = b.shots.length = 0
  }
}
const dark = () => {
  const b = chase()
  b.star!.gone = 0.999
  run(b, () => hidden(b.star))
  assert.equal(b.star!.state, 'dark')
  return b
}
test('you can only hit the black ship while the star is flashing', () => {
  for (const flashing of [false, true]) {
    const b = chase(), rooms = b.enemies[0].rooms
    run(b, () => (flashing ? lit(b.star!) : b.battery!.d.charges[1] >= 1))
    aim(b, 0)
    const { hp } = b.enemies[0], was = rooms[0].hp
    gunOrder(b, 1, false)
    const from = b.elapsed
    run(b, () => rooms[0].hp < was || b.elapsed > from + 1.5)
    assert.equal(rooms[0].hp < was, flashing)
    assert.equal(b.enemies[0].hp, hp)
  }
})
test('a locked gun waits for the light by itself', () => {
  const b = chase()
  aim(b, 0)
  gunOrder(b, 1, true)
  run(b, () => b.battery!.d.charges[1] >= 1)
  run(b, () => b.star!.next < 0.2)
  assert.equal(b.battery!.d.shots.length, 0)
  run(b, () => lit(b.star!) && b.star!.light < 2)
  assert.ok(b.battery!.d.fired > 0 || b.battery!.d.shots.length > 0)
})
test('it can’t see you in the flash either', () => {
  const b = chase()
  run(b, () => lit(b.star!))
  const { hp, shield } = b
  b.enemies[0].timer = 0.1
  run(b, () => b.enemies[0].timer > 0.1)
  assert.equal(b.hp, hp)
  assert.ok(b.shield >= shield)
})
test('breaking its reactor gets you to the star sooner', () => {
  const far = (broken: boolean) => {
    const b = chase()
    b.enemies[0].rooms[2].out = broken
    b.paused = false
    step(b, 1, () => 0.99)
    return b.star!.gone
  }
  assert.ok(far(true) > far(false) * 1.9)
})
test('the lights go off halfway, and so do the guns', () => {
  const b = dark()
  assert.equal(b.shield, 0)
  assert.equal(b.enemies[0].big, false)
  gunOrder(b, 0, false)
  gunOrder(b, 1, true)
  assert.equal(b.battery!.d.shots.length, 0)
  assert.ok(b.battery!.d.locks.every((l) => !l))
  assert.ok(canBurn(b))
})
test('engines make a noise, except when the star’s louder', () => {
  const b = dark()
  engines(b)
  run(b, () => b.star!.noise > 0.2)
  assert.ok(b.star!.noise > 0.2)
  run(b, () => lit(b.star!) || b.star!.state === 'found')
  b.star!.state = 'dark'
  b.star!.noise = 0.5
  b.star!.light = 1
  step(b, 0.5, () => 0.99)
  assert.ok(b.star!.noise < 0.5)
  assert.ok(loudness({ ...b.star!, clock: 5 }) > loudness({ ...b.star!, clock: 11 }))
  assert.ok(near({ ...b.star!, clock: 5 }) > 0.99)
})
test('once it hears you there’s one salvo, and it can be dodged', () => {
  for (const ducks of [false, true]) {
    const b = dark(), { hp } = b
    b.star!.noise = 0.999
    engines(b)
    run(b, () => b.star!.state === 'found')
    engines(b)
    assert.ok(canDodge(b))
    if (ducks) evade(b)
    run(b, () => b.star!.state === 'dark')
    assert.equal(b.hp === hp, ducks)
    assert.ok(b.star!.noise < 0.5)
  }
})
test('the kettle whistles until somebody sees to it', () => {
  const b = dark()
  lift(b)
  assert.equal(b.star!.kettle, 'cold')
  run(b, () => b.star!.kettle === 'whistling')
  assert.ok(b.star!.clock >= boil)
  const { noise } = b.star!
  b.star!.light = 0
  b.star!.next = 5
  step(b, 1, () => 0.99)
  assert.ok(b.star!.noise > noise)
  lift(b)
  assert.equal(b.star!.kettle, 'off')
  run(b, () => b.star!.clock > boil * 2)
  assert.equal(b.star!.kettle, 'off')
})
test('sitting still won’t save you, and taking care will', () => {
  const idle = chase('Captain', 4)
  run(idle, () => false)
  assert.equal(outcome(idle), 'lost')
  for (const mode of ['Story', 'Captain'] as const) for (let seed = 1; seed <= 6; seed++) assert.equal(duel(chase(mode, seed), dice(seed)), 'won')
  // On Coyote it takes better shooting than this.
  assert.ok([1, 2, 3, 4, 5, 6, 7, 8].some((seed) => duel(chase('Coyote', seed), dice(seed)) === 'won'))
})
test('the caretaker talks into the dark, and nobody tells you about guns you’ve switched off', () => {
  const b = dark()
  assert.ok(!moment('t18', { battle: b }))
  assert.ok(!moment('d7', { battle: b }))
  b.star!.clock = 8
  assert.ok(moment('d7', { battle: b }))
  assert.equal(shipNotice(b, 'tale-chase', new Set()), undefined)
  b.star!.state = 'away'
  assert.ok(moment('away', { battle: b }))
})
