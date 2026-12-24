import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, type Campaign } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { newTale } from '../src/tale.ts'
import { reload } from './fixtures.ts'

test('a new campaign survives a round trip', () => {
  const g = newTale(3)
  g.credits = 777
  assert.deepEqual(reload(g), g)
})
test('empty, malformed and pre-Coyotes saves are turned away', () => {
  const g = newTale(3)
  for (const raw of [null, '{', 'null', '[]', JSON.stringify({ ...g, port: 99 })]) assert.equal(decodeCheckpoint(raw), undefined)
  for (let version = 1; version < 9; version++) assert.equal(decodeCheckpoint(JSON.stringify({ ...newGame(), version })), undefined)
})
test('a malformed roster cannot deploy duplicate, missing or unequipped people', () => {
  for (const slots of [[0, 0, 2], [0, 2, 5], [0, 1, 77], [1, 2]]) {
    const g = newGame()
    g.roster.slots = slots
    assert.equal(reload(g), undefined, slots.join())
  }
  const g = newGame()
  g.roster.members[0].gear = 3
  assert.equal(reload(g), undefined)
})
test('a damaged ship’s company, chart or wing is refused', () => {
  const g = newGame()
  const { command, survey } = g
  const bad: object[] = [
    ...[{ crew: 121 }, { morale: -1 }, { heads: [-1, 1, -1, -1, -1] }, { service: [-1] }, { fitted: [1, 0, 0] }, { owned: [[0], [0, 0], [0]] }, { casualties: 0.5 }]
      .map((patch) => ({ command: { ...command, ...patch } })),
    { survey: { ...survey, tech: [false, false, true, false] } },
    { fleet: [{ model: 'raider', id: 2, hp: 5, active: true, sorties: 0 }] },
    { losses: { echo: 9 } },
  ]
  for (const patch of bad) assert.equal(reload({ ...g, ...patch } as Campaign), undefined, JSON.stringify(patch))
})
