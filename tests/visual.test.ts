import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { act, deploy, endTurn, boardShip, storyDeck, distance } from '../src/tactics.ts'
import { sequence, pose, tileX, tileZ } from '../src/playback.ts'
import { Interior } from '../src/interior.ts'
import { Effects, lossEffect } from '../src/effects.ts'
import { engage, fire, step } from '../src/battle.ts'
import { missions, newGame, ports } from '../src/campaign.ts'

test('playback follows legal adjacent steps, then settles at the simulated position', () => {
  const t = deploy(true, false)
  act(t, 'move', 17)
  assert.equal(t.units[0].pos, 17)
  const track = sequence(t.cues)
  assert.equal(track.clips.length, 2)
  for (const { cue, start, length } of track.clips) {
    assert.equal(cue.kind, 'step')
    if (cue.kind !== 'step') continue
    assert.equal(distance(cue.from, cue.to), 1)
    assert.ok(!t.cover.includes(cue.to))
    const mid = pose(t, 0, track, start + length / 2)
    // They cut the corner and ease into the walk, but never stray from the two tiles they're between.
    const off = Math.hypot(mid.x - (tileX(cue.from) + tileX(cue.to)) / 2, mid.z - (tileZ(cue.from) + tileZ(cue.to)) / 2)
    assert.ok(off < 0.6, 'strayed ' + off)
  }
  assert.equal(pose(t, 0, track, track.duration).z, tileZ(17))
})
test('overwatch reveals the interrupted drone until the shot lands', () => {
  const t = deploy(false, false)
  t.walls = []
  t.cover = []
  t.units[4].hp = t.units[5].hp = 0
  t.units[3].pos = 13
  t.units[3].hp = 4
  act(t, 'watch')
  endTurn(t, () => 0)
  const track = sequence(t.cues)
  assert.deepEqual(
    t.cues.map((c) => c.kind),
    ['step', 'fire'],
  )
  assert.equal(pose(t, 3, track, 0).x, tileX(13))
  assert.equal(pose(t, 3, track, track.clips[1].start).x, tileX(12))
  assert.equal(pose(t, 3, track, track.clips[1].start).fall, 0)
  assert.equal(pose(t, 3, track, track.duration).fall, 1)
})
test('all boarding environments reuse bounded batches and keep combat state intact', () => {
  const stage = new T.Group(),
    view = new Interior(),
    g = newGame()
  const maps = [
    boardShip('raider', false, false, true),
    boardShip('alien', true, true, false),
    boardShip('machine', true, false, false),
    storyDeck('signal', true, g.roster),
  ]
  for (const [index, t] of maps.entries())
    for (const light of [true, false]) {
      const saved = structuredClone(t)
      view.mount(stage, t, (['raider', 'alien', 'machine', 'rescue'] as const)[index], light, false)
      view.paint(500, false)
      assert.deepEqual(t, saved)
      assert.equal(stage.children.length, 2)
      let calls = 0
      stage.traverse((x) => {
        if (x instanceof T.InstancedMesh) {
          calls++
          assert.ok(x.count <= x.instanceMatrix.count)
        }
      })
      assert.ok(calls > 0 && calls <= 12)
    }
})
test('battery impacts signal shield contact and torpedoes bypass the shield effect', () => {
  const b = engage(newGame(), missions[0])
  b.paused = false
  b.cooldown = 0
  b.weapons[1].charge = 0.999
  step(b, 0.05, () => 1)
  assert.ok(b.shots[0].shielded)
  fire(b)
  assert.equal(b.shots.at(-1)?.shielded, false)
})
test('overlapping explosions and shield hits finish without leaving visible fragments', () => {
  const fx = new Effects()
  const now = performance.now()
  for (const kind of ['shield', 'hit', 'wreck'] as const) fx.burst(new T.Vector3(), 0.7, kind)
  assert.ok(fx.draw(now + 200, false))
  assert.ok(fx.group.children.some((m) => m instanceof T.InstancedMesh && m.count))
  fx.draw(now + 2000, false)
  assert.ok(fx.group.children.every((m) => m instanceof T.InstancedMesh && !m.count))
  assert.equal(fx.draw(now + 3000, true), false)
})
test('every port has an orbital view in both the web and standalone builds', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const standalone = readFileSync(new URL('../scripts/standalone.mjs', import.meta.url), 'utf8')
  for (const i of ports.keys()) {
    const name = 'orbit' + (i || '')
    const file = readFileSync(new URL('../public/' + name + '.webp', import.meta.url))
    assert.equal(file.toString('ascii', 8, 12), 'WEBP')
    assert.ok(css.includes('/' + name + '.webp'))
    assert.ok(standalone.includes("'" + name + "'"))
  }
})

test('captured hulls leave intact and disabled player escorts only spark', () => {
  assert.equal(lossEffect('e0', true), null)
  assert.equal(lossEffect('f0', false), 'hit')
  assert.equal(lossEffect('e1', false), 'wreck')
})
