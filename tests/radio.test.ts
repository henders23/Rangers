import test from 'node:test'
import assert from 'node:assert/strict'
import { available, missions, newGame } from '../src/campaign.ts'
import { callIn, doubling, engage, favour, salvo, step } from '../src/battle.ts'
import { ranged, storyDeck } from '../src/tactics.ts'
import { airtime, beats, interrupt, listen, moment, newAirwaves } from '../src/radio.ts'
import { reckonings, legacy } from '../src/conduct.ts'

test('every fight in the campaign has somebody on the radio, waiting for something that can happen', () => {
  for (const m of missions) {
    assert.ok(beats[m.id]?.length, m.id + ' is silent')
    const foot = !m.enemies.length || !!m.plan
    for (const [when, , line] of beats[m.id]) {
      assert.match(when, /^(r\d+|t\d+|got(\+\d)?|last|down|half|one|hurt)$/, m.id)
      if (!m.plan) assert.equal(/^(r|got|last|down)/.test(when), foot, m.id + ' ' + when)
      if (when === 'one') assert.ok(m.enemies.length > 1, m.id + ' only ever has one ship')
      assert.ok(line.length < 190, m.id + ' goes on a bit: ' + line)
      assert.doesNotMatch(line, /'|—/)
    }
    assert.equal(new Set(beats[m.id].map((b) => b[0])).size, beats[m.id].length, m.id + ' uses a moment twice')
  }
})
test('lines wait their turn and are said once', () => {
  const g = newGame(), t = storyDeck('ledger', false, g.roster), a = newAirwaves()
  assert.ok(listen(a, 'ledger', { tactical: t }, 0))
  assert.match(a.line![2], /TAKE A NUMBER/)
  t.round = 2
  assert.ok(!listen(a, 'ledger', { tactical: t }, 1), 'talked over the last one')
  assert.ok(listen(a, 'ledger', { tactical: t }, 60))
  assert.match(a.line![1] as string, /Adair/)
  t.carrier = 0
  listen(a, 'ledger', { tactical: t }, 120)
  assert.match(a.line![2], /not bad luck/)
  assert.ok(listen(a, 'ledger', { tactical: t }, 180), 'never went quiet')
  assert.equal(a.line, undefined)
  t.round = 4
  listen(a, 'ledger', { tactical: t }, 240)
  assert.match(a.line![2], /four hundred a week/)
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
test('Vale can go back once she’s read page forty, and not before', () => {
  const g = newGame(), listed = () => available(g).some((m) => m.id === 'levy')
  assert.ok(!listed())
  g.quarters.told.forty = 'orders'
  assert.ok(listed())
  g.completed.push('levy')
  assert.ok(!listed())
  for (const o of reckonings.levy.options) {
    g.conduct.deeds.levy = o.id
    assert.ok(legacy(g).from.includes('levy'), o.id + ' leaves no mark')
  }
  assert.equal(storyDeck('levy', false, g.roster).casualty, 'the signaller')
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
test('the last ship in a fight loads two at once, and only when there’s nobody else', () => {
  const g = newGame(), b = engage(g, missions.find((m) => m.id === 'echo')!), e = b.enemies[0]
  assert.ok(!doubling(b, e), 'too much, too soon')
  e.hp = e.max / 2
  assert.ok(doubling(b, e))
  e.paired = true
  assert.ok(!doubling(b, e), 'never three in a row')
  assert.equal(b.plight?.state, 'waiting')
})
test('the people you saved each do one thing for you, once', () => {
  const g = newGame(), m = missions.find((m) => m.id === 'muster')!
  const b = engage(g, m)
  b.allies = [95, 95, 95]
  b.callers = ['Lot Nine', 'Nine Lives', 'Kittiwake']
  assert.deepEqual([0, 1, 2].map((i) => favour(b, i)), ['screen', 'ram', 'patch'])
  callIn(b, 0)
  assert.equal(b.called.length, 0, 'not before it starts')
  b.elapsed = 5
  b.hp = b.full - 50
  callIn(b, 2)
  callIn(b, 2)
  assert.equal(b.hp, b.full - 20)
  const e = b.enemies[0], hp = e.hp
  callIn(b, 1)
  assert.ok(hp - e.hp >= 44 && hp - e.hp <= 46, String(hp - e.hp))
  callIn(b, 0)
  assert.equal(b.screen, 0)
  // Straight at the hull that volunteered, not at you.
  e.volleys = e.next
  e.timer = 0.01
  b.enemies.forEach((x) => x !== e && (x.timer = 99))
  const before = b.hp
  b.paused = b.warn = b.lesson = false
  step(b, 0.1, () => 0.99)
  assert.equal(b.hp, before)
  assert.equal(b.allies[0], Math.max(0, 95 - salvo(b, e)))
  assert.equal(b.screen, -1)
})
