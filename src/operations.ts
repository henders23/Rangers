import type { Campaign, Mission } from './campaign.ts'
import type { Faction } from './opposition.ts'
import type { Site } from './battlefield.ts'

// The upper gallery starts at the specified column. Each approach spans two
// stair tiles to its west. M drives all the live orange conduits (~).
type Plan = {
  name: string
  title: string
  briefing: string
  report: string
  reward: number
  site: Site
  force: Faction
  upper: number
  stairs: number[]
  rows: string[]
}
export const raids = {
  sabotage: {
    title: 'Blackout Protocol', name: 'Induction foundry', site: 'station', force: 'machine',
    reward: 650, upper: 10, stairs: [2, 8],
    briefing: 'The legion is building warships under the station, and it’s using the station to do it. Cut the gold relay on the factory floor, then climb the cyan stairs and disable the gallery relay. Each takes 1 AP from the same level.',
    report: 'The line’s dead. It coughs out one last hull, half a ship with no front, and stops. The station gets its foundry back.',
    rows: [
      '.....#........C.',
      '..C..#.C...C....',
      '.1...D.......!..',
      '.....#....C..b..',
      '...X.#.a.......e',
      '.2....*..M..##D#',
      'E....C.~~~......',
      '.4...#......d.C.',
      '.....D..........',
      '.3.C.#.c...X...f',
      '.....#..C....C..',
      '.....#..........',
    ],
  },
  hunt: {
    title: 'The Red Corsair', name: 'Corsair launch bay', site: 'hangar', force: 'human',
    reward: 550, upper: 9, stairs: [3, 6, 10],
    briefing: 'Page nine. Another raider Captain has been taking lifeboats, and the Patrol won’t say so out loud, but it has sent a photograph. Find the gold star on the flight deck. Kill the Captain. Nobody’s paying for the rest.',
    report: 'It’s done. The others stopped shooting when they saw. You send the photograph back with a line through it.',
    rows: [
      '...C.......#...e',
      '......a....#.C..',
      '.1.C...C...D....',
      '...........#..b.',
      '....##D#.....C..',
      '.2.......X......',
      'E..C...........*',
      '.4...X.M....C...',
      '....~~~..##D####',
      '.3....c.....d...',
      '...C.........C.f',
      '.....C..........',
    ],
  },
  hostage: {
    title: 'A Life in Glass', name: 'Crystal detention wing', site: 'lab', force: 'veyri',
    reward: 750, upper: 11, stairs: [1, 7],
    briefing: 'Renegades have a Patrol navigator in the upper detention wing, and they’ve been asking the same question for two days. Climb the stairs, free the hostage for 1 AP and walk them out. Only the carrier can extract on the green airlock.',
    report: 'The navigator’s aboard. They won’t let go of the blanket, and they won’t say what they told them.',
    rows: [
      '......#........e',
      '...C..D......C..',
      '.1....#.a.......',
      '...C..#....##D##',
      '......#..M...b..',
      '.2...X..~~....*.',
      'E...C...~...C...',
      '.4..........d...',
      '.....#D##..##D##',
      '.3...#..c.......',
      '...C.#.....C...f',
      '.....#..........',
    ],
  },
} satisfies Record<string, Plan>
export type Raid = keyof typeof raids
export const raidKeys = Object.keys(raids) as Raid[]
// The Corsair’s crew are closer than anyone else’s.
export const raidWave = (raid: Raid) => (raid === 'hunt' ? 2 : waveRound)
export const waveRound = 3
export const shockDamage = 3
export function contracts(g: Campaign): Mission[] {
  return raidKeys.map((raid) => {
    const p = raids[raid]
    return {
      id: ['raid', raid, g.port, g.day].join('-'), raid, port: g.port, story: 0, enemies: [],
      title: p.title, location: p.name, reward: p.reward, briefing: p.briefing, report: p.report,
    }
  })
}

export function strikeTeam(g: Campaign) {
  const slots = g.roster.slots.slice()
  // Take the most senior spare hand, and leave anyone on a watch at it if you can.
  const { members } = g.roster
  const reserve = members.map((_, i) => i).filter((i) => members[i].hired && members[i].returns <= g.day && !slots.includes(i))
    .sort((a, b) => Number(members[a].duty === 'watch') - Number(members[b].duty === 'watch') || members[b].rank - members[a].rank || a - b)[0] ?? -1
  if (reserve >= 0) slots.push(reserve)
  return slots
}
