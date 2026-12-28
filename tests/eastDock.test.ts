import assert from 'node:assert/strict'
import test from 'node:test'
import { dockStory, hearDock } from '../src/eastDock.ts'
import { originArchive, wordsOf } from '../src/pages.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { newTale } from '../src/tale.ts'

test('the war opens on three distinct causes and the cost of twenty years', () => {
  const [first, ...rest] = originArchive
  const sides = rest.slice(0, 3)
  assert.ok('caption' in first && first.picture === 'recruits')
  assert.deepEqual(sides.map(b => 'caption' in b && b.picture), ['directorate', 'synths', 'krell'])
  for (const [i, [name, cause]] of ([[/Directorate/, /Humans.*tyranny/], [/Synths/, /Machines.*order/], [/Krell/, /Proud warriors.*way of life/]] as const).entries()) {
    const side = sides[i]
    assert.ok('caption' in side && side.faction && side.picture)
    const said = wordsOf(side)
    assert.match(said[2], [/war-like Krell/, /carbon-based life/, /children are taking them back/][i])
    assert.match(said[0], name)
    assert.match(said[1], cause)
    assert.ok(sceneAlt(side.picture))
  }
  assert.match(wordsOf(sides[2]).join(' '), /Twenty years.*spent/)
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
