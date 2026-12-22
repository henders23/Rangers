import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame, resolve, available, prizeBonus } from '../src/campaign.ts'
import { crack, fight } from './captain.ts'
import { aim, armed, backIn, block, canBoard, disembark, embark, engage, evade, find, fire, focus, forecast, hullLeft, locking, outcome, step } from '../src/battle.ts'
import { assign, engineering, maintain, muster, send, strike } from '../src/engineering.ts'
import { boardShip, canSecure, result, act, moves, distance } from '../src/tactics.ts'
const mission = (id: string) => missions.find((x) => x.id === id)!
const prize = mission('prize')
const hit = () => 1

test('Warden: taken alive, frozen fleet, capture and one-time payout', () => {
  const g = newGame()
  const b = engage(g, prize)
  assert.ok(!embark(b))
  assert.ok(b.disable, 'the guns spare the hull from the start')
  fight(b, hit, canBoard)
  assert.ok(canBoard(b))
  assert.ok(b.hp > 0)
  assert.ok(b.enemies[0].stage > 0, 'the shuttle needs a hole to go in by')
  assert.ok(b.paused)
  assert.ok(b.enemies[0].rooms[1].out)
  assert.ok(embark(b))
  assert.ok(!embark(b))
  const before = structuredClone(b)
  step(b, 100, hit)
  fire(b)
  assert.deepEqual(b, before)
  disembark(b, true)
  assert.equal(outcome(b), 'won')
  resolve(g, prize, true, hullLeft(b), b.captured)
  resolve(g, prize, true, hullLeft(b), b.captured)
  assert.equal(g.credits, 1200 + prize.reward + prizeBonus)
  assert.equal(g.day, 2)
  assert.equal(g.hull, 100 - (b.full - b.hp) * block)
  assert.ok(g.log.some((l) => l.includes('Warden captured')))
})
test('guns that are sparing the hull can’t finish her off', () => {
  const b = engage(newGame(), prize)
  b.deployed = true
  const e = b.enemies[0]
  e.timer = 1e6
  e.hp = 2
  for (let i = 0; i < 400; i++) {
    b.paused = false
    b.hp = b.full
    b.ammo = 1
    b.cooldown = 0
    fire(b, 2)
    step(b, 0.25, hit)
  }
  assert.equal(e.hp, 1)
  assert.equal(outcome(b), '')
})
test('a destroyed prize earns nothing and stays available', () => {
  const g = newGame()
  resolve(g, prize, true, 44)
  assert.ok(available(g).includes(prize))
  assert.equal(g.credits, 1200)
})
test('a boarding window needs her guns out, her shields out and a hole in her', () => {
  const b = engage(newGame(), mission('echo'))
  b.paused = false
  b.cooldown = 0
  const [guns, field] = b.enemies[0].rooms
  guns.hp = b.kit.torpedo
  fire(b, 0)
  assert.ok(guns.out && !armed(b.enemies[0]))
  assert.ok(!canBoard(b), 'its shields are still up')
  b.enemies[0].shield = 0
  field.out = true
  assert.ok(!canBoard(b), 'and there’s no way in')
  crack(b)
  assert.ok(canBoard(b))
  assert.ok(embark(b))
  disembark(b, false)
  assert.equal(b.captured, '')
  assert.ok(!canBoard(b))
  assert.equal(fight(b), 'won')
})
test('a boarding party can take only one target in a fleet engagement', () => {
  const b = engage(newGame(), mission('line'))
  b.disable = true
  fight(b, hit, canBoard)
  assert.ok(embark(b))
  focus(b, 1)
  assert.equal(b.index, 0)
  const prior = structuredClone(b)
  disembark(b, true)
  assert.ok(b.enemies[0].captured)
  assert.equal(b.index, 1)
  assert.deepEqual(b.allies, prior.allies)
  assert.equal(b.enemies[1].timer, prior.enemies[1].timer)
  assert.equal(outcome(b), '')
  assert.ok(b.paused)
  b.enemies[1].shield = 0
  b.enemies[1].rooms[0].out = true
  b.enemies[1].stage = 1
  assert.ok(!embark(b))
})
test('crews fix the room they’re in, fires eat the hull, and a second hit starts one', () => {
  const deck = engineering()
  assert.match(strike(deck, 2, false), /damaged/)
  strike(deck, 3, true)
  assert.equal(maintain(deck, 6), 1, 'a fire nobody’s fighting costs a block every six seconds')
  assert.equal(deck.damage[2].remaining, 6, 'nobody’s there')
  assign(deck, 0, 1)
  assert.deepEqual(deck.teams, [1, 0])
  send(deck, 3)
  assert.ok(deck.teams.includes(3))
  maintain(deck, 8)
  assert.equal(deck.damage[3].kind, '')
  strike(deck, 2, false)
  assert.equal(deck.damage[2].kind, 'Fire')
  strike(deck, 0, false)
  assert.equal(muster(deck), 2)
  assert.deepEqual([...deck.teams].sort(), [0, 2])
  strike(deck, 1, true)
  send(deck, 1)
  assert.deepEqual([...deck.teams].sort(), [1, 2], 'they leave the smaller job')
})
test('every entry point is open and connected to the bridge, reactor damage weakens defenders', () => {
  for (const ship of ['machine', 'raider', 'alien'] as const)
    for (const breach of [false, true]) {
      const t = boardShip(ship, false, breach, false)
      assert.equal(t.units[3].hp, 6)
      assert.equal(boardShip(ship, false, breach, true).units[3].hp, 8)
      assert.equal(
        new Set([...t.cover, ...t.units.map((u) => u.pos), t.objective]).size,
        t.cover.length + t.units.length + 1,
      )
      assert.ok(!canSecure(t))
      act(t, 'secure')
      assert.equal(t.units[0].ap, 2)
      const u = t.units[0]
      const reached = new Set([u.pos])
      for (const p of reached) {
        u.pos = p
        moves(t, u).forEach((next) => reached.add(next))
      }
      assert.ok(reached.has(t.objective))
      u.pos = [...reached].find((p) => distance(p, t.objective) === 1)!
      assert.ok(canSecure(t))
      act(t, 'secure')
      assert.equal(u.ap, 1)
      assert.equal(result(t), 'won')
    }
})
test('eliminating defenders alone does not capture the bridge', () => {
  const t = boardShip('machine', false, true, false)
  t.units.slice(3).forEach((u) => (u.hp = 0))
  assert.equal(result(t), '')
  t.units.forEach((u) => (u.hp = 0))
  assert.equal(result(t), 'lost')
})

test('a damaged room runs at half speed and a burning one stops', () => {
  const at = (kind: '' | 'Breach' | 'Fire') => {
    const b = engage(newGame(), mission('echo'))
    b.enemies[0].timer = 1e6
    b.shield = 0
    b.deck.teams = [3, 3]
    for (const d of b.deck.damage.slice(0, 2)) Object.assign(d, { kind, remaining: 99 })
    b.paused = false
    step(b, 3, hit)
    return [b.weapons[0].charge, b.regen]
  }
  const fine = at(''), hurt = at('Breach'), burning = at('Fire')
  for (const i of [0, 1]) {
    assert.ok(Math.abs(hurt[i] - fine[i] / 2) < 1e-6)
    assert.equal(burning[i], 0)
  }
})

test('a returning captain can play the capture contract without resetting any story progress', () => {
  const g = newGame()
  g.completed = ['echo', 'line', 'relay', 'rescue', 'gate']
  g.ending = 'The convoy is home. All fleets share the gate.'
  assert.deepEqual(
    available(g).map((m) => m.id),
    ['prize', 'voices'],
  )
  resolve(g, prize, true, 90, 'Warden')
  assert.equal(g.ending, 'The convoy is home. All fleets share the gate.')
  assert.deepEqual(
    available(g).map((m) => m.id),
    ['voices'],
  )
})

// Everything stops but her, so the sums can be checked.
const range = () => {
  const b = engage(newGame(), mission('echo'))
  b.power = [0, 0, 0]
  b.allies = []
  b.paused = false
  return { b, e: b.enemies[0] }
}
test('a shield stops one point and the rest comes off the hull and breaks the room', () => {
  const { b, e } = range()
  const [guns, field] = e.rooms
  e.timer = 1e6
  b.power = [2, 0, 0]
  aim(b, 1)
  b.weapons[1].charge = 0
  b.weapons[0].charge = 0.999
  e.shield = 1
  const hull = e.hp
  step(b, 0.05, hit)
  assert.deepEqual([e.shield, hull - e.hp, field.max - field.hp, guns.hp], [0, 1, 1, guns.max])
})
test('knocking her shields out drops them, and they stay down until that room’s mended', () => {
  const { b, e } = range()
  e.timer = 1e6
  const field = find(e, 'Shields')!
  field.hp = 1
  b.cooldown = 0
  fire(b, e.rooms.indexOf(field))
  assert.ok(field.out && !e.shield)
  const wait = backIn(e, field)
  step(b, wait - 0.2, hit)
  assert.ok(field.out && !e.shield)
  step(b, 0.4, hit)
  assert.ok(!field.out && field.hp === field.max)
})
test('two ordinary shots, then a heavy one, and what the warning says is what happens', () => {
  const run = (dodge: boolean) => {
    const { b, e } = range()
    b.shield = 1
    b.hp = b.full = 40
    while (locking(b) < 0) step(b, 0.05, hit)
    assert.equal(e.volleys, 2)
    assert.ok(e.big)
    b.shield = 1
    const said = forecast(b, e), before = b.hp
    if (dodge) evade(b)
    step(b, e.timer + 0.04, hit)
    return [said.hull, before - b.hp]
  }
  const [said, lost] = run(false)
  assert.ok(said >= 4)
  assert.equal(lost, said)
  assert.equal(run(true)[1], 0)
})
test('thrusters need a salvo to dodge and time to recharge, less with more power', () => {
  const wait = (engines: number) => {
    const { b, e } = range()
    evade(b)
    assert.equal(b.thrust, 0, 'nothing to dodge')
    b.power = [0, 0, engines]
    Object.assign(e, { big: true, timer: 1, load: 7 })
    evade(b)
    assert.ok(b.dodging)
    step(b, 1.1, hit)
    assert.ok(!b.dodging)
    let t = 0
    e.timer = 1e6
    for (; b.thrust > 0; t += 0.25) step(b, 0.25, hit)
    return t
  }
  assert.ok(wait(3) < wait(1) * 0.6)
})
test('taking her guns out stops a salvo she’s loading, and her crew mend them quicker each time', () => {
  const { b, e } = range()
  const guns = e.rooms[0]
  const silence = () => {
    Object.assign(e, { big: true, timer: 5, load: 7, hp: e.max, braced: 0 })
    Object.assign(guns, { hp: 1, out: false, mend: 0 })
    b.hp = b.full
    b.ammo = 1
    b.cooldown = 0
    fire(b, 0)
    assert.ok(guns.out && !e.big)
    assert.equal(locking(b), -1)
    return backIn(e, guns)
  }
  const first = silence()
  step(b, first - 0.3, hit)
  assert.ok(guns.out)
  step(b, 0.6, hit)
  assert.ok(!guns.out)
  assert.ok(e.big, 'they come back angry')
  assert.ok(silence() < first)
})
test('never two heavy salvos at once', () => {
  const b = engage(newGame(), mission('auction'))
  let seed = 11
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  b.allies = []
  for (let i = 0; i < 4000; i++) {
    b.paused = false
    b.hp = b.full
    b.power = [0, 0, 0]
    b.enemies.forEach((e) => (e.volleys = Math.max(e.volleys, 2)))
    step(b, 0.05, roll)
    assert.ok(b.enemies.filter((e) => e.big).length < 2)
  }
})
test('a capital ship comes apart in stages and burns once her back is broken', () => {
  const b = engage(newGame(), mission('line'))
  const e = b.enemies[0]
  b.allies = []
  e.timer = b.enemies[1].timer = 1e6
  b.power = [0, 0, 0]
  b.paused = false
  const torpedo = () => {
    b.ammo = 1
    b.cooldown = 0
    fire(b, 3)
  }
  e.hp = Math.ceil((e.max * 2) / 3) + 1
  torpedo()
  assert.equal(e.stage, 1)
  assert.deepEqual(b.breaks, ['e0'])
  e.hp = Math.ceil(e.max / 3) + 1
  torpedo()
  assert.equal(e.stage, 2)
  const burning = e.hp
  step(b, 18.1, hit)
  assert.equal(e.hp, burning - 2)
})
test('repaired guns are braced for a while, and a broken engine room burns her', () => {
  const { b, e } = range()
  const guns = e.rooms[0]
  b.hp = b.full = 60
  Object.assign(guns, { hp: guns.max - 1, out: true, mend: 0 })
  step(b, backIn(e, guns) + 0.1, hit)
  assert.ok(!guns.out && e.braced > 0)
  const hull = e.hp
  b.cooldown = 0
  fire(b, 0)
  assert.equal(guns.hp, guns.max, 'the room holds')
  assert.equal(hull - e.hp, b.kit.torpedo, 'the hull doesn’t')
  step(b, e.braced + 0.1, hit)
  b.cooldown = 0
  b.ammo = 1
  fire(b, 0)
  assert.ok(guns.hp < guns.max)

  const other = range(), engine = find(other.e, 'Engines')!
  other.e.timer = 1e6
  Object.assign(engine, { hp: 0, out: true, mend: 0 })
  const before = other.e.hp
  step(other.b, 6.1, hit)
  assert.equal(before - other.e.hp, 2)
  other.b.disable = true
  step(other.b, 3.1, hit)
  assert.equal(before - other.e.hp, 2, 'not if you want to keep her')
})
