import type { Look } from './pictures.ts'

// A hull determines the regular firing pattern. Faction specials run independently.
export const counters = {
  Corvette: 'Fast, light guns. Evades every third rail shot. Jam the reactor to pin her down.',
  Frigate: 'Pairs a shield strike with a quick follow-up on Weapons. Jam the bridge to split the pair.',
  Destroyer: 'Rapid fire on Weapons. Silence her guns before the heavy salvo.',
  Battleship: 'Slow, heavy salvos. Powered armour absorbs 5 hull damage from rail shots. Use missiles or jam the reactor.',
  Carrier: 'Fighters target shields and bombers target the reactor. Jam the bridge to ground both wings and weaken her attacks.',
  Dreadnought: 'A second battery opens fire at half hull. At a quarter both accelerate. Jam the bridge to stop the crossfire.',
}
export type Role = keyof typeof counters
export type Doctrine = { role: Role; rounds: number; rails: number }
const roles: Record<Look, Role | undefined> = {
  'krell-ironclad': 'Battleship', 'krell-blood-fang': 'Destroyer', 'krell-dread-fortress': 'Dreadnought',
  'directorate-picket': 'Destroyer', 'directorate-cruiser': 'Battleship',
  'synth-hauler': 'Frigate', 'synth-salvager': 'Frigate', 'synth-harrower': 'Carrier',
  'architect-scout': 'Corvette', 'architect-reaper': 'Dreadnought',
  'defence-satellite': undefined, 'harvester-pylon': undefined, 'harvester-core': undefined,
}
export function doctrine(model: string, look?: Look): Doctrine | undefined {
  const role = look ? roles[look] : model === 'raider' ? 'Corvette' : model === 'machine' ? 'Frigate' : 'Destroyer'
  if (role) return {role, rounds:0, rails:0}
}
function phase(fraction: number) {
  return fraction <= 0.25 ? 3 : fraction <= 0.5 ? 2 : 1
}
export function interval(plan: Doctrine | undefined, fraction: number, bridge: boolean, heavy: boolean) {
  switch (plan?.role) {
    case 'Corvette': return heavy ? 1 : 0.78
    case 'Frigate': return !heavy && bridge && plan.rounds % 2 ? 0.62 : 1.18
    case 'Destroyer': return heavy ? 1 : 0.9
    case 'Battleship': return 1.25
    case 'Dreadnought':
      if (!bridge || phase(fraction) === 1) return 1
      return (phase(fraction) === 3 ? 0.9 : 1) * (plan.rounds % 2 ? 0.65 : 1.25)
    default: return 1
  }
}
export function aimRoom(plan: Doctrine | undefined, fraction: number, bridge: boolean, heavy: boolean) {
  if (!bridge) return
  switch (plan?.role) {
    case 'Frigate': return plan.rounds % 2 ? 0 : 1
    case 'Destroyer': return 0
    case 'Carrier': return heavy ? 2 : 1
    case 'Dreadnought': return fraction <= 0.5 ? (plan.rounds % 2 ? 2 : 1) : undefined
  }
}
export function force(plan: Doctrine | undefined, bridge: boolean, heavy: boolean, base: number) {
  switch (plan?.role) {
    case 'Corvette': return Math.max(1, base-1)
    case 'Carrier': return bridge ? base : Math.max(1,base-(heavy ? 2 : 1))
    case 'Battleship': return base + (heavy ? 2 : 0)
    default: return base
  }
}
export function evadeRail(plan: Doctrine | undefined, reactor: boolean) {
  if (plan?.role !== 'Corvette') return false
  plan.rails++
  return reactor && plan.rails % 3 === 0
}
export function plating(plan: Doctrine | undefined, reactor: boolean) {
  return plan?.role === 'Battleship' && reactor ? 1 : 0
}
export function formation(plan: Doctrine | undefined, fraction: number, bridge: boolean, heavy: boolean) {
  if (!bridge) return
  if (plan?.role === 'Carrier') return heavy ? 'Bombers' : 'Fighters'
  if (plan?.role === 'Dreadnought' && fraction <= 0.5) return plan.rounds % 2 ? 'Starboard' : 'Port'
}
export function readout(plan: Doctrine, fraction: number, bridge: boolean, reactor: boolean, heavy: boolean) {
  switch (plan.role) {
    case 'Corvette': return !reactor ? 'Pinned' : plan.rails % 3 === 2 ? 'Evading next rail' : 'Evasive'
    case 'Frigate': return !bridge ? 'Unlinked' : plan.rounds % 2 ? 'Follow-up' : 'Shield strike'
    case 'Destroyer': return bridge ? 'Hunting guns' : 'Blind fire'
    case 'Battleship': return reactor ? 'Armour active' : 'Armour down'
    case 'Carrier': return formation(plan, fraction, bridge, heavy) ?? 'Grounded'
    case 'Dreadnought': return !bridge ? 'Single battery' : ['','Main battery','Crossfire','Overload'][phase(fraction)]
  }
}
