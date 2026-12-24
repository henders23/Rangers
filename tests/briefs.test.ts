import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { briefs, picturesOf, ringing, takeCall } from '../src/briefs.ts'
import { chapters } from '../src/missions.ts'
import { newTale, unread, validTale } from '../src/tale.ts'
import { mission } from './fixtures.ts'

test('every mission starts with somebody asking for something, in a line', () => {
  assert.deepEqual(Object.keys(briefs), Object.keys(chapters))
  for (const b of Object.values(briefs)) {
    for (const name of picturesOf(b)) assert.ok(existsSync(new URL(`../public/comic/${name}.webp`, import.meta.url)), name)
    assert.ok(b.asks.length <= 80, b.asks)
    assert.ok(!b.hail !== !b.back && (b.hail ?? b.back)!.length <= 48, 'Brack says one thing')
    assert.ok(b.asks.toLowerCase().includes(b.where.toLowerCase()), 'nobody says where: ' + b.asks)
    assert.ok(b.job.length <= 32 && b.pays.length <= 16, b.job)
  }
})

test('the call comes once a mission, before anything else', () => {
  const g = newTale(), t = g.tale!
  assert.ok(ringing(t))
  takeCall(t)
  assert.ok(!ringing(t) && validTale(t))
  Object.assign(t, { mission: 4, step: 'table' })
  assert.ok(ringing(t) && unread(t))
  takeCall(t)
  assert.ok(!ringing(t) && unread(t))
  assert.equal(t.heard.length, 2)
  t.step = 'offer'
  assert.ok(!ringing(t))
})
