import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { equip, stats, ready, recovery, rank, settleSquad } from '../src/roster.ts'
import { act, endTurn, canSecure, deploy, chance, visible, boardShip, result } from '../src/tactics.ts'
import { assignRanger, extraction, hire, missions } from './fixtures.ts'

test('personal equipment respects ownership and available credits', () => {
  const g = newGame()
  const r = g.roster
  equip(g, 4, 3)
  assert.equal(g.credits, 1200)
  hire(g, 4)
  equip(g, 4, 3)
  equip(g, 4, 0)
  equip(g, 4, 3)
  assert.equal(g.credits, 1000)
  assert.equal(stats(r, 4, false).speed, 5)
  assert.equal(stats(r, 0, false).speed, 3)
  g.credits = 149
  equip(g, 1, 1)
  assert.equal(r.members[1].gear, 0)
  assert.equal(g.credits, 149)
})
test('the same specialists, gear and campaign health bonus deploy to every deck', () => {
  const g = newGame(),
    r = g.roster
  equip(g, 3, 1)
  equip(g, 1, 8)
  for (const t of [deploy(false, true, r), boardShip('alien', true, false, true, r), extraction(true, r)]) {
    assert.equal(t.units[2].name, 'Grist')
    assert.equal(t.units[2].power, 5)
    assert.equal(t.units[2].hp, 16)
    assert.equal(t.units[1].accuracy, 20)
    assert.equal(t.units[1].range, 11)
    t.units[0].hp--
    t.selected = 2
    act(t, 'heal')
    assert.equal(t.units[2].ap, 2)
  }
})
test('striped walls block fire both ways, scouts ignore low cover only', () => {
  const t = deploy(false, false)
  const [a, , , d] = t.units
  a.pos = 18
  d.pos = 21
  assert.ok(!visible(t, a.pos, d.pos))
  assert.ok(!visible(t, d.pos, a.pos))
  assert.equal(chance(t, { ...a, role: 'Scout' }, d), 0)
  t.walls = []
  t.cover = [13, 19]
  assert.equal(chance(t, a, d), 55)
  assert.equal(chance(t, { ...a, role: 'Scout' }, d), 90)
})
test('reaction fire interrupts a moving drone before its attack, sentries cover two steps', () => {
  for (const id of [0, 5]) {
    const g = newGame()
    hire(g, id)
    assignRanger(g, id, 0)
    const t = deploy(false, false, g.roster)
    t.cover = []
    t.walls = []
    const [u, , , d] = t.units
    t.units[4].hp = t.units[5].hp = 0
    d.pos = 13
    d.hp = id === 0 ? 4 : 8
    act(t, 'watch')
    assert.equal(u.ap, 0)
    endTurn(t, () => 0)
    assert.equal(u.hp, u.max)
    assert.equal(d.hp, 0)
    assert.equal(u.kills, 1)
    assert.equal(u.watch, 0)
    assert.deepEqual(
      t.cues.filter((c) => c.kind === 'fire').map((c) => [c.from, c.to]),
      id === 0
        ? [[8, 12]]
        : [
            [8, 12],
            [8, 11],
          ],
    )
    assert.equal(result(t), 'won')
  }
})
test('overwatch expires without shooting a stationary target', () => {
  const t = deploy(false, false)
  t.units[4].hp = t.units[5].hp = 0
  t.units[3].pos = 9
  act(t, 'watch')
  endTurn(t, () => 0)
  assert.deepEqual(
    t.cues.filter((c) => c.kind === 'fire').map((c) => [c.from, c.to]),
    [[9, 8]],
  )
  assert.equal(t.units[0].watch, 0)
  assert.equal(t.units[0].ap, 2)
})
test('a downed carrier drops the engineer for a teammate to recover and extract', () => {
  const g = newGame()
  hire(g, 4)
  assignRanger(g, 4, 0)
  const t = extraction(false, g.roster)
  const [scout, second, , drone] = t.units
  t.units[4].hp = t.units[5].hp = 0
  assert.ok(!canSecure(t))
  scout.pos = 22
  scout.hp = 2
  act(t, 'secure')
  assert.equal(t.carrier, 4)
  assert.equal(t.objective, t.exit)
  endTurn(t, () => 0)
  assert.equal(scout.hp, 0)
  assert.equal(t.carrier, -1)
  assert.equal(t.objective, 22)
  drone.hp = 0
  assert.equal(result(t), '')
  second.pos = 21
  act(t, 'secure')
  assert.equal(t.carrier, second.id)
  second.pos = t.exit + 1
  assert.ok(!canSecure(t))
  second.pos = t.exit
  t.selected = 2
  assert.ok(!canSecure(t))
  t.selected = 1
  act(t, 'secure')
  assert.equal(second.support, 2)
  assert.equal(result(t), 'won')
})
test('only deployed Rangers earn XP once per action, with permanent rank bonuses', () => {
  const g = newGame()
  g.roster.slots = [0, 1, 2]
  const t = deploy(true, false, g.roster)
  const m = g.roster.members
  m[0].xp = 15
  t.units[0].kills = 1
  t.units[0].hp -= 3
  t.selected = 2
  act(t, 'heal')
  m[1].xp = 130
  const lines = settleSquad(g, t, true)
  assert.match(lines[0].text, /\+25 XP/)
  assert.match(lines[1].text, /Due for promotion to Corporal/)
  assert.deepEqual(settleSquad(g, t, true), [])
  assert.deepEqual(
    m.slice(0, 12).map((x) => x.xp),
    [40, 150, 24, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  )
  assert.equal(m[0].kills, 1)
  assert.equal(m[3].missions, 0)
  assert.equal(rank(m[1]), 0)
  m[0].rank = 1
  m[1].rank = 3
  const next = boardShip('machine', false, false, true, g.roster)
  assert.equal(next.units[0].hp, 11)
  assert.equal(next.units[1].power, 5)
  assert.equal(next.units[1].accuracy, 27)
})
test('withdrawal gives no XP, and the wounded need time or a reserve', () => {
  const g = newGame()
  const t = extraction(false, g.roster)
  t.units[0].kills = 1
  t.units[0].hp = 0
  t.units[1].hp = 4
  settleSquad(g, t, false)
  g.day++
  assert.equal(g.roster.members[0].xp, 0)
  assert.equal(recovery(g, 0), 5)
  assert.equal(recovery(g, 1), 1)
  assert.ok(!ready(g))
  g.day++
  assert.ok(!ready(g))
  assignRanger(g, 2, 0)
  assert.ok(ready(g))
  g.day += 4
  assignRanger(g, 0, 0)
  assert.equal(g.roster.slots[0], 0)
  assert.ok(ready(g))
})

test('experience brings the enemy on, not the stripes', () => {
  const g = newGame()
  for (const id of g.roster.slots) g.roster.members[id].xp = 200
  const plain = deploy(false, false, g.roster).units.slice(0, 3)
  for (const id of g.roster.slots) g.roster.members[id].rank = 2
  const signed = deploy(false, false, g.roster).units.slice(0, 3)
  assert.deepEqual(plain.map((u) => u.seasoned), signed.map((u) => u.seasoned))
  assert.ok(signed.every((u, i) => u.hp > plain[i].hp && u.accuracy > plain[i].accuracy))
})

