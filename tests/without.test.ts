import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { aboard } from '../src/aboard.ts'
import { maxHull, type Campaign } from '../src/campaign.ts'
import { one } from '../src/home.ts'
import { chapters, comics, decisions } from '../src/missions.ts'
import { wordsOf, type Beat } from '../src/pages.ts'
import { profiles } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { asker, boarders, decide, jobs, newTale, onTheTable, party, plans, signOn, type Tale } from '../src/tale.ts'
import { about, missing, pictured, spoken, without } from '../src/without.ts'

const crew = [1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14]
// Each of them on their own, and then all of them.
const funerals = [...crew.map((i) => [i]), [1, 2], [2, 3], crew]
const paths = [{ choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared', late: 'humans', pods: 'covered' }, { choice: 'left', truth: 'buried', ledger: 'sold', pact: 'lent', wray: 'forced', late: 'krell', pods: 'pushed' }]
function at(mission: number, dead: number[], path = 0) {
  const g = newTale(5), t = g.tale!, p = paths[path]
  Object.assign(t, { mission, step: 'home', box: path ? 'opened' : 'sold', choice: mission > 1 ? p.choice : '', truth: mission > 3 ? p.truth : '', ledger: mission > 4 ? p.ledger : '', pact: mission > 6 ? p.pact : '', wray: mission > 7 ? p.wray : '', late: mission > 8 ? p.late : '', pods: mission > 10 ? p.pods : '', heard: Object.keys(comics) })
  g.hull = maxHull(g)
  for (const id of ['tale-ring', 'tale-chapel', 'tale-loader']) t.done.push(id)
  signOn(g)
  bury(g, dead)
  return g
}
function bury(g: Campaign, dead: number[]) {
  const t = g.tale!
  for (const i of dead) if (boarders(t).includes(i)) {
    t.lost.push(i)
    g.roster.members[i].hired = false
  }
  const here = boarders(t)
  g.roster.slots = here.slice(0, 3)
  t.fourth = here[3] ?? -1
}
const file = (art: string) => existsSync(new URL(`../public/comic/${art}.webp`, import.meta.url))
const tools = { btn: (id: string, label: string) => `<button data-act="${id}">${label}</button>`, art: (n: string) => n }
const place = { desk: '', talk: '', said: -1, who: undefined } as never
const pictures = (b: Beat) => 'panels' in b ? b.panels.map((p) => p.art) : 'cast' in b ? b.illustration ? [b.illustration] : [] : b.picture ? [b.picture] : []

test('no comic shows or quotes anybody who’s dead', () => {
  let checked = 0
  for (const [id, { mission, beats }] of Object.entries(comics)) for (const path of [0, 1]) for (const dead of funerals) {
    const t = at(mission, dead, path).tale!, gone = new Set(t.lost)
    if (!gone.size) continue
    const list = typeof beats === 'function' ? beats(t) : beats, shown = without(list, gone)
    for (const b of shown) {
      const where = id + ' without ' + dead.map((i) => profiles[i].name).join()
      if ('cast' in b) assert.ok(!b.cast.some((who) => gone.has(who as number)) && b.lines.every(([who]) => !gone.has(who as number)), where)
      for (const art of pictures(b)) {
        assert.ok(!missing(art, gone), where + ': ' + art)
        assert.ok(file(art), art)
      }
      checked++
    }
  }
  assert.ok(checked > 1000)
})
test('a comic with everybody in it is left alone', () => {
  for (const { beats } of Object.values(comics)) if (typeof beats !== 'function') assert.equal(without(beats, new Set()), beats)
})
test('every picture that needs one has a stand-in, and nothing’s on the page twice', () => {
  for (const art of Object.keys(pictured)) assert.ok(file(art), art)
  for (const [id, { mission, beats }] of Object.entries(comics)) for (const dead of funerals) {
    const t = at(mission, dead).tale!, list = without(typeof beats === 'function' ? beats(t) : beats, new Set(t.lost))
    for (const b of list) if ('panels' in b) assert.equal(new Set(b.panels.map((p) => p.art)).size, b.panels.length, id + ' without ' + dead)
  }
})
test('the council, the decisions and the results leave out whoever’s gone', () => {
  for (let mission = 1; mission <= 12; mission++) for (const dead of funerals) for (const path of [0, 1]) {
    const g = at(mission, dead, path), t = g.tale!, gone = new Set(t.lost)
    t.step = 'table'
    assert.ok(onTheTable(t).includes(chapters[mission].plans.find((id) => plans[id].who === 0)!), 'the Captain’s always got a plan')
    assert.ok(onTheTable(t).every((id) => !gone.has(plans[id].who)))
    assert.ok(one(g, place, tools.art).length > 500)
    const page = (html: string) => {
      const said = [...html.matchAll(/<cite>([^<]*)<\/cite>|<p class="o-says"><b>([^<]*)<\/b>/g)].map((m) => m[1] ?? m[2])
      for (const i of gone) assert.ok(!said.includes(profiles[i].name), `${profiles[i].name} speaks after Mission ${mission}`)
      for (const [, art] of html.matchAll(/class="o-full" src="([^"]+)"/g)) assert.ok(!missing(art, gone), art)
    }
    const hard = decisions[mission]
    if (!hard) continue
    const field = hard.field as 'wray'
    for (const id of Object.keys(hard.options)) {
      const h = structuredClone(g)
      Object.assign(h.tale!, { step: 'offer', [field]: '' })
      page(aboard(h, place, tools))
      decide(h, id)
      page(aboard(h, place, tools))
    }
  }
})
test('Brack doesn’t answer somebody who isn’t there', () => {
  assert.deepEqual(spoken([[2, 'Sit down.'], [0, 'No.']], new Set([2])), [])
  assert.deepEqual(spoken([[2, 'Sit down.'], [0, 'No.']], new Set([3])), [[2, 'Sit down.'], [0, 'No.']])
})
