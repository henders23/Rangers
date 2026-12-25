import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { ActionCamera, Gunfire } from '../src/actionCamera.ts'
import { Interior } from '../src/interior.ts'
import { longest, pose, sequence, tileX, tileZ } from '../src/playback.ts'
import { parseOptions } from '../src/preferences.ts'
import { act, deploy, endTurn, type Cue } from '../src/tactics.ts'

test('legacy camera preferences enable cinematics and explicit opt-out persists', () => {
  assert.equal(parseOptions('{"view":"Overhead"}').cinema, true)
  assert.equal(parseOptions('{"cinema":false}').cinema, false)
  assert.equal(parseOptions('{"cinema":false}').view, 'Tactical')
  assert.equal(parseOptions('{"still":true}').still, true)
})

test('a tracking shot follows the route through a corner without changing the move', () => {
  const t = deploy(true, false)
  act(t, 'move', 17)
  const after = structuredClone(t)
  const film = new ActionCamera(t, t.cues)
  assert.ok(film.track.duration > sequence(t.cues).duration)
  for (let time = 0; time < film.track.duration; time += 25) {
    const s = film.sample(t, time, 16 / 9)!
    assert.equal(s.beat, 'Advance')
    const actor = pose(t, 0, film.track, time)
    const center = new T.Vector3(actor.x, 0.47, actor.z).project(film.camera)
    assert.ok(Math.hypot(center.x, center.y) < 1e-6)
  }
  assert.equal(film.sample(t, film.track.duration, 16 / 9), undefined)
  assert.deepEqual(t, after)
})

test('reaction fire interrupts a drone mid-route and shows the takedown only at impact', () => {
  const t = deploy(false, false)
  t.walls = t.cover = []
  t.units[4].hp = t.units[5].hp = 0
  t.units[3].pos = 13
  t.units[3].hp = 4
  act(t, 'watch')
  endTurn(t, () => 0)
  const after = structuredClone(t)
  const film = new ActionCamera(t, t.cues)
  const { start, length } = film.track.clips[1]
  const before = film.sample(t, start + length * 0.3, 16 / 9)!
  assert.equal(before.beat, 'Overwatch')
  assert.equal(before.outcome, '')
  const target = pose(t, 3, film.track, start)
  assert.equal(target.x, tileX(12))
  assert.ok(target.alive)
  const impact = start + length * 0.66
  assert.equal(film.sample(t, impact, 16 / 9)?.outcome, 'Enemy down')
  assert.ok(pose(t, 3, film.track, impact).fall > 0)
  assert.equal(pose(t, 3, film.track, film.track.duration).fall, 1)
  assert.deepEqual(t, after)
})

test('ranged and adjacent camera angles frame both combatants and report misses', () => {
  const t = deploy(false, false)
  for (const aspect of [4 / 3, 16 / 10, 16 / 9, 21 / 9])
    for (const [from, to] of [
      [8, 9],
      [2, 47],
      [31, 8],
      [6, 14],
      [5, 40],
    ]) {
      const cue: Cue = { kind: 'fire', actor: 3, target: 0, from, to, down: false, hit: false }
      const film = new ActionCamera(t, [cue])
      const shot = film.sample(t, 0.6 * film.track.duration, aspect)!
      assert.equal(shot.beat, 'Incoming fire')
      assert.equal(shot.outcome, 'Miss')
      // One picture each, side by side, and they look at each other across the gutter.
      assert.equal(shot.split, 1)
      const middle = (p: number, lens: T.Camera) => new T.Vector3(tileX(p), 0.6, tileZ(p)).project(lens)
      for (const [p, lens] of [[from, film.camera], [to, film.reverse]] as const) {
        const v = middle(p, lens)
        assert.ok(Math.abs(v.x) < 0.2 && Math.abs(v.y) < 0.8 && Math.abs(v.z) < 1)
        assert.ok(Math.abs(lens.aspect - aspect / 2) < 1e-9)
      }
      assert.equal(film.sample(t, 0.2 * film.track.duration, aspect)!.split, 0)
    }
})
test('the camera timeline caps long turns and retains the order of every event', () => {
  const t = deploy(false, false)
  const cue: Cue = { kind: 'fire', actor: 0, target: 3, from: 8, to: 7, down: false, hit: true }
  const track = new ActionCamera(
    t,
    Array.from({ length: 10 }, () => ({ ...cue })),
  )
  assert.equal(track.track.duration, longest)
  for (const [i, clip] of track.track.clips.entries())
    assert.equal(track.sample(t, clip.start + clip.length / 2, 16 / 9)?.index, i)
})
test('3D fire effects originate at the weapon and the same actors can return to planning', () => {
  const t = deploy(false, false)
  const stage = new T.Group(),
    interior = new Interior(),
    fx = new Gunfire()
  interior.mount(stage, t, 'vanguard', false, true)
  const cue: Cue = { kind: 'fire', actor: 2, target: 5, from: 40, to: 46, down: false, hit: true }
  const { track } = new ActionCamera(t, [cue])
  interior.film(t, false)
  for (const u of [0.35, 0.64]) {
    const muzzle = interior.closeup(t, track, u * track.duration, cue.actor)
    assert.ok(muzzle.x > tileX(40) && muzzle.y > 0 && muzzle.y < 1)
    fx.paint(cue, u, false, muzzle)
    fx.updateMatrixWorld()
    fx.traverse((part) => assert.ok(part.matrixWorld.elements.every(Number.isFinite)))
  }
  interior.mount(stage, t, 'vanguard', false, true)
  assert.equal(stage.children.length, 2)
  assert.equal(interior.remaining, 0)
})
test('quick camera renders contact once and clears it on return to still play', () => {
  const t = deploy(false, false)
  const stage = new T.Group(), interior = new Interior()
  interior.mount(stage, t, 'vanguard', false, true)
  const hp = t.units[5].hp
  t.cues.push({ kind: 'fire', actor: 2, target: 5, from: 40, to: 46, hit: true, down: false })
  interior.mount(stage, t, 'vanguard', false, true)
  const start = performance.now() + interior.remaining - 460
  interior.paint(start + 220, true, true)
  assert.ok(interior.flash?.power)
  interior.paint(start + 221, false, true)
  assert.equal(interior.flash, undefined)
  assert.equal(t.units[5].hp, hp)
  assert.equal(t.cues.length, 0)
})
