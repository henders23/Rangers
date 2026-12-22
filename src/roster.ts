import { refuses } from './conduct.ts'
import { choices, helmets, injuries, paints, trainingDefaults, surgeryCost, treatmentCost, validTraining, visors } from './training.ts'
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
// IDs 0–3 also occur in the original single-slot checkpoints.
export const kit = [
  { name: 'Service suit', description: 'Standard protection', cost: 0 },
  { name: 'Plating', description: '+3 maximum HP', cost: 150 },
  { name: 'Smart sight', description: '+8 aim', cost: 180 },
  { name: 'Jump boots', description: '+1 tile per move', cost: 200 },
  { name: 'Coil booster', description: '+1 damage · −10 aim', cost: 260 },
  { name: 'Long barrel', description: '+1 weapon range', cost: 220 },
  { name: 'Bastion suit', description: '+5 HP · −1 tile per move', cost: 280 },
]
export const equipment = { gear: [0, 1, 3, 6], weapon: [0, 2, 4, 5] }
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
      ...trainingDefaults(),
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
  const specialist = m.path.includes('specialist')
  const trained = (role: string) => Number(specialist && p.role === role)
  return {
    id,
    role: p.role,
    rank: level,
    gear: m.gear,
    weapon: m.weapon,
    paint: m.paint,
    visor: m.visor,
    helmet: m.helmet,
    path: m.path.slice(),
    hp: p.hp + (kits ? 2 : 0) + (m.gear === 1 ? 3 : m.gear === 6 ? 5 : 0) + level +
      2 * Number(m.path.includes('survivor')) - m.scars,
    speed: 3 + Number(p.role === 'Scout') + Number(m.gear === 3) - Number(m.gear === 6) +
      trained('Scout') + Number(m.path.includes('mobility')) - Number(m.injury === 1),
    accuracy: (p.role === 'Marksman' ? 15 : 0) + (m.weapon === 2 ? 8 : m.weapon === 4 ? -10 : 0) +
      level * 4 + trained('Marksman') * 10 + 12 * Number(m.path.includes('targeting')) - 10 * Number(m.injury === 2),
    power: 4 + Number(p.role === 'Gunner') + Number(level === 3) + Number(m.weapon === 4) + trained('Gunner'),
    range: (p.role === 'Marksman' ? 9 : 6) + Number(m.weapon === 5),
  }
}
export function train(g: Campaign, id: number, option: number) {
  const m = g.roster.members[id]
  if (!m?.hired || m.path.length >= rank(m) || ![0, 1].includes(option)) return
  const skill = choices(m.path, m.path.length)[option]
  if (skill) m.path.push(skill)
}
export function retrain(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (m?.hired) m.path = []
}
export function customize(g: Campaign, id: number, part: 'paint' | 'visor' | 'helmet', value: number) {
  const m = g.roster.members[id]
  const options = { paint: paints, visor: visors, helmet: helmets }[part]
  if (m?.hired && Number.isInteger(value) && options?.[value]) m[part] = value
}
export function treat(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (!m?.hired || !m.injury || g.credits < treatmentCost) return
  g.credits -= treatmentCost
  m.injury = 0
}
// New joints, at a price the Patrol won't cover.
export function rebuild(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (!m?.hired || !m.scars || g.credits < surgeryCost) return
  g.credits -= surgeryCost
  m.scars--
  m.returns = Math.max(g.day, m.returns) + 3
  g.log.unshift('Day ' + g.day + '  /  ' + profiles[id].name + ' went under the knife. Back on day ' + m.returns + '.')
}
export function hire(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (!m || m.hired || g.credits < profiles[id].cost || refuses(g.conduct, id)) return
  g.credits -= profiles[id].cost
  m.hired = true
  g.log.unshift('Day ' + g.day + '  /  ' + profiles[id].name + ' signed on for combat pay.')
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
export function equip(g: Campaign, id: number, item: number,
  slot: keyof typeof equipment = item && equipment.weapon.includes(item) ? 'weapon' : 'gear') {
  const m = g.roster.members[id]
  if (!m?.hired || !equipment[slot]?.includes(item)) return
  if (!m.owned.includes(item)) {
    if (kit[item].cost > g.credits) return
    g.credits -= kit[item].cost
    m.owned.push(item)
  }
  m[slot] = item
}
export function rest(g: Campaign) {
  if (!g.roster.members.some((m) => m.returns > g.day)) return
  advance(g)
  g.log.unshift('Day ' + g.day + '  /  Squad rested in port.')
}

// Called once at the end of a ground action, before the campaign advances its day.
// A failed or withdrawn squad still needs medical care but earns no XP.
export const swap = 150
export function settleSquad(g: Campaign, t: Tactical, success: boolean) {
  if (t.drill || t.settled) return []
  t.settled = true
  const lines: { id: number; text: string; kills: number; hurt: string; rank: string; xp: number }[] = []
  for (const u of t.units.filter((unit) => !unit.hostile)) {
    const m = g.roster.members[u.id]
    const before = rank(m)
    const earned = success ? 20 + u.kills * 5 + u.support * 4 : 0
    m.missions++
    m.kills += u.kills
    m.xp += earned
    const days = !u.hp ? 2 : u.hp * 2 <= u.max ? 1 : 0
    // Left on a deck you lost. The other side sends them back, at a price.
    const traded = !success && !u.hp
    if (traded) g.credits = Math.max(0, g.credits - swap)
    // A wound lasts through leave and one subsequent deployment. A fresh
    // wound replaces the old penalty, so recovery never creates a debt spiral.
    if (days) {
      m.returns = g.day + 1 + (traded ? 5 : days)
      m.wounds++
      // In the long war, some of it never heals.
      if (traded && g.hard) m.scars = Math.min(3, m.scars + 1)
      m.injury = days
    } else if (success) m.injury = 0
    const promoted = rank(m) > before
    const line =
      u.name +
      ' · +' +
      earned +
      ' XP' +
      (promoted ? ' · ' + ranks[rank(m)].name + ' · Skill ready' : '') +
      (days ? ' · ' + injuries[days][0] + ' · Leave ' + (traded ? 5 : days) + 'd' + (traded ? ' · Traded back −' + swap + ' CR' : '') : '')
    if (traded && g.hard) g.log.unshift('Day ' + (g.day + 1) + '  /  ' + u.name + ' came back with a permanent injury. ' + m.scars + ' of 3.')
    lines.push({ id: u.id, text: line, kills: u.kills, hurt: days ? injuries[days][0] + ' · ' + (traded ? 5 : days) + ' days off' + (traded ? ' · Traded back for ' + swap + ' CR' : '') : '', rank: promoted ? ranks[rank(m)].name : '', xp: earned })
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
      'Bad air, bad hull, and an engineer stuck on the wrong side of it. Page one, by the book. Reach the gold marker and spend 1 AP to pick them up. Bring the carrier to the green airlock on the left and extract. If the carrier goes down, another Ranger can take over.',
    report:
      'The engineer’s aboard, swearing, which the medic says is a good sign. There’s another call waiting in Squad command. There’s always another call.',
  }
}
export function migrateRoster(r: Roster) {
  if (!Array.isArray(r?.members)) return
  // Permanent injuries came later than the rest of the medical record.
  if (r.members.every((m) => m && Object.hasOwn(m, 'wounds') && !Object.hasOwn(m, 'scars'))) for (const m of r.members) m.scars = 0
  const keys = Object.keys(trainingDefaults())
  // Older checkpoints have none of the new fields. Reject partial records.
  if (r.members.some((m) => !m || keys.some((key) => Object.hasOwn(m, key)))) return
  for (const m of r.members) {
    if (![0, 1, 2, 3].includes(m.gear) || !Array.isArray(m.owned) ||
        m.owned.some((k) => ![0, 1, 2, 3].includes(k))) return
    Object.assign(m, trainingDefaults())
    if (m.gear === 2) {
      m.weapon = 2
      m.gear = 0
    }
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
        validTraining(m, rank(m)) &&
        equipment.gear.includes(m.gear) && equipment.weapon.includes(m.weapon) &&
        m.owned.includes(m.gear) && m.owned.includes(m.weapon) &&
        m.owned.every((k) => nat(k) && !!kit[k]),
    ) &&
    Array.isArray(r.slots) &&
    r.slots.length === 3 &&
    new Set(r.slots).size === 3 &&
    r.slots.every((i) => nat(i) && r.members[i]?.hired)
  )
}
