// Deterministic comparison of basic tactics. Only the refit case has upgrades. No repairs or captured escorts.
import { missions, newGame } from '../src/campaign.ts'
import { engage, step, fire, outcome, turnShip, power } from '../src/battle.ts'
const cases = []
for (const mission of missions.filter((m) => ['echo', 'line', 'gate'].includes(m.id))) {
  for (const tactic of [
    'Auto only',
    'Torpedoes',
    'Broadside',
    'Power + torpedoes',
    'Refit + torpedoes',
    'Patrol + torpedoes',
  ]) {
    let wins = 0,
      hull = 0,
      duration = 0
    for (let n = 0; n < 100; n++) {
      let state = n + 1
      const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32
      const g = newGame()
      if (tactic.startsWith('Refit')) g.level.guns = 2
      if (tactic.startsWith('Patrol')) g.completed.push('line')
      const b = engage(g, mission)
      if (tactic === 'Broadside') turnShip(b)
      if (tactic.includes('+')) {
        power(b, 2, -1)
        power(b, 0, 1)
      }
      b.paused = false
      for (let i = 0; i < 120 && !outcome(b); i++) {
        if (tactic.toLowerCase().includes('torpedo')) fire(b)
        step(b, 1, random)
      }
      wins += Number(outcome(b) === 'won')
      hull += b.hp
      duration += b.elapsed
    }
    cases.push({
      mission: mission.title,
      tactic,
      wins,
      meanHull: hull / 100,
      seconds: Math.round(duration / 100),
    })
  }
}
console.table(cases)
