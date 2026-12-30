import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldWidth, heightAt, passable } from '../src/battlefield.ts'
import { ahead, clerkCells, coming, contained, crush, freightText, inTheWay, railCells } from '../src/freight.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { act, approach, canSecure, endTurn, living, updateSight, visible, type Tactical } from '../src/tactics.ts'
import { comeHome, land, newTale, party } from '../src/tale.ts'
import { taskGoal } from '../src/tasks.ts'

const id = 'tale-carrier', big = { timeout: 60000 }
function hold(size = 6, mode: 'Story' | 'Captain' = 'Captain') {
  const g = newTale(3, mode)
  Object.assign(g.tale!, { mission: 5, step: 'breach', plan: 'codes', choice: 'stayed', box: 'sold', truth: 'truth', at: 'lane' })
  return { g, t: land(g, id, party(g, id).slice(0, size)) }
}
// Nobody home.
function quiet(t: Tactical) {
  for (const u of t.units) if (u.hostile) Object.assign(u, { hp: 0, inbound: false })
  return t
}
const beside = (t: Tactical, p: number) => [1, -1, fieldWidth, -fieldWidth].map((d) => p + d).find((q) => heightAt(t.field, q) === heightAt(t.field, p) && !t.walls.includes(q) && !t.cover.includes(q) && !t.units.some((u) => u.hp && u.pos === q))!
function take(t: Tactical, p: number) {
  Object.assign(t.units[0], { pos: beside(t, p), ap: 2 })
  t.selected = 0
  updateSight(t)
  act(t, 'secure')
}
const both = (t: Tactical) => { for (const p of [...t.task!.spots]) take(t, p) }

test('six get in unseen, and there’s a way to both offices', big, () => {
  const { t } = hold()
  assert.equal(living(t, false).length, 6)
  assert.ok(t.sneak && !t.wave)
  for (const p of t.task!.spots) for (const u of living(t, false)) assert.ok(approach(t, p, true).has(u.pos))
  assert.match(taskGoal(t), /0\/3/)
})

test('containers go where the floor says they will, and take the cover with them', big, () => {
  const { t } = hold()
  quiet(t)
  for (let i = 0; i < 8; i++) {
    const { next } = ahead(t.freight!), was = contained(t), fixed = t.walls.filter((p) => !was.has(p)).length
    endTurn(t, () => 0.9)
    assert.deepEqual([...contained(t)].sort(), [...next].sort())
    for (const p of next) assert.ok(t.walls.includes(p) && t.cover.includes(p))
    assert.equal(t.walls.length, fixed + next.size)
    assert.ok([...next].every((p) => railCells(t).has(p)))
  }
  assert.equal(t.freight!.lanes.reduce((n, l) => n + l.boxes.length, 0), 10)
})

test('nobody sees through one', big, () => {
  const { t } = hold(), box = t.freight!.lanes[1].boxes[1], x = box.at + 1
  assert.ok(!visible(t, 9 * fieldWidth + x, 12 * fieldWidth + x))
})

test('whoever’s in the way is told, hurt, and put down beside the rails', big, () => {
  for (const mode of ['Captain', 'Story'] as const) {
    const { t } = hold(6, mode), u = t.units[1]
    quiet(t)
    u.pos = [...coming(t)].find((p) => passable(t.field, p) && !t.cover.includes(p))!
    assert.deepEqual(inTheWay(t), [u])
    assert.ok(freightText(t)!.includes(u.name))
    const hp = u.hp
    endTurn(t, () => 0.9)
    assert.equal(u.hp, hp - crush(t))
    assert.ok(!railCells(t).has(u.pos) && !t.walls.includes(u.pos) && !t.cover.includes(u.pos))
    assert.equal(t.freight!.hurt, 1)
  }
})

test('two volumes open the doors, the cargo goes, and the clerk stops at the end', big, () => {
  const { t } = hold()
  quiet(t)
  const at = clerkCells(t)
  Object.assign(t.units[0], { pos: beside(t, at[3]), ap: 2 })
  assert.ok(!canSecure(t), 'volume three waits for the others')
  take(t, t.task!.spots[0])
  assert.ok(!t.freight!.open && !t.task!.got)
  assert.match(taskGoal(t), /1\/3/)
  take(t, t.task!.spots[0])
  assert.ok(t.freight!.open && t.task!.got)
  assert.match(taskGoal(t), /2\/3/)
  assert.ok(t.wave > t.round)
  // Only the hold moves, so nobody new can walk in on it.
  for (const u of t.units) if (u.hostile) u.gone = true
  for (let i = 0; i < 12; i++) endTurn(t, () => 0.9)
  assert.deepEqual(t.freight!.lanes.map((l) => l.boxes.length), [0, 1, 0])
  const end = clerkCells(t)
  assert.equal(Math.max(...end.map((p) => p % fieldWidth)), fieldWidth - 1)
  assert.ok(end.includes(t.objective))
  take(t, end[2])
  assert.equal(t.task!.spots.length, 0)
})

test('it pays out like any other, and survives a save', big, () => {
  const { g, t } = hold()
  quiet(t)
  both(t)
  take(t, clerkCells(t)[2])
  comeHome(g, id, true, { tactical: t })
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
})
