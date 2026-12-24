import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { ActionCamera } from '../src/actionCamera.ts'
import { blastPlan } from '../src/blast.ts'
import { plans, type Site } from '../src/battlefield.ts'
import { Interior } from '../src/interior.ts'
import { pose, sequence } from '../src/playback.ts'
import { newRoster } from '../src/roster.ts'
import {
  act, canStrike, canSuppress, canThrow, chance, deploy, distance, endTurn, expand, flanked, meleePower, result, spotted, updateSight,
} from '../src/tactics.ts'
import { extraction } from './fixtures.ts'

function fieldGame(site: Site = 'hangar') {
  const t = deploy(false, false)
  expand(t, site)
  return t
}

test('one grenade per Ranger, invalid throws are free and an incapacitated carrier drops the engineer', () => {
  const t = extraction(false, newRoster())
  expand(t, 'station')
  const u = t.units[0]
  t.carrier = u.id
  t.objective = t.exit
  u.hp = 4
  for (const p of [52, 53, 191, -1, 192]) {
    assert.ok(!canThrow(t, p))
    act(t, 'grenade', p)
  }
  assert.equal(u.ap, 2)
  assert.ok(u.grenade && canThrow(t, 50))
  act(t, 'grenade', 50)
  assert.equal(u.hp, 0)
  assert.equal(u.ap, 0)
  assert.equal(u.kills, 0)
  assert.equal(t.carrier, -1)
  assert.equal(t.objective, u.pos)
  assert.equal(t.selected, 1)
  assert.ok(!u.grenade && t.units[1].grenade)
})

test('blast preview matches chained damage, including friendly fire and destroyed terrain', () => {
  const t = fieldGame('lab')
  const u = t.units[0]
  const v = t.units[3]
  v.pos = 35
  t.units[1].pos = 1
  updateSight(t)
  const before = t.units[1].hp
  const walls = t.walls.slice()
  const plan = blastPlan(t, 34, true)
  assert.equal(plan.waves.length, 3)
  assert.equal(plan.damage.get(35), 14)
  assert.equal(plan.damage.get(1), 5)
  assert.equal(u.ap, 2)
  assert.equal(t.field!.broken.length, 0)
  act(t, 'grenade', 34)
  assert.equal(v.hp, 0)
  assert.equal(u.kills, 1)
  assert.equal(u.ap, 1)
  assert.equal(t.units[1].hp, before - 5)
  assert.ok(!t.cover.includes(18) && !t.cover.includes(19))
  assert.deepEqual(t.walls, walls)
  assert.deepEqual(t.field!.tanks, [103])
  assert.equal(t.cues.length, 3)
  act(t, 'grenade', 35)
  assert.equal(u.ap, 1)
  endTurn(t, () => 1)
  assert.ok(!u.grenade)
})

test('shooting a tank chains once per tank, preserves grenades and cannot be repeated', () => {
  const t = fieldGame('lab')
  const u = t.units[0]
  act(t, 'break', 18)
  assert.equal(t.cues.length, 2)
  assert.equal(u.ap, 1)
  assert.ok(u.grenade)
  act(t, 'break', 19)
  assert.equal(u.ap, 1)
  assert.deepEqual(t.field!.broken, [18, 19])
})

test('blasts stop at closed doors, solid corners and the edge of a row', () => {
  const t = fieldGame('station')
  assert.ok(!blastPlan(t, 19, true).damage.has(20))
  assert.ok(!blastPlan(t, 15, true).damage.has(16))
  t.walls = [34, 49]
  const plan = blastPlan(t, 33, true)
  assert.ok(!plan.damage.has(50))
  assert.ok(!plan.damage.has(34))
  assert.ok(plan.damage.has(32))
  assert.equal(blastPlan(t, 34, true).damage.size, 0)
})

test('flanking bypasses a shielded side but preserves brace and uses the real board stride', () => {
  const t = fieldGame()
  const [u, , , v] = t.units
  // On their own, so nobody's adding crossfire.
  t.units[1].hp = t.units[2].hp = 0
  t.cover = [84]
  t.walls = []
  v.pos = 85
  u.pos = 81
  const protectedChance = chance(t, u, v)
  assert.ok(!flanked(t, u.pos, v.pos))
  u.pos = 21
  assert.ok(flanked(t, u.pos, v.pos))
  assert.equal(chance(t, u, v), protectedChance + 35)
  v.guard = true
  assert.equal(chance(t, u, v), protectedChance + 10)
  t.cover = [79]
  assert.ok(!flanked(t, 82, 80))
})

test('suppression prevents movement for one enemy phase, cannot stack and reduces aim', () => {
  const t = fieldGame()
  const [u, , , enemy] = t.units
  enemy.role = 'Sentinel'
  enemy.range = 6
  enemy.speed = 3
  const p = enemy.pos
  const base = chance(t, enemy, u)
  assert.ok(canSuppress(t, enemy))
  act(t, 'suppress', 3)
  assert.ok(!canSuppress(t, enemy))
  assert.equal(enemy.hp, enemy.max)
  assert.equal(chance(t, enemy, u), base - 35)
  act(t, 'suppress', 3)
  assert.equal(u.ap, 1)
  endTurn(t, () => 1)
  assert.equal(enemy.pos, p)
  assert.ok(!enemy.suppressed)
  assert.equal(chance(t, enemy, u), base)
})

test('hunters close to melee, marksmen keep range and pinned hunters cannot strike', () => {
  const t = fieldGame()
  const [u, , , hunter, marksman, sentinel] = t.units
  assert.equal(sentinel.role, 'Sentinel')
  assert.ok(!canStrike(t, hunter))
  act(t, 'melee', 3)
  assert.equal(u.ap, 2)
  endTurn(t, () => 1)
  assert.equal(distance(hunter.pos, u.pos, t.field), 1)
  assert.equal(u.hp, u.max - hunter.power)
  assert.ok(distance(marksman.pos, t.units[1].pos, t.field) >= 5)
  assert.ok(canStrike(t, hunter))
  act(t, 'suppress', 3)
  const hp = u.hp
  endTurn(t, () => 1)
  assert.equal(u.hp, hp)
  act(t, 'melee', 3, () => 1)
  assert.equal(hunter.hp, hunter.max - meleePower(u))
  assert.equal(u.ap, 1)
})

test('hidden enemies are never valid melee or suppression targets', () => {
  const t = fieldGame('wreck')
  for (const i of [3, 4, 5]) {
    assert.ok(!spotted(t, t.units[i].pos))
    act(t, 'suppress', i)
    act(t, 'melee', i)
  }
  assert.equal(t.units[0].ap, 2)
  assert.equal(t.cues.length, 0)
})

test('grenade and chain reaction playback uses one cue per wave and no simulated damage on replay', () => {
  const t = fieldGame('lab')
  const stage = new T.Group()
  const interior = new Interior()
  interior.mount(stage, t, 'alien', false, true)
  t.units[3].pos = 35
  updateSight(t)
  act(t, 'grenade', 34)
  const film = new ActionCamera(t, t.cues)
  const saved = t.units.map((v) => v.hp)
  interior.film(t, false)
  assert.equal(film.track.clips.length, 3)
  assert.ok(pose(t, 3, film.track, 0).alive && !pose(t, 3, film.track, 0).fall)
  assert.equal(pose(t, 3, film.track, film.track.duration).fall, 1)
  for (const c of film.track.clips) {
    for (const f of [0.05, 0.4, 0.7, 0.95]) {
      const time = c.start + c.length * f
      const sample = film.sample(t, time, 16 / 9)
      assert.equal(sample?.cue.kind, 'blast')
      assert.ok(film.camera.matrixWorld.elements.every(Number.isFinite))
      interior.closeup(t, film.track, time, c.cue.actor)
      stage.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) assert.ok(obj.instanceMatrix.array.every(Number.isFinite))
      })
    }
  }
  assert.deepEqual(t.units.map((v) => v.hp), saved)
})

test('each battlefield has volatile low cover and melee always returns the actor to its tile', () => {
  for (const site of Object.keys(plans) as Site[]) {
    const t = fieldGame(site)
    assert.ok(t.field!.tanks.length >= 2)
    assert.ok(t.field!.tanks.every((p) => t.cover.includes(p) && !t.walls.includes(p)))
    t.units[3].pos = t.units[0].pos + 1
    updateSight(t)
    act(t, 'melee', 3)
    const track = sequence(t.cues)
    assert.ok(pose(t, 0, track, 0.46 * track.duration).lunge > 0.9)
    assert.equal(pose(t, 0, track, track.duration).lunge, 0)
  }
})

test('Lifeline can be completed through the breach made by two ruptured fuel tanks', () => {
  const t = extraction(false, newRoster())
  expand(t, 'station')
  const nextRound = () => {
    endTurn(t, () => 0.75)
    t.selected = 1
  }
  t.selected = 1
  act(t, 'break', 88)
  assert.ok(!t.cover.includes(88) && !t.cover.includes(89))
  assert.equal(t.units[3].hp, 2)
  act(t, 'shoot', 3, () => 0.75)
  nextRound()
  act(t, 'move', 85)
  act(t, 'move', 89)
  nextRound()
  act(t, 'move', 91)
  act(t, 'open', 92)
  nextRound()
  act(t, 'move', 95)
  act(t, 'secure')
  assert.equal(t.carrier, t.units[1].id)
  nextRound()
  act(t, 'move', 91)
  act(t, 'move', 87)
  nextRound()
  act(t, 'move', 83)
  act(t, 'move', 96)
  nextRound()
  act(t, 'secure')
  assert.equal(result(t), 'won')
})

test('an enemy who can walk round your cover does, instead of shooting at it', () => {
  const t = fieldGame()
  const [u, , , v] = t.units
  for (const x of t.units) if (x !== u && x !== v) x.hp = Number(x.inbound = false)
  t.cover = [84]
  t.walls = []
  u.pos = 85
  v.pos = 81
  v.alert = true
  assert.ok(!flanked(t, v.pos, u.pos))
  const before = chance(t, v, u)
  endTurn(t, () => 0.999)
  assert.ok(flanked(t, v.pos, u.pos), 'stayed in front of the cover, at ' + v.pos)
  assert.ok(chance(t, v, u) > before)
})
