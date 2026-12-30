import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldWidth, heightAt, passable, uphill } from '../src/battlefield.ts'
import { holder, jumping, liftHere, onward } from '../src/onward.ts'
import { stays } from '../src/notices.ts'
import { launched } from '../src/slipway.ts'
import { newTale, land, party } from '../src/tale.ts'
import { act, endTurn, living, moves, reach, result, type Tactical } from '../src/tactics.ts'
import { walk } from './coyotes.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function slip(quiet = true): Tactical {
  const g = newTale(3, 'Captain')
  const t = land(g, 'tale-forge', party(g, 'tale-forge'))
  const next = onward(Object.assign(t, { recorder: -1, secured: true }))
  if (quiet) for (const e of next.units) if (e.hostile) Object.assign(e, { hp: 0, inbound: false })
  return next
}
test('three floors, and only the stairs go between them', () => {
  const t = slip(), f = t.field!
  assert.deepEqual([14, 9, 2].map((y) => Math.round(heightAt(f, at(0, y)) * 100)), [0, 96, 192])
  assert.deepEqual([13, 12, 6, 5].map((y) => Math.round(heightAt(f, at(y > 9 ? 10 : 11, y)) * 100)), [24, 72, 120, 168])
  assert.equal(uphill(f, at(11, 6)), -1)
  assert.ok(passable(f, at(11, 5), at(11, 4)) && passable(f, at(11, 7), at(11, 6)))
  assert.ok(!passable(f, at(0, 4), at(0, 5)) && !passable(f, at(0, 12), at(0, 11)) && !passable(f, at(11, 6), at(12, 6)))
})
test('everybody can walk to the lift and the lever, up either side', () => {
  const t = slip(), far = walk(t, t.objective)
  for (const u of living(t, false)) assert.ok(far.get(u.pos)! < 40)
  const lever = walk(t, t.slip!.lever)
  for (const [x, y] of [[2, 14], [29, 14]]) assert.ok(lever.has(at(x, y)))
  // Close enough that whoever holds it can still make it, in one action and one to get in.
  for (const u of living(t, false)) {
    Object.assign(living(t, false)[0], { pos: t.slip!.lever })
    endTurn(t, () => 0.5)
    for (const v of living(t, false)) v.pos = at(0, 2)
    u.pos = t.slip!.lever
    assert.ok(moves(t, u).some((p) => far.get(p)! <= 1), u.name + ' goes ' + reach(t, u))
  }
})
test('it stays while somebody’s on the lever, and leaves whoever’s late', () => {
  const t = slip(), [a, b, c] = living(t, false)
  for (const u of living(t, false)) if (u !== a && u !== b && u !== c) u.hp = 0
  a.pos = t.slip!.lever
  b.pos = t.objective
  c.pos = at(29, 4)
  endTurn(t, () => 0.5)
  assert.ok(liftHere(t) && holder(t) === a)
  t.selected = t.units.indexOf(b)
  act(t, 'secure')
  endTurn(t, () => 0.5)
  assert.ok(liftHere(t) && !result(t), 'still there, with somebody in it')
  a.pos = t.objective
  assert.deepEqual(jumping(t), [a, c])
  t.selected = t.units.indexOf(a)
  act(t, 'secure')
  endTurn(t, () => 0.5)
  assert.equal(result(t), 'won')
  assert.ok(a.hp && b.hp && !c.hp)
  assert.match(t.log, new RegExp(c.name))
})
test('with nobody in it, letting go only costs time', () => {
  const t = slip(), [a] = living(t, false)
  a.pos = t.slip!.lever
  endTurn(t, () => 0.5)
  a.pos = at(25, 2)
  endTurn(t, () => 0.5)
  assert.ok(!liftHere(t) && !result(t))
})
test('a floor that’s been shored up goes with the next one, and nobody’s left on an island', () => {
  const t = slip()
  for (const u of living(t, false)) u.pos = at(1, 2)
  living(t, false)[0].pos = at(0, 18)
  endTurn(t, () => 0.99)
  t.selected = 0
  act(t, 'hold')
  assert.equal(t.rupture!.state, 'held')
  while (!t.field!.gone.includes(at(0, 14))) endTurn(t, () => 0.99)
  assert.ok(t.field!.gone.includes(at(0, 18)))
  assert.ok(!launched(t))
  while (!launched(t)) endTurn(t, () => 0.99)
  assert.ok(living(t, false).every((u) => !t.field!.gone.includes(u.pos)))
})
test('whoever holds it says so in nine words or fewer', () => {
  for (const line of Object.values(stays)) assert.ok(line.split(/\s+/).length <= 9, line)
})
