import test from 'node:test'
import assert from 'node:assert/strict'
import { newTale, fight } from '../src/tale.ts'
import { begin } from '../src/wing.ts'
import { captain, readyOrder, rigs } from '../src/watch.ts'
import { forecast, step, gunOrder, railSeconds, railPower, installBattery } from '../src/battle.ts'
import { strike } from '../src/engineering.ts'
import { shipNotice } from '../src/notices.ts'
import { extraOrders } from '../src/fieldOrders.ts'
import { siege, breaker, hardware } from '../src/refit.ts'
import { decodeCheckpoint } from '../src/save.ts'

function battle() {
  const g = newTale(32, 'Captain')
  g.credits = 900
  const b = fight(g, 'tale-ambush')
  begin(b)
  return b
}

test('crew reports prioritise hull failure, name each damaged station and confirm repairs', () => {
  const b = battle(), said = new Set<string>()
  b.elapsed = 5
  b.hp = 1
  strike(b.deck, 2, true)
  strike(b.deck, 3, true)
  const read = () => {
    const line = shipNotice(b, 'tale-convoy', said)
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
