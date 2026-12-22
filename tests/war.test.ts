import assert from 'node:assert/strict'
import test from 'node:test'
import { jump, newGame, resolve, story } from '../src/campaign.ts'
import { advance, dispatch, lanes, price, reputation, support } from '../src/frontier.ts'
import { engage, evade, fire, locking, outcome, step } from '../src/battle.ts'
import { commission, patrol } from '../src/fleet.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { forces, fleetAt, interventions, mediate, projectedWinner, sendAid, signPact } from '../src/war.ts'

test('fleets follow lanes, hold contested orbits until the deadline and deliver their forecast', () => {
  const g = newGame()
  const attackers = new Set(),
    winners = new Set()
  let takeovers = 0,
    defenses = 0
  for (let d = 0; d < 180; d++) {
    const w = g.war,
      c = w.clash
    const prediction = c && projectedWinner(g)
    const before = forces.map((_, i) => fleetAt(w, i))
    const defender = c && w.control[c.port]
    advance(g)
    before.forEach((prev, i) => {
      const next = fleetAt(w, i)
      if (c?.attacker === i) assert.equal(prev, next)
      else assert.ok(lanes.some((pair) => pair.includes(prev) && pair.includes(next)) && prev !== next)
    })
    if (c && g.day === c.deadline) {
      assert.equal(w.clash, null)
      assert.equal(w.control[c.port], prediction)
      attackers.add(c.attacker)
      winners.add(prediction)
      if (prediction === defender) defenses++
      else takeovers++
    }
    assert.deepEqual(w.control.slice(0, 2), [0, 1])
    assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  }
  assert.equal(attackers.size, 3)
  assert.equal(winners.size, 3)
  assert.ok(takeovers && defenses)
})
test('multi-hop travel processes every fleet day and leaves expired interventions unavailable', () => {
  const g = newGame(),
    copy = structuredClone(g)
  assert.deepEqual(interventions(g), [])
  jump(g, 4)
  advance(copy, 2)
  assert.deepEqual(g.war, copy.war)
  const stale = interventions(g)[0]
  advance(g, 2)
  assert.equal(g.war.control[4], 0)
  const before = structuredClone(g)
  resolve(g, stale, true, 35)
  assert.deepEqual(g, before)
})
test('either side can win a clash on the final launch day, exactly once, with an intact prize', () => {
  for (const index of [0, 1]) {
    const g = newGame(),
      next = story(g)
    jump(g, 4)
    advance(g)
    const jobs = interventions(g)
    const m = jobs[index]
    const prize = index === 0 ? 'Escort' : 'Veyri Lance'
    const before = [...g.frontier.standing]
    const battle = engage(g, m)
    assert.equal(battle.allyModel, forces[m.side!].model)
    assert.equal(battle.allies.length, 2)
    assert.equal(battle.enemies.length, 3)
    resolve(g, m, true, 73, prize, 0.5)
    assert.equal(g.day, 5)
    assert.equal(g.war.control[4], m.side)
    assert.equal(g.frontier.standing[m.side!], before[m.side!] + 2)
    assert.equal(g.frontier.standing[index], before[index] - 1)
    assert.equal(g.credits, 2300)
    assert.equal(g.fleet[0].model, m.enemies[0])
    assert.equal(story(g), next)
    assert.equal(g.completed.length, 0)
    assert.equal(g.war.clash, null)
    const after = structuredClone(g)
    for (const j of jobs) resolve(g, j, true, 100, prize)
    assert.deepEqual(g, after)
    assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  }
})
test('ceasefires require proximity and both signatures, preserve control and delay new claims', () => {
  const g = newGame()
  mediate(g)
  sendAid(g, 0)
  sendAid(g, 1)
  assert.equal(g.credits, 1000)
  assert.deepEqual(g.frontier.standing, [1, 0, 0])
  advance(g)
  sendAid(g, 1)
  mediate(g)
  assert.ok(g.war.clash)
  jump(g, 4)
  // The raid on Driftwatch cost a point of Patrol trust while we travelled.
  mediate(g)
  assert.ok(g.war.clash)
  sendAid(g, 0)
  mediate(g)
  assert.equal(g.war.clash, null)
  assert.equal(g.war.control[4], 1)
  assert.deepEqual(g.frontier.standing, [2, 2, 0])
  assert.equal(price(g, 600), 480)
  mediate(g)
  assert.equal(g.frontier.standing[1], 2)
  advance(g, 2)
  assert.equal(g.war.clash, null)
})
test('defense pacts grant reinforcements, break on betrayal or hostility and leave the story alliance intact', () => {
  const g = newGame()
  g.alliance = 2
  signPact(g, 1)
  assert.equal(g.war.pact, -1)
  reputation(g, 1, 2)
  signPact(g, 1)
  jump(g, 4)
  commission(g, 'machine', 1)
  commission(g, 'alien', 1)
  const [defense, invasion] = interventions(g)
  const b = engage(g, defense)
  assert.equal(1 + b.flight.length + b.allies.length + b.enemies.length, 9)
  assert.equal(support(g, invasion), 2)
  assert.equal(support(g, patrol(g)), 1)
  resolve(g, invasion, false, 10)
  assert.equal(g.war.control[4], 1)
  assert.equal(g.war.pact, -1)
  assert.equal(g.credits, 1200)
  assert.equal(g.hull, 30)
  assert.equal(g.alliance, 2)
  assert.equal(g.frontier.standing[1], 1)
  reputation(g, 0, 4)
  signPact(g, 0)
  jump(g, 2)
  assert.equal(support(g, dispatch(g)!), 1)
  reputation(g, 0, -6)
  assert.equal(g.war.pact, -1)
})
test('fresh ships can defeat each faction with timed torpedoes and full battery power', () => {
  const g = newGame(),
    models = new Set()
  for (let n = 0; n < 30; n++) {
    if (g.war.clash) {
      g.port = g.war.clash.port
      for (const m of interventions(g)) {
        if (models.has(m.enemies[0])) continue
        const b = engage(g, m)
        b.power = [4, 2, 0]
        b.paused = false
        for (let i = 0; i < 360 && !outcome(b); i++) {
          fire(b)
          if (locking(b) >= 0) evade(b)
          step(b, 0.25, () => 1)
        }
        assert.equal(outcome(b), 'won')
        models.add(m.enemies[0])
      }
    }
    advance(g)
  }
  assert.equal(models.size, 3)
})
test('v5 migration keeps existing standings and grants a fresh four-day window', () => {
  const { war, ...old } = newGame()
  old.version = 5
  old.day = 28
  old.frontier.deadline = 29
  old.frontier.standing = [3, 4, 2]
  old.alliance = 1
  const g = decodeCheckpoint(JSON.stringify(old))!
  assert.equal(g.version, 8)
  assert.equal(g.war.clash?.deadline, 32)
  assert.equal(g.alliance, 1)
  assert.deepEqual(g.frontier, old.frontier)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
})
test('invalid fleet positions, control, timers, alliances and inconsistent claims fail import', () => {
  const g = newGame()
  for (const patch of [
    { control: [2, 1, 0, 2, 1, 2] },
    { positions: [1, 0, 0] },
    { positions: [0, 0, 4] },
    { pact: 3 },
    { aidDay: 2 },
    { ceaseUntil: 2 },
    { clash: { ...g.war.clash, attacker: 1 } },
    { clash: { ...g.war.clash, deadline: 1 } },
    { clash: { ...g.war.clash, port: 5 } },
  ])
    assert.equal(decodeCheckpoint(JSON.stringify({ ...g, war: { ...g.war, ...patch } })), undefined)
})

test('orbital prices follow the winner even when the civilian station faction stays put', () => {
  const g = newGame()
  reputation(g, 0, 2)
  jump(g, 4)
  assert.equal(price(g, 600), 600)
  resolve(g, interventions(g)[1], true, 100)
  assert.equal(g.war.control[4], 0)
  assert.equal(price(g, 600), 480)
  assert.equal(price(g, 600, 1), 720)
  assert.equal(g.frontier.standing[1], -1)
})

test('a truce from a fresh campaign can be arranged in two hops with two aid shipments', () => {
  const g = newGame()
  sendAid(g, 0)
  jump(g, 4)
  sendAid(g, 1)
  mediate(g)
  assert.equal(g.day, 3)
  assert.equal(g.credits, 800)
  assert.equal(g.war.clash, null)
  assert.deepEqual(g.frontier.standing, [2, 2, 0])
  signPact(g, 0)
  signPact(g, 1)
  assert.equal(g.war.pact, 1)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
})
