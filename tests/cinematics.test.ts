import test from 'node:test'
import assert from 'node:assert/strict'
import { costOf } from '../src/act2.ts'

const cost = costOf({})
import { timingOf } from '../src/cinematics.ts'
import { comics } from '../src/missions.ts'
import { captionPage, type Beat } from '../src/pages.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { worlds, routes } from '../src/starmap.ts'
import { newTale } from '../src/tale.ts'

function art(beats: Beat[]) {
  return beats.map(b => 'caption' in b ? b.picture : 'cast' in b ? b.illustration : b.panels[b.shown].art)
}

test('Halfway goes silent after Nell loses the signal', () => {
  const cuts = cost.filter(b => timingOf(b))
  assert.deepEqual(art(cuts), ['market-close','nell-calling','nell-listens','halfway-cut','halfway-gone','tin-kestrel'])
  for (const b of cuts.slice(3)) {
    assert.equal(timingOf(b)?.score, '')
    assert.equal(timingOf(b)?.cue, undefined)
    assert.ok('caption' in b && !b.caption.length)
  }
})

test('each timed page retains descriptions, controls and any overlay', () => {
  for (const beat of cost) {
    const timing = timingOf(beat)
    if (!timing || !('caption' in beat)) continue
    const alt = sceneAlt(beat.picture!)
    assert.ok(alt, beat.picture)
    const page = captionPage(beat.caption, beat.picture!, 'Pause / Skip', alt, 0, false, timing)
    assert.ok(page.includes(alt) && page.includes('Pause / Skip'))
    if (timing.overlay) assert.ok(page.includes('filmLayer ' + timing.overlay))
  }
})

