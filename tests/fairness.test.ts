import test from 'node:test'
import assert from 'node:assert/strict'
import { spare } from '../src/tasks.ts'
import { act, expired, living, result } from '../src/tactics.ts'
import { dangers } from '../src/outline.ts'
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

test('the caretaker moves into another guard when you break the one it’s in, and the plan says how often', () => {
  const hosts = (['Story', 'Captain', 'Coyote'] as const).map((mode) => {
    const g = newTale(3, mode)
    Object.assign(g.tale!, { mission: 12, choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared' })
    signOn(g)
    return land(g, 'tale-heart')
  })
  assert.deepEqual(hosts.map((t) => t.hosts), [0, 1, 2])
  assert.ok(!dangers(hosts[0]).some((s) => s.includes('moves to another')) && dangers(hosts[2]).some((s) => s.includes('twice')))
  const t = hosts[2], seen = new Set<number>()
  for (let left = 2; left >= 0; left--) {
    const it = t.units.find((u) => u.leader)!, me = t.units[0]
    assert.equal(t.units.filter((u) => u.leader).length, 1)
    assert.ok(it.name === 'The caretaker' && !seen.has(t.units.indexOf(it)))
    seen.add(t.units.indexOf(it))
    assert.equal(result(t), '')
    // Right beside it, with one to go, and nobody near enough to be cut.
    it.hp = 1
    for (const e of living(t, true)) if (e !== it) e.pos = t.units.indexOf(e) * 2
    it.pos = 150
    me.pos = it.pos + 1
    me.ap = 2
    me.hp = me.max
    t.walls = []
    t.selected = 0
    act(t, 'shoot', t.units.indexOf(it), () => 0)
    assert.equal(it.hp, 0)
    assert.equal(t.hosts, Math.max(0, left - 1))
  }
  assert.equal(result(t), 'won')
})
test('in the last room more of them get up at once on Coyote', () => {
  const rise = (['Captain', 'Coyote'] as const).map((mode) => land(at(mode, 12), 'tale-stand'))
  assert.deepEqual(rise.map((t) => t.rise), [3, 5])
  assert.ok(dangers(rise[1]).some((s) => s.includes('five at a time')))
})
