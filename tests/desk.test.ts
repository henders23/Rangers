import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { desk, tracked } from '../src/desk.ts'
import { aboard, start } from '../src/aboard.ts'
import { briefs } from '../src/briefs.ts'
import { chapters, comics } from '../src/missions.ts'
import { newTale, sail, expiring, jobs, validTale, boarders } from '../src/tale.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { goal } from '../src/voyage.ts'

const tools = {
  btn: (act: string, text: string) => `<button data-act="${act}">${text}</button>`,
  art: (name: string) => name,
  gear: '',
}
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
      for (const view of [
        'desk',
        'missions',
        'recap',
        'crew',
        'log',
        'log-decisions',
        'log-people',
        'log-places',
        'debrief',
        ...boarders(t).map((i) => 'file-' + i),
      ]) {
        const html = desk(g, view, tools.art)
        assert.doesNotMatch(html, /undefined|NaN/, key + view)
        for (const [, img] of html.matchAll(/src="([^"]+)"/g)) assert.ok(existsSync('public/comic/' + img + '.webp'), img)
        if (view === 'log-people' && key !== '12') assert.ok(!html.includes(briefs[+key + 1].asks))
      }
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
  assert.equal(tracked(decodeCheckpoint(JSON.stringify(g))!)?.id, 'tale-ward')
  assert.ok(jobs(g).some((j) => j.id === 'tale-haul'))
  assert.match(aboard(g, { ...start(), tab: 'map' }, 0, tools), /trackedJob[^>]*|Tracked/)
  assert.deepEqual(
    expiring(g).map((j) => j.id),
    ['tale-notice', 'tale-ward'],
  )
  const warning = desk(g, 'leave', tools.art)
  assert.match(warning, /Ward Nine/)
  assert.match(warning, /Leave anyway/)
  t.at = goal(t)
  sail(g)
  assert.ok(validTale(t))
  assert.equal(t.tracked, undefined)
  assert.deepEqual(t.expired, ['tale-notice', 'tale-ward'])
  assert.match(desk(g, 'missions', tools.art), /Expired/)
})
test('required calls take precedence and the original briefing can be replayed', () => {
  const g = newTale(),
    place = { ...start(), desk: 'recap' }
  assert.match(aboard(g, place, 0, tools), /Take the job/)
  g.tale!.heard.push('brief.1')
  assert.match(aboard(g, place, 0, tools), /Previously on Kestrel 9/)
  assert.match(aboard(g, { ...place, call: true }, 0, tools), /The Dead-Zone Contract/)
})

test('the ship can lose a pursuit as well as jobs on the board', () => {
  const g = home()
  g.tale!.watch!.parley = 'chase'
  assert.ok(expiring(g).some((j) => j.id === 'tale-courier'))
  assert.match(desk(g, 'leave', tools.art), /Final Demand/)
  sail(g)
  assert.equal(g.tale!.watch!.parley, 'lapsed')
  assert.ok(g.tale!.expired?.includes('tale-courier'))
})

test('debrief entries and personnel records reflect the save and cannot add markup', () => {
  const g = home()
  g.tale!.lastChanges = ['<button>Untrusted</button>']
  Object.assign(g.roster.members[3], { missions: 6, kills: 12, wounds: 2 })
  assert.match(desk(g, 'file-3', tools.art), /Deck Ribbon/)
  assert.match(desk(g, 'file-3', tools.art), /Steady Hand/)
  assert.match(desk(g, 'debrief', tools.art), /&lt;button&gt;/)
  assert.ok(!validTale({ ...g.tale!, tracked: 'unknown' }))
})

test('the optional story view uses the chosen team and keeps the operation intact', () => {
  const g = home()
  const muster = { job: 'tale-ward', team: [0, 1, 3, 2], from: 'planet' as const, plan: true, context: true }
  const before = JSON.stringify(g)
  const html = aboard(g, { ...start(), muster }, 0, tools)
  assert.match(html, /What your squad brings/)
  assert.match(html, /Grist/)
  assert.match(html, /Operation/)
  assert.equal(JSON.stringify(g), before)
})
