import { existsSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { newTale, comeHome, decide, fight, land } from '../src/tale.ts'
import { act, endTurn, furnace, promiseOrders } from '../src/tactics.ts'
import { offWatch, commitPromise } from '../src/offwatch.ts'
import { fieldOrders, shipbook } from '../src/shipbook.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { view } from './look.ts'

test('a dressing earns a conversation, even on a pre-promises save', () => {
  const g = newTale(278, 'Captain'),
    t = g.tale!,
    m = t.watch!
  delete m.promises
  t.plan = 'plain'
  comeHome(g, 'tale-ambush', true, { battle: fight(g, 'tale-ambush') })
  const tactical = land(g, 'tale-hull')
  const [a, b] = tactical.units
  b.pos = a.pos + fieldWidth
  b.hp -= 4
  act(tactical, 'heal')
  assert.deepEqual(tactical.detail!.helped, ['0:1'])
  comeHome(g, 'tale-hull', true, { tactical })
  decide(g, 'sold')
  delete t.news
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  m.prisoner = 1
  assert.equal(offWatch(g), undefined)
  m.prisoner = -1
  assert.equal(offWatch(g)?.key, '0:1')
  assert.equal(commitPromise(g, 1, 'pass'), false)
  assert.ok(commitPromise(g, 0, 'pass'))
  assert.equal(commitPromise(g, 0, 'lift'), false)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g))?.tale?.watch?.promises, { '0:1': 'pass' })
  m.promises = { '0:3': 'lift' }
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
})

function team() {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!.watch!, { bonds: ['0:1', '0:3'], promises: { '0:1': 'pass', '0:3': 'lift' } })
  const t = land(g, 'tale-hull')
  const [a, b, c] = t.units
  b.pos = a.pos + fieldWidth
  c.pos = a.pos + 2 * fieldWidth
  return { t, a, b, c }
}
test('select a second pairing and reopen a spent partner’s turn only once', () => {
  const { t, a, b, c } = team()
  assert.match(fieldOrders(t), /pair:2/)
  assert.match(fieldOrders(t), /pair:4/)
  act(t, 'pair', 4)
  assert.deepEqual(t.detail!.used, ['0:3'])
  assert.ok(a.guard && c.guard && !b.guard)
  b.ap = 0
  const before = a.ap
  act(t, 'promise', 1)
  assert.equal(b.ap, 2)
  assert.equal(a.ap, before - 1)
  c.hp = 0
  assert.deepEqual(promiseOrders(t), [])
})
test('lift needs an empty square and a dressing, and leaves the partner braced', () => {
  const { t, a, b, c } = team()
  c.hp = 0
  b.pos = c.pos
  act(t, 'promise', 3)
  assert.equal(c.hp, 0)
  b.pos = a.pos + fieldWidth
  t.meds = 0
  act(t, 'promise', 3)
  assert.equal(c.hp, 0)
  t.meds = 1
  act(t, 'promise', 3)
  assert.deepEqual([c.hp, c.guard, c.ap, t.meds, a.ap], [3, true, 0, 0, 1])
})
test('the furnace skips one bank, burns exposed units and cover, and respects brace', () => {
  const t = land(newTale(1, 'Captain'), 'tale-forge')
  assert.equal(furnace(t)?.bank, 'Centre')
  const next = furnace(t, 1)!
  act(t, 'deck')
  act(t, 'deck')
  assert.equal(t.units[0].ap, 1)
  assert.deepEqual(furnace(t)?.hot, next.hot)
  const [a, b] = t.units
  const free = [...next.hot].filter((p) => !t.cover.includes(p) && !t.units.some((u) => u.pos === p))
  a.pos = free[0]
  b.pos = free[1]
  b.guard = true
  for (const v of t.units.filter((v) => v.hostile)) v.suppressed = true
  const [ha, hb] = [a.hp, b.hp]
  const cover = t.cover.find((p) => next.hot.has(p))!
  endTurn(t, () => 0.99)
  assert.deepEqual([a.hp, b.hp], [ha - 2, hb])
  assert.ok(t.field!.broken.includes(cover))
  assert.equal(furnace(t)?.bank, 'Left')
  assert.equal(furnace(land(newTale(1, 'Story'), 'tale-forge'))?.damage, 1)
  assert.equal(furnace(team().t), undefined)
})
test('waiting out the opening cycle cannot bypass overdrive or the last stand', () => {
  const t = land(newTale(1, 'Captain'), 'tale-forge')
  t.round = 4
  assert.equal(furnace(t), undefined)
  assert.match(fieldOrders(t), /Cooling/)
  t.units[0].pos = t.objective
  act(t, 'secure')
  assert.equal(furnace(t)?.damage, 4)
  t.units[0].pos = t.objective
  act(t, 'secure')
  assert.equal(furnace(t), undefined)
  assert.equal(t.fuse, 6)
})
test('fourth landing gives a head start on Captain and preserves Coyote difficulty', () => {
  for (const mode of ['Captain', 'Coyote'] as const) {
    const g = newTale(20, mode)
    const before = land(g, 'tale-forge')
    g.losses['tale-forge'] = 3
    const after = land(g, 'tale-forge')
    assert.equal(after.units[0].ap - before.units[0].ap, mode === 'Captain' ? 1 : 0)
    assert.equal(after.grace - before.grace, mode === 'Captain' ? 2 : 0)
  }
})

test('Four seconds uses three separate panels and replay preserves the order and log', () => {
  const g = newTale(278, 'Captain'),
    t = g.tale!,
    m = t.watch!
  t.step = 'home'
  m.bonds = ['1:2', '0:3']
  const show = (page: string) => shipbook(g, page, (key) => key)
  const current = show('bond')
  for (const i of [0, 1, 2]) {
    const key = 'four-seconds-' + i
    assert.ok(current.includes('src="' + key + '"'))
    assert.ok(existsSync('public/comic/' + key + '.webp'))
  }
  assert.doesNotMatch(view(g, { who: 1, fold: 'pals' }), /sb:memory-0/)
  assert.ok(commitPromise(g, 0, 'lift'))
  assert.equal(m.pages.at(-1)?.picture, 'four-seconds-0')
  const snapshot = JSON.stringify(g)
  assert.match(view(g, { who: 1, fold: 'pals' }), /sb:memory-0/)
  const replay = show('memory-0')
  assert.match(replay, /Four seconds/)
  assert.match(replay, /stitched a handle/)
  assert.doesNotMatch(replay, /data-act="(pass|lift):/)
  assert.doesNotMatch(show('bond'), /four-seconds/)
  assert.equal(JSON.stringify(g), snapshot)
})
