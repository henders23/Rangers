import { advance } from './frontier.ts'
import type { Campaign, Mission } from './campaign.ts'
import type { Tactical } from './tactics.ts'

export const profiles = [
  {
    name: 'Vale',
    role: 'Assault',
    origin: 'Human',
    skill: 'Deal 2 extra damage within three tiles.',
    hp: 10,
    cost: 0,
  },
  {
    name: 'Kesh',
    role: 'Marksman',
    origin: 'Veyri',
    skill: 'Shoot up to nine tiles away with +15% accuracy.',
    hp: 8,
    cost: 0,
  },
  {
    name: 'IX-7',
    role: 'Medic',
    origin: 'Synthetic',
    skill: 'Restore 5 HP to the weakest standing ally once per round.',
    hp: 9,
    cost: 0,
  },
  {
    name: 'Rook',
    role: 'Gunner',
    origin: 'Human',
    skill: 'Heavy rounds deal 1 extra damage on every hit.',
    hp: 11,
    cost: 360,
  },
  {
    name: 'Sira',
    role: 'Scout',
    origin: 'Veyri',
    skill: 'Move one extra tile per action and ignore cover penalties.',
    hp: 8,
    cost: 300,
  },
  {
    name: 'AX-4',
    role: 'Sentry',
    origin: 'Synthetic',
    skill: 'Take two reaction shots on overwatch instead of one.',
    hp: 10,
    cost: 400,
  },
]
export const kit = [
  { name: 'Standard', description: 'Service rifle and light armor', cost: 0 },
  { name: 'Plating', description: '+3 maximum HP', cost: 150 },
  { name: 'Smart sight', description: '+12% accuracy', cost: 180 },
  { name: 'Jump boots', description: '+1 tile per move', cost: 200 },
]
export const ranks = [
  { name: 'Rookie', xp: 0 },
  { name: 'Corporal', xp: 40 },
  { name: 'Sergeant', xp: 100 },
  { name: 'Lieutenant', xp: 180 },
]
export function newRoster() {
  return {
    slots: [0, 1, 2],
    rescues: 0,
    members: profiles.map((_, i) => ({
      hired: i < 3,
      xp: 0,
      returns: 0,
      owned: [0],
      gear: 0,
      missions: 0,
      kills: 0,
    })),
  }
}
export type Roster = ReturnType<typeof newRoster>
export type Member = Roster['members'][number]
export const rank = (m: Member) => ranks.findLastIndex((r) => m.xp >= r.xp)
export const recovery = (g: Campaign, id: number) => Math.max(0, g.roster.members[id].returns - g.day)
export const ready = (g: Campaign) => g.roster.slots.every((id) => !recovery(g, id))
export function stats(r: Roster, id: number, kits: boolean) {
  const m = r.members[id],
    p = profiles[id],
    level = rank(m)
  return {
    id,
    role: p.role,
    hp: p.hp + (kits ? 2 : 0) + (m.gear === 1 ? 3 : 0) + level,
    speed: 3 + Number(p.role === 'Scout') + Number(m.gear === 3),
    accuracy: (p.role === 'Marksman' ? 15 : 0) + (m.gear === 2 ? 12 : 0) + level * 4,
    power: 4 + Number(p.role === 'Gunner') + Number(level === 3),
    range: p.role === 'Marksman' ? 9 : 6,
  }
}
export function hire(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (!m || m.hired || g.credits < profiles[id].cost) return
  g.credits -= profiles[id].cost
  m.hired = true
  g.log.unshift('Day ' + g.day + '  /  ' + profiles[id].name + ' joined the Rangers.')
}
export function assignRanger(g: Campaign, id: number, slot: number) {
  const { slots, members } = g.roster
  if (
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= 3 ||
    !members[id]?.hired ||
    recovery(g, id) ||
    slots.includes(id)
  )
    return
  slots[slot] = id
}
export function equip(g: Campaign, id: number, item: number) {
  const m = g.roster.members[id]
  if (!m?.hired || !kit[item]) return
  if (!m.owned.includes(item)) {
    if (kit[item].cost > g.credits) return
    g.credits -= kit[item].cost
    m.owned.push(item)
  }
  m.gear = item
}
export function rest(g: Campaign) {
  if (!g.roster.members.some((m) => m.returns > g.day)) return
  advance(g)
  g.log.unshift('Day ' + g.day + '  /  Squad rested in port.')
}

// Called once at the end of a ground action, before the campaign advances its day.
// A failed or withdrawn squad still needs medical care but earns no XP.
export function settleSquad(g: Campaign, t: Tactical, success: boolean) {
  if (t.settled) return []
  t.settled = true
  const lines: string[] = []
  for (const u of t.units.filter((unit) => !unit.hostile)) {
    const m = g.roster.members[u.id]
    const before = rank(m)
    const earned = success ? 30 + u.kills * 10 + u.support * 5 : 0
    m.missions++
    m.kills += u.kills
    m.xp += earned
    const days = !u.hp ? 2 : u.hp * 2 <= u.max ? 1 : 0
    if (days) m.returns = g.day + 1 + days
    const promoted = rank(m) > before
    const line =
      u.name +
      ' · +' +
      earned +
      ' XP' +
      (promoted ? ' · ' + ranks[rank(m)].name : '') +
      (days ? ' · Injured ' + days + 'd' : '')
    lines.push(line)
    if (days || promoted) g.log.unshift('Day ' + (g.day + 1) + '  /  ' + line)
  }
  return lines
}
export function lifeline(g: Campaign): Mission {
  return {
    id: 'lifeline-' + g.roster.rescues,
    port: g.port,
    story: 0,
    title: 'Lifeline',
    location: 'Dry Dock Nine',
    enemies: [],
    reward: 350,
    briefing:
      'An engineer is trapped on a damaged freighter. Reach the gold marker and spend 1 AP to pick them up. Bring the carrier to the green airlock on the left and extract. If the carrier goes down, another Ranger can take over.',
    report: 'The engineer is back aboard Vanguard. Another distress call is available from Squad command.',
  }
}
export function validRoster(r: Roster) {
  const nat = (v: number) => Number.isSafeInteger(v) && v >= 0
  return (
    r &&
    nat(r.rescues) &&
    Array.isArray(r.members) &&
    r.members.length === profiles.length &&
    r.members.every(
      (m, i) =>
        m &&
        typeof m.hired === 'boolean' &&
        (i >= 3 || m.hired) &&
        [m.xp, m.returns, m.missions, m.kills].every(nat) &&
        Array.isArray(m.owned) &&
        m.owned.includes(0) &&
        m.owned.includes(m.gear) &&
        m.owned.every((k) => nat(k) && !!kit[k]),
    ) &&
    Array.isArray(r.slots) &&
    r.slots.length === 3 &&
    new Set(r.slots).size === 3 &&
    r.slots.every((i) => nat(i) && r.members[i]?.hired)
  )
}
