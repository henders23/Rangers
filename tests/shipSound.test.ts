import { railDelay, splitAt, wreckDuration } from '../src/duel/weight.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { advance, fire, flightTime, newDuel, type Event } from '../src/duel/combat.ts'
import { deckShock, shipCues, shipEffects } from '../src/duel/sound.ts'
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

test('only severe local hull damage muffles the guns', () => {
  const hit = strike(2, true)
  assert.ok(deckShock(hit, 'kestrel'))
  assert.ok(deckShock({ ...strike(0, true), disabled: true }, 'kestrel'))
  for (const e of [strike(0, true), strike(2), { ...hit, breach: false }, { ...hit, text: 'Destroyed' },
    { ...hit, shot: { ...hit.shot, miss: true } }, { ...hit, shot: { ...hit.shot, friend: 0 } }])
    assert.equal(deckShock(e, 'kestrel'), false)
  assert.equal(deckShock({ ...hit, type: 'shot' }, 'kestrel'), false)
  assert.equal(deckShock(hit, 'wing'), false)
  assert.equal(deckShock(hit, 'distant'), false)
})

test('carrier wings and dreadnought batteries can be identified at launch', () => {
  const launch = (formation: Event['shot']['formation'], slot = 0) =>
    shipCues({ type: 'shot', text: '', shot: { ...strike(slot, true).shot, formation } })
  const fighters = launch('Fighters'), bombers = launch('Bombers', 2)
  assert.equal(fighters.length, 3)
  assert.equal(bombers.length, 2)
  assert.ok(fighters[1].delay < bombers[1].delay && fighters[0].rate > bombers[0].rate)
  assert.ok(fighters.every((c,i) => !i || c.pan < fighters[i-1].pan))
  assert.ok(launch('Port').every(c => c.pan < launch('Starboard')[0].pan))
  assert.ok(launch('Port').every(c => c.delay >= railDelay))
})

test('siege and breaker refits have deeper launches with a delayed broadside', () => {
  for (const slot of [0, 2]) {
    const fire: Event = { type: 'shot', text: '', shot: strike(slot).shot }
    const standard = shipCues(fire)
    const heavy = shipCues({ ...fire, shot: { ...fire.shot, heavy: true } })
    assert.ok(heavy[0].rate < standard[0].rate)
    assert.ok(heavy.some(c => c.name === 'hull-broadside' && c.delay > standard[0].delay))
  }
})
