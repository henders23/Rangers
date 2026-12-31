import test from 'node:test'
import assert from 'node:assert/strict'
import { engage, outcome, rescue, step } from '../src/battle.ts'
import { newGame } from '../src/campaign.ts'
import { plights, sideJobs } from '../src/sidejobs.ts'
import { act, canAid, daySeed, expand, strike } from '../src/tactics.ts'
import { mission, missions, reload, storyDeck, storySite } from './fixtures.ts'

const small = Object.keys(sideJobs).filter((id) => id !== 'toll' && id !== 'ninth')
const make = (id: string, day = 1, hard = false) => {
  const g = newGame()
  g.hard = hard
  const t = storyDeck(id, true, g.roster)
  if (!t.field) {
    t.landSeed = daySeed(id, day)
    expand(t, t.post ? 'post' : storySite(id))
  }
  return { g, t }
}

test('every late deck has somebody else on it, somewhere you can stand', () => {
  for (const id of small) for (let day = 1; day < 30; day++) {
    const { t } = make(id, day)
    assert.ok(t.side, id + ' day ' + day)
    assert.ok(!t.cover.includes(t.side.pos) && t.side.pos !== t.objective && t.side.pos !== t.recorder)
    assert.ok(t.limit > 0 && t.side.by < t.limit, id)
  }
})

test('either answer settles it', () => {
  for (const id of small) for (const way of ['aid', 'exploit'] as const) {
    const { t } = make(id)
    assert.ok(!canAid(t))
    t.units[t.selected].pos = t.side!.pos
    t.units[t.selected].ap = 1
    assert.ok(!canAid(t), 'it takes a whole turn')
    t.units[t.selected].ap = 2
    assert.ok(canAid(t))
    act(t, way)
    assert.ok(!canAid(t))
    assert.notEqual(t.side!.state, 'open')
  }
})

test('covering a ship puts every gun on you, and it ends', () => {
  const g = newGame(), m = mission('dawn')
  const b = engage(g, m)
  b.hp = b.full = 9999
  b.paused = false
  step(b, plights.dawn.at - 1, () => 0.5)
  assert.equal(b.plight!.state, 'waiting')
  // They don't call while something heavy's on its way.
  step(b, 20, () => 0.5)
  assert.equal(b.plight!.state, 'calling')
  assert.ok(b.paused)
  const allies = [...b.allies]
  rescue(b, 'cover')
  b.paused = false
  for (let i = 0; i < 400 && b.plight!.state === 'covering' && !outcome(b); i++) {
    b.paused = false
    step(b, 0.1, () => 0)
  }
  assert.equal(b.plight!.state, 'saved')
  assert.deepEqual(b.allies, allies)
})

test('a standing order starts them a shield down', () => {
  const g = newGame()
  g.orders = ['guns']
  assert.equal(engage(g, missions[0]).enemies[0].shield, 1)
  assert.deepEqual(reload(g)!.orders, ['guns'])
  g.orders = ['red']
  assert.equal(reload(g), undefined)
})
