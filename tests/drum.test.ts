import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldHeight, fieldWidth, heightAt } from '../src/battlefield.ts'
import { callable, comingRound, drumText, drumming, freed, muffled, onBeat, shotWarning, stopped, witness } from '../src/drum.ts'
import { deckNotice } from '../src/notices.ts'
import { sees } from '../src/sneak.ts'
import { comeHome, land, newTale, party } from '../src/tale.ts'
import { act, chance, deckOrder, distance, endTurn, living, result, shotDamage, updateSight, visible, type Tactical } from '../src/tactics.ts'
import { walk } from './coyotes.ts'

const id = 'tale-hall', at = (x: number, y: number) => y * fieldWidth + x
function hall(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', team?: number[]) {
  const g = newTale(3, mode)
  Object.assign(g.tale!, { mission: 9 })
  return Object.assign(land(g, id, team ?? party(g, id)), { g })
}
const quiet = (t: Tactical) => endTurn(t, () => 0.9999)
// One of yours next to one of theirs, on the nave carpet, with everybody else a long way off.
function alone(round: number, hp: number, seen = false) {
  const t = hall(), foes = living(t, true).filter((e) => !e.inbound), v = foes.find((e) => !e.leader)!, u = living(t, false)[0]
  for (const e of foes) if (e !== v && !e.leader) Object.assign(e, { hp: 0, gone: true })
  v.pos = at(13, 12)
  if (seen) {
    const other = foes.find((e) => e !== v && !e.leader)!
    Object.assign(other, { hp: 20, gone: false, pos: at(15, 12) })
  }
  t.round = round
  v.hp = hp
  t.selected = t.units.indexOf(u)
  // Somewhere you can see them from and they can't see you.
  const eyes = living(t, true).filter((e) => !e.inbound)
  u.pos = [...Array(fieldWidth * fieldHeight).keys()].find((p) => {
    if (t.cover.includes(p) || t.units.some((x) => x !== u && x.pos === p) || eyes.some((e) => sees(t, e, p))) return false
    const was = u.pos, ok = (u.pos = p, updateSight(t), chance(t, u, v) > 0)
    u.pos = was
    return ok
  })!
  updateSight(t)
  return { t, u, v }
}
const shoot = (t: Tactical, v: Tactical['units'][number]) => act(t, 'shoot', t.units.indexOf(v), () => 0)

test('one long hall, three floors, and a way to the drum along either side', () => {
  const t = hall(), f = t.field!, drummer = t.units.find((u) => u.leader)!
  assert.deepEqual([fieldWidth, fieldHeight], [32, 22])
  assert.deepEqual([[10, 11], [15, 1], [28, 10]].map(([x, y]) => Math.round(heightAt(f, at(x, y)) * 100)), [0, 96, 192])
  assert.ok(t.sneak && drumming(t))
  // Block the nave, and there's still the gallery or the kitchens.
  for (const shut of [(y: number) => y > 4 && y < 16, (y: number) => y < 5, (y: number) => y > 16]) {
    const one = hall()
    one.cover.push(...[...Array(fieldHeight).keys()].filter(shut).map((y) => at(13, y)))
    assert.ok(walk(one, drummer.pos).has(one.exit))
  }
})
test('on the beat nobody hears it, and it hits twice as hard', () => {
  const { t, u, v } = alone(2, 3)
  assert.ok(onBeat(t) && muffled(t))
  const on = shotDamage(t, u, v)
  t.round = 3
  assert.ok(!onBeat(t) && on > shotDamage(t, u, v))
  t.round = 2
  assert.match(shotWarning(t, v, 3), /Nobody will know/)
  shoot(t, v)
  assert.ok(!v.hp && t.sneak, 'and nobody’s any the wiser')
  quiet(t)
  assert.ok(t.sneak)
})
test('off the beat they all hear it, and it says so first', () => {
  const { t, v } = alone(3, 3)
  assert.match(shotWarning(t, v, 9), /whole hall/)
  shoot(t, v)
  assert.ok(!t.sneak || t.sneak.sprung)
})
test('leave one hurt and they shout', () => {
  const { t, v } = alone(2, 60)
  assert.match(shotWarning(t, v, 5), /Finish them/)
  shoot(t, v)
  assert.ok(v.hp && t.sneak, 'not yet')
  quiet(t)
  assert.ok(!t.sneak || t.sneak.sprung)
})
test('somebody standing next to them will notice', () => {
  const { t, v } = alone(2, 3, true), other = witness(t, v)!
  assert.ok(other && other !== v)
  assert.match(shotWarning(t, v, 9), /would see/)
  shoot(t, v)
  assert.ok(!t.sneak || t.sneak.sprung)
  assert.match(t.log, /saw/)
})
// The drummer's down, and what's left of the hall is standing about in it.
function hushed(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', team?: number[]) {
  const t = hall(mode, team), d = t.units.find((u) => u.leader)!
  t.sneak = undefined
  Object.assign(d, { yielded: true, bound: true })
  t.wave = t.round + 1
  return t
}
test('stop the drummer and they come round one at a time, the furthest first', () => {
  const t = hushed(), drum = at(30, 10), next = comingRound(t)!
  assert.ok(stopped(t) && !result(t))
  assert.ok(living(t, true).every((e) => e.inbound || e.leader || distance(e.pos, drum, t.field) <= distance(next.pos, drum, t.field)))
  assert.match(drumText(t)!, new RegExp(next.name))
  // Nobody has to fire another shot.
  for (const u of living(t, false)) u.max = u.hp = 999
  let rounds = 0
  for (; !result(t) && rounds < 30; rounds++) {
    const was = freed(t)
    quiet(t)
    assert.ok(freed(t) - was <= 1)
  }
  assert.equal(result(t), 'won')
  assert.ok(freed(t) >= 7 && next.freed)
  assert.equal(t.taken, 0, 'they’re nobody’s prisoners')
})
test('Hask can talk one round every round, and nobody else can', () => {
  const t = hushed(), hask = t.units.find((u) => u.id === 1)!, next = comingRound(t), foe = living(t, true).find((e) => !e.inbound && e !== next && !e.leader)!
  const beside = [...Array(fieldWidth * fieldHeight).keys()].find((p) => !t.cover.includes(p) && !t.units.some((u) => u.pos === p) && distance(p, foe.pos, t.field) === 2 && visible(t, p, foe.pos))!
  hask.pos = beside
  t.selected = t.units.indexOf(hask)
  updateSight(t)
  const e = callable(t, hask)!
  assert.ok(e)
  assert.match(deckOrder(t)!.name, /^Call .* round/)
  act(t, 'deck')
  assert.ok(e.freed && !callable(t, hask))
  const brack = t.units.find((u) => u.id === 0)!
  t.called = undefined
  brack.pos = beside
  assert.ok(!callable(t, brack))
})
test('the crew say so, in this place’s words', () => {
  const t = hushed(), say = (said: string[]) => deckNotice(t, id, new Set(said), false)
  assert.equal(say(['reminder'])![0], 'silent')
  const { t: on } = alone(2, 9)
  assert.equal(deckNotice(on, id, new Set(['reminder', 'metBrute', 'metHowler']), false)![0], 'onbeat')
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) assert.ok(hall(mode).sneak)
})
test('whoever came round goes in the book', () => {
  const t = hushed()
  quiet(t)
  comeHome(t.g, id, true, { tactical: t })
  assert.ok(t.g.tale!.watch!.pages.some((p) => /came round before we left/.test(JSON.stringify(p))))
})
