import assert from 'node:assert/strict'
import test from 'node:test'
import { equipEnemy, type Role } from '../src/opposition.ts'
import { deckPlan } from '../src/operations.ts'
import { deckNotice } from '../src/notices.ts'
import { decks, land, newTale, signOn } from '../src/tale.ts'
import { act, chance, endTurn, exposed, factors, lane, moves, ranged, shotDamage, unit, updateSight, type Tactical, type Unit } from '../src/tactics.ts'
import { range as yard } from './range.ts'

// An empty floor: the squad down the left-hand side, and whoever's being tried out.
function range(...cast: [Role, number][]) {
  const g = newTale(3)
  signOn(g)
  const t = land(g, yard)
  Object.assign(t, { walls: [], cover: [], wave: 0, drift: false, side: undefined, nerve: 0, limit: 0 })
  Object.assign(t.field!, { loft: new Set(), steps: [], live: [], doors: [], tanks: [], raised: [], generator: -1 })
  t.units = t.units.filter((u) => !u.hostile)
  t.units.forEach((u, i) => (u.pos = i * 32))
  const foes = cast.map(([role, pos]) => {
    const u = unit('', pos, 8, true)
    const plan = deckPlan(t)!, old = plan.ranks
    plan.ranks = { a: role }
    u.max = u.hp = 8
    equipEnemy(t, u, 0, 'a')
    plan.ranks = old
    Object.assign(u, { name: role, alert: true, leader: false })
    t.units.push(u)
    return u
  })
  t.selected = 0
  updateSight(t)
  return { t, foes, squad: t.units.filter((u) => !u.hostile) }
}
const miss = () => 0.9999, hit = () => 0
const line = (t: Tactical, u: Unit, v: Unit, name: string) => factors(t, u, v).find(([k]) => k === name)![1]

test('a riot shield stops one gun a long way off, and not two sides, a pin or somebody close', () => {
  const { t, foes: [e], squad: [a, b] } = range(['Bulwark', 5 * 16 + 8])
  t.units = [a, e]
  a.pos = 5 * 16 + 2
  assert.equal(line(t, a, e, 'Riot shield'), -30)
  a.pos = 5 * 16 + 6
  assert.equal(line(t, a, e, 'Riot shield'), 0)
  a.pos = 5 * 16 + 2
  e.suppressed = true
  assert.equal(line(t, a, e, 'Riot shield'), 0)
  e.suppressed = false
  t.units.push(b)
  b.pos = 1 * 16 + 8
  assert.equal(line(t, a, e, 'Riot shield'), 0)
})

test('a Warden shoots the first Coyote who moves where it can see, once, and says so on the squares', () => {
  const { t, foes: [e], squad: [a, b] } = range(['Warden', 5])
  endTurn(t, miss)
  e.pos = 5
  updateSight(t)
  assert.equal(e.watch, 1)
  t.selected = 0
  const to = moves(t, a).find((p) => lane(t, a, p))!
  assert.equal(exposed(t, a).get(to), e)
  const before = a.hp
  act(t, 'move', to, hit)
  assert.ok(a.hp < before)
  assert.ok(t.cues.some((c) => c.kind === 'fire' && c.reaction && t.units[c.actor] === e))
  // That was its shot. Everybody else can go, and it doesn't get another at the end of the turn.
  assert.equal(exposed(t, b).size, 0)
  t.cues.length = 0
  endTurn(t, hit)
  assert.ok(!t.cues.some((c) => c.kind === 'fire' && t.units[c.actor] === e))
  assert.equal(e.watch, 1)
})
test('pinning a Warden clears the way, and left alone it takes its shot at the end', () => {
  const { t, foes: [e], squad: [a] } = range(['Warden', 5])
  endTurn(t, miss)
  assert.ok(exposed(t, a).size)
  e.suppressed = true
  assert.equal(exposed(t, a).size, 0)
  e.suppressed = false
  t.cues.length = 0
  endTurn(t, miss)
  assert.equal(t.cues.filter((c) => c.kind === 'fire' && t.units[c.actor] === e).length, 1)
})

test('somebody with a mortar puts one up every other round without waiting for you to stand still', () => {
  const { t, foes: [e] } = range(['Mortar', 8])
  const up: boolean[] = []
  for (let i = 0; i < 4; i++) {
    for (const u of t.units) u.hp = u.max
    for (const u of t.units) if (!u.hostile) u.still = 0, u.stood = -1
    endTurn(t, miss)
    up.push(ranged(t) && t.units[t.spotter] === e)
  }
  assert.deepEqual(up, [true, false, true, false])
  e.suppressed = true
  assert.ok(!ranged(t))
})

test('a Burster goes off beside you, or among its friends if you get it first', () => {
  const { t, foes: [e], squad: [a] } = range(['Burster', 3])
  a.pos = 0
  const before = a.hp
  endTurn(t, miss)
  assert.equal(e.hp, 0)
  assert.equal(a.hp, before - 4)
  const other = range(['Burster', 5], ['Marauder', 6])
  const [charge, friend] = other.foes, was = friend.hp
  charge.hp = 1
  other.squad[0].pos = 1
  updateSight(other.t)
  act(other.t, 'shoot', other.t.units.indexOf(charge), hit)
  assert.equal(charge.hp, 0)
  assert.equal(friend.hp, was - 4)
  assert.ok(other.t.cues.some((c) => c.kind === 'blast' && c.label))
})
test('a pinned Burster stays where it is', () => {
  const { t, foes: [e] } = range(['Burster', 3])
  e.suppressed = true
  endTurn(t, miss)
  assert.ok(e.hp)
  assert.equal(e.pos, 3)
})

test('a horn shakes whoever’s near enough to hear it, unless it’s pinned', () => {
  for (const pinned of [false, true]) {
    const { t, foes: [e], squad: [a, , c] } = range(['Howler', 3])
    e.suppressed = pinned
    endTurn(t, miss)
    assert.equal(a.shaken, !pinned)
    assert.ok(!c.shaken)
  }
})

test('an Aegis covers for its friends and not for itself, and a Turret never moves', () => {
  const { t, foes: [e, f, gun], squad: [a] } = range(['Aegis', 5], ['Marauder', 6], ['Turret', 9])
  assert.equal(line(t, a, f, 'Screened'), -25)
  assert.equal(line(t, a, e, 'Screened'), 0)
  e.suppressed = true
  assert.equal(line(t, a, f, 'Screened'), 0)
  t.drift = true
  for (let i = 0; i < 3; i++) endTurn(t, miss)
  assert.equal(gun.pos, 9)
})
test('a Brute is slow, takes some putting down and hits like nothing else', () => {
  const { t, foes: [e], squad: [a] } = range(['Brute', 3])
  assert.ok(e.speed <= 3 && e.max >= 13 && e.range === 1)
  assert.equal(shotDamage(t, e, a), 6)
  assert.equal(chance(t, e, a), 0)
})

test('every one of the odd ones gets a word of advice, once', () => {
  for (const role of ['Bulwark', 'Mortar', 'Warden', 'Brute', 'Howler', 'Burster', 'Turret', 'Aegis'] as const) {
    const { t } = range([role, 3]), said = new Set<string>()
    const word = deckNotice(t, yard, said, true)
    assert.equal(word?.[0], 'met' + role)
    said.add(word![0])
    assert.notEqual(deckNotice(t, yard, said, true)?.[0], 'met' + role)
  }
})

test('the line-up changes from deck to deck, and everybody on each has a name of their own', () => {
  const lineups = Object.entries(decks).map(([id, deck]) => {
    const g = newTale(3)
    signOn(g)
    const t = land(g, id), foes = t.units.filter((u) => u.hostile), plan = deckPlan({ plan: deck })!
    // Anybody a deck asks for by name turns up under it.
    for (const role of Object.values(plan.ranks ?? {})) if (plan.crew) assert.ok(plan.crew[role], id + ' has no name for a ' + role)
    for (const u of foes) if (u.role === 'Turret') assert.ok(!u.inbound, id + ': a turret can’t walk in')
    assert.equal(new Set(t.units.map((u) => u.name)).size, t.units.length, id)
    return foes.map((u) => u.role).sort().join()
  })
  // There used to be one line-up for each side.
  assert.ok(new Set(lineups).size >= 14, String(new Set(lineups).size))
  const odd = new Set(lineups.flatMap((l) => l.split(',')))
  assert.ok(odd.size >= 14, [...odd].join())
})
