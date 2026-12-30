import test from 'node:test'
import assert from 'node:assert/strict'
import { newTale, fight } from '../src/tale.ts'
import { begin } from '../src/wing.ts'
import { captain, readyOrder, rigs } from '../src/watch.ts'
import { outfit } from '../src/crossings.ts'
import { forecast, step, gunOrder, railSeconds, railPower, installBattery } from '../src/battle.ts'
import { strike } from '../src/engineering.ts'
import { shipNotice } from '../src/notices.ts'
import { damageReport, extraOrders } from '../src/shipbook.ts'
import { siege, breaker, hardware } from '../src/refit.ts'
import { decodeCheckpoint } from '../src/save.ts'

function battle(rig = 0) {
  const g = newTale(32, 'Captain')
  g.credits = 900
  outfit(g, 'rig', rig)
  const b = fight(g, 'tale-ambush')
  begin(b)
  return b
}

test('each gun has its own mount, survives saves and swaps for free', () => {
  const g = newTale(32, 'Captain')
  g.credits = 900
  for (const id of [siege, breaker, siege]) outfit(g, 'rig', id)
  assert.equal(g.credits, 200)
  const saved = decodeCheckpoint(JSON.stringify(g))!
  assert.deepEqual(hardware(saved).mounts, [siege, 0, breaker, 0])
  assert.ok(saved.tale!.watch!.goods.includes(breaker))
  saved.tale!.watch!.goods.push(rigs.length)
  assert.equal(decodeCheckpoint(JSON.stringify(saved)), undefined)
})
test('siege cannon trades charge speed for double hull damage', () => {
  const b = battle(siege), stock = battle(), e = b.enemies[0]
  assert.equal(railSeconds(b), railSeconds(stock) * 1.8)
  assert.equal(railPower(b), railPower(stock) * 2)
  e.shield = e.cap = 0
  b.battery!.d.charges[0] = 1
  const hp = e.hp
  gunOrder(b, 0, false)
  assert.ok(b.battery!.d.shots[0].heavy)
  step(b, 0.8, () => 0.8)
  assert.equal(hp - e.hp, railPower(b))
})
test('breaker spends one round of capacity and punches through shields', () => {
  const b = battle(breaker), stock = battle(), e = b.enemies[0]
  installBattery(b)
  assert.equal(b.ammo, stock.ammo - 1)
  const hp = e.hp, shields = e.shield
  assert.ok(shields > 0)
  b.cooldown = 0
  gunOrder(b, 2, false)
  assert.ok(b.battery!.d.shots[0].heavy)
  step(b, 1.5, () => 0.8)
  assert.equal(hp - e.hp, stock.kit.torpedo * 2)
  assert.equal(e.shield, shields)
})
test('brace halves gunfire, pauses charging and respects pause', () => {
  const b = battle(), w = b.watchPlan!, e = b.enemies[0]
  const force = forecast(b, e).force, charge = b.battery!.d.charges[0]
  captain(b, 'brace')
  captain(b, 'brace')
  assert.equal(w.charges, 1)
  assert.equal(forecast(b, e).force, Math.floor(force / 2))
  b.paused = true
  step(b, 10)
  assert.equal(b.doors, 6)
  b.paused = false
  step(b, 1)
  assert.equal(b.battery!.d.charges[0], charge)
  assert.ok(b.doors < 6)
})
test('vent clears multiple fires and leaves repairs and a readable report', () => {
  const b = battle()
  captain(b, 'vent')
  for (const i of [1, 2]) strike(b.deck, i, true)
  b.deck.burn = 1
  assert.match(damageReport(b), /Reactor · Fire \(unattended\)/)
  captain(b, 'vent')
  assert.equal(b.deck.burn, 0)
  assert.equal(b.watchPlan!.charges, 1)
  assert.equal(shipNotice(b, 'tale-water', new Set())?.[0], 'vent-ack')
  for (const i of [1, 2]) {
    assert.equal(b.deck.damage[i].kind, 'Breach')
    assert.ok(b.deck.teams.includes(i))
  }
  captain(b, 'brace')
  assert.match(extraOrders(b, true), /Reactor · Breach \(repairing\)/)
  assert.equal(readyOrder(b, 'divert'), false)
})
test('divert checks power, avoids double spending and uses available voices', () => {
  const b = battle()
  b.shield = 1
  assert.equal(readyOrder(b, 'divert'), false)
  b.shield = 2
  strike(b.deck, 2, true)
  assert.equal(readyOrder(b, 'divert'), false)
  b.deck.damage[2].kind = ''
  captain(b, 'divert')
  captain(b, 'divert')
  assert.equal(b.shield, 0)
  assert.equal(b.battery!.d.charges[0], 1)
  assert.equal(b.watchPlan!.charges, 1)
  const notice = () => shipNotice(b, 'tale-water', new Set(), who => who !== 3)
  assert.deepEqual(notice()?.slice(0, 2), ['divert-ack', 0])
  Object.assign(b.enemies[0], { big: true, to: 'p' })
  assert.equal(notice()?.[0], 'heavy')
})
test('crew reports prioritise hull failure, name each damaged station and confirm repairs', () => {
  const b = battle(), said = new Set<string>()
  b.elapsed = 5
  b.hp = 1
  strike(b.deck, 2, true)
  strike(b.deck, 3, true)
  const read = () => {
    const line = shipNotice(b, 'tale-water', said)
    if (line) said.add(line[0])
    return line?.[2]
  }
  assert.match(read()!, /Hull at/)
  assert.match(read()!, /Reactor/)
  assert.match(read()!, /Bridge/)
  assert.equal(read(), undefined)
  b.deck.damage.forEach(d => d.kind = '')
  b.deeds[2] = 2
  assert.match(read()!, /back online/)
})
