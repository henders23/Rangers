import test from 'node:test'
import assert from 'node:assert/strict'
import { comeHome, fight, land, newTale } from '../src/tale.ts'
import { act, chance, endTurn, updateSight, type Tactical } from '../src/tactics.ts'
import { coda, dossier, fileReport, kitStopped, kitText, kitThreat, readyKit, visits, type How } from '../src/crane.ts'
import { outfit } from '../src/crossings.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldOrders, shipbook } from '../src/shipbook.ts'

const her = (t: Tactical) => t.units.find((u) => u.role === 'Adjuster')!
const flight = (mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', how?: How, who = 1) => {
  const g = newTale(5, mode)
  g.tale!.mission = how ? 8 : 4
  if (how) {
    g.rival.met = 1
    g.tale!.watch!.crane = { how, who }
  }
  return g
}
// Nobody else about, no walls, and Crane five tiles off with whatever she's brought.
function meeting(how: How, mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = flight(mode, how), t = land(g, 'tale-city'), e = her(t)
  t.walls = t.cover = []
  Object.assign(t.field!, { steps: [], live: [], doors: [], tanks: [], crates: [] })
  t.field!.loft.clear()
  t.field!.top = undefined
  t.sneak = t.rupture = undefined
  for (const u of t.units) if (u.hostile && u !== e) Object.assign(u, { hp: 0, inbound: false, gone: true })
  t.units.filter((u) => !u.hostile).forEach((u, i) => (u.pos = [5 * fieldWidth + 4, 5 * fieldWidth + 5, 9 * fieldWidth, 10 * fieldWidth, 11 * fieldWidth, 12 * fieldWidth][i]))
  Object.assign(e, { inbound: false, hp: e.max, pos: 5 * fieldWidth + 10, range: 0, speed: 0, alert: true })
  t.round = 4
  updateSight(t)
  readyKit(t)
  return { g, t, e, squad: t.units.filter((u) => !u.hostile) }
}
// The same thing carried across a save, on a flight that's allowed to be saved.
const kept = (g: ReturnType<typeof flight>) => {
  const clean = newTale(5, 'Captain')
  clean.rival = g.rival
  clean.tale!.watch!.crane = g.tale!.watch!.crane
  return decodeCheckpoint(JSON.stringify(clean))!
}
const quietly = (t: Tactical) => endTurn(t, () => 0.9999)

test('she’s on both decks, once each, and not on a retry or anywhere else', () => {
  for (const id of visits) for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const g = flight(mode), t = land(g, id)
    assert.equal(t.units.filter((u) => u.role === 'Adjuster').length, 1)
    assert.ok(her(t).inbound && t.elusive)
    g.losses[id] = 1
    assert.equal(her(land(g, id)), undefined)
  }
  assert.equal(her(land(flight(), 'tale-hall')), undefined)
})

test('the last thing that hurt her is what she writes down', () => {
  for (const [how, order] of [['shot', 'shoot'], ['melee', 'melee'], ['grenade', 'grenade']] as const) {
    const { g, t, e, squad } = meeting('untouched')
    const u = squad[1]
    t.selected = t.units.indexOf(u)
    Object.assign(u, { ap: 2, grenade: true })
    if (how === 'melee') e.pos = u.pos + 1
    if (how === 'grenade') e.pos = u.pos + 3
    updateSight(t)
    act(t, order, how === 'grenade' ? e.pos : t.units.indexOf(e), () => 0)
    assert.deepEqual(t.crane!.hurt, { how, who: u.id })
    e.gone = true
    e.hp = 0
    fileReport(g, t, true)
    assert.deepEqual(g.tale!.watch!.crane, { how, who: u.id })
    const back = kept(g)
    assert.match(land(back, 'tale-city').stop, how === 'melee' ? /wired/ : how === 'grenade' ? /pin/ : /shot me/)
    assert.equal(back.rival.level, 1)
  }
})

test('smoke spoils long shots only, for exactly two turns, and less on Story', () => {
  for (const [mode, aim] of [['Captain', 40], ['Story', 20]] as const) {
    const { t, e, squad: [far] } = meeting('shot', mode)
    assert.match(fieldOrders(t), /smoke goes up/)
    far.range = 20
    far.accuracy = 0
    const clear = chance(t, far, e)
    quietly(t)
    // The ceiling and floor on the odds are somebody else's business.
    assert.equal(chance(t, far, e), Math.max(15, clear - aim))
    assert.match(kitText(t)!, /in smoke/)
    e.range = 20
    e.accuracy = 10
    const blind = chance(t, e, far)
    const up = t.crane!.smoke
    t.crane!.smoke = 0
    assert.ok(chance(t, e, far) > blind, 'she can’t see out of it either')
    t.crane!.smoke = up
    e.range = 0
    far.pos = e.pos - 3
    const near = chance(t, far, e)
    t.crane!.smoke = 0
    assert.equal(chance(t, far, e), near)
    t.crane!.smoke = t.round + 1
    quietly(t)
    assert.match(kitText(t)!, /in smoke/)
    quietly(t)
    assert.equal(kitText(t), undefined)
  }
})

test('her grenade lands on the tiles it said, for what it said, wherever you’ve gone', () => {
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const { t, squad: [stays, named, ...safe] } = meeting('grenade', mode)
    const { cells, damage } = kitThreat(t)!
    assert.equal(cells[0], named.pos, 'it’s for whoever threw the last one')
    assert.equal(damage, { Story: 1, Captain: 3, Coyote: 4 }[mode])
    stays.guard = true
    named.pos += 2 * fieldWidth
    const hp = [stays, named, ...safe].map((u) => u.hp)
    quietly(t)
    assert.deepEqual([stays, named, ...safe].map((u) => u.hp), hp.map((n, i) => (i ? n : n - Math.ceil(damage / 2))))
    assert.ok(t.cues.some((c) => c.kind === 'blast' && c.label === 'Returned grenade'))
    assert.equal(kitThreat(t), undefined, 'only the once')
  }
})

test('the coat only hurts whoever’s still next to her', () => {
  const { t, e, squad: [near, far] } = meeting('melee')
  near.pos = e.pos - 1
  const hp = [near.hp, far.hp]
  assert.ok(kitThreat(t)!.cells.includes(near.pos) && !kitThreat(t)!.cells.includes(far.pos))
  quietly(t)
  assert.deepEqual([near.hp, far.hp], [hp[0] - 3, hp[1]])
})

test('pinning her or getting out of her throw stops it, and it says which', () => {
  const answers: [How, RegExp, (m: ReturnType<typeof meeting>) => void][] = [
    ['shot', /pinned/, ({ e }) => { e.suppressed = true }],
    ['melee', /pinned/, ({ e }) => { e.suppressed = true }],
    ['grenade', /lost her throw/, ({ t }) => { t.walls = [5 * fieldWidth + 7] }],
  ]
  for (const [how, why, answer] of answers) {
    const m = meeting(how), hp = m.squad.map((u) => u.hp)
    m.squad[0].pos = m.e.pos - 1
    answer(m)
    assert.match(kitStopped(m.t)!, why)
    assert.match(kitText(m.t)!, /stopped/)
    quietly(m.t)
    assert.match(m.t.log, why)
    assert.deepEqual(m.squad.map((u) => u.hp), hp)
    assert.equal(m.t.crane!.smoke, 0)
  }
})

test('she never uses anything out of sight or before a full turn’s notice', () => {
  const { t, e } = meeting('shot')
  t.crane!.state = 'waiting'
  t.field!.sight.delete(e.pos)
  readyKit(t)
  assert.equal(kitThreat(t), undefined)
})

test('you can’t catch her the first time, and you can the second', () => {
  for (const how of [undefined, 'shot'] as const) {
    const g = flight('Captain', how), t = land(g, how ? 'tale-city' : 'tale-docks'), e = her(t)
    Object.assign(e, { inbound: false, hp: 2, suppressed: true, alert: true })
    t.sneak = undefined
    updateSight(t)
    t.field!.sight.add(e.pos)
    quietly(t)
    assert.equal(e.yielded, !!how)
    assert.equal(e.gone, !how)
    comeHome(g, how ? 'tale-city' : 'tale-docks', true, { tactical: t })
    assert.equal(g.rival.fate, how ? 'cell' : '')
  }
})

test('once she’s settled she doesn’t board, plate a hull, take a bribe or speak', () => {
  for (const fate of ['cell', 'dead', 'shot'] as const) {
    const g = flight('Captain', 'shot'), m = g.tale!.watch!
    Object.assign(m, { clashes: 6, rival: [9, 0, 0, 0] })
    assert.equal(fight(g, 'tale-siege').watchPlan!.rival, true)
    g.rival.fate = fate
    assert.equal(her(land(g, 'tale-city')), undefined)
    const plan = fight(g, 'tale-siege').watchPlan!
    assert.deepEqual([plan.rival, plan.armour], [false, -1])
    g.credits = 900
    outfit(g, 'deal', 0)
    assert.equal(g.credits, 900)
    assert.equal(shipbook(g, 'crane', (id) => id), '', 'there’s no file left to settle')
    assert.doesNotMatch(dossier(g)!, /“/)
    assert.doesNotMatch(coda(g)!, /says|sends/)
    assert.equal(kept(g).rival.fate, fate)
  }
  const g = flight('Captain', 'shot')
  g.tale!.watch!.truce = true
  assert.equal(her(land(g, 'tale-city')), undefined, 'a truce covers visits as well')
})

test('hurting her doesn’t stop it, and smoke’s the only thing she’ll stay for', () => {
  for (const how of ['shot', 'melee'] as const) {
    const { t, e, squad: [near] } = meeting(how)
    e.hp = 2
    near.pos = e.pos - 1
    const hp = near.hp
    quietly(t)
    assert.equal(e.gone, how === 'melee')
    if (how === 'melee') {
      assert.equal(near.hp, hp - 3)
      continue
    }
    quietly(t)
    assert.equal(e.gone, false)
    quietly(t)
    assert.equal(e.gone, true)
  }
})

test('on the first visit she only counts, and goes the moment she’s hurt', () => {
  for (const hurt of [false, true]) {
    const { t, e, squad } = meeting('untouched')
    Object.assign(t.crane!, { kit: undefined, state: 'waiting' })
    t.elusive = true
    e.range = 8
    if (hurt) e.hp--
    const hp = squad.map((u) => u.hp)
    endTurn(t, () => 0)
    assert.deepEqual(squad.map((u) => u.hp), hp)
    assert.equal(e.gone, hurt)
  }
})

test('nothing’s written down if she never got there, and a bad memory is refused', () => {
  const g = flight(), t = land(g, 'tale-docks')
  fileReport(g, t, true)
  assert.deepEqual([g.rival.met, g.tale!.watch!.crane], [0, null])
  Object.assign(g.tale!.watch!, { crane: { how: 'kindness', who: 1 } })
  assert.equal(kept(g), undefined)
})
