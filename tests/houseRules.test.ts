import test from 'node:test'
import assert from 'node:assert/strict'
import { newTale } from '../src/tale.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { draughts, messArt, playDraughts } from '../src/houseRules.ts'
import { keepsake, word } from '../src/below.ts'
import { shipbook } from '../src/shipbook.ts'

function home() {
  const g = newTale()
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  return g
}

for (const rule of ['tea', 'touch']) test('house rules persist · ' + rule, () => {
  let g = home()
  assert.equal(messArt(g), 'mess')
  assert.match(shipbook(g, 'quarters', String), /sb:draughts/)
  assert.equal(playDraughts(g, 'done'), false)
  assert.ok(playDraughts(g, rule))
  assert.equal(playDraughts(g, rule), false)
  g = decodeCheckpoint(JSON.stringify(g))!
  assert.equal(messArt(g), 'mess-home')
  assert.equal(draughts(g), undefined)
  assert.match(keepsake(g, 2).text, rule === 'tea' ? /fuse/ : /tracing/)
  const t = g.tale!, m = t.watch!
  t.mission = 2
  m.prisoner = 1
  assert.equal(draughts(g), undefined)
  m.prisoner = -1
  g.roster.members[2].returns = g.day + 1
  assert.equal(draughts(g), undefined)
  g.day++
  assert.match(draughts(g)!.text, rule === 'tea' ? /apron/ : /hand/)
  assert.ok(playDraughts(g, 'rematch'))
  t.mission = 3
  m.bonds.push('1:2')
  assert.match(draughts(g)!.text, /backs/)
  m.rescuer = { from: 2, to: 1 }
  assert.match(draughts(g)!.text, /hit/)
  assert.ok(playDraughts(g, 'done'))
  assert.match(keepsake(g, 1).text, /spare peg/)
  assert.match(word(g, 2)[0][1], /pocket/)
  t.mission++
  assert.equal(draughts(g), undefined)
  assert.equal(m.pages.length, 3)
})

test('damage changes the mess and repaired plates remain accessible from engineering', () => {
  const g = home(), t = g.tale!
  t.mission = 5
  t.watch!.patches = [{ mission: 1, hull: 51, job: 'tale-field' }]
  g.hull = 49
  for (const page of ['quarters', 'plan', '4']) assert.match(shipbook(g, page, String), /mess-hit/)
  g.hull = 100
  assert.match(shipbook(g, 'quarters', String), /mess-home/)
  assert.match(shipbook(g, '1', String), /sb:plate-1/)
  assert.match(shipbook(g, 'plate-1', String), /plate-weld/)
  t.heard.push('dock.private', 'dock.reply')
  assert.match(keepsake(g, 9).text, /kitchen door/)
})

test('a late arrival can finish in one sitting, without duplicate choices', () => {
  const g = home()
  g.tale!.mission = 11
  for (const act of ['tea', 'rematch', 'done']) {
    assert.ok(playDraughts(g, act))
    assert.equal(playDraughts(g, act), false)
  }
})

test('looking round respects the repair state, house rules and the empty place', () => {
  const g = home(), t = g.tale!
  assert.match(shipbook(g, 'quiet-0', String), /uniforms/)
  playDraughts(g, 'tea')
  t.watch!.prisoner = 1
  const before = JSON.stringify(g)
  assert.match(shipbook(g, 'quiet-1', String), /Hask/)
  assert.match(shipbook(g, 'quiet-2', String), /long lead/)
  assert.equal(JSON.stringify(g), before)
  g.hull = 20
  assert.match(shipbook(g, 'quiet-2', String), /Both compartments/)
})
