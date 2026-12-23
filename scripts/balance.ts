// Compare real campaign batteries without assigning an officer or captured escorts.
import { missions, newGame } from '../src/campaign.ts'
import { aim, engage, gunOrder, installBattery, outcome, priority, step } from '../src/battle.ts'

const cases = []
for (const mission of missions.filter((m) => ['echo', 'line', 'gate'].includes(m.id))) {
  for (const tactic of [
    'Rail and flak',
    'All four',
    'Target weapons',
    'Boost weapons',
    'Boost + refit',
    'Boost + patrol',
  ]) {
    let wins = 0,
      hull = 0,
      duration = 0
    for (let n = 0; n < 100; n++) {
      let state = n + 1
      const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32
      const g = newGame()
      if (tactic.endsWith('refit')) g.level.guns = 2
      if (tactic.endsWith('patrol')) g.completed.push('line')
      const b = engage(g, mission)
      const { d, events } = installBattery(b)
      if (tactic.startsWith('Boost')) priority(b, 0)
      if (mission.id === 'echo') b.enemies[0].rally = true
      aim(b, tactic === 'Target weapons' ? 0 : 2)
      for (let i = 0; i < 360 && !outcome(b); i++) {
        for (let gun = 0; gun < (tactic === 'Rail and flak' ? 2 : 4); gun++) {
          if (d.locks[gun] === null) gunOrder(b, gun, true)
        }
        b.paused = false
        step(b, 0.5, random)
        events.length = 0
        b.shots.length = 0
      }
      wins += Number(outcome(b) === 'won')
      hull += b.hp
      duration += b.elapsed
    }
    cases.push({ mission: mission.title, tactic, wins, meanHull: hull / 100, seconds: Math.round(duration / 100) })
  }
}
console.table(cases)
