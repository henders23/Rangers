import { railDelay, splitAt, wreckDuration } from '../src/duel/weight.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { advance, fire, flightTime, newDuel, type Event } from '../src/duel/combat.ts'
import { shipCues, shipEffects } from '../src/duel/sound.ts'
import { effects } from '../src/audio.ts'

function strike(slot: number, enemy = false): Event {
  return {
    type: 'impact', text: 'Reactor hit', breach: slot !== 3,
    shot: { enemy, slot, target: 'Reactor', left: 0, miss: false },
  }
}

test('the campaign and portable duel include every ship recording', () => {
  for (const name of shipEffects) {
    assert.ok(effects.includes(name))
    assert.ok(statSync(new URL('../public/audio/' + name + '.mp3', import.meta.url)).size > 0)
  }
})

test('only contact triggers armour sounds, even when paused in flight', () => {
  const duel = newDuel()
  duel.charges[0] = 1
  duel.them.shields = 0
  const launch = fire(duel, 0)!
  assert.deepEqual(shipCues(launch).map(c => c.name), ['railgun'])
  assert.equal(shipCues(launch)[0].delay, railDelay)
  duel.paused = true
  assert.deepEqual(advance(duel, 3), [])
  duel.paused = false
  assert.deepEqual(advance(duel, flightTime - 0.05), [])
  const [impact] = advance(duel, 0.1)
  const [punch, tear] = shipCues(impact)
  assert.equal(punch.name, 'hull-slug')
  assert.equal(punch.delay, 0)
  assert.ok(punch.pan > 0 && tear.delay > 0)
})

test('each penetrating weapon keeps its attack when it knocks a system offline', () => {
  for (const [slot, name] of ['hull-slug', 'hull-salvo', 'hull-torpedo'].entries()) {
    const hit = strike(slot)
    const regular = shipCues(hit)
    const disabled = shipCues({ ...hit, disabled: true })
    assert.equal(regular[0].name, name)
    assert.deepEqual(disabled.slice(0, regular.length).map(c => c.name), regular.map(c => c.name))
    assert.ok(disabled.some(c => c.name === 'hull-buckle' && c.delay > 0))
  }
})

test('the deck resonates only on a breach of Kestrel 9', () => {
  const incoming = strike(2, true)
  const aboard = shipCues(incoming)
  assert.ok(aboard[0].pan < 0)
  assert.ok(aboard.some(c => c.name === 'hull-inside'))
  for (const cues of [
    shipCues(incoming, 'wing'), shipCues(strike(2)), shipCues({ ...incoming, breach: false }),
    shipCues({ ...strike(3, true), disabled: true }), shipCues({ ...incoming, shot: { ...incoming.shot, miss: true } }),
  ]) assert.ok(cues.every(c => c.name !== 'hull-inside'))
  assert.deepEqual(shipCues({ ...incoming, breach: false }).map(c => c.name), ['hull-barrier'])
  assert.deepEqual(shipCues({ ...strike(3), disabled: true }).map(c => c.name), ['hull-barrier', 'hull-arc'])
  assert.ok(shipCues(strike(1), 'distant')[0].gain < shipCues(strike(1))[0].gain)
})

test('the killing round and the hull breakup have separate attacks', () => {
  const duel = newDuel()
  duel.charges[2] = 1
  duel.them.hull = 1
  const { shot } = fire(duel, 2)!
  const hit = advance(duel, flightTime + 0.1).find(e => e.type === 'impact')!
  assert.equal(duel.result, 'Victory')
  assert.equal(shipCues(hit)[0].delay, 0)
  const finale = shipCues({ type: 'impact', text: 'Destroyed', shot })
  assert.ok(finale.every(c => c.delay > 0))
  assert.equal(finale.find(c => c.name === 'hull-torpedo')?.delay, splitAt)
  assert.ok(splitAt > 1 && splitAt < wreckDuration - 2)
  assert.ok(finale.every(c => c.delay < wreckDuration))
  assert.ok(finale.some(c => c.name === 'hull-spall' && c.delay > 1))
})

test('only the last shield cell triggers collapse', () => {
  const duel = newDuel()
  for (const cells of [4, 2]) {
    duel.charges[0] = 1
    duel.them.shields = cells
    fire(duel, 0)
    const hit = advance(duel, flightTime + 0.01).find(e => e.type === 'impact')!
    assert.deepEqual(shipCues(hit).map(c => c.name), cells === 4 ? ['shield-hit'] : ['shield-hit', 'shield-drop'])
  }
})
