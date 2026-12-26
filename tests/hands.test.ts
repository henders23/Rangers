import test from 'node:test'
import assert from 'node:assert/strict'
import { canDodge, chargeRate, dodge, evade, find, mendRate, refill, shieldRate, step, type Battle } from '../src/battle.ts'
import { hands, handsOf, known, marks, offered, teach, unteach, validHands, waiting } from '../src/hands.ts'
import { reportPage } from '../src/report.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { finished, secondWatch } from '../src/secondWatch.ts'
import { shipbook } from '../src/shipbook.ts'
import { comeHome, fight, newTale } from '../src/tale.ts'
import { begin } from '../src/wing.ts'

const up = (...knacks: string[]) => {
  const g = newTale(3, 'Story'), b = fight(g, 'tale-ambush')
  begin(b)
  b.knacks = knacks
  b.paused = false
  return b
}
// A shot from her that's just about to arrive.
function shot(b: Battle, big: boolean, room = 0) {
  const e = b.enemies[b.index]
  Object.assign(e, { big, to: 'p', room, timer: 0.01, incoming: true, volleys: 0, next: 9 })
  b.shield = 0
  const before = b.hp
  step(b, 0.05, () => 0.999)
  return before - b.hp
}
const ion = (b: Battle, at = 1) => {
  b.battery!.d.shots.push({ contact: b.index, enemy: false, slot: 3, target: (['Weapons', 'Shields', 'Reactor', 'Bridge'] as const)[at], left: 0.01, miss: false })
  step(b, 0.05, () => 0.999)
}

test('everybody learns three things, one of two each time, and can start again', () => {
  const g = newTale(1, 'Captain')
  assert.equal(new Set(hands.flatMap((p) => p.knacks.flat().map(([key]) => key))).size, 18)
  for (const [i, h] of handsOf(g).entries()) {
    assert.ok(!waiting(h) && !teach(g, i, 0))
    h.xp = marks[2]
    assert.equal(known(h), 3)
    for (let n = 0; n < 3; n++) {
      assert.equal(offered(i, h), hands[i].knacks[n])
      assert.ok(!teach(g, i, 2) && teach(g, i, n % 2))
    }
    assert.ok(!waiting(h) && !teach(g, i, 0))
  }
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  assert.deepEqual(fight(g, 'tale-ambush').knacks, hands.flatMap((p) => p.knacks.map((two, n) => two[n % 2][0])))
  unteach(g, 1)
  assert.ok(waiting(handsOf(g)[1]) && handsOf(g)[1].xp === marks[2])
  assert.ok(!validHands([{ xp: 5, picks: [0] }, { xp: 0, picks: [] }, { xp: 0, picks: [] }]), 'nothing you haven’t earned')
  assert.ok(!validHands([{ xp: 5, picks: [] }]))
})

test('a ship fight teaches them, win or lose, and the first one’s enough to learn something', () => {
  for (const won of [true, false]) {
    const g = newTale(2, 'Captain'), b = fight(g, 'tale-ambush')
    b.deeds = [1, 40, 2]
    comeHome(g, 'tale-ambush', won, { battle: b })
    const { bridge } = g.tale!.report!
    assert.deepEqual(bridge!.map((h) => h.gain), won ? [22, 28, 24] : [14, 20, 16])
    assert.deepEqual(handsOf(g).map((h) => h.xp), bridge!.map((h) => h.gain))
    assert.ok(decodeCheckpoint(JSON.stringify(g))!.tale!.report!.bridge)
    const page = reportPage(g, g.tale!.report!, { btn: (id, text) => `<button data-act="${id}">${text}</button>`, face: String })
    assert.equal((page.match(/data-act="t-hand:/g) ?? []).length, won ? 6 : 2)
    assert.match(page, /waiting on the ship plan/)
    const panel = shipbook(g, 'hands', (name) => { assert.ok(name, 'everybody has a face'); return name })
    assert.deepEqual(panel.match(/class="mug" src="[^"]+/g)!.map((x) => x.split('"').at(-1)), ['who4', 'who9', 'face-munoz'])
    assert.match(shipbook(g, 'plan', String), /something to learn/)
  }
})

test('old flights get credit for the fights they’ve had, and old reports still open', () => {
  const g = newTale(1, 'Captain')
  comeHome(g, 'tale-ambush', true, { battle: fight(g, 'tale-ambush') })
  delete g.tale!.watch!.hands
  delete g.tale!.report!.bridge
  g.tale!.watch!.clashes = 4
  const old = decodeCheckpoint(JSON.stringify(g))!
  assert.ok(old)
  assert.ok(handsOf(old).every((h) => h.xp === 96 && waiting(h)))
  assert.equal(old.tale!.watch!.hands, undefined, 'looking doesn’t write anything')
  assert.ok(teach(old, 2, 1) && handsOf(old)[2].picks[0] === 1)
  assert.doesNotMatch(reportPage(old, old.tale!.report!, { btn: String, face: String }), /hands bridge/)
})

test('on the second watch they start with one thing to choose', () => {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { mission: 12, step: 'home', heart: 'ship' })
  assert.ok(finished(g))
  assert.ok(handsOf(secondWatch(g)!).every((h) => h.xp === marks[0] && !h.picks.length && waiting(h)))
})

test('what Sira learns', () => {
  assert.equal(refill(up('burn')), 1.5 * refill(up()))
  const heavy = (b: Battle) => Object.assign(b.enemies[b.index], { big: true, to: 'p', timer: 2 })
  for (const key of ['', 'broken']) {
    const b = up(key)
    heavy(b)
    b.deck.damage[2] = { kind: 'Fire', remaining: 8 }
    assert.equal(canDodge(b), !!key)
    assert.equal(refill(b) > 0, !!key)
  }
  assert.ok(Math.abs(dodge(up('jink')) - dodge(up()) - 0.1) < 1e-9)
  const b = up('pocket', 'nose')
  heavy(b)
  evade(b)
  assert.equal(b.thrust, 0, 'the first is free')
  assert.equal(shot(b, true), 0)
  assert.ok(b.nose && b.deeds[0] === 1)
  heavy(b)
  evade(b)
  assert.ok(b.thrust > 0, 'the second isn’t')
  // Lined up: the railgun takes twice as much off her, once.
  const rail = () => {
    const e = b.enemies[b.index], before = e.hp = e.max = 200
    e.shield = 0
    b.battery!.d.shots.push({ contact: b.index, enemy: false, slot: 0, target: 'Reactor', left: 0.01, miss: false })
    step(b, 0.05, () => 0.999)
    return before - e.hp
  }
  const twice = rail()
  assert.equal(twice, 2 * rail())
  const plain = up(), side = up('graze'), full = shot(plain, true)
  assert.equal(shot(side, true), Math.floor(full / 2))
  assert.equal(side.deck.damage[0].kind, '')
  assert.equal(shot(side, true), full, 'only once')
})

test('what Juno learns', () => {
  const jam = (key: string) => { const b = up(key); ion(b); return b.enemies[b.index].rooms[1].jam }
  assert.ok(Math.abs(jam('static') - jam('') - 2) < 1e-9)
  const wait = (key: string) => { const b = up(key), e = b.enemies[b.index]; Object.assign(e, { timer: 3, load: 6 }); ion(b); return e.timer }
  assert.ok(Math.abs(wait('echo') - wait('') - 1.5) < 1e-9)
  // The shot after the next one is her heavy.
  const heavy = (key: string) => { const b = up(key), e = b.enemies[b.index]; shot(b, false); Object.assign(e, { timer: 0.01, volleys: 5, next: 2, to: 'p' }); step(b, 0.05, () => 0.999); return [b, e] as const }
  const [, a] = heavy(''), [, c] = heavy('slow'), [quiet, d] = heavy('false')
  assert.ok(a.big && c.big && c.load > a.load)
  assert.ok(!d.big && /hold fire/.test(quiet.event) && quiet.spent.includes('false'))
  const mend = (key: string) => { const b = up(key), r = find(b.enemies[b.index], 'Engines')!; Object.assign(r, { hp: 1, mend: 0 }); step(b, 1, () => 0.999); return r.mend }
  assert.ok(mend('mole') < mend('') && mendRate(up().enemies[0]) > 0)
  const g = newTale(1, 'Captain'), before = fight(g, 'tale-ambush').watchPlan!.charges
  handsOf(g)[1] = { xp: 200, picks: [0, 0, 0] }
  assert.equal(fight(g, 'tale-ambush').watchPlan!.charges, before + 1)
})

test('what Munoz learns', () => {
  const fix = (key: string) => {
    const b = up(key)
    b.deck.damage[0] = { kind: 'Fire', remaining: 8 }
    b.deck.teams = [0, 1]
    const hull = b.hp
    Object.assign(b.enemies[b.index], { timer: 99 })
    step(b, 6.2, () => 0.999)
    return { left: b.deck.damage[0].remaining, lost: hull - b.hp, deeds: b.deeds[2] }
  }
  assert.ok(fix('quick').left < fix('').left && fix('quick').deeds === 1)
  assert.ok(fix('').lost > 0 && fix('doors').lost === 0)
  for (const [i, rate] of [[0, (b: Battle) => chargeRate(b, b.weapons[0])], [1, shieldRate], [2, refill]] as const) {
    const half = (key: string) => { const b = up(key), was = rate(b); b.deck.damage[i] = { kind: 'Breach', remaining: 6 }; return rate(b) / was }
    assert.ok(Math.abs(half('') - 0.5) < 1e-9 && Math.abs(half('limp') - 0.75) < 1e-9)
  }
  const spare = up('spare')
  shot(spare, true)
  assert.equal(spare.deck.damage[0].kind, 'Breach')
  shot(spare, true, 1)
  assert.equal(spare.deck.damage[1].kind, 'Fire')
  const low = up('mattress')
  low.hp = Math.floor(low.full / 3) - 1
  const had = low.hp
  step(low, 0.05, () => 0.999)
  assert.equal(low.hp, had + 4)
  low.hp = had
  step(low, 0.05, () => 0.999)
  assert.equal(low.hp, had, 'only one mattress')
  assert.ok(Math.abs(shieldRate(up('wires')) / shieldRate(up()) - 4 / 3) < 1e-9)
})
