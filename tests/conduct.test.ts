import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { brace, name, nerve } from '../src/conduct.ts'
import { act, canExecute, canTake, chance, endTurn, living, moves, result, simulation, type Tactical } from '../src/tactics.ts'
import { newRoster } from '../src/roster.ts'
import { reload } from './fixtures.ts'

// A human patrol with everyone in plain view of Brack.
function skirmish(nerve = 0.4) {
  const t = simulation('human', false, newRoster())
  t.drill = false
  t.nerve = nerve
  t.cover = []
  t.walls = []
  t.field!.doors = []
  t.units[0].pos = 100
  t.units[1].pos = 116
  t.units[2].pos = 132
  t.units.slice(3).forEach((u, i) => (u.pos = 103 + i * 16))
  t.field!.sight = new Set(Array.from({ length: 192 }, (_, i) => i))
  return t
}
const captain = (t: Tactical) => t.units.find((u) => u.leader)!
const troops = (t: Tactical) => t.units.filter((u) => u.hostile && !u.leader)

test('a hurt soldier holds while the leader stands and surrenders once cut off', () => {
  const t = skirmish()
  const [a] = troops(t)
  a.hp = 1
  act(t, 'guard')
  assert.equal(a.yielded, false)
  captain(t).suppressed = true
  act(t, 'watch')
  assert.equal(a.yielded, true)
  assert.ok(!living(t, true).includes(a))
  assert.match(t.log, /surrender/)
})
test('drills and machines never surrender', () => {
  const drill = skirmish(0)
  captain(drill).hp = 0
  troops(drill)[0].hp = 1
  act(drill, 'guard')
  assert.equal(troops(drill)[0].yielded, false)
  const t = skirmish()
  t.units.slice(3).forEach((u) => (u.body = 'drone'))
  captain(t).hp = 0
  troops(t)[0].hp = 1
  act(t, 'guard')
  assert.equal(troops(t)[0].yielded, false)
})
function captive() {
  const t = skirmish()
  const [a, b] = troops(t)
  a.yielded = true
  a.hp = 2
  a.pos = 101
  return { t, a, b, index: t.units.indexOf(a) }
}
test('prisoners are safe from ordinary fire, do not act and can be walked past', () => {
  const { t, a, index } = captive()
  act(t, 'shoot', index, () => 0)
  act(t, 'melee', index)
  assert.equal(a.hp, 2)
  assert.equal(t.units[0].ap, 2)
  assert.ok(!moves(t, t.units[0]).includes(101))
  assert.ok(moves(t, t.units[0]).includes(102))
  endTurn(t, () => 0.99)
  assert.equal(a.pos, 101)
})
test('taking a prisoner needs an adjacent Ranger and is counted', () => {
  const { t, a, index } = captive()
  assert.ok(canTake(t, a))
  t.units[0].pos = 98
  assert.ok(!canTake(t, a))
  t.units[0].pos = 100
  act(t, 'take', index)
  assert.ok(a.bound && t.taken === 1)
  assert.ok(!canExecute(t, a))
})
test('an execution pins every witness', () => {
  const { t, a, b, index } = captive()
  const kills = t.units[0].kills
  act(t, 'execute', index)
  assert.equal(a.hp, 0)
  assert.ok(b.suppressed && captain(t).suppressed)
  assert.equal(t.executed, 1)
  assert.equal(t.units[0].kills, kills)
})
test('a deck is clear when the last enemy kneels', () => {
  const t = skirmish()
  t.units.slice(3).forEach((u) => (u.hp = 0))
  const last = troops(t)[0]
  last.hp = 1
  act(t, 'guard')
  assert.equal(result(t), 'won')
})
test('reputation changes nerve and aim', () => {
  const g = newGame()
  assert.equal(name(g.conduct), 'unproven')
  g.conduct.mercy = 6
  assert.equal(name(g.conduct), 'rescuer')
  g.conduct.dread = 6
  assert.equal(name(g.conduct), 'grey')
  g.conduct.dread = 11
  assert.equal(name(g.conduct), 'reaper')
  assert.equal(nerve(g.conduct), 0.25)
  const t = skirmish()
  const e = troops(t)[0]
  t.units[0].guard = true
  const usual = chance(t, e, t.units[0])
  g.conduct.trust[0] = -2
  const aim = t.units[0].accuracy
  brace(g, t)
  assert.equal(chance(t, e, t.units[0]), usual - 10)
  assert.equal(t.units[0].accuracy, aim - 6)
})
test('older version 8 saves gain a clean page and broken ones are refused', () => {
  const g = newGame()
  const { conduct, ...old } = g
  assert.deepEqual(reload(old as typeof g)!.conduct, conduct)
  for (const bad of [{ ...conduct, open: 'toString' }, { ...conduct, trust: [9, 0, 0, 0, 0, 0] }, { ...conduct, mercy: -1 }, null])
    assert.equal(reload({ ...g, conduct: bad } as typeof g), undefined)
})
test('devotion saves a life once and broken trust costs the opening action', () => {
  const g = newGame(), t = skirmish()
  g.conduct.trust = [3, -3, 0, 0, 0, 0]
  brace(g, t)
  assert.deepEqual(t.units.slice(0, 3).map((u) => u.ap), [2, 1, 2])
  const brack = t.units[0], foe = troops(t)[0]
  brack.hp = 1
  foe.pos = 101
  endTurn(t, () => 0)
  assert.ok(!brack.devoted)
})
test('a talking prisoner delays the wave and an execution ends all mercy', () => {
  const { t, index } = captive()
  t.units[5].inbound = true
  t.wave = 3
  act(t, 'take', index)
  assert.equal(t.wave, 4)
  const cruel = captive()
  act(cruel.t, 'execute', cruel.index)
  assert.equal(cruel.t.nerve, 0)
  assert.equal(cruel.t.dismay, 10)
})
