import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { aidFor, bleedOut, count, dead, left, rescue, turns } from '../src/bleeding.ts'
import type { Campaign } from '../src/campaign.ts'
import { bunks, canHire, forHire, hire, hired, price } from '../src/hiring.ts'
import { boardLift, shutLift } from '../src/onward.ts'
import { portrait } from '../src/pages.ts'
import { callThem, firstRecruit, isRecruit, recruits } from '../src/recruits.ts'
import { migrateRoster, newRoster, profiles, validRoster } from '../src/roster.ts'
import { atRisk, boarders, comeHome, decks, land, newTale, party, signOn, upgradeTale, validTale } from '../src/tale.ts'
import { active, endTurn, moves, result, type Tactical } from '../src/tactics.ts'
import { docks } from '../src/voyage.ts'
import { validManifest } from '../src/watch.ts'
import { missed } from '../src/table.ts'
import { dice } from './coyotes.ts'

const home = (mission = 7, seed = 1) => {
  const g = newTale(seed, 'Captain')
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', at: 'ring', ...(mission > 1 && { choice: 'stayed' }), ...(mission > 3 && { truth: 'truth' }), ...(mission > 4 && { ledger: 'leaked' }), ...(mission > 6 && { pact: 'shared' }) })
  signOn(g)
  g.credits = 9000
  return g
}
// A squad of Brack, Hask, Teller and one you hired.
const crewed = () => {
  const g = home()
  const [id] = forHire(g)
  assert.ok(hire(g, id))
  return { g, id, t: quiet(land(g, 'tale-lift', [0, 1, 2, id])) }
}
// Everybody hostile kept out of it, so nothing happens but the clock.
const quiet = (t: Tactical) => {
  for (const u of t.units) if (u.hostile) Object.assign(u, { inbound: true, late: 99 })
  return t
}
const valid = (g: Campaign) => {
  assert.ok(validTale(g.tale!))
  assert.ok(validManifest(g.tale!.watch!))
  assert.ok(validRoster(g.roster, undefined, g.tale!.lost))
}

test('forty-seven people for hire, with a picture and a name each', () => {
  assert.equal(recruits.length, 47)
  assert.equal(profiles.length, firstRecruit + 47)
  const faces = profiles.map((_, id) => portrait(id)!)
  assert.equal(new Set(faces).size, faces.length)
  for (const face of faces.slice(firstRecruit)) assert.ok(existsSync(`public/comic/${face}.webp`), face)
  assert.equal(new Set(profiles.map((p) => p.name)).size, profiles.length)
})
test('every port has different people, and different ones again after a mission', () => {
  for (let mission = 1; mission < 12; mission++) for (let seed = 1; seed < 20; seed++) {
    const g = home(mission, seed), all = docks.flatMap((at) => forHire(g, at))
    assert.equal(new Set(all).size, all.length)
    assert.ok(forHire(g).length >= 3)
  }
  assert.notDeepEqual(forHire(home(2)), forHire(home(3)))
  assert.deepEqual(forHire({ ...home(), tale: { ...home().tale!, at: 'sump' } }), [], 'nobody hires where there’s no port')
})
test('hiring costs money and takes a bunk, and only happens in port between missions', () => {
  const g = home(), [id] = forHire(g), had = g.credits, fee = price(g, id)
  assert.ok(fee)
  g.tale!.step = 'table'
  assert.ok(!canHire(g, id))
  g.tale!.step = 'home'
  assert.ok(hire(g, id))
  assert.equal(g.credits, had - fee)
  assert.ok(boarders(g.tale!).includes(id) && !forHire(g).includes(id))
  assert.ok(!hire(g, id))
  valid(g)
  for (const at of docks) {
    g.tale!.at = at
    for (const i of forHire(g)) hire(g, i)
  }
  assert.equal(hired(g).length, bunks)
  valid(g)
  g.credits = 0
  assert.ok(!canHire(home(), -1))
})
test('a save from before anybody was for hire still opens', () => {
  const g = home()
  g.roster.members.length = 15
  g.tale!.watch!.sorties.length = 15
  migrateRoster(g.roster)
  upgradeTale(g.tale!)
  assert.equal(g.roster.members.length, newRoster().members.length)
  valid(g)
})
test('three turns to reach somebody you hired, and then they’re dead', () => {
  const { t, id } = crewed(), v = t.units.find((u) => u.id === id)!
  v.hp = 0
  count(t)
  t.round++
  for (let n = turns; n > 0; n--) {
    assert.equal(left(t, v), n)
    assert.equal(bleedOut(t).length, Number(n === 1))
    t.round++
  }
  assert.ok(v.dead)
})
test('anybody but the Captain bleeds, and it’s for good', () => {
  const { t, g } = crewed(), [brack, hask] = t.units
  assert.ok(atRisk(g.tale!, 1) && !atRisk(g.tale!, 0))
  brack.hp = hask.hp = 0
  count(t)
  assert.equal(left(t, hask), 3)
  assert.equal(left(t, brack), 0)
  for (let n = 0; n < 5; n++) endTurn(t, dice(2))
  assert.ok(hask.dead && !brack.dead)
  comeHome(g, 'tale-lift', false, { tactical: t })
  assert.ok(g.tale!.lost.includes(1))
  assert.ok(!boarders(g.tale!).includes(1))
  valid(g)
})
test('when there’s nearly nobody left, somebody comes', () => {
  // In port they wave the fee.
  const g = home()
  g.tale!.lost = boarders(g.tale!).slice(1)
  g.tale!.lost.forEach((i) => (g.roster.members[i].hired = false))
  g.roster.slots = [0]
  g.tale!.fourth = -1
  g.credits = 0
  valid(g)
  for (const id of forHire(g)) assert.ok(hire(g, id))
  assert.equal(party(g).length, 4)
  assert.equal(price(g, 60), profiles[60].cost)
  // Half way through a mission there's no port, so they hear it on the radio.
  const far = home()
  Object.assign(far.tale!, { mission: 8, step: 'breach', plan: 'stairs', wray: '' })
  const t = land(far, 'tale-city')
  for (const u of t.units) if (!u.hostile) Object.assign(u, { hp: 0, dead: u.id > 0 })
  comeHome(far, 'tale-city', false, { tactical: t })
  const rest = boarders(far.tale!).length
  far.tale!.lost = []
  assert.ok(rest >= 4)
  assert.ok(party(far, 'tale-city').length >= 4)
})
test('anybody can stop the bleeding, and a medic gets them up', () => {
  const { t, id } = crewed(), v = t.units.find((u) => u.id === id)!, [brack, , teller] = t.units
  v.hp = 0
  count(t)
  brack.pos = teller.pos = v.pos - 1
  t.selected = 0
  assert.equal(aidFor(t, v), 'staunch')
  assert.ok(rescue(t, v))
  assert.equal(left(t, v), 0)
  assert.equal(aidFor(t, v), '', 'nothing more he can do')
  t.selected = 2
  assert.equal(aidFor(t, v), 'raise')
  assert.ok(rescue(t, v))
  assert.ok(v.hp > 0)
})
test('nobody stands on somebody who’s down', () => {
  const { t } = crewed(), v = t.units[1], to = moves(t, active(t))[0]
  Object.assign(v, { hp: 0, pos: to })
  count(t)
  assert.ok(!moves(t, active(t)).includes(to))
})
test('whoever’s being carried is dropped when their ride goes down', () => {
  const { t, id } = crewed(), brack = t.units[0], v = t.units.find((u) => u.id === id)!
  Object.assign(v, { hp: 0, gone: true, back: 0, until: -1 })
  brack.hp = 0
  count(t)
  assert.equal(v.gone, false)
  assert.equal(v.pos, brack.pos)
  assert.ok(left(t, v) > 0)
})
test('on the slip you carry them to the lift, or leave them', () => {
  for (const carried of [true, false]) {
    const { t, id } = crewed(), brack = t.units[0], v = t.units.find((u) => u.id === id)!
    t.slip = { lever: 0, here: true, sure: 0, aboard: [], queue: [], done: false }
    v.hp = 0
    count(t)
    brack.pos = v.pos - 1
    t.selected = 0
    assert.equal(aidFor(t, v), 'carry')
    if (carried) assert.ok(rescue(t, v))
    for (const u of t.units) if (!u.hostile && u.hp) boardLift(t, u)
    shutLift(t)
    assert.equal(result(t), 'won')
    assert.deepEqual(dead(t), carried ? [] : [v])
  }
})
test('the dead stay dead, their place is filled, and the save’s still good', () => {
  for (const won of [true, false]) {
    const { g, t, id } = crewed(), v = t.units.find((u) => u.id === id)!
    g.roster.slots = [0, 1, 2]
    g.tale!.fourth = id
    Object.assign(v, { hp: 0, dead: true })
    comeHome(g, 'tale-lift', won, { tactical: t })
    assert.deepEqual(g.tale!.lost, [id])
    assert.ok(g.tale!.news!.hurt.includes(id))
    assert.deepEqual(missed(g), [id], 'there’s an empty chair when they get home')
    assert.ok(!boarders(g.tale!).includes(id) && !party(g).includes(id) && g.tale!.fourth !== id)
    assert.ok(!docks.some((at) => forHire(g, at).includes(id)))
    valid(g)
  }
})
test('twice out and back, and they’ve got a new name', () => {
  const { g, id } = crewed(), was = profiles[id].name
  for (let n = 0; n < 2; n++) {
    assert.equal(profiles[id].name, was)
    comeHome(g, 'tale-lift', true, { tactical: land(g, 'tale-lift', [0, 1, 2, id]) })
  }
  const name = g.tale!.names![id]
  assert.ok(name && name !== was)
  assert.equal(profiles[id].name, name)
  assert.equal(land(g, 'tale-lift', [0, id]).units[1].name, name)
  valid(g)
  callThem()
  assert.equal(profiles[id].name, was)
})
test('they can go on every squad job there is', () => {
  for (const job of Object.keys(decks)) {
    const g = home()
    for (const at of docks) {
      g.tale!.at = at
      for (const i of forHire(g)) hire(g, i)
    }
    // The last room only comes round once.
    if (job === 'tale-stand') Object.assign(g.tale!, { mission: 12, step: 'breach', wray: 'cleared', late: 'humans', pods: 'covered', heart: 'line' })
    const t = land(g, job, [0, ...hired(g).slice(0, 5)])
    assert.ok(t.units.filter((u) => u.mortal).every((u) => isRecruit(u.id) || atRisk(g.tale!, u.id)))
    for (let n = 0; n < 4 && !result(t); n++) endTurn(t, dice(n + 1))
    comeHome(g, job, false, { tactical: t })
    valid(g)
  }
})
test('Juno reads soldiers three to a line, and the crew one at a time', async () => {
  const { ending } = await import('../src/act4.ts')
  const read = ending({ heart: 'line', lost: [6, 15, 16, 17, 18], pods: 'covered' }).flatMap((b) => 'lines' in b && b.illustration === 'list' ? b.lines.map((l) => l[1]) : []).slice(2)
  assert.equal(read.length, 3)
  assert.equal(read[1].split('. ').length, 3)
})

test('somebody who goes down on the way out doesn’t stop everybody else leaving', () => {
  const t = quiet(land(newTale(3, 'Captain'), 'tale-post'))
  const [a, b, medic] = t.units.filter((u) => !u.hostile)
  Object.assign(a, { hp: 0, pos: t.exit })
  count(t)
  b.pos = [1, -1].map((d) => t.exit + d).find((p) => !t.cover.includes(p) && !t.units.some((u) => u !== b && u.pos === p))!
  t.selected = t.units.indexOf(b)
  t.carrier = b.id
  t.objective = t.exit
  assert.ok(moves(t, b).includes(t.exit))
  // And nobody's stood up again underneath somebody.
  b.pos = t.exit
  medic.role = 'Medic'
  assert.notEqual(aidFor(t, a, Object.assign(medic, { pos: t.exit })), 'raise')
})
