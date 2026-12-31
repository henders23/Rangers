import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldWidth } from '../src/battlefield.ts'
import { land, newTale } from '../src/tale.ts'
import { act, endTurn, furnace, living, updateSight, type Tactical } from '../src/tactics.ts'
import { pairStopped, pairText, pairThreat, pairUp } from '../src/spotting.ts'
import { deckNotes } from '../src/fieldOrders.ts'

// An empty floor with one of each on it, so the only thing going on is the pair.
function range(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', id = 'tale-carrier') {
  const t = land(newTale(5, mode), id)
  t.walls = []
  t.cover = []
  t.field!.loft.clear()
  t.field!.steps = []
  t.field!.live = []
  t.field!.doors = []
  t.freight = undefined
  t.objective = 191
  t.drift = false
  t.wave = 0
  const foes = t.units.filter((u) => u.hostile)
  for (const u of foes) if (!u.hp || !['Sentinel', 'Marksman'].includes(u.role)) Object.assign(u, { hp: 0, inbound: false, gone: true })
  const eye = foes.find((u) => u.hp && u.role === 'Sentinel')!, gun = foes.find((u) => u.hp && u.role === 'Marksman')!
  for (const u of foes) if (u !== eye && u !== gun) u.hp = 0
  const [mark, friend, ...rest] = t.units.filter((u) => !u.hostile)
  mark.pos = 5 * fieldWidth + 4
  friend.pos = 6 * fieldWidth + 1
  rest.forEach((u, i) => (u.pos = (8 + i) * fieldWidth))
  eye.pos = 5 * fieldWidth + 9
  gun.pos = 3 * fieldWidth + 10
  // The gun and the eye do nothing else, so damage can only come from the mark.
  eye.speed = gun.speed = 0
  t.round = 2
  updateSight(t)
  pairUp(t)
  return { t, eye, gun, mark, friend }
}
const quietly = (t: Tactical) => endTurn(t, () => 0.9999)

test('a Sentinel marks the nearest Ranger for a bigger gun, and the panel names all three', () => {
  const { t, eye, gun, mark } = range()
  const p = pairThreat(t)!
  assert.deepEqual([p.eye, p.gun, p.mark, p.stopped], [eye, gun, mark, undefined])
  for (const u of [eye, gun, mark]) assert.ok(pairText(t)!.includes(u.name))
  assert.ok(deckNotes(t).some((n) => n.text === pairText(t)))
})

test('left alone it lands for exactly what it said, and the gun has had its turn', () => {
  for (const [mode, full] of [['Captain', 4], ['Coyote', 6]] as const) for (const guard of [false, true]) {
    const { t, eye, gun, mark } = range(mode)
    eye.range = 0
    mark.guard = guard
    const { damage } = pairThreat(t)!, hp = mark.hp
    assert.equal(damage, guard ? full / 2 : full)
    quietly(t)
    assert.equal(mark.hp, hp - damage)
    const shots = t.cues.filter((c) => c.kind === 'fire' && c.actor === t.units.indexOf(gun))
    assert.equal(shots.length, 1)
  }
})

test('pinning, killing or losing either one stops it, and it says which', () => {
  const answers: [RegExp, (r: ReturnType<typeof range>) => void][] = [
    [/Spotter pinned/, ({ t, eye, friend }) => { t.selected = t.units.indexOf(friend); friend.range = 20; act(t, 'suppress', t.units.indexOf(eye)) }],
    [/Gun pinned/, ({ gun }) => { gun.suppressed = true }],
    [/Spotter down/, ({ eye }) => { eye.hp = 0 }],
    [/Gun down/, ({ gun }) => { gun.hp = 0 }],
    [/Spotter lost sight/, ({ t }) => { t.walls = [5 * fieldWidth + 6] }],
    [/Spotter lost sight/, ({ mark }) => { mark.pos = 11 * fieldWidth }],
  ]
  for (const [why, how] of answers) {
    const r = range(), hp = r.mark.hp
    r.eye.range = 0
    how(r)
    assert.match(pairStopped(r.t) ?? '', why)
    assert.match(pairText(r.t)!, /mark broken/)
    r.gun.range = 0
    quietly(r.t)
    assert.equal(r.mark.hp, hp, String(why))
    assert.match(r.t.log, why)
  }
})

test('the mark follows a Ranger who moves without getting out of sight', () => {
  const { t, mark } = range()
  mark.pos -= 1
  assert.equal(pairStopped(t), undefined)
  assert.match(pairStopped(t, 11 * fieldWidth)!, /lost sight/, 'and you can ask about a tile first')
})

test('nothing the squad can’t see ever marks or fires, and it takes a turn off between', () => {
  const { t, eye, gun } = range()
  t.pairedAt = 0
  for (const u of [eye, gun]) {
    t.field!.sight.delete(u.pos)
    pairUp(t)
    assert.equal(t.pair, undefined)
    t.field!.sight.add(u.pos)
  }
  pairUp(t)
  assert.ok(t.pair)
  t.round = 3
  pairUp(t)
  assert.equal(t.pair, undefined)
  t.round = 4
  pairUp(t)
  assert.ok(t.pair)
  t.round = 5
  t.detail!.mode = 'Coyote'
  pairUp(t)
  assert.ok(t.pair)
})

test('only machines do it, never on Story, and never on top of the ordinary warning', () => {
  assert.equal(range('Story').t.pair, undefined)
  const other = land(newTale(5, 'Captain'), 'tale-city')
  other.round = 2
  pairUp(other)
  assert.equal(other.pair, undefined)
  const { t } = range()
  t.detail!.mission = 5
  for (let i = 0; i < 4 && living(t, false).length; i++) {
    quietly(t)
    assert.equal(t.detail!.attacker, -1)
  }
  assert.ok(furnace(range('Captain', 'tale-forge').t), 'and the forge still burns')
})
