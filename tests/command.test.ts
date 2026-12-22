import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, resolve, missions, maxShield, story, jump } from '../src/campaign.ts'
import { signOfficer, appoint, bonuses, fit, leave, muster, postMedics, redWatch, hasBoarders } from '../src/command.ts'
import { batteryDamage, engage, fire, outcome, repel, step, embark } from '../src/battle.ts'
import { defendVanguard, endTurn, act, result, living, chance } from '../src/tactics.ts'
import { strike, maintain } from '../src/engineering.ts'
import { lifeline, settleSquad, ready } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { patrol, commission } from '../src/fleet.ts'
import { dispatch, advance } from '../src/frontier.ts'

test('officers charge once, replace only their counterpart, and only active heads earn promotions', () => {
  const g = newGame(),
    c = g.command
  appoint(g, 0)
  appoint(g, 0)
  appoint(g, 1)
  const credits = g.credits
  assert.equal(credits, 600)
  assert.equal(maxShield(g), 50)
  appoint(g, 0)
  assert.equal(maxShield(g), 40)
  assert.equal(g.credits, credits)
  assert.equal(bonuses(c).repairs, 1.5)
  resolve(g, missions[0], false, 100)
  assert.equal(c.service[0], 0)
  const first = lifeline(g)
  resolve(g, first, true, 100)
  resolve(g, first, true, 100)
  assert.equal(c.service[0], 1)
  resolve(g, lifeline(g), true, 100)
  resolve(g, lifeline(g), true, 100)
  // Merit earns it, and the captain signs it.
  assert.equal(c.rank[0], 0)
  assert.ok(g.log.some((x) => x.includes('Mara Holt is due for Lieutenant')))
  assert.ok(signOfficer(g, 0))
  assert.equal(signOfficer(g, 0), undefined)
  assert.equal(bonuses(c).repairs, 1.75)
  c.morale = 70
  c.service[0] = 8
  signOfficer(g, 0)
  assert.equal(c.service[1], 0)
  assert.equal(bonuses(c).repairs, 2)
  appoint(g, 1)
  assert.equal(c.heads[0], 1)
  assert.equal(bonuses(c).repairs, 1)
})
test('loadout changes battery timings, torpedo payloads and room repairs, and respects ownership', () => {
  const g = newGame()
  fit(g, 0, 1)
  fit(g, 1, 2)
  fit(g, 2, 1)
  fit(g, 0, 0)
  fit(g, 0, 1)
  fit(g, 0, 2)
  appoint(g, 4)
  assert.equal(g.credits, 270)
  assert.equal(g.command.heads[2], -1)
  const b = engage(g, missions[0])
  assert.equal(batteryDamage(b), 8)
  assert.equal(b.ammo, 2)
  b.paused = false
  step(b, 1.6)
  assert.equal(b.enemies[0].shield, 16)
  fire(b)
  assert.equal(b.enemies[0].max - b.enemies[0].hp, 32)
  assert.equal(b.cooldown, 8)
  strike(b.deck)
  strike(b.deck)
  assert.equal(maintain(b.deck, 3, b.kit.repairs), 1)
  assert.equal(b.deck.damage[0].kind, '')
  g.credits = 1000
  fit(g, 0, 2)
  fit(g, 1, 1)
  appoint(g, 5)
  const heavy = engage(g, missions[0])
  assert.equal(batteryDamage(heavy), 18)
  assert.equal(heavy.ammo, 5)
  assert.equal(heavy.kit.torpedo, 18)
  assert.equal(batteryDamage(b), 8)
})
test('science and weapons bonuses affect live combat and do not stack across changes of command', () => {
  const g = newGame()
  appoint(g, 4)
  appoint(g, 6)
  const b = engage(g, missions[1])
  assert.deepEqual(
    b.enemies.map((e) => e.shield),
    [20, 20],
  )
  assert.equal(batteryDamage(b), 12)
  appoint(g, 7)
  const scan = engage(g, missions[0])
  assert.equal(scan.enemies[0].shield, 24)
  scan.paused = false
  step(scan, 3.7, () => 0.14)
  assert.equal(scan.shield, 40)
  scan.power[2] = 0
  step(scan, 4.8, () => 0)
  assert.equal(scan.shield, 29)
})
test('losses reflect pre-recovery damage, medical care, and replacement budget', () => {
  const g = newGame()
  appoint(g, 2)
  resolve(g, missions[0], false, 0)
  assert.equal(g.hull, 30)
  assert.equal(g.command.crew, 113)
  assert.equal(g.command.casualties, 7)
  assert.equal(g.command.morale, 53)
  g.credits = 19
  muster(g)
  muster(g)
  assert.equal(g.credits, 3)
  assert.equal(g.command.crew, 115)
  assert.equal(g.command.casualties, 7)
  leave(g)
  leave(g)
  assert.equal(g.day, 4)
  assert.equal(g.command.morale, 93)
  assert.ok(g.frontier.occupied.includes(2))
  g.command.crew = 65
  g.command.morale = 20
  assert.equal(bonuses(g.command).repairs, 0.5)
  for (let n = 0; n < 60; n++) resolve(g, missions[0], false, 0)
  assert.equal(g.command.crew, 30)
  assert.equal(g.command.morale, 0)
})
test('Red Watch freezes the exact battle for defense and pays once when the ship fight ends', () => {
  const g = newGame(),
    m = redWatch(g),
    next = story(g)
  commission(g, 'alien', 1)
  const b = engage(g, m)
  b.paused = false
  step(b, 30)
  assert.equal(b.intrusion, 'alert')
  assert.ok(b.paused)
  repel(b, 'deploy')
  const paused = structuredClone(b)
  step(b, 100)
  fire(b)
  assert.equal(embark(b), false)
  assert.deepEqual(b, paused)
  repel(b, 'repelled')
  assert.equal(b.hp, 100)
  assert.ok(!b.deployed && b.paused)
  b.paused = false
  for (let i = 0; i < 50 && !outcome(b); i++) {
    fire(b)
    step(b, 1, () => 0)
  }
  assert.equal(outcome(b), 'won')
  assert.equal(b.intrusion, 'clear')
  resolve(g, m, true, b.hp, '', 0, b.defense)
  resolve(g, m, true, b.hp, '', 0, b.defense)
  assert.equal(g.command.morale, 80)
  assert.equal(g.credits, 1750)
  assert.equal(g.day, 2)
  assert.equal(story(g), next)
  assert.equal(g.completed.length, 0)
  assert.notEqual(redWatch(g).id, m.id)
})
test('sealing and sabotage apply damage once and blast shutters cut casualties in half', () => {
  for (const shutters of [true, false])
    for (const defense of ['sealed', 'overrun'] as const) {
      const g = newGame(),
        m = redWatch(g)
      if (shutters) fit(g, 2, 2)
      const b = engage(g, m)
      b.paused = false
      step(b, 5)
      if (defense === 'overrun') repel(b, 'deploy')
      repel(b, defense)
      repel(b, defense)
      const scale = (shutters ? 0.5 : 1) * (defense === 'sealed' ? 1 : 2)
      assert.equal(b.hp, 100 - 10 * scale)
      resolve(g, m, true, b.hp, '', 0, b.defense)
      assert.equal(g.command.casualties, 4 * scale)
      assert.equal(g.hull, b.hp)
    }
})
test('the defense deck can be cleared through play, times out, and records injuries', () => {
  const g = newGame()
  appoint(g, 3)
  const t = defendVanguard(false, g.roster)
  postMedics(g, t)
  assert.deepEqual(
    t.units.map((u) => u.hp),
    [11, 9, 10, 7, 7, 7],
  )
  assert.equal(new Set([...t.cover, ...t.units.map((u) => u.pos)]).size, t.cover.length + t.units.length)
  while (!result(t)) {
    for (const [i, u] of t.units.slice(0, 3).entries()) {
      if (!u.hp) continue
      t.selected = i
      for (let n = 0; n < 2 && !result(t); n++) {
        const target = living(t, true).find((e) => chance(t, u, e))
        if (target) act(t, 'shoot', t.units.indexOf(target), () => 0)
      }
    }
    endTurn(t, () => 0.99)
  }
  assert.equal(result(t), 'won')
  const loss = defendVanguard(false, g.roster)
  for (let i = 0; i < 4; i++) endTurn(loss, () => 0.99)
  assert.equal(result(loss), 'lost')
  assert.equal(living(loss, false).length, 3)
  loss.units[0].hp = 0
  settleSquad(g, loss, false)
  assert.ok(!ready(g))
})
test('raider patrols and liberations launch pods, ordinary missions remain uninterrupted', () => {
  const g = newGame()
  assert.ok(hasBoarders(patrol(g)))
  assert.ok(!hasBoarders(missions[0]))
  assert.ok(!hasBoarders(dispatch(g, 2)!))
  advance(g, 3)
  assert.ok(hasBoarders(dispatch(g, 2)!))
})
test('v6 migration preserves the fleet, story and live frontier and invalid command states fail import', () => {
  const g = newGame()
  jump(g, 4)
  commission(g, 'machine', 0.6)
  const { command, ...prior } = g
  assert.deepEqual(decodeCheckpoint(JSON.stringify({ ...prior, version: 6 })), g)
  appoint(g, 3)
  fit(g, 1, 2)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  for (const patch of [
    { crew: 121 },
    { morale: -1 },
    { heads: [-1, 1, -1, -1, -1] },
    { service: [-1] },
    { fitted: [1, 0, 0] },
    { owned: [[0], [0, 0], [0]] },
    { casualties: 0.5 },
  ]) {
    assert.equal(decodeCheckpoint(JSON.stringify({ ...g, command: { ...command, ...patch } })), undefined)
  }
})
