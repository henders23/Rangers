import { refuses, sway } from './conduct.ts'
import { choices, helmets, injuries, paints, trainingDefaults, surgeryCost, treatmentCost, validTraining, visors } from './training.ts'
import { advance } from './frontier.ts'
import type { Campaign, Mission } from './campaign.ts'
import type { Tactical } from './tactics.ts'
import { uses } from './signature.ts'
import { duties, type Duty } from './quarters.ts'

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
]
export const firstTwelve = 12
// Who they were before, in as few words as they would use.
export const pasts = [
  'Turned a distress call down once, on orders. Hasn’t since.',
  'Knelt at Palisade, and ran. Shoots for the people who were behind the wall.',
  'Buried a brother in this job. Still does the crossword he left.',
  'Stencilled IX-7. A medic’s mind, bolted into a siege frame when they ran short of gunners. It still counts the wounded.',
  'Smuggled medicine through four blockades. Charged for three.',
  'Somebody took its orders out and left the rest running.',
  'Thirty years clearing Patrol mines. She laid most of them.',
  'Champion of a regiment that has asked him never to say so.',
  'A chaplain unit. The faith was discontinued. The chaplain wasn’t.',
  'Broke the customs story from inside the Patrol. It cost her the uniform.',
  'Raider. You took him alive, and he’s still working out why.',
  'Cargo loader, serial 87. Nobody told it what happened to the other 86.',
  'Dock marine. Told to guard a door, and guarded a different one.',
  'Kept the books for both sides of a war. Reported it as a mistake.',
  'Commanded a Krell fleet until there wasn’t one.',
]
// Six more people who might carry a gun for you, once you’ve given them a reason.
type Rumour = { met: (g: Campaign) => boolean; rumour: string; sign: string }
const done = (id: string) => (g: Campaign) => g.completed.includes(id)
export const leads: Record<number, Rumour> = {
  6: { met: done('line'), rumour: 'There’s a bomb disposal officer drinking on her own at Palisade. Hold the line there, and she might look up.',
    sign: 'I’ve got all my fingers. In this trade that’s the whole CV.' },
  7: { met: done('rescue'), rumour: 'There’s a Veyri swordsman at the survey yard who put his blade down in the middle of a job and walked. Finish the survey rescue, and he might want to know who you are.',
    sign: 'I am told your doctor disapproves of killing. Good. Somebody should.' },
  8: { met: done('relay'), rumour: 'A chaplain has been riding the freighters since its church closed. It asks about Relay Seven.',
    sign: 'I have no god to recommend. I can stand in front of you.' },
  9: { met: done('gate'), rumour: 'An officer’s been leaking customs manifests to the ports. She’ll need somewhere to go once the gate’s open.',
    sign: 'They took my rank and left me the radio. That was careless.' },
  10: { met: (g) => g.conduct.prisoners >= 3 || done('voices')(g), rumour: 'There’s a kid in the brig who keeps offering to help. Take three prisoners alive, or wait until the brig’s full.',
    sign: 'You could’ve shot me. I’ve thought about it a lot. You could’ve, though.' },
  11: { met: done('prize'), rumour: 'The Warden’s hold has a loader in it that never stopped working. Take the ship and ask it to.',
    sign: 'LOAD. CARRY. HOLD. WHICH ONE IS THIS.' },
}
export const met = (g: Campaign, id: number) => id < firstTwelve && (!leads[id] || g.roster.members[id].hired || leads[id].met(g))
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
  { name: 'Second', xp: 300 },
]
// A small ship has room for so many officers. Somebody always misses out.
export const posts = [99, 99, 99, 2, 1]
export const pay = [0, 0, 60, 150, 300]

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
export const leadership: Record<Exclude<Lead, ''>, { name: string; detail: string }> = {
  front: { name: 'Leads from the front', detail: 'Everyone else gets 5 aim while they’re standing' },
  care: { name: 'Looks after people', detail: 'Everyone else starts with 2 more HP' },
  plan: { name: 'Thinks ahead', detail: 'Enemy reinforcements arrive a round late' },
  stores: { name: 'Packs for everyone', detail: 'Everyone else carries a second grenade' },
}
export const vacancies = (r: Roster, level: number) => posts[level] - r.members.filter((m) => m.rank === level).length
export const duePromotion = (g: Campaign, id: number) => {
  const m = g.roster.members[id]
  return m.hired && eligible(m) > m.rank && vacancies(g.roster, m.rank + 1) > 0
}
// Anyone with a longer record who watches the post go to somebody else.
export function overlooked(g: Campaign, id: number) {
  const { members } = g.roster, level = members[id].rank + 1
  if (level < 3) return []
  const out = members.flatMap((m, i) => (i !== id && m.hired && m.rank < level && eligible(m) >= level ? [i] : []))
  // Once the last post goes, the next in line feels it too. There's only ever one of those.
  const next = vacancies(g.roster, level) === 1 ? out.toSorted((a, b) => members[b].xp - members[a].xp)[0] : -1
  return out.filter((i) => i === next || members[i].xp > members[id].xp)
}
export function promote(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (!m || !duePromotion(g, id) || g.credits < pay[m.rank + 1]) return
  const passed = overlooked(g, id)
  m.rank++
  g.credits -= pay[m.rank]
  if (m.rank >= 3) sway(g.conduct, id, 1)
  for (const i of passed) sway(g.conduct, i, -1)
  g.log.unshift('Day ' + g.day + '  /  ' + profiles[id].name + (m.rank === 4 ? ' is second in command.' : ' made ' + ranks[m.rank].name.toLowerCase() + '.') +
    (passed.length ? ' ' + passed.map((i) => profiles[i].name).join(' and ') + ' heard about it from somebody else.' : ''))
  return passed
}
// Taking them back is quick. It isn’t forgotten.
export function relieve(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (!m?.hired || m.rank < 3) return
  m.rank = 2
  m.path = m.path.slice(0, 2)
  sway(g.conduct, id, -2)
  g.log.unshift('Day ' + g.day + '  /  ' + profiles[id].name + ' was relieved of command.')
}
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
    level = Math.min(3, rank(m))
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
    paint: m.paint,
    visor: m.visor,
    helmet: m.helmet,
    path: m.path.slice(),
    hp: p.hp + (kits ? 2 : 0) + (m.gear === 1 ? 3 : m.gear === 6 ? 5 : 0) + level +
      2 * Number(m.path.includes('survivor')) - m.scars,
    speed: 3 + Number(p.role === 'Scout' || p.role === 'Duelist') - Number(p.role === 'Loader') + Number(m.gear === 3) - Number(m.gear === 6) +
      trained('Scout') + Number(m.path.includes('mobility')) - Number(m.injury === 1),
    accuracy: (p.role === 'Marksman' ? 15 : 0) + (m.weapon === 2 ? 8 : m.weapon === 4 ? -10 : 0) +
      level * 4 + trained('Marksman') * 10 + 12 * Number(m.path.includes('targeting')) - 10 * Number(m.injury === 2),
    power: 4 + Number(p.role === 'Gunner') + Number(level === 3) + Number(m.weapon === 4) + trained('Gunner'),
    range: (p.role === 'Marksman' ? 9 : p.role === 'Duelist' ? 5 : 6) + Number(m.weapon === 5),
  }
}
export function train(g: Campaign, id: number, option: number) {
  const m = g.roster.members[id]
  if (!m?.hired || m.path.length >= Math.min(3, rank(m)) || ![0, 1].includes(option)) return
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
  if (!m || m.hired || g.credits < profiles[id].cost || refuses(g.conduct, id) || !met(g, id)) return
  g.credits -= profiles[id].cost
  m.hired = true
  // They've been shot at before, just not by your lot. Late hires aren't recruits.
  const crew = g.roster.members.filter((o) => o.hired && o !== m).map((o) => o.xp).sort((a, b) => a - b)
  m.xp = Math.max(m.xp, Math.round(crew[crew.length >> 1] * 0.6))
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
  // Their berth below decks is still theirs when they get back.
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
// Days until everybody's out of the infirmary.
export const bedrest = (g: Campaign) => Math.max(0, ...g.roster.members.map((m) => m.returns - g.day))
export function rest(g: Campaign, days = 1) {
  const n = Math.min(days, bedrest(g))
  if (n < 1) return
  advance(g, n)
  g.log.unshift('Day ' + g.day + '  /  Squad rested in port' + (n > 1 ? ' for ' + n + ' days.' : '.'))
}

// Called once at the end of a ground action, before the campaign advances its day.
// A failed or withdrawn squad still needs medical care but earns no XP.
export const swap = 150
export function settleSquad(g: Campaign, t: Tactical, success: boolean) {
  if (t.drill || t.settled) return []
  t.settled = true
  const lines: { id: number; text: string; kills: number; hurt: string; rank: string; xp: number; medal: string }[] = []
  for (const u of t.units.filter((unit) => !unit.hostile)) {
    const m = g.roster.members[u.id]
    const before = eligible(m), decorated = medals(m).length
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
    lines.push({ id: u.id, text: line, kills: u.kills, hurt: days ? injuries[days][0] + ' · ' + (traded ? '5 days' : days === 1 ? '1 day' : days + ' days') + ' off' + (traded ? ' · Traded back for ' + swap + ' CR' : '') : '', rank: promoted ? ranks[m.rank + 1].name : '', xp: earned, medal })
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
  migrateTraining(r)
  if (r.members.some((m) => !m)) return
  // Rank used to follow experience by itself, and there were six of them.
  for (const m of r.members) {
    m.rank ??= Math.min(3, eligible(m))
    m.duty ??= ''
    m.shift ??= 0
  }
  // The first four are the ship's own, and nobody pays them to stay.
  if (r.members[3]) r.members[3].hired = true
  if ([6, firstTwelve].includes(r.members.length)) r.members.push(...newRoster().members.slice(r.members.length))
}
function migrateTraining(r: Roster) {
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
        (i >= 4 || m.hired) &&
        [m.xp, m.returns, m.missions, m.kills, m.rank, m.shift].every(nat) &&
        m.rank <= eligible(m) && (m.duty === '' || Object.hasOwn(duties, m.duty)) &&
        Array.isArray(m.owned) &&
        m.owned.includes(0) &&
        validTraining(m, Math.min(3, rank(m))) &&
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
