import { favours } from '../src/favours.ts'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start as ashore } from '../src/home.ts'
import { facts } from '../src/facts.ts'
import { boards } from '../src/missions.ts'
import { isHere, jobPlace } from '../src/voyage.ts'
import { asked, briefs, picturesOf, ringing, takeCall } from '../src/briefs.ts'
import { chapters, comics } from '../src/missions.ts'
import { missionAt } from '../src/starmap.ts'
import { jobs, newTale, sail, unread, validTale } from '../src/tale.ts'

const btn = (act: string, label: string) => `<button data-act="${act}">${label}</button>`
const tools = { btn, art: (name: string) => name }
// Just back from a mission, with its comics read and nobody having rung yet.
const back = (mission: number, heard = Object.keys(comics)) => {
  const g = newTale(5)
  Object.assign(g.tale!, { mission, step: 'home', at: missionAt[mission], heard: [...heard], choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'lent', wray: 'cleared', late: 'humans' })
  return g
}

test('every mission starts with somebody asking for something, in a line', () => {
  assert.deepEqual(Object.keys(briefs), Object.keys(chapters))
  for (const b of Object.values(briefs)) {
    for (const name of picturesOf(b)) assert.ok(existsSync(new URL(`../public/comic/${name}.webp`, import.meta.url)), name)
    assert.ok(b.asks.length <= 80, b.asks)
    assert.ok(!b.hail !== !b.back && (b.hail ?? b.back)!.length <= 48, 'Brack says one thing')
    assert.ok(b.asks.toLowerCase().includes(b.where.toLowerCase()), 'nobody says where: ' + b.asks)
    assert.ok(b.why && b.why.length <= 64, 'nobody says why: ' + b.why)
    assert.ok(b.job.length <= 32 && b.pays.length <= 16, b.job)
  }
})

test('the call comes once a mission, before anything else', () => {
  const g = newTale(), t = g.tale!
  assert.ok(ringing(t))
  takeCall(t)
  assert.ok(!ringing(t) && validTale(t))
  Object.assign(t, { mission: 4, step: 'table' })
  assert.ok(ringing(t) && unread(t))
  takeCall(t)
  assert.ok(!ringing(t) && unread(t))
  assert.equal(t.heard.length, 2)
  t.step = 'offer'
  assert.ok(!ringing(t))
})

test('the next mission is given to you before you can go and find it', () => {
  for (let n = 1; n < 12; n++) {
    const g = back(n), t = g.tale!
    assert.equal(asked(t), n + 1)
    assert.ok(ringing(t), 'nobody rang about ' + (n + 1))
    // Not even the map gets in first.
    for (const tab of ['', 'map', 'ship'] as const) assert.ok(aboard(g, { ...ashore(), tab }, tools).includes(briefs[n + 1].asks), n + ' ' + tab)
    takeCall(t)
    assert.ok(!ringing(t))
    const page = aboard(g, ashore(), tools)
    assert.ok(page.includes(briefs[n + 1].job) && page.includes(chapters[n + 1].title) && /Get ready|Set course/.test(page))
    assert.ok(aboard(g, { ...ashore(), open: 'log', sub: 'people' }, tools).includes('t-call'))
    assert.ok(aboard(g, { ...ashore(), call: true }, tools).includes(briefs[n + 1].asks), 'you can hear it again')
    sail(g)
    assert.ok(t.mission === n + 1 && !ringing(t), 'nobody says it twice')
  }
})

test('the last mission’s story finishes before anybody rings about the next', () => {
  const t = back(6, []).tale!
  assert.ok(unread(t) && !ringing(t))
  t.heard.push(unread(t)!)
  assert.ok(ringing(t))
})

test('side jobs wait on the map, and say plainly what they are', () => {
  for (let n = 1; n < 12; n++) {
    const g = back(n), t = g.tale!
    takeCall(t)
    const work = jobs(g)
    const page = aboard(g, ashore(), tools), closed = aboard(g, { ...ashore(), tab: 'map' }, tools)
    assert.equal(/side jobs?</.test(page), work.some((j) => j.id !== 'tale-courier'), 'the Map tab counts them')
    for (const j of work) {
      if (j.id === 'tale-courier') continue
      assert.ok(!closed.includes(facts[j.id]), 'folded until you want it')
      const open = aboard(g, { ...ashore(), tab: 'map', item: jobPlace(t, j.id), job: j.id }, tools)
      assert.ok(open.includes(facts[j.id]) && open.includes('t-job:' + j.id) && open.includes('t-ready:' + j.id) === isHere(t, j.id) && open.includes(j.enemies.length ? 'Ship fight' : favours[j.id] ? 'Small job' : 'Squad mission'), j.id)
    }
  }
  const every = Object.keys(boards).flatMap((n) => ['stayed', 'left'].flatMap((c) => boards[Number(n)](c)))
  for (const id of ['tale-scrap', 'tale-toll', 'tale-notice', 'tale-ward', 'tale-haul', 'tale-courier', ...every]) assert.ok(facts[id]?.length > 30 && facts[id].length <= 150, id + ' needs a line in facts')
})

test('the listing, beacon and recording lead to a first introduction at Halfway', () => {
  assert.deepEqual([1, 2, 3].map(n => briefs[n].who), ['Public contract board', 'Distress beacon', 'Commander Vance, recorded'])
  for (const n of [1, 2, 3]) {
    assert.doesNotMatch(JSON.stringify([briefs[n], picturesOf(briefs[n])]), /skarn/i)
  }
  assert.match(briefs[4].who, /^Skarn, Krell broker/)
  assert.match(briefs[4].hail!, /Hask/)
  assert.ok(picturesOf(briefs[4]).includes('face-skarn'))
})
