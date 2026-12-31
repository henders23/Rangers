import test from 'node:test'
import assert from 'node:assert/strict'
import { aim, gunOrder, outcome, step } from '../src/battle.ts'
import { fight, newTale } from '../src/tale.ts'
import { friends } from '../src/missions.ts'
import { afloat, begin, foeOf, holder, odds, send, waiting } from '../src/wing.ts'
import { dice, duel } from './coyotes.ts'
import { mission } from './fixtures.ts'

function battle(id: string, mission = 3) {
  const g = newTale()
  Object.assign(g.tale!, { mission, step: 'home', choice: 'stayed', box: 'opened' })
  return fight(g, id)
}
// You on the first of them and a friend on the second, with nobody to look after.
function facing(ships = 3) {
  const b = battle('tale-escort')
  b.enemies.length = ships
  b.queue = b.queue.filter((i) => i < ships)
  b.aim = undefined
  send(b, -1, 0)
  send(b, 0, 1)
  return b
}
const run = (b: ReturnType<typeof battle>, seconds: number) => {
  b.paused = false
  step(b, seconds, dice(4))
}
test('Nothing happens until the Captain has said who fights who', () => {
  const b = facing()
  run(b, 5)
  gunOrder(b, 0, false)
  assert.equal(b.elapsed, 0)
  assert.equal(b.paired && b.deploying, true)
  // Everybody has somebody, so the button works straight away.
  assert.equal(b.index, 0)
  assert.equal(b.wing[0].foe, 1)
  assert.deepEqual(waiting(b), [2])
  begin(b)
  run(b, 1)
  assert.ok(b.elapsed > 0.9)
})
test('Orders swap pairs and never leave a ship fighting two', () => {
  const b = facing()
  send(b, -1, 1)
  assert.deepEqual([b.index, b.wing[0].foe], [1, 0])
  send(b, 0, 2)
  assert.deepEqual([b.index, b.wing[0].foe, waiting(b)], [1, 2, [0]])
  send(b, 0, 1)
  assert.deepEqual([b.index, b.wing[0].foe], [2, 1])
  for (const i of [0, 1, 2]) assert.ok(holder(b, i) >= -1)
  begin(b)
  send(b, -1, 0)
  assert.equal(foeOf(b, -1), 2, 'and they can’t be changed once it’s started')
})
test('Ships that are waiting don’t shoot, and take their turn', () => {
  const b = battle('tale-ambush', 1)
  begin(b)
  const [first, second] = b.enemies, clock = second.timer
  run(b, 3)
  assert.equal(second.timer, clock)
  first.hp = 1
  first.shield = 0
  b.battery!.d.charges[0] = 1
  gunOrder(b, 0, false)
  run(b, 1)
  assert.equal(first.hp, 0)
  assert.equal(b.index, 1)
  assert.equal(outcome(b), '')
})
test('A friend who wins comes to help, and one who loses hands you her enemy', () => {
  const won = facing(2)
  begin(won)
  won.wing[0].d.them.hull = 1
  won.wing[0].d.them.shields = 0
  for (let i = 0; i < 60 && won.enemies[1].hp; i++) { won.hp = won.full; run(won, 0.5) }
  assert.equal(won.enemies[1].hp, 0)
  assert.equal(won.news?.kind, 'won')
  assert.equal(won.wing[0].foe, -1)
  const before = won.enemies[0].hp + won.enemies[0].shield
  for (let i = 0; i < 20; i++) { won.hp = won.full; run(won, 0.5) }
  assert.ok(won.enemies[0].hp + won.enemies[0].shield < before)

  const lost = facing(2)
  begin(lost)
  lost.wing[0].d.us.hull = 1
  lost.wing[0].d.us.shields = 0
  for (let i = 0; i < 60 && afloat(lost.wing[0]); i++) { lost.hp = lost.full; run(lost, 0.5) }
  assert.equal(lost.news?.kind, 'lost')
  assert.deepEqual(waiting(lost), [1])
})
test('When yours is finished first, you take over from a friend', () => {
  const b = facing(2)
  begin(b)
  run(b, 1)
  b.enemies[0].hp = 1
  b.enemies[0].shield = 0
  b.battery!.d.charges[0] = 1
  gunOrder(b, 0, false)
  run(b, 1)
  assert.equal(b.index, 1)
  assert.equal(b.wing[0].foe, -1)
})
test('Locked guns stay locked when the ship in front of them goes down', () => {
  const b = battle('tale-grid')
  begin(b)
  aim(b, 2)
  for (const gun of [0, 1]) gunOrder(b, gun, true)
  const locks = [...b.battery!.d.locks]
  assert.deepEqual(locks.slice(0, 2), ['Reactor', 'Reactor'])
  b.enemies[0].hp = 1
  b.enemies[0].shield = 0
  b.battery!.d.charges[0] = 1
  run(b, 1)
  assert.equal(b.enemies[0].hp, 0)
  assert.deepEqual(b.battery!.d.locks, locks)
  assert.deepEqual(b.battery!.hosts.slice(0, 2), [b.index, b.index])
})
test('Friends have a fair chance in every fight', () => {
  for (const [id, crew] of Object.entries(friends)) {
    const b = battle(id), n = crew.length
    for (let i = 0; i < n; i++) if (b.wing[i] && b.enemies[i + 1]) assert.ok(odds(b.wing[i], b.enemies[i + 1]) > 0, id)
    assert.ok(crew.every((f) => f.name.length <= 13), 'names fit on the tag')
  }
})
