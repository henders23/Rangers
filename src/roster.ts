import { choices, injuries, trainingDefaults, validTraining, learnt, wayAt } from './training.ts'
import type { Campaign } from './campaign.ts'
import type { Tactical } from './tactics.ts'
import { uses } from './signature.ts'
import { duties, type Duty } from './quarters.ts'
import { firstRecruit, nameNow, recruits, trades } from './recruits.ts'

export const profiles = [
  {
    name: 'Brack',
    role: 'Assault',
    origin: 'Human',
    skill: 'Deal 2 extra damage within three tiles.',
    hp: 10,
    cost: 0, lead: 'front' as Lead,
  },
  {
    name: 'Hask',
    role: 'Marksman',
    origin: 'Veyri',
    skill: 'Shoot up to nine tiles away with +15% accuracy.',
    hp: 8,
    cost: 0, lead: 'plan' as Lead,
  },
  {
    name: 'Teller',
    role: 'Medic',
    origin: 'Human',
    skill: 'Restore 5 HP to the weakest standing ally once per round.',
    hp: 9,
    cost: 0, lead: 'care' as Lead,
  },
  {
    name: 'Grist',
    role: 'Gunner',
    origin: 'Synthetic',
    skill: 'Heavy rounds deal 1 extra damage on every hit.',
    hp: 11,
    cost: 0, lead: 'front' as Lead,
  },
  {
    name: 'Sira',
    role: 'Scout',
    origin: 'Veyri',
    skill: 'Move one extra tile per action and ignore cover penalties.',
    hp: 8,
    cost: 300, lead: 'plan' as Lead,
  },
  {
    name: 'AX-4',
    role: 'Sentry',
    origin: 'Synthetic',
    skill: 'Take two reaction shots on overwatch instead of one.',
    hp: 10,
    cost: 400, lead: 'front' as Lead,
  },
  {
    name: 'Dutch',
    role: 'Sapper',
    origin: 'Human',
    skill: 'Carry two grenades. Each deals 1 extra damage.',
    hp: 10,
    cost: 320, lead: 'stores' as Lead,
  },
  {
    name: 'Ossa',
    role: 'Duelist',
    origin: 'Veyri',
    skill: 'Strike for 8 in melee and move one extra tile. A melee kill costs no action.',
    hp: 9,
    cost: 340, lead: 'front' as Lead,
  },
  {
    name: 'Psalm',
    role: 'Shield',
    origin: 'Synthetic',
    skill: 'Start every round braced. Enemies lose 10 aim against anyone alongside.',
    hp: 11,
    cost: 380, lead: 'care' as Lead,
  },
  {
    name: 'Juno',
    role: 'Signals',
    origin: 'Human',
    skill: 'Everyone else within four tiles gets 10 aim.',
    hp: 8,
    cost: 340, lead: 'plan' as Lead,
  },
  {
    name: 'Moth',
    role: 'Suppressor',
    origin: 'Human',
    skill: 'Suppressive fire also deals 2 damage.',
    hp: 9,
    cost: 280, lead: 'stores' as Lead,
  },
  {
    name: 'Mule',
    role: 'Loader',
    origin: 'Synthetic',
    skill: 'Every hit does 1 less damage. Slow, and very hard to put down.',
    hp: 14,
    cost: 420, lead: 'care' as Lead,
  },
  // They come aboard in Act 2 of the new campaign. The old one never meets them.
  {
    name: 'Yale',
    role: 'Shield',
    origin: 'Human',
    skill: 'Start every round braced. Enemies lose 10 aim against anyone alongside.',
    hp: 10,
    cost: 0, lead: 'care' as Lead,
  },
  {
    name: 'Tally',
    role: 'Signals',
    origin: 'Synthetic',
    skill: 'Everyone else within four tiles gets 10 aim.',
    hp: 8,
    cost: 0, lead: 'plan' as Lead,
  },
  {
    name: 'Vohn',
    role: 'Duelist',
    origin: 'Veyri',
    skill: 'Strike for 8 in melee and move one extra tile. A melee kill costs no action.',
    hp: 10,
    cost: 0, lead: 'front' as Lead,
  },
  // Everybody after that is for hire.
  ...recruits.map(({ from, trade }, i) => ({
    get name() { return nameNow(firstRecruit + i) },
    role: trades[trade].role,
    origin: { Human: 'Human', Krell: 'Veyri', Synth: 'Synthetic' }[from],
    skill: trades[trade].does + '.',
    hp: trades[trade].hp + Number(from === 'Synth'),
    cost: trades[trade].cost, lead: 'front' as Lead,
  })),
]
export const firstTwelve = 12
// IDs 0–3 also occur in the original single-slot checkpoints.
export const kit = [
  { name: 'Service suit', description: 'Standard protection', cost: 0 },
  { name: 'Plating', description: '+3 maximum HP', cost: 150 },
  { name: 'Smart sight', description: '+8 aim', cost: 180 },
  { name: 'Jump boots', description: '+1 tile per move', cost: 200 },
  { name: 'Coil booster', description: '+1 damage · −10 aim', cost: 260 },
  { name: 'Long barrel', description: '+1 weapon range', cost: 220 },
  { name: 'Bastion suit', description: '+5 HP · −1 tile per move', cost: 280 },
  // Guns. What each does to the numbers is in `guns` below.
  { name: 'Breacher shotgun', description: '+2 damage · −2 weapon range', cost: 280 },
  { name: 'Long rifle', description: '+2 weapon range · +5 aim · −1 tile per move', cost: 300 },
  { name: 'Pulse carbine', description: '+1 tile per move · +5 aim · −1 weapon range', cost: 220 },
  { name: 'Rotary cannon', description: '+2 damage · −10 aim · −1 tile per move', cost: 380 },
  { name: 'Rivet gun', description: 'Cover doesn’t help them · −1 weapon range', cost: 450 },
  { name: 'Pipe repeater', description: 'Suppressing also does 2 damage · −5 aim', cost: 300 },
  { name: 'Marine rifle', description: '+1 damage · +5 aim', cost: 480 },
  { name: 'Krell hook gun', description: '+3 melee damage · +1 damage · −2 weapon range', cost: 340 },
  // Attachments.
  { name: 'Foregrip', description: 'One more shot on overwatch', cost: 240 },
  { name: 'Bayonet', description: '+3 melee damage', cost: 140 },
  // Armour.
  { name: 'Krell shell', description: '+2 maximum HP · First two hits each round do 1 less', cost: 420 },
  { name: 'Ragged cloak', description: 'Enemies lose 10 aim against them', cost: 260 },
  { name: 'Dressing harness', description: 'One more dressing for the squad', cost: 160 },
  { name: 'Bandolier', description: 'One more grenade', cost: 200 },
  { name: 'Riot shield', description: 'Starts every round braced · −1 tile per move', cost: 260 },
  // Grenades. What they do when they land is in blast.ts.
  { name: 'Breaching charge', description: '6 damage, thrown 3 tiles', cost: 180 },
  { name: 'Shock grenade', description: '2 damage, and pins the enemies it hits', cost: 200 },
  { name: 'Smoke grenade', description: 'Braces your own people. Nobody’s hurt', cost: 150 },
  { name: 'Patch gas', description: 'Heals your own people 3', cost: 240 },
  { name: 'Marker flare', description: '1 damage. The next hit on each enemy does 2 more', cost: 170 },
]
// These numbers are part of the save format. Add new things at the end.
export const item = {
  shotgun: 7, long: 8, carbine: 9, rotary: 10, rivet: 11, repeater: 12, marine: 13, hook: 14, grip: 15, bayonet: 16,
  shell: 17, cloak: 18, harness: 19, bandolier: 20, shield: 21, charge: 22, shock: 23, smoke: 24, gas: 25, flare: 26,
}
export const equipment = {
  gun: [0, 7, 8, 9, 10, 11, 12, 13, 14],
  weapon: [0, 2, 4, 5, 15, 16],
  gear: [0, 1, 3, 6, 17, 18, 19, 20, 21],
  nade: [0, 22, 23, 24, 25, 26],
}
export type Slot = keyof typeof equipment
export const slots = Object.keys(equipment) as Slot[]
export const slotOf = (n: number) => slots.find((s) => n && equipment[s].includes(n)) ?? 'gear'
// What a gun changes about whoever's carrying it.
const guns: Record<number, { power?: number; range?: number; aim?: number; speed?: number }> = {
  [item.shotgun]: { power: 2, range: -2 }, [item.long]: { range: 2, aim: 5, speed: -1 }, [item.carbine]: { speed: 1, aim: 5, range: -1 },
  [item.rotary]: { power: 2, aim: -10, speed: -1 }, [item.rivet]: { range: -1 }, [item.repeater]: { aim: -5 },
  [item.marine]: { power: 1, aim: 5 }, [item.hook]: { power: 1, range: -2 },
}
export const ranks = [
  { name: 'Rookie', xp: 0 },
  { name: 'Corporal', xp: 30 },
  { name: 'Sergeant', xp: 75 },
  { name: 'Lieutenant', xp: 140 },
  { name: 'Second', xp: 300 },
]

export function newRoster() {
  return {
    slots: [0, 1, 3],
    rescues: 0,
    members: profiles.map((_, i) => ({
      ...trainingDefaults(),
      hired: i < 4,
      xp: 0,
      returns: 0,
      owned: [0],
      gear: 0,
      gun: 0,
      nade: 0,
      missions: 0,
      kills: 0,
      rank: 0,
      duty: '' as Duty,
      shift: 0,
    })),
  }
}
export type Roster = ReturnType<typeof newRoster>
export type Member = Roster['members'][number]
export const rank = (m: Member) => m.rank
// What the service record says they could be. The stripes are yours to give.
export const eligible = (m: Member) => ranks.findLastIndex((r) => m.xp >= r.xp)
// What each of them is like in charge. The Second’s way of doing it covers the whole team.
export type Lead = '' | 'front' | 'care' | 'plan' | 'stores'
const ribbons: [name: string, why: string, won: (m: Member) => boolean][] = [
  ['Deck Ribbon', 'Five sorties', (m) => m.missions >= 5],
  ['Long Watch', 'Fifteen sorties', (m) => m.missions >= 15],
  ['Steady Hand', 'Ten kills', (m) => m.kills >= 10],
  ['Black Ribbon', 'Twenty-five kills. Nobody wears it to dinner', (m) => m.kills >= 25],
  ['Wound Stripe', 'Hurt, and came back', (m) => m.wounds >= 1],
  ['Stubborn Bastard', 'Hurt four times, and came back', (m) => m.wounds >= 4],
]
export const medals = (m: Member) => ribbons.filter(([, , won]) => won(m)).map(([name, why]) => [name, why] as const)
export const recovery = (g: Campaign, id: number) => Math.max(0, g.roster.members[id].returns - g.day)
export const ready = (g: Campaign) => g.roster.slots.every((id) => !recovery(g, id))
export function stats(r: Roster, id: number, kits: boolean) {
  const m = r.members[id],
    p = profiles[id],
    level = Math.min(3, rank(m)),
    gun = guns[m.gun] ?? {}
  const specialist = m.path.includes('specialist')
  const trained = (role: string) => Number(specialist && p.role === role)
  return {
    id,
    role: p.role,
    rank: rank(m),
    seasoned: Math.min(3, eligible(m)),
    ace: uses(rank(m), m.xp),
    lead: rank(m) === 4 ? p.lead : '' as Lead,
    gear: m.gear,
    weapon: m.weapon,
    gun: m.gun,
    nade: m.nade,
    paint: m.paint,
    visor: m.visor,
    helmet: m.helmet,
    path: m.path.slice(),
    way: m.way,
    hp: p.hp + (kits ? 2 : 0) + (m.gear === 1 ? 3 : m.gear === 6 ? 5 : m.gear === item.shell ? 2 : 0) + level +
      2 * Number(m.path.includes('survivor')) - m.scars,
    speed: Math.max(1, 3 + Number(p.role === 'Scout' || p.role === 'Duelist') - Number(p.role === 'Loader') + Number(m.gear === 3) - Number(m.gear === 6 || m.gear === item.shield) + (gun.speed ?? 0) +
      trained('Scout') + Number(m.path.includes('mobility')) - Number(m.injury === 1)),
    accuracy: (p.role === 'Marksman' ? 15 : 0) + (m.weapon === 2 ? 8 : m.weapon === 4 ? -10 : 0) + (gun.aim ?? 0) +
      level * 4 + trained('Marksman') * 10 + 12 * Number(m.path.includes('targeting')) - 10 * Number(m.injury === 2),
    power: 4 + Number(p.role === 'Gunner') + Number(level === 3) + Number(m.path.includes('sharp')) + Number(m.weapon === 4) + (gun.power ?? 0) + trained('Gunner'),
    range: (p.role === 'Marksman' ? 9 : p.role === 'Duelist' ? 5 : 6) + Number(m.weapon === 5) + (gun.range ?? 0),
  }
}
export function train(g: Campaign, id: number, option: number) {
  const m = g.roster.members[id]
  if (!m?.hired || m.path.length >= learnt(m.rank, m.xp) || ![0, 1].includes(option)) return
  const skill = choices(m.path, m.path.length)[option]
  if (skill) m.path.push(skill)
}
export function retrain(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (m?.hired) Object.assign(m, { path: [], way: 0 })
}
// How they like to work. It doesn't wait for a stripe.
export const unset = (m: Member) => !m.way && m.xp >= wayAt
export function settle(g: Campaign, id: number, way: number) {
  const m = g.roster.members[id]
  if (m?.hired && unset(m) && [1, 2].includes(way)) m.way = way
}
export function equip(g: Campaign, id: number, item: number,
  slot: Slot = slotOf(item), price = kit[item]?.cost) {
  const m = g.roster.members[id]
  if (!m?.hired || !equipment[slot]?.includes(item)) return
  if (!m.owned.includes(item)) {
    if (price > g.credits) return
    g.credits -= price
    m.owned.push(item)
  }
  m[slot] = item
}

// Called once at the end of a ground action, before the campaign advances its day.
// A failed or withdrawn squad still needs medical care but earns no XP.
export const swap = 150
export function settleSquad(g: Campaign, t: Tactical, success: boolean) {
  if (t.drill || t.settled) return []
  t.settled = true
  const lines: { id: number; text: string; kills: number; hurt: string; rank: string; xp: number; medal: string; wound: number }[] = []
  for (const u of t.units.filter((unit) => !unit.hostile && !unit.held)) {
    const m = g.roster.members[u.id]
    const before = eligible(m), decorated = medals(m).length
    // You learn something from losing, but only if you were doing something at the time.
    const earned = success ? 20 + u.kills * 5 + u.support * 4 : Math.min(10, Math.max(0, u.kills - 1) * 5)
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
      if (traded && g.hard) m.scars = Math.max(m.scars, 1)
      m.injury = days
    } else if (success) m.injury = 0
    // Eligible is not the same as promoted. That part is the captain’s.
    const promoted = eligible(m) > before && eligible(m) > m.rank
    const medal = medals(m).slice(decorated).map(([name]) => name).join(' · ')
    const line =
      u.name +
      ' · +' +
      earned +
      ' XP' +
      (promoted ? ' · Due for promotion to ' + ranks[m.rank + 1].name : '') +
      (days ? ' · ' + injuries[days][0] + ' · Leave ' + (traded ? 5 : days) + 'd' + (traded ? ' · Traded back −' + swap + ' CR' : '') : '')
    if (traded && g.hard) g.log.unshift('Day ' + (g.day + 1) + '  /  ' + u.name + ' came back with a permanent injury.')
    lines.push({ id: u.id, text: line, kills: u.kills, hurt: days ? injuries[days][0] + ' · ' + (traded ? '5 days' : days === 1 ? '1 day' : days + ' days') + ' off' + (traded ? ' · Traded back for ' + swap + ' CR' : '') : '', rank: promoted ? ranks[m.rank + 1].name : '', xp: earned, medal, wound: days })
    if (days || promoted) g.log.unshift('Day ' + (g.day + 1) + '  /  ' + line)
  }
  return lines
}
export function migrateRoster(r: Roster, founding = false) {
  if (!Array.isArray(r?.members)) return
  migrateTraining(r)
  if (r.members.some((m) => !m)) return
  // Rank used to follow experience by itself, and there were six of them.
  for (const m of r.members) {
    m.rank ??= Math.min(3, eligible(m))
    m.duty ??= ''
    m.shift ??= 0
    m.gun ??= 0
    m.nade ??= 0
  }
  // The first four are the ship's own, and nobody pays them to stay.
  if (!founding && r.members[3]) r.members[3].hired = true
  // Six at first, then twelve, then fifteen, and now everybody who's for hire.
  if ([6, firstTwelve].includes(r.members.length) || r.members.length >= firstRecruit) r.members.push(...newRoster().members.slice(r.members.length))
}
function migrateTraining(r: Roster) {
  // Permanent injuries came later than the rest of the medical record.
  if (r.members.every((m) => m && Object.hasOwn(m, 'wounds') && !Object.hasOwn(m, 'scars'))) for (const m of r.members) m.scars = 0
  // And how they like to work came later still.
  if (r.members.every((m) => m && Object.hasOwn(m, 'wounds') && !Object.hasOwn(m, 'way'))) for (const m of r.members) m.way = 0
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
// The first four sign on together, so only a death takes one of them off the books.
export function validRoster(r: Roster, founders?: number[], lost: readonly number[] = []) {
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
        (founders ? m.hired === founders.includes(i) : i >= 4 || m.hired || lost.includes(i)) &&
        [m.xp, m.returns, m.missions, m.kills, m.rank, m.shift].every(nat) &&
        m.rank <= eligible(m) && (m.duty === '' || Object.hasOwn(duties, m.duty)) &&
        Array.isArray(m.owned) &&
        m.owned.includes(0) &&
        validTraining(m, learnt(m.rank, m.xp)) &&
        slots.every((s) => equipment[s].includes(m[s]) && m.owned.includes(m[s])) &&
        m.owned.every((k) => nat(k) && !!kit[k]),
    ) &&
    Array.isArray(r.slots) &&
    (founders ? r.slots.length === Math.min(3, founders.length) : lost.length ? r.slots.length >= 1 && r.slots.length <= 3 : r.slots.length === 3) &&
    new Set(r.slots).size === r.slots.length &&
    r.slots.every((i) => nat(i) && r.members[i]?.hired)
  )
}
