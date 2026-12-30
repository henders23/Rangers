import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Interior } from '../src/interior.ts'
import { sequence } from '../src/playback.ts'
import { strike } from '../src/tactics.ts'
import { newTale } from '../src/tale.ts'

test('a body lies the way it fell once the fall is over', () => {
  const t = strike(newTale(5), 'dock'), interior = new Interior()
  interior.mount(new T.Group(), t, 'vanguard', false, true)
  const target = t.units.findIndex((u) => u.hostile), poses = (interior as any).poses.bind(interior)
  t.units[target].hp = 0
  for (const from of [t.units[target].pos + 4, t.units[target].pos - 4, t.units[target].pos + 32]) {
    const track = sequence([{ kind: 'fire', from, to: t.units[target].pos, actor: 0, target, hit: true, down: true }])
    const during = poses(t, track, track.duration * 0.86)[target], after = poses(t, track, track.duration + 1)[target]
    assert.ok(during.fall > 0.9 && after.fall === 1)
    assert.deepEqual([after.angle, after.recoilSide, after.style], [during.angle, during.recoilSide, during.style])
  }
})
