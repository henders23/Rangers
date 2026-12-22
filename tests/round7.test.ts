import test from 'node:test'
import assert from 'node:assert/strict'
import { engage, step, turnShip } from '../src/battle.ts'
import { heightAt } from '../src/battlefield.ts'
import { missions, newGame, refitCost, tiers, upgrade } from '../src/campaign.ts'
import { decide, options } from '../src/story.ts'
import { callers, friends } from '../src/conduct.ts'
import { parseOptions, bindings } from '../src/preferences.ts'
import { daySeed, endTurn, expand, result, storyDeck, storySite, strike } from '../src/tactics.ts'

const mission = (id: string) => missions.find((m) => m.id === id)!

test('the bodyguard waits upstairs until a Ranger climbs', () => {
  const g = newGame()
  g.roster.members[3].hired = true
  const t = strike(g, 'ninth')
  t.limit = 0
  t.units.forEach((u) => { if (!u.hostile) u.hp = u.max = 500 })
  const guard = t.units.find((u) => u.leader)!
  for (let i = 0; i < 6 && !result(t); i++) {
    endTurn(t, () => 0.5)
    assert.ok(heightAt(t.field, guard.pos) > 0.9 && guard.pos % 16 >= 12, 'round ' + t.round)
  }
})

test('belt armour stops ordinary volleys and not heavy ones', () => {
  const lost = (broadside: boolean, volleys: number) => {
    const g = newGame(), b = engage(g, mission('echo'))
    if (broadside) turnShip(b)
    b.paused = b.warn = b.lesson = false
    b.power = [0, 0, 0]
    b.shield = 0
    Object.assign(b.enemies[0], { volleys, next: volleys === 2 ? 2 : 9, timer: 0.01 })
    const before = b.hp
    step(b, 0.05, () => 0.99)
    return before - b.hp
  }
  assert.ok(lost(true, 0) < lost(false, 0))
  assert.equal(lost(true, 2), lost(false, 2))
})

test('the last refit is only for sale once you are somebody', () => {
  const g = newGame()
  g.credits = 9000
  g.frontier.stock[0] = 3
  g.level.guns = 2
  assert.equal(tiers(g), 2)
  upgrade(g, 'guns')
  assert.equal(g.level.guns, 2)
  g.completed.push('vault')
  const cost = refitCost(g, 'guns')
  upgrade(g, 'guns')
  assert.equal(g.level.guns, 3)
  assert.equal(g.credits, 9000 - cost)
})

test('the new story decks each have a floor plan of their own', () => {
  const plans = ['relay', 'ledger', 'errand', 'heir', 'witness', 'voices'].map((id) => {
    const t = storyDeck(id, false, newGame().roster)
    t.landSeed = daySeed(id, 4) & ~1
    expand(t, storySite(id, 0))
    return [...t.walls].sort((a, b) => a - b).join()
  })
  assert.equal(new Set(plans).size, plans.length)
})

test('whoever answers the call turns up under their own name', () => {
  const g = newGame()
  assert.deepEqual(callers(g), [])
  g.conduct.deeds = { echo: 'pull', auction: 'refund', rescue: 'home' }
  assert.equal(callers(g).length, friends(g).length)
  assert.equal(callers(g)[0].ship, 'Lot Nine')
})

test('settings saved before the squad hotkeys keep their own keys', () => {
  const { grenade, break: cut, suppress, melee, guard, ...old } = { ...bindings, fleet: 'KeyG' }
  const keys = parseOptions(JSON.stringify({ keys: old })).keys
  assert.equal(keys.fleet, 'KeyG')
  assert.equal(new Set(Object.values(keys)).size, Object.keys(bindings).length)
  assert.equal(keys.guard, 'KeyR')
})

test('only a captain on the retainer can renew it, and the old job comes with it', () => {
  const g = newGame()
  g.completed = missions.filter((m) => m.story < 13).map((m) => m.id)
  g.ending = 'x'
  g.alliance = 1
  g.conduct.deeds.tender = 'wire'
  assert.ok(!options(g).some(([id]) => id === 'renew'))
  g.conduct.deeds.tender = 'retain'
  const before = g.credits
  assert.ok(decide(g, 'renew'))
  assert.equal(g.credits, before + 2400)
  g.completed.push('muster', 'signal', 'dawn')
  assert.ok(options(g).some(([id]) => id === 'shift'))
})
