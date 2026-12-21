import test from 'node:test'
import assert from 'node:assert/strict'
import { Plane, Raycaster, Vector2, Vector3 } from 'three'
import { TacticalCamera, views, magnifications } from '../src/tacticalCamera.ts'
import { parseOptions } from '../src/preferences.ts'
import { cells } from '../src/tactics.ts'
import { tileX, tileZ } from '../src/playback.ts'

test('camera choice survives reload and legacy preferences default to Tactical', () => {
  for (const view of views) assert.equal(parseOptions(JSON.stringify({ view })).view, view)
  assert.equal(parseOptions('{"view":"broken"}').view, 'Tactical')
  assert.equal(parseOptions('{"sound":true}').view, 'Tactical')
})
test('isometric projection gives equal screen lengths along all three axes', () => {
  const rig = new TacticalCamera()
  rig.frame('Isometric')
  const origin = rig.project(0, 0, 0)
  const lengths = [rig.project(1, 0, 0), rig.project(0, 1, 0), rig.project(0, 0, 1)].map((p) =>
    Math.hypot((p.x - origin.x) * 1.5, p.y - origin.y),
  )
  assert.ok(Math.max(...lengths) - Math.min(...lengths) < 1e-10)
})
test('tile projection and picking agree in every view, quarter turn and zoom', () => {
  const rig = new TacticalCamera()
  const ray = new Raycaster(),
    floor = new Plane(new Vector3(0, 1, 0), 0)
  for (const mode of views)
    for (let turn = 0; turn < 4; turn++)
      for (const step of magnifications.keys()) {
        rig.rotation = turn
        rig.step = step
        rig.frame(mode, 8)
        for (const p of cells) {
          const target = new Vector3(tileX(p), 0, tileZ(p))
          const { x, y } = rig.project(target.x, 0, target.z)
          if (!step || p === 8) assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
          ray.setFromCamera(new Vector2(x / 50 - 1, 1 - y / 50), rig.camera)
          const hit = ray.ray.intersectPlane(floor, new Vector3())
          assert.ok(hit && hit.distanceTo(target) < 1e-8)
          assert.doesNotMatch(rig.tileStyle(p, false), /NaN|Infinity/)
        }
      }
  rig.pan(200, -500)
  rig.reset()
  rig.frame('Tactical')
  const fresh = new TacticalCamera()
  fresh.frame('Tactical')
  assert.equal(rig.tileStyle(5, true), fresh.tileStyle(5, true))
})

test('a standing unit leaves the center of every adjacent movement tile clickable', () => {
  const rig = new TacticalCamera()
  for (const mode of views)
    for (const turn of [0, 1, 2, 3]) {
      rig.rotation = turn
      rig.frame(mode)
      for (const p of cells) {
        const box = Object.fromEntries(
          rig
            .tileStyle(p, true)
            .split(';')
            .map((pair) => {
              const [key, value] = pair.split(':')
              return [key, parseFloat(value)]
            }),
        )
        for (const q of cells) {
          if (p === q) continue
          const point = rig.project(tileX(q), 0, tileZ(q))
          const dx = Math.abs(point.x - box.left)
          const dy = (box.top - point.y) / box.height
          // .actor is anchored at 50% of its width and 82% of its height.
          assert.ok(
            dx > box.width / 2 || dy > 0.82 || dy < -0.18,
            mode + ' turn ' + turn + ' actor ' + p + ' obscures ' + q,
          )
        }
      }
    }
})
