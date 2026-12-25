import { secondWatch } from '../src/secondWatch.ts'
import { commitPromise, offWatch } from '../src/offwatch.ts'
import { chapters } from '../src/missions.ts'
import { newTale, nextFight, land, fight, comeHome, sail, decks, decide, fitShip } from '../src/tale.ts'
import { captain, armoured, parts } from '../src/watch.ts'
import { answerCrane, courier, parley } from '../src/crane.ts'
import { letter, readLetter, canRefuse } from '../src/distress.ts'
import { rescue, escort } from '../src/crossings.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { mend } from '../src/voyage.ts'
import { act } from '../src/tactics.ts'
import { dice, sortie } from '../tests/coyotes.ts'
import { begin } from '../src/wing.ts'
import { aim, canDodge, evade, locking, outcome, step } from '../src/battle.ts'
import assert from 'node:assert/strict'
// Campaign continuity stress test. Bypass travel, carry real fight outcomes and roster across all acts.
const options = ['', 'sold', 'stayed', '', 'truth', 'leaked', '', 'shared', 'cleared', 'humans', '', 'covered', 'line']
for (let seed = 1; seed <= Number(process.argv[2] || 4); seed++) {
  const original = newTale(seed, 'Captain')
  const plus = process.argv.includes('--second')
  if (plus) {
    Object.assign(original.tale!, { mission: 12, step: 'home', heart: seed % 2 ? 'line' : 'ship' })
    options[12] = seed % 2 ? 'ship' : 'line'
  }
  const g = plus ? secondWatch(original)! : original,
    t = g.tale!,
    random = dice(seed)
  let retries = 0
  for (let n = 0; n < 105; n++) {
    assert.ok(decodeCheckpoint(JSON.stringify(g)), 'save at ' + seed + ' / ' + t.mission + ' / ' + t.step)
    delete t.news
    if (t.step === 'home') {
      if (t.mission === 12) break
      for (let scene = offWatch(g); scene; scene = offWatch(g)) {
        assert.ok(commitPromise(g, t.watch!.bonds.indexOf(scene.key), seed % 2 ? 'lift' : 'pass'))
      }
      // Any port will do, and there's always one on the way.
      const at = t.at
      t.at = 'marrow'
      while (letter(g)) assert.ok(readLetter(g))
      t.at = at
      if (t.mission === 6) {
        escort(g, 1)
        escort(g, 2)
      }
      // Half of them pay her if they can. The rest go after her.
      if (parley(g) && !(seed % 2 && answerCrane(g, 'pay'))) {
        answerCrane(g, 'chase')
        mend(g)
        const tactical = land(g, courier)
        comeHome(g, courier, sortie(tactical, random, 40, true) === 'won', { tactical })
        delete t.news
        assert.ok(decodeCheckpoint(JSON.stringify(g)), 'save after the chase at ' + seed)
      }
      mend(g)
      for (const key of ['shield', 'guns', 'armor', 'guns'] as const) if (g.credits > 650) fitShip(g, key)
      sail(g)
    }
    if (t.step === 'offer') {
      if (t.mission === 2) {
        for (const i of [2, 1, 0, 3]) rescue(g, i)
      } else decide(g, options[t.mission])
      continue
    }
    t.plan = chapters[t.mission].plans[0]
    const id = nextFight(t)
    mend(g)
    if (id in decks) {
      const tactical = land(g, id)
      if (seed % 3 === 1) canRefuse(tactical) && act(tactical, 'refuse')
      const won = sortie(tactical, random, 40, true, seed % 3 === 0) === 'won'
      if (!won) retries++
      comeHome(g, id, won, { tactical })
    } else {
      const b = fight(g, id),
        w = b.watchPlan!
      begin(b)
      captain(b, 'switch')
      for (let j = 0; j < 1200 && !outcome(b); j++) {
        const i = parts.indexOf(b.battery!.d.target)
        if (w.target >= 0 && !w.blocked) captain(b, 'switch')
        else if (armoured(w, i)) {
          aim(b, i === 0 ? 2 : 0)
          captain(b, 'switch')
        }
        if (canDodge(b) && b.enemies[locking(b)].timer < 3) evade(b)
        if (b.hp < 8 && !w.silent) captain(b, 'patch')
        b.paused = false
        step(b, 0.25, random)
      }
      if (outcome(b) !== 'won') retries++
      comeHome(g, id, outcome(b) === 'won', { battle: b })
    }
  }
  assert.ok(t.mission === 12 && t.step === 'home', 'Stalled on seed ' + seed + ' at mission ' + t.mission + ' ' + t.step)
  console.log(
    seed,
    t.mission,
    t.step,
    'retries',
    retries,
    'hull',
    g.hull,
    'credits',
    g.credits,
    'captured',
    t.watch!.prisoner,
    'lost',
    t.lost,
    'crane',
    g.rival.fate || (t.watch!.truce ? 'paid' : t.watch!.parley || 'at large'),
    'call',
    ...['forge', 'hall'].map((id) => t.watch!.hails?.[id]?.how),
    Object.values(t.watch!.hails!).every((h) => h.told),
    'out',
    t.watch!.finale?.out.length ?? 0,
    'moonlet',
    t.watch!.moonlet?.how,
    'berth',
    t.watch!.berth?.out,
    'kept',
    !!t.watch!.finale?.kept,
  )
}
