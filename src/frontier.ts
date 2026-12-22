import { captainRank } from './command.ts'
import { drift } from './contacts.ts'
import { serve } from './quarters.ts'
import { friends } from './conduct.ts'
import type { Campaign, Mission } from './campaign.ts'

import { ports, stations, sectors } from './chart.ts'
import { moveFleets, reputation } from './war.ts'
export * from './chart.ts'
export { reputation }

export function newFrontier(day = 1) {
  return {
    standing: [0, 0, 0],
    stock: [3, 3, 2, 2, 2, 2],
    occupied: [] as number[],
    deadline: day + 3,
    alarm: 2,
    wave: 0,
    hailed: 0,
    defended: 0,
  }
}
export type Frontier = ReturnType<typeof newFrontier>
export function validFrontier(f: Frontier, day: number) {
  const inRange = (i: number, min: number, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(i) && i >= min && i <= max
  return (
    f &&
    Array.isArray(f.standing) &&
    f.standing.length === 3 &&
    f.standing.every((n) => inRange(n, -3, 5)) &&
    Array.isArray(f.stock) &&
    f.stock.length === 6 &&
    f.stock.every((n) => inRange(n, 0, 3)) &&
    Array.isArray(f.occupied) &&
    f.occupied.every((n) => inRange(n, 2, 5)) &&
    new Set(f.occupied).size === f.occupied.length &&
    (f.alarm === -1 || inRange(f.alarm, 2, 5)) &&
    !f.occupied.includes(f.alarm) &&
    inRange(f.wave, 0) &&
    inRange(f.deadline, day + 1) &&
    inRange(f.hailed, 0, day) &&
    inRange(f.defended, 0)
  )
}
const circuit = [0, 2, 4, 5, 3, 1]
export const freighter = (day: number) => circuit[(day - 1) % 6]
export const patrolPort = (day: number) => circuit[(Math.floor((day - 1) / 2) + 3) % 6]
export function supplied(g: Campaign, port = g.port) {
  return !g.frontier.occupied.includes(port) && g.frontier.stock[port] > 0
}
export function price(g: Campaign, base: number, port = g.port) {
  const f = g.frontier
  const score = f.standing[g.war.control[port]]
  return Math.round(base * (score >= 2 ? 0.8 : score < 0 ? 1.2 : 1) * (1 - 0.05 * captainRank(g)))
}
function log(g: Campaign, txt: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + txt)
}
// Run each intervening day, including multi-hop journeys and time in the infirmary.
export function advance(g: Campaign, days = 1) {
  const f = g.frontier
  for (let i = 0; i < days; i++) {
    g.day++
    serve(g)
    moveFleets(g)
    drift(g)
    if (g.day >= f.deadline) {
      if (f.alarm !== -1) {
        const port = f.alarm
        f.occupied.push(port)
        f.stock[port] = 0
        reputation(g, stations[port].faction, -1)
        log(g, ports[port] + ' fell to raiders. A liberation contract is available there.')
      }
      f.wave++
      // Early on they haven't the ships to hold more than two.
      const spread = f.occupied.length >= 2 && g.completed.length < 7
      f.alarm = spread ? -1 : [0, 1, 2, 3].map((n) => 2 + ((n + f.wave) % 4)).find((p) => !f.occupied.includes(p)) ?? -1
      f.deadline = g.day + 4
      if (f.alarm !== -1) log(g, ports[f.alarm] + ' under attack. Respond before day ' + f.deadline + '.')
    }
    const p = freighter(g.day)
    if (!f.occupied.includes(p)) f.stock[p] = Math.min(3, f.stock[p] + 1)
  }
}
// The Ansel's crew have only got so much news to sell.
export const hailWait = (g: Campaign) => g.frontier.hailed ? Math.max(0, g.frontier.hailed + 6 - g.day) : 0
export function hail(g: Campaign, donate: boolean) {
  const f = g.frontier
  if (
    freighter(g.day) !== g.port ||
    hailWait(g) ||
    f.occupied.includes(g.port) ||
    (donate && g.credits < 100)
  )
    return
  f.hailed = g.day
  if (donate) {
    g.credits -= 100
    f.stock[g.port] = 3
    reputation(g, stations[g.port].faction, 1)
    log(g, 'Funded a civilian delivery. Station fully supplied. −100 CR.')
  } else {
    g.credits += 75
    log(g, 'Exchanged navigation data with the freighter Ansel. +75 CR.')
  }
}
export function dispatch(g: Campaign, port = g.port): Mission | undefined {
  const f = g.frontier,
    lost = f.occupied.includes(port)
  if (!lost && port !== f.alarm) return
  const name = ports[port]
  return {
    id: (lost ? 'free-' : 'defend-') + port + '-' + f.wave,
    port,
    story: 0,
    title: (lost ? 'Liberate ' : 'Defend ') + name,
    location: sectors[Math.floor(port / 2)],
    reward: lost ? 700 : 500,
    enemies: lost ? ['raider', 'machine'] : ['raider'],
    briefing: lost
      ? 'Raiders have the docks, and they’ve started charging for water. Destroy their flagship and its Warden escort to restore supply and shipyard access.'
      : 'A Corsair is on its way to the supply docks, and the garrison is nine people and a dog. Launch before day ' +
        f.deadline +
        ' to save the station. If the docks fall, the local shipyard closes until liberation.',
    report: name + ' is holding. The docks are fully stocked and somebody’s painted your ship’s name on a wall. Local standing increased.',
  }
}
export function securePort(g: Campaign) {
  const f = g.frontier
  f.occupied = f.occupied.filter((n) => n !== g.port)
  if (g.port === f.alarm) f.alarm = -1
  f.stock[g.port] = 3
  f.defended++
  reputation(g, stations[g.port].faction, 2)
}
export function support(g: Campaign, m: Mission) {
  if (m.id.startsWith('contact-')) return 0
  if (m.side !== undefined) return g.war.pact === m.side ? 3 : 2
  if (m.id === 'line') return 2
  // Everybody you ever pulled out of anywhere, up to a point.
  if (m.id === 'muster') return 1 + Math.min(2, Math.ceil(friends(g).length / 2) + g.command.posted.length)
  const promised =
    (m.id === 'gate' && g.completed.includes('line')) || m.id === 'seal' || (m.story >= 7 && g.alliance >= 0)
  // A raider skipper you once pulled out of the dark remembers it.
  const debt = m.id === 'dawn' && g.conduct.deeds.echo === 'pull'
  const patrol = patrolPort(g.day) === m.port && m.port >= 2
  const pact =
    g.war.pact === g.war.control[m.port] && (m.id.startsWith('patrol-') || m.id === dispatch(g, m.port)?.id)
  // An officer you let go comes back for the last one, with a ship.
  const old = m.id === 'dawn' && g.command.posted.length > 0
  return Number(old) + Number(promised) + Number(debt) + Number(patrol) + Number(pact)
}
