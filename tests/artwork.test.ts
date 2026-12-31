import { storyArt } from '../src/storyArt.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { newTale } from '../src/tale.ts'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { aground, dampening, ending, inside, pods, voices } from '../src/act4.ts'
import { chapters, decisions, setbacks } from '../src/missions.ts'
import { sceneAlt } from '../src/sceneArt.ts'

const art = (id: string) => id
const view = (g: ReturnType<typeof newTale>) => aboard(g, start(), { art, btn: (_, label) => label })

test('first batch contains the illustrated pages and Crane portrait with descriptions', () => {
  for (const id of 'pulled-out nine-out berth-run crane-cuffed crane-away broken-out ram rammed last-stand secondsun farewell the-end forgewindow face-crane'.split(' ')) {
    const bytes = readFileSync(new URL('../public/comic/' + id + '.webp', import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id)
    assert.ok(sceneAlt(id), id)
  }
})

test('both endings show the badge and finish on Brack alone, even with casualties', () => {
  assert.ok(aground.some(b => 'picture' in b && b.picture === 'rammed'))
  for (const heart of ['line', 'ship'] as const) {
    const g = newTale()
    const t = g.tale!
    Object.assign(t, { mission: 12, step: 'home', heart, lost: heart === 'line' ? [] : [1] })
    const shots = ending(t).map(b => 'picture' in b && b.picture)
    assert.ok(shots.includes('secondsun') && shots.includes('farewell'))
    assert.match(view(g), /src="the-end"/)
  }
})

test('campaign drawings and interior plates have descriptions and fit the WebP budget', () => {
  const rooms = 'bridge brig cabin engine glass hold radio ward'.split(' ').map(id => 'room-' + id)
  for (const id of [...Object.keys(storyArt), ...rooms, 'fire', 'breakers']) {
    const bytes = readFileSync(new URL('../public/comic/' + id + '.webp', import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id)
    assert.ok(bytes.length < 400 * 1024, id)
    assert.ok(sceneAlt(id).trim(), id)
  }
})

test('the illustrated finale respects casualties and the decision at the pods', () => {
  for (const pods of ['covered', 'pushed'] as const) {
    for (const lost of [[], [10]]) {
      const pages = ending({ heart: 'ship', lost, pods })
      const drawings = pages.flatMap(b => 'cast' in b ? [b.illustration] : [])
      assert.equal(drawings.includes('peace-talks'), pods === 'covered')
      assert.equal(drawings.includes('shelost'), !lost.includes(10))
      assert.equal(drawings.includes('list'), !!lost.length)
      if (lost.length) assert.ok(pages.every(b => !('cast' in b) || !b.cast.includes(10)))
    }
  }
})

test('the final approach and boarding conversations all have described illustrations', () => {
  const pictures = new Set<string>()
  for (const beat of [...dampening, ...pods, ...inside, ...voices({})]) {
    if (!('cast' in beat)) continue
    assert.ok(beat.illustration, beat.cast.join(', '))
    assert.ok(storyArt[beat.illustration], beat.illustration)
    pictures.add(beat.illustration)
  }
  for (const id of ['still-running', 'closing-gap', 'mind-the-step', 'always-a-point', 'radio-on']) {
    assert.ok(pictures.has(id), id)
  }
})
