import test from 'node:test'
import assert from 'node:assert/strict'
import { heightAt } from '../src/battlefield.ts'
import { newGame } from '../src/campaign.ts'
import { parseOptions, bindings } from '../src/preferences.ts'
import { endTurn, result, strike } from '../src/tactics.ts'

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

test('settings saved before the squad hotkeys keep their own keys', () => {
  const { grenade, break: cut, suppress, melee, guard, ...old } = { ...bindings, fleet: 'KeyG' }
  const keys = parseOptions(JSON.stringify({ keys: old })).keys
  assert.equal(keys.fleet, 'KeyG')
  assert.equal(new Set(Object.values(keys)).size, Object.keys(bindings).length)
  assert.equal(keys.guard, 'KeyR')
})

