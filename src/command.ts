import { brace } from './conduct.ts'
import type { Campaign, Mission } from './campaign.ts'
import { advance } from './frontier.ts'
import type { Tactical } from './tactics.ts'

export const departments = ['Engineering', 'Medical', 'Weapons', 'Science']
export const grades = ['Ensign', 'Lieutenant', 'Commander']
export const thresholds = [0, 2, 5]
export const officers = [
  {
    name: 'Mara Holt',
    species: 'Human',
    cost: 280,
    line: 'You can sleep when the last seal holds.',
    skill: (n: number) => 'Repair teams work ' + (50 + 25 * n) + '% faster.',
  },
  {
    name: 'Brass-6',
    species: 'Synthetic',
    cost: 320,
    line: 'I’m mostly spare parts. Don’t ask whose.',
    skill: (n: number) => 'Deflectors hold ' + (10 + 5 * n) + ' extra shields.',
  },
  {
    name: 'Elias Reed',
    species: 'Human',
    cost: 240,
    line: 'Tell me their names before you tell me the count.',
    skill: (n: number) => 'Prevent up to ' + (2 + n) + ' crew losses per mission.',
  },
  {
    name: 'Saeli',
    species: 'Veyri',
    cost: 300,
    line: 'It’ll scar. Scars are the ones that worked.',
    skill: (n: number) => 'Every deployed Ranger gets +' + (1 + n) + ' HP.',
  },
  {
    name: 'Petra Shaw',
    species: 'Human',
    cost: 340,
    line: 'One clean shot. The next one is paperwork.',
    skill: (n: number) => 'Batteries deal +' + (1 + n) + ' damage per volley.',
  },
  {
    name: 'Korr',
    species: 'Veyri',
    cost: 300,
    line: 'I like to hear them cut their engines.',
    skill: (n: number) => 'Torpedoes deal +' + (4 + 2 * n) + ' damage.',
  },
  {
    name: 'Prism',
    species: 'Synthetic',
    cost: 310,
    line: 'Every shield has a bad spot. I listen for it.',
    skill: (n: number) => 'Enemies start with ' + (4 + 2 * n) + ' fewer shields.',
  },
  {
    name: 'Jun Park',
    species: 'Human',
    cost: 260,
    line: 'I’ve been shot at by professionals. These aren’t.',
    skill: (n: number) => 'Add ' + (4 + 2 * n) + '% evasion with powered engines.',
  },
]
export const slots = ['Main battery', 'Torpedo rack', 'Support module']
export const fittings = [
  [
    { name: 'Rail battery', cost: 0, detail: 'Balanced fire. 11 base damage.' },
    { name: 'Pulse array', cost: 300, detail: '8 base damage. Charges 50% faster.' },
    { name: 'Siege cannon', cost: 380, detail: '18 base damage. Charges 30% slower.' },
  ],
  [
    { name: 'Standard', cost: 0, detail: '3 torpedoes · 20 damage · 6s reload.' },
    { name: 'Swarm rack', cost: 280, detail: '5 torpedoes · 14 damage · 4s reload.' },
    { name: 'Heavy lance', cost: 350, detail: '2 torpedoes · 32 damage · 8s reload.' },
  ],
  [
    { name: 'Service bay', cost: 0, detail: 'Standard repair teams and deck armor.' },
    { name: 'Repair drones', cost: 280, detail: 'Add 50% to repair speed.' },
    { name: 'Blast shutters', cost: 300, detail: 'Halve boarding damage and crew losses from boarders.' },
  ],
]
export const complement = 120
export function newCommand() {
  return {
    crew: complement,
    morale: 70,
    casualties: 0,
    heads: departments.map(() => -1),
    service: officers.map(() => -1),
    fitted: slots.map(() => 0),
    owned: slots.map(() => [0]),
  }
}
export type Command = ReturnType<typeof newCommand>
const integer = (v: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(v) && v >= min && v <= max
export function validCommand(c: Command) {
  return (
    c &&
    integer(c.crew, 30, complement) &&
    integer(c.morale, 0, 100) &&
    integer(c.casualties) &&
    Array.isArray(c.service) &&
    c.service.length === officers.length &&
    c.service.every((n) => integer(n, -1)) &&
    Array.isArray(c.heads) &&
    c.heads.length === departments.length &&
    c.heads.every((id, i) => id === -1 || (integer(id, i * 2, i * 2 + 1) && c.service[id] >= 0)) &&
    Array.isArray(c.fitted) &&
    c.fitted.length === slots.length &&
    Array.isArray(c.owned) &&
    c.owned.length === slots.length &&
    c.owned.every(
      (row, i) =>
        Array.isArray(row) &&
        row.includes(0) &&
        row.includes(c.fitted[i]) &&
        new Set(row).size === row.length &&
        row.every((n) => integer(n, 0, fittings[i].length - 1)),
    )
  )
}
function note(g: Campaign, line: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + line)
}
export const grade = (wins: number) => thresholds.findLastIndex((n) => wins >= n)
export function appoint(g: Campaign, id: number) {
  const c = g.command,
    officer = officers[id],
    dept = Math.floor(id / 2)
  if (!officer || c.heads[dept] === id) return
  if (c.service[id] === -1) {
    if (g.credits < officer.cost) return
    g.credits -= officer.cost
    c.service[id] = 0
  }
  c.heads[dept] = id
  note(g, officer.name + ' took command of ' + departments[dept] + '.')
}
export function fit(g: Campaign, slot: number, item: number) {
  const c = g.command,
    option = fittings[slot]?.[item]
  if (!option || c.fitted[slot] === item) return
  if (!c.owned[slot].includes(item)) {
    if (g.credits < option.cost) return
    g.credits -= option.cost
    c.owned[slot].push(item)
  }
  c.fitted[slot] = item
  note(g, option.name + ' fitted.')
}
export const replacements = (g: Campaign) => Math.min(complement - g.command.crew, Math.floor(g.credits / 8))
export function muster(g: Campaign) {
  const count = replacements(g)
  if (!count) return
  g.command.crew += count
  g.credits -= count * 8
  note(g, count + ' relief crew joined Vanguard. −' + count * 8 + ' CR.')
}
export function leave(g: Campaign) {
  if (g.command.morale >= 100) return
  advance(g)
  g.command.morale = Math.min(100, g.command.morale + 20)
  note(g, 'Shore leave. Morale now ' + g.command.morale + '%.')
}

// Level 0 means absent. Levels 1–3 are the three commissioned grades.
export function bonuses(c: Command) {
  const level = (id: number) => (c.heads.includes(id) ? 1 + grade(c.service[id]) : 0)
  const [battery, rack, module] = c.fitted
  const spirit = c.morale >= 85 ? 0.25 : c.morale < 40 ? -0.25 : 0
  return {
    repairs:
      1 +
      spirit -
      (c.crew < 90 ? 0.25 : 0) +
      (level(0) ? 0.25 * (1 + level(0)) : 0) +
      (module === 1 ? 0.5 : 0),
    shield: level(1) ? 5 + 5 * level(1) : 0,
    saved: level(2) ? 1 + level(2) : 0,
    health: level(3),
    damage: [11, 8, 18][battery] + level(4),
    speed: [1, 1.5, 0.7][battery],
    torpedo: [20, 14, 32][rack] + (level(5) ? 2 + 2 * level(5) : 0),
    ammo: [3, 5, 2][rack],
    reload: [6, 4, 8][rack],
    drain: level(6) ? 2 + 2 * level(6) : 0,
    evade: level(7) ? (2 + 2 * level(7)) / 100 : 0,
    shutters: module === 2,
  }
}
export function postMedics(g: Campaign, t: Tactical, mission = '') {
  brace(g, t, mission)
  const extra = bonuses(g.command).health
  for (const u of t.units)
    if (!u.hostile) {
      if (g.survey.tech[1]) u.accuracy += 8
      u.max += extra
      u.hp += extra
    }
}
export type DefenseResult = 'repelled' | 'sealed' | 'overrun'
export function boardingCost(shutters: boolean, result: DefenseResult) {
  const scale = shutters ? 0.5 : 1
  return {
    hull: (result === 'overrun' ? 20 : result === 'sealed' ? 10 : 0) * scale,
    lost: (result === 'overrun' ? 8 : result === 'sealed' ? 4 : 0) * scale,
  }
}
// Count damage before the emergency repair guarantee. Keep a skeleton crew to avoid a stranded campaign.
export function serviceReport(g: Campaign, win: boolean, hull: number, defense?: DefenseResult) {
  const c = g.command,
    effects = bonuses(c),
    lines: string[] = []
  const boarding = defense ? boardingCost(effects.shutters, defense) : { hull: 0, lost: 0 }
  const casualties = Math.max(
    0,
    Math.min(
      c.crew - 30,
      Math.ceil(Math.max(0, g.hull - hull - boarding.hull) / 12) + boarding.lost - effects.saved,
    ),
  )
  c.crew -= casualties
  c.casualties += casualties
  const before = c.morale
  c.morale = Math.max(
    0,
    Math.min(100, before + (win ? 6 : -10) - casualties + (defense === 'repelled' ? 4 : 0)),
  )
  if (defense)
    lines.push(
      {
        repelled: 'Boarders repelled. +4 morale.',
        sealed: 'Bulkheads sealed.',
        overrun: 'Boarders sabotaged Vanguard.',
      }[defense],
    )
  if (casualties) lines.push(casualties + ' crew lost · ' + c.crew + ' on duty')
  if (win)
    for (const id of c.heads) {
      if (id < 0) continue
      const prior = grade(c.service[id])
      c.service[id]++
      const current = grade(c.service[id])
      if (current > prior) lines.push(officers[id].name + ' promoted to ' + grades[current] + '.')
    }
  for (const line of lines) note(g, line)
  lines.push('Morale ' + before + '% → ' + c.morale + '%')
  return lines
}
export function redWatch(g: Campaign): Mission {
  return {
    id: 'watch-' + g.day + '-' + g.port,
    title: 'Red Watch',
    port: g.port,
    story: 0,
    location: 'Vanguard perimeter',
    reward: 550,
    enemies: ['raider'],
    briefing:
      'There are families still boarding at the shuttle dock, and a Corsair circling like it’s got all day. Give it something else to shoot at. Expect a boarding pod on our hangar deck.',
    report:
      'The last shuttle’s away. Dock control counted everybody twice. Same number both times. You take the good ones where you get them.',
  }
}
export const hasBoarders = (m: Mission) =>
  m.id.startsWith('watch-') ||
  m.id.startsWith('free-') ||
  (m.id.startsWith('patrol-') && m.enemies.includes('raider'))
