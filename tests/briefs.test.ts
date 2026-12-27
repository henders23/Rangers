import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard, start as ashore } from '../src/aboard.ts'
import { asked, asking, briefs, hearOut, picturesOf, ringing, takeCall, wants } from '../src/briefs.ts'
import { chapters, comics } from '../src/missions.ts'
import { missionAt } from '../src/starmap.ts'
import { newTale, sail, unread, validTale } from '../src/tale.ts'
import { goal } from '../src/voyage.ts'

const btn = (act: string, label: string) => `<button data-act="${act}">${label}</button>`
const tools = { btn, art: (name: string) => name, gear: '' }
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
    for (const tab of ['', 'map', 'planet'] as const) assert.ok(aboard(g, { ...ashore(), tab }, 0, tools).includes(briefs[n + 1].asks), n + ' ' + tab)
    takeCall(t)
    assert.ok(!ringing(t))
    hearOut(g)
    const page = aboard(g, { ...ashore(), tab: 'planet', item: goal(t) }, 0, tools)
    assert.ok(page.includes(briefs[n + 1].why) && page.includes(briefs[n + 1].signalArt ? 'Source' : 'Asked by') && page.includes(briefs[n + 1].who.split(',')[0]))
    assert.ok(aboard(g, { ...ashore(), call: true }, 0, tools).includes('t-brief:go'), 'you can hear it again')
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

test('the crew ask for their side jobs before you can go and find them', () => {
  for (let n = 1; n < 12; n++) {
    const g = back(n), t = g.tale!
    assert.ok(!asking(g), 'the call comes first')
    takeCall(t)
    const all = wants(g)
    assert.equal(asking(g), n < 11, 'after Mission ' + n)
    if (!all.length) continue
    assert.ok(all.length <= 4 && all.every((j) => j.id !== 'tale-haul'))
    for (const tab of ['', 'map', 'planet'] as const) {
      const page = aboard(g, { ...ashore(), tab }, 0, tools)
      for (const j of all) assert.ok(page.includes(j.ask) && page.includes('t-asks:' + j.id), j.id)
      assert.doesNotMatch(page, /undefined|NaN/)
    }
    hearOut(g)
    assert.ok(!asking(g))
    assert.match(aboard(g, { ...ashore(), tab: 'map' }, 0, tools), /side mission/i)
    assert.ok(aboard(g, { ...ashore(), asks: true }, 0, tools).includes(all[0].ask), 'you can ask them again')
    t.done.push(all[0].id)
    assert.ok(!aboard(g, { ...ashore(), asks: true }, 0, tools).includes('t-asks:' + all[0].id), 'not once it’s done')
  }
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
