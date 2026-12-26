import assert from 'node:assert/strict'
import test from 'node:test'
import { along, berthOf, blight, farthest, flat, kept, nearest, radiusOf, skins, spotOf, tiltAt, unflat } from '../src/skies.ts'
import { routes, worlds } from '../src/starmap.ts'

const apart = (a: number[], b: number[]) => Math.hypot(...a.map((n, i) => n - b[i]))

test('every world has something to be made of, and hangs clear of the others', () => {
  assert.deepEqual(Object.keys(skins).sort(), Object.keys(worlds).sort())
  for (const a of Object.keys(worlds)) for (const b of Object.keys(worlds)) if (a < b) assert.ok(apart(spotOf(a), spotOf(b)) > radiusOf(a) + radiusOf(b) + 1.5, a + ' and ' + b)
})
test('she never flies through a planet on any lane, either way', () => {
  for (const [a, b] of routes) for (let i = 0; i <= 40; i++) {
    const at = along(berthOf(a), berthOf(b), i / 40)
    for (const id of Object.keys(worlds)) assert.ok(apart(at, spotOf(id)) > radiusOf(id) * 1.12, `${a} to ${b} goes through ${id}`)
  }
})
test('the galaxy keeps to the flat chart’s plan, and you can’t lose it', () => {
  for (const { x, y } of Object.values(worlds)) assert.deepEqual(unflat(...flat(x, y)).map(Math.round), [x, y])
  const far = farthest(1.8)
  const [x, z] = kept(900, -900, nearest, far)
  assert.ok(x <= 58 && z >= -34)
  assert.deepEqual(kept(900, -900, far, far), [0, 3], 'all of it’s on screen, so it sits in the middle')
  for (const id of Object.keys(worlds)) {
    const [wx, , wz] = spotOf(id), [kx, kz] = kept(wx, wz, 30, far)
    assert.ok(Math.hypot(kx - wx, kz - wz) < 6, 'you can get to ' + id)
  }
  assert.ok(tiltAt(nearest) < tiltAt(50) && tiltAt(50) < tiltAt(far))
})
test('the stars start going out after Halfway, and it only gets worse', () => {
  assert.equal(blight(6), 0)
  for (let n = 7; n < 12; n++) assert.ok(blight(n + 1) > blight(n))
})
