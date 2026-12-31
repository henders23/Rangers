import { firstRecruit } from '../src/recruits.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ActionCamera } from '../src/actionCamera.ts'
import { Interior } from '../src/interior.ts'
import { pose, sequence, tileX } from '../src/playback.ts'
import { bodyScale, bone, firingCycle, legPose, weapons } from '../src/soldierMotion.ts'
import { equipment, newRoster, profiles } from '../src/roster.ts'
import { act, deploy, type Cue } from '../src/tactics.ts'

test('each boot plants for its contact interval, clears the floor and swings forward', () => {
  for (const side of [-1, 1]) {
    let peak = 0
    for (let i = 0; i < 1000; i++) {
      const phase = i / 1000
      const hip = 0.415 - 0.014 * Math.cos(4 * Math.PI * (phase - 0.16))
      const { thigh, knee, ankle } = legPose(side, phase, 1, 0, hip)
      const pitch = thigh + knee + ankle
      const height = hip - bone * (Math.cos(thigh) + Math.cos(thigh + knee))
      const sole = height - 0.061 * Math.cos(pitch)
      assert.ok(sole - Math.max(0.131 * Math.sin(pitch), -0.075 * Math.sin(pitch)) > -1e-8)
      const cycle = (phase + (side === 1 ? 0.5 : 0)) % 1
      if (cycle <= 0.32) {
        const reach = -bone * (Math.sin(thigh) + Math.sin(thigh + knee))
        assert.ok(Math.abs(sole) < 1e-8)
        assert.ok(Math.abs(reach * bodyScale + cycle - 0.16) < 1e-8)
      }
      peak = Math.max(peak, sole)
    }
    assert.ok(peak > 0.12)
  }
})

test('a Ranger arrives in cover, rises for a single shot and returns to cover', () => {
  const t = deploy(false, false)
  t.cover = [2]
  t.walls = []
  act(t, 'move', 10)
  const path = sequence(t.cues.splice(0), true)
  assert.equal(pose(t, 0, path, 0).crouch, 0)
  assert.equal(pose(t, 0, path, path.duration / 2).run, 1)
  assert.ok(pose(t, 0, path, path.duration).crouch > 0.8)
  t.units[3].pos = 13
  act(t, 'shoot', 3, () => 0)
  const state = structuredClone(t)
  const film = new ActionCamera(t, t.cues)
  assert.equal(film.track.clips.length, 1)
  const fire = pose(t, 0, film.track, film.track.duration * 0.29)
  assert.equal(fire.crouch, 0)
  assert.equal(fire.shot.aim, 1)
  assert.ok(pose(t, 0, film.track, film.track.duration).crouch > 0.8)
  assert.deepEqual(t, state)
})

test('specialists have distinct recoil, no recoil before firing and a complete recovery', () => {
  assert.equal(weapons.length, firstRecruit + equipment.gun.length - 1, 'one each, one for each gun you can buy, and anybody hired shoots like whoever does the same work')
  const impulses = new Set()
  for (const [id, weapon] of weapons.entries()) {
    assert.equal(firingCycle(id, 0.28).kick, 0)
    impulses.add(weapon.recoil * firingCycle(id, 0.345).kick)
    assert.equal(firingCycle(id, 1).kick, 0)
    assert.equal(firingCycle(id, 1).aim, 0)
  }
  assert.equal(impulses.size, weapons.length)
})

test('each weapon and kit animates from a finite muzzle within the instance budget', () => {
  for (const slots of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]]) {
    for (const gear of [0, 1, 2, 3]) {
      const roster = newRoster()
      roster.slots = slots
      for (const id of slots) roster.members[id].gear = gear
      const t = deploy(false, false, roster)
      const scene = new T.Group()
      const interior = new Interior()
      interior.mount(scene, t, 'vanguard', false, true)
      interior.film(t, false)
      for (const [actor, id] of slots.entries()) {
        const from = t.units[actor].pos
        const cue: Cue = { kind: 'fire', from, to: from + 4, actor, target: 3, hit: true, down: false }
        const film = new ActionCamera(t, [cue])
        assert.equal(film.sample(t, 0, 16 / 9)?.beat, weapons[id].name)
        for (const phase of [0, 0.29, 0.345, 0.6, 1]) {
          const muzzle = interior.closeup(t, film.track, film.track.duration * phase, actor)
          assert.ok(muzzle.toArray().every(Number.isFinite))
          assert.ok(muzzle.x > tileX(from))
        }
      }
      scene.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) {
          assert.ok(obj.count <= obj.instanceMatrix.count)
          assert.ok(obj.instanceMatrix.array.every(Number.isFinite))
        }
      })
    }
  }
})
