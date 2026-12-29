import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { newTale } from '../src/tale.ts'
import { ending, voices } from '../src/act4.ts'
import { callers, inTheWalls, mug, roll, type CallerId } from '../src/callers.ts'
import { answer, arrive, transmission } from '../src/crossings.ts'
import { letter, readLetter } from '../src/distress.ts'
import { codas } from '../src/finale.ts'
import { wordsOf, type Beat } from '../src/pages.ts'
import { shipbook } from '../src/shipbook.ts'
import { validManifest } from '../src/watch.ts'

const ids = Object.keys(callers) as CallerId[]
const ship = (seed = 5) => {
  const g = newTale(seed, 'Captain')
  Object.assign(g.tale!, { mission: 2, step: 'home', at: 'halfway', box: 'sold', choice: 'stayed', fuel: 10 })
  g.hull = 90
  return g
}
const words = (beats: Beat[]) => beats.flatMap(wordsOf).join(' / ')
// Flies about until both of them have rung and been heard from.
function both(ferry: boolean, marker: boolean) {
  const g = ship(), m = g.tale!.watch!
  for (const help of [ferry, marker]) {
    arrive(g)
    if (m.pending < 0) arrive(g)
    assert.equal(transmission(g).who, help === ferry && !m.callers ? 'ferry' : 'marker')
    assert.ok(answer(g, help)!.length)
    // Nothing until you've been somewhere else.
    assert.equal(letter(g), undefined)
    arrive(g)
    assert.ok(letter(g))
    assert.ok(readLetter(g))
    assert.equal(letter(g), undefined)
  }
  assert.ok(validManifest(m))
  return g
}

test('the two people with names ring first, whatever the seed, and only when you could go', () => {
  for (let seed = 1; seed < 40; seed++) {
    const g = ship(seed)
    arrive(g)
    assert.equal(transmission(g).who, 'ferry')
  }
  const g = ship()
  g.tale!.fuel = 1
  g.hull = 30
  arrive(g)
  assert.ok(g.tale!.watch!.pending >= 0)
  assert.equal(transmission(g).who, undefined)
})

test('the page says what it costs and never what you would get', () => {
  const g = ship()
  for (const id of ids) {
    g.tale!.watch!.pending = callers[id].signal
    const page = shipbook(g, 'signal', (x) => x).replace(/alt="[^"]*"/g, '')
    assert.match(page, /Turn the radio off/)
    assert.ok(page.includes(callers[id].costs))
    assert.doesNotMatch(page, /\d CR<\/li>|tug|mug/i)
    for (const p of [callers[id].picture, callers[id].dark, ...Object.values(callers[id].letters).map((l) => l.picture), ...Object.values(callers[id].coda).map((c) => c.picture)]) assert.ok(existsSync('public/comic/' + p + '.webp'), p)
  }
})

test('going costs something, and what comes of it turns up later', () => {
  const g = both(true, true)
  assert.deepEqual([g.tale!.fuel, g.hull, g.credits, g.tale!.watch!.favour], [8, 70, 460, true])
  assert.match(mug(g)!.line, /visits/)
  const off = both(false, false)
  assert.deepEqual([off.tale!.fuel, off.hull, off.credits, off.tale!.watch!.favour], [10, 90, 200, false])
  assert.match(mug(off)!.line, /Nobody drinks/)
})

test('the ones you turned off say it again in the walls, and the ones you went for answer at the end', () => {
  const end = (g: ReturnType<typeof ship>) => words(ending({ ...g.tale!, heart: 'ship', lost: [], pods: 'covered' }))
  const good = both(true, true), bad = both(false, false), one = both(true, false)
  assert.match(words(voices(good.tale!)), /can’t hear the ferry or Marker Six/)
  assert.doesNotMatch(words(voices(good.tale!)), /did it again/)
  for (const id of ids) {
    assert.ok(words(voices(bad.tale!)).includes(callers[id].last))
    assert.ok(end(good).includes(callers[id].answers[1]))
    assert.ok(!end(bad).includes(callers[id].answers[1]))
  }
  assert.match(words(voices(bad.tale!)), /did it again/)
  assert.match(end(bad), /Nothing from the ferry\. Nothing from Marker Six\./)
  assert.match(words(inTheWalls(one.tale!)), /Good night.*can’t hear the ferry\./)
  assert.match(words(roll(one.tale!)), /All nineteen.*Nothing from Marker Six/)
  assert.equal(codas(one).filter((f) => ['Edie', 'Marker Six'].includes(f.title)).length, 2)
})

test('a flight that never heard from them ends as it always did', () => {
  assert.deepEqual([inTheWalls({}), roll({})], [[], []])
  const g = ship()
  assert.ok(validManifest(g.tale!.watch!))
  assert.ok(!validManifest({ ...g.tale!.watch!, callers: { ferry: { how: 'maybe', at: 1, told: false } } } as never))
})
