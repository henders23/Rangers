import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { comeHome, decks, land, newTale } from '../src/tale.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { act, distance, doorClosed, endTurn, moves, result, updateSight, type Tactical } from '../src/tactics.ts'
import { berthLetter, crowds, gather, nextStep, patrol, peopleText, saved, shortcut, startle, stopped, wayOut } from '../src/berth.ts'
import { codas } from '../src/finale.ts'
import { letter, readLetter } from '../src/distress.ts'
import { deckPlan, setPieces } from '../src/operations.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldOrders } from '../src/shipbook.ts'

const id = 'tale-docks'
function berth(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', seed = 3) {
  const g = newTale(seed, mode)
  Object.assign(g.tale!, { mission: 4, step: 'table', plan: 'walk', choice: 'stayed', box: 'sold', at: 'halfway' })
  return { g, t: land(g, id) }
}
// Nobody else moves or fires, and every door's open.
function calm(t: Tactical) {
  for (const u of t.units) if (u.hostile) Object.assign(u, { range: 0, speed: 0, alert: false, pos: u.inbound ? u.pos : 21 * fieldWidth + 31 - t.units.indexOf(u) })
  const shut = t.field!.doors.filter((p) => doorClosed(t, p))
  t.cover = t.cover.filter((p) => !shut.includes(p))
  t.walls = t.walls.filter((p) => !shut.includes(p))
  t.wave = 0
  t.units.filter((u) => !u.hostile).forEach((u, i) => Object.assign(u, { hp: 90, max: 90, pos: fieldWidth * (4 + i) }))
  t.selected = 0
  updateSight(t)
}
const marine = (t: Tactical) => t.units.find((u) => u.hostile && u.hp && !u.leader)!

test('leave them alone and nothing about the fight changes', () => {
  const { g, t } = berth()
  assert.match(peopleText(t)!, /Dovi’s twelve · 12 hiding/)
  calm(t)
  for (let i = 0; i < 12; i++) endTurn(t, () => 0.99)
  assert.equal(t.crossing!.sent, 0, 'nobody’s sent a patrol')
  assert.equal(saved(t), 0)
  comeHome(g, id, true, { tactical: t })
  assert.deepEqual(g.tale!.watch!.berth, { out: 0, told: false })
})

test('they want a door open, and then they walk exactly where the marks say', () => {
  const { t } = berth()
  act(t, 'usher')
  assert.equal(t.units[t.selected].ap, 1)
  assert.equal(wayOut(t, t.crossing!.door), undefined)
  assert.match(peopleText(t)!, /need a door/)
  calm(t)
  const g = crowds(t)[0], due = Math.ceil(wayOut(t, g.pos)!.length / 4)
  let turns = 0
  while (g.state !== 'aboard' && turns < 12) {
    const shown = nextStep(t, g)
    assert.ok(shown.length && shown.length <= 4)
    endTurn(t, () => 0.99)
    assert.equal(g.pos, shown.at(-1))
    turns++
  }
  assert.equal(turns, due)
  assert.match(peopleText(t)!, /4 aboard · 8 hiding/)
})

test('they come one lot at a time and never two on a tile', () => {
  const { t } = berth()
  calm(t)
  for (let i = 0; i < 3; i++) {
    t.selected = i
    act(t, 'usher')
  }
  assert.doesNotMatch(fieldOrders(t), /data-act="usher/)
  const store = t.crossing!.door
  for (let i = 0; i < 12; i++) {
    endTurn(t, () => 0.99)
    const out = crowds(t).map((g) => g.pos).filter((p) => p !== store)
    assert.equal(new Set(out).size, out.length)
  }
  assert.equal(saved(t), 12)
})

test('they won’t walk up to a marine unless you’ve pinned him', () => {
  const { t } = berth()
  calm(t)
  act(t, 'usher')
  const g = crowds(t)[0], way = wayOut(t, g.pos)!, e = marine(t)
  t.units.find((u) => !u.hostile)!.pos = way[9]
  e.pos = way[7]
  updateSight(t)
  endTurn(t, () => 0.99)
  assert.ok(distance(g.pos, e.pos, t.field) > 4)
  assert.equal(g.state, 'walking')
  assert.deepEqual(nextStep(t, g).filter((p) => distance(p, e.pos, t.field) <= 4), [])
  e.suppressed = true
  assert.equal(nextStep(t, g).length, 4)
})

test('stopped is one whole turn of warning, and then they’re gone', () => {
  const setup = () => {
    const { t } = berth()
    calm(t)
    act(t, 'usher')
    endTurn(t, () => 0.99)
    const g = crowds(t)[0], e = marine(t)
    e.pos = wayOut(t, g.pos)![2]
    t.units.find((u) => !u.hostile)!.pos = wayOut(t, g.pos)![4]
    updateSight(t)
    endTurn(t, () => 0.99)
    assert.equal(g.state, 'held')
    assert.ok(stopped(t))
    assert.match(fieldOrders(t), /Four stopped/)
    return { t, g, e }
  }
  const a = setup()
  endTurn(a.t, () => 0.99)
  assert.equal(a.g.state, 'taken')
  assert.match(peopleText(a.t)!, /4 taken/)
  const b = setup(), before = b.g.pos
  b.e.suppressed = true
  endTurn(b.t, () => 0.99)
  assert.notEqual(b.g.state, 'taken')
  assert.notEqual(b.g.pos, before, 'pin him and they get on with it')
  const c = setup()
  c.e.hp = 0
  endTurn(c.t, () => 0.99)
  assert.equal(c.g.state, 'walking')
})

test('patrols only come for people who are walking, and only three of them', () => {
  const { t } = berth()
  calm(t)
  t.round = 9
  assert.equal(patrol(t), '')
  act(t, 'usher')
  const before = t.units.length
  for (let i = 0; i < 6; i++) patrol(t)
  assert.equal(t.units.length, before + 3)
  assert.ok(t.units.slice(before).every((u) => u.inbound && !u.hp && !t.cover.includes(u.pos)))
})

test('nobody finishes a move on top of them, and a bang keeps them where they are', () => {
  const { t } = berth()
  calm(t)
  act(t, 'usher')
  endTurn(t, () => 0.99)
  const g = crowds(t)[0], u = t.units.find((u) => !u.hostile)!
  u.pos = wayOut(t, g.pos)![0]
  t.selected = t.units.indexOf(u)
  updateSight(t)
  assert.ok(!moves(t, u).includes(g.pos))
  startle(t, [g.pos])
  const at = g.pos
  endTurn(t, () => 0.99)
  assert.equal(g.pos, at)
  assert.ok(nextStep(t, g).length, 'and then they’re all right again')
})

test('when the deck’s clear whoever’s set off gets aboard, and nobody tells the rest', () => {
  const { t } = berth()
  calm(t)
  act(t, 'usher')
  for (const u of t.units) if (u.hostile) Object.assign(u, { hp: 0, inbound: false })
  t.recorder = -1
  t.fuse = t.round + 2
  assert.equal(result(t), 'won')
  assert.equal(saved(t), 4)
})

test('it comes back at a port after Halfway’s gone, once, whichever way it went', () => {
  for (const [state, out, pay] of [['aboard', 12, 600], ['some', 8, 400], ['none', 0, 0]] as const) {
    const { g, t } = berth()
    t.crossing!.groups.forEach((c, i) => (c.state = state === 'aboard' || (state === 'some' && i) ? 'aboard' : 'hiding'))
    comeHome(g, id, true, { tactical: t })
    const m = g.tale!.watch!
    assert.equal(m.berth!.out, out)
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
    delete g.tale!.news
    Object.assign(g.tale!, { step: 'home', at: 'marrow' })
    assert.equal(letter(g), undefined, 'not while it’s still there')
    g.tale!.mission = 6
    const l = letter(g)!, had = g.credits
    assert.deepEqual(l, berthLetter(g))
    assert.ok(existsSync('public/comic/' + l.picture + '.webp'))
    assert.ok(readLetter(g))
    assert.equal(g.credits, had + pay)
    assert.equal(letter(g), undefined)
    const [coda] = codas(g).filter((p) => p.title === 'Berth nine')
    assert.ok(coda && existsSync('public/comic/' + coda.picture + '.webp'))
  }
})

test('losing settles nothing, old saves open and bad ones don’t', () => {
  const { g, t } = berth()
  t.crossing!.groups[0].state = 'aboard'
  comeHome(g, id, false, { tactical: t })
  assert.equal(g.tale!.watch!.berth, undefined)
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  for (const bad of [{ out: 5, told: false }, { out: 4 }, 'x']) {
    g.tale!.watch!.berth = bad as never
    assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
  }
})

test('only berth nine has them, and the store turns over with the deck', () => {
  // The jobs that walk people out borrow the same rules, and so does the door with nine people behind it. The cells are the same again.
  for (const d of Object.keys(decks)) if (((k) => k?.kind !== 'walk' && !k?.people)(deckPlan({ plan: decks[d] } as Tactical)?.task)) assert.equal(!!land(newTale(1, 'Captain'), d).crossing, d === id || d === 'tale-brig', d)
  land(newTale(1, 'Captain'), id)
  const { people } = setPieces.docks
  assert.equal(gather(people, true).door, 13 * fieldWidth + 4)
  assert.equal(gather(people).door, 8 * fieldWidth + 4)
})

test('breaking the generator is a shorter walk, and the panel says how much', () => {
  const { t } = berth()
  calm(t)
  const less = shortcut(t), before = wayOut(t, t.crossing!.door)!
  assert.ok(less > 2)
  assert.ok(before.every((p) => !t.field!.live.includes(p)))
  assert.match(peopleText(t)!, new RegExp('Break the generator and it’s ' + less + ' tiles shorter'))
  t.field!.live = []
  assert.equal(wayOut(t, t.crossing!.door)!.length, before.length - less)
  assert.doesNotMatch(peopleText(t)!, /generator/)
})
