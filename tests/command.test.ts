import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { postMedics } from '../src/command.ts'
import { dodge, engage, hullLeft, repel, step, embark } from '../src/battle.ts'
import { fight } from './captain.ts'
import { defendVanguard, endTurn, act, result, living, chance } from '../src/tactics.ts'
import { settleSquad, ready } from '../src/roster.ts'
import { appoint, commission, fire, fit, mission, missions, reload } from './fixtures.ts'

test('loadout changes battery timings, torpedo payloads and room repairs', () => {
  const g = newGame()
  fit(g, 0, 1)
  fit(g, 1, 2)
  fit(g, 2, 1)
  const b = engage(g, missions[0])
  assert.deepEqual([b.weapons[0].damage, b.ammo, b.kit.torpedo], [1, 2, 5])
  b.paused = false
  b.cooldown = 0
  const hull = b.enemies[0].hp
  fire(b)
  assert.equal(hull - b.enemies[0].hp, 5)
  assert.equal(b.cooldown, b.kit.reload)
  assert.equal(b.kit.repairs, 1.5)
  fit(g, 0, 2)
  fit(g, 1, 1)
  appoint(g, 5)
  const heavy = engage(g, missions[0])
  assert.equal(heavy.weapons[0].damage, 4)
  assert.equal(heavy.ammo, 5)
  assert.equal(heavy.kit.torpedo, 3)
  assert.ok(heavy.weapons[0].time > b.weapons[0].time)
  assert.equal(b.weapons[0].damage, 1)
})
test('science and weapons bonuses affect live combat and do not stack across changes of command', () => {
  const g = newGame()
  appoint(g, 4)
  appoint(g, 6)
  const b = engage(g, missions[1])
  assert.deepEqual(b.enemies.map((e) => e.cap - e.shield), [1, 1])
  assert.ok(b.speed > 1)
  appoint(g, 7)
  const scan = engage(g, missions[0])
  assert.equal(scan.enemies[0].shield, scan.enemies[0].cap)
  const plain = dodge(engage(newGame(), missions[0]))
  assert.ok(dodge(scan) > plain)
  scan.power[2] = 0
  assert.equal(dodge(scan), 0, 'nobody dodges with the engines off')
})
test('boarders freeze the ship fight until the hangar’s settled', () => {
  const g = newGame(),
    m = mission('watch-1-0')
  commission(g, 'alien')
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
  assert.equal(b.hp, b.full)
  assert.ok(!b.deployed && b.paused)
  b.paused = false
  assert.equal(fight(b), 'won')
  assert.equal(b.intrusion, 'clear')
  assert.equal(b.defense, 'repelled')
})
test('sealing and sabotage apply damage once and blast shutters halve it', () => {
  for (const shutters of [true, false])
    for (const defense of ['sealed', 'overrun'] as const) {
      const g = newGame(),
        m = mission('watch-1-0')
      if (shutters) fit(g, 2, 2)
      const b = engage(g, m)
      b.paused = false
      step(b, 5)
      if (defense === 'overrun') repel(b, 'deploy')
      repel(b, defense)
      repel(b, defense)
      const scale = (shutters ? 0.5 : 1) * (defense === 'sealed' ? 1 : 2)
      assert.equal(hullLeft(b), 100 - 10 * scale)
    }
})
test('the defense deck can be cleared through play, times out, and records injuries', () => {
  const g = newGame()
  g.roster.slots = [0, 1, 2]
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
