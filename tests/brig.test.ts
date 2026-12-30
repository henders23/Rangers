import assert from 'node:assert/strict'
import { test } from 'node:test'
import { asking, brigGoal, brigPress, camNext, camSees, cellsLine, cuffable, draw, eyes, facing, holstered, isGate, locked, minder, openAll, openOne, settleBrig, stillIn, validCells, wayOf, type Way } from '../src/brig.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { rouse, watched } from '../src/sneak.ts'
import { act, canOpen, endTurn, living, result, updateSight, type Tactical } from '../src/tactics.ts'
import { land, newTale, party } from '../src/tale.ts'

const at = (x: number, y: number) => y * fieldWidth + x
const half = () => 0.5
function aboard(crew = 6) {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { mission: 5, step: 'mess' })
  const t = land(g, 'tale-brig', party(g, 'tale-brig').slice(0, crew))
  return { g, t }
}
// Everybody who might walk in on it is somewhere else.
function empty(t: Tactical) {
  for (const u of t.units) if (u.hostile) u.hp = 0, u.inbound = false
  return t
}
function atDesk(crew = 6) {
  const { g, t } = aboard(crew)
  empty(t)
  t.selected = 0
  t.units[0].pos = at(29, 10)
  updateSight(t)
  assert.equal(brigPress(t), 'Use the cell desk')
  act(t, 'secure', 0, half)
  assert.ok(asking(t))
  return { g, t }
}

test('you walk on with your guns under your coats, and nobody can shoot until somebody draws', () => {
  const { t } = aboard()
  assert.ok(holstered(t) && t.sneak)
  const foe = t.units.findIndex((u) => u.hostile && u.hp && !u.inbound), was = t.units[foe].hp
  t.units[0].pos = t.units[foe].pos - fieldWidth
  updateSight(t)
  act(t, 'shoot', foe, half)
  assert.equal(t.units[foe].hp, was)
  assert.ok(draw(t))
  assert.ok(!holstered(t) && t.sneak, 'drawing isn’t a noise')
  assert.equal(draw(t), false)
})
test('a warder sees what’s in front and nothing behind, and further once there’s a gun out', () => {
  const { t } = aboard(), i = t.units.findIndex((u) => u.hostile && u.hp && !u.inbound), e = t.units[i]
  t.cover = [], t.walls = []
  t.brig!.dark = true
  t.field!.sight = new Set(Array.from({ length: fieldWidth * 22 }, (_, i) => i))
  for (const u of t.units) if (u.hostile && u !== e) u.hp = 0
  e.pos = at(14, 10)
  t.brig!.face[i] = 0 as Way
  assert.equal(wayOf(t, e), 0)
  assert.ok(facing(t, e, at(18, 10)) && facing(t, e, at(16, 11)))
  assert.ok(!facing(t, e, at(13, 10)) && !facing(t, e, at(14, 12)))
  assert.ok(!watched(t, at(20, 10)))
  draw(t)
  assert.ok(watched(t, at(20, 10)))
})
test('come up behind one and they go down in their own cuffs without a sound', () => {
  const { t } = aboard(), i = t.units.findIndex((u) => u.hostile && u.hp && !u.inbound), e = t.units[i], u = t.units[0]
  t.brig!.face[i] = 0 as Way
  e.pos = at(14, 10)
  t.selected = 0
  u.pos = at(15, 10)
  assert.equal(cuffable(t, u), undefined, 'they’re looking straight at you')
  u.pos = at(13, 10)
  assert.equal(cuffable(t, u), e)
  act(t, 'deck', 0, half)
  assert.ok(e.yielded && e.bound)
  assert.ok(t.sneak && !t.sneak.sprung)
  assert.ok(!living(t, true).includes(e))
})
test('the cameras turn when you end your turn, and you’re told where to', () => {
  const { t } = aboard()
  empty(t)
  const cells = Array.from({ length: fieldWidth * 22 }, (_, i) => i).filter((p) => !t.cover.includes(p)), next = cells.filter((p) => camNext(t, p))
  assert.ok(next.length)
  assert.ok(eyes(t, cells).now.some((p) => camSees(t, p)))
  endTurn(t, half)
  assert.ok(t.sneak, 'nobody saw anything')
  assert.deepEqual(cells.filter((p) => camSees(t, p)), next)
})
test('the bars don’t open by hand', () => {
  const { t } = aboard()
  const { door, doors } = t.brig!
  assert.equal(doors.length, 6)
  for (const p of [door, ...doors]) assert.ok(locked(t, p) && isGate(t, p))
  t.selected = 0
  t.units[0].pos = doors[0] + fieldWidth
  assert.ok(!canOpen(t, doors[0]))
})
test('one cell is quiet until somebody counts them', () => {
  const { t } = atDesk()
  assert.ok(openOne(t))
  assert.ok(holstered(t) && t.brig!.count > t.round)
  assert.ok(!locked(t, t.brig!.door) && t.brig!.doors.every((p) => locked(t, p)))
  assert.equal(t.objective, t.brig!.cobb)
  assert.equal(stillIn(t), 0)
  t.round = t.brig!.count
  endTurn(t, half)
  assert.ok(!t.sneak || t.sneak.sprung, 'and then everybody knows')
})
test('every cell is twelve people, and the whole ship at once', () => {
  const { t } = atDesk()
  t.units.find((u) => u.hostile)!.hp = 1
  assert.ok(openAll(t))
  assert.ok(!holstered(t))
  assert.ok(t.brig!.doors.every((p) => !locked(t, p)))
  assert.equal(stillIn(t), 12)
  assert.ok(living(t, false).every((u) => u.ap === 2))
})
test('you can’t shut the question up by ending the turn on it', () => {
  const { t } = atDesk()
  endTurn(t, half)
  assert.equal(t.brig!.state, 'quiet')
  t.selected = 0
  assert.equal(brigPress(t), 'Use the cell desk')
})
test('he goes with whoever’s got his elbow, and if they go down on the stairs somebody else can take it', () => {
  const { g, t } = atDesk()
  openOne(t)
  t.selected = 1
  t.units[1].pos = at(30, 19)
  assert.equal(brigPress(t), 'Get Sergeant Cobb')
  act(t, 'secure', 0, half)
  assert.equal(minder(t), t.units[1])
  assert.equal(t.objective, t.exit)
  assert.equal(brigGoal(t), 'Get Sergeant Cobb home')
  t.units[1].pos = at(25, 10)
  t.units[1].hp = 0
  for (const p of [at(24, 10), at(26, 10)]) {
    t.selected = 2
    Object.assign(t.units[2], { pos: p, ap: 2 })
    assert.equal(brigPress(t), 'Get Sergeant Cobb')
  }
  act(t, 'secure', 0, half)
  assert.equal(minder(t), t.units[2])
  Object.assign(t.units[2], { pos: t.exit, ap: 2 })
  assert.equal(brigPress(t), 'Leave')
  act(t, 'secure', 0, half)
  assert.equal(result(t), 'won')
  settleBrig(g, t, true)
  assert.deepEqual(g.tale!.watch!.cells, { end: 'one', out: 0 })
  assert.match(cellsLine(g.tale!), /nobody/)
  assert.ok(validCells(g.tale!.watch!.cells))
  assert.ok(!validCells({ end: 'all', out: 5 }))
})
test('a warder who hears a shot doesn’t need telling, and nobody’s in a coat after that', () => {
  const { t } = aboard()
  rouse(t)
  assert.ok(!holstered(t) && t.brig!.guns)
  t.units[0].pos = at(29, 10)
  t.selected = 0
  assert.equal(brigPress(t), 'Use the cell desk', 'the desk still works')
})
