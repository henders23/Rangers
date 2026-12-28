import { railDelay, splitAt } from './weight.ts'
import type { Event } from './combat.ts'

// Keep the demo's recording list and campaign preloads in step.
export const hullEffects = [
  'shield-hit', 'shield-drop', 'hull-slug', 'hull-salvo', 'hull-torpedo', 'hull-inside', 'hull-shred', 'hull-spall',
  'hull-buckle', 'hull-arc', 'hull-barrier', 'hull-ignition', 'hull-broadside',
] as const
export const shipEffects = ['click', 'railgun', 'ricochet', 'wreck', 'collapse', ...hullEffects] as const
export type Perspective = 'kestrel' | 'wing' | 'distant'
type Cue = {
  name: (typeof shipEffects)[number]
  gain: number
  rate: number
  delay: number
  offset: number
  pan: number
}

// Delays here are offsets within a hit, in real seconds. The simulation delivers
// contact separately, so changing speed or pausing never predicts a hit early.
export function shipCues({ shot, type, disabled, breach, shield, text }: Event, view: Perspective = 'kestrel') {
  const { enemy, slot } = shot
  const pan = (enemy === (type === 'impact') ? -1 : 1) * 0.37
  const aboard = enemy && view === 'kestrel'
  const distance = view === 'distant' ? 0.44 : view === 'wing' || shot.friend !== undefined ? 0.73 : 1
  const cues: Cue[] = []
  function add(name: Cue['name'], gain: number, rate = 1, delay = 0, position = pan, offset = 0) {
    cues.push({ name, gain: gain * distance, rate, delay, offset, pan: position })
  }

  if (text === 'Destroyed') {
    // The fatal shot has its own impact. Let it cut through the first
    // ruptures, then align the main detonation with the hull splitting.
    add('wreck', 0.56, 1.04, 0.08, pan * 0.45)
    add('hull-buckle', 0.52, 0.69, 0.56)
    add('hull-salvo', 0.55, 0.78, 1.12)
    add('hull-torpedo', 1.08, 0.74, splitAt)
    add('collapse', 0.85, 0.66, splitAt + 0.1)
    add('hull-shred', 0.29, 0.55, splitAt + 0.56, -pan * 0.45)
    add('hull-spall', 0.66, 0.71, splitAt + 1.18, pan * 1.4)
  } else if (type === 'shot') {
    const launch = ['railgun', 'hull-broadside', 'hull-ignition', 'hull-arc'] as const
    const rate = [0.66, 0.92, 0.84, 1.13][slot]
    // The ignition recording has 120 ms of lead-in. Leave its attack just after launch.
    const level = [0.72, 0.86, 0.76, 0.38][slot]
    add(launch[slot], level * (enemy ? 0.8 : 1), rate * (enemy ? 0.9 : 1), slot === 0 ? railDelay : 0, pan, slot === 2 ? 0.105 : 0)
    if (slot === 1) add('hull-broadside', 0.37, 0.77, 0.19, pan * 1.2)
    if (slot === 2) add('hull-ignition', 0.36, 1.14, 0.2, pan * 0.5)
  } else if (shot.miss) {
    add('ricochet', 0.31, 0.67)
  } else if (shield && !breach) {
    add('shield-hit', 0.62)
    if (disabled) add('hull-arc', 0.43, 0.76, 0.065)
  } else if (slot === 3) {
    // Ion fire can knock a room offline through shields without piercing it.
    add('hull-barrier', 0.45, 1.17)
    if (disabled) add('hull-arc', 0.43, 0.76, 0.065)
  } else if (!breach) {
    add('hull-barrier', 0.55, slot === 1 ? 1.04 : 0.82)
  } else {
    // Keep the hard leading edge of the round even on a disabling hit.
    // A nearby strike conducts bass through the deck, almost dead centre.
    if (slot === 0) {
      add('hull-slug', 1.02, 0.93)
      add('hull-shred', 0.31, 0.84, 0.055, pan, aboard ? 0.53 : 0.06)
    } else if (slot === 1) {
      add('hull-salvo', disabled ? 0.65 : 0.76, 0.93)
      add('hull-spall', 0.85, 0.88, 0.19, pan * 1.45)
    } else {
      add('hull-torpedo', 0.94, 0.96)
      add('collapse', 0.65, 0.78, 0.13)
      add('hull-shred', 0.28, 0.62, 0.25, pan, 0.72)
    }
    if (aboard) {
      add('hull-inside', slot === 2 ? 0.43 : 0.56, 0.96, 0.014, -0.06)
      if (slot !== 1) add('hull-spall', 0.84, 1.05, 0.16, 0.16)
    }
    if (disabled) {
      add('hull-buckle', 0.47, 0.84, slot === 1 ? 0.33 : 0.105)
      if (slot !== 2) add('collapse', 0.52, 0.86, slot === 1 ? 0.52 : 0.31)
    }
  }
  if (shield && breach) add('shield-hit', 0.38)
  if (shield === 'drop') add('shield-drop', 0.72, 1, 0.08)
  return cues
}
