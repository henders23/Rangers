import assert from 'node:assert/strict'
import test from 'node:test'
import { available, jump, missions, newGame, resolve, story, upgrade } from '../src/campaign.ts'
import { counsel, curtain, decide, epilogue, options, pending, shared, stakes } from '../src/story.ts'
import { readCheckpoint } from '../src/save.ts'
import { fight } from './captain.ts'
import { engage, canBoard } from '../src/battle.ts'
import { storyDeck, moves, strike } from '../src/tactics.ts'
import { timeline } from '../src/timeline.ts'
import { brace } from '../src/conduct.ts'
import { lifeline } from '../src/roster.ts'

test('all twelve campaign paths resume between choices, pay once and leave patrol space open', () => {
  for (const gate of ['open', 'patrol'])
    for (const ally of [0, 1, 2])
      for (const ending of ['charter', 'keeper']) {
        let g = newGame()
        upgrade(g, 'guns')
        upgrade(g, 'guns')
        // Fair dice, thrown the same way every time.
        let seed = 11
        const luck = () => {
          seed = (seed + 0x6d2b79f5) | 0
          let n = Math.imul(seed ^ (seed >>> 15), 1 | seed)
          n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
          return ((n ^ (n >>> 14)) >>> 0) / 4294967296
        }
        const answer = { open: 'refuse', patrol: ally ? 'retain' : 'wire' }[gate]!, fate = ['court', 'erase', 'chair'][ally]
        for (let n = 1; n <= 15; n++) {
          const m = story(g)!
          assert.equal(m.story, n)
          assert.deepEqual(
            available(g).filter((x) => x.story),
            [m],
          )
          jump(g, m.port)
          if (n === 4) assert.equal(m.id, gate === 'open' ? 'voices' : 'seal')
          if (n === 7) assert.equal(m.id, ['convoy', 'sanctuary', 'heir'][ally])
          if (n === 10) assert.equal(m.id, gate === 'open' ? 'bounty' : 'errand')
          if (m.enemies.length) {
            const b = engage(g, m)
            if (m.id === 'dawn' || m.id === 'muster') assert.ok(b.allies.length >= 1)
            // The yard says armour before the big ones.
            if (n >= 9) b.hp = b.full += 12
            const end = fight(b, luck, (x) => !!m.capture && canBoard(x))
            if (m.capture) assert.ok(canBoard(b))
            else assert.equal(end, 'won', m.title)
          }
          // A newspaper pays for the recording, if there is one.
          const credits = g.credits + (m.id === 'ledger' && g.conduct.deeds.tender === 'wire' ? 300 : 0), wings = g.fleet.filter((x) => x.active).length
          resolve(g, m, true, 100, m.capture ? 'Warden' : '')
          resolve(g, m, true, 100, m.capture ? 'Warden' : '')
          assert.equal(g.credits, credits + m.reward + (m.capture ? 250 : 0) - (n === 2 || n === 3 ? 150 : n > 3 ? Math.min(Math.round(m.reward * 0.6), Math.max(200 + 60 * wings, Math.round((credits + m.reward) * 0.15))) : 0))
          g = readCheckpoint(JSON.stringify(g))
          if (n % 3 === 0) {
            assert.equal(pending(g), m.id)
            assert.equal(story(g), undefined)
            assert.ok(!decide(g, 'invalid'))
            const action = n === 3 ? gate : n === 6 ? 'ally' + ally : n === 9 ? answer : n === 12 ? fate : ending
            assert.ok(stakes(g, action).length > 20, action)
            assert.ok(counsel(g)[1])
            assert.ok(decide(g, action))
            const card = curtain(g)
            if (n < 15) {
              assert.equal(card?.act, n / 3 + 1)
              assert.ok(card!.lines.every((line) => line.length > 10))
            }
            assert.ok(!decide(g, action))
            g = readCheckpoint(JSON.stringify(g))
          }
        }
        assert.equal(g.alliance, ally)
        assert.equal(g.finale, ending)
        assert.equal(g.completed.length, 15)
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

test('everyone is offered the twelve, and a name opens another way to end it, and the save keeps it', () => {
  const finish = (mercy: number, dread: number) => {
    const g = newGame()
    Object.assign(g, { ending: shared, alliance: 0, completed: missions.filter((m) => m.story && !['seal', 'sanctuary', 'heir'].includes(m.id)).map((m) => m.id) })
    Object.assign(g.conduct, { mercy, dread })
    g.conduct.trust = [0, 1, 0, 3, 0, 0]
    return g
  }
  const reaper = finish(0, 9), before = reaper.credits
  assert.ok(!decide(reaper, 'volunteer'))
  assert.ok(decide(reaper, 'shift'))
  assert.equal(reaper.credits, before)
  assert.deepEqual(reaper.conduct.trust, [-2, -1, -2, 1, -2, -2])
  assert.equal(readCheckpoint(JSON.stringify(reaper)).finale, 'shift')
  const rescuer = finish(9, 0)
  assert.ok(options(rescuer).some(([id]) => id === 'shift'))
  assert.ok(decide(rescuer, 'volunteer'))
  assert.equal(readCheckpoint(JSON.stringify(rescuer)).finale, 'volunteer3')
  assert.match(epilogue(rescuer), /Grist/)
  assert.ok(!decide(finish(1, 1), 'volunteer'))
})
test('the long war hardens every enemy and survives a reload', () => {
  const easy = newGame(), hard = newGame()
  hard.hard = true
  assert.equal(readCheckpoint(JSON.stringify(hard)).hard, true)
  const { hard: _, ...old } = newGame()
  assert.equal(readCheckpoint(JSON.stringify(old)).hard, false)
  assert.ok(engage(hard, missions[0]).enemies[0].hp > engage(easy, missions[0]).enemies[0].hp)
  const a = storyDeck('relay', false, easy.roster), b = storyDeck('relay', false, hard.roster)
  brace(easy, a)
  brace(hard, b)
  a.units.forEach((u, i) => assert.equal(b.units[i].hp - u.hp, u.hostile && u.hp ? 2 : 0))
  const c = storyDeck('sanctuary', false, hard.roster)
  const empty = c.units.filter((u) => u.hostile && !u.hp).length
  brace(hard, c)
  assert.equal(c.units.filter((u) => u.hostile && !u.hp).length, empty)
})

test('captains saved before the Concession existed finish the story they were in', () => {
  const g = newGame()
  Object.assign(g, { ending: shared, alliance: 1, completed: ['echo', 'relay', 'gate', 'voices', 'witness', 'vault', 'sanctuary', 'signal'] })
  assert.equal(story(readCheckpoint(JSON.stringify(g)))?.id, 'dawn')
  g.completed.push('dawn')
  assert.equal(pending(g), 'dawn')
  assert.ok(decide(g, 'charter'))
  assert.equal(story(g), undefined)
  assert.equal(pending(g), '')
  // One mission earlier, and they meet it like everybody else.
  g.completed = g.completed.slice(0, 7)
  g.finale = ''
  assert.equal(story(g)?.id, 'toll')
})
test('the people you saved turn up at Haven, and the timeline says who they are', () => {
  const g = newGame()
  const m = missions.find((x) => x.id === 'muster')!
  assert.equal(engage(g, m).allies.length, 1)
  assert.match(timeline(g), /Nobody, so far/)
  g.conduct.deeds.echo = 'pull'
  assert.equal(engage(g, m).allies.length, 2)
  g.conduct.deeds.line = 'shield'
  g.conduct.deeds.errand = 'hold'
  assert.equal(engage(g, m).allies.length, 3)
  assert.match(timeline(g), /Achterberg/)
  assert.match(timeline(g), /data-act="brief:echo"/)
  assert.doesNotMatch(timeline(g), /Tolliver|Page Nine/)
})
test('the toll house and the yacht play by strike rules on their own decks', () => {
  const g = newGame()
  for (const [id, mode] of [['toll', 'sabotage'], ['ninth', 'hunt']] as const) {
    const t = strike(g, id)
    assert.equal(t.raid, mode)
    assert.equal(t.plan, id)
    assert.equal(t.units.filter((u) => u.hostile).length, 9)
    assert.equal(new Set(t.units.map((u) => u.pos)).size, t.units.length)
    assert.ok(t.units.every((u) => u.pos >= 0))
  }
  assert.ok(strike(g, 'ninth').units.some((u) => u.leader))
})
