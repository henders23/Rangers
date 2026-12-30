import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { personnelFile } from '../src/desk.ts'
import { aboard } from '../src/aboard.ts'
import { start, type Place } from '../src/home.ts'
import { briefs } from '../src/briefs.ts'
import { chapters, comics, decisions } from '../src/missions.ts'
import { offer, newTale, sail, expiring, jobs, validTale, boarders } from '../src/tale.ts'
import { escort, rescue } from '../src/crossings.ts'
import { shipbook } from '../src/shipbook.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { goal } from '../src/voyage.ts'

const tools = {
  btn: (act: string, text: string) => `<button data-act="${act}">${text}</button>`,
  art: (name: string) => name,
}
const page = (g: ReturnType<typeof newTale>, at: Partial<Place> = {}) => aboard(g, { ...start(), ...at }, tools)
function home() {
  const g = newTale()
  Object.assign(g.tale!, {
    step: 'home',
    box: 'opened',
    heard: [...Object.keys(comics), 'brief.1', 'brief.2', 'asks.1', 'supper-0'],
  })
  return g
}
test('crew, desk and journal work across every story chapter without revealing the next call', () => {
  for (const key in chapters) {
    const g = newTale(),
      t = g.tale!
    t.mission = Number(key)
    t.heard = ['brief.' + key]
    for (const step of ['table', 'breach', 'home'] as const) {
      if (key === '12' && step === 'home') continue
      t.step = step
      const original = JSON.stringify(g)
      const views: Partial<Place>[] = [
        {}, { desk: 'desk' }, { desk: 'recap' }, { tab: 'ship' }, { tab: 'map' },
        ...['story', 'chose', 'done', 'people'].map((sub): Partial<Place> => ({ desk: 'desk', open: 'log', sub })),
        ...boarders(t).flatMap((who) => ['kit', 'nums', 'file'].map((fold) => ({ who, fold }))),
        ...[100, 101, 102].map((who) => ({ who, fold: 'nums' })),
      ]
      for (const [n, html] of [...views.map((view) => page(g, view)), ...boarders(t).map((i) => personnelFile(g, i, tools.art))].entries()) {
        assert.doesNotMatch(html, /undefined|NaN/, key + step + n)
        for (const [, img] of html.matchAll(/src="([^"]+)"/g)) assert.ok(existsSync('public/comic/' + img + '.webp'), img)
      }
      if (key !== '12' && step !== 'home') assert.ok(!page(g, { desk: 'desk', open: 'log', sub: 'people' }).includes(briefs[+key + 1].asks))
      assert.equal(JSON.stringify(g), original)
    }
  }
})
test('tracking survives saves and departure archives only outstanding one-off jobs', () => {
  const g = home(),
    t = g.tale!
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  t.done.push('tale-scrap')
  g.credits = 0
  t.tracked = 'tale-ward'
  assert.equal(decodeCheckpoint(JSON.stringify(g))!.tale!.tracked, 'tale-ward')
  assert.ok(jobs(g).some((j) => j.id === 'tale-haul'))
  assert.match(page(g, { tab: 'map' }), /Tracked/)
  assert.deepEqual(
    expiring(g).map((j) => j.id),
    ['tale-notice', 'tale-ward'],
  )
  const warning = page(g, { desk: 'leave' })
  assert.match(warning, /You’ll leave 2 side jobs behind/)
  assert.match(warning, /data-act="t-depart"/)
  t.at = goal(t)
  sail(g)
  assert.ok(validTale(t))
  assert.equal(t.tracked, undefined)
  assert.deepEqual(t.expired, ['tale-notice', 'tale-ward'])
  assert.match(page(g, { desk: 'desk', open: 'log', sub: 'done' }), /Left behind.*Ward Nine/)
})
test('required calls take precedence and the original briefing can be replayed', () => {
  const g = newTale(),
    place = { desk: 'recap' } as const
  assert.match(page(g, place), /Take the job/)
  g.tale!.heard.push('brief.1')
  assert.match(page(g, place), /Previously on Kestrel 9/)
  assert.match(page(g, { ...place, call: true }), /The Dead-Zone Contract/)
})

test('the ship can lose a pursuit as well as jobs on the board', () => {
  const g = home()
  g.tale!.watch!.parley = 'chase'
  assert.ok(expiring(g).some((j) => j.id === 'tale-courier'))
  assert.match(page(g, { desk: 'leave' }), /Crane will get away/)
  sail(g)
  assert.equal(g.tale!.watch!.parley, 'lapsed')
  assert.ok(g.tale!.expired?.includes('tale-courier'))
})

test('debrief entries and personnel records reflect the save and cannot add markup', () => {
  const g = home()
  g.tale!.lastChanges = ['<button>Untrusted</button>']
  Object.assign(g.roster.members[3], { missions: 6, kills: 12, wounds: 2 })
  assert.match(personnelFile(g, 3, tools.art), /Deck Ribbon/)
  assert.match(page(g, { who: 3, fold: 'file' }), /Steady Hand/)
  assert.match(page(g, { desk: 'recap' }), /&lt;button&gt;/)
  assert.ok(!validTale({ ...g.tale!, tracked: 'unknown' }))
})

test('picking a squad shows the deck and leaves the campaign alone', () => {
  const g = home(), before = JSON.stringify(g)
  const html = page(g, { muster: { job: 'tale-ward', team: [0, 1, 3, 2] }, intel: true })
  assert.match(html, /class="deckmap"/)
  assert.match(html, /Grist/)
  assert.match(html, /data-act="t-go:tale-ward"/)
  assert.equal(JSON.stringify(g), before)
})
test('every story choice shows what each answer costs before you give it', () => {
  for (const mission of [1, ...Object.keys(decisions).map(Number)]) {
    const g = newTale(), t = g.tale!
    Object.assign(t, { mission, step: 'offer', heard: [...Object.keys(comics), 'brief.' + mission] })
    const html = page(g), options = decisions[mission]?.options ?? offer
    assert.equal(html.match(/data-act="t-box:/g)?.length, Object.keys(options).length)
    assert.doesNotMatch(html, /undefined|NaN/)
    for (const [id, o] of Object.entries(options)) {
      assert.ok(html.includes(`data-act="t-box:${id}"`) && html.includes(o.label))
      if (id !== 'stayed') for (const term of o.terms) assert.ok(html.includes(term), term)
    }
    for (const [, img] of html.matchAll(/src="([^"]+)"/g)) assert.ok(existsSync('public/comic/' + img + '.webp'), img)
  }
})
test('Redline-9 and the launches show who’s left to reach, and close each one as you go', () => {
  const g = newTale(), t = g.tale!
  Object.assign(t, { mission: 2, step: 'offer' })
  assert.match(shipbook(g, 'rescue', tools.art), /data-act="sb:close"/)
  rescue(g, 0)
  const after = shipbook(g, 'rescue', tools.art)
  assert.match(after, /4 of 9 aboard/)
  assert.match(after, /60 seconds left/)
  assert.doesNotMatch(after, /data-act="(rescue:0|sb:close)"/)
  assert.match(after, /data-act="rescue:3"/)
  Object.assign(t, { mission: 6, step: 'home' })
  escort(g, 1)
  assert.deepEqual([...shipbook(g, 'boats', tools.art).matchAll(/data-act="([^"]+)"/g)].map((m) => m[1]), ['boat:0', 'boat:2'])
})
test('the way to the crew, the ship and the map is always in the same place, and only one of them is lit', () => {
  const g = home()
  const bar = (at: Partial<Place>) => page(g, at).match(/<div class="o-tabs".*?<\/div>/)?.[0] ?? ''
  for (const [tab, lit] of [['', 'crew'], ['ship', 'ship'], ['map', 'map'], ['hire', 'crew']] as const) {
    const nav = bar({ tab })
    assert.deepEqual([...nav.matchAll(/data-act="(t-tab:\w+)"/g)].map(([, act]) => act), ['t-tab:crew', 't-tab:ship', 't-tab:map'])
    assert.deepEqual([...nav.matchAll(/class="on[^"]*" data-act="t-tab:(\w+)"/g)].map(([, on]) => on), [lit])
    if (tab !== 'hire') assert.ok(!page(g, { tab }).includes('t-shut'), 'nothing to shut on ' + lit)
  }
  assert.ok(bar({ who: 1 }), 'somebody’s locker is still with the crew')
  g.tale!.step = 'table'
  assert.ok(bar({}) && bar({ desk: 'desk' }).includes('class="on"'))
  assert.match(page(g, { desk: 'desk' }), /data-act="t-tab:"/)
})
