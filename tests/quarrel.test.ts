import test from 'node:test'
import assert from 'node:assert/strict'
import { comeHome, decide, land, newTale, sail } from '../src/tale.ts'
import { outfit } from '../src/crossings.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { shipbook } from '../src/shipbook.ts'
import { deckNotice } from '../src/notices.ts'
import { afterwards, argument, epitaph, giveWord, heardOut, plea, reunion } from '../src/quarrel.ts'

const page = (g: ReturnType<typeof newTale>, screen: string) => shipbook(g, screen, (id) => id)
const reload = (g: ReturnType<typeof newTale>) => {
  const back = decodeCheckpoint(JSON.stringify(g))
  assert.ok(back, 'the save opens')
  return back
}
// Hask gets taken from the first deck. Teller has patched Hask up before.
function taken(bonds = ['0:1', '1:2']) {
  const g = newTale(9, 'Captain'), t = g.tale!
  t.step = 'breach'
  t.plan = 'plain'
  t.watch!.bonds = bonds
  const deck = land(g, 'tale-hull')
  deck.units.find((u) => u.id === 1)!.hp = 0
  comeHome(g, 'tale-hull', false, { tactical: deck })
  delete t.news
  assert.equal(t.watch!.prisoner, 1)
  return g
}
function winFirst(g: ReturnType<typeof newTale>) {
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  decide(g, 'sold')
  delete g.tale!.news
}

test('a friend argues for whoever was taken, and the Captain is never the friend', () => {
  const g = taken(), q = argument(g)!
  assert.deepEqual([q.who, q.gone], [2, 1])
  assert.match(page(g, 'quarrel'), /word:go[\s\S]*word:stay/)
  assert.match(page(g, 'captive'), /data-act="breakout"[\s\S]*data-act="ransom"[\s\S]*Teller wants a word/)
  assert.equal(argument(taken(['0:1'])), undefined)
  assert.equal(argument(taken([])), undefined)
})

test('an answer is given once, survives a reload and spends nothing', () => {
  let g = taken()
  g.tale!.watch!.promises = { '1:2': 'lift' }
  const before = [g.credits, g.tale!.fuel, g.hull]
  assert.equal(giveWord(g, 'maybe'), false)
  assert.ok(giveWord(g, 'stay'))
  assert.equal(giveWord(g, 'go'), false)
  g = reload(g)
  assert.equal(g.tale!.watch!.quarrels![0].word, 'stay')
  assert.deepEqual([g.credits, g.tale!.fuel, g.hull], before)
  assert.deepEqual(g.tale!.watch!.promises, { '1:2': 'lift' })
  assert.doesNotMatch(page(g, 'captive'), /wants a word/)
})

test('fetching them and sailing off are remembered differently, twice, and at the end', () => {
  const said: string[] = []
  for (const end of ['fetched', 'left'] as const) for (const word of ['go', 'stay'] as const) {
    let g = taken()
    giveWord(g, word)
    if (end === 'fetched') {
      g.credits = 500
      outfit(g, 'ransom', 0)
    }
    winFirst(g)
    if (end === 'left') {
      assert.equal(reunion(g), undefined, 'not while one of them’s in a cell')
      sail(g)
      g.tale!.step = 'home'
      g.tale!.choice = 'stayed'
    }
    g = reload(g)
    assert.equal(g.tale!.watch!.quarrels![0].end, end)
    assert.match(page(g, 'reunion'), /data-act="heard"/)
    const line = afterwards(reunion(g)!).join(' ')
    assert.ok(heardOut(g))
    assert.equal(heardOut(g), false)
    // Then once more, on a deck they're both on.
    g.roster.members[1].returns = g.roster.members[2].returns = 0
    const deck = land(g, 'tale-hull', [0, 1, 2, 3])
    deck.round = 2
    for (const u of deck.units) if (u.hostile) deck.field!.sight.delete(u.pos)
    const word2 = deckNotice(deck, 'tale-hull', new Set(['sighted', 'spin', 'wave', 'clear']), false)
    assert.deepEqual(word2?.slice(0, 2), ['reminder', 2])
    deck.detail!.quarrel!.told = 2
    comeHome(g, 'tale-hull', true, { tactical: deck })
    assert.equal(land(g, 'tale-hull', [0, 1, 2, 3]).detail!.quarrel, undefined)
    said.push(line, word2![2], epitaph(g, 1)!, epitaph(g, 2)!)
  }
  const every = (n: number) => new Set(said.filter((_, i) => i % 4 === n)).size
  assert.equal(every(0), 4, 'what was said and what was done both count')
  assert.deepEqual([every(1), every(2), every(3)], [2, 2, 2])
})

test('nobody absent, lost or unspoken-for turns up', () => {
  const g = taken()
  g.credits = 500
  outfit(g, 'ransom', 0)
  winFirst(g)
  assert.ok(reunion(g))
  g.tale!.lost = [2]
  assert.equal(reunion(g), undefined)
  assert.equal(epitaph(g, 1), undefined)
  g.tale!.lost = []
  // A deck without one of them says nothing.
  heardOut(g)
  assert.equal(land(g, 'tale-hull', [0, 1, 3]).detail!.quarrel, undefined)
})

test('the two can still be friends on a save from before any of this, and a broken one is refused', () => {
  const g = newTale(9, 'Captain')
  delete (g.tale!.watch as { quarrels?: unknown }).quarrels
  assert.equal(argument(reload(g)), undefined)
  g.tale!.watch!.quarrels = [{ who: 0, gone: 1, word: '', end: '', told: 0 }]
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
})

test('every member of the crew can argue for every other without a gap in the line', () => {
  for (let who = 1; who < 15; who++) for (let gone = 1; gone < 15; gone++) for (const word of ['', 'go', 'stay'] as const) for (const end of ['fetched', 'left', 'slipped'] as const) {
    const q = { who, gone, word, end, told: 0 }
    assert.doesNotMatch([...plea(q), ...afterwards(q)].join(' '), /[{}]|undefined/)
  }
})

test('quiet rescue never invents an argument with Brack', () => {
  const g = taken()
  g.credits = 500
  outfit(g, 'ransom', 0)
  winFirst(g)
  const q = reunion(g)!
  assert.equal(q.word, '')
  assert.match(afterwards(q).join(' '), /before I got to say it/)
  assert.doesNotMatch(epitaph(g, 1)!, /argument/)
  assert.match(epitaph(g, 2)!, /speech/)
})
