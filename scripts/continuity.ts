import { chapters } from '../src/missions.ts'
import { newTale, nextFight, land, fight, comeHome, sail, decks, decide } from '../src/tale.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fitPart, mend, partReady } from '../src/voyage.ts'
import { dice, duel, sortie } from '../tests/coyotes.ts'
import assert from 'node:assert/strict'
// Plays all twelve missions with bots, carrying the real results of every fight. It skips the map.
const options = ['', '', 'stayed', '', '', '', '', 'shared', '', '', '', 'covered', 'line']
for (let seed = 1; seed <= Number(process.argv[2] || 4); seed++) {
  const g = newTale(seed, 'Captain'), t = g.tale!, random = dice(seed)
  const retries: string[] = []
  for (let n = 0; n < 105; n++) {
    assert.ok(decodeCheckpoint(JSON.stringify(g)), 'save at ' + seed + ' / ' + t.mission + ' / ' + t.step)
    delete t.news
    if (t.step === 'home') {
      if (t.mission === 12) break
      mend(g)
      for (const part of ['shield', 'guns', 'armor'] as const) if (g.credits > 650 && partReady(g, part)) fitPart(g, part)
      sail(g)
    }
    if (t.step === 'offer') {
      decide(g, options[t.mission])
      continue
    }
    t.plan = chapters[t.mission].plans[0]
    const id = nextFight(t)
    mend(g)
    if (id in decks) {
      const tactical = land(g, id)
      const won = sortie(tactical, random, 40, true, seed % 3 === 0) === 'won'
      if (!won) retries.push(id)
      comeHome(g, id, won, { tactical })
    } else {
      const b = fight(g, id), won = duel(b, random) === 'won'
      if (!won) retries.push(id)
      comeHome(g, id, won, { battle: b })
    }
  }
  assert.ok(t.mission === 12 && t.step === 'home', 'Stalled on seed ' + seed + ' at mission ' + t.mission + ' ' + t.step)
  console.log('seed', seed, 'lost', retries.join(' ') || 'none', 'hull', g.hull, 'credits', g.credits, 'level', g.level.armor, g.level.guns, g.level.shield, 'died', t.lost.join(' ') || 'nobody')
}
