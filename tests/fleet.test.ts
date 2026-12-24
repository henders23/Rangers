import test from 'node:test'
import { fight } from './captain.ts'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { engage, canBoard, order, step, embark } from '../src/battle.ts'
import { commission, disembark, mission } from './fixtures.ts'

const echo = mission('echo'), line = mission('line')
test('screen takes armored hits, hold stops firing and attack does full damage', () => {
  const g = newGame()
  commission(g, 'machine')
  commission(g, 'alien')
  const b = engage(g, echo)
  b.paused = false
  b.power = [0, 0, 0]
  order(b, 0, 'Screen')
  order(b, 1, 'Hold')
  const e = b.enemies[0]
  Object.assign(e, { to: 'f0', timer: 0.05, next: 9 })
  step(b, 0.1, () => 1)
  assert.equal(b.shield, b.cap)
  assert.equal(b.flight[0].hp, 85 - 5, 'ten on the repair bill, less her plating')
  assert.equal(b.flight[1].hp, 70)
  assert.equal(e.to, 'f0', 'she’ll take the next one too')
  step(b, 11, () => 1)
  assert.ok(!b.shots.some((s) => s.from === 'f1'))
  order(b, 0, 'Hold')
  order(b, 1, 'Attack')
  b.shots.length = 0
  e.shield = 0
  e.timer = 1e6
  e.rooms[1].out = true
  b.flight[1].timer = 0.01
  const hull = e.hp
  step(b, 0.05, () => 1)
  assert.equal(hull - e.hp, 2)
})
test('wing holds fire during boarding, preserves orders', () => {
  const g = newGame()
  commission(g, 'raider')
  commission(g, 'machine')
  const b = engage(g, line)
  b.disable = true
  order(b, 1, 'Screen')
  fight(b, () => 1, canBoard)
  assert.ok(b.paused)
  assert.ok(embark(b))
  const before = structuredClone(b.flight)
  order(b, 1, 'Hold')
  step(b, 30)
  disembark(b, true)
  assert.deepEqual(b.flight, before)
  assert.equal(fight(b), 'won')
})
