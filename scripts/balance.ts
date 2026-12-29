import { chapters } from '../src/missions.ts'
import { decks, newTale, signOn, fight, land } from '../src/tale.ts'
import { maxHull } from '../src/campaign.ts'
import { dice, sortie } from '../tests/coyotes.ts'
import { begin } from '../src/wing.ts'
import { aim, outcome, step, evade, canDodge, locking } from '../src/battle.ts'
import { captain, armoured, type Mode } from '../src/watch.ts'
const runs = Number(process.argv[2] || 20)
const mode = (process.argv[3] || 'Captain') as Mode
// What a crew who've only done the story jobs have by then. By the end they've been trained, and it's no
// good judging the last fights without it.
const crew = (m: number) => m > 8
  ? { xp: 240, rank: 3, owned: [0, 1], gear: 1, path: ['survivor', 'fortify', 'repair', 'grit'] }
  : { xp: 110, rank: 2, owned: [0, 1], gear: 1, path: ['survivor', 'fortify'] }
for (let m = 1; m <= 12; m++)
  for (const id of [chapters[m].first, chapters[m].second]) {
    const counts = [0, 0, 0, 0]
    for (let s = 1; s <= runs; s++) {
      const g = newTale(s, mode)
      Object.assign(g.tale!, {
        mission: m,
        choice: 'stayed',
        truth: m > 3 ? 'truth' : '',
        ledger: m > 4 ? 'leaked' : '',
        pact: 'shared',
        wray: 'cleared',
        late: 'humans',
        pods: 'covered',
      })
      if (m > 1) g.level.armor = 1
      if (m > 3) {
        Object.assign(g.level, { armor: 2, guns: m > 4 ? 2 : 1, shield: 1 })
        for (const r of g.roster.members.filter((u) => u.hired)) Object.assign(r, crew(m))
      }
      g.hull = maxHull(g)
      signOn(g)
      if (id in decks) {
        const t = land(g, id)
        counts[0] += +(sortie(t, dice(s)) === 'won')
        counts[1] += t.units.filter((u) => !u.hostile && !u.hp).length
        const better = land(g, id)
        counts[2] += +(sortie(better, dice(s), 40, true) === 'won')
        counts[3] += better.units.filter((u) => !u.hostile && !u.hp).length
        continue
      }
      for (const j of [0, 1, 2]) {
        if (m >= 3 && process.argv.includes('--rival')) Object.assign(g.tale!.watch!, { clashes: m - 1, rival: [10, 2, 1, 3] })
        const b = fight(g, id),
          rng = dice(s),
          w = b.watchPlan!
        begin(b)
        aim(b, j === 1 ? 2 : 0)
        captain(b, 'switch')
        for (let n = 0; n < 1200 && !outcome(b); n++) {
          if (j === 2) {
            const at = ['Weapons', 'Shields', 'Reactor', 'Bridge'].indexOf(b.battery!.d.target)
            if (w.target >= 0 && !w.blocked) captain(b, 'switch')
            else if (armoured(w, at)) {
              aim(b, at === 0 ? 2 : 0)
              captain(b, 'switch')
            }
            if (canDodge(b) && b.enemies[locking(b)].timer < 3) evade(b)
            if (b.hp < 8 && !w.silent) captain(b, 'patch')
          }
          b.paused = false
          step(b, 0.25, rng)
        }
        counts[j] += +(outcome(b) === 'won')
      }
    }
    console.log(
      id,
      id in decks ? 'wins/down/teamWins/teamDown' : 'weapons/reactor/adaptive',
      ...counts.slice(0, id in decks ? 4 : 3),
    )
  }
