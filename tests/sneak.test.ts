import assert from 'node:assert/strict'
import test from 'node:test'
import { launch, newFounding } from '../src/founding.ts'
import { awake } from '../src/hulk.ts'
import { ambush, seenBy } from '../src/sneak.ts'
import { act, chance, endTurn, factors, updateSight, type Tactical } from '../src/tactics.ts'
import { fieldWidth } from '../src/battlefield.ts'

const yard = () => launch(newFounding(3, 'Captain'), 0)!.tactical!
const at = (x: number, y: number) => y * fieldWidth + x
const put = (t: Tactical, i: number, x: number, y: number) => {
  t.units[i].pos = at(x, y)
  updateSight(t)
}
const foes = (t: Tactical) => t.units.filter((u) => u.hostile && !u.inbound)

test('the yard starts quiet, and the drones walk their rounds without firing', () => {
  const t = yard(), was = foes(t).map((u) => u.pos)
  assert.ok(t.sneak && foes(t).every((u) => !u.alert))
  endTurn(t, () => 0)
  assert.ok(t.sneak)
  assert.ok(foes(t).some((u, i) => u.pos !== was[i]))
  assert.ok(t.units.every((u) => u.hostile || u.hp === u.max))
})
test('walking into sight stops you there and wakes the yard', () => {
  const t = yard(), drone = foes(t)[1]
  drone.pos = at(9, 21)
  put(t, 0, 2, 21)
  t.cover = []
  updateSight(t)
  t.selected = 0
  act(t, 'move', at(6, 21), () => 0)
  assert.equal(t.units[0].pos, at(3, 21))
  assert.equal(t.sneak, undefined)
  assert.ok(foes(t).every((u) => u.alert))
})
test('cover hides you from further off than three squares', () => {
  const t = yard(), drone = foes(t)[0]
  drone.pos = at(9, 21)
  t.cover = [at(6, 21)]
  assert.equal(seenBy(t, at(5, 21)), undefined)
  drone.pos = at(8, 21)
  assert.equal(seenBy(t, at(5, 21)), drone)
})
test('the first shots catch them out until the turn ends', () => {
  const t = yard(), drone = foes(t)[0]
  drone.pos = at(9, 21)
  put(t, 1, 2, 21)
  t.selected = 1
  const bonus = () => factors(t, t.units[1], drone).find(([k]) => k === 'Caught out')![1]
  assert.equal(bonus(), ambush)
  assert.ok(chance(t, t.units[1], drone))
  act(t, 'shoot', t.units.indexOf(drone), () => 0.99)
  assert.ok(t.sneak!.sprung)
  assert.equal(bonus(), ambush)
  endTurn(t, () => 0.99)
  assert.equal(t.sneak, undefined)
})
test('the first relay lights her up and brings the cutters', () => {
  const t = yard()
  t.selected = 0
  put(t, 0, 8, 2)
  assert.equal(awake(t), 0)
  act(t, 'secure', 0, () => 0)
  assert.equal(awake(t), 1)
  assert.equal(t.sneak, undefined)
  for (const e of foes(t)) e.hp = 0
  for (let i = 0; i < 3; i++) endTurn(t, () => 0.99)
  assert.deepEqual(t.units.filter((u) => u.hostile && u.hp).map((u) => u.name), ['Cutter', 'Foreman'])
})
