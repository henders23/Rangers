import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { ActionCamera } from '../src/actionCamera.ts'
import { newGame } from '../src/campaign.ts'
import { Interior } from '../src/interior.ts'
import { factions, shipForce, type Faction } from '../src/opposition.ts'
import { newRoster, settleSquad } from '../src/roster.ts'
import { awayTeam, system } from '../src/survey.ts'
import {
  act, boardShip, chance, defendVanguard, endTurn, expand, linked,
  shotDamage, simulation, storyDeck,
} from '../src/tactics.ts'

const practice = (f: Faction) => simulation(f, false, newRoster())
const miss = () => 0.999

test('ship, story, defence and survey encounters field their own squads', () => {
  for (const ship of ['raider', 'alien', 'machine'] as const) {
    for (const powered of [false, true]) {
      const t = boardShip(ship, false, false, powered)
      expand(t, 'hangar')
      assert.equal(t.force, shipForce(ship))
      assert.deepEqual(t.units.slice(3).map(u => u.role), practice(t.force).units.slice(3).map(u => u.role))
      if (!powered) assert.ok(t.units.slice(3).every(u => u.hp === 6 && u.max === 6))
    }
  }
  const g = newGame()
  const sys = system(g.survey, g.port)
  assert.equal(awayTeam(g, 1).force, shipForce(sys.wreck))
  assert.equal(awayTeam(g, 0).force, factions[sys.culture])
  assert.equal(defendVanguard(false, g.roster).force, 'human')
  for (const [id, force] of Object.entries({
    rescue: 'security', witness: 'human', sanctuary: 'veyri', signal: 'machine', voices: 'machine', relay: 'machine',
  })) {
    const t = storyDeck(id, false, g.roster)
    expand(t, 'station')
    assert.equal(t.force, force)
    assert.equal(t.units.filter(u => u.leader).length, force === 'security' ? 0 : 1)
    assert.equal(new Set(t.units.map(u => u.name)).size, t.units.length)
    assert.ok(t.units.slice(3).every(u => u.intel && u.id === -1))
  }
})

test('Captain links require sight, range, contact and a conscious, unpinned commander', () => {
  const t = practice('human')
  const [, , medic, , captain, gunner] = t.units
  const buff = chance(t, gunner, medic)
  assert.ok(linked(t, gunner))
  assert.ok(!linked(t, captain))
  t.field!.sight.delete(captain.pos)
  assert.equal(chance(t, gunner, medic), buff - 15)
  t.field!.sight.add(captain.pos)
  t.walls.push(103)
  assert.ok(!linked(t, gunner))
  t.walls.pop()
  captain.pos = 83
  assert.ok(!linked(t, gunner))
  captain.pos = 88
  t.selected = 1
  act(t, 'suppress', 4)
  assert.ok(captain.suppressed)
  assert.equal(chance(t, gunner, medic), buff - 15)
  endTurn(t, miss)
  assert.ok(!captain.suppressed)
  captain.hp = 0
  assert.ok(!linked(t, gunner))
})

test('human flanking damage and Gunner debuff apply only on qualifying attacks', () => {
  const t = practice('human')
  const [vale, , medic, marauder, , gunner] = t.units
  t.cover = [vale.pos - 1]
  assert.equal(shotDamage(t, marauder, vale), 5)
  t.cover = [vale.pos + 1]
  assert.equal(shotDamage(t, marauder, vale), 3)
  endTurn(t, () => 0)
  assert.ok(medic.shaken)
  const aim = chance(t, medic, gunner)
  assert.equal(chance(t, { ...medic, shaken: false }, gunner), aim + 15)
  gunner.hp = 0
  endTurn(t, miss)
  assert.ok(!medic.shaken)
})

test('Cantor veil affects only distant shots and suppression stops a Blade strike', () => {
  const t = practice('veyri')
  const [vale, kesh, , blade, cantor, seeker] = t.units
  const close = { ...kesh, pos: blade.pos - 3 }
  const near = chance(t, close, blade), far = chance(t, kesh, blade)
  cantor.suppressed = true
  assert.equal(chance(t, close, blade), near)
  assert.equal(chance(t, kesh, blade), far + 20)
  assert.equal(shotDamage(t, seeker, vale), 4)
  t.cover.push(vale.pos + 1)
  assert.equal(shotDamage(t, seeker, vale), 3)
  blade.pos = vale.pos + 16
  act(t, 'suppress', 3)
  endTurn(t, miss)
  assert.equal(vale.hp, vale.max)
  endTurn(t, miss)
  assert.equal(vale.hp, vale.max - 4)
})

test('Titan armour, bypasses and Conductor repair agree with damage previews', () => {
  const t = practice('machine')
  const [, kesh, , titan, , marksman] = t.units
  assert.equal(titan.hp, 11)
  t.cover = []
  t.selected = 1
  assert.equal(shotDamage(t, kesh, titan), kesh.power - 2)
  assert.equal(shotDamage(t, { ...kesh, pos: titan.pos - 1 }, titan), kesh.power)
  t.cover.push(titan.pos - 1)
  assert.equal(shotDamage(t, { ...kesh, pos: titan.pos + 3 }, titan), kesh.power)
  t.cover.pop()
  act(t, 'shoot', 3, () => 0)
  assert.equal(titan.hp, 9)
  act(t, 'suppress', 3)
  assert.equal(shotDamage(t, kesh, titan), kesh.power)
  marksman.hp--
  endTurn(t, miss)
  assert.equal(titan.hp, 11)
  assert.equal(marksman.hp, marksman.max - 1)
  assert.equal(t.cues.filter(c => c.kind === 'heal').length, 1)
  const other = practice('machine')
  other.units[3].hp = 4
  other.selected = 1
  act(other, 'suppress', 4)
  endTurn(other, miss)
  assert.equal(other.units[3].hp, 4)
})

test('drills cannot change the campaign, including wounds, kills and XP', () => {
  const g = newGame()
  const before = structuredClone(g)
  for (const f of factions) {
    const t = simulation(f, true, g.roster)
    t.units[0].hp = 0
    t.units[1].kills = 3
    t.units[2].path.push('guardian')
    assert.deepEqual(settleSquad(g, t, true), [])
    assert.deepEqual(settleSquad(g, t, false), [])
    assert.deepEqual(g, before)
  }
})

test('animated forces fit the deck budget and repair plays through to the last attack', () => {
  const deck = new Interior()
  for (const t of [...factions.map(practice), storyDeck('sanctuary', true, newRoster())]) {
    expand(t, 'hangar')
    deck.mount(new T.Group(), t, 'vanguard', false, true)
    t.units[3].hp -= 3
    endTurn(t, () => 0)
    const film = new ActionCamera(t, t.cues)
    if (t.force === 'machine') assert.equal(film.sample(t, 50, 16 / 9)?.beat, 'Field repair')
    for (const clip of film.track.clips) {
      const time = clip.start + clip.length / 2
      assert.ok(film.sample(t, time, 16 / 9))
      assert.ok(deck.closeup(t, film.track, time, clip.cue.actor).toArray().every(Number.isFinite))
    }
  }
})

test('Lifeline keeps the first rescue familiar, then rotates opponents without changing its objective', () => {
  const roster = newRoster()
  for (const force of ['security', 'human', 'veyri', 'machine', 'human']) {
    const t = storyDeck('lifeline-' + roster.rescues, false, roster)
    expand(t, 'station')
    assert.equal(t.force, force)
    assert.ok(t.extraction && t.objective >= 0)
    assert.equal(linked(t, t.units[3]), force !== 'security')
    roster.rescues++
  }
})

test('commanders have a clear line to the front rank on every deck once spotted', () => {
  for (const site of ['station', 'lab', 'hangar', 'outpost', 'wreck'] as const) {
    const t = storyDeck('signal', true, newRoster())
    expand(t, site)
    const [, , , first, leader] = t.units
    t.field!.sight.add(first.pos)
    t.field!.sight.add(leader.pos)
    assert.ok(linked(t, first), site)
  }
})
