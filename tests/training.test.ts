import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, resolve } from '../src/campaign.ts'
import {
  assignRanger, customize, equip, hire, lifeline, promote, ready, recovery, rest, retrain, settleSquad,
  stats, train, treat,
} from '../src/roster.ts'
import { act, chance, deploy, endTurn, expand, meleePower, reactionShots, updateSight } from '../src/tactics.ts'
import { blastPlan } from '../src/blast.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { trainingDefaults } from '../src/training.ts'

function veteran(id = 0, options = [0, 0, 0]) {
  const g = newGame()
  hire(g, id)
  if (id >= 3) assignRanger(g, id, 0)
  Object.assign(g.roster.members[id], { xp: 180, rank: 3 })
  for (const option of options) train(g, id, option)
  return g
}

test('legacy sight and armour ownership migrate independently without a new charge', () => {
  const g = newGame()
  const legacy = JSON.parse(JSON.stringify(g))
  legacy.roster.members.length = 6
  legacy.conduct.trust.length = 6
  delete legacy.quarters
  for (const m of legacy.roster.members)
    for (const key of [...Object.keys(trainingDefaults()), 'rank', 'duty', 'shift']) delete m[key]
  Object.assign(legacy.roster.members[0], { gear: 2, owned: [0, 2, 1], xp: 110, kills: 11 })
  const loaded = decodeCheckpoint(JSON.stringify(legacy))!
  const m = loaded.roster.members[0]
  assert.equal(m.weapon, 2)
  assert.equal(m.gear, 0)
  assert.equal(m.kills, 11)
  equip(loaded, 0, 1)
  assert.equal(loaded.credits, g.credits)
  assert.equal(stats(loaded.roster, 0, false).accuracy, 16)
  assert.equal(stats(loaded.roster, 0, false).hp, 15)
  train(loaded, 0, 0)
  train(loaded, 0, 1)
  assert.deepEqual(m.path, ['specialist', 'demolition'])
  assert.deepEqual(decodeCheckpoint(JSON.stringify(loaded)), loaded)
})

test('equipment, helmet, shell and visor deploy together and stay personal', () => {
  const g = newGame()
  equip(g, 0, 6)
  equip(g, 0, 4)
  equip(g, 0, 6)
  equip(g, 0, 4, 'gear')
  customize(g, 0, 'paint', 3)
  customize(g, 0, 'visor', 2)
  customize(g, 0, 'helmet', 1)
  customize(g, 0, 'paint', -1)
  const t = deploy(false, false, g.roster)
  expand(t, 'hangar')
  const [u, v] = t.units
  assert.deepEqual([u.gear, u.weapon, u.hp, u.speed, u.power, u.accuracy], [6, 4, 15, 3, 5, -10])
  assert.deepEqual([u.paint, u.visor, u.helmet, v.paint], [3, 2, 1, 0])
  equip(g, 0, 0, 'weapon')
  assert.equal(stats(g.roster, 0, false).power, 4)
  assert.equal(stats(g.roster, 0, false).hp, 15)
  assert.equal(g.credits, 660)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
})

test('training requires rank, follows the chosen path and resets without losing XP', () => {
  const g = newGame()
  const m = g.roster.members[0]
  train(g, 0, 0)
  assert.equal(m.path.length, 0)
  m.xp = 40
  train(g, 0, 1)
  assert.equal(m.path.length, 0, 'a skill comes with the stripe, not the experience')
  promote(g, 0)
  train(g, 0, 1)
  train(g, 0, 0)
  assert.deepEqual(m.path, ['survivor'])
  m.xp = 180
  promote(g, 0)
  promote(g, 0)
  train(g, 0, 0)
  train(g, 0, 0)
  assert.deepEqual(m.path, ['survivor', 'mobility', 'guardian'])
  const u = deploy(false, false, g.roster).units[0]
  assert.equal(u.speed, 4)
  assert.equal(u.hp, 15)
  assert.equal(reactionShots(u), 2)
  retrain(g, 0)
  assert.equal(m.xp, 180)
  assert.equal(stats(g.roster, 0, false).hp, 13)
  assert.equal(reactionShots(u), 2)
})

test('all six specialist skills affect their intended attack, movement or support action', () => {
  const unit = (id: number) => deploy(false, false, veteran(id).roster).units.find((u) => u.id === id)!
  assert.equal(meleePower(unit(0)), 9)
  assert.equal(unit(1).accuracy, 37)
  const t = deploy(false, false, { ...veteran(2).roster, slots: [0, 1, 2] })
  t.selected = 2
  t.units[0].hp = 1
  act(t, 'heal')
  assert.equal(t.units[0].hp, 9)
  assert.equal(unit(3).power, 7)
  assert.equal(unit(4).speed, 5)
  assert.equal(reactionShots(unit(5)), 3)
})

test('flank damage and first direct kill AP refund apply only when eligible', () => {
  const t = deploy(false, false, veteran().roster)
  expand(t, 'hangar')
  const [u, , , a, b] = t.units
  t.walls = []
  t.cover = [54]
  u.pos = 49
  a.pos = 53
  b.pos = 50
  a.hp = 7
  b.hp = 1
  updateSight(t)
  act(t, 'shoot', 3, () => 0)
  assert.equal(a.hp, 0)
  assert.equal(u.ap, 2)
  act(t, 'melee', 4)
  assert.equal(b.hp, 0)
  assert.equal(u.ap, 1)
})

test('demolitions affects the forecast and resolution without amplifying chain reactions', () => {
  const t = deploy(false, false, veteran(0, [0, 1, 1]).roster)
  expand(t, 'lab')
  assert.equal(t.units[0].accuracy, 24)
  const plan = blastPlan(t, 34, true)
  assert.deepEqual(plan.waves.map((w) => w.power), [6, 5, 5])
  const v = t.units[3]
  v.pos = 51
  updateSight(t)
  act(t, 'grenade', 34)
  assert.equal(v.hp, v.max - 6)
})

test('entrench and regeneration strengthen brace and heal only standing Rangers', () => {
  const t = deploy(false, false, veteran(0, [1, 1, 1]).roster)
  const u = t.units[0]
  const enemy = t.units[3]
  enemy.pos = u.pos + 1
  const base = chance(t, enemy, u)
  act(t, 'guard')
  assert.equal(chance(t, enemy, u), base - 40)
  u.hp = 2
  endTurn(t, () => 1)
  assert.equal(u.hp, 3)
  u.hp = 0
  endTurn(t, () => 1)
  assert.equal(u.hp, 0)
})

test('a persistent wound survives leave and reload, then clears on healthy success', () => {
  const g = newGame()
  const t = deploy(false, false, g.roster)
  t.units[0].hp = 5
  settleSquad(g, t, false)
  resolve(g, lifeline(g), false, g.hull)
  assert.equal(recovery(g, 0), 1)
  rest(g)
  const loaded = decodeCheckpoint(JSON.stringify(g))!
  assert.ok(ready(loaded))
  const next = deploy(false, false, loaded.roster)
  assert.equal(next.units[0].speed, 2)
  settleSquad(loaded, next, true)
  assert.equal(loaded.roster.members[0].wounds, 1)
  assert.equal(stats(loaded.roster, 0, false).speed, 3)
})

test('treatment does not bypass mandatory leave and never bills twice', () => {
  const g = newGame()
  const t = deploy(false, false, g.roster)
  t.units[0].hp = 0
  settleSquad(g, t, false)
  resolve(g, lifeline(g), false, g.hull)
  assert.equal(stats(g.roster, 0, false).accuracy, -10)
  g.credits = 99
  treat(g, 0)
  assert.equal(g.roster.members[0].injury, 2)
  g.credits = 250
  treat(g, 0)
  treat(g, 0)
  assert.equal(stats(g.roster, 0, false).accuracy, 0)
  assert.equal(recovery(g, 0), 5)
  assert.equal(g.credits, 150)
})

test('checkpoint validation rejects impossible skills, equipment and appearance values', () => {
  for (const bad of [
    { path: ['survivor', 'demolition'], xp: 100 }, { path: ['specialist'] }, { gear: 2, owned: [0, 2] },
    { weapon: 4 }, { injury: 3 }, { visor: 12 }, { paint: -2 }, { helmet: 1.5 }, { path: undefined },
  ]) {
    const g = newGame()
    Object.assign(g.roster.members[0], bad)
    assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
  }
})
