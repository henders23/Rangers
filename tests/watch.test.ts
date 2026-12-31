import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fight, newTale, land, comeHome, party, decide, sail } from '../src/tale.ts'
import { begin } from '../src/wing.ts'
import { step } from '../src/battle.ts'
import { act, living, factors } from '../src/tactics.ts'
import { captain, intercept, armoured, bridgeTick, ink, validManifest } from '../src/watch.ts'
import { fieldOrders } from '../src/fieldOrders.ts'
import { decodeCheckpoint } from '../src/save.ts'
const ship = (mode: 'Story' | 'Captain' = 'Captain') => newTale(32, mode)
const reload = (g: ReturnType<typeof ship>) => decodeCheckpoint(JSON.stringify(g))
test('new campaign and older saves decode, bogus equipment fails closed', () => {
  const g = ship()
  assert.deepEqual(reload(g)?.tale?.watch, g.tale!.watch)
  g.tale!.watch!.seed = -1
  assert.equal(reload(g), undefined)
  delete g.tale!.watch
  assert.ok(reload(g))
})
test('orders respect pause, armour clears, and an intercepted salvo cannot damage twice', () => {
  const g = ship(),
    b = fight(g, 'tale-ambush'),
    w = b.watchPlan!
  begin(b)
  captain(b, 'switch')
  assert.equal(b.paused, false)
  b.paused = true
  step(b, 10)
  assert.equal(b.elapsed, 0)
  w.heat[0] = 5
  assert.ok(armoured(w, 0))
  w.remaining = 5
  w.contact = b.index
  bridgeTick(b, 0.1)
  assert.ok(!armoured(w, 0))
  const h = b.hp
  assert.ok(intercept(b, w.target, b.index))
  intercept(b, w.target, b.index)
  assert.equal(w.saves, 1)
  bridgeTick(b, 5)
  assert.equal(b.hp, h)
  captain(b, 'boost')
  captain(b, 'boost')
  assert.equal(w.charges, 1)
  captain(b, 'veil')
  captain(b, 'patch')
  assert.equal(w.charges, 0)
})
test('firing support draws on the hull only once a round', () => {
  const g = ship()
  const t = land(g, 'tale-stand')
  const enemy = living(t, true).find((u) => !u.inbound)!
  t.field!.sight.add(enemy.pos)
  assert.ok(fieldOrders(t).includes('salvo'))
  act(t, 'salvo')
  act(t, 'salvo')
  assert.equal(t.detail!.spent, 1)
  const h = g.hull
  comeHome(g, 'tale-stand', true, { tactical: t })
  assert.equal(g.hull, h - 5)
})

