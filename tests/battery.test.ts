import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame } from '../src/campaign.ts'
import {
  aim,
  canBoard,
  engage,
  focus,
  gunOrder,
  installBattery,
  mendingOurs,
  outcome,
  priority,
  projectBattery,
  step,
} from '../src/battle.ts'
import { stations } from '../src/duel/combat.ts'
import { mark } from '../src/duel/hull.ts'
import { decodeCheckpoint } from '../src/save.ts'

function encounter(id = 'echo') {
  const b = engage(
    newGame(),
    missions.find((m) => m.id === id)!,
  )
  const { d, events } = installBattery(b)
  const run = (seconds: number) => step(b, seconds, () => 0.73)
  return { b, d, events, run }
}

test('Campaign batteries wait for orders and pause rounds in flight', () => {
  const { b, d, run, events } = encounter()
  const e = b.enemies[0]
  b.paused = false
  run(3)
  assert.equal(events.length, 0)
  aim(b, 1)
  gunOrder(b, 1, false)
  run(0.2)
  b.paused = true
  const left = d.shots[0].left
  run(10)
  assert.equal(d.shots[0].left, left)
  assert.equal(e.shield, e.cap)
  b.paused = false
  run(0.4)
  assert.equal(e.shield, 0)
  assert.equal(e.hp, e.max)
  gunOrder(b, 0, false)
  run(0.6)
  assert.equal(e.hp, e.max - 5)
  assert.equal(events.at(-1)?.breach, true)
  assert.equal(events.at(-1)?.shot.target, 'Shields')
})

test('Two contacts, independent locks and a manual aim do not redirect each other', () => {
  const { b, d, run, events } = encounter('line')
  b.allies = []
  aim(b, 2)
  gunOrder(b, 1, true)
  run(0.2)
  focus(b, 1)
  aim(b, 0)
  gunOrder(b, 0, true)
  aim(b, 3)
  run(2.5)
  assert.equal(b.index, 1)
  assert.equal(d.target, 'Bridge')
  assert.deepEqual(d.locks.slice(0, 2), ['Weapons', 'Reactor'])
  assert.deepEqual(
    events.filter((e) => e.type === 'impact').map((e) => [e.shot.contact, e.shot.target]),
    [
      [0, 'Reactor'],
      [1, 'Weapons'],
    ],
  )
  assert.deepEqual(
    b.enemies.map((e) => e.shield),
    [0, 0],
  )
  gunOrder(b, 1, true)
  run(3)
  assert.equal(d.locks[1], null)
  assert.equal(events.filter((e) => e.type === 'shot' && !e.shot.enemy && e.shot.slot === 1).length, 1)
})

test('Missiles spend one round and punch through shields, ion jams end', () => {
  const { b, d, run } = encounter()
  const e = b.enemies[0]
  const ammo = b.ammo
  b.cooldown = 0
  gunOrder(b, 2, false)
  gunOrder(b, 2, false)
  run(0.6)
  assert.equal(b.ammo, ammo - 1)
  assert.equal(e.shield, e.cap)
  assert.equal(e.hp, e.max - b.kit.torpedo)
  d.charges[3] = 1
  gunOrder(b, 3, false)
  run(0.6)
  assert.ok(e.rooms[0].jam > 4)
  run(5.1)
  assert.equal(e.rooms[0].jam, 0)
})

test('A capture contract can reach a paused boarding window with the four weapons', () => {
  const { b, run } = encounter('prize')
  priority(b, 0)
  for (let i = 0; i < 4; i++) gunOrder(b, i, true)
  for (let t = 0; t < 1200 && !canBoard(b) && !outcome(b); t++) {
    if (b.enemies[0].rooms[0].out && b.battery!.d.locks[0] === 'Weapons') {
      aim(b, 1)
      for (let i = 0; i < 4; i++) {
        if (b.battery!.d.locks[i]) gunOrder(b, i, true)
        gunOrder(b, i, true)
      }
    }
    b.paused = false
    run(0.1)
  }
  assert.ok(canBoard(b))
  assert.ok(b.paused)
  assert.ok(b.enemies[0].hp > 0)
})

test('An enemy heavy hit disables a system and its repair restores the battery', () => {
  const { b, run, events } = encounter()
  Object.assign(b.enemies[0], { big: true, timer: 1, room: 0, to: 'p' })
  b.paused = false
  run(1.1)
  assert.equal(projectBattery(b).us.parts.Weapons.hp, 0)
  assert.equal(events.at(-1)?.disabled, true)
  const ammo = b.ammo
  b.cooldown = 0
  gunOrder(b, 2, false)
  assert.equal(b.ammo, ammo)
  b.enemies[0].timer = 100
  priority(b, 0)
  run(8.1)
  assert.equal(projectBattery(b).us.parts.Weapons.hp, 3)
})

test('Kestrel 9 scars survive station checkpoints and older saves get clean plates', () => {
  const g = newGame()
  mark(g.plates, 0, 'Bridge', 2)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g))?.plates, g.plates)
  assert.deepEqual(decodeCheckpoint(JSON.stringify({ ...g, plates: undefined }))?.plates, [])
})

test('the system that says “Send crew” is the one that needs it, and clicking it mends it', () => {
  const { b } = encounter()
  b.deck.teams = [1, 2]
  Object.assign(b.deck.damage[0], { kind: 'Fire', remaining: 8 })
  assert.deepEqual(stations.map((k) => mendingOurs(b, k)), ['Send crew', '', '', ''])
  priority(b, stations.indexOf('Weapons'))
  assert.equal(mendingOurs(b, 'Weapons'), 'Fixing 0%')
  b.deck.damage[0].remaining = 2
  assert.equal(mendingOurs(b, 'Weapons'), 'Fixing 75%')
})
