import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldCells, fieldWidth } from '../src/battlefield.ts'
import { outOf, pose, sequence, tileX, tileZ } from '../src/playback.ts'
import { act, blockedBy, canOpen, chance, endTurn, lineOf, plainly, spotted, strike, updateSight, visible, type Tactical } from '../src/tactics.ts'
import { newTale } from '../src/tale.ts'

// An empty floor with a length of wall across it, one of ours up against it and one of theirs on the far side.
function wall(from: number, to: number, ours: [number, number], theirs: [number, number]) {
  const t = strike(newTale(5), 'dock'), at = (x: number, y: number) => y * fieldWidth + x, u = t.units[0], e = t.units.find((v) => v.hostile)!
  t.sneak = undefined
  t.lights = undefined
  t.walls = Array.from({ length: to - from + 1 }, (_, i) => at(from + i, 10))
  t.cover = [...t.walls]
  for (const v of t.units) if (v !== u && v !== e) Object.assign(v, { hp: 0, inbound: false })
  Object.assign(u, { pos: at(...ours), ap: 2, range: 12 })
  Object.assign(e, { pos: at(...theirs), hp: 9, max: 9, range: 12, inbound: false, yielded: false })
  t.selected = 0
  updateSight(t)
  return { t, u, e, at }
}

test('up against the end of a wall you can shoot round it, and they can shoot back', () => {
  const { t, u, e, at } = wall(8, 14, [8, 11], [9, 5])
  assert.ok(blockedBy(t, u.pos, e.pos) >= 0 && !plainly(t, u.pos, e.pos))
  assert.deepEqual(lineOf(t, u.pos, e.pos), [at(7, 11), e.pos])
  assert.deepEqual(lineOf(t, e.pos, u.pos), [e.pos, at(7, 11)])
  assert.ok(spotted(t, e.pos) && chance(t, u, e) > 0 && chance(t, e, u) > 0)
})
test('from the middle of the wall, or a step back from it, there’s no way round', () => {
  for (const ours of [[11, 11], [8, 12]] as [number, number][]) {
    const { t, u, e } = wall(8, 14, ours, [11, 5])
    assert.equal(visible(t, u.pos, e.pos), false)
    assert.equal(chance(t, u, e), 0)
  }
})
test('nobody steps out onto a square that’s blocked', () => {
  const { t, u, e, at } = wall(8, 14, [8, 11], [9, 5])
  t.cover.push(at(7, 11))
  assert.equal(lineOf(t, u.pos, e.pos), undefined)
})
test('whoever shoots round a wall steps out for it and comes back', () => {
  const { t, u, e } = wall(8, 14, [8, 11], [9, 5])
  t.cues = []
  act(t, 'shoot', t.units.indexOf(e), () => 0.5)
  const cue = t.cues.find((c) => c.kind === 'fire')!
  assert.ok(cue.kind === 'fire' && cue.out)
  assert.ok(outOf(cue, t.field).from.x < 0)
  const track = sequence([cue]), home = [tileX(u.pos, t.field), tileZ(u.pos, t.field)]
  const at = (k: number) => { const p = pose(t, 0, track, track.duration * k); return [p.x, p.z] }
  assert.deepEqual(at(0), home)
  assert.ok(at(0.4)[0] < home[0] - 0.5)
  assert.deepEqual(at(1), home)
})
test('a door opens from the diagonal, unless the frame’s in the way', () => {
  const { t, u, at } = wall(8, 14, [10, 11], [9, 5]), door = at(11, 10)
  t.field!.doors = [door]
  assert.ok(canOpen(t, door))
  t.walls.push(at(11, 11))
  assert.equal(canOpen(t, door), false)
  t.walls.pop()
  u.pos = at(9, 11)
  assert.equal(canOpen(t, door), false)
  u.pos = at(12, 11)
  act(t, 'open', door)
  assert.ok(!t.walls.includes(door) && u.ap === 1)
})
test('one of theirs standing in the way in doesn’t shut the rest out, but one of yours does', () => {
  for (const [hostile, inside] of [[true, true], [false, false]] as const) {
    const { t, u, e, at } = wall(8, 14, [2, 18], [9, 5]), door = at(4, 15), late = t.units.find((v) => v.hostile && v !== e)!
    Object.assign(late, { pos: door, hp: 0, inbound: true, called: true, late: 0 })
    // Nobody moves: whoever's in the doorway stays there.
    Object.assign(e, { speed: 0, range: 0 })
    ;(hostile ? e : u).pos = door
    endTurn(t, () => 0.999)
    assert.equal(!late.inbound, inside)
    if (inside) assert.ok(late.hp && late.pos !== door)
  }
})
