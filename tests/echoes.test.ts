import test from 'node:test'
import assert from 'node:assert/strict'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { comics } from '../src/missions.ts'
import { wordsOf } from '../src/pages.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { raiderHail } from '../src/standing.ts'
import { newTale, type Tale } from '../src/tale.ts'
import { carryOn, slip } from '../src/voyage.ts'

function pages(id: string, t: Tale) {
  const { beats } = comics[id]
  return typeof beats === 'function' ? beats(t) : beats
}
const script = (id: string, t: Tale) => pages(id, t).flatMap(wordsOf).join(' ')

test('Halfway and Castigon recognise real rescues, including on older saves', () => {
  const t = newTale().tale!
  t.expired = ['tale-ash']
  t.choice = 'left'
  assert.doesNotMatch(script('halfway', t), /Coyotes/)
  assert.doesNotMatch(script('ringcity', t), /berth one/)
  t.choice = 'stayed'
  assert.match(script('halfway', t), /nine from Redline/)
  t.done.push('tale-bread')
  assert.match(script('ringcity', t), /bread boats/)
})

test('a toll waiver needs two groups, costs nothing and cannot be spent twice', () => {
  const g = newTale(), t = g.tale!
  t.step = 'home'
  t.mission = 6
  t.choice = 'stayed'
  t.done.push('tale-call')
  assert.equal(raiderHail(t), undefined)
  t.mission = 7
  assert.equal(slip(g, 'pass'), false)
  t.trip = ['reach', 'ring']
  t.done = []
  assert.equal(slip(g, 'pass'), false)
  t.done.push('tale-call')
  const ui = () => aboard(g, start(), { art: id => id, btn: action => action })
  assert.match(ui(), /t-meet:pass/)
  assert.match(ui(), /Post Nineteen/)
  const resources = () => [g.credits, g.hull, t.fuel]
  const before = resources()
  assert.ok(slip(g, 'pass'))
  assert.deepEqual(resources(), before)
  assert.equal(slip(g, 'pass'), false)
  assert.match(ui(), /t-meet:pay/)
  assert.equal(carryOn(g)?.from, 0.5)
  assert.equal(t.at, 'ring')
  assert.deepEqual(resources(), before)
})

test('the Post Forty recording anticipates the signature and the private message', () => {
  const t = newTale().tale!
  const tape = script('forty', t)
  assert.ok(tape.indexOf('Six on Tuesday') >= 0 && tape.indexOf('Six on Tuesday') < tape.indexOf('Eleven years earlier'))
  assert.doesNotMatch(tape, /Vance|Elsie/)
  assert.match(script('signed', t), /Vance, commanding/)
  assert.match(script('quiet', t), /Elsie/)
})

test('Hask answers for Palisade on either personal path or without a side job', () => {
  const t = newTale().tale!
  t.heard = ['crew.tale-vow.0']
  assert.match(script('warhall', t), /on the record/)
  t.heard = ['crew.tale-vow.1']
  assert.match(script('warhall', t), /speak first/)
  for (const [i, expected] of [/writing down/, /daughter’s name/, /fired on families/].entries()) {
    t.heard = i === 2 ? [] : ['crew.tale-vow.' + i, 'crew.tale-vow.read']
    const lines = script('warhall', t)
    assert.match(lines, expected)
    assert.match(lines, /hearing/)
    assert.ok(lines.indexOf('hearing') < lines.indexOf('blood-drum'))
  }
})

test('the new timed sequences have descriptions and short lines', () => {
  const t = newTale().tale!
  for (const id of ['forty', 'halfway', 'signed', 'convoy', 'warhall', 'quiet']) {
    const shots = pages(id, t).filter(b => 'caption' in b && b.timing)
    assert.ok(shots.length, id)
    for (const b of shots) if ('caption' in b) {
      assert.ok(b.picture && sceneAlt(b.picture), b.picture)
      assert.ok(b.timing!.seconds >= (b.caption.length - 1) * 1.6 + 2, b.picture)
      assert.ok(b.caption.length <= 4 && b.caption.every(s => s.length <= 80))
    }
  }
})
