import test from 'node:test'
import assert from 'node:assert/strict'
import { parseOptions, bindings } from '../src/preferences.ts'

test('settings saved before the squad hotkeys keep their own keys', () => {
  const { grenade, break: cut, suppress, melee, guard, ...old } = { ...bindings, fleet: 'KeyG' }
  const keys = parseOptions(JSON.stringify({ keys: old })).keys
  assert.equal(keys.fleet, 'KeyG')
  assert.equal(new Set(Object.values(keys)).size, Object.keys(bindings).length)
  assert.equal(keys.guard, 'KeyR')
})

