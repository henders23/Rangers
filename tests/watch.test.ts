import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fight, newTale, land, comeHome, party, decide, sail } from '../src/tale.ts'
import { begin } from '../src/wing.ts'
import { step } from '../src/battle.ts'
import { act, beat, drumming, living, factors, pairOrder } from '../src/tactics.ts'
import { answer, arrive, escort, outfit, rescue, transmission } from '../src/crossings.ts'
import { captain, intercept, armoured, bridgeTick, ink, validManifest } from '../src/watch.ts'
import { shipbook, fieldOrders } from '../src/shipbook.ts'
import { decodeCheckpoint } from '../src/save.ts'
const ship = (mode: 'Story' | 'Captain' = 'Captain') => newTale(32, mode)
const reload = (g: ReturnType<typeof ship>) => decodeCheckpoint(JSON.stringify(g))
test('new campaign and older saves decode, bogus equipment fails closed', () => {
  const g = ship()
  assert.deepEqual(reload(g)?.tale?.watch, g.tale!.watch)
  g.tale!.watch!.rig = 30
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
test('rival reads previous fire and a truce retires the counter', () => {
  const g = ship(),
    m = g.tale!.watch!
  const b = fight(g, 'tale-ambush')
  b.watchPlan!.counts[3] = 10
  comeHome(g, 'tale-ambush', true, { battle: b })
  g.tale!.mission = 3
  assert.equal(fight(g, 'tale-chase').watchPlan!.armour, 3)
  g.credits = 500
  m.clashes = 4
  outfit(g, 'deal', 0)
  assert.equal(fight(g, 'tale-chase').watchPlan!.armour, -1)
})
test('healing builds a bond for later jobs and paired orders spend one action', () => {
  const g = ship(),
    t = land(g, 'tale-hull'),
    team = living(t, false)
  t.selected = t.units.indexOf(team.find((a) => a.id === 2)!)
  team[0].hp = 2
  act(t, 'heal')
  comeHome(g, 'tale-hull', true, { tactical: t })
  assert.deepEqual(g.tale!.watch!.bonds, ['0:2'])
  const next = land(g, 'tale-hull'),
    [a] = living(next, false)
  const mate = next.units.find((x) => !x.hostile && x.id === 2)!
  mate.pos = a.pos + 1
  a.hp = 2
  next.selected = next.units.indexOf(a)
  assert.equal(pairOrder(next)?.name, 'Lifeline')
  assert.equal(factors(next, a, living(next, true)[0]).find(([k]) => k === 'Trust')?.[1], 10)
  act(next, 'pair')
  assert.equal(a.ap, 1)
  assert.equal(a.hp, 8)
  assert.equal(pairOrder(next), undefined)
})
test('a prisoner is excluded until released, including on a personal job', () => {
  const g = ship(),
    t = land(g, 'tale-hull')
  living(t, false).find((a) => a.id === 1)!.hp = 0
  comeHome(g, 'tale-hull', false, { tactical: t })
  assert.equal(g.tale!.watch!.prisoner, 1)
  assert.ok(!party(g, 'tale-vow').includes(1))
  g.credits = 200
  outfit(g, 'ransom', 0)
  assert.ok(party(g).includes(1))
  assert.equal(g.credits, 0)
})
test('partial rescue persists through reload, no duplicate costs, no second 50 hull charge', () => {
  const g = ship(),
    t = g.tale!
  comeHome(g, 'tale-ambush', true, { battle: fight(g, 'tale-ambush') })
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  decide(g, 'sold')
  delete t.news
  sail(g)
  comeHome(g, 'tale-field', true, { battle: fight(g, 'tale-field') })
  comeHome(g, 'tale-prow', true, { tactical: land(g, 'tale-prow') })
  const h = g.hull
  rescue(g, 1)
  rescue(g, 1)
  const restarted = reload(g)!
  rescue(restarted, 3)
  assert.equal(restarted.tale!.watch!.rescued, 3)
  assert.equal(restarted.hull, h - 15)
  assert.equal(restarted.tale!.choice, 'stayed')
  assert.ok(reload(restarted))
})
test('two launch clamps, one fitting, one purchase per upgrade', () => {
  const g = ship(),
    t = g.tale!,
    m = t.watch!
  t.mission = 6
  t.step = 'home'
  for (const i of [1, 1, 2, 0]) escort(g, i)
  assert.deepEqual(m.boats, [1, 2])
  g.credits = 1000
  for (const i of [5, 0, 5]) outfit(g, 'rig', i)
  outfit(g, 'build', 0)
  outfit(g, 'build', 0)
  assert.equal(g.credits, 400)
  assert.equal(fight(g, 'tale-lure').watchPlan!.charges, 3)
  const s = land(g, 'tale-hull')
  act(s, 'relay')
  act(s, 'relay')
  assert.ok(living(s, false).every((a) => a.ap === 3))
})
test('all 64 signal variants have art and resolve once, flight seed never repeats a story', () => {
  const g = ship(),
    m = g.tale!.watch!
  for (let i = 0; i < 64; i++) {
    m.pending = i
    g.tale!.fuel = 6
    g.credits = 100
    g.hull = 90
    assert.ok(readFileSync('public/comic/' + transmission(g).picture + '.webp').length)
    answer(g, true)
    answer(g, true)
    assert.equal(m.pages.length, i + 1)
    assert.ok(validManifest(m))
  }
  m.seen = []
  for (let i = 0; i < 40; i++) {
    arrive(g)
    answer(g, false)
  }
  assert.equal(new Set(m.seen.map((n) => n % 16)).size, 15, 'everybody but Hollis')
})
test('drum can be silenced and firing support draws on the hull only once a round', () => {
  const g = ship(),
    s = land(g, 'tale-hall')
  assert.equal(beat(s), 2)
  act(s, 'deck')
  // One beat missed, then it's back. On Story it stays off.
  assert.deepEqual([drumming(s), beat(s)], [true, 4])
  s.round = 3
  assert.equal(beat(s), 4)
  s.units.find((u) => u.leader)!.hp = 0
  assert.equal(drumming(s), false)
  const easy = ship('Story'), q = land(easy, 'tale-hall')
  act(q, 'deck')
  assert.equal(drumming(q), false)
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
test('successful strike, personalised pages and end of campaign use local images and escape text', () => {
  const g = ship(),
    t = g.tale!
  ink(g, 'mess', '<b>Title', '<script>bad')
  t.mission = 12
  t.step = 'home'
  t.watch!.sorties[1] = 2
  const html = shipbook(g, 'book', (i) => {
    assert.ok(readFileSync('public/comic/' + i + '.webp').length)
    return i
  })
  assert.ok(html.includes('Hask'))
  assert.ok(!html.includes('<script>bad'))
})
test('the radio room breaks away on the third pass and exposure rotates', () => {
  const g = ship(),
    t = g.tale!
  t.mission = 2
  t.step = 'offer'
  rescue(g, 0)
  rescue(g, 1)
  rescue(g, 2)
  assert.equal(t.watch!.rescued, 7)
  assert.match(
    shipbook(g, 'rescue', (s) => s),
    /It broke off/,
  )
})
test('the final stand has a hard support budget tied to the rescue and remaining hull', () => {
  const g = ship()
  assert.equal(land(g, 'tale-stand').detail!.reserve, 2)
  g.tale!.watch!.rescued = 6
  assert.equal(land(g, 'tale-stand').detail!.reserve, 3)
  g.hull = 5
  assert.equal(land(g, 'tale-stand').detail!.reserve, 0)
})
test('another defeat opens the cell, and the squad has usable reconnaissance on the third attempt', () => {
  const g = ship(),
    m = g.tale!.watch!
  const id = 'tale-hull'
  const first = land(g, id)
  const hp = living(first, false)[0].hp
  living(first, false)[1].hp = 0
  comeHome(g, id, false, { tactical: first })
  assert.equal(m.prisoner, 1)
  delete g.tale!.news
  comeHome(g, id, false, { tactical: land(g, id) })
  assert.equal(m.prisoner, -1)
  assert.ok(living(land(g, id), false)[0].hp > hp)
})

test('legacy illustrations are replaced only for the matching events', () => {
  const g = ship()
  g.tale!.mission = 4
  ink(g, 'bleeding', 'Ambush · Pulled out', 'Retreat')
  ink(g, 'scene-errand', '8 of the twelve', 'Rescue')
  ink(g, 'scene-errand', 'Unrelated', 'Later')
  const saved = JSON.stringify(g)
  const book = shipbook(g, 'book', (id) => id)
  for (const name of ['pulled-out', 'berth-run', 'scene-errand']) assert.ok(book.includes('src="' + name + '"'))
  assert.equal(JSON.stringify(g), saved)
})
