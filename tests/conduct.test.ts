import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, resolve, missions } from '../src/campaign.ts'
import { account, bounty, brace, coda, name, nerve, raise, ransom, reckonings, settle, validConduct } from '../src/conduct.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { act, canExecute, canTake, chance, endTurn, living, moves, result, simulation, type Tactical } from '../src/tactics.ts'
import { newRoster } from '../src/roster.ts'

// A human patrol with everyone in plain view of Vale.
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
test('taking a prisoner needs an adjacent Ranger and pays the campaign', () => {
  const { t, a, index } = captive()
  assert.ok(canTake(t, a))
  t.units[0].pos = 98
  assert.ok(!canTake(t, a))
  t.units[0].pos = 100
  act(t, 'take', index)
  assert.ok(a.bound && t.taken === 1)
  assert.ok(!canExecute(t, a))
  const g = newGame()
  const before = g.credits
  account(g, t)
  assert.equal(g.credits, before + ransom)
  assert.deepEqual([g.conduct.mercy, g.conduct.dread, g.conduct.prisoners], [1, 0, 1])
})
test('an execution pins every witness and costs trust', () => {
  const { t, a, b, index } = captive()
  const kills = t.units[0].kills
  act(t, 'execute', index)
  assert.equal(a.hp, 0)
  assert.ok(b.suppressed && captain(t).suppressed)
  assert.equal(t.executed, 1)
  assert.equal(t.units[0].kills, kills)
  const g = newGame()
  account(g, t)
  assert.equal(g.conduct.dread, 1)
  assert.equal(g.conduct.trust[2], -1)
})
test('a deck is clear when the last enemy kneels', () => {
  const t = skirmish()
  t.units.slice(3).forEach((u) => (u.hp = 0))
  const last = troops(t)[0]
  last.hp = 1
  act(t, 'guard')
  assert.equal(result(t), 'won')
})
test('reputation changes nerve, aim and pay', () => {
  const g = newGame()
  assert.equal(name(g.conduct), 'unproven')
  g.conduct.mercy = 4
  assert.equal(name(g.conduct), 'rescuer')
  assert.equal(bounty(g.conduct, 'rescue'), 1.25)
  g.conduct.dread = 4
  assert.equal(name(g.conduct), 'grey')
  g.conduct.dread = 9
  assert.equal(name(g.conduct), 'reaper')
  assert.equal(nerve(g.conduct), 0)
  assert.equal(bounty(g.conduct, 'strike'), 1.25)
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
test('every reckoning has distinct, valid options and at least one harsh or costly road', () => {
  for (const [key, matter] of Object.entries(reckonings)) {
    assert.ok(matter.options.length >= 2 && matter.options.length <= 3, key)
    assert.equal(new Set(matter.options.map((o) => o.id)).size, matter.options.length, key)
    assert.ok(matter.options.some((o) => o.dread) || key === 'hostage', key)
    for (const option of matter.options) {
      const g = newGame()
      g.conduct.open = key
      assert.equal(settle(g, option.id), option)
      assert.equal(g.conduct.open, '')
      assert.ok(validConduct(g.conduct), key)
      assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g, key + option.id)
    }
  }
})
test('a story win raises its question once and survives a reload', () => {
  const g = newGame()
  resolve(g, missions[0], true, 100)
  raise(g, 'echo', 0)
  assert.equal(g.conduct.open, 'echo')
  const back = decodeCheckpoint(JSON.stringify(g))!
  assert.equal(back.conduct.open, 'echo')
  assert.equal(settle(back, 'nonsense'), undefined)
  settle(back, 'pull')
  raise(back, 'echo', 0)
  assert.equal(back.conduct.open, '')
  raise(back, 'echo', 2)
  assert.equal(back.conduct.open, 'prisoners')
  assert.match(coda(back), /Morrow/)
})
test('older version 8 saves gain a clean page and broken ones are refused', () => {
  const g = newGame()
  const { conduct, ...old } = g
  assert.deepEqual(decodeCheckpoint(JSON.stringify(old))!.conduct, conduct)
  for (const bad of [{ ...conduct, open: 'toString' }, { ...conduct, trust: [9, 0, 0, 0, 0, 0] }, { ...conduct, mercy: -1 }, null])
    assert.equal(decodeCheckpoint(JSON.stringify({ ...g, conduct: bad })), undefined)
})
