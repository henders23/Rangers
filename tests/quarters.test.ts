import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { brace } from '../src/conduct.ts'
import { onWatch } from '../src/quarters.ts'
import { equip, profiles } from '../src/roster.ts'
import { act, backing, chance, deploy, endTurn, expand, meleePower, shelter, soak, type Unit } from '../src/tactics.ts'
import { fragPower } from '../src/blast.ts'
import { reload } from './fixtures.ts'

function company(slots = [0, 1, 2]) {
  const g = newGame()
  g.credits = 9000
  for (const m of g.roster.members) m.hired = true
  g.roster.slots = slots
  return g
}
const range = (slots: number[], g = company(slots)) => {
  const t = deploy(false, false, g.roster)
  expand(t, 'hangar')
  t.walls = []
  t.cover = []
  for (const u of t.units) if (u.hostile) Object.assign(u, { hp: 20, max: 20, inbound: false })
  return t
}

test('six more recruits each bring a skill of their own', () => {
  const [dutch, ossa, psalm] = [6, 7, 8]
  let t = range([dutch, ossa, psalm])
  const [d, o, p] = t.units
  assert.equal(fragPower(t), 5)
  Object.assign(t.units[3], { pos: 52 })
  d.pos = 49
  act(t, 'grenade', 52)
  assert.equal(d.grenade, true)
  act(t, 'grenade', 52)
  assert.equal(d.grenade, false)
  assert.equal(meleePower(o), 8)
  assert.equal(o.speed, 5)
  Object.assign(t.units[4], { pos: 66, hp: 5 })
  o.pos = 65
  t.selected = 1
  act(t, 'melee', 4)
  assert.deepEqual([t.units[4].hp, o.ap], [0, 2])
  assert.equal(p.guard, true)
  p.pos = 64
  assert.equal(shelter(t, o), 10)
  endTurn(t, () => 0.99)
  assert.equal(p.guard, true)

  t = range([9, 10, 11])
  const [juno, moth, mule] = t.units, foe = t.units[3]
  juno.pos = 48; moth.pos = 49; mule.pos = 50; foe.pos = 53
  assert.equal(backing(t, moth), 10)
  assert.equal(backing(t, juno), 0)
  const near = chance(t, moth, foe)
  juno.pos = 111
  assert.ok(chance(t, moth, foe) <= near)
  t.selected = 1
  act(t, 'suppress', 3)
  assert.deepEqual([foe.hp, foe.suppressed], [18, true])
  assert.equal(soak(mule, 4), 3)
  assert.equal(soak(moth, 4), 4)
})

test('the second in command steadies everybody else on the deck', () => {
  const g = company()
  Object.assign(g.roster.members[0], { xp: 300, rank: 4 })
  const t = range([0, 1, 2], g)
  assert.deepEqual(t.units.slice(0, 3).map((u: Unit) => backing(t, u)), [0, 5, 5])
})

test('somebody on watch buys the squad a round and a better aim', () => {
  const g = company()
  g.roster.members[9].duty = 'watch'
  assert.equal(onWatch(g), 2)
  const t = deploy(false, false, g.roster)
  t.wave = 3
  const aim = t.units[0].accuracy
  brace(g, t)
  assert.deepEqual([t.wave, t.units[0].accuracy - aim], [4, 5])
})

test('a campaign from before the recruits loads with its ranks and six new places', () => {
  const g = newGame()
  const old = JSON.parse(JSON.stringify(g))
  old.roster.members.length = old.conduct.trust.length = 6
  delete old.quarters
  for (const m of old.roster.members) { delete m.rank; delete m.duty; delete m.shift }
  old.roster.members[1].xp = 400
  const loaded = reload(old)!
  assert.equal(loaded.roster.members[1].rank, 3)
  assert.equal(loaded.roster.members.length, profiles.length)
  assert.equal(loaded.conduct.trust.length, 12)
  equip(loaded, 1, 1)
  loaded.roster.members[1].rank = 9
  assert.equal(reload(loaded), undefined)
})
