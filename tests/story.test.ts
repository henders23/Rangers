import assert from 'node:assert/strict'
import test from 'node:test'
import { available, jump, missions, newGame, resolve, story, upgrade } from '../src/campaign.ts'
import { decide, epilogue, pending, shared } from '../src/story.ts'
import { readCheckpoint } from '../src/save.ts'
import { engage, evade, locking, step, fire, canBoard, outcome, power } from '../src/battle.ts'
import { storyDeck, moves } from '../src/tactics.ts'
import { lifeline } from '../src/roster.ts'

test('all twelve campaign paths resume between choices, pay once and leave patrol space open', () => {
  for (const gate of ['open', 'patrol'])
    for (const ally of [0, 1, 2])
      for (const ending of ['charter', 'keeper']) {
        let g = newGame()
        upgrade(g, 'guns')
        upgrade(g, 'guns')
        for (let n = 1; n <= 9; n++) {
          const m = story(g)!
          assert.equal(m.story, n)
          assert.deepEqual(
            available(g).filter((x) => x.story),
            [m],
          )
          jump(g, m.port)
          if (n === 4) assert.equal(m.id, gate === 'open' ? 'voices' : 'seal')
          if (n === 7) assert.equal(m.id, ['convoy', 'sanctuary', 'heir'][ally])
          if (m.enemies.length) {
            const b = engage(g, m)
            power(b, 2, -1)
            power(b, 0, 1)
            b.paused = false
            if (m.id === 'dawn') assert.ok(b.allies.length >= 1)
            for (let i = 0; i < 240 && !outcome(b) && !b.paused; i++) {
              fire(b)
              if (locking(b) >= 0) evade(b)
              step(b, 0.25, () => 1)
            }
            if (m.capture) assert.ok(canBoard(b))
            else assert.equal(outcome(b), 'won', m.title)
          }
          const credits = g.credits, wings = g.fleet.filter((x) => x.active).length
          resolve(g, m, true, 100, m.capture ? 'Warden' : '')
          resolve(g, m, true, 100, m.capture ? 'Warden' : '')
          assert.equal(g.credits, credits + m.reward + (m.capture ? 250 : 0) - (n > 3 ? 200 + 60 * wings : 0))
          g = readCheckpoint(JSON.stringify(g))
          if (n % 3 === 0) {
            assert.equal(pending(g), m.id)
            assert.equal(story(g), undefined)
            assert.ok(!decide(g, 'invalid'))
            const action = n === 3 ? gate : n === 6 ? 'ally' + ally : ending
            assert.ok(decide(g, action))
            assert.ok(!decide(g, action))
            g = readCheckpoint(JSON.stringify(g))
          }
        }
        assert.equal(g.alliance, ally)
        assert.equal(g.finale, ending)
        assert.equal(g.completed.length, 9)
        assert.ok(epilogue(g))
        assert.equal(story(g), undefined)
        resolve(g, lifeline(g), true, 100)
        assert.equal(g.roster.rescues, 1)
      }
})
test('v4 commanders continue at the correct branch with their original rewards', () => {
  const { alliance, finale, ...old } = newGame()
  old.ending = shared
  old.completed = ['echo', 'relay', 'gate']
  const g = readCheckpoint(JSON.stringify({ ...old, version: 4 }))
  assert.equal(story(g)?.id, 'voices')
  assert.equal(g.credits, old.credits)
  assert.equal(g.alliance, -1)
})
test('every authored infantry deck has clear landing tiles, reachable objectives and accessible approaches to every drone', () => {
  const g = newGame()
  for (const m of missions.filter((m) => !m.enemies.length)) {
    const t = storyDeck(m.id, false, g.roster)
    const taken = [...t.units.map((u) => u.pos), ...t.cover]
    assert.equal(new Set(taken).size, taken.length)
    const u = t.units[0]
    const seen = new Set([u.pos])
    t.units.slice(1).forEach((x) => (x.hp = 0))
    for (const pos of seen) {
      u.pos = pos
      moves(t, u).forEach((p) => seen.add(p))
    }
    if (t.extraction) {
      assert.ok(seen.has(t.objective))
      assert.ok(seen.has(t.exit))
    }
    for (const other of t.units.slice(1)) assert.ok(seen.has(other.pos), m.title)
  }
})
