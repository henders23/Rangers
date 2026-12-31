import test from 'node:test'
import assert from 'node:assert/strict'
import { decks, land, newTale } from '../src/tale.ts'
import { act, endTurn, living, moves, result, visible, type Tactical } from '../src/tactics.ts'
import { crack, canShore, collapse, failing, ruptureText } from '../src/rupture.ts'
import { fieldWidth, installField } from '../src/battlefield.ts'
import { setPieces } from '../src/operations.ts'
import { fieldOrders, deckNotes } from '../src/fieldOrders.ts'
import { walk } from './coyotes.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function city(mode: 'Story' | 'Captain' = 'Captain') {
  const g = newTale(3, mode)
  g.tale!.mission = 8
  const t = land(g, 'tale-city')
  return t
}
// Nobody shoots, so whatever happens to people is the deck's doing.
const quiet = (t: Tactical) => {
  for (const u of t.units) if (u.hostile) Object.assign(u, { suppressed: true, range: 0, alert: false })
  for (const u of t.units) if (u.hostile) u.speed = 0
}
function pull(t: Tactical) {
  quiet(t)
  const u = t.units[0]
  u.pos = at(15, 1)
  t.selected = 0
  act(t, 'secure')
  assert.equal(t.carrier, u.id)
  return u
}

const said = (t: Tactical) => deckNotes(t).map((n) => n.text).join()
test('pulling the key gives one whole turn of warning before the west stairs fall', () => {
  const t = city()
  assert.equal(failing(t), undefined)
  assert.match(said(t), /cracked/)
  pull(t)
  assert.equal(collapse(t)?.now, false)
  assert.match(ruptureText(t)!, /end of next round/)
  endTurn(t, () => 0.99)
  assert.equal(collapse(t)?.now, true, 'the whole of the next turn is still yours')
  assert.deepEqual(t.field!.gone, [])
  const shown = collapse(t)!.cells
  quiet(t)
  endTurn(t, () => 0.99)
  assert.deepEqual(t.field!.gone, shown)
  assert.equal(collapse(t), undefined)
})

test('waiting sets it off as well', () => {
  const t = city()
  t.meds = 0
  while (t.rupture!.state === 'cracked' && t.round < 20) {
    quiet(t)
    endTurn(t, () => 0.99)
  }
  assert.equal(t.round, 13)
  assert.equal(t.rupture!.falls, 13)
})

test('one action beside it holds it up for good, and only once it’s going', () => {
  const t = city()
  const short = walk(t, t.exit).get(at(5, 5))
  t.units[1].pos = at(5, 5)
  t.selected = 1
  assert.ok(!canShore(t), 'nothing to shore up yet')
  pull(t)
  t.selected = 0
  assert.ok(!canShore(t), 'too far away')
  t.selected = 1
  const ap = t.units[1].ap
  assert.match(fieldOrders(t), /data-act="hold"/)
  act(t, 'hold')
  assert.equal(t.units[1].ap, ap - 1)
  act(t, 'hold')
  assert.equal(t.units[1].ap, ap - 1)
  for (let i = 0; i < 4; i++) {
    quiet(t)
    endTurn(t, () => 0.99)
  }
  assert.deepEqual(t.field!.gone, [])
  assert.equal(walk(t, t.exit).get(at(5, 5)), short)
})

test('whoever’s on it is thrown clear, and bracing yourself saves the bruises', () => {
  for (const [mode, damage] of [['Captain', 9], ['Story', 9]] as const) {
    const t = city(mode)
    pull(t)
    endTurn(t, () => 0.99)
    quiet(t)
    const [, b, c] = t.units, foe = t.units.find((u) => u.hostile && u.hp)!
    for (const u of t.units) if (u.role === 'Adjuster') u.pos = at(30, 20)
    b.pos = at(4, 5)
    c.pos = at(4, 4)
    b.hp = 20
    c.guard = true
    foe.pos = at(3, 7)
    const [hb, hc, hf] = [b.hp, c.hp, foe.hp]
    assert.deepEqual(collapse(t)!.on.map((u) => u.name).sort(), [b.name, c.name, foe.name].sort())
    endTurn(t, () => 0.99)
    assert.deepEqual([b.hp, c.hp, foe.hp], [hb - damage, hc, hf - damage])
    const spots = t.units.filter((u) => u.hp && !u.inbound).map((u) => u.pos)
    assert.equal(new Set(spots).size, spots.length, 'nobody shares a tile')
    for (const u of [b, c, foe]) assert.ok(!t.field!.gone.includes(u.pos) && !t.cover.includes(u.pos))
  }
})

test('a carrier who goes down with the stairs leaves the key where it can be reached', () => {
  const t = city()
  const u = pull(t)
  endTurn(t, () => 0.99)
  quiet(t)
  u.pos = at(4, 5)
  u.hp = 1
  u.devoted = false
  endTurn(t, () => 0.99)
  assert.equal(u.hp, 0)
  assert.equal(t.carrier, -1)
  assert.equal(result(t), '')
  assert.ok(!t.field!.gone.includes(t.objective) && !t.field!.gone.includes(u.pos))
  assert.ok(walk(t, t.objective).has(t.exit))
  // The same goes for a key somebody dropped there earlier.
  const later = city()
  pull(later)
  endTurn(later, () => 0.99)
  quiet(later)
  later.carrier = -1
  later.objective = at(3, 7)
  endTurn(later, () => 0.99)
  assert.ok(walk(later, later.objective).has(later.exit))
})

test('the way round is longer, always there, and leaves nobody cut off', () => {
  for (const flipped of [false, true]) {
    const t = city()
    if (flipped) {
      t.field = undefined
      t.landSeed = 1
      installField(t, 'station')
      assert.deepEqual(t.rupture!.cells, crack(setPieces.city.weak, true).cells)
    }
    const top = t.objective
    const before = walk(t, t.exit)
    assert.ok(t.rupture!.cells.every((p) => before.has(p)), 'it’s all deck to start with')
    pull2(t)
    const after = walk(t, t.exit)
    for (const p of before.keys()) if (!t.field!.gone.includes(p)) assert.ok(after.has(p), 'cut off at ' + p)
    assert.ok(after.get(top)! >= before.get(top)! + 5)
    // You can see and shoot over the hole, but nobody can walk into it.
    for (const u of living(t, false)) assert.ok(moves(t, u).every((p) => !t.field!.gone.includes(p)))
    const y = flipped ? 17 : 4
    assert.ok(visible(t, at(1, y), at(5, y)))
  }
})
function pull2(t: Tactical) {
  quiet(t)
  t.rupture!.state = 'failing'
  t.rupture!.falls = t.round
  endTurn(t, () => 0.99)
  assert.equal(t.rupture!.state, 'gone')
}

test('only the four marked decks have a collapse', () => {
  for (const id of Object.keys(decks)) assert.equal(!!land(newTale(1, 'Captain'), id).rupture, ['tale-hull', 'tale-city'].includes(id), id)
})
