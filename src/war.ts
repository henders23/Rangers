import type { Campaign } from './campaign.ts'
import { factions, stations } from './chart.ts'

// Each circuit loops along connected lanes. The expedition making a claim
// stops in orbit while the other two continue along their routes.
export const forces = [
  { name: 'Kestrel Wing', model: 'escort', route: [4, 2, 0, 2, 3, 5] },
  { name: 'Glass Tide', model: 'alien', route: [1, 3, 5, 4, 2, 0] },
  { name: 'Chorus Nine', model: 'machine', route: [3, 2, 4, 5] },
] as const
type Clash = { port: number; attacker: number; deadline: number }
export function newWar(day = 1) {
  return {
    control: stations.map((s) => s.faction),
    positions: [0, 0, 0],
    clash: { port: 4, attacker: 0, deadline: day + 4 } as Clash | null,
    pact: -1,
    aidDay: 0,
    ceaseUntil: 0,
  }
}

function log(g: Campaign, message: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + message)
}
function endPact(g: Campaign) {
  log(g, 'Defense pact with the ' + factions[g.war.pact] + ' ended.')
  g.war.pact = -1
}
export function reputation(g: Campaign, faction: number, delta: number) {
  const scores = g.frontier.standing
  scores[faction] = Math.max(-3, Math.min(5, scores[faction] + delta))
  if (g.war.pact === faction && scores[faction] < 0) endPact(g)
}

