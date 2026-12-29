import { brace } from './conduct.ts'
import type { Campaign, Mission } from './campaign.ts'
import type { Tactical } from './tactics.ts'

export const departments = ['Engineering', 'Medical', 'Weapons', 'Science', 'First officer']
export const grades = ['Ensign', 'Lieutenant', 'Lt Commander', 'Commander']
// What they used to be. Nobody loses a stripe because the rules changed.
const earlier = [0, 3, 8, 16]
export const officers = [
  {
    name: 'Rafael Munoz',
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
export const hasBoarders = (m: Mission) =>
  m.id.startsWith('watch-') ||
  m.id.startsWith('free-') ||
  (m.id.startsWith('patrol-') && m.enemies.includes('raider'))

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
