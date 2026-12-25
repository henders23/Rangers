import test from 'node:test'
import assert from 'node:assert/strict'
import { act, chance, deploy, simulation, type Cue } from '../src/tactics.ts'
import { cameraMode, decisive, landing, nextCamera, verdict } from '../src/impact.ts'
import { ActionCamera } from '../src/actionCamera.ts'
import { newRoster } from '../src/roster.ts'
import { defaults, parseOptions } from '../src/preferences.ts'

type Shot = Extract<Cue, { kind: 'fire' }>
function lane() {
  const t = deploy(false, false)
  t.walls = t.cover = []
  t.units[0].pos = 9
  t.units[0].ap = 9
  t.units[3].pos = 13
  t.units[3].hp = t.units[3].max = 30
  t.units[4].hp = t.units[5].hp = 0
  return t
}
const last = (t: ReturnType<typeof lane>) => t.cues.findLast((c) => c.kind === 'fire') as Shot

test('a miss says whether cover stopped it, and only when it really did', () => {
  const t = lane()
  act(t, 'shoot', 3, () => 0.999)
  assert.equal(last(t).struck, 'wide')
  t.cover = [12]
  const odds = chance(t, t.units[0], t.units[3]) / 100
  act(t, 'shoot', 3, () => odds + 0.01)
  assert.match(t.log, /hit cover/)
  assert.deepEqual([last(t).hit, last(t).struck, verdict(last(t))], [false, 'cover', 'Hit cover'])
  act(t, 'shoot', 3, () => 0.999)
  assert.equal(verdict(last(t)), 'Miss')
  assert.equal(landing(false, false, 60, 50, 0), 'wide')
})

test('the number on the cue is the number that came off, and armour is only for armour', () => {
  const t = lane(), foe = t.units[3]
  for (const role of ['Sentinel', 'Titan']) {
    foe.role = role
    const before = foe.hp
    act(t, 'shoot', 3, () => 0)
    assert.equal(last(t).dealt, before - foe.hp)
    assert.equal(last(t).struck, role === 'Titan' ? 'plate' : 'body')
    assert.equal(verdict(last(t)), (role === 'Titan' ? 'Armour' : 'Hit') + ' · −' + (before - foe.hp))
  }
  foe.suppressed = true
  act(t, 'shoot', 3, () => 0)
  assert.equal(last(t).struck, 'body', 'a pinned walker has no armour to speak of')
})

test('watching it, watching it twice or skipping it changes nothing', () => {
  const t = simulation('human', false, newRoster())
  act(t, 'shoot', t.units.findIndex((u) => u.hostile), () => 0)
  const state = structuredClone(t)
  for (let i = 0; i < 2; i++) {
    const film = new ActionCamera(t, t.cues)
    for (let u = 0; u < 1; u += 0.05) film.sample(t, film.track.duration * u, 16 / 9)
  }
  assert.deepEqual(t, state)
})

test('key moments are the ones where somebody goes down or something goes off', () => {
  const t = lane()
  act(t, 'shoot', 3, () => 0)
  assert.equal(decisive(t.cues), false)
  t.units[3].hp = 1
  act(t, 'shoot', 3, () => 0)
  assert.equal(last(t).down, true)
  assert.equal(decisive(t.cues), true)
  assert.equal(decisive([{ kind: 'blast', actor: 0, from: 1, to: 2, grenade: false, victims: [], down: [] }]), false)
})

test('the camera has three settings, and somebody who turned it off keeps it off', () => {
  const p = defaults(), seen = [cameraMode(p)]
  for (let i = 0; i < 3; i++) {
    nextCamera(p)
    seen.push(cameraMode(p))
    assert.equal(cameraMode(parseOptions(JSON.stringify(p))), cameraMode(p))
  }
  assert.deepEqual(seen, ['Key moments', 'Off', 'Every shot', 'Key moments'])
  assert.equal(cameraMode(parseOptions('{"cinema":false}')), 'Off')
})

test('a shot reports only HP removed and respects a last chance', () => {
  for (const devoted of [true, false]) {
    const t = lane(), foe = t.units[3]
    foe.hp = 1
    foe.devoted = devoted
    act(t, 'shoot', 3, () => 0)
    assert.equal(last(t).dealt, devoted ? 0 : 1)
    assert.equal(last(t).down, !devoted)
    if (devoted) assert.equal(verdict(last(t)), 'Held on')
  }
})

test('Loader plating absorbs damage once on each of the first two hits', () => {
  const t = lane()
  t.units[3].role = 'Loader'
  const hits = []
  for (let n = 0; n < 3; n++) {
    act(t, 'shoot', 3, () => 0)
    hits.push(last(t).dealt!)
  }
  assert.equal(hits[0], hits[1])
  assert.equal(hits[1], hits[2] - 1)
})
