import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame, resolve, available, prizeBonus } from '../src/campaign.ts'
import { engage, turnShip, step, fire, canBoard, embark, disembark, outcome, focus, evade, locking } from '../src/battle.ts'
import { assign, engineering, maintain, strike } from '../src/engineering.ts'
import { boardShip, canSecure, result, act, moves, distance } from '../src/tactics.ts'
const mission = (id: string) => missions.find((x) => x.id === id)!
const prize = mission('prize')
const hit = () => 1

test('Warden: piercing salvo, auto-disable, frozen fleet, capture and one-time payout', () => {
  const g = newGame()
  const b = engage(g, prize)
  assert.ok(!embark(b))
  b.paused = false
  fire(b)
  step(b, 60, hit)
  assert.ok(canBoard(b))
  assert.equal(b.hp, 94)
  assert.equal(b.deck.damage[3].kind, 'Breach')
  assert.ok(b.paused)
  assert.equal(b.enemies[0].generator, 0)
  assert.ok(embark(b))
  assert.ok(!embark(b))
  const before = structuredClone(b)
  step(b, 100, hit)
  fire(b)
  assert.deepEqual(b, before)
  disembark(b, true)
  assert.equal(outcome(b), 'won')
  resolve(g, prize, true, b.hp, b.captured)
  resolve(g, prize, true, b.hp, b.captured)
  assert.equal(g.credits, 1200 + prize.reward + prizeBonus)
  assert.equal(g.day, 2)
  assert.equal(g.hull, 94)
  assert.ok(g.log.some((l) => l.includes('Warden captured')))
})
test('a destroyed prize earns nothing and stays available', () => {
  const g = newGame()
  resolve(g, prize, true, 44)
  assert.ok(available(g).includes(prize))
  assert.equal(g.credits, 1200)
})
test('manually disabling guns with a torpedo opens a window only after shields drop', () => {
  const b = engage(newGame(), mission('echo'))
  b.paused = false
  b.system = 1
  fire(b)
  assert.ok(!canBoard(b))
  step(b, 20, hit)
  assert.equal(b.enemies[0].generator, 16)
  assert.ok(canBoard(b))
  assert.ok(embark(b))
  disembark(b, false)
  assert.equal(b.captured, '')
  assert.ok(!canBoard(b))
  b.paused = false
  step(b, 40, hit)
  assert.equal(outcome(b), 'won')
})
test('a boarding party can take only one target in a fleet engagement', () => {
  const b = engage(newGame(), mission('line'))
  b.disable = true
  b.paused = false
  step(b, 60, hit)
  assert.ok(embark(b))
  focus(b, 1)
  assert.equal(b.index, 0)
  const prior = structuredClone(b)
  disembark(b, true)
  assert.ok(b.enemies[0].captured)
  assert.equal(b.index, 1)
  assert.deepEqual(b.allies, prior.allies)
  assert.equal(b.enemies[1].timer, prior.enemies[1].timer)
  assert.equal(outcome(b), '')
  assert.ok(b.paused)
  b.enemies[1].shield = b.enemies[1].gun = 0
  assert.ok(!embark(b))
})
test('team swaps, unattended fire, interrupted repairs and restored systems', () => {
  const deck = engineering()
  strike(deck)
  strike(deck)
  assert.equal(maintain(deck, 1), 1)
  assert.equal(deck.damage[3].remaining, 6)
  assign(deck, 0, 1)
  assert.deepEqual(deck.teams, [1, 0])
  assign(deck, 1, 3)
  assert.equal(maintain(deck, 6), 6)
  assert.equal(deck.damage[3].kind, '')
  assert.equal(deck.damage[0].remaining, 3)
  assign(deck, 0, 0)
  assert.equal(maintain(deck, 3), 3)
  assert.equal(deck.damage[0].kind, '')
  const b = engage(newGame(), prize)
  assign(b.deck, 1, 3)
  b.paused = false
  step(b, 9.5, hit)
  assert.equal(b.deck.damage[3].kind, '')
})
test('every entry point is open and connected to the bridge, reactor damage weakens defenders', () => {
  for (const ship of ['machine', 'raider', 'alien'] as const)
    for (const breach of [false, true]) {
      const t = boardShip(ship, false, breach, false)
      assert.equal(t.units[3].hp, 6)
      assert.equal(boardShip(ship, false, breach, true).units[3].hp, 8)
      assert.equal(
        new Set([...t.cover, ...t.units.map((u) => u.pos), t.objective]).size,
        t.cover.length + t.units.length + 1,
      )
      assert.ok(!canSecure(t))
      act(t, 'secure')
      assert.equal(t.units[0].ap, 2)
      const u = t.units[0]
      const reached = new Set([u.pos])
      for (const p of reached) {
        u.pos = p
        moves(t, u).forEach((next) => reached.add(next))
      }
      assert.ok(reached.has(t.objective))
      u.pos = [...reached].find((p) => distance(p, t.objective) === 1)!
      assert.ok(canSecure(t))
      act(t, 'secure')
      assert.equal(u.ap, 1)
      assert.equal(result(t), 'won')
    }
})
test('eliminating defenders alone does not capture the bridge', () => {
  const t = boardShip('machine', false, true, false)
  t.units.slice(3).forEach((u) => (u.hp = 0))
  assert.equal(result(t), '')
  t.units.forEach((u) => (u.hp = 0))
  assert.equal(result(t), 'lost')
})

test('compartment damage reduces charging, suppresses evasion and burns hull until repaired', () => {
  const b = engage(newGame(), mission('echo'))
  // Keep crews in the deflectors and hangar. Both fires are unattended.
  assign(b.deck, 0, 3)
  for (let n = 0; n < 4; n++) strike(b.deck)
  b.shield = 20
  b.paused = false
  step(b, 1.1, () => 0)
  assert.equal(b.hp, 98)
  assert.equal(b.shield, 20)
  assert.ok(Math.abs(b.charge - 0.275) < 0.001)
  step(b, 2, () => 0)
  assert.equal(b.shield, 7, 'engine fire stops an otherwise certain dodge')
  step(b, 3, () => 0)
  assert.equal(b.deck.damage[1].kind, '')
  assert.ok(b.shield > 7)
})

test('a returning captain can play the capture contract without resetting any story progress', () => {
  const g = newGame()
  g.completed = ['echo', 'line', 'relay', 'rescue', 'gate']
  g.ending = 'The convoy is home. All fleets share the gate.'
  assert.deepEqual(
    available(g).map((m) => m.id),
    ['prize', 'voices'],
  )
  resolve(g, prize, true, 90, 'Warden')
  assert.equal(g.ending, 'The convoy is home. All fleets share the gate.')
  assert.deepEqual(
    available(g).map((m) => m.id),
    ['voices'],
  )
})

test('broadside arc adds battery damage, loses evasion, locks tubes and requires working engines to turn', () => {
  const b = engage(newGame(), mission('echo'))
  b.charge = 0.8
  turnShip(b)
  assert.equal(b.charge, 0)
  b.paused = false
  fire(b)
  assert.equal(b.ammo, 3)
  step(b, 3.1, () => 0)
  assert.equal(b.shield, 27)
  assert.equal(b.enemies[0].shield, 11) // 24 minus 15 damage, plus two shield ticks
  turnShip(b)
  fire(b)
  assert.equal(b.ammo, 2)
  strike(b.deck)
  strike(b.deck)
  strike(b.deck)
  strike(b.deck)
  turnShip(b)
  assert.ok(!b.broadside)
})

test('every third volley is heavy, announces itself, and an evasive burn dodges it', () => {
  const run = (dodge: boolean) => {
    const b = engage(newGame(), mission('echo'))
    b.power = [0, 0, 0]
    b.paused = false
    b.shield = b.cap = 200
    b.allies = []
    while (locking(b) < 0) step(b, 0.05, () => 1)
    const before = b.shield
    if (dodge) evade(b)
    step(b, 1.75, () => 1)
    return before - b.shield
  }
  assert.equal(run(false), 13 * 2)
  assert.equal(run(true), 0)
})
test('thrusters need time to recharge and cost the battery lock', () => {
  const b = engage(newGame(), mission('echo'))
  evade(b)
  assert.equal(b.burn, 0, 'nothing happens while paused')
  b.paused = false
  b.charge = 0.7
  evade(b)
  assert.equal(b.charge, 0)
  step(b, 2, () => 1)
  evade(b)
  assert.equal(b.burn, 0)
})
test('a silenced battery comes back sooner and tougher each time unless the captain finishes the job', () => {
  const b = engage(newGame(), mission('echo'))
  b.paused = false
  b.power = [0, 0, 0]
  b.allies = []
  const e = b.enemies[0]
  const silence = () => {
    e.shield = 0
    e.gun = 1
    e.hp = e.max
    b.hp = 100
    b.system = 1
    b.ammo = 1
    b.cooldown = 0
    fire(b)
    b.paused = false
    b.offered = true
    assert.equal(e.gun, 0)
    return e.rearm
  }
  const first = silence()
  step(b, first - 0.5, () => 0)
  assert.equal(e.gun, 0)
  step(b, 0.7, () => 0)
  const patched = e.gun
  assert.ok(patched > 0 && patched < 20)
  assert.equal(e.volleys, 2, 'the next one is heavy')
  assert.ok(silence() < first)
  step(b, first, () => 0)
  assert.ok(e.gun > patched)
})
