import assert from 'node:assert/strict'
import { test } from 'node:test'
import { airless, breathable, fewer, gasp, outAlive, shared, soundless, thin, turnThem, wayTo } from '../src/air.ts'
import { crowds, nextStep, wayOut } from '../src/berth.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { doTask, taskResult } from '../src/tasks.ts'
import { act, doorClosed, result, updateSight } from '../src/tactics.ts'
import { land, newTale, party } from '../src/tale.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function level() {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { mission: 7, step: 'mess' })
  const t = land(g, 'tale-ash', party(g, 'tale-ash').slice(0, 6))
  return { g, t }
}
// Every door open and nobody in the way.
function cleared() {
  const { g, t } = level()
  for (const u of t.units) if (u.hostile) u.hp = u.inbound ? 0 : u.hp, u.suppressed = true
  const shut = new Set(t.field!.doors.filter((p) => doorClosed(t, p)))
  t.walls = t.walls.filter((p) => !shut.has(p))
  t.cover = t.cover.filter((p) => !shut.has(p))
  t.units[0].pos = at(8, 17)
  t.units.slice(1, 6).forEach((u, i) => (u.pos = at(10 + i, 0)))
  t.selected = 0
  updateSight(t)
  return { g, t }
}

test('there’s a way out to the ship and another to the tug, and both can be walked', () => {
  const { t } = cleared(), door = t.crossing!.door
  const ship = wayOut(t, door, [], t.exit)!, tug = wayOut(t, door, [], t.air!.tug)!
  assert.ok(ship && tug)
  assert.ok(ship.length < tug.length)
  assert.ok(ship.some((p) => airless(t, p)) && !tug.some((p) => airless(t, p)))
})

test('opening the door wakes everybody and starts the air going, one stretch every other turn', () => {
  const { t } = cleared()
  assert.ok(t.sneak)
  doTask(t)
  assert.equal(t.sneak, undefined)
  assert.equal(thin(t), '')
  t.round += 2
  assert.match(thin(t), /arrivals hall/)
  assert.equal(thin(t), '')
  t.round += 2
  assert.match(thin(t), /gallery/)
  assert.ok(airless(t, at(20, 19)) && !airless(t, at(29, 16)))
})

test('they stop at the edge of the air, and walk on beside somebody who’s got some', () => {
  const { t } = cleared()
  doTask(t)
  assert.ok(turnThem(t))
  assert.equal(wayTo(t), t.exit)
  const g = t.crossing!.groups[0]
  g.pos = wayOut(t, t.crossing!.door)!.filter((p) => !airless(t, p)).at(-1)!
  t.units[0].pos = at(0, 21)
  assert.deepEqual(nextStep(t, g), [])
  const on = wayOut(t, g.pos)![1]
  t.units[0].pos = on
  assert.ok(shared(t, g.pos) && breathable(t, on))
  assert.ok(nextStep(t, g).length > 0)
})

test('three turns of breath, back to three beside a friend, and the last of them lost loses it', () => {
  const { g, t } = cleared()
  doTask(t)
  const [a, b, c] = t.crossing!.groups
  a.pos = at(3, 9)
  b.pos = c.pos = at(20, 19)
  gasp(t)
  gasp(t)
  assert.equal(t.air!.breath[0], 1)
  t.units[1].pos = at(3, 10)
  gasp(t)
  assert.equal(t.air!.breath[0], 3)
  t.units[1].pos = at(12, 0)
  for (let i = 0; i < 3; i++) gasp(t)
  assert.equal(a.state, 'taken')
  assert.equal(outAlive(t), 4)
  assert.equal(taskResult(t), '')
  b.state = c.state = 'taken'
  assert.equal(result(t), 'lost')
  g.tale!.watch!.six = { out: 4 }
  assert.match(fewer(g.tale!), /^Four alive/)
})

test('a shot with no air round either of you is a shot nobody heard', () => {
  const { t } = level(), foe = t.units.find((u) => u.hostile && airless(t, u.pos))!, inside = t.units.find((u) => u.hostile && !u.inbound && !airless(t, u.pos))!
  assert.ok(soundless(t, t.units[0], foe) && !soundless(t, t.units[0], inside))
  for (const u of t.units) if (u.hostile && u !== foe) u.hp = 0, u.inbound = false
  t.units[0].pos = foe.pos + 1
  foe.hp = 1
  updateSight(t)
  act(t, 'shoot', t.units.indexOf(foe), () => 0)
  assert.equal(foe.hp, 0)
  assert.ok(t.sneak && !t.sneak.sprung)
  assert.equal(crowds(t).length, 0)
})
