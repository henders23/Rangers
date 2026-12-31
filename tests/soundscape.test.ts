import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { alone, beds, comicBed, deckBed, scoring, shipDanger, squadDanger, type Bed } from '../src/soundscape.ts'
import { isFoley, makes, room, samples, type Foley } from '../src/foley.ts'
import { decks, fight, land, newTale, signOn } from '../src/tale.ts'
import { yardIntro } from '../src/yardIntro.ts'
import { defaults, parseOptions } from '../src/preferences.ts'

const game = () => {
  const g = newTale(3, 'Captain')
  Object.assign(g.tale!, { mission: 8, step: 'work', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared' })
  signOn(g)
  return g
}

test('everywhere you can fight sounds like somewhere', () => {
  const heard = new Set<string>()
  for (const id of Object.keys(decks)) {
    const name = deckBed(land(game(), id))
    assert.ok(beds[name], id)
    heard.add(name)
  }
  assert.ok(heard.size >= 7, [...heard].join())
  for (const b of Object.values(beds) as Bed[]) {
    assert.ok(b.gap[0] > 0 && b.gap[1] > b.gap[0] && b.tail > 0)
    for (const one of b.incidents) assert.ok(isFoley(one.name) || statSync(new URL('../public/audio/' + one.name + '.mp3', import.meta.url)).size)
  }
})

test('the first Coyotes’ comic moves between places', () => {
  assert.ok(new Set(yardIntro.map((b) => comicBed('caption' in b ? b.picture : 'panels' in b ? b.panels[0].art : ''))).size >= 3)
})

test('the worse it gets the more the music knows about it', () => {
  const t = land(game(), 'tale-docks'), ours = t.units.filter((u) => !u.hostile)
  const calm = squadDanger({ ...t, units: ours } as typeof t)
  assert.ok(calm < 0.2)
  ours[0].hp = 1
  const hurt = squadDanger(t)
  assert.ok(hurt > calm)
  for (const u of ours.slice(1)) u.hp = 0
  assert.ok(squadDanger(t) > hurt && alone(t))
  const b = fight(game(), 'tale-escort'), fresh = shipDanger(b)
  b.hp = 2
  assert.ok(shipDanger(b) > fresh + 0.4)
  assert.ok(scoring(0.1).open < scoring(0.35).open && scoring(0.1).pulse === 0 && scoring(1).pulse > 0.5)
  // The last one standing gets their own heartbeat and not much else.
  assert.ok(scoring(1, true).level < scoring(0.1).level && scoring(1, true).pulse === 1)
})

test('the made up sounds are safe to play', () => {
  for (const name of Object.keys(makes) as Foley[]) {
    const s = samples(name, 22050)
    assert.ok(isFoley(name) && s.every((x) => Number.isFinite(x) && Math.abs(x) <= 1), name)
    assert.ok(Math.abs(s.at(-1)!) < 0.02, name + ' stops without a click')
    assert.deepEqual(s, samples(name, 22050))
  }
  assert.ok(room(22050, 1).every(Number.isFinite))
})

test('background has its own volume, and old settings still load', () => {
  assert.equal(parseOptions(JSON.stringify({ ...defaults(), ambience: 0 })).ambience, 0)
  const { ambience: _, ...old } = defaults()
  assert.equal(parseOptions(JSON.stringify(old)).ambience, defaults().ambience)
  assert.equal(parseOptions(JSON.stringify({ ...defaults(), ambience: 400 })).ambience, defaults().ambience)
})
