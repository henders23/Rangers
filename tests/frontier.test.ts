import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, jump, resolve, upgrade, ports, story } from '../src/campaign.ts'
import { advance, dispatch, hail, patrolPort, price, route, supplied, support } from '../src/frontier.ts'
import { readCheckpoint } from '../src/save.ts'
import { rest } from '../src/roster.ts'

test('every pair of stations has a free route and each hop advances the clock', () => {
  for (const from of ports.keys())
    for (const to of ports.keys()) {
      const g = newGame()
      g.credits = 0
      g.port = from
      const path = route(from, to)
      assert.equal(path[0], from)
      assert.equal(path.at(-1), to)
      jump(g, to)
      assert.equal(g.day, path.length)
      assert.equal(g.port, to)
      assert.equal(g.credits, 0)
    }
})
test('a timely defense preserves the station even on the last day and only pays once', () => {
  const g = newGame()
  jump(g, 2)
  g.roster.members[0].returns = 4
  rest(g)
  assert.equal(g.day, g.frontier.deadline - 1)
  const m = dispatch(g)!
  resolve(g, m, true, 100)
  resolve(g, m, true, 100)
  assert.equal(g.frontier.defended, 1)
  assert.equal(g.credits, 1700)
  assert.ok(supplied(g))
  assert.equal(g.frontier.alarm, 3)
  assert.equal(price(g, 600), 480)
})
test('a missed deadline changes control, liberation restores supply, protected ports stay open', () => {
  const g = newGame(),
    main = story(g)
  jump(g, 2)
  const old = dispatch(g)!
  advance(g, 2)
  resolve(g, old, true, 100)
  assert.equal(g.credits, 1200)
  assert.ok(!supplied(g))
  assert.equal(price(g, 600), 720)
  upgrade(g, 'guns')
  assert.equal(g.level.guns, 0)
  const m = dispatch(g)!
  assert.equal(m.enemies.length, 2)
  resolve(g, m, true, 100)
  assert.equal(g.frontier.stock[2], 3)
  assert.equal(story(g), main)
  // Early on they can only hold two.
  advance(g, 32)
  assert.equal(g.frontier.occupied.length, 2)
  g.completed.push(...Array(7).fill('x'))
  advance(g, 32)
  assert.equal(g.frontier.occupied.length, 4)
  jump(g, 0)
  assert.ok(supplied(g))
  jump(g, 1)
  assert.ok(supplied(g))
  assert.deepEqual(readCheckpoint(JSON.stringify(g)), g)
})
test('the freighter trades once a week, resupplies and moves independently of the patrol', () => {
  const g = newGame()
  hail(g, false)
  hail(g, false)
  assert.equal(g.credits, 1275)
  jump(g, 2)
  hail(g, true)
  assert.equal(g.credits, 1275)
  g.frontier.hailed = 0
  hail(g, true)
  assert.equal(g.credits, 1175)
  assert.equal(g.frontier.stock[2], 3)
  assert.equal(g.frontier.standing[0], 1)
  upgrade(g, 'shield')
  assert.equal(g.frontier.stock[2], 2)
  assert.equal(patrolPort(g.day), 5)
  assert.equal(support(g, { ...dispatch(g)!, port: 5 }), 1)
  advance(g)
  assert.equal(patrolPort(g.day), 3)
})
test('pre-frontier saves retain the active squad and start with a fair deadline', () => {
  const { frontier, ...prior } = newGame()
  prior.day = 22
  prior.roster.members[2].xp = 90
  const g = readCheckpoint(JSON.stringify({ ...prior, version: 3 }))
  assert.equal(g.frontier.deadline, 25)
  assert.deepEqual(g.roster, prior.roster)
})
