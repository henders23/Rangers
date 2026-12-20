import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { readCheckpoint } from '../src/save.ts'

export const legacy = {
  version: 1,
  day: 5,
  port: 1,
  credits: 1720,
  hull: 83,
  level: { armor: 0, guns: 1, shield: 1 },
  completed: ['echo', 'prize'],
  ending: '',
  log: ['Day 5  /  Take It Intact completed. +900 CR.', 'Day 5  /  Warden captured. +250 CR salvage.'],
}

test('checkpoints preserve the original campaign and survive a round trip', () => {
  const g = readCheckpoint(JSON.stringify(legacy))
  for (const [k, v] of Object.entries(legacy))
    if (k !== 'version') assert.deepEqual(g[k as keyof typeof g], v)
  assert.deepEqual(readCheckpoint(JSON.stringify(g)), g)
})

test('empty and malformed saves load a fresh campaign', () => {
  for (const raw of [null, '{', 'null', JSON.stringify({ ...legacy, port: 99 })])
    assert.deepEqual(readCheckpoint(raw), newGame())
})
test('old captures are restored once, including repeated classes, without paying again', () => {
  const raw = JSON.stringify({
    ...legacy,
    log: [
      'Day 7  /  Warden captured. +250 CR salvage.',
      'Day 6  /  Veyri Lance captured. +250 CR salvage.',
      ...legacy.log,
    ],
  })
  const g = readCheckpoint(raw)
  assert.equal(g.version, 2)
  assert.equal(g.credits, legacy.credits)
  assert.deepEqual(
    g.fleet.map((s) => [s.id, s.model, s.active, s.hp]),
    [
      [1, 'machine', true, 64],
      [2, 'alien', true, 53],
      [3, 'machine', false, 64],
    ],
  )
  assert.deepEqual(readCheckpoint(JSON.stringify(g)), g)
})
