import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { fieldCells, fieldHeight, fieldWidth, heightAt, plans, type Site } from '../src/battlefield.ts'
import { Interior } from '../src/interior.ts'
import { pose, sequence, tileX, tileZ } from '../src/playback.ts'
import { newRoster } from '../src/roster.ts'
import {
  act, boardShip, canBreak, canOpen, chance, covered, deploy, distance, endTurn, expand, moves, result, spotted, updateSight, visible,
} from '../src/tactics.ts'
import { TacticalCamera, views } from '../src/tacticalCamera.ts'
import { extraction, storyDeck } from './fixtures.ts'

const sites = Object.keys(plans) as Site[]

test('all field variants connect the insertions, targets and airlock through usable doors', () => {
  for (const site of sites) {
    const rows = plans[site].rows
    assert.equal(rows.length, fieldHeight)
    assert.ok(rows.every((r) => r.length === fieldWidth))
    for (let seed = 0; seed < 32; seed++) {
      const t = storyDeck('signal', false, newRoster())
      t.landSeed = seed
      t.objective = 1
      if (site === 'wreck') t.recorder = 1
      expand(t, site)
      const field = t.field!
      const starts = t.units.map((u) => u.pos)
      assert.equal(new Set(starts).size, starts.length)
      assert.ok(field.raised.length && field.doors.length)
      const blocked = new Set(t.cover.filter((p) => !field.doors.includes(p)))
      const seen = new Set([t.exit])
      for (const p of seen)
        for (const q of [p - 1, p + 1, p - fieldWidth, p + fieldWidth])
          if (fieldCells.includes(q) && distance(p, q, field) === 1 && !blocked.has(q)) seen.add(q)
      assert.equal(seen.size + blocked.size, fieldCells.length)
      assert.ok([...starts, t.objective, ...field.doors, ...field.raised].every((p) => seen.has(p)))
      if (site === 'wreck') assert.ok(seen.has(t.recorder) && t.recorder !== t.objective)
    }
  }
})

test('closed shutters stop movement, sight and fire until opened from the adjacent tile', () => {
  const t = deploy(false, false)
  expand(t, 'station')
  const u = t.units[0]
  const enemy = t.units[3]
  const door = t.field!.doors[0]
  act(t, 'open', door)
  assert.equal(u.ap, 2)
  u.pos = door - 1
  enemy.pos = door + 1
  updateSight(t)
  assert.ok(!visible(t, u.pos, enemy.pos) && !spotted(t, enemy.pos))
  assert.ok(!pose(t, 3, sequence([]), 0).alive)
  assert.equal(chance(t, u, enemy), 0)
  assert.ok(!moves(t, u).includes(door))
  assert.ok(canOpen(t, door) && !canBreak(t, door))
  act(t, 'shoot', 3)
  assert.equal(u.ap, 2)
  act(t, 'open', door)
  assert.equal(u.ap, 1)
  assert.ok(spotted(t, enemy.pos) && pose(t, 3, sequence([]), 0).alive)
  assert.ok(moves(t, u).includes(door) && chance(t, u, enemy) > 0)
  act(t, 'open', door)
  assert.equal(u.ap, 1)
})

test('demolition removes only low cover within sight and range, once', () => {
  const t = deploy(false, false)
  expand(t, 'hangar')
  const u = t.units[0]
  assert.ok(covered(t, 33))
  assert.ok(!moves(t, u).includes(34))
  act(t, 'break', t.walls[0])
  act(t, 'break', 157)
  assert.equal(u.ap, 2)
  act(t, 'break', 34)
  assert.ok(!covered(t, 33))
  assert.ok(moves(t, u).includes(34))
  act(t, 'break', 34)
  assert.equal(u.ap, 1)
  assert.deepEqual(t.field!.broken, [34])
})

test('climbing a platform lifts the model and gives twelve points of downhill aim', () => {
  const t = deploy(false, false)
  expand(t, 'hangar')
  const u = t.units[0]
  u.pos = 35
  updateSight(t)
  act(t, 'move', 19)
  const path = sequence(t.cues)
  const half = pose(t, 0, path, path.duration / 2).y
  assert.ok(half > 0 && half < heightAt(t.field, 19))
  assert.equal(pose(t, 0, path, path.duration).y, heightAt(t.field, 19))
  const enemy = t.units[3]
  enemy.guard = true
  const boosted = chance(t, u, enemy)
  t.field!.raised = []
  assert.equal(boosted - chance(t, u, enemy), 12)
})

test('an unobserved sentry holds position without leaking a cue', () => {
  const t = deploy(false, false)
  expand(t, 'wreck')
  const positions = t.units.slice(3).map((u) => u.pos)
  assert.ok(positions.every((p) => !spotted(t, p)))
  endTurn(t)
  assert.deepEqual(t.units.slice(3).map((u) => u.pos), positions)
  assert.equal(t.cues.length, 0)
})

test('breach, extraction and two-stage recorder missions retain their rules on the new maps', () => {
  const boarded = boardShip('alien', false, true, false)
  expand(boarded, 'lab', true)
  assert.ok(boarded.units.slice(0, 3).every((u) => u.pos % fieldWidth === 0 && !boarded.cover.includes(u.pos)))
  assert.ok(boarded.units.slice(3).every((u) => u.max === 6))
  const rescue = extraction(false, newRoster())
  expand(rescue, 'station')
  rescue.units[0].pos = rescue.objective
  act(rescue, 'secure')
  assert.equal(rescue.objective, rescue.exit)
  rescue.units[0].pos = rescue.exit
  act(rescue, 'secure')
  assert.equal(result(rescue), 'won')
  const wreck = deploy(false, false)
  wreck.derelict = true
  wreck.recorder = 38
  wreck.objective = 11
  expand(wreck, 'wreck')
  const recorder = wreck.recorder
  wreck.units[0].pos = wreck.objective
  act(wreck, 'secure')
  assert.equal(wreck.objective, recorder)
  assert.equal(result(wreck), '')
  wreck.units[0].pos = recorder
  act(wreck, 'secure')
  assert.equal(result(wreck), 'won')
})

test('a squad can clear a hangar, open the bridge and capture a raider through ordinary actions', () => {
  const t = boardShip('raider', false, false, true)
  expand(t, 'hangar')
  // Only the starting fire team matters here. Reinforcements have their own test.
  t.units = t.units.slice(0, 6)
  t.units.slice(3).forEach((u) => (u.hp = u.max = 8))
  for (const drone of [3, 4, 5]) {
    act(t, 'shoot', drone, () => 0)
    act(t, 'shoot', drone, () => 0)
  }
  assert.equal(result(t), '')
  endTurn(t)
  t.selected = 1
  act(t, 'move', 85)
  act(t, 'move', 88)
  endTurn(t)
  t.selected = 1
  act(t, 'open', 89)
  act(t, 'move', 92)
  endTurn(t)
  t.selected = 1
  act(t, 'move', 94)
  act(t, 'secure')
  assert.equal(result(t), 'won')
})

test('all environments fit the scene budget and keep movement targets clear of raised actors', () => {
  const rig = new TacticalCamera()
  const interior = new Interior()
  const stage = new T.Group()
  for (const site of sites) {
    const t = storyDeck('signal', true, newRoster())
    if (site === 'outpost') t.terrain = 1
    expand(t, site)
    for (const light of [false, true]) {
      interior.mount(stage, t, 'alien', light, false)
      interior.film(t, light)
      stage.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) {
          assert.ok(obj.count <= obj.instanceMatrix.count)
          assert.ok(obj.instanceMatrix.array.every(Number.isFinite))
        }
      })
    }
    rig.field = t.field
    for (const view of views)
      for (const turn of [0, 1, 2, 3]) {
        rig.rotation = turn
        rig.frame(view)
        const points = fieldCells.map((p) =>
          rig.project(tileX(p, t.field), heightAt(t.field, p), tileZ(p, t.field)))
        assert.ok(points.every(({ x, y }) => x > 0 && x < 100 && y > 0 && y < 100))
        for (const p of t.field!.raised) {
          const box = Object.fromEntries(rig.tileStyle(p, true).split(';').map((pair) => {
            const [key, value] = pair.split(':')
            return [key, parseFloat(value)]
          }))
          for (const q of fieldCells) {
            if (p === q) continue
            const dx = Math.abs(points[q].x - box.left)
            const dy = (box.top - points[q].y) / box.height
            assert.ok(dx > box.width / 2 || dy > 0.82 || dy < -0.18)
          }
        }
      }
  }
})
