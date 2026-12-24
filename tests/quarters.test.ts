import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/campaign.ts'
import { apply, brace } from '../src/conduct.ts'
import { advance } from '../src/frontier.ts'
import { assignDuty, hearOut, knock, onWatch, posted, scenes } from '../src/quarters.ts'
import { duePromotion, equip, hire, firstTwelve, leads, medals, met, overlooked, profiles, promote, relieve, stats, train } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { act, backing, chance, deploy, endTurn, expand, meleePower, shelter, soak, type Unit } from '../src/tactics.ts'
import { fragPower } from '../src/blast.ts'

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

test('promotion is a decision with limited posts, a price and a witness', () => {
  const g = company(), m = g.roster.members
  Object.assign(m[0], { xp: 200 })
  assert.equal(duePromotion(g, 0), true)
  assert.equal(stats(g.roster, 0, false).hp, 10, 'nothing changes until the captain signs')
  promote(g, 0), promote(g, 0)
  assert.equal(m[0].rank, 2)
  Object.assign(m[1], { xp: 260, rank: 2 })
  Object.assign(m[3], { xp: 190, rank: 2 })
  assert.deepEqual(overlooked(g, 0), [1])
  promote(g, 0)
  assert.deepEqual([m[0].rank, g.conduct.trust[0], g.conduct.trust[1], g.conduct.trust[3]], [3, 1, -1, 0])
  promote(g, 1)
  assert.equal(duePromotion(g, 3), false, 'both lieutenant posts are filled')
  assert.equal(promote(g, 3), undefined)
  m[1].xp = 300
  promote(g, 1)
  assert.equal(m[1].rank, 4)
  assert.equal(duePromotion(g, 3), true, 'the vacancy moves down')
  for (let i = 0; i < 4; i++) train(g, 1, 0)
  assert.equal(m[1].path.length, 3, 'the top post brings no fourth skill')
  relieve(g, 1)
  assert.deepEqual([m[1].rank, m[1].path.length], [2, 2])
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  const poor = newGame()
  Object.assign(poor.roster.members[0], { xp: 100, rank: 1 })
  poor.credits = 59
  promote(poor, 0)
  assert.equal(poor.roster.members[0].rank, 1)
  assert.deepEqual(medals({ ...m[0], missions: 5, kills: 10, wounds: 0 }).map(([name]) => name), ['Deck Ribbon', 'Steady Hand'])
})

test('six more recruits wait for a reason, and each brings a skill of their own', () => {
  const g = newGame()
  g.credits = 9000
  assert.equal(firstTwelve, 12)
  for (const id of Object.keys(leads).map(Number)) {
    hire(g, id)
    assert.equal(g.roster.members[id].hired, false)
  }
  g.completed.push('line')
  hire(g, 6)
  assert.equal(g.roster.members[6].hired, true)
  g.conduct.prisoners = 3
  assert.equal(met(g, 10), true)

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

test('reserves earn their keep as days pass, and nobody works twice', () => {
  const g = company(), m = g.roster.members
  g.conduct.trust[4] = -2
  m[1].returns = g.day + 4
  assignDuty(g, 0, 'drill')
  assert.equal(m[0].duty, '', 'the deployed have a job')
  assignDuty(g, 3, 'drill'); assignDuty(g, 6, 'drill'); assignDuty(g, 7, 'drill')
  assert.deepEqual(posted(g, 'drill'), [3, 6], 'two at a time')
  assignDuty(g, 8, 'sickbay'); assignDuty(g, 11, 'workshop'); assignDuty(g, 4, 'leave'); assignDuty(g, 9, 'watch')
  m[6].xp = 96
  const purse = g.credits
  advance(g, 2)
  assert.equal(m[3].xp, 18, 'Rook teaches as well as learns')
  assert.equal(m[6].xp, 100, 'drill only goes so far')
  assert.equal(m[1].returns, g.day, 'half the time in bed')
  assert.equal(g.credits, purse + 100)
  advance(g)
  assert.equal(g.conduct.trust[4], -1)
  assert.equal(onWatch(g), 2)
  const t = deploy(false, false, g.roster)
  t.wave = 3
  const aim = t.units[0].accuracy
  brace(g, t)
  assert.deepEqual([t.wave, t.units[0].accuracy - aim], [4, 5])
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
})

test('someone knocks after a job, remembers the answer, and stops asking if ignored', () => {
  const g = newGame()
  knock(g)
  assert.ok(g.quarters.open)
  const first = g.quarters.open, who = scenes[first].who[0]
  knock(g), knock(g)
  assert.equal(g.quarters.open, first)
  knock(g)
  assert.equal(g.quarters.told[first], 'ignored')
  assert.equal(g.conduct.trust[who], -1)
  const all = company()
  all.completed = ['a', 'b', 'c', 'd', 'auction', 'ledger', 'muster', 'signal']
  all.conduct.deeds.echo = 'pull'
  let heard = 0
  knock(all)
  assert.equal(all.quarters.open, 'quiet')
  for (knock(all); all.quarters.open; all.roster.members.forEach((m) => (m.returns = 0)), knock(all)) {
    const scene = scenes[all.quarters.open]
    assert.ok(scene.options.length > 1)
    assert.ok(hearOut(all, scene.options[heard++ % scene.options.length].id), scene.heading)
  }
  assert.equal(heard, Object.keys(scenes).length)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(all)), all)
})

test('newer hands judge a decision only once they have signed', () => {
  const g = newGame()
  apply(g, { dread: 3 })
  assert.equal(g.conduct.trust[8], 0)
  g.roster.members[8].hired = true
  apply(g, { dread: 3 })
  assert.equal(g.conduct.trust[8], -1)
})

test('a campaign from before the recruits loads with its ranks and six new places', () => {
  const g = newGame()
  const old = JSON.parse(JSON.stringify(g))
  old.roster.members.length = old.conduct.trust.length = 6
  delete old.quarters
  for (const m of old.roster.members) { delete m.rank; delete m.duty; delete m.shift }
  old.roster.members[1].xp = 400
  const loaded = decodeCheckpoint(JSON.stringify(old))!
  assert.equal(loaded.roster.members[1].rank, 3)
  assert.equal(loaded.roster.members.length, profiles.length)
  assert.equal(loaded.conduct.trust.length, 12)
  equip(loaded, 1, 1)
  loaded.roster.members[1].rank = 9
  assert.equal(decodeCheckpoint(JSON.stringify(loaded)), undefined)
})
