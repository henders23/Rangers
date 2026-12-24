import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard, start } from '../src/aboard.ts'
import { takeCall } from '../src/briefs.ts'
import { boards, chapters } from '../src/missions.ts'
import { course, drawn, jobAt, missionAt, worlds } from '../src/starmap.ts'
import { canGo, jobs, newTale, sideJob } from '../src/tale.ts'
import { mission } from './fixtures.ts'

const tools = { btn: (id: string, label: string) => `<button data-act="${id}">${label}</button>`, art: (n: string) => n, gear: '' }
const map = (g: ReturnType<typeof newTale>, item = '') => aboard(g, { ...start(), tab: 'map', item }, 0, tools)

test('every mission and side job is somewhere on the map', () => {
  for (const n of Object.keys(chapters)) assert.ok(worlds[missionAt[Number(n)]], 'Mission ' + n + ' needs a line in missionAt')
  const wanted = Object.keys(boards).flatMap((n) => ['stayed', 'left'].flatMap((c) => boards[Number(n)](c)))
  for (const id of ['tale-scrap', 'tale-toll', 'tale-notice', 'tale-ward', 'tale-haul', ...wanted]) assert.ok(worlds[jobAt[id]], id + ' needs a line in jobAt')
  for (const id of Object.keys(jobAt)) assert.ok(sideJob(id), id + ' isn’t a job')
})
test('every planet has its picture, and a way to every other one', () => {
  for (const a of Object.keys(worlds)) {
    assert.ok(existsSync(`public/comic/world-${a}.webp`), a)
    for (const b of Object.keys(worlds)) assert.ok(course(a, b).length, a + ' to ' + b)
  }
})
test('new places turn up when the story gets to them', () => {
  const t = { ...newTale(5).tale!, step: 'home' as const }
  for (const n of Object.keys(chapters).map(Number)) {
    const known = drawn({ ...t, mission: n })
    assert.ok(known.includes(missionAt[n]))
    for (const a of known) for (const b of known) assert.ok(course(a, b, known).length, a + ' to ' + b + ' after Mission ' + n)
    if (n < 6) assert.ok(!known.includes('forge'), 'nobody’s heard of the Star-Forge yet')
  }
  assert.equal(drawn({ ...t, mission: 12 }).length, Object.keys(worlds).length)
})
test('the map offers the work there is, and nowhere else to go', () => {
  const g = newTale(5)
  takeCall(g.tale!)
  assert.match(map(g), /data-act="t-tab:"/, 'in the middle of a mission it only points you back to it')
  assert.doesNotMatch(map(g), /t-sail|t-go/)
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  assert.match(map(g), /data-act="t-sail"/, 'it opens on the story')
  for (const j of jobs(g)) {
    assert.match(map(g, jobAt[j.id]), new RegExp(`data-act="t-go:${j.id}"`))
    assert.ok(canGo(g, j.id))
  }
  assert.doesNotMatch(map(g, 'anchor'), /t-sail|t-go/)
})
