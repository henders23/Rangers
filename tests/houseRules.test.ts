import test from 'node:test'
import assert from 'node:assert/strict'
import { newTale } from '../src/tale.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { draughts, messArt, playDraughts } from '../src/houseRules.ts'
import { keepsake, word } from '../src/below.ts'
import { view } from './look.ts'

function home() {
  const g = newTale()
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  return g
}

for (const rule of ['tea', 'touch']) test('house rules persist · ' + rule, () => {
  let g = home()
  assert.equal(messArt(g), 'mess')
  assert.match(view(g, { open: 'chat' }), /sb:draughts/)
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

test('damage changes the mess and repaired plates stay on record under Hull', () => {
  const g = home(), t = g.tale!
  t.mission = 5
  t.watch!.patches = [{ mission: 1, hull: 51, job: 'tale-field' }]
  g.hull = 49
  const mess = { tab: 'ship', part: 'decks', fold: 'look', sub: 'room-4' } as const
  assert.match(view(g, mess), /src="mess-hit"/)
  g.hull = 100
  assert.match(view(g, mess), /src="mess-home"/)
  assert.match(view(g, { tab: 'ship', part: 'hull', fold: 'hits' }), /Lost 51 hull/)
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
  const g = home(), t = g.tale!, look = () => view(g, { tab: 'ship', part: 'decks', fold: 'look', sub: 'room-4' })
  assert.match(look(), /uniforms/)
  playDraughts(g, 'tea')
  t.watch!.prisoner = 1
  const before = JSON.stringify(g)
  assert.match(look(), /Hask[\s\S]*long lead/)
  assert.equal(JSON.stringify(g), before)
  g.hull = 20
  assert.match(look(), /Both compartments/)
})
