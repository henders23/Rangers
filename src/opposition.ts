import type { Ship } from './campaign.ts'
import type { Tactical, Unit } from './tactics.ts'

export const factions = ['human', 'veyri', 'machine'] as const
export type Faction = typeof factions[number]
export type Force = Faction | 'security'
export type Body = 'human' | 'veyri' | 'drone' | 'walker'

export const shipForce = (ship: Ship): Faction =>
  ship === 'alien' ? 'veyri' : ship === 'machine' ? 'machine' : 'human'

export function missionForce(id: string, rescues: number): Force {
  if (id.startsWith('lifeline-') && rescues > 0) return factions[(rescues - 1) % factions.length]
  if (['relay', 'signal', 'voices', 'ledger'].includes(id)) return 'machine'
  if (['witness', 'toll', 'errand', 'ninth', 'levy'].includes(id)) return 'human'
  if (id === 'sanctuary') return 'veyri'
  return 'security'
}

function profile(body: Body, speed: number, range: number, power: number, intel: string, accuracy = 0) {
  return { body, speed, range, power, intel, accuracy }
}

const profiles = {
  Hunter: profile('drone', 5, 1, 4, 'Rushes into melee. Suppress to stop its charge.'),
  Marksman: profile('drone', 2, 9, 4, 'Keeps its distance and fires with +10 aim.', 10),
  Sentinel: profile('drone', 3, 6, 3, 'Seeks cover and flanking shots.'),
  Marauder: profile('human', 5, 5, 3, 'Moves around cover for +2 damage on flanking shots.'),
  Captain: profile('human', 3, 6, 3, 'Directs fire. Linked troops gain +15 aim.'),
  Gunner: profile('human', 3, 7, 3, 'Hits shake a Ranger for −15 aim through their next turn.'),
  Blade: profile('veyri', 5, 1, 4, 'Cannot miss in melee. Suppress to stop the charge.'),
  Cantor: profile('veyri', 3, 6, 3, 'Veils linked warriors. Shots from over 3 tiles lose 20 aim.'),
  Seeker: profile('veyri', 3, 8, 3, 'Hunts targets in the open for +1 damage.'),
  Operator: profile('human', 3, 6, 2, 'A conscript on a first posting. Quick to give up.'),
  Titan: profile('walker', 2, 5, 5, 'Armour absorbs 2 damage per shot. Flank, pin or get adjacent to bypass it.'),
  Conductor: profile('drone', 3, 6, 3, 'Repairs one linked machine for up to 2 HP before moving.'),
}
export const formations = {
  human: { name: 'Human raiders', tactic: 'Coordinated fire', ranks: ['Marauder', 'Captain', 'Gunner', 'Marauder'] },
  veyri: { name: 'Veyri renegades', tactic: 'Veil field', ranks: ['Blade', 'Cantor', 'Seeker', 'Blade'] },
  machine: { name: 'Machine legion', tactic: 'Field repair', ranks: ['Titan', 'Conductor', 'Marksman', 'Sentinel'] },
  security: { name: 'Security drones', tactic: 'Perimeter defence', ranks: ['Hunter', 'Marksman', 'Sentinel', 'Hunter'] },
} as const

export function equipEnemy(t: Tactical, u: Unit, slot: number) {
  const ranks = formations[t.force].ranks
  const role = ranks[slot]
  Object.assign(u, profiles[role])
  u.role = role
  u.leader = slot === 1 && t.force !== 'security'
  u.name = role + (t.units.length > 6 && ranks[0] === ranks[3] && role === ranks[0] ? (slot ? ' II' : ' I') : '')
  if (u.body === 'walker' && !t.weakened) {
    u.max += 3
    u.hp = u.max
  }
}

// Half the listening post is children in uniform. Half the Marigold is dockers.
export function staff(t: Tactical) {
  t.units.filter((u) => u.hostile).slice(2, 4).forEach((u, i) => {
    Object.assign(u, profiles.Operator, { role: 'Operator', name: t.green + ' ' + ['I', 'II'][i], max: 6 })
    if (u.hp) u.hp = 6
  })
  // Nobody on the Marigold is a soldier, whatever they’re holding.
  if (t.green === 'Docker') t.units.filter((u) => u.hostile).forEach((u, i) => (u.name = 'Docker ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i]))
}
// Yale, Tally and Vohn share a frame with Juno, AX-4 and Ossa, who don't board in the new campaign.
const doubles = [9, 5, 7]
export function rigId(u: Unit) {
  if (!u.hostile) return doubles[u.id - 12] ?? u.id
  if (u.body === 'human') return u.role === 'Gunner' ? 3 : 0
  if (u.body === 'veyri') return u.role === 'Seeker' ? 1 : 4
  return -1
}
