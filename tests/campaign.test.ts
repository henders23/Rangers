import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newGame,
  missions,
  available,
  story,
  jump,
  upgrade,
  repair,
  resolve,
  maxHull,
  maxShield,
} from '../src/campaign.ts'
import { fight } from './captain.ts'
import { engage, find, power, step, fire, outcome } from '../src/battle.ts'
import { stations } from '../src/frontier.ts'
import { act, active, deploy, covered, chance, endTurn, moves, result } from '../src/tactics.ts'
const [echo, line, relay, rescue, gate, prize] = missions
test('gates require story order and correct station, rewards are paid once', () => {
  const g = newGame()
  assert.deepEqual(available(g), [echo, line, rescue, prize])
  resolve(g, gate, true, 50)
  resolve(g, rescue, true, 99)
  assert.deepEqual(g, newGame())
  resolve(g, echo, true, 85)
  resolve(g, echo, true, 80)
  assert.equal(g.credits, 1850)
  assert.equal(g.hull, 85)
  assert.equal(story(g), relay)
  jump(g, 1)
  resolve(g, relay, true, 85)
  assert.equal(story(g), gate)
  assert.equal(engage(g, gate).allies.length, 0)
  resolve(g, gate, true, 45)
  assert.deepEqual(available(g), [line, rescue, prize])
  assert.equal(story(g), undefined)
})
test('contracts add support without advancing story', () => {
  const g = newGame()
  assert.equal(engage(g, line).allies.length, 2)
  resolve(g, line, true, 90)
  jump(g, 1)
  resolve(g, rescue, true, 90)
  assert.equal(engage(g, gate).allies.length, 1)
  assert.equal(story(g), echo)
  assert.equal(deploy(false, g.completed.includes('rescue')).units[0].hp, 12)
})
test('recovery keeps missions available, repair and upgrades respect funds and caps', () => {
  const g = newGame()
  resolve(g, echo, false, 0)
  assert.equal(g.hull, 70)
  assert.equal(story(g), echo)
  // Losing a story job costs standing here, and standing sets the prices.
  assert.equal(g.frontier.standing[stations[0].faction], -1)
  g.frontier.standing[stations[0].faction] = 0
  repair(g)
  assert.equal(g.credits, 1110)
  upgrade(g, 'armor')
  upgrade(g, 'armor')
  upgrade(g, 'armor')
  assert.equal(maxHull(g), 160)
  assert.equal(g.hull, 160)
  upgrade(g, 'shield')
  assert.equal(maxShield(g), 2, 'no money left for it')
  assert.equal(g.credits, 210)
})
test('pause, reactor budget, room effects and torpedo cooldown', () => {
  const b = engage(newGame(), echo)
  power(b, 0, 1)
  assert.deepEqual(b.power, [3, 2, 1])
  power(b, 0, 1)
  assert.deepEqual(b.power, [3, 2, 1], 'that’s all there is')
  power(b, 2, -1)
  power(b, 0, 1)
  power(b, 0, 1)
  assert.deepEqual(b.power, [4, 2, 0])
  step(b, 10)
  fire(b, 0)
  assert.equal(b.ammo, 3)
  assert.equal(b.elapsed, 0)
  b.paused = false
  b.cooldown = 0
  const field = find(b.enemies[0], 'Shields')!, hull = b.enemies[0].hp
  fire(b, 1)
  fire(b, 1)
  assert.equal(b.ammo, 2)
  assert.equal(hull - b.enemies[0].hp, b.kit.torpedo)
  assert.equal(field.hp, field.max - b.kit.torpedo)
  assert.equal(b.cooldown, b.kit.reload)
  b.deck.damage[3] = { kind: 'Breach', remaining: 99 }
  step(b, 2, () => 1)
  assert.equal(b.cooldown, b.kit.reload, 'nobody can load them in there')
  assert.equal(fight(b), 'won')
})
test('a refitted ship beats the gate alone even when nothing misses', () => {
  const g = newGame()
  g.credits = 9000
  for (const part of ['guns', 'armor', 'shield'] as const) upgrade(g, part)
  assert.equal(fight(engage(g, gate)), 'won')
})
test('an unarmed ship can lose and a disabled target is skipped', () => {
  const b = engage(newGame(), gate)
  b.paused = false
  b.power[0] = 0
  b.enemies[0].hp = 1
  b.cooldown = 0
  fire(b)
  assert.equal(b.index, 1)
  step(b, 100, () => 1)
  assert.equal(outcome(b), 'lost')
})
test('movement respects occupancy and obstacles, actions switch Rangers and replenish', () => {
  const t = deploy(false, false),
    u = active(t)
  const dest = moves(t, u)
  assert.ok(dest.includes(9))
  assert.ok(!dest.includes(10))
  assert.ok(!dest.includes(24))
  act(t, 'move', 10)
  assert.equal(u.ap, 2)
  act(t, 'move', 9)
  assert.ok(covered(t, u.pos))
  act(t, 'guard')
  assert.equal(t.selected, 1)
  assert.equal(u.ap, 0)
  endTurn(t, () => 1)
  assert.equal(t.round, 2)
  assert.equal(u.ap, 2)
  assert.ok(!u.guard)
})
test('range, cover, field repair, victory and defeat', () => {
  const t = deploy(true, false)
  const [a, b, med, d] = t.units
  assert.equal(chance(t, a, d), 0)
  d.pos = 11
  const normal = chance(t, a, d)
  t.cover = []
  assert.equal(chance(t, a, d), normal + 35)
  a.hp = 1
  t.selected = 2
  med.role = 'Medic'
  act(t, 'heal')
  act(t, 'heal')
  assert.equal(a.hp, 6)
  assert.equal(med.ap, 1)
  b.hp = 0
  t.selected = 0
  t.units[4].hp = 0
  t.units[5].hp = 0
  act(t, 'shoot', 3, () => 0)
  act(t, 'shoot', 3, () => 0)
  assert.equal(result(t), 'won')
  const lost = deploy(false, false)
  for (let i = 0; i < 12; i++) endTurn(lost, () => 0)
  assert.equal(result(lost), 'lost')
})
