import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { callIn, engage, favour, step, strength } from '../src/battle.ts'
import { ranged } from '../src/tactics.ts'
import { airtime, beats, interrupt, listen, moment, newAirwaves } from '../src/radio.ts'
import { missions, storyDeck } from './fixtures.ts'

beats.range = [
  ['r1', 'The desk', 'TAKE A NUMBER.'],
  ['r2', 'Adair', 'It’s me. I’m the one behind the cabinet.'],
  ['got', 'Adair', 'It was not bad luck. Somebody added it up.'],
  ['r4', 'The desk', 'WE PROCESS FOUR HUNDRED A WEEK, AND EVERY ONE OF THEM WAITED FOR THEIR NUMBER TO COME UP.'],
]
test('lines wait their turn and are said once', () => {
  const g = newGame(), t = storyDeck('ledger', false, g.roster), a = newAirwaves()
  assert.ok(listen(a, 'range', { tactical: t }, 0))
  assert.match(a.line![2], /TAKE A NUMBER/)
  t.round = 2
  assert.ok(!listen(a, 'range', { tactical: t }, 1), 'talked over the last one')
  assert.ok(listen(a, 'range', { tactical: t }, 60))
  assert.match(a.line![1] as string, /Adair/)
  t.carrier = 0
  listen(a, 'range', { tactical: t }, 120)
  assert.match(a.line![2], /not bad luck/)
  assert.ok(listen(a, 'range', { tactical: t }, 180), 'never went quiet')
  assert.equal(a.line, undefined)
  t.round = 4
  listen(a, 'range', { tactical: t }, 240)
  assert.match(a.line![2], /FOUR HUNDRED A WEEK/)
  assert.ok(airtime(a.line![2]) > 8)
})
test('ship moments follow the battle', () => {
  const g = newGame(), b = engage(g, missions.find((m) => m.id === 'gate')!)
  assert.ok(!moment('t5', { battle: b }))
  b.elapsed = 6
  assert.ok(moment('t5', { battle: b }) && !moment('half', { battle: b }) && !moment('one', { battle: b }))
  b.enemies[0].hp = 1
  assert.ok(moment('half', { battle: b }))
  b.enemies[0].hp = 0
  assert.ok(moment('one', { battle: b }) && !moment('half', { battle: b }))
})
test('news that can’t wait goes next, once, even on a job with no script', () => {
  const g = newGame(), t = storyDeck('ledger', false, g.roster), a = newAirwaves()
  interrupt(a, ['lost', 'Too late', 'The last of it goes.'])
  interrupt(a, ['lost', 'Too late', 'The last of it goes.'])
  assert.ok(listen(a, 'watch-1', { tactical: t }, 0))
  assert.equal(a.line![0], 'lost')
  listen(a, 'watch-1', { tactical: t }, 60)
  assert.equal(a.line, undefined)
})
test('a mortar with nobody aiming it is not a warning', () => {
  const t = storyDeck('ledger', false, newGame().roster), by = t.units.find((u) => u.hostile && u.hp)!
  assert.ok(!ranged(t))
  t.mortar = t.units[0].pos
  t.spotter = t.units.indexOf(by)
  assert.ok(ranged(t))
  for (const [key, value] of [['yielded', true], ['suppressed', true], ['hp', 0]] as const) {
    const was = by[key]
    Object.assign(by, { [key]: value })
    assert.ok(!ranged(t), key)
    Object.assign(by, { [key]: was })
  }
})
test('the people you saved each do one thing for you, once', () => {
  const g = newGame(), m = missions.find((m) => m.id === 'muster')!
  const b = engage(g, m)
  b.allies = [8, 8, 8]
  b.callers = ['Lot Nine', 'Nine Lives', 'Kittiwake']
  assert.deepEqual([0, 1, 2].map((i) => favour(b, i)), ['screen', 'ram', 'patch'])
  callIn(b, 0)
  assert.equal(b.called.length, 0, 'not before it starts')
  b.elapsed = 5
  b.hp = b.full - 9
  callIn(b, 2)
  callIn(b, 2)
  assert.equal(b.hp, b.full - 4)
  const e = b.enemies[0], hp = e.hp
  callIn(b, 1)
  assert.equal(hp - e.hp, 5)
  callIn(b, 0)
  assert.equal(b.screen, 0)
  // Straight at the hull that volunteered, not at you.
  Object.assign(e, { big: true, to: 'a0', timer: 0.01 })
  b.enemies.forEach((x) => x !== e && (x.timer = 99))
  const before = b.hp
  b.paused = b.warn = b.lesson = false
  step(b, 0.1, () => 0.99)
  assert.equal(b.hp, before)
  assert.equal(b.allies[0], 8 - strength(b, e, true))
  assert.equal(b.screen, -1)
})
