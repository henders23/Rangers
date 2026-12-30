import test from 'node:test'
import assert from 'node:assert/strict'
import { comeHome, land, newTale, sail } from '../src/tale.ts'
import { act, approach, canAid, canOpen, distance, doorClosed, moves, endTurn, helper, living, result, updateSight, type Tactical } from '../src/tactics.ts'
import { calling, canRefuse, hailTip, letter, readLetter } from '../src/distress.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldOrders, shipbook } from '../src/shipbook.ts'
import { heightAt, installField } from '../src/battlefield.ts'
import { walk } from './coyotes.ts'

const id = 'tale-forge'
function drum(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = newTale(5, mode)
  Object.assign(g.tale!, { mission: 9, step: 'breach', at: 'drift', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared' })
  return g
}
const hall = 'tale-hall'
function forge(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = newTale(5, mode)
  Object.assign(g.tale!, { mission: 7, step: 'breach', at: 'forge', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked' })
  return g
}
const quietly = (t: Tactical) => endTurn(t, () => 0.9999)
// Nobody on the other side, but somebody still to come so the deck isn't finished.
function clear(t: Tactical) {
  for (const u of t.units) if (u.hostile && !u.inbound) Object.assign(u, { hp: 0, gone: true })
  t.wave = 99
  t.detail!.heatUntil = 0
  updateSight(t)
}
function open(t: Tactical) {
  t.units[t.selected].pos = t.side!.pos - 1
  updateSight(t)
  assert.ok(canAid(t))
  act(t, 'aid')
}

test('the call is on the page before, on the deck, and only on that deck', () => {
  const g = forge()
  assert.match(hailTip(g, id)!, /coolant room/)
  assert.equal(hailTip(g, 'tale-city'), undefined)
  assert.equal(land(g, 'tale-docks').side, undefined)
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const t = land(forge(mode), id), s = calling(t)!
    assert.equal(s.by, mode === 'Story' ? 5 : 4)
    assert.ok(!t.cover.includes(s.pos) && s.pos !== t.objective && s.pos !== t.recorder && s.pos !== t.exit)
    // There's a tile on the level next to it as well.
    assert.equal(heightAt(t.field, s.pos), heightAt(t.field, s.pos - 1))
    assert.ok(helper(t)!.round < s.by, 'there’s a round to spare')
    assert.match(fieldOrders(t), new RegExp('Air until the end of round ' + s.by))
    assert.match(fieldOrders(t), /data-act="refuse"/)
  }
})

test('the round it promises is the round they get there', () => {
  const t = land(forge(), id)
  clear(t)
  const { u, round } = helper(t)!, mine = t.units.indexOf(u)
  for (let guard = 0; guard < 20 && calling(t); guard++) {
    t.selected = mine
    if (canAid(t)) {
      act(t, 'aid')
      break
    }
    const now = helper(t)!
    assert.equal(now.round, round)
    // Walk it one action at a time.
    const before = u.pos
    const next = nearer(t, mine)
    if (next) act(t, next.door ? 'open' : 'move', next.p, () => 0)
    if (u.pos === before && !next?.door) u.ap = 0
    if (!u.ap) quietly(t)
  }
  assert.equal(t.side!.state, 'good')
  assert.equal(t.round, round)
})
function nearer(t: Tactical, who: number) {
  const u = t.units[who], far = approach(t, t.side!.pos, true), here = far.get(u.pos)!
  if (here <= 1) return
  const p = moves(t, u).filter((q) => far.has(q) && far.get(q)! < here).sort((a, b) => far.get(a)! - far.get(b)!)[0]
  const door = t.field!.doors.find((q) => doorClosed(t, q) && canOpen(t, q) && far.get(q)! < here)
  return p !== undefined ? { p, door: false } : door !== undefined ? { p: door, door: true } : undefined
}

test('opening the door takes a whole turn and gets them out', () => {
  const t = land(forge(), id), u = t.units[t.selected]
  u.pos = t.side!.pos - 1
  u.ap = 1
  assert.ok(!canAid(t))
  u.ap = 2
  // The other button belongs to the older jobs.
  act(t, 'exploit')
  assert.ok(calling(t))
  open(t)
  assert.equal(u.ap, 0)
  assert.equal(t.side!.state, 'good')
  assert.doesNotMatch(fieldOrders(t), /coolant/)
})

test('telling them no is free, and has to be said early', () => {
  const t = land(forge(), id), u = t.units[t.selected]
  act(t, 'refuse')
  assert.deepEqual([t.side!.state, u.ap], ['bad', 2])
  act(t, 'refuse')
  assert.equal(u.ap, 2)
  assert.ok(!canAid(t))
  const late = land(forge(), id)
  late.round = 3
  assert.ok(!canRefuse(late) && !/data-act="refuse"/.test(fieldOrders(late)))
  act(late, 'refuse')
  assert.ok(calling(late))
})

test('the air runs out when it says, and not before', () => {
  const t = land(forge(), id)
  clear(t)
  for (let r = 1; r < 4; r++) {
    quietly(t)
    assert.ok(calling(t), 'round ' + r)
  }
  quietly(t)
  assert.equal(t.side!.state, 'lost')
  assert.match(t.log, /stopped answering/)
  assert.equal(result(t), '')
})

test('winning in time lets them out, and winning as the air goes doesn’t', () => {
  for (const [round, how] of [[3, 'safe'], [4, 'lost']] as const) {
    const g = forge(), t = land(g, id)
    clear(t)
    // Somebody's still up, round the far side, so it's the clock that ends it.
    const foe = t.units.find((u) => u.hostile && !u.inbound)!
    Object.assign(foe, { hp: 9, gone: false, alert: false, suppressed: true })
    updateSight(t)
    Object.assign(t, { round, objective: -1, recorder: -1, fuse: round + 1 })
    for (const u of t.units) if (!u.hostile) u.ap = 0
    quietly(t)
    assert.equal(result(t), 'won')
    comeHome(g, id, true, { tactical: t })
    assert.deepEqual(g.tale!.watch!.hails!.forge.how, how)
    assert.equal(g.tale!.step, 'offer', 'the story goes on either way')
  }
})

test('pulling out leaves the call open, and an answer stands whatever happens next', () => {
  const g = forge(), t = land(g, id)
  comeHome(g, id, false, { tactical: t })
  assert.deepEqual(g.tale!.watch!.hails, {})
  const again = land(decodeCheckpoint(JSON.stringify(g))!, id)
  assert.ok(calling(again))
  open(again)
  comeHome(g, id, false, { tactical: again })
  assert.deepEqual(g.tale!.watch!.hails!.forge.how, 'safe')
  const back = decodeCheckpoint(JSON.stringify(g))!, pages = back.tale!.watch!.pages.length
  const third = land(back, id)
  assert.equal(third.side, undefined)
  assert.equal(hailTip(back, id), undefined)
  comeHome(back, id, true, { tactical: third })
  assert.equal(back.tale!.watch!.hails!.forge.how, 'safe')
  assert.equal(back.tale!.watch!.pages.slice(pages).filter((p) => /coolant/i.test(p.title)).length, 0)
})

test('it comes back once, at a port, and only the ones you got out can pay', () => {
  for (const [state, how] of [['good', 'safe'], ['bad', 'warned'], ['lost', 'lost']] as const) {
    const g = forge(), t = land(g, id), tale = g.tale!
    t.side!.state = state
    comeHome(g, id, true, { tactical: t })
    assert.equal(letter(g), undefined, 'not until you’re home')
    delete tale.news
    Object.assign(tale, { step: 'home', pact: 'shared' })
    assert.equal(letter(g), undefined, 'the forge isn’t a port')
    tale.at = 'marrow'
    Object.assign(tale, { fuel: 3 })
    g.hull = 30
    const saved = decodeCheckpoint(JSON.stringify(g))!
    assert.ok(letter(saved))
    assert.match(shipbook(saved, 'letter', (x) => x), /data-act="letter"/)
    assert.ok(readLetter(saved))
    assert.deepEqual([saved.tale!.fuel, saved.hull], how === 'safe' ? [12, 90] : [3, 30])
    assert.ok(!letter(saved) && !readLetter(saved))
    assert.equal(decodeCheckpoint(JSON.stringify(saved))!.tale!.watch!.hails!.forge.told, true)
    // Sailing on without it doesn't hurt anything either.
    sail(g)
    assert.equal(tale.mission, 8)
  }
})

test('old saves load, bad ones don’t, and none of it needs a living helper', () => {
  const g = forge()
  delete (g.tale!.watch as { hails?: unknown }).hails
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  assert.ok(calling(land(g, id)))
  Object.assign(g.tale!.watch!, { hails: { forge: { how: 'fine', told: false } } })
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
  const t = land(forge(), id)
  for (const u of living(t, false)) u.hp = 0
  assert.equal(helper(t), undefined)
  assert.match(fieldOrders(t), /Nobody can get there in time/)
  })

test('on Coyote the coolant room door is wired, and it says so first', () => {
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const t = land(forge(mode), id), before = t.units.length, wiredUp = mode === 'Coyote'
    assert.equal(/Sets off an alarm/.test(fieldOrders(t)), wiredUp)
    t.round = 2
    open(t)
    assert.equal(t.units.length, before + Number(wiredUp))
    if (!wiredUp) continue
    const late = t.units.at(-1)!
    assert.ok(late.inbound && !late.hp && late.hostile)
    assert.match(late.name, /on call/)
    assert.ok(late.max < t.units.find((u) => u.role === 'Titan')!.max)
    for (const u of t.units) if (u.hostile && u !== late) Object.assign(u, { inbound: false, hp: 0, gone: true })
    t.detail!.heatUntil = 0
    quietly(t)
    assert.ok(!late.inbound && late.hp > 0, 'next round, like it said')
  }
  // Telling them no doesn't touch the door, and nor does the armoury.
  const no = land(forge('Coyote'), id), n = no.units.length
  act(no, 'refuse')
  assert.equal(no.units.length, n)
  assert.doesNotMatch(fieldOrders(land(drum('Coyote'), hall)), /alarm/)
})

test('the armoury can be reached in time, and it’s not on the way', () => {
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const t = land(drum(mode), hall), s = calling(t)!
    assert.equal(s.by, mode === 'Story' ? 10 : 9)
    assert.ok(!t.cover.includes(s.pos) && !t.units.some((u) => u.hp && u.pos === s.pos))
    assert.ok(helper(t)!.round < s.by)
    assert.match(fieldOrders(t), /Door holds until the end of round/)
    const drummer = t.units.find((u) => u.leader)!, far = approach(t, drummer.pos, true)
    const from = approach(t, s.pos, true), us = living(t, false)
    assert.ok(us.every((u) => from.get(u.pos)! + far.get(s.pos)! >= far.get(u.pos)! + 2), 'it’s out of everybody’s way')
  }
})

test('getting the recruits out or telling them to run pins the two guards nearest them', () => {
  for (const how of ['aid', 'refuse'] as const) {
    const t = land(drum(), hall), s = t.side!
    const near = living(t, true).filter((u) => !u.leader).sort((a, b) => distance(a.pos, s.pos, t.field) - distance(b.pos, s.pos, t.field)).slice(0, 2)
    if (how === 'aid') open(t)
    else act(t, 'refuse')
    assert.deepEqual(t.units.filter((u) => u.suppressed), t.units.filter((u) => near.includes(u)))
    assert.ok(!t.units.find((u) => u.leader)!.suppressed, 'the drummer keeps drumming')
    assert.equal(t.units.filter((u) => !u.hostile && !u.ap).length, how === 'aid' ? 1 : 0)
  }
})

test('stopping the drum before the door goes saves them, and it never holds up the story', () => {
  for (const [round, how] of [[9, 'safe'], [10, 'lost']] as const) {
    const g = drum(), t = land(g, hall)
    clear(t)
    // Nobody else is coming, either.
    for (const u of t.units) if (u.inbound) Object.assign(u, { inbound: false, hp: 0, gone: true })
    const drummer = t.units.find((u) => u.leader)!
    Object.assign(drummer, { hp: 9, gone: false, alert: false })
    while (t.round < round) quietly(t)
    drummer.yielded = drummer.bound = true
    assert.equal(result(t), 'won')
    comeHome(g, hall, true, { tactical: t })
    assert.equal(g.tale!.watch!.hails!.hall.how, how)
    assert.equal(g.tale!.step, 'offer')
  }
})

test('two of them wait their turn, and the recruits bring plate', () => {
  for (const [armor, level, credits] of [[1, 2, 0], [3, 3, 400]]) {
    const g = drum(), t = g.tale!
    t.step = 'home'
    t.at = 'marrow'
    t.late = 'humans'
    g.level.armor = armor
    g.credits = 0
    t.watch!.hails = { forge: { how: 'lost', told: false }, hall: { how: 'safe', told: false } }
    assert.match(letter(g)!.title, /tape/)
    readLetter(g)
    assert.equal(g.level.armor, armor)
    assert.match(letter(g)!.title, /recruits/)
    readLetter(g)
    assert.deepEqual([g.level.armor, g.credits], [level, credits])
    assert.equal(letter(g), undefined)
  }
})

test('a save from when there was only one call keeps its answer', () => {
  const g = forge(), m = g.tale!.watch! as { hail?: unknown; hails?: unknown }
  delete m.hails
  m.hail = { how: 'warned', told: true }
  const back = decodeCheckpoint(JSON.stringify(g))!
  assert.deepEqual(back.tale!.watch!.hails, { forge: { how: 'warned', told: true } })
  assert.ok(!('hail' in back.tale!.watch!))
  assert.equal(land(back, id).side, undefined)
  m.hail = null
  assert.ok(calling(land(decodeCheckpoint(JSON.stringify(g))!, id)))
  Object.assign(m, { hails: { toString: { how: 'safe', told: true } } })
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
})
test('whoever’s calling is somewhere you can get to, whichever way up the deck is', () => {
  for (const [g, job] of [[forge(), id], [drum(), hall]] as const) for (const flip of [0, 1]) {
    const t = land(g, job), pos = t.side!.pos
    t.field = undefined
    t.landSeed = flip
    installField(t, 'station')
    assert.ok(!t.cover.includes(pos), job)
    assert.ok(![t.objective, t.recorder, t.exit].includes(pos), job)
    assert.ok(walk(t, t.exit).has(pos), job)
  }
})
