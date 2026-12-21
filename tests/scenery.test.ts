import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { ActionCamera } from '../src/actionCamera.ts'
import { Atmosphere, deckLighting } from '../src/atmosphere.ts'
import { Backdrop, districts } from '../src/backdrop.ts'
import { plans, type Site } from '../src/battlefield.ts'
import { newGame } from '../src/campaign.ts'
import { pendingImpacts, sceneryAt } from '../src/destruction.ts'
import { Interior } from '../src/interior.ts'
import { impactAt, sequence } from '../src/playback.ts'
import { TacticalCamera, views } from '../src/tacticalCamera.ts'
import { act, deploy, expand, moves, strike, updateSight } from '../src/tactics.ts'

function board(site: Site) {
  const t = deploy(false, false)
  expand(t, site)
  return t
}

test('the cutaway removes near walls in all planning views and keeps the room around an internal camera', () => {
  const backdrop = new Backdrop()
  const rig = new TacticalCamera()
  for (const site of Object.keys(plans) as Site[]) {
    const t = board(site)
    rig.field = t.field
    backdrop.configure(t.field!, false, 1)
    for (const mode of views) for (let i = 0; i < 4; i++) {
      rig.rotation = i
      rig.frame(mode)
      backdrop.cutaway(rig.camera)
      const visible = backdrop.children.filter(x => x.visible)
      assert.equal(visible.length, mode === 'Overhead' ? 1 : 2)
      for (const section of visible) assert.ok(section.position.dot(rig.camera.position) < 0)
    }
    const cam = new T.PerspectiveCamera()
    cam.position.set(0, 1.2, 2)
    backdrop.cutaway(cam, true)
    assert.ok(backdrop.children.every(x => x.visible))
    cam.position.z = 7
    backdrop.cutaway(cam, true)
    assert.ok(!backdrop.children[2].visible)
  }
})

test('shooting low cover keeps it intact until impact and opens a traversable tile for one AP', () => {
  const t = board('hangar')
  const health = t.units.map(u => u.hp)
  act(t, 'break', 34)
  const committed = structuredClone(t)
  assert.equal(t.units[0].ap, 1)
  assert.deepEqual(t.units.map(u => u.hp), health)
  assert.ok(moves(t, t.units[0]).includes(34))
  const film = new ActionCamera(t, t.cues)
  for (const track of [sequence(t.cues), film.track]) {
    const before = sceneryAt(t, pendingImpacts(track, track.duration * 0.4))
    assert.ok(before.cover.includes(34))
    assert.deepEqual(before.field!.broken, [])
    assert.equal(sceneryAt(t, pendingImpacts(track, track.duration * 0.42)), t)
  }
  assert.equal(film.sample(t, 0, 1.5)?.beat, 'Break cover')
  assert.equal(film.sample(t, film.track.duration / 2, 1.5)?.outcome, 'Cover cleared')
  assert.deepEqual(t, committed)
})

test('a chain shows each tank until its own rupture and can be skipped without replaying damage', () => {
  const t = board('lab')
  act(t, 'grenade', 34)
  assert.deepEqual(t.field!.ruptured, [18, 19])
  const film = new ActionCamera(t, t.cues.splice(0))
  const { track } = film
  const committed = structuredClone(t)
  const stage = new T.Group()
  const interior = new Interior()
  interior.mount(stage, t, 'alien', false, false)
  interior.film(t, false)
  const air = stage.getObjectsByProperty('type', 'Mesh').find(obj => obj instanceof Atmosphere) as Atmosphere
  const events = track.clips.slice(1)
  for (const [i, { cue, start, length }] of events.entries()) {
    assert.ok(cue.kind === 'blast')
    const impact = start + impactAt(cue) * length
    const before = sceneryAt(t, pendingImpacts(track, impact - 1))
    const after = sceneryAt(t, pendingImpacts(track, impact))
    assert.ok(before.field!.tanks.includes(cue.to))
    assert.ok(!after.field!.tanks.includes(cue.to))
    assert.equal(after.field!.ruptured.length, i + 1)
    interior.closeup(t, track, impact - 1, 0)
    const particles = air.geometry.instanceCount
    interior.closeup(t, track, impact, 0)
    assert.ok(air.geometry.instanceCount > particles)
  }
  interior.closeup(t, track, 0, 0)
  interior.mount(stage, t, 'alien', false, false)
  assert.equal(air.material.uniforms.clock.value, 0)
  assert.deepEqual(t, committed)
  interior.mount(stage, deploy(false, false), 'alien', true, false)
  assert.equal(air.parent, null)
})

test('destroying the generator switches off visible conduits at contact, including a grenade hit', () => {
  for (const action of ['break', 'grenade'] as const) {
    const t = strike(newGame(), 'hostage')
    const f = t.field!
    const live = f.live.slice()
    t.units[0].pos = f.generator - 2
    updateSight(t)
    act(t, action, f.generator)
    const track = sequence(t.cues)
    assert.deepEqual(f.live, [])
    assert.deepEqual(sceneryAt(t, pendingImpacts(track, 0)).field!.live, live)
    assert.deepEqual(sceneryAt(t, pendingImpacts(track, track.duration)).field!.live, [])
  }
})

test('reduced graphics trims the smoke batch and changing sites reuses the light pair', () => {
  const air = new Atmosphere()
  const t = board('lab')
  act(t, 'break', 18)
  air.configure(t.field!, false)
  const full = air.geometry.instanceCount
  air.configure(t.field!, true)
  assert.ok(air.geometry.instanceCount > 0 && air.geometry.instanceCount < full)
  assert.ok(air.geometry.attributes.source.array.every(Number.isFinite))
  const lights = new T.Group()
  const key = new T.PointLight()
  lights.add(key, new T.PointLight())
  for (const site of ['station', 'wreck', 'lab', 'hangar', 'outpost'] as const) {
    deckLighting(lights, board(site).field)
    assert.equal(lights.children.length, 2)
    assert.equal(key.color.getHex(), districts[site].glow)
  }
  const station = strike(newGame(), 'sabotage').field!
  station.broken.push(station.generator)
  deckLighting(lights, station)
  assert.equal(key.color.getHex(), 0xff4128)
  assert.equal(key.intensity, 15)
  deckLighting(lights)
  assert.equal(key.intensity, 23)
})

test('default zoom includes the two-storey room caps after rotation', () => {
  const rig = new TacticalCamera()
  rig.field = strike(newGame(), 'sabotage').field
  for (const mode of views) for (let i = 0; i < 4; i++) {
    rig.rotation = i
    rig.frame(mode)
    const { x, z } = rig.camera.position
    for (const side of [-1, 1]) {
      const caps = []
      if (Math.abs(x) > 0.001) caps.push(rig.project(-Math.sign(x) * 9.5, 3.3, side * 7))
      if (Math.abs(z) > 0.001) caps.push(rig.project(side * 9, 3.3, -Math.sign(z) * 7.5))
      for (const p of caps) assert.ok(p.x > 0 && p.x < 100 && p.y > 0 && p.y < 100)
    }
  }
})
