import assert from 'node:assert/strict'
import test from 'node:test'
import { engage, step } from '../src/battle.ts'
import { newGame } from '../src/campaign.ts'
import { distance, expand } from '../src/tactics.ts'
import { mission, storyDeck } from './fixtures.ts'

test('late crews stop keeping time with their heavy salvos', () => {
  const gaps = (id: string) => {
    const b = engage(newGame(), mission(id))
    let seed = 5
    const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    b.enemies.length = 1
    b.allies = []
    b.paused = false
    b.power = [0, 0, 0]
    const at: number[] = []
    let shots = 0, last = 0
    for (let i = 0; i < 4000; i++) {
      b.hp = 100
      const e = b.enemies[0], due = e.big
      if (!due && e.volleys !== last) shots++
      last = e.volleys
      step(b, 0.05, roll)
      b.paused = false
      if (due && !e.big) at.push(shots)
    }
    return new Set(at.slice(1).map((n, i) => n - at[i]))
  }
  assert.deepEqual(gaps('echo'), new Set([2]))
  assert.deepEqual(gaps('dawn'), new Set([1, 2]))
})

test('a rescue sends its last team in between the casualty and the airlock', () => {
  const t = storyDeck('witness', false, newGame().roster)
  expand(t, 'wreck')
  const late = t.units.filter((u) => u.inbound)
  assert.ok(late.some((u) => distance(u.pos, t.exit, t.field) < distance(t.objective, t.exit, t.field)))
})

