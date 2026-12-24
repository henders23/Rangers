import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { engage } from '../src/battle.ts'
import { newGame } from '../src/campaign.ts'
import { systems } from '../src/duel/combat.ts'
import { isLook, picturePath, pictures } from '../src/duel/pictures.ts'
import { missions } from './fixtures.ts'

test('every drawn ship has its picture and somewhere to aim at each system', () => {
  for (const [id, p] of Object.entries(pictures)) {
    assert.ok(isLook(id))
    assert.ok(existsSync('public' + picturePath(id)), id)
    for (const k of systems) assert.ok(p.at[k].every((n) => n > 0 && n < 100), id + ' ' + k)
  }
  assert.equal(readdirSync('public/ships/art').length, Object.keys(pictures).length)
  assert.ok(!isLook('alien') && !isLook('toString') && !isLook(null))
})

test('a drawn ship changes her name and picture, and nothing about the fight', () => {
  const g = newGame()
  const m = { ...missions[0], enemies: ['raider', 'machine'] as const }
  const before = engage(g, { ...m, enemies: [...m.enemies] })
  const after = engage(g, { ...m, enemies: [...m.enemies], looks: ['krell-ironclad'] })
  assert.equal(after.enemies[0].look, 'krell-ironclad')
  assert.equal(after.enemies[0].name, 'Ironclad')
  assert.deepEqual(after.enemies[1], before.enemies[1])
  const { look, ...rest } = after.enemies[0]
  assert.deepEqual({ ...rest, name: before.enemies[0].name }, before.enemies[0])
})
