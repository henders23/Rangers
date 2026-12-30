import type { Member } from './roster.ts'
import { teacher } from './recruits.ts'

// Choices in each row depend on the preceding branch. Keep stable IDs in saves.
const specialties = [
  ['Breach drill', '+2 melee damage'],
  ['Deadeye', '+10 aim'],
  ['Field surgery', '+3 HP per repair'],
  ['Heavy fire', '+1 ranged damage'],
  ['Pathfinder', '+1 tile per move'],
  ['Fire control', '+1 overwatch shot'],
  ['Shaped charges', '+2 grenade damage'],
  ['First blood', '+2 melee damage'],
  ['Broad shoulders', 'Shelter costs 20 aim'],
  ['Fire net', 'Fire support gives 18 aim'],
  ['Walking fire', '+2 suppression damage'],
  ['Armour plate', 'Shrugs off 1 more damage'],
  ['Broad shoulders', 'Shelter costs 20 aim'],
  ['Fire net', 'Fire support gives 18 aim'],
  ['First blood', '+2 melee damage'],
]
export const talents = {
  specialist: ['Specialist', 'Improve class skill'],
  survivor: ['Survivor', '+2 maximum HP'],
  crossfire: ['Crossfire', '+2 flanking damage'],
  demolition: ['Demolitions', '+2 grenade damage'],
  mobility: ['Quick step', '+1 tile per move'],
  fortify: ['Entrench', 'Brace adds 15 evasion'],
  momentum: ['Momentum', 'The first kill each job gives the action back'],
  targeting: ['Targeting', '+12 aim'],
  guardian: ['Guardian', '+1 overwatch shot'],
  repair: ['Regeneration', 'Recover 1 HP each round'],
  grit: ['Too stubborn', 'Once a job, a killing hit leaves 1 HP'],
  sharp: ['Dead shot', '+1 ranged damage'],
  headstart: ['First through the door', '3 AP on the first round'],
  plate: ['Thick skin', 'Two hits a round do 1 less damage'],
}
export type Talent = keyof typeof talents
// Experience for each step up. The first three come with a rank, and the last two with the years.
export const steps = [30, 75, 140, 200, 260]
// When they've been out enough to know how they like to work.
export const wayAt = 50
export const grades = ['Rookie', 'Corporal', 'Sergeant', 'Lieutenant', 'Veteran', 'Old hand']
export const learnt = (rank: number, xp: number) => Math.min(3, rank) + (rank > 2 ? steps.slice(3).filter((n) => xp >= n).length : 0)
export function choices(path: Talent[], tier: number): Talent[] {
  if (tier === 0) return ['specialist', 'survivor']
  if (!path[0]) return []
  if (tier === 1) return path[0] === 'specialist' ? ['crossfire', 'demolition'] : ['mobility', 'fortify']
  // The last two are the same for everybody. By now they’ve all been shot at the same amount.
  if (tier === 3) return path[2] ? ['grit', 'sharp'] : []
  if (tier === 4) return path[3] ? ['headstart', 'plate'] : []
  if (tier === 2) return path[0] === 'specialist' ? ['momentum', 'targeting'] : ['guardian', 'repair']
  return []
}
export function talentInfo(id: number, key: Talent) {
  return key === 'specialist' ? specialties[teacher(id)] : talents[key]
}
export const paints = [
  ['Service', 0], ['Solar', 0xf39530], ['Glacier', 0x50b8e9], ['Jade', 0x29b89b],
  ['Crimson', 0xd33c4d], ['Iris', 0xa481ef], ['Ivory', 0xedede4], ['Carbon', 0x383f50],
] as const
export const visors = [
  ['Service', 0], ['Ice', 0x6cfcff], ['Gold', 0xffbb35], ['Lime', 0x9cff55], ['Rose', 0xff5473],
] as const
export const helmets = ['Standard', 'Recon', 'Vanguard']
export const injuries = [
  ['Fit for duty', ''], ['Joint strain', '−1 tile per move'], ['Impact trauma', '−10 aim'],
]
export function trainingDefaults() {
  return { weapon: 0, path: [] as Talent[], paint: 0, visor: 0, helmet: 0, injury: 0, wounds: 0, scars: 0, way: 0 }
}
export function validTraining(m: Member, level: number) {
  const validIndex = (n: number, list: readonly unknown[]) => Number.isInteger(n) && n >= 0 && n < list.length
  return validIndex(m.paint, paints) && validIndex(m.visor, visors) && validIndex(m.helmet, helmets) &&
    validIndex(m.injury, injuries) && validIndex(m.scars, [0, 0, 0, 0]) && Number.isSafeInteger(m.wounds) && m.wounds >= 0 &&
    validIndex(m.way, [0, 0, 0]) &&
    Array.isArray(m.path) && m.path.length <= level &&
    m.path.every((key, i) => choices(m.path, i).includes(key))
}
