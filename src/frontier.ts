import type { Campaign, Mission } from './campaign.ts'

export const sectors = ['Meridian', 'The Rift', 'Outer Veil']
export const factions = ['Human Patrol', 'Veyri Accord', 'Machine Choir']
export const stations = [
  { name: 'Haven Station', faction: 0, x: 14, y: 30, contact: 'Quartermaster Lin' },
  { name: 'Vela Anchorage', faction: 1, x: 20, y: 69, contact: 'Pilot Esha' },
  { name: 'Driftwatch', faction: 0, x: 45, y: 19, contact: 'Captain Okoye' },
  { name: 'Choir Spire', faction: 2, x: 51, y: 58, contact: 'Archivist N-6' },
  { name: 'Sable Reach', faction: 1, x: 80, y: 31, contact: 'Envoy Thael' },
  { name: 'Far Beacon', faction: 2, x: 84, y: 73, contact: 'Signal keeper V-2' },
]
export const ports = stations.map((s) => s.name)
export const lanes = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 5],
  [4, 5],
]
export function route(from: number, to: number) {
  const routes = new Map<number, number[]>([[from, [from]]])
  for (const [p, path] of routes) {
    if (p === to) return path
    for (const pair of lanes) {
      if (!pair.includes(p)) continue
      const next = pair.find((n) => n !== p)!
      if (!routes.has(next)) routes.set(next, [...path, next])
    }
  }
  return []
}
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
export function reputation(g: Campaign, faction: number, delta: number) {
  const f = g.frontier
  f.standing[faction] = Math.max(-3, Math.min(5, f.standing[faction] + delta))
}
export function supplied(g: Campaign, port = g.port) {
  return !g.frontier.occupied.includes(port) && g.frontier.stock[port] > 0
}
export function price(g: Campaign, base: number, port = g.port) {
  const f = g.frontier
  const score = f.standing[stations[port].faction]
  return Math.round(base * (score >= 2 ? 0.8 : score < 0 ? 1.2 : 1))
}
function log(g: Campaign, txt: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + txt)
}
// Run each intervening day, including multi-hop journeys and time in the infirmary.
export function advance(g: Campaign, days = 1) {
  const f = g.frontier
  for (let i = 0; i < days; i++) {
    g.day++
    if (g.day >= f.deadline) {
      if (f.alarm !== -1) {
        const port = f.alarm
        f.occupied.push(port)
        f.stock[port] = 0
        reputation(g, stations[port].faction, -1)
        log(g, ports[port] + ' fell to raiders. A liberation contract is available there.')
      }
      f.wave++
      f.alarm = [0, 1, 2, 3].map((n) => 2 + ((n + f.wave) % 4)).find((p) => !f.occupied.includes(p)) ?? -1
      f.deadline = g.day + 4
      if (f.alarm !== -1) log(g, ports[f.alarm] + ' under attack. Respond before day ' + f.deadline + '.')
    }
    const p = freighter(g.day)
    if (!f.occupied.includes(p)) f.stock[p] = Math.min(3, f.stock[p] + 1)
  }
}
export function hail(g: Campaign, donate: boolean) {
  const f = g.frontier
  if (
    freighter(g.day) !== g.port ||
    f.hailed === g.day ||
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
      ? 'Raiders control the docks. Destroy their flagship and its Warden escort to restore supply and shipyard access.'
      : 'A Corsair is closing on the supply docks. Launch before day ' +
        f.deadline +
        ' to save the station. If the docks fall, the local shipyard closes until liberation.',
    report: name + ' is secure. The docks are fully stocked. Local standing increased.',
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
  if (m.id === 'line') return 2
  const promised =
    (m.id === 'gate' && g.completed.includes('line')) || m.id === 'seal' || (m.story >= 7 && g.alliance >= 0)
  const patrol = patrolPort(g.day) === m.port && m.port >= 2
  return Number(promised) + Number(patrol)
}
