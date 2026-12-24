import { brace } from './conduct.ts'
import type { Campaign, Mission } from './campaign.ts'
import { advance } from './frontier.ts'
import type { Tactical } from './tactics.ts'

export const departments = ['Engineering', 'Medical', 'Weapons', 'Science', 'First officer']
export const grades = ['Ensign', 'Lieutenant', 'Lt Commander', 'Commander']
// Merit, not missions. A job won is worth one, and being good at your own job is worth more.
export const thresholds = [0, 3, 9, 20]
// What they used to be. Nobody loses a stripe because the rules changed.
const earlier = [0, 3, 8, 16]
// Enough of it, and somebody offers them a ship.
export const ownShip = 32
export const deeds = [
  'Bring the ship home above 60% hull. Repairs and salvage on contacts.',
  'Win without losing any crew. Wounded and strangers on contacts.',
  'Win against two or more ships. Guns on contacts.',
  'Survey a new system. Signals and readings on contacts.',
  'Capture a ship. Every contact you deal with.',
]
export const officers = [
  {
    name: 'Sara Munoz',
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
    skill: (n: number) => 'Prevent up to ' + (2 + n) + ' crew losses per mission. The squad medic carries one more dressing.',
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
    skill: (n: number) => 'Guns charge ' + (10 + 10 * n) + '% faster.',
  },
  {
    name: 'Korr',
    species: 'Veyri',
    cost: 300,
    line: 'I like to hear them cut their engines.',
    skill: (n: number) => 'Torpedoes deal +' + (n > 1 ? 2 : 1) + ' damage' + (n ? ' and load ' + n + 's faster' : '') + '.',
  },
  {
    name: 'Prism',
    species: 'Synthetic',
    cost: 310,
    line: 'Every shield has a bad spot. I listen for it.',
    skill: (n: number) => 'Enemies start with ' + (n > 1 ? 'no shields' : '1 shield fewer') + '.',
  },
  {
    name: 'Jun Park',
    species: 'Human',
    cost: 260,
    line: 'I’ve been shot at by professionals. These aren’t.',
    skill: (n: number) => '+' + (4 + 2 * n) + '% chance to dodge while the engines have power.',
  },
  {
    name: 'Halloran',
    species: 'Human',
    cost: 300,
    line: 'I’ve had two captains before you. Both of the ships are fine.',
    skill: (n: number) => 'Crew losses and defeats cost ' + (3 + 2 * n) + ' less morale.',
  },
  {
    name: 'Tessaly',
    species: 'Veyri',
    cost: 300,
    line: 'I’ll disagree with you in private. See that there’s some private.',
    skill: (n: number) => 'Unknown contacts stay ' + (1 + n) + ' more day' + (n ? 's' : '') + '. +5% on every risk you take with them.',
  },
]
export const slots = ['Main battery', 'Torpedo rack', 'Support module']
export const fittings = [
  [
    { name: 'Rail battery', cost: 0, detail: 'Railgun · 5 hull damage. Charges in 6s.' },
    { name: 'Pulse array', cost: 300, detail: 'Railgun · 4 hull damage. Charges in 2.6s. Good at wearing shields down.' },
    { name: 'Siege cannon', cost: 380, detail: 'Railgun · 7 hull damage. Charges in 10.5s. Best against bare armour.' },
  ],
  [
    { name: 'Standard', cost: 0, detail: '3 torpedoes · 3 damage · 14s to load.' },
    { name: 'Swarm rack', cost: 280, detail: '5 torpedoes · 2 damage · 9s to load.' },
    { name: 'Heavy lance', cost: 350, detail: '2 torpedoes · 5 damage · 18s to load.' },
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
    // What it says on their collar. Merit gets them there, and you sign it.
    rank: officers.map(() => 0),
    // Officers who've gone to ships of their own.
    posted: [] as number[],
    // Who has the conn. Nobody in particular means whoever's senior.
    conn: -1,
    // Asked to stay, and did.
    stayed: [] as number[],
    fitted: slots.map(() => 0),
    owned: slots.map(() => [0]),
  }
}
export type Command = ReturnType<typeof newCommand>
const integer = (v: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(v) && v >= min && v <= max
// Four departments and three grades, before there was anybody in the second chair.
export function upgradeCommand(c: Command) {
  if (!c || !Array.isArray(c.service) || !Array.isArray(c.heads)) return
  c.rank ??= [...c.service.map((n) => (n >= 5 ? 2 : n >= 2 ? 1 : 0))]
  c.conn ??= -1
  c.posted ??= []
  c.stayed ??= []
  if (c.heads.length === 4 && c.service.length === 8) {
    c.heads.push(-1)
    c.service = c.service.map((n) => (n < 0 ? n : n + (n >= 5 ? 3 : n >= 2 ? 1 : 0)))
    c.service.push(-1, -1)
    c.rank.push(0, 0)
  }
}
export function validCommand(c: Command) {
  return (
    c &&
    integer(c.crew, 30, complement) &&
    integer(c.morale, 0, 100) &&
    integer(c.casualties) &&
    integer(c.conn, -1, officers.length - 1) &&
    Array.isArray(c.service) &&
    c.service.length === officers.length &&
    c.service.every((n) => integer(n, -1)) &&
    Array.isArray(c.rank) &&
    c.rank.length === officers.length &&
    c.rank.every((n, i) => integer(n, 0, grades.length - 1) && n <= Math.max(0, earlier.findLastIndex((k) => c.service[i] >= k))) &&
    [c.posted, c.stayed].every((list) => Array.isArray(list) && new Set(list).size === list.length && list.every((n) => integer(n, 0, officers.length - 1))) &&
    c.heads.every((id) => !c.posted.includes(id)) &&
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
  if (!officer || c.heads[dept] === id || c.posted.includes(id)) return
  if (c.service[id] === -1) {
    if (g.credits < officer.cost) return
    g.credits -= officer.cost
    c.service[id] = 0
  }
  c.heads[dept] = id
  note(g, officer.name + (dept === 4 ? ' took the second chair.' : ' took over ' + departments[dept] + '.'))
}
export const rankOf = (c: Command, id: number) => c.rank[id] ?? 0
// -1 when they aren't on duty.
export const skillOf = (c: Command, id: number) => (c.heads.includes(id) ? rankOf(c, id) : -1)
export const dueRank = (c: Command, id: number) => c.service[id] >= 0 && !c.posted.includes(id) && grade(c.service[id]) > c.rank[id]
export const offered = (c: Command, id: number) => c.rank[id] === grades.length - 1 && c.service[id] >= ownShip && !c.posted.includes(id) && !c.stayed.includes(id)
export const promotionsDue = (c: Command) => officers.flatMap((_, id) => (dueRank(c, id) || offered(c, id) ? [id] : []))
const thanks = [
  ['I’ll get the shirt done.', 'You’ll want me to go to meetings now. I’m not going to the meetings.'],
  ['Does it come with a smaller form?', 'The patients won’t notice. That’s what I like about them.'],
  ['I’d have settled for a new sight.', 'My mother will be told. She will say it took too long.'],
  ['I have updated my door.', 'At my age it’s mostly for the pension.'],
  ['Then I’ll need a worse chair. This one’s getting comfortable.', 'Good. Now I can be rude to more people.'],
]
export function signOfficer(g: Campaign, id: number) {
  const c = g.command
  if (!dueRank(c, id)) return
  c.rank[id]++
  c.morale = Math.min(100, c.morale + 3)
  note(g, officers[id].name + ' promoted to ' + grades[c.rank[id]] + '. +3 morale.')
  return '“' + thanks[Math.floor(id / 2)][id % 2] + '”'
}
// Let them have the ship, or ask them to stay and mean it.
export function farewell(g: Campaign, id: number, go: boolean) {
  const c = g.command
  if (!offered(c, id)) return
  if (go) {
    c.posted.push(id)
    c.heads = c.heads.map((h) => (h === id ? -1 : h))
    c.morale = Math.min(100, c.morale + 10)
    note(g, officers[id].name + ' left to take command of a ship. The whole crew turned out. +10 morale.')
  } else {
    c.stayed.push(id)
    note(g, officers[id].name + ' turned down a ship, because you asked.')
  }
}
// Somebody did their own job well. Merit goes to whoever's in the chair.
export function commend(g: Campaign, dept: number, n = 1) {
  const c = g.command, id = c.heads[dept]
  if (id < 0) return ''
  const before = dueRank(c, id) || offered(c, id)
  c.service[id] += n
  return officers[id].name + ' · +' + n + ' merit' + (!before && (dueRank(c, id) || offered(c, id)) ? '. Due for promotion' : '')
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
  note(g, count + ' relief crew joined Kestrel 9. −' + count * 8 + ' CR.')
}
export function leave(g: Campaign) {
  if (g.command.morale >= 100) return
  advance(g)
  g.command.morale = Math.min(100, g.command.morale + 20)
  note(g, 'Shore leave. Morale now ' + g.command.morale + '%.')
}

// Level 0 means absent. Levels 1–3 are the three commissioned grades.
export function bonuses(c: Command) {
  const level = (id: number) => (c.heads.includes(id) ? 1 + c.rank[id] : 0)
  const [battery, rack, module] = c.fitted
  const spirit = c.morale >= 85 ? 0.25 : c.morale < 40 ? -0.25 : 0
  return {
    repairs:
      1 +
      spirit -
      (c.crew < 90 ? 0.25 : 0) +
      (level(0) ? 0.25 * (1 + level(0)) : 0) +
      (module === 1 ? 0.5 : 0),
    // How fast the shields come back.
    recharge: 1 + 0.2 * level(1),
    saved: level(2) ? 1 + level(2) : 0,
    health: level(3),
    dressings: Number(!!level(2)),
    main: { name: fittings[0][battery].name, damage: [2, 1, 4][battery], time: [8, 3.5, 14][battery] },
    speed: 1 + 0.1 * level(4),
    torpedo: [3, 2, 5][rack] + [0, 1, 1, 2][level(5)],
    ammo: [3, 5, 2][rack],
    reload: [14, 9, 18][rack] - Math.max(0, level(5) - 1),
    drain: [0, 1, 1, 2][level(6)],
    evade: level(7) ? (2 + 2 * level(7)) / 100 : 0,
    shutters: module === 2,
    // How much bad news the first officer keeps off the mess deck.
    calm: level(8) ? 1 + 2 * level(8) : 0,
  }
}
export function postMedics(g: Campaign, t: Tactical, mission = '') {
  brace(g, t, mission)
  const { health: extra, dressings } = bonuses(g.command)
  if (t.medkit) t.meds += dressings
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
export function serviceReport(g: Campaign, win: boolean, hull: number, defense?: DefenseResult, foes = 0, prize = false) {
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
    Math.min(100, before + (win ? 6 : 0) + (defense === 'repelled' ? 4 : 0) - Math.max(0, (win ? 0 : 10) + casualties - effects.calm)),
  )
  if (defense)
    lines.push(
      {
        repelled: 'Boarders repelled. +4 morale.',
        sealed: 'Bulkheads sealed.',
        overrun: 'Boarders sabotaged Kestrel 9.',
      }[defense],
    )
  if (casualties) lines.push(casualties + ' crew lost · ' + c.crew + ' on duty')
  if (win) {
    // Everyone on duty gets the win. After that it's who earned it.
    const merit = departments.map(() => 1)
    if (foes) {
      if (hull >= (100 + g.level.armor * 30) * 0.6) merit[0]++
      if (!casualties) merit[1]++
      if (foes > 1) merit[2]++
      if (prize) merit[4]++
    }
    const due: string[] = []
    merit.forEach((n, dept) => {
      const id = c.heads[dept], was = id >= 0 && (dueRank(c, id) || offered(c, id))
      commend(g, dept, n)
      if (id >= 0 && !was) {
        if (dueRank(c, id)) due.push(officers[id].name + ' is due for ' + grades[c.rank[id] + 1] + '. Command needs your signature.')
        else if (offered(c, id)) due.push('Somebody’s offered ' + officers[id].name + ' a ship. See Command.')
      }
    })
    lines.push(...due)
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
    location: 'Kestrel 9 perimeter',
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

// Yours. Nobody aboard signs this one.
export const seniority = [
  { name: 'Captain', needs: 0, perk: 'Full price, everywhere' },
  { name: 'Senior Captain', needs: 8, perk: 'Station prices −5%' },
  { name: 'Commodore', needs: 16, perk: 'Station prices −10%' },
  { name: 'Rear Admiral', needs: 24, perk: 'Station prices −15%' },
]
// Every promotion lets you decide how things are done aboard. You pick one, and it stays picked.
export type StandingOrder = { id: string; name: string; detail: string; line: string }
export const standing: [StandingOrder, StandingOrder][] = [
  [
    { id: 'nobody', name: 'Nobody waits', detail: 'Everyone else’s clock runs one round longer on a late job, and covering a ship in trouble takes 8 seconds less.', line: 'We go to them first. The rest of it can shout.' },
    { id: 'guns', name: 'Guns first', detail: 'Every ship battle starts with your main battery loaded and one of their shields down.', line: 'If we’re going to be rude, we’ll be rude first.' },
  ],
  [
    { id: 'carry', name: 'Everyone walks out', detail: 'Every Ranger has +3 HP on a job.', line: 'I don’t want to write any more letters.' },
    { id: 'warning', name: 'No warning', detail: 'Every Ranger moves one tile further, on every job.', line: 'You don’t knock on page nine.' },
  ],
  [
    { id: 'road', name: 'The whole road', detail: 'One more ship turns up to every big battle you’ve got friends in.', line: 'Ring everybody. They’ll come.' },
    { id: 'red', name: 'Run her hot', detail: 'Extra reactor power speeds up weapon charging by 10%.', line: 'The red line’s only there to frighten engineers.' },
  ],
]
export const validOrders = (list: unknown) =>
  Array.isArray(list) && list.length <= standing.length && list.every((id, i) => standing[i].some((o) => o.id === id))
export const orderDue = (g: Campaign) => g.orders.length < captainRank(g) ? standing[g.orders.length] : undefined
export function standOrder(g: Campaign, id: string) {
  const order = orderDue(g)?.find((o) => o.id === id)
  if (!order) return
  g.orders.push(id)
  g.log.unshift('Day ' + g.day + '  /  Standing order. ' + order.name + '. “' + order.line + '”')
}
// What Command counts: story jobs twice, and everything else you did about the place.
export const record = (g: Campaign) =>
  2 * g.completed.length + g.roster.rescues + g.frontier.defended + g.patrols + Object.keys(g.contacts.told).length
export const captainRank = (g: Campaign) => seniority.findLastIndex((s) => record(g) >= s.needs)
