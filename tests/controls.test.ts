import assert from 'node:assert/strict'
import test from 'node:test'
import { act, active, chance, dashes, factors, moves, routeTo } from '../src/tactics.ts'
import { join, pose, sequence, stepTime, tileX, tileZ, trail } from '../src/playback.ts'
import { bindings, defaults, parseOptions } from '../src/preferences.ts'
import { TacticalCamera } from '../src/tacticalCamera.ts'
import { land, newTale } from '../src/tale.ts'

const deck = (id = 'tale-hull') => land(newTale(5), id)

test('a dash goes further, costs the whole turn and can’t be done on one action', () => {
  const t = deck()
  t.sneak = undefined
  const u = active(t), near = moves(t, u), far = dashes(t, u)
  assert.ok(near.length && far.length)
  assert.ok(far.every((p) => !near.includes(p) && routeTo(t, u, p)!.length > 0))
  const one = structuredClone(t)
  active(one).ap = 1
  assert.deepEqual(dashes(one, active(one)), [])
  const stood = active(one).pos
  act(one, 'move', far[0], () => 0.99)
  assert.equal(one.units[t.selected].pos, stood)
  const id = t.selected
  act(t, 'move', far[0], () => 0.99)
  assert.equal(t.units[id].pos, far[0])
  assert.equal(t.units[id].ap, 0)
})

test('the reasons given for a shot add up to its odds', () => {
  for (const id of ['tale-hull', 'tale-scrap', 'tale-haul']) {
    const t = deck(id)
    for (const u of t.units.filter((x) => !x.hostile)) for (const v of t.units.filter((x) => x.hostile && x.hp)) {
      if (!chance(t, u, v)) continue
      const sum = factors(t, u, v).reduce((all, [, n]) => all + n, 0)
      assert.ok(chance(t, u, v) === sum || sum < 15 || sum > 95)
    }
  }
})

test('a soldier walks a line that starts and ends on the right tiles and never goes through cover', () => {
  const t = deck(), u = active(t)
  for (const p of [...moves(t, u), ...dashes(t, u)]) {
    const line = trail(t, routeTo(t, u, p)!, t.selected), blocked = t.cover.filter((q) => q !== p)
    for (const [i, end] of [[0, u.pos], [line.length, p]] as const) {
      const spot = line.point(i)
      assert.ok(Math.hypot(spot.x - tileX(end, t.field), spot.z - tileZ(end, t.field)) < 0.05)
    }
    for (let d = 0; d <= line.length; d += 0.1) {
      const spot = line.point(d)
      assert.ok(blocked.every((q) => Math.max(Math.abs(spot.x - tileX(q, t.field)), Math.abs(spot.z - tileZ(q, t.field))) > 0.45), 'clips cover on the way to ' + p)
    }
  }
})

test('two soldiers can be on the move at once, but nobody shoots mid-stride', () => {
  const step = (actor: number) => ({ kind: 'step', actor, from: 1, to: 2 }) as const
  const first = sequence([step(0), step(0)] as never)
  const both = join(first, [step(1)] as never, stepTime / 2)
  assert.equal(both.wait, 0)
  const same = join(first, [step(0)] as never, stepTime / 2)
  assert.equal(same.wait, first.duration - stepTime / 2)
})

test('somebody walking never lurches, and their boots keep pace with the deck', () => {
  const t = deck('tale-docks'), i = t.selected, u = active(t)
  const far = dashes(t, u).sort((a, b) => routeTo(t, u, b)!.length - routeTo(t, u, a)!.length)[0]
  act(t, 'move', far)
  const track = sequence(t.cues.splice(0)), beat = 1000 / 60
  let last = pose(t, i, track, 0), speed = 0, fastest = 0
  for (let now = beat; now < track.duration + 100; now += beat) {
    const p = pose(t, i, track, now), v = Math.hypot(p.x - last.x, p.z - last.z)
    assert.ok(Math.abs(v - speed) < 0.012, 'a jolt at ' + now)
    assert.ok(Math.abs(p.y - last.y) < 0.09, 'a bump at ' + now)
    // The body goes no faster than the step it's taking, so nothing slides.
    if (p.walking && last.walking) assert.ok(Math.abs(v - (p.stride - last.stride) * (p.run + last.run) / 2) < 0.006, 'skating at ' + now)
    fastest = Math.max(fastest, v)
    ;[last, speed] = [p, v]
  }
  assert.ok(fastest > 0.05)
})

test('the camera stays with whoever’s walking', () => {
  const rig = new TacticalCamera()
  rig.gliding = true
  rig.step = 2
  rig.frame('Tactical', { x: -1, y: 0, z: 0 })
  for (let i = 0; i < 200; i++) rig.glide('Tactical', 16)
  let last = rig.project(0, 0, 0), speed = 0
  for (let i = 0; i <= 60; i++) {
    rig.frame('Tactical', { x: -1 + i / 30, y: 0, z: 0 })
    rig.glide('Tactical', 16)
    const now = rig.project(0, 0, 0), v = Math.hypot(now.x - last.x, now.y - last.y)
    assert.ok(Math.abs(v - speed) < 0.2, 'it sets off gently')
    ;[last, speed] = [now, v]
  }
  assert.ok(speed > 0.1)
})

test('the camera glides to where it’s sent and stops there', () => {
  const rig = new TacticalCamera()
  rig.gliding = true
  rig.frame('Tactical')
  const at = () => rig.project(2, 0, 1), gap = (a: ReturnType<typeof at>, b: ReturnType<typeof at>) => Math.hypot(a.x - b.x, a.y - b.y)
  const before = at()
  rig.rotation++
  rig.step = 2
  rig.frame('Tactical', 20)
  const after = at()
  assert.ok(gap(before, after) < 1e-9, 'nothing jumps')
  let last = after, biggest = 0
  for (let i = 0; i < 180; i++) {
    rig.glide('Tactical', 16)
    const now = at()
    biggest = Math.max(biggest, gap(now, last))
    last = now
  }
  rig.glide('Tactical', 16)
  assert.ok(gap(at(), last) < 1e-6, 'it settles')
  assert.ok(biggest < 12, 'and never lurches: ' + biggest)
})

test('old key settings move out of the way of the camera, and your own choices stay', () => {
  const old = { ...bindings, watch: 'KeyW', end: 'KeyE', suppress: 'KeyS' }
  const moved = parseOptions(JSON.stringify({ keys: old })).keys
  for (const k of ['watch', 'end', 'suppress'] as const) assert.equal(moved[k], bindings[k])
  assert.equal(parseOptions(JSON.stringify({ keys: { ...old, watch: 'KeyU' } })).keys.watch, 'KeyU')
  const mine = { ...defaults(), keys: { ...bindings, watch: 'KeyW' } }
  assert.equal(parseOptions(JSON.stringify(mine)).keys.watch, 'KeyW')
})

test('turning the deck by hand keeps the middle in the middle, and the wheel keeps what it’s over', () => {
  const rig = new TacticalCamera()
  rig.gliding = true
  rig.slack = 0.55
  rig.step = 3
  rig.frame('Tactical', { x: 0.5, y: 0, z: 0.4 })
  const rest = () => { for (let i = 0; i < 250; i++) rig.glide('Tactical', 16) }
  const off = (x: number, y: number) => { const p = rig.project(0.5, 0.35, 0.4); return Math.hypot(p.x - x, p.y - y) }
  rest()
  for (let i = 0; i < 40; i++) {
    rig.spin('Tactical', 0.05)
    assert.ok(off(50, 50) < 1, 'it swings away')
  }
  const p = rig.project(0.5, 0.35, 0.4)
  rig.zoomAt(4.5, p.x / 100, p.y / 100)
  rig.frame('Tactical')
  rest()
  assert.ok(off(p.x, p.y) < 0.5, 'the wheel misses')
  assert.ok(rig.zoom > 2.5 && rig.zoom < 3)
})
