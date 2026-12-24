import { friends } from './conduct.ts'
import type { Campaign, Mission } from './campaign.ts'

import { ports, sectors } from './chart.ts'
import { reputation } from './war.ts'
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
const circuit = [0, 2, 4, 5, 3, 1]
export const patrolPort = (day: number) => circuit[(Math.floor((day - 1) / 2) + 3) % 6]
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
