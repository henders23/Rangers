import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeCheckpoint } from '../src/save.ts'
import { wayOut } from '../src/berth.ts'
import { endTurn, living, type Tactical } from '../src/tactics.ts'
import { comeHome, land, newTale, party, signOn } from '../src/tale.ts'
import { aboard, canLeave, gotOut, leaveNow, seconds, taskGoal, taskResult } from '../src/tasks.ts'

const id = 'tale-prow', big = { timeout: 60000 }
function wreck(size = 6) {
  const g = newTale(3, 'Captain')
  signOn(g)
  Object.assign(g.tale!, { mission: 2, step: 'breach', plan: 'mines', box: 'sold', at: 'lane' })
  return { g, t: land(g, id, party(g, id).slice(0, size)) }
}
// Nobody home, and nobody coming.
function quiet(t: Tactical) {
  for (const u of t.units) if (u.hostile) Object.assign(u, { hp: 0, inbound: false })
  return t
}
// One of them left, a long way off and looking at the wall, so the walk has to be walked.
function nearly(t: Tactical) {
  quiet(t)
  const e = t.units.find((u) => u.hostile)!
  Object.assign(e, { hp: 1, stunned: 99 })
  return t
}
function open(t: Tactical) {
  t.units[0].pos = t.objective + 32
  for (let i = 0; i < 6 && !t.task!.got; i++) endTurn(t, () => 0.99)
  assert.ok(t.task!.got)
}

test('six come aboard unseen, and nobody mentions the nine', big, () => {
  const { t } = wreck()
  assert.equal(living(t, false).length, 6)
  assert.ok(t.sneak && !t.wave)
  assert.doesNotMatch(taskGoal(t), /nine|ship/i)
  assert.ok(!canLeave(t))
})

test('the first bolt wakes the deck, and the third opens the door', big, () => {
  const { t } = wreck()
  nearly(t)
  t.units[0].pos = t.objective + 32
  endTurn(t, () => 0.99)
  assert.equal(t.task!.left, 2)
  assert.ok(!t.sneak && t.wave > 0)
  open(t)
  assert.ok(t.crossing!.groups.every((g) => g.state === 'walking'))
  assert.equal(seconds(t), 90)
  endTurn(t, () => 0.99)
  assert.equal(seconds(t), 80)
})

test('left alone, all nine walk to the ship with time to spare', big, () => {
  const { t } = wreck()
  nearly(t)
  open(t)
  assert.ok(wayOut(t, t.crossing!.groups[0].pos)!.length <= 26)
  for (let i = 0; i < 12 && !taskResult(t); i++) endTurn(t, () => 0.99)
  assert.equal(taskResult(t), 'won')
  assert.equal(gotOut(t), 9)
})

test('leaving is asked twice, and costs you everybody still on the deck', big, () => {
  const { g, t } = wreck()
  nearly(t)
  open(t)
  leaveNow(t)
  assert.equal(taskResult(t), '')
  leaveNow(t)
  assert.equal(taskResult(t), 'won')
  assert.equal(aboard(t), 0)
  comeHome(g, id, true, { tactical: t })
  assert.equal(g.tale!.choice, 'left')
  assert.equal(g.tale!.watch?.rescued ?? 0, 0)
})

test('bringing them home settles it there and then, with the ship in one piece', big, () => {
  const { g, t } = wreck(), hull = g.hull
  quiet(t)
  open(t)
  for (let i = 0; i < 12 && !taskResult(t); i++) endTurn(t, () => 0.99)
  comeHome(g, id, true, { tactical: t })
  assert.equal(g.tale!.choice, 'stayed')
  assert.equal(g.tale!.watch!.rescued, 9)
  assert.equal(g.hull, hull)
})

test('the campaign saves afterwards', big, () => {
  const { g, t } = wreck()
  nearly(t)
  open(t)
  comeHome(g, id, true, { tactical: t })
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
})
