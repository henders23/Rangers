import type { Campaign, Mission, Ship } from './campaign.ts'
import { factions, ports, stations } from './chart.ts'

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
export type War = ReturnType<typeof newWar>
export const fleetAt = (w: War, i: number, offset = 0) => {
  const path = forces[i].route
  return path[(w.positions[i] + offset) % path.length]
}

export function validWar(w: War, day: number, standing: number[]) {
  const faction = (i: number) => [0, 1, 2].includes(i)
  const date = (n: number, limit: number) => Number.isSafeInteger(n) && n >= 0 && n <= limit
  return (
    w &&
    Array.isArray(w.control) &&
    w.control.length === ports.length &&
    w.control.every(faction) &&
    w.control[0] === 0 &&
    w.control[1] === 1 &&
    Array.isArray(w.positions) &&
    w.positions.length === forces.length &&
    w.positions.every((i, f) => date(i, forces[f].route.length - 1)) &&
    (w.pact === -1 || (faction(w.pact) && standing[w.pact] >= 0)) &&
    date(w.aidDay, day) &&
    date(w.ceaseUntil, day + 2) &&
    (w.clash === null ||
      (w.ceaseUntil < day &&
        faction(w.clash.attacker) &&
        w.clash.port >= 2 &&
        w.clash.port === fleetAt(w, w.clash.attacker) &&
        w.control[w.clash.port] !== w.clash.attacker &&
        date(w.clash.deadline, day + 4) &&
        w.clash.deadline > day))
  )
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
export function signPact(g: Campaign, faction: number) {
  if (!forces[faction] || g.frontier.standing[faction] < 2 || g.war.pact === faction) return
  if (g.war.pact !== -1) endPact(g)
  g.war.pact = faction
  log(
    g,
    'Defense pact signed with the ' + factions[faction] + '. A third ship will join their fleet actions.',
  )
}
export const aidCost = 200
export function sendAid(g: Campaign, faction: number) {
  if (!forces[faction] || g.credits < aidCost || g.war.aidDay === g.day || g.frontier.standing[faction] >= 5)
    return
  g.war.aidDay = g.day
  g.credits -= aidCost
  reputation(g, faction, 1)
  log(g, 'Relief supplies sent to the ' + factions[faction] + '. +1 standing, −' + aidCost + ' CR.')
}

// A local garrison holds if its own task force can reach it on the final day.
// A stranded station without a relief fleet will fall, even with full docks.
export function projectedWinner(g: Campaign) {
  const w = g.war,
    c = w.clash!
  const defender = w.control[c.port]
  return fleetAt(w, defender, c.deadline - g.day) === c.port ? defender : c.attacker
}
function settle(g: Campaign, winner: number, truce = false) {
  const w = g.war,
    c = w.clash!
  const held = w.control[c.port] === winner
  w.control[c.port] = winner
  w.clash = null
  w.ceaseUntil = g.day + (truce ? 2 : 1)
  log(
    g,
    (truce ? 'Ceasefire agreed. ' : '') +
      factions[winner] +
      (held ? ' retained' : ' took') +
      ' orbital control of ' +
      ports[c.port] +
      '.',
  )
}
export function moveFleets(g: Campaign) {
  const w = g.war,
    c = w.clash
  forces.forEach((force, i) => {
    if (c?.attacker !== i) w.positions[i] = (w.positions[i] + 1) % force.route.length
  })
  if (c) {
    if (g.day >= c.deadline) settle(g, projectedWinner(g))
    return
  }
  if (g.day <= w.ceaseUntil) return
  // Rotate initiative if multiple fleets enter foreign orbits on the same day.
  for (let n = 0; n < forces.length; n++) {
    const attacker = (g.day + n) % forces.length
    const port = fleetAt(w, attacker)
    if (port < 2 || w.control[port] === attacker) continue
    w.clash = { port, attacker, deadline: g.day + 4 }
    log(
      g,
      ports[port] +
        ' calls for aid. ' +
        forces[attacker].name +
        ' challenges the ' +
        factions[w.control[port]] +
        '. Respond before day ' +
        w.clash.deadline +
        '.',
    )
    break
  }
}
export function canMediate(g: Campaign) {
  const c = g.war.clash
  return (
    !!c && c.port === g.port && [c.attacker, g.war.control[c.port]].every((i) => g.frontier.standing[i] >= 1)
  )
}
export function mediate(g: Campaign) {
  if (!canMediate(g)) return
  const defender = g.war.control[g.port]
  reputation(g, defender, 1)
  reputation(g, g.war.clash!.attacker, 1)
  settle(g, defender, true)
}
export function interventions(g: Campaign): Mission[] {
  const w = g.war,
    c = w.clash
  if (!c || c.port !== g.port) return []
  const defender = w.control[c.port]
  return [defender, c.attacker].map((side) => {
    const rival = side === defender ? c.attacker : defender
    const model: Ship = forces[rival].model
    const consequence = 'The ' + factions[side] + ' will set refit prices at ' + ports[c.port] + '.'
    return {
      id: 'clash-' + c.port + '-' + c.deadline + '-' + side,
      side,
      port: c.port,
      story: 0,
      reward: 850,
      title: 'Back the ' + factions[side],
      location: ports[c.port] + ' orbit',
      enemies: [model, model, model],
      briefing:
        (side === defender
          ? 'Defend the orbital shipyards against ' + forces[rival].name + '.'
          : 'Help ' + forces[side].name + ' seize the orbital shipyards.') +
        ' Break the ' +
        factions[rival] +
        ' formation. ' +
        consequence +
        ' Victory grants +2 standing. Win or lose, you lose 1 standing with the ' +
        factions[rival] +
        (w.pact === rival ? ' and break your pact with them.' : '.') +
        ' Withdrawal concedes the orbit.',
      report:
        'The ' +
        factions[side] +
        ' holds ' +
        ports[c.port] +
        ' tonight. Same docks, same queue, and somebody grateful behind the desk. You earned +2 standing with them.',
    }
  })
}
export function resolveClash(g: Campaign, side: number, win: boolean) {
  const w = g.war,
    c = w.clash!
  const defender = w.control[c.port]
  const rival = side === defender ? c.attacker : defender
  if (w.pact === rival) endPact(g)
  reputation(g, rival, -1)
  if (win) reputation(g, side, 2)
  settle(g, win ? side : rival)
  // Nothing changed hands. Somebody should say so.
  return win && side === defender
}
