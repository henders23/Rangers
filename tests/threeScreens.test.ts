import assert from 'node:assert/strict'
import test from 'node:test'
import { deckNotes } from '../src/fieldOrders.ts'
import { forHire, hire } from '../src/hiring.ts'
import { chapters } from '../src/missions.ts'
import { eligible, profiles, train } from '../src/roster.ts'
import { drawn, jobAt, missionAt, worlds } from '../src/starmap.ts'
import { act, canSail, decks, land, newTale, signOn } from '../src/tale.ts'
import { learnt } from '../src/training.ts'
import { arrive, depart, fitPart, fresh, partReady, stock, wear } from '../src/voyage.ts'
import { view } from './look.ts'

const home = (mission = 1) => {
  const g = newTale(5, 'Captain')
  Object.assign(g.tale!, { mission, step: 'home', box: 'opened', choice: mission > 1 ? 'stayed' : '', truth: mission > 3 ? 'truth' : '', ledger: mission > 4 ? 'leaked' : '', pact: mission > 6 ? 'shared' : '', wray: mission > 7 ? 'forced' : '', pods: mission > 10 ? 'covered' : '', at: missionAt[mission] })
  signOn(g)
  g.credits = 9000
  return g
}

test('there are three screens, and each is one press from the others', () => {
  const g = home(2)
  for (const tab of ['ship', 'roster', 'map'] as const) {
    const page = view(g, { tab })
    assert.deepEqual([...page.matchAll(/data-act="t-tab:(\w+)"/g)].map((m) => m[1]).slice(0, 3), ['ship', 'roster', 'map'])
    assert.doesNotMatch(page, /undefined|NaN|\[object/)
  }
})
test('there are about a dozen places, and every mission and side job is at one of them', () => {
  assert.ok(Object.keys(worlds).length <= 14, String(Object.keys(worlds).length))
  for (let m = 1; m < 12; m++) {
    const g = home(m), next = missionAt[m + 1]
    assert.ok(worlds[next], String(m + 1))
    if (g.tale!.at === next || m > 10) continue
    assert.ok(drawn(g.tale!).includes(next), 'Mission ' + (m + 1) + ' is on the map')
    const f = depart(g, next)
    assert.ok(f, 'and she can get there')
    arrive(g, f)
    assert.equal(g.tale!.at, next)
    assert.ok(canSail(g.tale!))
  }
  for (const at of Object.values(jobAt)) assert.ok(worlds[at])
})
test('flying costs nothing', () => {
  const g = home(3), before = [g.credits, g.day, g.hull]
  arrive(g, depart(g, missionAt[4])!)
  assert.deepEqual([g.credits, g.day, g.hull], before)
})
test('each act has something new for the crew and one more level for each part of the ship', () => {
  let had = 0
  for (const m of [1, 3, 6]) {
    const g = home(m), all = stock(g.tale!)
    assert.ok(all.length > had && fresh(g.tale!).length)
    had = all.length
    const level = act(g.tale!)
    for (const part of ['armor', 'guns', 'shield'] as const) {
      while (partReady(g, part)) assert.ok(fitPart(g, part))
      assert.equal(g.level[part], Math.min(3, level))
    }
    const n = all.at(-1)!
    for (const slot of ['gun', 'gear'] as const) wear(g, 0, n, slot)
    assert.ok(g.roster.members[0].owned.includes(n))
  }
})
test('everybody gets three skills to pick, and no more', () => {
  const g = home(9), m = g.roster.members[1]
  m.xp = 999
  m.rank = eligible(m)
  assert.equal(learnt(m.rank), 3)
  for (let i = 0; i < 6; i++) train(g, 1, 0)
  assert.equal(m.path.length, 3)
})
test('the dead stay on the roster, crossed out, and whoever you hire goes on it', () => {
  const g = home(4), id = forHire(g)[0]
  assert.ok(hire(g, id))
  g.tale!.lost = [1]
  g.tale!.fallen = { 1: { day: 2, job: 'tale-docks', said: 0 } }
  const page = view(g, { tab: 'roster' })
  assert.ok(page.includes(profiles[id].name) && page.includes(profiles[1].name))
  assert.match(page, /gone|dead|lost/)
})
test('what’s urgent on a deck comes with the words for it, and the plans are always two', () => {
  for (const id of Object.keys(decks)) for (const n of deckNotes(land(home(9), id))) assert.ok(n.text.length > 3 && typeof n.urgent === 'boolean', id)
  for (const c of Object.values(chapters)) assert.ok(c.plans.length >= 2)
})
