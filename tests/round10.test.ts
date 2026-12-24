import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame } from '../src/campaign.ts'
import { callOut, engage, step } from '../src/battle.ts'
import { calls, conn } from '../src/conn.ts'
import { appoint, officers, postMedics } from '../src/command.ts'
import { bounty, favourite, rivalReport, stops, validRival } from '../src/rival.ts'
import { like, signatures } from '../src/signature.ts'
import { profiles } from '../src/roster.ts'
import { act, canAce, canThrow, chance, distance, endTurn, expand, living, spotted, storyDeck, storySite, strike, updateSight, type Tactical } from '../src/tactics.ts'
import { fieldCells } from '../src/battlefield.ts'

function deck(id: number, xp = 120, stop = 'sanctuary', met = 1) {
  const g = newGame()
  g.rival.met = met
  const m = g.roster.members[id]
  Object.assign(m, { hired: true, xp, rank: 2 })
  g.roster.slots = [id, ...[0, 1, 2].filter((x) => x !== id)].slice(0, 3)
  const t = stop === 'toll' ? strike(g, 'toll') : storyDeck(stop, true, g.roster)
  if (!t.field) expand(t, storySite(stop, 0))
  postMedics(g, t, stop)
  t.selected = 0
  return { g, t }
}
// Put the nearest enemy where the squad can see it.
function face(t: Tactical, gap = 3) {
  const u = t.units[0], e = living(t, true).find((v) => !v.leader)!
  const spot = fieldCells.filter((p) => !t.cover.includes(p) && !t.units.some((v) => v.pos === p) && distance(p, u.pos, t.field) >= gap)
    .sort((a, b) => distance(a, u.pos, t.field) - distance(b, u.pos, t.field))
  for (const p of spot) {
    e.pos = p
    updateSight(t)
    if (spotted(t, p) && chance(t, u, e)) return e
  }
  throw new Error('nowhere to stand')
}

test('everybody has one thing nobody else does, and it runs out', () => {
  assert.equal(signatures.length, profiles.length)
  for (let id = 0; id < profiles.length; id++) {
    const { t } = deck(id)
    const u = t.units[0]
    assert.equal(u.ace, 1, u.name)
    const e = face(t)
    if (id === 10) Object.assign(e, { suppressed: true, hp: 1 })
    if (id === 2) Object.assign(t.units[1], { hp: 0, pos: u.pos + 1 })
    u.ap = 2
    assert.ok(canAce(t, signatures[id].aim ? e : undefined), u.name)
    act(t, 'ace', t.units.indexOf(e), () => 0.99)
    assert.equal(u.ace, 0, u.name)
    const checks: Record<number, () => boolean> = {
      0: () => u.ap === 4, 1: () => e.hp < e.max, 2: () => t.units[1].hp === 5, 3: () => e.suppressed, 4: () => u.unseen && u.ap === 3,
      5: () => living(t, false).every((w) => w.watch > 0), 6: () => u.loaded === 4, 7: () => distance(u.pos, e.pos, t.field) === 1 && e.hp < e.max,
      8: () => u.ward, 9: () => t.units.filter((v) => v.hostile).every((v) => v.accuracy < 20), 10: () => e.yielded || e.hp <= 0, 11: () => living(t, false).every((w) => w.spare > 0),
      12: () => u.ward && u.guard, 13: () => e.marked, 14: () => t.rally,
    }
    assert.ok(checks[like(id)](), u.name)
  }
  assert.equal(deck(0, 60).t.units[0].ace, 1, 'the stripes do it, not the record')
  assert.equal(deck(0, 300).t.units[0].ace, 2)
})

test('Psalm takes the shot, and Sira was never there', () => {
  const { t } = deck(8)
  const e = face(t)
  const w = t.units[1]
  w.pos = t.units[0].pos + 1
  act(t, 'ace')
  updateSight(t)
  const before = w.hp
  for (const v of living(t, true)) if (v !== e) v.hp = 0
  endTurn(t, () => 0)
  assert.equal(w.hp, before)
  const { t: s } = deck(4)
  face(s)
  act(s, 'ace')
  const hp = s.units[0].hp
  for (const v of s.units.slice(1, 3)) v.hp = 0
  endTurn(s, () => 0)
  assert.equal(s.units[0].hp, hp)
})

test('Crane leaves when it stops being worth it, unless you pin her', () => {
  for (const pinned of [false, true]) {
    const { g, t } = deck(0, 120, 'toll')
    const u = t.units.find((v) => v.name === 'Crane')!
    assert.ok(u?.inbound)
    Object.assign(u, { inbound: false, hp: 2, alert: true, suppressed: pinned })
    endTurn(t, () => 0.99)
    assert.equal(u.gone, !pinned)
    assert.equal(u.yielded, pinned)
    t.habits.grenade = 3
    const { credits } = g
    assert.equal(rivalReport(g, t, true).length, 1)
    assert.equal(rivalReport(g, t, true).length, 0)
    assert.equal(g.rival.fate, pinned ? 'cell' : '')
    assert.equal(g.credits - credits, pinned ? bounty : 0)
    assert.equal(g.rival.file.grenade, 6)
    assert.ok(validRival(g.rival))
    const next = storyDeck('sanctuary', true, g.roster)
    expand(next, 'outpost')
    postMedics(g, next, 'sanctuary')
    assert.equal(next.wise, pinned ? undefined : favourite(g.rival))
  }
})

test('she turns up wherever she says she will', () => {
  for (const id of stops) for (const level of [0, 3]) {
    const g = newGame()
    g.rival.level = level
    const t = id === 'toll' ? strike(g, 'toll') : storyDeck(id, true, g.roster)
    if (!t.field) expand(t, t.post ? 'post' : storySite(id, 0))
    postMedics(g, t, id)
    assert.equal(t.units.filter((u) => u.name === 'Crane').length, 1, id)
  }
})

test('whoever has the conn gets one order', () => {
  assert.equal(calls.length, officers.length)
  for (let id = 0; id < officers.length; id++) {
    const g = newGame()
    g.credits = 9999
    appoint(g, id)
    assert.equal(conn(g), id)
    const b = engage(g, missions.find((m) => m.id === 'gate')!)
    b.pod = false
    callOut(b)
    assert.equal(b.call.left, 1, 'not before the shooting starts')
    b.paused = false
    step(b, 0.5, () => 0.99)
    b.shield = 1
    b.hp -= 8
    Object.assign(b.enemies[0], { big: true, timer: 5, load: 7 })
    const was = structuredClone({ hp: b.hp, foe: b.enemies.map((e) => ({ ...e })) })
    b.paused = false
    callOut(b)
    assert.equal(b.call.left, 0)
    const e = b.enemies[0]
    const checks: (() => boolean)[] = [
      () => b.hp === Math.min(b.full, was.hp + 4), () => b.shield === b.cap, () => b.doors > 0, () => b.rush > 0, () => b.clean,
      () => b.ammo === b.kit.ammo && e.hp < was.foe[0].hp, () => e.shield === 0 && e.rooms[1].out, () => b.ghost > 0,
      () => e.timer > was.foe[0].timer, () => !e.big,
    ]
    assert.ok(checks[id](), officers[id].name)
  }
})

test('the first time, she always gets away, and she says so', () => {
  const { g, t } = deck(0, 120, 'toll', 0)
  const u = t.units.find((v) => v.name === 'Crane')!
  assert.match(t.stop, /Don’t get up/)
  assert.match(deck(0, 120, 'toll', 1).t.stop, /You again/)
  Object.assign(u, { inbound: false, hp: 2, alert: true, suppressed: true })
  endTurn(t, () => 0.99)
  assert.ok(u.gone && !u.yielded)
  rivalReport(g, t, true)
  assert.equal(g.rival.met, 1)
})
test('nobody kneels in the doorway', () => {
  const { t } = deck(0, 120, 'toll')
  const u = t.units.find((v) => v.name === 'Crane')!
  for (const w of t.units) if (w.pos === t.exit) w.pos = t.objective + 1
  Object.assign(u, { inbound: false, hp: 2, alert: true, suppressed: true, pos: t.exit })
  endTurn(t, () => 0.99)
  assert.ok(u.yielded)
  assert.notEqual(u.pos, t.exit)
})
test('a kill box and an overwatch add up, and a grenade gives Sira away', () => {
  const { t } = deck(5)
  const u = t.units[0]
  u.ap = 3
  act(t, 'watch')
  const alone = u.watch
  Object.assign(u, { ap: 3, watch: 0 })
  t.selected = 0
  act(t, 'ace')
  t.selected = 0
  u.ap = 3
  act(t, 'watch')
  assert.equal(u.watch, alone + 1)
  const { t: s } = deck(4)
  face(s)
  act(s, 'ace')
  s.units[0].grenade = true
  const at = fieldCells.find((p) => distance(p, s.units[0].pos, s.field) === 3 && canThrow(s, p))!
  act(s, 'grenade', at)
  assert.equal(s.units[0].unseen, false)
})
test('she only cares what you have done lately', () => {
  const g = newGame()
  g.rival.met = 1
  g.rival.file = { grenade: 0, watch: 8, melee: 0, long: 0 }
  const t = storyDeck('sanctuary', true, g.roster)
  t.habits.grenade = 4
  const [line] = rivalReport(g, t, true)
  assert.match(line, /stopped waiting/)
  assert.equal(favourite(g.rival), 'grenade')
})
