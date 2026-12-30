import { chapters } from '../src/missions.ts'
import { decks, land, newTale, signOn } from '../src/tale.ts'
import { deckPlan } from '../src/operations.ts'
import type { Mode } from '../src/watch.ts'
import { dice, sortie } from '../tests/coyotes.ts'

// How every squad fight goes for the test squad, played plainly and played well: wins, and how many go down a go.
//   node scripts/lineups.ts 40 Captain        all of them
//   node scripts/lineups.ts 40 Captain 0/4    a quarter of them, to run four at once
const runs = Number(process.argv[2] || 20), mode = (process.argv[3] || 'Captain') as Mode
const [part, of] = (process.argv[4] ?? '0/1').split('/').map(Number)
const crew = (m: number) => m > 8
  ? { xp: 240, rank: 3, owned: [0, 1], gear: 1, path: ['survivor', 'fortify', 'repair', 'grit'] }
  : { xp: 110, rank: 2, owned: [0, 1], gear: 1, path: ['survivor', 'fortify'] }
Object.keys(decks).forEach((id, n) => {
  if (n % of !== part) return
  const own = Object.entries(chapters).find(([, c]) => c && (c.first === id || c.second === id))
  // A side job is as hard as the story job nearest to it.
  const tier = deckPlan({ plan: decks[id] })!.tier ?? 1, m = own ? Number(own[0]) : Math.max(1, Math.min(12, Math.round(1 + tier * 2.6)))
  const counts = [0, 0, 0, 0]
  for (let s = 1; s <= runs; s++) for (const well of [0, 1]) {
    const g = newTale(s, mode)
    Object.assign(g.tale!, { mission: m, choice: 'stayed', truth: m > 3 ? 'truth' : '', ledger: m > 4 ? 'leaked' : '', pact: 'shared', wray: 'cleared', late: 'humans', pods: 'covered' })
    if (m > 1) g.level.armor = 1
    if (m > 3) for (const r of g.roster.members.filter((u) => u.hired)) Object.assign(r, crew(m))
    signOn(g)
    const t = land(g, id)
    counts[well * 2] += Number(sortie(t, dice(s), 40, !!well) === 'won')
    counts[well * 2 + 1] += t.units.filter((u) => !u.hostile && !u.hp).length
  }
  console.log([id.padEnd(16), m, ...counts.map((c, i) => (i % 2 ? (c / runs).toFixed(1) : Math.round((100 * c) / runs) + '%').padStart(5))].join(' '))
})
