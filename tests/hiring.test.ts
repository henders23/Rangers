import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { aidFor, bleedOut, count, dead, left, rescue, turns } from '../src/bleeding.ts'
import { alive, board, comeBack, dock, hire, newHiring, price, squadOf, warHall } from '../src/hiring.ts'
import { boardLift, shutLift } from '../src/onward.ts'
import { portrait } from '../src/pages.ts'
import { profiles, validRoster, newRoster } from '../src/roster.ts'
import { land, newTale } from '../src/tale.ts'
import { active, endTurn, moves, result, type Tactical } from '../src/tactics.ts'
import { dice } from './coyotes.ts'

// Before anybody's signed up, the live game has the crew it always had.
test('the campaign knows nothing about hired soldiers', () => {
  assert.equal(profiles.length, 15)
  assert.ok(validRoster(newRoster()))
  assert.equal(land(newTale(1, 'Captain'), 'tale-forge').bleeds, false)
})
const start = (seed = 1) => {
  const h = newHiring(dice(seed))
  for (const id of h.offers) hire(h, id)
  return h
}
// Everybody hostile kept out of it, so nothing happens but the clock.
const quiet = (t: Tactical) => {
  for (const u of t.units) if (u.hostile) Object.assign(u, { inbound: true, late: 99 })
  return t
}
test('a port has eight faces, one of them a medic, and everybody has a picture of their own', () => {
  const h = newHiring(dice(3))
  assert.equal(h.offers.length, 8)
  assert.ok(h.offers.some((id) => profiles[id].role === 'Medic'))
  const faces = profiles.map((_, id) => portrait(id)!)
  assert.equal(new Set(faces).size, faces.length)
  for (const face of faces.slice(15)) assert.ok(existsSync(`public/comic/${face}.webp`), face)
  assert.equal(new Set(profiles.map((p) => p.name)).size, profiles.length)
})
test('hiring costs money, and you can change your mind until you go', () => {
  const h = newHiring(dice(3)), [id] = h.offers, had = h.credits
  hire(h, id)
  assert.equal(h.credits, had - price(id))
  hire(h, id)
  assert.equal(h.credits, had)
  assert.ok(!h.crew.includes(id))
  assert.equal(alive(start()).length, squadOf)
})
test('three turns to reach somebody, and then they’re dead', () => {
  const t = quiet(board(start())), v = t.units[1]
  v.hp = 0
  count(t)
  t.round++
  for (let n = turns; n > 0; n--) {
    assert.equal(left(t, v), n)
    assert.deepEqual(bleedOut(t), n > 1 ? [] : ['Hask is dead'])
    t.round++
  }
  assert.ok(v.dead)
})
test('anybody can stop the bleeding, and a medic gets them up', () => {
  const t = quiet(board(start())), [brack, hask, teller] = t.units
  hask.hp = 0
  count(t)
  brack.pos = teller.pos = hask.pos - 1
  t.selected = 0
  assert.equal(aidFor(t, hask), 'staunch')
  assert.ok(rescue(t, hask))
  assert.equal(left(t, hask), 0)
  assert.equal(aidFor(t, hask), '', 'nothing more he can do')
  t.selected = 2
  assert.equal(aidFor(t, hask), 'raise')
  assert.ok(rescue(t, hask))
  assert.ok(hask.hp > 0)
})
test('nobody stands on somebody who’s down', () => {
  const t = quiet(board(start())), v = t.units[1], to = moves(t, active(t))[0]
  Object.assign(v, { hp: 0, pos: to })
  count(t)
  assert.ok(!moves(t, active(t)).includes(to))
})
test('Brack never dies, whatever happens', () => {
  const t = quiet(board(start()))
  for (const u of t.units) if (!u.hostile) u.hp = 0
  count(t)
  assert.equal(result(t), 'lost')
  assert.deepEqual(dead(t).map((u) => u.id), t.units.filter((u) => !u.hostile && u.id).map((u) => u.id))
})
test('whoever’s being carried is dropped when their ride goes down', () => {
  const t = quiet(board(start())), [brack, hask] = t.units
  Object.assign(hask, { hp: 0, gone: true, back: 0, until: -1 })
  brack.hp = 0
  count(t)
  assert.equal(hask.gone, false)
  assert.equal(hask.pos, brack.pos)
  assert.ok(left(t, hask) > 0)
})
test('on the slip you carry them to the lift, or leave them', () => {
  const t = quiet(board(start())), [brack, hask, teller] = t.units
  t.slip = { opens: 0, aboard: [], queue: [], done: false }
  for (const u of [hask, teller]) u.hp = 0
  count(t)
  brack.pos = hask.pos - 1
  t.selected = 0
  assert.equal(aidFor(t, hask), 'carry')
  assert.ok(rescue(t, hask))
  for (const u of t.units) if (!u.hostile && u.hp) boardLift(t, u)
  shutLift(t)
  assert.equal(result(t), 'won')
  assert.deepEqual(dead(t), [teller])
})
test('the dead stay dead, and the War-Hall knows about Hask', () => {
  const h = start(), t = quiet(board(h))
  Object.assign(t.units[1], { hp: 0, dead: true })
  comeBack(h, t, false)
  assert.ok(h.lost.includes(1))
  const said = JSON.stringify(warHall(h))
  assert.ok(said.includes('Hask died at the Star-Forge'))
  assert.ok(!said.includes('hask-'), 'and he isn’t in the pictures')
  assert.ok(!JSON.stringify(warHall(h, true)).includes('died at the Star-Forge'))
  dock(h)
  assert.ok(!board(h).units.some((u) => u.id === 1))
})
test('the end of a turn runs the clock', () => {
  const t = quiet(board(start())), v = t.units[3]
  v.hp = 0
  count(t)
  for (let n = 0; n <= turns && !v.dead; n++) endTurn(t, dice(2))
  assert.ok(v.dead)
})
