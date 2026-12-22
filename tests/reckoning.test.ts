import assert from 'node:assert/strict'
import test from 'node:test'
import { newGame } from '../src/campaign.ts'
import { settleSquad, stats } from '../src/roster.ts'
import { readCheckpoint } from '../src/save.ts'
import { counsel, options, stakes } from '../src/story.ts'
import { daySeed, deploy, distance, endTurn, expand, spotted, storyDeck, storySite, updateSight } from '../src/tactics.ts'

test('only the long war leaves a permanent mark, and it has a limit', () => {
  for (const hard of [false, true]) {
    const g = newGame()
    g.hard = hard
    const before = stats(g.roster, 0, false).hp
    for (let i = 0; i < 5; i++) {
      const t = deploy(false, false, g.roster)
      t.units[0].hp = 0
      settleSquad(g, t, false)
    }
    assert.equal(before - stats(g.roster, 0, false).hp, Number(hard))
    assert.equal(readCheckpoint(JSON.stringify(g)).roster.members[0].scars, Number(hard))
  }
})
test('saves from before permanent injuries still load', () => {
  const g = newGame()
  g.credits = 4321
  g.roster.members[1].wounds = 2
  const old = JSON.parse(JSON.stringify(g))
  for (const m of old.roster.members) delete m.scars
  const loaded = readCheckpoint(JSON.stringify(old))
  assert.equal(loaded.credits, 4321)
  assert.equal(loaded.roster.members[1].wounds, 2)
  assert.equal(loaded.roster.members[1].scars, 0)
})
test('every decision says who is worried and what it costs', () => {
  for (const [done, ending, alliance] of [['gate', '', -1], ['vault', 'x', -1], ['dawn', 'x', 1]] as const) {
    const g = newGame()
    g.completed = [done]
    g.ending = ending
    g.alliance = alliance
    assert.ok(options(g).length >= 2)
    assert.ok(counsel(g)[1])
    for (const [id] of options(g)) assert.ok(stakes(g, id).length > 20, id)
  }
})
test('a second visit finds different people in different places', () => {
  const layout = (day: number) => {
    const t = storyDeck('rescue', false, newGame().roster)
    t.landSeed = daySeed('rescue', day)
    expand(t, storySite('rescue', 0))
    assert.ok(t.units.every((u) => u.pos >= 0 && !t.cover.includes(u.pos)))
    assert.equal(new Set(t.units.map((u) => u.pos)).size, t.units.length)
    return t.units.map((u) => u.pos).join()
  }
  const seen = new Set(Array.from({ length: 24 }, (_, i) => layout(i + 1)))
  assert.ok(seen.size >= 6, seen.size + ' layouts')
  assert.ok(new Set(['relay', 'voices', 'witness', 'sanctuary'].map((id) => storySite(id, 0))).size === 4)
})
test('a hurt soldier still hears a leader you cannot see', () => {
  const make = (near: boolean) => {
    const t = deploy(false, false)
    t.force = 'human'
    expand(t, 'hangar')
    t.nerve = 0.45
    const leader = t.units.find((u) => u.leader)!
    const soldier = t.units.find((u) => u.hostile && u.hp && !u.leader)!
    for (const u of t.units) if (u.hostile && u !== leader && u !== soldier) u.hp = 0
    t.units[0].pos = 81
    soldier.pos = 86
    soldier.hp = 1
    // Behind the hangar wall.
    leader.pos = near ? 90 : 95
    leader.hp = leader.max
    updateSight(t)
    assert.ok(spotted(t, soldier.pos) && !spotted(t, leader.pos))
    assert.equal(distance(soldier.pos, leader.pos, t.field) <= 7, near)
    soldier.suppressed = true
    endTurn(t, () => 1)
    return soldier.yielded
  }
  assert.equal(make(true), false)
  assert.equal(make(false), true)
})
test('a commander left alone comes looking', () => {
  const t = deploy(false, false)
  t.force = 'human'
  expand(t, 'hangar')
  const leader = t.units.find((u) => u.leader)!
  for (const u of t.units) if (u.hostile && u !== leader) Object.assign(u, { hp: 0, inbound: false })
  leader.pos = 95
  leader.hp = leader.max
  leader.alert = true
  updateSight(t)
  assert.equal(spotted(t, leader.pos), false)
  endTurn(t, () => 1)
  assert.notEqual(leader.pos, 95)
})
