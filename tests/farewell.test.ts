import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { ending, rollCall } from '../src/act4.ts'
import type { Campaign } from '../src/campaign.ts'
import { crew, eulogy, saidFor } from '../src/eulogies.ts'
import { farewellPage, layToRest, mourned, mourner } from '../src/farewell.ts'
import { wordsOf } from '../src/pages.ts'
import { firstRecruit, recruits } from '../src/recruits.ts'
import { profiles } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { boarders, comeHome, land, newTale, signOn } from '../src/tale.ts'
import { comics } from '../src/missions.ts'

const everybody = [...Object.keys(crew).map(Number), ...recruits.map((_, i) => firstRecruit + i)]
const soldier = firstRecruit + 3
// Home after Mission 3 with a soldier aboard, about to lose somebody on a side job.
function home() {
  const g = newTale(5, 'Captain'), t = g.tale!
  Object.assign(t, { mission: 3, step: 'home', box: 'sold', choice: 'left', heard: Object.keys(comics), hands: [soldier] })
  signOn(g)
  return g
}
function lose(g: Campaign, ids: number[], won = true) {
  const deck = land(g, 'tale-haul', [0, ...ids])
  for (const u of deck.units) if (ids.includes(u.id) && !u.hostile) Object.assign(u, { hp: 0, dead: true })
  if (won) Object.assign(deck, { secured: true })
  comeHome(g, 'tale-haul', won, { tactical: deck })
}
const read = (g: Campaign) => { delete g.tale!.news; delete g.tale!.report }

test('everybody who can die has two things said for them, and somebody aboard to go first', () => {
  for (const id of everybody) {
    const { by, words } = eulogy(id)
    assert.ok([4, 9].includes(by.at(-1)![0]), profiles[id].name)
    assert.notEqual(words[0], words[1])
    for (const line of [...words, ...by.map(([, x]) => x)]) assert.ok(line.length <= 84 && !/['"]/.test(line), line)
    for (const x of words) assert.ok(x.length <= 80, x)
    assert.ok(!by.some(([who]) => who === id))
  }
  assert.equal(everybody.length, profiles.length - 3, 'everybody but Brack, Sira and Juno')
})

test('a death is followed by a farewell, once the reports are read, and then it’s over', () => {
  const g = home(), t = g.tale!
  lose(g, [1, soldier])
  assert.deepEqual([...t.lost].sort((a, b) => a - b), [1, soldier])
  assert.equal(mourned(t), undefined, 'not while there’s a report up')
  read(g)
  const first = mourned(t)!, html = farewellPage(g, first, String)
  assert.ok(html.includes(profiles[first].name) && html.includes('data-act="t-rest:1"') && html.includes('Odds and Ends'))
  assert.ok(layToRest(g, 1))
  const second = mourned(t)!
  assert.notEqual(second, first)
  assert.ok(!layToRest(g, 2) && layToRest(g, 0))
  assert.equal(mourned(t), undefined)
  assert.ok(!layToRest(g, 0))
  assert.ok(t.watch!.pages.some((p) => p.title === 'In memory of ' + profiles[first].name && p.text.includes(eulogy(first).words[1])))
  const saved = decodeCheckpoint(JSON.stringify(g))
  assert.deepEqual(saved?.tale?.fallen, t.fallen)
})

test('a farewell waits until the mission’s over', () => {
  const g = home(), t = g.tale!
  lose(g, [soldier])
  read(g)
  t.step = 'breach'
  assert.equal(mourned(t), undefined)
})

test('nobody dead, captured or lent speaks for anybody', () => {
  for (const id of Object.keys(crew).map(Number)) {
    const g = home(), t = g.tale!
    t.lost = Object.keys(crew).map(Number)
    assert.ok([4, 9].includes(mourner(t, id)[0]))
    t.lost = [id]
    const [who] = mourner(t, id)
    assert.ok([4, 9].includes(who) || boarders(t).includes(who))
    if (who > 9 || who < 4) {
      t.watch!.prisoner = who
      assert.notEqual(mourner(t, id)[0], who)
    }
  }
})

test('a save from before farewells still opens, and isn’t asked for any', () => {
  const g = home(), t = g.tale!
  lose(g, [1])
  read(g)
  delete t.fallen
  assert.equal(mourned(decodeCheckpoint(JSON.stringify(g))!.tale!), undefined)
  // One that's been tampered with doesn't.
  for (const fallen of [{ 2: { day: 1, job: 'tale-haul' } }, { 1: { day: 1, job: 'nowhere' } }, { 1: { day: 1, job: 'tale-haul', said: 2 } }])
    assert.equal(decodeCheckpoint(JSON.stringify({ ...g, tale: { ...t, fallen } } as Campaign)), undefined)
})

test('the ending shows everybody who died, in order, with what was said for them', () => {
  const lost = [1, 15, 18, 25, 6], fallen = { 1: { day: 3, job: 'tale-haul', said: 1 } }
  const pages = rollCall(lost, fallen), words = pages.flatMap(wordsOf)
  assert.equal(pages.length, 2)
  assert.deepEqual(words, lost.flatMap((id) => [profiles[id].name, saidFor(id, fallen)]))
  assert.equal(words[1], eulogy(1).words[1])
  for (const p of pages) if ('panels' in p) for (const x of p.panels) {
    assert.ok(existsSync(new URL('../public/comic/' + x.art + '.webp', import.meta.url)), x.art)
    assert.ok(x.box[0] >= 20 && x.box[0] + x.box[2] <= 1581)
  }
  assert.equal(rollCall([]).length, 0)
  assert.equal(ending({ heart: 'line', lost, pods: 'covered', fallen }).length, ending({ heart: 'line', lost: [], pods: 'covered' }).length + 3)
})
