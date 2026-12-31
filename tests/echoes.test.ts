import test from 'node:test'
import assert from 'node:assert/strict'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { comics } from '../src/missions.ts'
import { wordsOf } from '../src/pages.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { newTale, type Tale } from '../src/tale.ts'

function pages(id: string, t: Tale) {
  const { beats } = comics[id]
  return typeof beats === 'function' ? beats(t) : beats
}
const script = (id: string, t: Tale) => pages(id, t).flatMap(wordsOf).join(' ')

test('the new timed sequences have descriptions and short lines', () => {
  const t = newTale().tale!
  for (const id of Object.keys(comics)) {
    const shots = pages(id, t).filter(b => 'caption' in b && b.timing)
    for (const b of shots) if ('caption' in b) {
      assert.ok(b.picture && sceneAlt(b.picture), b.picture)
      assert.ok(b.timing!.overlay === 'cut' || b.timing!.seconds >= (b.caption.length - 1) * 1.6 + 2, b.picture)
      assert.ok(b.caption.length <= 4 && b.caption.every(s => s.length <= 80))
    }
  }
})
