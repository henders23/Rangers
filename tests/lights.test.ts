import test from 'node:test'
import assert from 'node:assert/strict'
import { comeHome, decks, land, newTale } from '../src/tale.ts'
import { act, chance, distance, endTurn, spotted, updateSight, visible, type Tactical } from '../src/tactics.ts'
import { candle, canMend, fuseBox, lightsText, nextOut, quiet, wire } from '../src/lights.ts'
import { fieldCells, fieldWidth } from '../src/battlefield.ts'
import { setPieces } from '../src/operations.ts'
import { deckNotes, fieldOrders } from '../src/fieldOrders.ts'
import { walk } from './coyotes.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function post(seed = 3, mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = newTale(seed, mode)
  Object.assign(g.tale!, { mission: 3, step: 'breach', plan: 'look' })
  return { g, t: land(g, 'tale-post') }
}
const squad = (t: Tactical) => t.units.filter((u) => !u.hostile)
const foes = (t: Tactical) => t.units.filter((u) => u.hostile && u.hp)
// Everybody on the other side stands where they are and does nothing.
const still = (t: Tactical) => {
  for (const u of t.units) if (u.hostile) Object.assign(u, { range: 0, speed: 0, alert: false })
}
// One of each on an open deck, further apart than anybody can see in the dark.
function open(t: Tactical) {
  t.cover = []
  t.walls = []
  t.field!.loft.clear()
  t.field!.steps = []
  t.field!.live = []
  t.mortar = -1
  t.sneak = undefined
  t.wave = 0
  const [a, ...rest] = squad(t), [e, ...others] = foes(t)
  for (const u of [...rest, ...others, ...t.units.filter((u) => u.inbound)]) Object.assign(u, { hp: 0, inbound: false, pos: 0 })
  a.pos = at(3, 5)
  e.pos = at(3 + candle + 1, 5)
  t.selected = t.units.indexOf(a)
  t.lights!.state = 'failing'
  t.lights!.out = t.lights!.parts.length
  t.units = t.units.filter((u) => !u.cold)
  t.lights!.dark = new Set(fieldCells)
  updateSight(t)
  return { a, e }
}

test('lifting the tape sets the lights going, from the far end to the ship', () => {
  const { t } = post()
  still(t)
  assert.ok(deckNotes(t).some((n) => /Lights unsteady/.test(n.text)))
  assert.equal(nextOut(t), undefined)
  const u = squad(t)[0]
  u.pos = t.objective
  t.selected = t.units.indexOf(u)
  act(t, 'secure')
  assert.equal(t.carrier, u.id)
  for (const name of ['The listening room', 'The ridge', 'The yard', 'The landing']) {
    const next = nextOut(t)!
    assert.equal(next.name, name)
    assert.match(lightsText(t)!, new RegExp(name + ' goes dark at turn end'))
    assert.ok(next.cells.some((p) => !t.lights!.dark.has(p)), 'you’re told before it goes')
    endTurn(t, () => 0.99)
    assert.ok(next.cells.every((p) => t.lights!.dark.has(p)), 'and what goes is what you were told')
  }
  assert.equal(t.lights!.dark.size, fieldCells.length)
  assert.equal(nextOut(t), undefined)
})

test('waiting sets them going too', () => {
  const { t } = post()
  still(t)
  for (const u of squad(t)) Object.assign(u, { hp: 60, max: 60 })
  while (t.round <= t.lights!.by) endTurn(t, () => 0.99)
  assert.equal(t.lights!.out, 1)
})

test('in the dark nobody past four tiles can find you, and it’s the same for them', () => {
  const { t } = post(), { a, e } = open(t)
  Object.assign(a, { range: 12 })
  Object.assign(e, { range: 12 })
  assert.match(lightsText(t)!, /Keeping quiet · /)
  assert.equal(chance(t, a, e), 0)
  assert.equal(chance(t, e, a), 0)
  assert.equal(spotted(t, e.pos), false)
  assert.ok(spotted(t, at(12, 5)), 'you still know the way')
  e.pos--
  updateSight(t)
  assert.ok(chance(t, a, e) && chance(t, e, a) && spotted(t, e.pos))
  // Standing in the light gives you away to somebody who isn't.
  e.pos++
  t.lights!.dark.delete(a.pos)
  assert.ok(visible(t, e.pos, a.pos) && !visible(t, a.pos, e.pos))
})

test('one move is quiet, two are not, and a shot never is', () => {
  const run = (moves: number[]) => {
    const { t } = post(), { a, e } = open(t)
    a.pos = at(2, 5)
    e.pos = at(12, 5)
    updateSight(t)
    for (const p of moves) act(t, 'move', p)
    return [quiet(t, a), visible(t, e.pos, a.pos)]
  }
  assert.deepEqual(run([at(3, 5)]), [true, false])
  assert.deepEqual(run([at(3, 5), at(2, 5)]), [false, true])
  assert.deepEqual(run([at(2, 5) + 3 * fieldWidth + 5]), [false, true], 'a dash is running')
  const { t } = post(), { a, e } = open(t)
  Object.assign(e, { pos: at(6, 5), hp: 90, max: 90, range: 0, speed: 0 })
  updateSight(t)
  act(t, 'shoot', t.units.indexOf(e), () => 0.5)
  assert.equal(quiet(t, a), false)
  assert.equal(t.lights!.heard, a.pos)
  endTurn(t, () => 0.99)
  assert.equal(quiet(t, a), true, 'and then it’s over')
})

test('somebody who fires out of the dark can be shot back at next turn', () => {
  const { t } = post(), { a, e } = open(t)
  t.lights!.dark.delete(a.pos)
  Object.assign(a, { hp: 90, max: 90 })
  Object.assign(e, { alert: true, range: 12, speed: 0, role: 'Seeker' })
  endTurn(t, () => 0.5)
  assert.ok(t.lights!.loud.has(t.units.indexOf(e)))
  assert.ok(spotted(t, e.pos))
  assert.equal(quiet(t, a), false)
})

test('when they can’t find you they go and look where the last noise was', () => {
  const { t } = post(), { a, e } = open(t)
  Object.assign(e, { alert: true, pos: at(12, 5), leader: false })
  t.lights!.heard = at(12, 1)
  const before = distance(e.pos, at(12, 1), t.field), far = distance(e.pos, a.pos, t.field)
  endTurn(t, () => 0.99)
  assert.ok(distance(e.pos, at(12, 1), t.field) < before)
  assert.ok(distance(e.pos, a.pos, t.field) >= far - 1, 'not where you really are')
})

test('the fuse box is marked from the start and saves what hasn’t gone', () => {
  const { t } = post()
  still(t)
  const box = fuseBox(t), u = squad(t)[0]
  assert.equal(box, t.lights!.box)
  u.pos = box
  t.selected = t.units.indexOf(u)
  assert.equal(canMend(t), false, 'there’s nothing to mend yet')
  t.lights!.state = 'failing'
  endTurn(t, () => 0.99)
  t.selected = t.units.indexOf(u)
  assert.match(fieldOrders(t), /data-act="mend"/)
  act(t, 'mend')
  assert.equal(u.ap, 1)
  assert.equal(t.lights!.state, 'held')
  assert.equal(fuseBox(t), -1)
  const dark = t.lights!.dark.size
  endTurn(t, () => 0.99)
  assert.equal(t.lights!.dark.size, dark)
})

test('on every layout the box can be reached and isn’t under anybody', () => {
  for (let seed = 1; seed <= 24; seed++) {
    const { t } = post(seed), box = t.lights!.box
    assert.ok(!t.cover.includes(box) && !t.units.some((u) => u.pos === box) && box !== t.side?.pos, 'seed ' + seed)
    assert.ok(walk(t, box).has(t.exit) && walk(t, box).has(t.objective))
  }
  const { wiring } = setPieces.post
  assert.equal(wire(wiring, true).box, wire(wiring).box + 10 * fieldWidth, 'and it goes with the deck if that’s turned over')
})

test('the logbook remembers how you got out, and only if you did', () => {
  const page = (state: 'steady' | 'failing' | 'held', out: number, won = true) => {
    const { g, t } = post()
    Object.assign(t.lights!, { state, out })
    comeHome(g, 'tale-post', won, { tactical: t })
    return g.tale!.watch!.pages.map((p) => p.title).filter((x) => /light on|Out by feel/.test(x))
  }
  assert.deepEqual(page('held', 1), ['Somebody left a light on'])
  assert.deepEqual(page('failing', 2), ['Out by feel'])
  assert.deepEqual(page('steady', 0), [])
  assert.deepEqual(page('failing', 2, false), [])
})

test('only Post Forty has them', () => {
  for (const id of Object.keys(decks)) assert.equal(!!land(newTale(1, 'Captain'), id).lights, id === 'tale-post', id)
})
