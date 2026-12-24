import test from 'node:test'
import assert from 'node:assert/strict'
import { engage } from '../src/battle.ts'
import { newGame } from '../src/campaign.ts'
import { missions, reload } from './fixtures.ts'

test('losing a job wears them down for next time', () => {
  const g = newGame()
  const m = missions[0]
  const fresh = engage(g, m).enemies[0].hp
  g.losses[m.id] = 3
  assert.ok(engage(g, m).enemies[0].hp < fresh * 0.8)
  assert.equal(reload(g)!.losses[m.id], 3)
})
test('an officer promoted under the old rules keeps the stripe', () => {
  const g = newGame()
  g.command.heads[0] = 0
  g.command.service[0] = 8
  g.command.rank[0] = 2
  assert.equal(reload(g)!.command.rank[0], 2)
})
