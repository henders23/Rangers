import assert from 'node:assert/strict'
import test from 'node:test'
import { dockStory, hearDock } from '../src/eastDock.ts'
import { thirtyTwo, wordsOf } from '../src/pages.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { newTale } from '../src/tale.ts'

test('the war opens on three distinct causes and the cost of twenty years', () => {
  const opening = thirtyTwo.slice(0, 5)
  assert.deepEqual(opening.map(b => 'caption' in b && b.picture), ['recruits', 'directorate', 'synths', 'krell', 'wrecks'])
  for (const [i, cause] of [/tyranny/, /order/, /way of life/].entries()) {
    const beat = opening[i + 1]
    assert.match(wordsOf(beat)[0], cause)
    assert.ok('caption' in beat && beat.picture && sceneAlt(beat.picture))
  }
  assert.match(wordsOf(opening[4]).join(' '), /Twenty years.*spent/)
})

function home() {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  return g
}

for (const route of ['open', 'private']) test('East Dock survives a reload and answers once · ' + route, () => {
  let g = home()
  for (const [i, choice] of ['radio', 'ward', route, 'reply'].entries()) {
    Object.assign(g.tale!, { mission: i + 1, choice: i ? 'stayed' : '', truth: i === 3 ? 'truth' : '' })
    assert.equal(hearDock(g, 'stale'), false)
    if (i === 3) assert.match(dockStory(g)!.text, route === 'open' ? /three navies/ : /kitchen door/)
    assert.ok(hearDock(g, choice))
    g = decodeCheckpoint(JSON.stringify(g))!
    assert.ok(g)
    assert.equal(dockStory(g), undefined)
  }
  g.tale!.mission++
  assert.equal(dockStory(g), undefined)
  assert.equal(g.tale!.watch!.pages.length, 4)
})

test('wait for Grist and let late arrivals finish before the finale', () => {
  const g = home(), t = g.tale!
  assert.ok(hearDock(g, 'radio'))
  Object.assign(t, { mission: 8, pact: 'lent' })
  assert.equal(dockStory(g), undefined)
  t.mission = 11
  t.watch!.prisoner = 3
  assert.equal(dockStory(g), undefined)
  t.watch!.prisoner = -1
  assert.ok(hearDock(g, 'ward'))
  assert.ok(hearDock(g, 'private'))
  assert.equal(hearDock(g, 'open'), false)
  assert.ok(hearDock(g, 'reply'))
  assert.equal(dockStory(g), undefined)
})
