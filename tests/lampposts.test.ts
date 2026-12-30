import test from 'node:test'
import assert from 'node:assert/strict'
import { lampSpots } from '../src/lampposts.ts'
import { tileX, tileZ } from '../src/playback.ts'
import { strike } from '../src/tactics.ts'
import { land, newTale } from '../src/tale.ts'

test('lamp posts stand on walls or outside the fight, never in a doorway', () => {
  assert.deepEqual(lampSpots(land(newTale(5), 'tale-hull')), [])
  for (const id of ['breakers', 'dock'] as const) {
    const t = strike(newTale(5), id), spots = lampSpots(t)
    assert.ok(spots.length >= 6 && spots.length <= 12, id + ' ' + spots.length)
    const at = (p: number) => tileX(p, t.field) + ',' + tileZ(p, t.field)
    const walls = new Set(t.walls.map(at)), doors = new Set(t.field!.doors.map(at))
    for (const [x, z, foot] of spots) {
      assert.equal(walls.has(x + ',' + z), foot > 0)
      assert.ok(!doors.has(x + ',' + z))
    }
  }
})
