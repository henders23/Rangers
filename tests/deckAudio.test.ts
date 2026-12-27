import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { contact, footfall, muzzle, reloadSound, voiceId } from '../src/deckAudio.ts'
import { reports, strikes } from '../src/audio.ts'
import type { Cue, Unit } from '../src/tactics.ts'
import { comicBed } from '../src/soundscape.ts'

const shooter = { id: 0, body: 'human', hostile: false } as Unit
const shot: Extract<Cue, { kind: 'fire' }> = { kind: 'fire', actor: 0, target: 1, from: 5, to: 8, hit: true, down: false }
test('suppressive fire has three different cracks and leaves brass indoors only', () => {
  const pin = { ...shot, attack: 'suppress' as const }
  const layers = muzzle(shooter, pin, true, 3)
  assert.deepEqual(layers.map(l => l.name), ['rifle', ...reports, 'casing'])
  assert.ok(layers[2].delay > 0 && layers[3].delay > layers[2].delay)
  assert.ok(!muzzle(shooter, pin, false, 4).some(l => l.name === 'casing'))
  assert.deepEqual(muzzle(shooter, { ...shot, attack: 'melee' }, true, 0).map(l => l.name), ['blade'])
  assert.deepEqual(muzzle({ ...shooter, body: 'drone', hostile: true }, shot, true, 1).map(l => l.name), ['pulse'])
})

test('body, armour, machines, near misses and shattered cover have different contacts', () => {
  assert.deepEqual([0,1,2].map(i => contact(shooter, shot, i)[0].name), [...strikes])
  assert.equal(contact(shooter, { ...shot, struck: 'plate' }, 0)[0].name, 'armor')
  assert.ok(contact({ ...shooter, body: 'walker' }, { ...shot, down: true }, 0).some(l => l.name === 'wreck'))
  const miss = { ...shot, hit: false }
  assert.equal(contact(shooter, miss, 0)[0].name, 'passBy')
  assert.equal(contact(shooter, { ...miss, attack: 'melee' }, 0).length, 0)
  assert.ok(contact(shooter, { ...miss, struck: 'cover', gone: true }, 0).some(l => l.name === 'splinter'))
})

test('recruits only reference installed voice banks and opponents never get crew lines', () => {
  assert.equal(voiceId({ ...shooter, hostile: true }), -1)
  for (let id = 0; id < 15; id++) {
    const bank = voiceId({ ...shooter, id })
    for (const cue of ['reload','hurt','down','take','kill','kill2','execute'])
      assert.ok(statSync('public/audio/voice' + bank + '-' + cue + '.mp3').size)
  }
})

test('recordings for both decks and all close impacts ship with the game', () => {
  for (const name of [...reports, ...strikes])
    assert.ok(statSync('public/audio/' + name + '.mp3').size > 2000)
  assert.equal(comicBed('every-call'), 'hive')
  assert.equal(comicBed('wayin'), 'helm')
})

test('reloads follow the same weapon as the muzzle, including machines', () => {
  for (const [id, expected] of ['reload', 'reload-sniper', 'reload-pulse', 'reload-rotary', 'reload', 'reload-railgun'].entries()) {
    assert.equal(reloadSound({ ...shooter, id }), expected)
  }
  assert.equal(reloadSound({ ...shooter, body: 'walker' }), 'reload-railgun')
  assert.equal(reloadSound({ ...shooter, body: 'drone' }), 'reload-pulse')
})

test('movement distinguishes deck, soil, armour and machines', () => {
  const ranger = { ...shooter, path: [] } as Unit
  for (const dirt of [false, true]) {
    const boot = footfall(ranger, dirt)
    assert.equal(boot.name, dirt ? 'step-dirt' : 'step')
    assert.ok(footfall({ ...ranger, role: 'Loader' }, dirt).rate < boot.rate)
    assert.equal(footfall({ ...ranger, body: 'walker' }, dirt).name, dirt ? 'step-heavy-dirt' : 'step-heavy')
    assert.equal(footfall({ ...ranger, body: 'drone' }, dirt).name, 'hover')
  }
})

test('blade strikes follow the target material and plate deflections vary', () => {
  const blade = { ...shot, attack: 'melee' as const }
  assert.equal(contact(shooter, blade, 0)[0].name, 'blade-body')
  assert.equal(contact({ ...shooter, role: 'Loader' }, blade, 0)[0].name, 'blade-metal')
  assert.equal(contact({ ...shooter, body: 'walker' }, blade, 0)[0].name, 'blade-machine')
  const plated = { ...shot, struck: 'plate' as const }
  assert.equal(new Set([0,1,2].map(i => contact(shooter, plated, i)[1].name)).size, 3)
})
