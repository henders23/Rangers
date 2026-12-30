import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldWidth, passable } from '../src/battlefield.ts'
import { canClear, holdsFire, marketText, onFoot, running } from '../src/market.ts'
import { moment } from '../src/radio.ts'
import { chance, act, endTurn, approach, living, updateSight, type Tactical } from '../src/tactics.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { comeHome, land, newTale, party } from '../src/tale.ts'

const id = 'tale-docks', big = { timeout: 60000 }
function market(size = 6) {
  const g = newTale(3, 'Captain')
  Object.assign(g.tale!, { mission: 4, step: 'table', plan: 'walk', choice: 'stayed', box: 'sold', at: 'halfway' })
  return { g, t: land(g, id, party(g, id).slice(0, size)) }
}
// Brack beside the first lot of shoppers, and one marine looking straight at the captain.
function shopping(t: Tactical) {
  const at = t.market!.groups[6].pos, free = (p: number) => passable(t.field, p) && !t.cover.includes(p) && !onFoot(t).some((g) => g.pos === p)
  const u = t.units[0], e = t.units.find((x) => x.hostile && x.hp)!
  const u0 = [1, -1, fieldWidth, -fieldWidth].map((d) => at + d).find(free)!
  for (const x of t.units) if (x.hostile && x !== e) Object.assign(x, { hp: 0, inbound: false })
  u.pos = u0
  t.selected = 0
  t.cover = t.cover.filter((p) => Math.floor(p / fieldWidth) !== Math.floor(u0 / fieldWidth))
  e.pos = u0 - 4
  e.range = 9
  Object.assign(e, { suppressed: false, alert: true })
  updateSight(t)
  return { u, e, group: t.market!.groups[6] }
}
const cutFirst = (t: Tactical) => {
  t.units[0].pos = t.objective
  t.units[0].ap = 2
  t.selected = 0
  act(t, 'secure')
}

test('there’s a way to both clamps and out again, for six', big, () => {
  const { t } = market()
  const [a, b, e] = [t.objective, t.recorder, t.exit].map((p) => approach(t, p, true))
  assert.equal(living(t, false).length, 6)
  for (const u of living(t, false)) assert.ok(a.has(u.pos) && b.has(u.pos) && e.has(u.pos))
  assert.ok(t.sneak && !t.wave)
})

test('nobody shoots into the crowd until they’re told to', big, () => {
  const { t } = market(), { u, e } = shopping(t)
  assert.ok(holdsFire(t, e, u))
  assert.equal(chance(t, e, u), 0)
  assert.match(marketText(t)!, /36 people/)
  t.market!.fire = true
  assert.ok(chance(t, e, u) > 0)
})

test('the first clamp is what sets them off, and nobody’s sent for before it', big, () => {
  const { t } = market()
  assert.ok(!t.market!.fire && !moment('half', { tactical: t }))
  cutFirst(t)
  assert.ok(t.market!.fire && !t.sneak && moment('half', { tactical: t }) && moment('half+1', { tactical: t }))
  assert.equal(t.wave, t.round + 2)
  const g = onFoot(t)[0], to = running(t, g)
  assert.ok(to.length)
})

test('a miss beside them hits them, and a hit doesn’t', big, () => {
  for (const [roll, hurt] of [[0.999, 1], [0, 0]] as const) {
    const { t } = market(), { u, e } = shopping(t)
    t.market!.fire = true
    e.hp = e.max = 40
    e.pos = u.pos
    // Ours do it too. It's a crowd, not a side.
    u.pos = e.pos - 4
    updateSight(t)
    assert.ok(chance(t, u, e) > 0)
    act(t, 'shoot', t.units.indexOf(e), () => roll)
    assert.equal(t.market!.groups.filter((g) => g.state === 'hurt').length, hurt)
    if (hurt) assert.match(marketText(t)!, /4 hurt/)
  }
})

test('getting them out takes one action, and they run by themselves if nobody does', big, () => {
  const { t } = market(), { group } = shopping(t)
  assert.ok(!canClear(t))
  t.market!.fire = true
  assert.ok(canClear(t))
  const had = t.units[0].ap
  act(t, 'clear')
  assert.equal(t.units[0].ap, had - 1)
  assert.equal(group.state, 'away')
  for (const u of t.units) if (u.hostile) Object.assign(u, { range: 0, speed: 0, alert: false })
  for (const u of living(t, false)) u.max = u.hp = 90
  for (let i = 0; i < 14; i++) {
    endTurn(t, () => 0.99)
    const at = onFoot(t).map((g) => g.pos)
    assert.equal(new Set(at).size, at.length)
  }
  assert.equal(onFoot(t).length, 0)
})

test('nobody hurt pays a little, and it all goes in the log and the save', big, () => {
  for (const hurt of [0, 2]) {
    const { g, t } = market(), had = g.credits
    const { g: plain, t: other } = market()
    t.market!.groups.slice(0, hurt).forEach((x) => (x.state = 'hurt'))
    other.market = undefined
    comeHome(g, id, true, { tactical: t })
    comeHome(plain, id, true, { tactical: other })
    assert.equal(g.credits - had, plain.credits - had + (hurt ? 0 : 200))
    assert.match(JSON.stringify(g), hurt ? /Eight people were hurt/ : /got a scratch/)
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
  }
})

test('a shell in the crowd hurts them, and it’s never sent before the order', big, () => {
  const { t } = market(), { u, e, group } = shopping(t)
  Object.assign(e, { role: 'Mortar', pos: u.pos - 6 })
  t.market!.fire = true
  const to = running(t, group).at(-1) // They run before it lands.
  const shell = (fire: boolean) => {
    const c = structuredClone(t)
    c.market!.fire = fire
    c.round = 5
    if (fire) Object.assign(c, { sneak: undefined, mortar: to, spotter: t.units.indexOf(e) })
    endTurn(c)
    return c
  }
  assert.equal(shell(false).mortar, -1)
  assert.equal(shell(true).market!.groups[6].state, 'hurt')
})
