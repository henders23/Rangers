import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ActionCamera } from '../src/actionCamera.ts'
import { Interior } from '../src/interior.ts'
import { pose, sequence } from '../src/playback.ts'
import { newRoster } from '../src/roster.ts'
import { collapse, reloadCycle } from '../src/soldierMotion.ts'
import { act, deploy, endTurn, simulation, updateSight, type Cue } from '../src/tactics.ts'

function firingLane() {
  const t = deploy(false, false)
  t.walls = t.cover = []
  t.units[0].pos = 9
  t.units[3].pos = 13
  t.units[4].hp = t.units[5].hp = 0
  return t
}

test('peek direction follows the shoulder clear of cover and returns to the same tile', () => {
  const t = firingLane()
  act(t, 'shoot', 3, () => 0)
  for (const cinematic of [false, true]) {
    const track = sequence(t.cues, cinematic)
    for (const [tile, lean] of [[1, -1], [17, 1], [10, 0.48], [11, 0]]) {
      t.cover = [tile]
      const start = pose(t, 0, track, 0)
      const aim = pose(t, 0, track, track.duration * 0.32)
      const end = pose(t, 0, track, track.duration)
      assert.equal(Math.abs(start.lean), 0)
      assert.equal(aim.lean, lean)
      assert.equal(end.lean, 0)
      assert.equal(end.crouch, start.crouch)
      assert.deepEqual([aim.x, aim.z], [start.x, start.z])
    }
  }
})

test('third volley reloads even on a miss and spends exactly one AP per shot', () => {
  const t = firingLane()
  let rolls = 0
  t.units[0].ap = 6
  for (let i = 0; i < 3; i++) act(t, 'shoot', 3, () => { rolls++; return 0.999 })
  assert.equal(t.units[0].ap, 3)
  assert.equal(rolls, 3)
  assert.deepEqual(t.cues.map(c => c.kind), ['fire', 'fire', 'fire', 'reload'])
  assert.equal(t.units[3].hp, t.units[3].max)
  assert.equal(pose(t, 3, sequence(t.cues), 160).hit, 0)
  const state = structuredClone(t)
  const film = new ActionCamera(t, t.cues)
  const { start, length } = film.track.clips[3]
  for (const phase of [0, 0.21, 0.49, 0.71, 0.96]) {
    const time = start + length * phase
    const shot = film.sample(t, time, 16 / 9)!
    assert.equal(shot.beat, 'Reload')
    assert.equal(shot.outcome, phase > 0.72 ? 'Ready' : '')
    const p = pose(t, 0, film.track, time)
    assert.ok(Math.abs(p.reloadTime - phase) < 1e-6)
    assert.equal(p.kick, 0)
    assert.ok(film.camera.matrixWorld.elements.every(Number.isFinite))
  }
  assert.deepEqual(t, state)
  assert.equal(reloadCycle(0.49).reach, 1)
  assert.equal(reloadCycle(0.71).seat, 1)
  assert.deepEqual(reloadCycle(1), reloadCycle(-1))
})

test('overwatch reloads after the shot, except when it eliminates the last opponent', () => {
  for (const lethal of [false, true]) {
    const t = firingLane()
    t.units[0].pos = 8
    t.units[0].volleys = 2
    t.units[3].hp = lethal ? 4 : 10
    act(t, 'watch')
    endTurn(t, () => 0)
    const i = t.cues.findIndex(c => c.kind === 'fire' && c.reaction)
    assert.ok(i >= 0)
    assert.equal(t.cues[i + 1]?.kind === 'reload', !lethal)
    assert.ok(!t.cues.some(c => c.kind === 'reload' && c.actor === 3))
  }
})

test('suppression makes the target duck without a damage reaction', () => {
  const t = simulation('human', false, newRoster())
  t.units[0].volleys = 2
  act(t, 'suppress', 3)
  assert.deepEqual(t.cues.map(c => c.kind), ['fire', 'reload'])
  const track = sequence(t.cues)
  const p = pose(t, 3, track, track.clips[0].length * 0.6)
  assert.equal(p.hit, 0)
  assert.equal(p.flinch, 1)
  assert.equal(p.crouch, 1)
})

test('a finishing strike connects at impact, then buckles the knees and rolls the torso', () => {
  const t = simulation('human', false, newRoster())
  t.units[0].volleys = 2
  t.units[3].pos = t.units[0].pos + 1
  t.units[3].hp = 4
  updateSight(t)
  act(t, 'melee', 3)
  assert.equal(t.units[0].volleys, 2)
  assert.equal(t.units[3].hp, 0)
  const film = new ActionCamera(t, t.cues)
  const track = film.track
  const at = (i: number, phase: number) => pose(t, i, track, track.duration * phase)
  assert.equal(at(0, 0.23).wind, 1)
  assert.equal(at(0, 0.46).lunge, 1)
  assert.equal(at(3, 0.45).hit, 0)
  assert.ok(at(3, 0.55).hit > 0.9)
  assert.equal(film.sample(t, track.duration * 0.55, 4 / 3)?.beat, 'Finishing strike')
  const start = collapse(at(3, 0.59).fall)
  assert.ok(start.buckle > 0 && start.roll === 0)
  assert.ok(collapse(at(3, 0.98).fall).roll > 0.95)
  assert.equal(at(3, 1).fall, 1)
})

test('a heavy Ranger cycles the magazine without invalid instance transforms', () => {
  const roster = newRoster()
  roster.slots = [3, 4, 5]
  roster.members[3].gear = 1
  const t = simulation('human', false, roster)
  const cue: Cue = { kind: 'reload', from: t.units[0].pos, to: t.units[3].pos, actor: 0 }
  const track = sequence([cue], true)
  const interior = new Interior()
  const stage = new T.Group()
  interior.mount(stage, t, 'vanguard', false, true)
  interior.film(t, false)
  for (const phase of [0, 0.21, 0.42, 0.56, 0.71, 0.85, 1]) {
    const muzzle = interior.closeup(t, track, phase * track.duration, 0)
    assert.ok(muzzle.toArray().every(Number.isFinite))
    stage.traverse(o => {
      if (!(o instanceof T.InstancedMesh)) return
      assert.ok(o.count <= o.instanceMatrix.count)
      assert.ok(o.instanceMatrix.array.every(Number.isFinite))
    })
  }
})
