import test from 'node:test'
import assert from 'node:assert/strict'
import { spare } from '../src/tasks.ts'
import { expired, result } from '../src/tactics.ts'
import { fight, land, newTale, signOn } from '../src/tale.ts'
import { harmOf, bridgeTick } from '../src/watch.ts'
import { guns } from '../src/foes.ts'

const at = (mode: 'Captain' | 'Coyote', mission: number) => {
  const g = newTale(3, mode)
  Object.assign(g.tale!, { mission, choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared' })
  signOn(g)
  return g
}
test('once the drummer’s on their knees the clock stops', () => {
  const t = land(at('Coyote', 9), 'tale-hall'), drummer = t.units.find((u) => u.leader)!
  assert.ok(t.limit > 0)
  spare(t, drummer)
  assert.ok(t.limit > 0, 'not before')
  drummer.hp = 1
  spare(t, drummer)
  assert.ok(drummer.yielded && t.limit === 0)
  t.round = 20
  assert.ok(!expired(t) && !result(t))
})
test('on Coyote the early ship fights leave a green crew a bit longer', () => {
  const wait = (mode: 'Captain' | 'Coyote', mission: number, id: string) => {
    const b = fight(at(mode, mission), id), w = b.watchPlan!
    Object.assign(w, { remaining: 0.1, target: 1, blocked: true, signal: 0, contact: b.index })
    Object.assign(b, { deploying: false, paused: false })
    bridgeTick(b, 0.2)
    return w.remaining
  }
  assert.equal(wait('Coyote', 4, 'tale-blockade'), 13)
  assert.equal(wait('Coyote', 7, 'tale-siege'), 10)
  assert.equal(wait('Captain', 4, 'tale-blockade'), 14)
  assert.deepEqual([4, 7].map((mission) => harmOf({ mode: 'Coyote', mission })), [6, 7])
  const hull = (mode: 'Captain' | 'Coyote', mission: number, id: string) => fight(at(mode, mission), id).enemies[0].max
  assert.equal(hull('Coyote', 4, 'tale-blockade'), hull('Captain', 4, 'tale-blockade'))
  assert.ok(hull('Coyote', 7, 'tale-siege') > hull('Captain', 7, 'tale-siege'))
})
test('the page before a fight says what a special attack really costs', () => {
  const text = (mission: number, id: string) => guns(fight(at('Coyote', mission), id), 0).map((x) => x.does).join(' ')
  assert.notEqual(text(4, 'tale-blockade').match(/\d+/g), null)
  assert.match(text(7, 'tale-siege'), /35/)
})
