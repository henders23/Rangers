import test from 'node:test'
import assert from 'node:assert/strict'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { comeHome, decks, fight, land, newTale } from '../src/tale.ts'
import { act, canSecure, distance, endTurn, result, updateSight, type Tactical } from '../src/tactics.ts'
import { fieldCells, fieldWidth, passable } from '../src/battlefield.ts'
import { deckPlan } from '../src/operations.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { mark, setTask, taskGoal, wanted, working } from '../src/tasks.ts'
import { jobSort, outlinePage, scout } from '../src/outline.ts'
import { foesPage, guns } from '../src/foes.ts'
import { block, strength } from '../src/battle.ts'
import { learnt } from '../src/training.ts'
import { stats, train } from '../src/roster.ts'
import { duel, dice, sortie } from './coyotes.ts'

const btn = (action: string, label: string) => `<button data-act="${action}">${label}</button>`
const tools = { btn, art: (s: string) => s }
const plan = (id: string) => deckPlan({ plan: decks[id] } as Tactical)!
const jobs = Object.keys(decks).filter((id) => plan(id).task)
const on = (id: string) => {
  const g = newTale(3, 'Captain')
  Object.assign(g.tale!, { mission: 2, step: 'home', choice: 'stayed', box: 'sold' })
  const t = land(g, id)
  return { g, t }
}
const drop = (t: Tactical) => { for (const u of t.units) if (u.hostile) { u.hp = 0; u.inbound = false } t.wave = 0 }

test('there are six sorts of job besides the old ones, and the briefing says which', () => {
  assert.equal(new Set(jobs.map((id) => plan(id).task!.kind)).size, 6)
  assert.ok(new Set(Object.keys(decks).map((id) => jobSort(on(id).t))).size >= 8)
  for (const id of Object.keys(decks)) {
    const { g } = on(id), t = scout(g, id, [0, 1, 2, 3])
    const page = outlinePage(g, id, [0, 1, 2, 3], 0, 'A job', { btn }, { gist: 'Something.', reward: 1200 })
    assert.match(page, /Mission briefing/)
    assert.match(page, /1,200 CR/)
    assert.doesNotMatch(page, /undefined|NaN/)
    if (t.task) assert.ok(page.includes(t.task.goal), id)
  }
})
test('whatever you’re sent for can be walked up to', () => {
  for (const id of jobs) for (const seed of [3, 4]) {
    const g = newTale(seed, 'Captain'), t = land(g, id), seen = new Set([t.units[0].pos])
    for (const p of seen) for (const q of [p - 1, p + 1, p - fieldWidth, p + fieldWidth])
      if (fieldCells.includes(q) && distance(p, q, t.field) === 1 && passable(t.field!, p, q) && (!t.cover.includes(q) || t.field!.doors.includes(q))) seen.add(q)
    const beside = (p: number) => seen.has(p) || [p - 1, p + 1, p - fieldWidth, p + fieldWidth].some((q) => seen.has(q) && distance(p, q, t.field) === 1)
    assert.ok([...t.task!.spots, ...(t.objective >= 0 ? [t.objective] : []), ...(mark(t) ? [mark(t)!.pos] : [])].every(beside), id)
  }
})
test('collecting wants all of them, in any order', () => {
  const { t } = on('tale-letters')
  drop(t)
  assert.equal(result(t), '')
  for (let n = t.task!.total; n > 0; n--) {
    t.units[0].pos = t.task!.spots.at(-1)!
    t.units[0].ap = 2
    t.selected = 0
    assert.ok(canSecure(t))
    act(t, 'secure')
    assert.equal(t.task!.spots.length, n - 1)
  }
  assert.equal(result(t), 'won')
})
test('somebody wanted alive kneels instead of dying, and then it’s cuffs', () => {
  const { t } = on('tale-forty'), pike = mark(t)!
  assert.ok(wanted(t, pike))
  for (const u of t.units) if (u.hostile && u !== pike) { u.hp = 0; u.inbound = false }
  t.wave = 0
  const u = t.units[0]
  u.pos = [pike.pos - 1, pike.pos + 1, pike.pos + fieldWidth, pike.pos - fieldWidth].find((p) => !t.cover.includes(p) && distance(p, pike.pos, t.field) === 1)!
  updateSight(t)
  for (let i = 0; i < 40 && !pike.yielded; i++) { t.selected = 0; u.ap = 2; act(t, 'melee', t.units.indexOf(pike), () => 0) }
  assert.ok(pike.hp > 0 && pike.yielded)
  assert.equal(result(t), '')
  u.ap = 2
  act(t, 'take', t.units.indexOf(pike), () => 0)
  assert.equal(result(t), 'won')
})
test('holding only counts while somebody’s there and nobody’s on top of them', () => {
  const { t } = on('tale-nose'), left = t.task!.left
  drop(t)
  // One of them’s left, and they’re not going anywhere.
  const last = t.units.find((u) => u.hostile)!
  Object.assign(last, { hp: 9, pos: fieldCells.find((p) => !t.cover.includes(p) && !t.units.some((u) => u.pos === p) && distance(p, t.objective, t.field) > 10)! })
  assert.ok(!working(t))
  endTurn(t, () => 0.99)
  assert.equal(t.task!.left, left, 'nobody was standing by her')
  t.units[0].pos = [...t.field!.loft, ...fieldCells].find((p) => !t.cover.includes(p) && !t.units.some((u) => u.pos === p) && distance(p, t.objective, t.field) <= 2)!
  assert.ok(working(t))
  endTurn(t, () => 0.99)
  assert.equal(t.task!.left, left - 1)
  assert.match(taskGoal(t), /\S/)
})
test('a job with no kind is left as it was', () => {
  const t = on('tale-city').t
  assert.equal(t.task, undefined)
  assert.equal(typeof setTask, 'function')
})
test('the card for each ship says what that ship does', () => {
  for (const id of ['tale-water', 'tale-safe', 'tale-black', 'tale-chase', 'tale-lure']) {
    const { g } = on('tale-hall'), b = fight(g, id), page = foesPage(b, 'A fight', 'Somewhere', String)
    assert.doesNotMatch(page, /undefined|NaN|Nobody’s got a picture/)
    for (const [i, e] of b.enemies.entries()) {
      assert.ok(page.includes(e.name))
      assert.ok(guns(b, i)[0].does.startsWith(strength(b, e, false) * block + ' damage'))
    }
  }
})
test('the end of a job says what everybody got, and it survives a save', () => {
  const { g, t } = on('tale-letters')
  const u = t.units[1], v = t.units[2]
  u.hp = 0
  v.hp = 2
  const before = g.roster.members.map((m) => m.xp)
  comeHome(g, 'tale-letters', true, { tactical: t })
  const r = g.tale!.report!
  assert.equal(r.kind, 'squad')
  for (const c of r.crew) assert.equal(g.roster.members[c.id].xp - before[c.id], c.gain)
  assert.deepEqual(r.crew.slice(0, 3).map((c) => [c.wound, c.out]), [[0, false], [2, true], [1, false]])
  const back = decodeCheckpoint(JSON.stringify({ version: 8, ...g }))
  assert.deepEqual(back?.tale!.report, JSON.parse(JSON.stringify(r)))
  const page = aboard(g, start(), tools)
  for (const words of [/Job done/, /Misses the next job/, /Moves one tile less/, /Not a mark/, /\+20 XP/]) assert.match(page, words)
  ;(r as { won: unknown }).won = 'yes'
  assert.equal(decodeCheckpoint(JSON.stringify({ version: 8, ...g })), undefined)
})
test('a rest cures anything', () => {
  const { g, t } = on('tale-letters')
  t.units[1].hp = 0
  comeHome(g, 'tale-letters', true, { tactical: t })
  const id = t.units[1].id
  assert.equal(g.roster.members[id].injury, 2)
  comeHome(g, 'tale-water', true, { battle: fight(g, 'tale-water') })
  assert.equal(g.roster.members[id].injury, 0)
})
test('the end of a ship fight says how the ship is', () => {
  const { g } = on('tale-hall'), b = fight(g, 'tale-water'), was = g.hull
  const won = duel(b, dice(5)) === 'won'
  comeHome(g, 'tale-water', won, { battle: b })
  const r = g.tale!.report!
  assert.deepEqual([r.ship!.from, r.ship!.to], [was, g.hull])
  assert.equal(r.foes.length, b.enemies.length)
  assert.doesNotMatch(aboard(g, start(), tools), /undefined|NaN/)
})
test('five upgrades: three with the rank, two with the years', () => {
  assert.deepEqual([[0, 0], [1, 30], [3, 140], [3, 200], [3, 260], [2, 999]].map(([r, xp]) => learnt(r, xp)), [0, 1, 3, 4, 5, 2])
  const { g } = on('tale-hall'), m = g.roster.members[0]
  Object.assign(m, { xp: 400, rank: 3, path: [] })
  const power = stats(g.roster, 0, false).power
  for (let i = 0; i < 6; i++) train(g, 0, i === 3 || i === 4 ? 1 : 0)
  assert.equal(m.path.length, 5)
  assert.deepEqual(m.path.slice(3), ['sharp', 'plate'])
  assert.ok(stats(g.roster, 0, false).power > power)
  assert.ok(decodeCheckpoint(JSON.stringify({ version: 8, ...g })))
  m.path.splice(3, 2, 'grit', 'headstart')
  const u = land(g, 'tale-letters').units[0]
  assert.ok(u.devoted && u.ap === 3)
})
test('an ordinary squad can finish every one of them', () => {
  for (const id of jobs) {
    let won = 0
    for (let s = 1; s < 5; s++) {
      const g = newTale(s, 'Captain')
      Object.assign(g.tale!, { mission: 7 })
      for (const m of g.roster.members) if (m.hired) Object.assign(m, { xp: 150, rank: 2 })
      won += Number(sortie(land(g, id), dice(s), 40, true) === 'won')
    }
    assert.ok(won > 0, id)
  }
})
