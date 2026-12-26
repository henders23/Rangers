import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { newTale } from '../src/tale.ts'
import { aboard, start } from '../src/aboard.ts'
import { shipbook } from '../src/shipbook.ts'
import { rescue } from '../src/crossings.ts'
import { aground, ending } from '../src/act4.ts'
import { chaseNews } from '../src/crane.ts'
import { chapters, setbacks } from '../src/missions.ts'
import { sceneAlt } from '../src/sceneArt.ts'

const art = (id: string) => id
const view = (g: ReturnType<typeof newTale>) => aboard(g, start(), 0, { art, gear: '', btn: (_, label) => label })

test('first batch contains the illustrated pages and Crane portrait with descriptions', () => {
  for (const id of 'pulled-out nine-out berth-run crane-cuffed crane-away broken-out ram rammed last-stand secondsun farewell the-end forgewindow face-crane'.split(' ')) {
    const bytes = readFileSync(new URL('../public/comic/' + id + '.webp', import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id)
    assert.ok(sceneAlt(id), id)
  }
})

test('second batch rows 14–23 contain valid WebPs, descriptions and Mission 1–2 wiring', () => {
  for (const id of 'dead-convoy flagship minefield scene-frigate scene-rescue scene-errand scene-rangers scene-line scene-signal scene-scout'.split(' ')) {
    const bytes = readFileSync(new URL('../public/comic/' + id + '.webp', import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id)
    assert.ok(bytes.length < 400 * 1024, id)
    assert.ok(sceneAlt(id), id)
  }
  assert.equal(chapters[1].picture, 'dead-convoy')
  assert.equal(chapters[1].gap.picture, 'flagship')
  assert.equal(chapters[2].picture, 'minefield')
  assert.equal(setbacks['tale-field'].picture, 'minefield')
})

test('the full rescue panel requires all nine survivors in both the debrief and log', () => {
  for (const doors of [[0, 1], [2, 0, 1]]) {
    const g = newTale(1, 'Captain')
    Object.assign(g.tale!, { mission: 2, step: 'offer' })
    for (const door of [...doors, 3]) rescue(g, door)
    for (const html of [view(g), shipbook(g, 'book', art)]) {
      assert.equal(html.includes('src="nine-out"'), doors.length === 3)
    }
    if (doors.length === 2) assert.match(view(g), /7 made it/)
  }
})

test('Crane can be arrested, escape or die without showing the wrong outcome', () => {
  const g = newTale()
  assert.equal(chaseNews(g).picture, 'crane-away')
  g.rival.fate = 'cell'
  assert.equal(chaseNews(g).picture, 'crane-cuffed')
  g.rival.fate = 'dead'
  assert.equal(chaseNews(g).picture, 'receipts')
  assert.doesNotMatch(shipbook(g, '5', art), /face-crane/)
})

test('older flight logs get the new illustrations without modifying saved frames', () => {
  const g = newTale()
  const pages = g.tale!.watch!.pages
  pages.push({ act: 1, picture: 'scene-convoy', title: 'The Dead-Zone Contract', text: 'Scavengers cleared.' },
    { act: 1, picture: 'scene-witness', title: 'The Dead-Zone Contract', text: 'Black box recovered.' },
    { act: 2, picture: 'scene-rescue', title: 'Ninety seconds', text: '9 of nine made it through the airlock.' },
    { act: 8, picture: 'cell', title: 'One for the brig', text: '' },
    { act: 9, picture: 'cell', title: 'Hask escaped', text: '' })
  const before = JSON.stringify(pages)
  const html = shipbook(g, 'book', art)
  for (const id of ['dead-convoy', 'flagship', 'nine-out', 'crane-cuffed', 'broken-out']) assert.ok(html.includes('src="' + id + '"'))
  assert.equal(JSON.stringify(pages), before)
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
