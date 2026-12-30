import test from 'node:test'
import assert from 'node:assert/strict'
import { land, newTale, signOn } from '../src/tale.ts'
import { act, chance, endTurn, factors, living, spotted, updateSight, visible, flanked, covered, distance, type Tactical } from '../src/tactics.ts'
import { planMove, threat } from '../src/manoeuvres.ts'
import { profiles, retrain, settle, unset, validRoster } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { wayAt } from '../src/training.ts'
import { ways } from '../src/ways.ts'
import { fieldWidth, passable } from '../src/battlefield.ts'

// Somebody on an empty stretch of deck, with one enemy next door, and everybody else out of the way.
function yard(id: number, way: number, gap = 1) {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { mission: 8, step: 'work' })
  signOn(g)
  for (const m of g.roster.members) m.hired = true
  g.roster.members[id].way = way
  const t = land(g, 'tale-scrap', id ? [0, id, id === 2 ? 1 : 2, id === 3 ? 1 : 3] : [0, 1, 2, 3]), f = t.field!
  const free = (p: number) => f.floor?.includes?.(p) ?? true
  t.cover = []
  t.walls = []
  f.doors = []
  f.live = []
  t.task = undefined
  const u = t.units.find((u) => u.id === id)!, mate = t.units.find((v) => !v.hostile && v !== u)!, foes = t.units.filter((v) => v.hostile)
  const run = [...Array(600).keys()].find((p) => [0, 1, 2, 3, 4, 5].every((n) => free(p + n) && passable(f, p + n, p + n + 1) && distance(p + n, p + n + 1, f) === 1) && passable(f, p + 1, p + 1 + fieldWidth))!
  t.units.forEach((v) => { v.hp = v.hostile ? 0 : v.hp; v.inbound = false; v.pos = 700 + t.units.indexOf(v) })
  const e = foes.find((v) => v.body === 'human')!
  Object.assign(e, { hp: 20, max: 20, pos: run + 1 + gap, leader: false, role: 'Marauder' })
  u.pos = u.began = run + 1
  mate.pos = run
  t.selected = t.units.indexOf(u)
  updateSight(t)
  return { g, t, u, e, mate, i: t.units.indexOf(e), run }
}
const sure = () => 0

test('everybody has two ways of working, and no two are the same', () => {
  assert.equal(ways.length, profiles.length)
  assert.equal(new Set(ways.slice(0, 15).flat().map(([name]) => name)).size, 30)
})
test('you pick one, once, when they’ve earned it, and it’s kept', () => {
  const g = newTale(1, 'Captain'), m = g.roster.members[1]
  settle(g, 1, 1)
  assert.equal(m.way, 0)
  m.xp = wayAt
  assert.ok(unset(m))
  settle(g, 1, 3)
  assert.equal(m.way, 0)
  settle(g, 1, 2)
  settle(g, 1, 1)
  assert.equal(m.way, 2)
  assert.ok(validRoster(g.roster))
  retrain(g, 1)
  assert.equal(m.way, 0)
})
test('saves from before any of this still open', () => {
  const g = JSON.parse(JSON.stringify(newTale(1, 'Captain')))
  for (const m of g.roster.members) delete m.way
  const back = decodeCheckpoint(JSON.stringify(g))
  assert.ok(back)
  assert.ok(back!.roster.members.every((m) => m.way === 0))
})
test('the free ones give the action back once a round', () => {
  for (const [id, way, orders, left] of [[1, 2, ['shoot', 'move'], 1], [7, 1, ['melee', 'move'], 1], [10, 2, ['suppress'], 2], [0, 2, ['guard'], 2], [6, 1, ['grenade'], 2]] as const) {
    const { t, u, i, run } = yard(id, way)
    for (const cmd of orders) {
      t.selected = t.units.indexOf(u)
      act(t, cmd, cmd === 'move' ? run + 1 + fieldWidth : cmd === 'grenade' ? t.units[i].pos + 2 : i, sure)
    }
    assert.equal(u.ap, left, ways[id][way - 1][0] + ': ' + t.log)
  }
})
test('what each of the rest does', () => {
  const one = (id: number, way: number, gap: number, cmd: Parameters<typeof act>[1]) => {
    const y = yard(id, way, gap)
    act(y.t, cmd, y.i, sure)
    return y
  }
  assert.ok(one(3, 1, 3, 'guard').u.watch > 0)
  assert.equal(one(9, 1, 3, 'guard').mate.ap, 3)
  assert.ok(one(7, 2, 1, 'melee').e.suppressed)
  assert.ok(one(13, 1, 3, 'shoot').e.marked)
  const yale = yard(12, 2)
  const was = yale.e.pos
  act(yale.t, 'melee', yale.i, sure)
  assert.equal(yale.e.pos, was + 1)
  const ax = yard(5, 1, 3)
  act(ax.t, 'watch', 0, sure)
  assert.equal(ax.u.ap, 1)
  const { t, u, e } = yard(1, 1, 4)
  t.cover = [e.pos - 1]
  assert.equal(factors(t, u, e).find(([k]) => k === 'In cover')![1], 0)
  u.began = -1
  assert.equal(factors(t, u, e).find(([k]) => k === 'In cover')![1], -35)
  // Boxes run out.
  const mule = yard(11, 2, 5)
  mule.mate.grenade = false
  mule.u.pos = mule.run + 2
  act(mule.t, 'move', mule.run + 1, sure)
  assert.ok(mule.mate.grenade)
  assert.equal(mule.u.boxes, 1)
})
test('Tally counting somebody doesn’t wake them up', () => {
  const { t, u, e } = yard(13, 2, 4)
  // Too long a wall to lean out round.
  t.cover = [-1, 0, 1].map((n) => e.pos - 1 + n * fieldWidth)
  t.walls = [...t.cover]
  e.alert = false
  for (const v of living(t, false)) if (v !== u) v.pos = u.pos - 1
  updateSight(t)
  assert.ok(!living(t, false).some((v) => visible(t, v.pos, e.pos)))
  assert.ok(spotted(t, e.pos))
  assert.equal(e.alert, false)
})

// One of ours behind a crate, one of theirs in front, and another with room to walk.
function corner() {
  const y = yard(1, 0, 4), { t, u, e } = y
  t.detail!.mode = 'Captain'
  t.force = 'human'
  t.round = 4
  t.husks = false
  t.cover = [u.pos + 1]
  y.mate.pos = 700
  const other = t.units.find((v) => v.hostile && v !== e && !v.leader)!
  Object.assign(other, { hp: 10, max: 10, pos: e.pos + fieldWidth, body: 'human', role: 'Marauder', range: 9, speed: 9, leader: false })
  for (let p = 0; p < 999; p++) t.field!.sight.add(p)
  planMove(t)
  return { ...y, other }
}
test('two of them on one of you: one shoots, the other goes round, and you’re told first', () => {
  const { t, u } = corner()
  const m = threat(t)!
  assert.equal(m.kind, 'pincer')
  assert.equal(m.stopped, false)
  assert.equal(m.target, u)
  assert.ok(covered(t, u.pos) && flanked(t, m.to, u.pos))
  assert.match(m.text, /goes round the side/)
  endTurn(t, () => 0.999)
  assert.ok(m.actor.pos === m.to, 'gets where they said')
  assert.ok(u.shaken)
})
test('pinning either of them stops it', () => {
  for (const who of ['pin', 'actor'] as const) {
    const { t, u } = corner(), m = threat(t)!
    m[who]!.suppressed = true
    assert.ok(threat(t)!.stopped)
    endTurn(t, () => 0.999)
    assert.equal(u.shaken, false)
  }
})
test('a leader near enough can stop somebody running, and loses their shot for it', () => {
  const { t, e } = yard(0, 0, 5)
  const boss = t.units.find((v) => v.hostile && v !== e)!
  Object.assign(boss, { hp: 10, max: 10, pos: e.pos + 1, leader: true, body: 'human', role: 'Captain' })
  Object.assign(e, { shaken: true, hp: 9 })
  updateSight(t)
  const alone = structuredClone({ ...t, cues: [] }) as Tactical
  endTurn(t, () => 0.999)
  assert.equal(e.ran, false)
  assert.ok(e.steadied)
  assert.match(t.log, /steadies/)
  alone.units[t.units.indexOf(boss)].suppressed = true
  endTurn(alone, () => 0.999)
  assert.ok(alone.units[t.units.indexOf(e)].ran)
  assert.ok(chance(t, e, t.units[0]) >= 0)
})
