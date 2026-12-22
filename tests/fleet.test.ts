import test from 'node:test'
import { fight } from './captain.ts'
import assert from 'node:assert/strict'
import { missions, newGame, resolve, prizeBonus, story } from '../src/campaign.ts'
import { hullLeft, engage, canBoard, order, step, embark, disembark } from '../src/battle.ts'
import { commission, deployed, recover, patrol, repairEscort, toggleEscort } from '../src/fleet.ts'
import { readCheckpoint } from '../src/save.ts'

const [echo, line] = missions
test('capture retains remaining hull and salvage, with no prize on a withdrawal or duplicate resolution', () => {
  const g = newGame()
  resolve(g, echo, false, 70, 'Corsair', 0.4)
  assert.equal(g.fleet.length, 0)
  resolve(g, echo, true, 70, 'Corsair', 0.4)
  resolve(g, echo, true, 70, 'Corsair', 0.4)
  assert.equal(g.fleet.length, 1)
  assert.equal(g.fleet[0].hp, 28)
  assert.equal(g.credits, 1200 + echo.reward + prizeBonus)
})
test('player wing has two slots independent of friendly patrols, disabled ships need repair', () => {
  const g = newGame()
  const reserve = commission(g, 'machine', 1)
  const fighter = commission(g, 'raider', 1)
  const lance = commission(g, 'alien', 1)
  toggleEscort(g, 2)
  assert.ok(!lance.active)
  toggleEscort(g, 0)
  toggleEscort(g, 2)
  assert.deepEqual(deployed(g), [fighter, lance])
  const b = engage(g, line)
  assert.equal(b.allies.length, 2)
  assert.equal(b.flight.length, 2)
  b.flight[0].hp = 0
  b.flight[1].hp = 37
  assert.equal(fighter.hp, 70)
  recover(g, b.flight)
  assert.equal(lance.hp, 37)
  assert.equal(fighter.sorties, 1)
  assert.equal(reserve.sorties, 0)
  assert.ok(!fighter.active)
  toggleEscort(g, 1)
  assert.ok(!fighter.active)
  g.credits = 32
  repairEscort(g, 1)
  assert.equal(fighter.hp, 10)
  assert.equal(g.credits, 2)
  toggleEscort(g, 1)
  assert.ok(fighter.active)
  assert.deepEqual(readCheckpoint(JSON.stringify(g)), g)
})
test('screen takes armored hits, hold stops firing and attack does full damage', () => {
  const g = newGame()
  commission(g, 'machine', 1)
  commission(g, 'alien', 1)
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
test('wing holds fire during boarding, preserves orders and is never reinforced mid-battle', () => {
  const g = newGame()
  commission(g, 'raider', 1)
  commission(g, 'machine', 1)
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
  assert.ok(b.capturedFraction > 0 && b.capturedFraction < 1)
  assert.deepEqual(b.flight, before)
  assert.equal(fight(b), 'won')
  recover(g, b.flight)
  resolve(g, line, true, hullLeft(b), b.captured, b.capturedFraction)
  assert.equal(g.fleet.length, 3)
  assert.equal(g.fleet[2].sorties, 0)
  assert.ok(!g.fleet[2].active)
})
test('patrol cycles targets on wins only and keeps the story intact', () => {
  const g = newGame()
  const p = patrol(g)
  resolve(g, p, false, 99)
  assert.equal(patrol(g).id, p.id)
  resolve(g, p, true, 99)
  resolve(g, p, true, 99)
  assert.equal(g.credits, 1200 + p.reward)
  assert.equal(g.patrols, 1)
  assert.notDeepEqual(patrol(g).enemies, p.enemies)
  assert.deepEqual(g.completed, [])
  assert.equal(story(g), echo)
  g.port = 1
  assert.equal(patrol(g).port, 1)
})
