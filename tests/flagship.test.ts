import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldWidth, heightAt } from '../src/battlefield.ts'
import { sequence, trail } from '../src/playback.ts'
import { act, canLeap, endTurn, living, moves, routeTo, updateSight } from '../src/tactics.ts'
import { land, newTale, party } from '../src/tale.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function wreck(size = 6, mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = newTale(3, mode)
  return land(g, 'tale-hull', party(g, 'tale-hull').slice(0, size))
}
// Somebody on the torn edge of the stern, with nobody left to mind.
function edge() {
  const t = wreck(), u = t.units[0]
  for (const e of t.units) if (e.hostile) Object.assign(e, { hp: 0, inbound: false })
  t.sneak = undefined
  u.pos = at(12, 12)
  t.round = 2
  updateSight(t)
  return { t, u }
}

test('nobody aboard the flagship knows you’re there, and six people bring more of them than four', () => {
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const four = wreck(4, mode), six = wreck(6, mode), count = (t: typeof four, late: boolean) => t.units.filter((u) => u.hostile && !!u.inbound === late).length
    assert.ok(four.sneak && six.sneak)
    assert.equal(living(six, false).length, 6)
    assert.deepEqual([count(four, false), count(six, false)], [4, 6])
    assert.equal(count(six, true) - count(four, true), 1)
    const them = six.units.filter((u) => u.hostile)
    assert.equal(new Set(them.map((u) => u.name)).size, them.length)
    assert.ok(them.every((u) => u.pos >= 0 && !six.cover.includes(u.pos) && !six.field!.gone.includes(u.pos)))
  }
})
test('with the gravity gone you can jump the gap, and never stop halfway', () => {
  const { t, u } = edge(), far = at(12, 7)
  assert.ok(canLeap(t, u))
  assert.ok(moves(t, u).includes(far))
  assert.ok(moves(t, u).every((p) => !t.field!.gone.includes(p)))
  act(t, 'move', far, () => 0.99)
  assert.equal(u.pos, far)
  assert.ok(heightAt(t.field, far) > 0.9)
})
test('with it back on, or in the hands of a drone, a gap’s a gap', () => {
  const { t, u } = edge()
  t.round = 3
  assert.ok(!canLeap(t, u) && !moves(t, u).includes(at(12, 7)))
  t.round = 2
  const e = t.units.find((x) => x.hostile)!
  Object.assign(e, { hp: 5, pos: at(8, 12) })
  assert.ok(!canLeap(t, e) && !moves(t, e).some((p) => t.field!.loft.has(p)))
})
test('a jump is one long arc, clear of both edges', () => {
  const { t, u } = edge(), tiles = routeTo(t, u, at(12, 7))!, line = trail(t, tiles, 0)
  const top = Math.max(...line.spots.map((s) => s.y))
  assert.ok(top > 1.2)
  assert.ok(line.spots.some((s) => line.flying(s)))
  assert.ok(!line.flying(line.spots[0]) && !line.flying(line.spots.at(-1)!))
  assert.ok(sequence([]).duration === 0)
})
test('lifting the box wakes them, brings the rest and starts the girders going', () => {
  const t = wreck(), u = t.units[0]
  u.pos = t.objective + fieldWidth
  updateSight(t)
  act(t, 'secure', 0, () => 0.99)
  assert.equal(t.carrier, u.id)
  assert.equal(t.sneak, undefined)
  assert.equal(t.rupture!.state, 'failing')
  assert.ok(t.units.some((x) => x.inbound))
  for (let i = 0; i < 3; i++) endTurn(t, () => 0.99)
  assert.equal(t.rupture!.state, 'gone')
  assert.ok(!t.units.some((x) => x.inbound))
})
test('a second watch has to find the feed first, and it’s somewhere you can stand beside', () => {
  const g = newTale(3, 'Captain')
  g.tale!.watch!.inheritance = 'ship'
  const t = land(g, 'tale-hull')
  assert.ok(t.recorder >= 0 && t.objective !== t.recorder)
  assert.ok(!t.walls.includes(t.objective) && !t.field!.gone.includes(t.objective) && !t.cover.includes(t.objective))
})
