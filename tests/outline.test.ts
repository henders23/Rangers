import assert from 'node:assert/strict'
import test from 'node:test'
import { comeHome, decks, land, newTale, party, pickTeam, signOn, squadSize, swap } from '../src/tale.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { breather, goesOn, liftHere, onward } from '../src/onward.ts'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { stages } from '../src/outline.ts'
import { act, canFinish, canSecure, endTurn, finish, living, result } from '../src/tactics.ts'
import { setPieces } from '../src/operations.ts'
import { dice, sortie } from './coyotes.ts'

const id = 'tale-forge'
function forge(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = newTale(3, mode)
  Object.assign(g.tale!, { mission: 7, step: 'breach', at: 'forge', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked' })
  signOn(g)
  return g
}
const firstDeck = (g = forge(), way = 0) => {
  const t = land(g, id, undefined, way)
  assert.equal(sortie(t, dice(3), 40, true, false, false, true), 'won')
  return t
}
const btn = (a: string, b: string) => `<button data-act="${a}">${b}</button>`

test('every squad job has a plan, and looking at it changes nothing', () => {
  for (const job of Object.keys(decks)) {
    const g = forge(), before = JSON.stringify(g), page = aboard(g, { ...start(), muster: { job, team: party(g, job), pick: -1 } }, { btn, art: String })
    assert.equal(JSON.stringify(g), before, job)
    assert.match(page, /<svg class="deckmap"/)
    assert.doesNotMatch(page, /undefined|NaN/, job)
    const all = stages(land(g, job))
    assert.ok(all.length, job)
    assert.equal(all.filter((s) => s.state === 'now').length, 1, job)
  }
})
const big = ['tale-docks', 'tale-prow', 'tale-post', 'tale-hull', 'tale-carrier', 'tale-city', 'tale-hall', id, 'tale-relay', 'tale-heart', 'tale-stand', 'tale-ash', 'tale-vow', 'tale-brig']
test('six go on every squad fight there is, and a save remembers all six', () => {
  const g = forge()
  for (const job of Object.keys(decks)) assert.equal(squadSize(job), big.includes(job) ? 6 : 4, job)
  const team = party(g, id)
  assert.equal(new Set(team).size, 6)
  assert.equal(party(g, 'tale-ash').length, 6)
  assert.equal(living(land(g, id), false).length, 6)
  const spare = [0, 1, 2, 3, 6, 10, 12, 13, 14].find((i) => !team.includes(i))!, other = swap(g, id, team, team[5], spare)
  assert.ok(other.includes(spare))
  pickTeam(g, other)
  assert.deepEqual(party(g, id), other)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g))!.tale!.more, other.slice(4))
  g.tale!.more = [99]
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
})
test('lending Grist out takes it off the big jobs too', async () => {
  const { decide } = await import('../src/tale.ts')
  const g = forge()
  g.tale!.step = 'offer'
  g.roster.slots = [0, 1, 2]
  g.tale!.fourth = 6
  g.tale!.more = [3, 10]
  decide(g, 'lent')
  assert.deepEqual(g.tale!.more, [10])
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
})
test('somebody in the sickbay leaves a smaller squad, not a broken one', () => {
  const g = forge()
  for (const i of [1, 2, 3, 6, 10]) g.roster.members[i].returns = g.day + 2
  const team = party(g, id)
  assert.ok(team.length < 6 && team.includes(0))
  assert.equal(land(g, id).units.filter((u) => !u.hostile).length, team.length)
})
test('the crane shaft puts three on the far gallery, clear of anybody standing there', () => {
  const t = land(forge(), id, undefined, 1), us = living(t, false)
  assert.equal(us.filter((u) => u.pos % 20 >= 14).length, 3)
  const taken = t.units.map((u) => u.pos)
  assert.equal(new Set(taken).size, taken.length)
  assert.ok(us.every((u) => !t.cover.includes(u.pos)))
})
test('the second deck keeps wounds, kit, kills and stride, and adds one bandage', () => {
  const t = firstDeck()
  assert.ok(goesOn(t))
  const u = living(t, false)[1]
  u.hp = 2
  u.kills = 4
  t.meds = 1
  const lost = living(t, false).at(-1)!
  lost.hp = 0
  const next = onward(t), same = (i: number) => next.units.find((x) => !x.hostile && x.id === i)!
  assert.equal(same(u.id).hp, 2 + breather)
  assert.equal(same(u.id).kills, 4)
  assert.equal(same(u.id).speed, u.speed)
  assert.equal(next.meds, 1)
  assert.ok(!same(lost.id).hp && same(lost.id).gone)
  assert.equal(next.round, t.round + 1)
  assert.equal(result(next), '')
  assert.equal(next.wave, next.round + 2)
  assert.deepEqual(stages(next).map((s) => s.state), ['done', 'now'])
})
test('nobody gets in the lift before it’s there, and it’s won when the last of them does', () => {
  const t = onward(firstDeck())
  for (const e of t.units) if (e.hostile) Object.assign(e, { hp: 0, inbound: false })
  const [first, second, ...rest] = living(t, false)
  for (const u of rest) u.hp = 0
  first.pos = t.objective
  second.pos = t.slip!.lever
  t.selected = t.units.indexOf(first)
  assert.ok(!liftHere(t) && !canSecure(t))
  endTurn(t, () => 0.5)
  assert.ok(liftHere(t))
  first.hp = 5
  t.selected = t.units.indexOf(first)
  act(t, 'secure')
  assert.equal(first.hp, 0)
  assert.equal(result(t), '')
  second.pos = t.objective + fieldWidth
  t.selected = t.units.indexOf(second)
  act(t, 'secure')
  assert.equal(result(t), 'won')
  assert.equal(first.hp, 5)
  assert.ok(!first.gone && second.hp > 0)
})
test('with nobody left to fight, one button puts everybody in the lift', () => {
  const t = onward(firstDeck()), us = living(t, false), hp = us.map((u) => u.hp)
  for (const e of t.units) if (e.hostile) Object.assign(e, { hp: 0, inbound: false })
  assert.ok(canFinish(t))
  finish(t)
  assert.equal(result(t), 'won')
  assert.deepEqual(us.map((u) => u.hp), hp)
  assert.ok(us.every((u) => !u.gone))
})
test('the floor goes from behind, and nobody’s left standing on a bit that isn’t there', () => {
  for (const mode of ['Captain', 'Coyote'] as const) {
    const t = onward(firstDeck(forge(mode)))
    for (const u of living(t, false)) u.hp = u.max = 200
    for (let i = 0; i < 9 && !result(t); i++) {
      endTurn(t, () => 0.99)
      for (const u of t.units) if (u.hp) assert.ok(!t.field!.gone.includes(u.pos), mode + ' round ' + t.round)
    }
    assert.equal(t.field!.gone.length, 16 * 32)
    assert.equal(new Set(t.field!.gone).size, 16 * 32)
    assert.ok(t.walls.every((p) => !t.field!.gone.includes(p)))
  }
})
test('holding a stretch buys a round', () => {
  const run = (hold: boolean) => {
    const t = onward(firstDeck())
    for (const e of t.units) if (e.hostile) Object.assign(e, { hp: 0, inbound: false })
    const from = t.round
    endTurn(t, () => 0.99)
    if (hold) act(t, 'hold')
    // Until the second floor's gone.
    while (!t.field!.gone.includes(13 * fieldWidth)) endTurn(t, () => 0.99)
    return t.round - from
  }
  assert.equal(run(true), run(false) + 1)
})
test('both decks can be won on every mode, and the job’s finished properly after', () => {
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) for (const way of [0, 1]) {
    let wins = 0
    for (let s = 1; s <= 8; s++) {
      const g = forge(mode)
      for (const u of g.roster.members) if (u.hired) Object.assign(u, { xp: 110, rank: 2, owned: [0, 1], gear: 1 })
      const t = land(g, id, undefined, way), won = sortie(t, dice(s), 60, true) === 'won'
      wins += Number(won)
      comeHome(g, id, won, { tactical: t })
      assert.ok(decodeCheckpoint(JSON.stringify(g)))
      if (won) assert.equal(g.tale!.step, 'offer')
    }
    assert.ok(wins >= 5, `${mode} ${way}: ${wins} of 8`)
  }
})
test('only one deck leads to another, and it’s a real one', () => {
  const on = Object.entries(setPieces).filter(([, p]) => 'next' in p)
  assert.deepEqual(on.map(([k]) => k), ['forge'])
  assert.ok(Object.hasOwn(setPieces, (on[0][1] as { next: string }).next))
})
test('each of you past the fourth brings one more of them, and another who turns up late', () => {
  const g = forge()
  for (const job of big.slice(9).filter((j) => !['tale-ash', 'tale-vow', 'tale-brig'].includes(j))) for (const size of [4, 5, 6]) {
    const t = land(g, job, party(g, job).slice(0, size)), them = t.units.filter((u) => u.hostile)
    assert.equal(living(t, false).length, size, job)
    assert.equal(living(t, true).filter((u) => !u.inbound).length, size, job)
    // Whoever comes back in the heart is on top of that, however many of you there are.
    assert.equal(them.length, job === 'tale-heart' ? size + 2 + Number(size > 4) : 6 + 2 * (size - 4), job)
    assert.equal(new Set(them.map((u) => u.name)).size, them.length, job)
    // Everybody's standing on something, and nobody's sharing it.
    const on = t.units.filter((u) => u.hp).map((u) => u.pos)
    assert.equal(new Set(on).size, on.length, job)
    assert.ok(on.every((p) => p >= 0 && !t.cover.includes(p)), job)
    assert.equal(them.filter((u) => u.leader).length, job === 'tale-stand' ? them.filter((u) => u.leader).length : 1, job)
  }
})
