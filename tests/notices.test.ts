import test from 'node:test'
import assert from 'node:assert/strict'
import { reactions, recap, deckNotice, shipNotice } from '../src/notices.ts'
import { drawnFace, view } from '../src/pages.ts'
import { doing, talkers } from '../src/mess.ts'
import { boarders, fight, land, newTale } from '../src/tale.ts'
import { beats } from '../src/radio.ts'

// As much as anybody reads in the middle of a fight.
const wordLimit = 9
const words = (line: string) => line.split(' ').length
test('the first ship fight is taught by the Captain, in the order you need it', () => {
  const g = newTale()
  g.tale!.plan = 'plain'
  const b = fight(g, 'tale-ambush'), said = new Set<string>()
  const say = () => {
    const n = shipNotice(b, 'tale-ambush', said)
    if (n) said.add(n[0])
    return n?.[2]
  }
  assert.match(say()!, /Flak first/)
  assert.equal(say(), undefined, 'said twice')
  b.elapsed = 5
  b.enemies[0].shield = 0
  assert.match(say()!, /railgun/)
  Object.assign(b.enemies[0], { big: true, to: 'p' })
  assert.match(say()!, /Dodge/)
  b.dodging = true
  b.enemies[0].big = false
  b.event = 'Heavy salvo went wide. Good flying.'
  assert.match(say()!, /welcome/)
  b.event = 'Gleaner’s guns are working again.'
  assert.match(say()!, /Break it again/)
})
test('Munoz says which system to click when the guns are burning and nobody’s on it', () => {
  const g = newTale()
  g.tale!.plan = 'plain'
  const b = fight(g, 'tale-ambush')
  b.elapsed = 5
  Object.assign(b.deck.damage[0], { kind: 'Fire', remaining: 8 })
  assert.doesNotMatch(shipNotice(b, 'tale-ambush', new Set())?.[2] ?? '', /on fire/)
  b.deck.teams = [1, 2]
  const line = shipNotice(b, 'tale-ambush', new Set())![2]
  assert.match(line, /Click Weapons/)
  assert.ok(words(line) <= wordLimit)
})
test('on the deck the crew say what the panels used to, and only if they’re standing', () => {
  const g = newTale()
  g.tale!.step = 'breach'
  const t = land(g, 'tale-hull'), said = new Set<string>()
  const say = (sighted = false) => {
    const n = deckNotice(t, 'tale-hull', said, sighted)
    if (n) {
      said.add(n[0])
      assert.ok(words(n[2]) <= wordLimit, n[2])
    }
    return n
  }
  assert.match(say()![2], /Gravity goes next/)
  assert.deepEqual(say(true)!.slice(0, 2), ['sighted', 0])
  assert.equal(say(true), undefined)
  const hask = t.units.find((u) => u.id === 1)!, teller = t.units.find((u) => u.id === 2)!
  hask.hp = 0
  assert.equal(say()![1], 2)
  teller.hp = 0
  const witness = say()![1]
  assert.ok(t.units.some((u) => u.id === witness && u.hp > 0), 'spoke from the floor')
  t.log = 'Brack shocked −3'
  assert.equal(say()![1], 0)
  for (const u of t.units) if (u.hostile) Object.assign(u, { hp: 0, inbound: false })
  t.round = 4
  assert.match(say()![2], /all of them/)
})
test('the squad react to a bad hit, a big kill and each other going down, once each', () => {
  const g = newTale()
  g.tale!.step = 'breach'
  const t = land(g, 'tale-hull'), said = new Set(['spin', 'sighted'])
  const say = () => {
    const n = deckNotice(t, 'tale-hull', said, false)
    if (n) said.add(n[0])
    return n && [n[1], n[2]]
  }
  const [brack, hask] = t.units
  assert.equal(say(), undefined)
  // Coming in hurt is no news. Being shot is.
  hask.hp = 1
  assert.equal(say(), undefined)
  hask.wounds = 1
  assert.deepEqual(say(), [1, reactions[1].hurt])
  brack.trophy = true
  assert.deepEqual(say(), [0, reactions[0].proud])
  assert.equal(say(), undefined)
  hask.hp = 0
  assert.equal(say()![0], 2)
  t.units.find((u) => u.id === 2)!.hp = 0
  assert.notEqual(say(), undefined, 'nobody noticed the second one')
  assert.equal(say(), undefined)
})
test('everybody who can go on a job has something short to say on it', () => {
  const g = newTale(9)
  for (const id of boarders(g.tale!)) assert.ok(reactions[id], 'nothing for ' + id)
  for (const r of Object.values(reactions)) for (const line of Object.values(r)) assert.ok(words(line) <= wordLimit, line)
})
test('a story line on the deck always has somebody there to say it', () => {
  for (const id of ['tale-hull', 'tale-scrap']) {
    const told = beats[id]
    for (const when of new Set(told.map((b) => b[0]))) {
      const who = told.filter((b) => b[0] === when).map((b) => b[1])
      if (['r2', 'got'].includes(when)) assert.ok(who.includes(0) || who.some((w) => typeof w === 'string'), id + ' ' + when)
    }
  }
})
test('the line under a deck fight only says what somebody lost', () => {
  assert.equal(recap('Brack → Sentinel −3 · Momentum +1 AP'), 'Brack → Sentinel −3')
  assert.equal(recap('Reinforcement · Sentinel · Reinforcement · Hunter · Riveter missed  ·  The spin’s back. Everybody lands on something.'), 'Riveter missed')
  assert.equal(recap('Hunter missed · Marksman → Moth −2 · Sentinel missed · Riveter → Dutch −1'), 'Marksman → Moth −2 · Riveter → Dutch −1')
  assert.equal(recap('High ground grants +12 aim. Use the cyan stairs to reach the upper deck.'), '')
})
test('a caller you’ve met has a face, and a voice through a door doesn’t', () => {
  assert.equal(drawnFace('Dovi, Free Delivery'), 'face-dovi')
  assert.equal(drawnFace('Major Pell'), 'face-pell')
  assert.equal(drawnFace('A small voice, upstairs'), undefined)
})
test('nobody has the same picture twice on one page', () => {
  const line = 'How many eggs?', first = view(4, line)!
  assert.notEqual(view(4, line, [first]), first)
  assert.equal(view(5, line, [view(5, line)!]), view(5, line), 'with only one picture, it’s that one')
})
test('everybody you can sit with is up to something', () => {
  for (const id of talkers) if (id) assert.ok(doing[id], 'nothing for ' + id)
})
