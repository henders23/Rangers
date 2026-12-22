import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, maxShield, missions, resolve, ports } from '../src/campaign.ts'
import { bedrest, rest } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { engage } from '../src/battle.ts'
import { postMedics } from '../src/command.ts'
import { act, active, canSecure, cells, distance, living, result } from '../src/tactics.ts'
import { system, awayTeam, dataLeft, scan, research, expedition, investigate } from '../src/survey.ts'

test('a day of scanning covers two signals, and a signal pays out once', () => {
  const g = newGame(37)
  const { day, credits } = g
  investigate(g, 2, 1)
  assert.equal(dataLeft(g.survey), 0)
  for (const i of [2, 3, 2, 1, 0]) scan(g, i)
  assert.equal(g.day, day + 2)
  investigate(g, 2, 2)
  investigate(g, 2, 1)
  investigate(g, 3, 1)
  investigate(g, 3, 2)
  assert.equal(g.credits, credits + 400)
  assert.equal(dataLeft(g.survey), 1)
  g.port = 1
  scan(g, 0)
  assert.equal(g.day, day + 3)
  const restored = decodeCheckpoint(JSON.stringify(g))!
  assert.deepEqual(restored, g)
  assert.deepEqual(system(restored.survey, 0), system(g.survey, 0))
  assert.notEqual(system(g.survey, 0).name, system(g.survey, 1).name)
})
test('legacy campaigns gain a clean chart, and corrupt survey progress is rejected', () => {
  const g = newGame()
  assert.deepEqual(decodeCheckpoint(JSON.stringify({ ...g, version: 7, survey: undefined })), g)
  g.survey.tech[2] = true
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
  g.survey.tech[2] = false
  g.survey.sites[0][0] = 2
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
})
test('both survey maps keep objectives and all walkable tiles connected', () => {
  for (const seed of [0, 1, 2, 33, 119, 0xffffffff]) {
    const g = newGame(seed)
    for (const port of ports.keys())
      for (const site of [0, 1]) {
        g.port = port
        const t = awayTeam(g, site)
        assert.deepEqual(t.cover, awayTeam(g, site).cover)
        assert.equal(t.cover.length, 10)
        const seen = new Set([8])
        for (const p of seen)
          for (const q of cells) if (distance(p, q) === 1 && !t.cover.includes(q)) seen.add(q)
        assert.equal(seen.size, 38)
        for (const pos of [...t.units.map((u) => u.pos), t.objective, ...(site ? [t.recorder] : [])])
          assert.ok(seen.has(pos))
      }
  }
})
test('derelict requires two actions and landing requires a clear site before collection', () => {
  const g = newGame()
  const deck = awayTeam(g, 1)
  active(deck).pos = deck.objective
  act(deck, 'secure')
  assert.equal(result(deck), '')
  assert.equal(deck.objective, 38)
  assert.equal(active(deck).ap, 1)
  active(deck).pos = 38
  act(deck, 'secure')
  assert.equal(result(deck), 'won')
  const land = awayTeam(g, 0)
  active(land).pos = land.objective
  assert.equal(canSecure(land), false)
  living(land, true).forEach((e) => (e.hp = 0))
  assert.equal(result(land), '')
  act(land, 'secure')
  assert.equal(result(land), 'won')
})
test('lost expeditions can be retried and victories cannot be replayed for credits or data', () => {
  const g = newGame()
  assert.equal(expedition(g, 0), undefined)
  scan(g, 0)
  const m = expedition(g, 0)!
  resolve(g, m, false, g.hull)
  assert.deepEqual(expedition(g, 0), m)
  const credits = g.credits
  resolve(g, m, true, g.hull)
  resolve(g, m, true, g.hull)
  assert.equal(dataLeft(g.survey), 2)
  assert.equal(g.credits, credits + m.reward)
  assert.equal(expedition(g, 0), undefined)
  assert.deepEqual(g.completed, [])
})
test('research spends recovered data once and modifies actual combat stats', () => {
  const g = newGame()
  const shield = maxShield(g),
    reload = engage(g, missions[0]).kit.reload
  research(g, 0)
  assert.equal(maxShield(g), shield)
  for (const row of g.survey.sites.slice(0, 2)) row.fill(1)
  for (const i of [0, 0, 1, 2, 3]) research(g, i)
  assert.equal(dataLeft(g.survey), 2)
  assert.equal(maxShield(g), shield + 1)
  assert.equal(engage(g, missions[0]).kit.reload, reload - 1)
  const t = awayTeam(g, 0),
    accuracy = active(t).accuracy
  postMedics(g, t)
  assert.equal(active(t).accuracy, accuracy + 8)
  resolve(g, missions[0], true, 50)
  assert.equal(g.hull, 60)
})
test('resting until everybody’s fit stops the day the last one gets up', () => {
  const g = newGame(), day = g.day
  g.roster.members[0].returns = day + 3
  g.roster.members[1].returns = day + 1
  assert.equal(bedrest(g), 3)
  rest(g)
  assert.equal(g.day, day + 1)
  rest(g, 9)
  assert.equal(g.day, day + 3)
  rest(g, 9)
  assert.equal(g.day, day + 3, 'nobody’s in bed')
})
