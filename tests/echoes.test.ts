import test from 'node:test'
import assert from 'node:assert/strict'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { comics } from '../src/missions.ts'
import { wordsOf } from '../src/pages.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { newTale, type Tale } from '../src/tale.ts'

function pages(id: string, t: Tale) {
  const { beats } = comics[id]
  return typeof beats === 'function' ? beats(t) : beats
}
const script = (id: string, t: Tale) => pages(id, t).flatMap(wordsOf).join(' ')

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
