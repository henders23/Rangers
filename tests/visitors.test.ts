import assert from 'node:assert/strict'
import test from 'node:test'
import { newTale } from '../src/tale.ts'
import { shipbook } from '../src/shipbook.ts'

function home() {
  const g = newTale(9, 'Captain'), t = g.tale!
  Object.assign(t, { step: 'home', box: 'sold', mission: 9 })
  return { g, t, w: t.watch! }
}
test('whatever turns up between missions uses the one screen, and says what each answer costs', () => {
  const { g, t, w } = home()
  w.pending = 4
  t.fuel = 2
  assert.match(shipbook(g, 'signal', String), /aboard one dilemma[\s\S]*data-act="answer:1" disabled[\s\S]*data-act="answer:0"/)
  t.fuel = 3
  t.at = 'marrow'
  assert.match(shipbook(g, 'signal', String), /−3 fuel[\s\S]*data-act="answer:1">Give them our fuel/)
  w.pending = -1
  w.hails = { forge: { how: 'safe', told: false } }
  assert.match(shipbook(g, 'letter', String), /<li>Full tank<\/li><li>Up to 60 hull mended<\/li>[\s\S]*data-act="letter">Let them get on with it</)
  w.hails = {}
  Object.assign(w, { clashes: 5, rival: [9, 0, 0, 0] })
  g.rival.met = 1
  g.credits = 50
  assert.match(shipbook(g, 'parley', String), /You’ve only got 50 CR[\s\S]*data-act="terms:pay" disabled[\s\S]*data-act="terms:chase"[\s\S]*data-act="sb:close"/)
})
