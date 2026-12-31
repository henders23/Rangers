import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { decodeCheckpoint } from '../src/save.ts'
import { chats } from '../src/home.ts'
import { gunOrder, step, type Battle } from '../src/battle.ts'
import { launch, partWay } from '../src/founding.ts'
import { shipNotice } from '../src/notices.ts'
import { clears, jammed, look, mendDue, mendShip, rusty } from '../src/rust.ts'
import { fight, newTale, signOn } from '../src/tale.ts'
import { shipbook } from '../src/shipbook.ts'
import { view } from './look.ts'

function home(mission: number) {
  const g = newTale(3, 'Captain')
  signOn(g)
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', at: 'marrow', choice: 'stayed', ...(mission > 3 && { truth: 'truth', ledger: 'leaked' }) })
  return g
}
// Until the feed sticks, or it's clear it isn't going to.
function wait(b: Battle, seconds = 40) {
  Object.assign(b, { deployed: true, deploying: false, paused: false })
  for (let t = 0; t < seconds && !jammed(b) && b.hp > 0; t += 0.1) {
    b.hp = b.full
    step(b, 0.1, () => 0.5)
    b.paused = false
  }
  return jammed(b)
}

test('she’s a wreck until Munoz finds the knocking, or until Mission 4 if you never go and listen', () => {
  const pictures = (mission: number, fixed = false) => {
    const g = home(mission)
    if (fixed) assert.ok(mendShip(g))
    return [view(g, { tab: 'ship', part: 'hull' }), view(g, { tab: 'ship', part: 'decks' }), view(g)]
  }
  for (const mission of [1, 2, 3]) for (const page of pictures(mission)) assert.match(page, /class="(o-ship|r-room)[^"]* rusty"/)
  for (const pages of [pictures(4), pictures(9), pictures(3, true)]) for (const page of pages) assert.doesNotMatch(page, /rusty"|-rust"/)
  // `lit` hides things on this drawing until they're picked, so the engines can't use it.
  assert.match(pictures(4)[0], /class="engines burning"/)
  assert.ok(rusty(partWay(2).tale!))
  for (const name of ['hull', 'cutaway']) assert.ok(existsSync(`public/comic/kestrel-${name}-rust.webp`))
})

test('Munoz has something to show you after Mission 3, once, and it’s kept', () => {
  for (const mission of [1, 2, 4]) assert.ok(!mendDue(home(mission)) && !mendShip(home(mission)))
  const g = home(3)
  assert.ok(chats(g).some((c) => c.act === 'sb:mend'))
  assert.match(view(g), /Munoz wants you/)
  assert.match(shipbook(g, 'mend', String), /data-act="mend"/)
  assert.ok(mendShip(g))
  assert.ok(!mendShip(g) && !chats(g).some((c) => c.act === 'sb:mend'))
  const saved = decodeCheckpoint(JSON.stringify(g))!
  assert.ok(!rusty(saved.tale!))
  // The rust's still there to come off while you watch, that once.
  assert.match(view(g, { tab: 'ship', part: 'hull', mended: true }), /class="cover before" src="kestrel-hull-rust"/)
})

test('the railgun jams once a fight, clears itself, and clears faster with a boot', () => {
  const start = () => { const b = fight(home(2), 'tale-field'); assert.ok(wait(b)); return b }
  const b = start(), d = b.battery!.d
  assert.match(shipNotice(b, 'tale-field', new Set(['heavy']))![2], /jammed/)
  d.charges[0] = 1
  d.locks[0] = 'Weapons'
  const fired = d.fired
  step(b, 0.5, () => 0.5)
  assert.equal(d.fired, fired, 'a jammed gun can’t fire, locked or not')
  for (let t = 0; t < clears; t += 0.1) { b.hp = b.full; b.paused = false; step(b, 0.1, () => 0.5) }
  assert.ok(!jammed(b) && d.fired > fired)
  assert.ok(!wait(b, 60), 'only once')
  const c = start()
  gunOrder(c, 0, false)
  c.paused = false
  for (let t = 0; t < 1; t += 0.1) step(c, 0.1, () => 0.5)
  assert.ok(!jammed(c))
})

test('it never jams in the first lesson, in front of the pulsar, or once she’s mended', () => {
  const pulsar = fight(home(3), 'tale-chase'), g = home(3)
  assert.ok(pulsar.rust && !wait(pulsar))
  mendShip(g)
  assert.equal(fight(g, 'tale-water').rust, undefined)
  assert.equal(fight(home(5), 'tale-grid').rust, undefined)
  const first = launch(partWay(1), 1)!.battle!
  assert.ok(first.rust && !wait(first))
})

test('after Mission 6 she’s wearing Krell plate, whether you went to see it or not', () => {
  assert.deepEqual([3, 4, 5, 6, 7, 12].map((m) => look(home(m).tale!)), ['-rust', '', '', '', '-krell', '-krell'])
  const g = home(6)
  assert.ok(chats(g).some((c) => c.act === 'sb:mend'))
  assert.match(shipbook(g, 'mend', String), /krell-plates[\s\S]*forty ships[\s\S]*data-act="mend"/)
  g.tale!.lost.push(14)
  assert.match(shipbook(g, 'mend', String), /There were forty Krell ships/)
  g.tale!.lost.pop()
  assert.ok(mendShip(g) && !mendShip(g))
  const page = view(g, { tab: 'ship', part: 'hull', mended: true })
  assert.match(page, /src="kestrel-hull-krell"[\s\S]*class="cover before" src="kestrel-hull"/)
  assert.match(page, /Krell plate stops a heavy salvo/)
  assert.equal(look(decodeCheckpoint(JSON.stringify(g))!.tale!), '-krell')
  for (const name of ['kestrel-hull-krell', 'kestrel-cutaway-krell', 'krell-plates']) assert.ok(existsSync(`public/comic/${name}.webp`))
})

test('the plate stops one heavy salvo a fight, and the Krell guns answer it', () => {
  assert.equal(fight(home(5), 'tale-grid').plate, undefined)
  const b = fight(home(7), 'tale-siege')
  assert.equal(b.hull, 'kestrel-hull-krell')
  Object.assign(b, { deployed: true, deploying: false, paused: false })
  const e = b.enemies[0], big = () => {
    Object.assign(b, { shield: 0, hp: b.full, dodging: false, paused: false })
    Object.assign(e, { hp: e.max, big: true, to: 'p', timer: 0.01, shield: 0 })
    step(b, 0.05, () => 0.99)
    return b.full - b.hp
  }
  assert.equal(big(), 0)
  assert.match(b.event, /plate held/)
  assert.ok(shipNotice(b, 'tale-siege', new Set(['heavy']))![0] === 'plate')
  const before = e.hp
  for (const x of b.enemies) x.timer = 99
  b.paused = false
  step(b, 3, () => 0.99)
  assert.ok(e.hp < before, 'they answered')
  assert.ok(big() > 0, 'only once')
})
