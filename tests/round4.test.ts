import assert from 'node:assert/strict'
import test from 'node:test'
import { engage, step } from '../src/battle.ts'
import { missions, newGame } from '../src/campaign.ts'
import { endow, fundPrice, limit } from '../src/conduct.ts'
import { rebuild } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { decide, epilogue, lastThings, lastWords, options, watch } from '../src/story.ts'
import { distance, expand, storyDeck } from '../src/tactics.ts'

const mission = (id: string) => missions.find((m) => m.id === id)!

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

test('the ending plays every line of the epilogue, and a volunteer is really gone', () => {
  const g = newGame()
  g.completed = missions.map((m) => m.id)
  g.ending = 'x'
  g.alliance = 1
  g.conduct.mercy = 12
  g.conduct.trust = [3, 0, 0, 0, 0, 0]
  assert.ok(decide(g, 'volunteer'))
  assert.equal(g.roster.members[0].returns, g.day + watch)
  const beats = lastWords(g)
  assert.ok(beats.length > 3)
  for (const beat of beats) assert.ok(epilogue(g).replace(/\s+/g, ' ').includes(beat), beat)
  // A captain who did everything still gets an ending, not an inventory.
  g.conduct.deeds = { echo: 'pull', rescue: 'home', relay: 'carry', line: 'shield', gate: 'flowers', voices: 'listen', heir: 'spare', toll: 'sign', bounty: 'dead', ledger: 'names', ninth: 'tell', muster: 'everyone', auction: 'refund', comptroller: 'chair' }
  assert.ok(lastWords(g).length <= beats.length + lastThings)
  assert.ok(lastWords(g).some((b) => b.includes('sixty-one boats')))
})

test('Tolliver can only be left the gate if you put him in the chair', () => {
  const g = newGame()
  g.completed = missions.map((m) => m.id)
  g.ending = 'x'
  g.alliance = 1
  g.conduct.deeds.comptroller = 'court'
  assert.ok(!options(g).some(([id]) => id === 'tolliver'))
  g.conduct.deeds.comptroller = 'chair'
  assert.ok(decide(g, 'tolliver'))
  assert.match(epilogue(g), /form for it/)
})

test('a rescue sends its last team in between the casualty and the airlock', () => {
  const t = storyDeck('witness', false, newGame().roster)
  expand(t, 'wreck')
  const late = t.units.filter((u) => u.inbound)
  assert.ok(late.some((u) => distance(u.pos, t.exit, t.field) < distance(t.objective, t.exit, t.field)))
})

test('late money buys back health and some respect, never the last step of trust', () => {
  const g = newGame()
  g.credits = 10000
  g.roster.members[0].scars = 2
  rebuild(g, 0)
  assert.equal(g.roster.members[0].scars, 1)
  assert.ok(g.roster.members[0].returns > g.day)
  g.conduct.trust = [limit, limit - 1, 0, -limit, 1, 0]
  for (let i = 0; i < 5; i++) endow(g)
  assert.deepEqual(g.conduct.trust, [limit, limit - 1, limit - 1, 0, limit - 1, limit - 1])
  assert.equal(g.credits, 10000 - 900 - 800 - 1600 - 3200)
  assert.equal(fundPrice(g.conduct), 0)
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  g.credits = 10
  rebuild(g, 0)
  assert.equal(g.roster.members[0].scars, 1)
})
