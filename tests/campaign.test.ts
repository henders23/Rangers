import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, repair, maxHull } from '../src/campaign.ts'
import { fight } from './captain.ts'
import { engage, find, step, outcome } from '../src/battle.ts'
import { act, active, deploy, covered, chance, endTurn, moves, result } from '../src/tactics.ts'
import { fire, mission } from './fixtures.ts'
const echo = mission('echo'), gate = mission('gate')
test('a repair stops at a full hull or an empty purse', () => {
  const g = newGame()
  g.hull = 70
  repair(g)
  assert.deepEqual([g.hull, g.credits], [100, 1110])
  Object.assign(g, { hull: 50, credits: 32 })
  repair(g)
  assert.deepEqual([g.hull, g.credits], [60, 2])
})
test('pause, room effects and torpedo cooldown', () => {
  const b = engage(newGame(), echo)
  b.power = [4, 2, 0]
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
  g.level = { armor: 1, guns: 1, shield: 1 }
  g.hull = maxHull(g)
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
