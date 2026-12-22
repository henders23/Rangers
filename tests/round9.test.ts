import test from 'node:test'
import assert from 'node:assert/strict'
import { engage, outcome, rescue, step } from '../src/battle.ts'
import { missions, newGame } from '../src/campaign.ts'
import { brace, plightReport, sideReport } from '../src/conduct.ts'
import { orderDue, postMedics, standOrder, standing } from '../src/command.ts'
import { asking, purchase, welcome } from '../src/market.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { plights, sideJobs } from '../src/sidejobs.ts'
import { act, canAid, daySeed, endTurn, expand, storyDeck, storySite, strike } from '../src/tactics.ts'

const make = (id: string, day = 1, hard = false) => {
  const g = newGame()
  g.hard = hard
  const t = id === 'toll' || id === 'ninth' ? strike(g, id) : storyDeck(id, true, g.roster)
  if (!t.field) {
    t.landSeed = daySeed(id, day)
    expand(t, t.post ? 'post' : storySite(id, 0))
  }
  return { g, t }
}

test('every late deck has somebody else on it, somewhere you can stand', () => {
  for (const id of Object.keys(sideJobs)) for (let day = 1; day < 30; day++) {
    const { t } = make(id, day)
    assert.ok(t.side, id + ' day ' + day)
    assert.ok(!t.cover.includes(t.side.pos) && t.side.pos !== t.objective && t.side.pos !== t.recorder)
    assert.ok(t.limit > 0 && t.side.by < t.limit, id)
  }
})

test('either answer settles it, and only a finished job counts', () => {
  for (const id of Object.keys(sideJobs)) for (const way of ['aid', 'exploit'] as const) {
    const { g, t } = make(id)
    assert.ok(!canAid(t))
    t.units[t.selected].pos = t.side!.pos
    t.units[t.selected].ap = 1
    assert.ok(!canAid(t), 'it takes a whole turn')
    t.units[t.selected].ap = 2
    assert.ok(canAid(t))
    act(t, way)
    assert.ok(!canAid(t))
    const { mercy, dread } = g.conduct
    // Walk away after a kindness and nobody hears of it. The other thing stays done.
    assert.equal(sideReport(g, t, false).length, way === 'aid' ? 0 : 1)
    if (way === 'aid') assert.equal(sideReport(g, t, true).length, 1)
    assert.ok(way === 'aid' ? g.conduct.mercy > mercy : g.conduct.dread > dread)
  }
})

test('what you did to them stays done, and the ampoules can stay aboard', () => {
  const { g, t } = make('toll')
  t.units[t.selected].pos = t.side!.pos
  act(t, 'exploit')
  sideReport(g, t, false)
  const { dread } = g.conduct
  assert.ok(dread > 0)
  g.conduct.locker.red = 1
  g.conduct.stow = true
  const again = make('toll').t
  brace(g, again, 'toll')
  assert.equal(again.side, undefined)
  assert.equal(again.rush, false)
  assert.equal(g.conduct.locker.red, 1)
  sideReport(g, again, false)
  assert.equal(g.conduct.dread, dread)
})

test('nobody waits for ever', () => {
  const { g, t } = make('sanctuary')
  t.units.forEach((u) => { if (u.hostile) u.hp = u.inbound ? 0 : u.hp; else u.hp = u.max = 999 })
  for (let i = 0; i < 6; i++) endTurn(t)
  assert.equal(t.side!.state, 'lost')
  const morale = g.command.morale
  sideReport(g, t, true)
  assert.equal(g.command.morale, morale - 8)
})

test('covering a ship puts every gun on you, and it ends', () => {
  const g = newGame(), m = missions.find((x) => x.id === 'dawn')!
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
  assert.equal(plightReport(g, 'dawn', b, true).length, 1)
  assert.equal(g.conduct.mercy, 1)
})

test('Mrs Thrale only knows people who have done things', () => {
  const g = newGame()
  g.credits = 9000
  purchase(g, 'burners')
  assert.equal(g.credits, 9000)
  g.conduct.dread = 4
  assert.ok(welcome(g))
  purchase(g, 'burners')
  purchase(g, 'burners')
  assert.equal(g.credits, 7700)
  g.conduct.trust[0] = -2
  purchase(g, 'hush')
  assert.equal(g.conduct.trust[0], -1)
  assert.equal(asking(g, 'hush'), 750)
  purchase(g, 'red')
  const t = storyDeck('voices', true, g.roster)
  expand(t, 'lab')
  postMedics(g, t, 'voices')
  assert.equal(t.units[0].ap, 3)
  assert.equal(g.conduct.locker.red, 0)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g))!.conduct.locker, g.conduct.locker)
})

test('a rank lets you pick one order, once, and old saves still open', () => {
  const g = newGame()
  assert.equal(orderDue(g), undefined)
  g.patrols = 8
  assert.equal(orderDue(g), standing[0])
  standOrder(g, 'red')
  assert.deepEqual(g.orders, [])
  standOrder(g, 'guns')
  assert.equal(orderDue(g), undefined)
  assert.equal(engage(g, missions[0]).enemies[0].shield, 1)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g))!.orders, ['guns'])
  const old = JSON.parse(JSON.stringify(g))
  delete old.orders
  delete old.conduct.locker
  assert.deepEqual(decodeCheckpoint(JSON.stringify(old))!.orders, [])
  old.orders = ['red']
  assert.equal(decodeCheckpoint(JSON.stringify(old)), undefined)
})
