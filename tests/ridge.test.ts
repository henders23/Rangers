import test from 'node:test'
import assert from 'node:assert/strict'
import { land, newTale, party } from '../src/tale.ts'
import { act, canFinish, endTurn, living, result, type Tactical } from '../src/tactics.ts'
import { fuseBox, lightsText, nextOut } from '../src/lights.ts'
import { coldOnes, stirring, upAgain, wake } from '../src/risen.ts'
import { deckNotice } from '../src/notices.ts'
import { squadReport } from '../src/report.ts'
import { heightAt } from '../src/battlefield.ts'
import { walk } from './coyotes.ts'

function post(seed = 3, mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', crew = 6) {
  const g = newTale(seed, mode)
  Object.assign(g.tale!, { mission: 3, step: 'breach', plan: 'look' })
  return land(g, 'tale-post', party(g, 'tale-post').slice(0, crew))
}
const still = (t: Tactical) => {
  for (const u of t.units) if (u.hostile) Object.assign(u, { range: 0, speed: 0, alert: false })
  for (const u of living(t, false)) Object.assign(u, { hp: 60, max: 60 })
}
const lift = (t: Tactical) => {
  const u = living(t, false)[0]
  u.pos = t.objective
  t.selected = t.units.indexOf(u)
  act(t, 'secure')
}

test('the dead lie where anybody could walk, on every layout, and there are fewer for four', () => {
  for (let seed = 1; seed <= 16; seed++) {
    const t = post(seed), there = walk(t, t.exit), cold = coldOnes(t)
    assert.equal(cold.length, 9)
    assert.equal(new Set(cold.map((u) => u.pos)).size, cold.length)
    for (const u of cold) {
      assert.ok(there.has(u.pos), `${u.name}, seed ${seed}`)
      assert.ok(!t.cover.includes(u.pos) && !living(t, true).some((v) => v.pos === u.pos) && u.pos !== t.lights!.box && u.pos !== t.objective)
    }
  }
  assert.equal(coldOnes(post(3, 'Captain', 4)).length, 7)
  assert.equal(coldOnes(post(3, 'Story', 4)).length, 5)
})

test('they get up where it goes dark, and you’re told which ones', () => {
  const t = post()
  still(t)
  assert.equal(stirring(t).length, 0)
  lift(t)
  const next = nextOut(t)!, told = stirring(t), rest = coldOnes(t).filter((u) => !told.includes(u))
  assert.ok(told.length)
  assert.match(lightsText(t)!, /red rings get up/)
  assert.ok(told.every((u) => next.cells.includes(u.pos)))
  endTurn(t, () => 0.99)
  for (const u of told) assert.ok(u.hp && !u.cold && upAgain(t, u), u.name)
  for (const u of rest) assert.ok(!u.hp && u.cold, u.name)
  assert.match(t.log, /of the dead get up|One of the dead gets up/)
})

test('mending the fuse keeps the rest of them down for good', () => {
  const t = post()
  still(t)
  lift(t)
  const u = living(t, false)[1]
  u.pos = fuseBox(t)
  t.selected = t.units.indexOf(u)
  act(t, 'mend')
  const n = coldOnes(t).length
  for (let i = 0; i < 4; i++) endTurn(t, () => 0.99)
  assert.equal(coldOnes(t).length, n)
  assert.equal(stirring(t).length, 0)
})

test('nobody calls it a night while there’s somebody left to get up', () => {
  const t = post()
  for (const u of living(t, true)) u.hp = 0
  for (const u of t.units) if (u.hostile) u.inbound = false
  assert.ok(!result(t))
  assert.equal(canFinish(t), false)
  t.lights!.state = 'held'
  assert.equal(canFinish(t), true)
})

test('they get up beside whoever’s standing on them', () => {
  const t = post()
  still(t)
  const [body] = coldOnes(t), u = living(t, false)[0]
  u.pos = body.pos
  t.lights!.dark.add(body.pos)
  wake(t)
  assert.equal(u.pos === body.pos, false)
  assert.equal(heightAt(t.field, body.pos), heightAt(t.field, u.pos))
  assert.ok(body.hp)
})

test('one that never got up isn’t in the report, and the crew say what the rings are', () => {
  const t = post()
  assert.equal(squadReport(newTale(1, 'Captain'), '', true, t, []).foes.length, t.units.filter((u) => u.hostile && !u.inbound).length - coldOnes(t).length)
  t.lights!.state = 'failing'
  const said = new Set(['sneak', 'dark'])
  let words = ''
  for (let i = 0; i < 12; i++) {
    const n = deckNotice(t, 'tale-post', said, true)
    if (!n) break
    said.add(n[0])
    words += n[2]
  }
  assert.match(words, /[Rr]ed rings/)
})
