import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answering, canSend, holder, known, orderPress, orderResult, orderTurn, orrun, passes, settledLine, settleOrder, takeIt, turnDown, validSettled } from '../src/order.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { act, approach, canOpen, distance, result, updateSight, type Tactical } from '../src/tactics.ts'
import { rouse, watched } from '../src/sneak.ts'
import { land, newTale, party } from '../src/tale.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function yard(crew = 6) {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { mission: 3, step: 'mess' })
  const t = land(g, 'tale-vow', party(g, 'tale-vow').slice(0, crew))
  return { g, t }
}
// Hask upstairs, with a piece of paper being held out at him.
function talking() {
  const { g, t } = yard()
  t.selected = 1
  t.units[1].pos = at(18, 2)
  updateSight(t)
  assert.equal(orderPress(t), 'Talk to him')
  act(t, 'secure', 0, () => 0.5)
  assert.ok(answering(t))
  return { g, t }
}
const old = (t: Tactical) => t.order!.old.map((i) => t.units[i])

test('Hask can stand in front of the guards, but not in front of anybody who was there', () => {
  const { t } = yard(), guard = t.units.find((u) => u.name === 'Yard guard II' || u.name === 'Yard guard')!, champion = t.units.find((u) => u.name === 'Yard champion')!
  t.field!.sight = new Set(Array.from({ length: fieldWidth * 22 }, (_, i) => i))
  t.selected = 1
  assert.ok(passes(t, t.units[1]) && !passes(t, t.units[0]))
  champion.pos = at(20, 8)
  guard.pos = at(16, 17)
  const beside = [guard.pos - 1, guard.pos + fieldWidth, guard.pos - fieldWidth].find((p) => !t.cover.includes(p) && !t.walls.includes(p))!
  assert.ok(!watched(t, beside))
  t.selected = 0
  assert.ok(watched(t, beside))
  t.selected = 1
  champion.pos = at(18, 15)
  assert.ok(distance(champion.pos, at(17, 17), t.field) <= known)
  assert.ok(watched(t, at(17, 17)))
})

test('once a turn he can send a young one to bed, and never one of the old ones', () => {
  const { t } = yard(), hask = t.units[1]
  for (const e of t.units) if (e.hostile && !e.inbound) e.pos = at(1, 1)
  const guard = t.units.find((u) => u.name.startsWith('Yard guard'))!
  hask.pos = at(18, 17)
  guard.pos = at(19, 17)
  assert.equal(canSend(t, hask), guard)
  guard.pos = at(1, 1)
  old(t).filter((e) => !e.inbound).forEach((e) => (e.pos = at(18, 16)))
  assert.equal(canSend(t, hask), undefined)
  old(t).filter((e) => !e.inbound).forEach((e) => (e.pos = at(1, 1)))
  guard.pos = at(19, 17)
  t.selected = 1
  act(t, 'deck', 0, () => 0.5)
  assert.ok(t.order!.sent.includes(t.units.indexOf(guard)))
  assert.equal(canSend(t, hask), undefined)
})

test('the back door’s bolted, and only opens from the yard', () => {
  const { t } = yard()
  t.units[0].pos = at(3, 11)
  t.selected = 0
  assert.ok(!canOpen(t, at(4, 11)))
  t.units[1].pos = at(5, 11)
  t.selected = 1
  assert.ok(canOpen(t, at(4, 11)))
})

test('there’s a way from the wall to the study, and from the study to his boat and yours', () => {
  const { t } = yard()
  for (const goal of [orrun(t).pos, t.order!.boat, t.exit]) assert.ok(approach(t, goal, true).has(at(3, 2)), String(goal))
})

test('taking the order sends him off, stands the young ones down, and brings the old company to your boat', () => {
  const { g, t } = talking()
  assert.ok(takeIt(t))
  assert.equal(holder(t), t.units[1])
  for (const e of t.units) if (e.hostile && e.hp && !e.inbound && !e.leader) assert.equal(!!e.freed, !old(t).includes(e), e.name)
  assert.ok(t.units.filter((e) => e.inbound).every((e) => e.name.startsWith('Third Recon') && e.pos > at(0, 19)))
  for (let i = 0; i < 8 && !t.order!.away; i++) orderTurn(t)
  assert.ok(t.order!.away)
  assert.equal(result(t), '')
  t.units[1].pos = t.exit
  t.selected = 1
  t.units[1].ap = 2
  assert.equal(orderPress(t), 'Get away with it')
  act(t, 'secure', 0, () => 0.5)
  assert.equal(result(t), 'won')
  settleOrder(g, t, true)
  assert.deepEqual(g.tale!.watch!.order, { end: 'gone', paper: true })
  assert.match(settledLine(g.tale!), /alive/)
})

test('whoever’s next to the holder can pick it up if they go down', () => {
  const { t } = talking()
  takeIt(t)
  t.units[1].hp = 0
  t.units[2].pos = at(18, 3)
  t.selected = 2
  assert.equal(orderPress(t), 'Take the order')
  act(t, 'secure', 0, () => 0.5)
  assert.equal(holder(t), t.units[2])
})

test('turn him down and it burns that turn, unless somebody puts a hand in', () => {
  const { g, t } = talking()
  assert.ok(turnDown(t))
  assert.equal(t.sneak, undefined)
  assert.equal(t.order!.paper, 'fire')
  const u = t.units[2], hp = u.hp
  u.pos = at(18, 0)
  t.selected = 2
  if (t.cover.includes(u.pos)) t.cover = t.cover.filter((p) => p !== u.pos)
  assert.match(orderPress(t), /^Save the order/)
  act(t, 'secure', 0, () => 0.5)
  assert.equal(u.hp, hp - 3)
  assert.equal(t.order!.paper, 'ours')
  orderTurn(t)
  assert.equal(t.order!.paper, 'ours')
  orrun(t).hp = 0
  assert.equal(orderResult(t), 'won')
  settleOrder(g, t, true)
  assert.deepEqual(g.tale!.watch!.order, { end: 'dead', paper: true })
})

test('if they see you first he never makes the offer, and the order’s ash a turn later', () => {
  const { t } = yard()
  rouse(t)
  assert.equal(t.order!.state, 'run')
  orderTurn(t)
  assert.equal(t.order!.paper, 'fire')
  t.round++
  orderTurn(t)
  assert.equal(t.order!.paper, 'ash')
})

test('a save with nonsense in it isn’t a save', () => {
  assert.ok(validSettled(undefined) && validSettled({ end: 'gone', paper: true }))
  assert.ok(!validSettled({ end: 'left', paper: true } as never))
})
