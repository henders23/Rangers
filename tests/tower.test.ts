import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldHeight, fieldWidth, heightAt } from '../src/battlefield.ts'
import { deckNotice } from '../src/notices.ts'
import { dangers, stages } from '../src/outline.ts'
import { ruptureText } from '../src/rupture.ts'
import { land, newTale, party } from '../src/tale.ts'
import { act, endTurn, living, type Tactical } from '../src/tactics.ts'
import { isFitting, unkeyed } from '../src/tower.ts'
import { walk } from './coyotes.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function city(plan = 'stairs', size = 6) {
  const g = newTale(3, 'Captain')
  Object.assign(g.tale!, { mission: 8, plan })
  return land(g, 'tale-city', party(g, 'tale-city').slice(0, size))
}
// Straight to the top with nobody at home, and the key in somebody's hand.
function pulled(where: [number, number][] = [[14, 1], [13, 1], [15, 2], [17, 1], [12, 1], [18, 1]]) {
  const t = city()
  for (const e of t.units) if (e.hostile && !e.inbound) e.hp = 0
  const us = living(t, false)
  us.forEach((u, i) => (u.pos = at(...where[i])))
  us[0].pos = t.objective
  t.selected = t.units.indexOf(us[0])
  act(t, 'secure')
  return t
}

test('three floors of homes, with a way up at either end', () => {
  const t = city(), f = t.field!
  assert.deepEqual([fieldWidth, fieldHeight], [32, 22])
  assert.deepEqual([[10, 20], [8, 8], [15, 1]].map(([x, y]) => Math.round(heightAt(f, at(x, y)) * 100)), [0, 96, 192])
  assert.equal(f.steps.length, 16)
  // Shut either staircase and you can still get to the key.
  for (const side of [(x: number) => x < 5, (x: number) => x > 20]) {
    const one = city(), g = one.field!
    g.gone.push(...g.steps.filter((p) => side(p % fieldWidth) && Math.floor(p / fieldWidth) < 8))
    assert.ok(walk(one, one.objective).has(one.exit))
  }
})
test('nobody knows you’re there, unless you’ve dropped a lift on them', () => {
  assert.ok(city().sneak && !city().sneak!.dim)
  assert.ok(city('uniform').sneak!.dim)
  assert.ok(!city('lift').sneak)
})
test('stay upstairs with the key and they come up the stairs just as the stairs go', () => {
  const t = pulled()
  assert.ok(unkeyed(t))
  assert.equal(t.rupture!.state, 'failing')
  endTurn(t, () => 0.9)
  assert.match(ruptureText(t)!, /−9 HP/)
  endTurn(t, () => 0.9)
  assert.equal(t.rupture!.state, 'gone')
  assert.match(t.log, /fell away.* [3-9] of theirs with them/)
  assert.ok(living(t, false).length === 6, 'and none of you were on them')
})
test('the crew say so, in this place’s words', () => {
  const t = pulled(), say = (said: string[]) => deckNotice(t, 'tale-city', new Set(said), false)
  assert.equal(say([])![0], 'climb')
  assert.equal(say(['climb'])![0], 'lit')
  assert.ok([...stages(t)].some((s) => s.text === 'Back to the street'))
  assert.ok(dangers(t).some((s) => /west stairs come down/.test(s)))
})
test('everything you can hide behind is something somebody owns', () => {
  const t = city()
  const own = t.cover.filter((p) => isFitting(t, p))
  assert.ok(own.length > 60)
  assert.ok(own.every((p) => !t.walls.includes(p) && !t.field!.tanks.includes(p)))
})
