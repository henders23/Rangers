import type { Battle } from './battle.ts'
import { countryOf } from './country.ts'
import { adrift, living, spotted, type Tactical } from './tactics.ts'

// What each place sounds like when nobody's making a noise, and how worried the music should be.
// Nothing in here plays anything. audio.ts does that.

// A layer is hiss through a filter, or a note. `sway` is how fast it comes and goes, and `depth` how much.
export type Layer = { from: 'dark' | 'light' | 'note' | 'buzz'; at: number; q?: number; shape?: 'lowpass' | 'bandpass' | 'highpass'; gain: number; sway?: number; depth?: number; side?: number }
// Something in the distance, every so often. The recordings are the ones the fights use, slowed right down.
export type Incident = { name: 'hull-buckle' | 'hull-ignition' | 'hull-spall' | 'hull-arc' | 'armor' | 'door' | 'blast' | 'rifle' | 'rotary' | 'sniper' | 'radio' | 'pulse' | 'collapse' | 'step' | 'shield' | 'heal' | 'ricochet'; gain: number; rate: number }
export type Bed = {
  recording?: { file: 'bed-engines' | 'bed-harvester'; level: number }
  layers: Layer[]
  incidents: Incident[]
  // Seconds between them, at least and at most.
  gap: [number, number]
  // How much of a gunshot comes back off the walls, and how long it takes to finish.
  echo: number; tail: number
  // Nothing to carry the sound. Everything arrives through your boots.
  muffled?: boolean
}
const distant: Incident[] = [
  { name: 'blast', gain: 0.3, rate: 0.42 }, { name: 'blast', gain: 0.2, rate: 0.34 }, { name: 'rotary', gain: 0.12, rate: 0.5 },
  { name: 'rifle', gain: 0.12, rate: 0.55 }, { name: 'sniper', gain: 0.12, rate: 0.5 },
]
const metal: Incident[] = [{ name: 'hull-buckle', gain: 0.17, rate: 0.36 }, { name: 'door', gain: 0.12, rate: 0.42 }, { name: 'armor', gain: 0.1, rate: 0.4 }]
export const beds = {
  // Aboard Kestrel 9. Two engines that don't quite agree, and a vent somebody's been meaning to fix.
  cabin: {
    layers: [
      { from: 'dark', at: 150, gain: 0.4 }, { from: 'note', at: 49, gain: 0.16 }, { from: 'note', at: 49.6, gain: 0.13 },
      { from: 'light', at: 850, q: 0.5, shape: 'bandpass', gain: 0.234, sway: 0.09, depth: 0.35, side: 0.3 },
    ],
    incidents: [...metal, { name: 'radio', gain: 0.08, rate: 0.8 }], gap: [14, 32], echo: 0.1, tail: 0.5,
  },
  workshop: {
    layers: [
      { from: 'dark', at: 210, gain: 0.51 }, { from: 'buzz', at: 49, gain: 0.05 }, { from: 'note', at: 98.7, gain: 0.07 },
      { from: 'light', at: 1500, q: 0.8, shape: 'bandpass', gain: 0.096, sway: 0.23, depth: 0.6, side: -0.4 },
    ],
    incidents: [{ name: 'armor', gain: 0.14, rate: 0.62 }, { name: 'armor', gain: 0.1, rate: 0.8 }, { name: 'hull-arc', gain: 0.07, rate: 1.3 }, ...metal], gap: [6, 17], echo: 0.22, tail: 0.9,
  },
  // Her guns are out and the engines are working for a living.
  helm: {
    recording: { file: 'bed-engines', level: 0.86 },
    layers: [
      { from: 'dark', at: 120, gain: 0.6, sway: 0.13, depth: 0.2 }, { from: 'buzz', at: 41, gain: 0.05 }, { from: 'note', at: 61.5, gain: 0.12 },
      { from: 'light', at: 520, q: 0.7, shape: 'bandpass', gain: 0.247, sway: 0.17, depth: 0.4 },
    ],
    incidents: [{ name: 'hull-buckle', gain: 0.2, rate: 0.42 }, { name: 'hull-spall', gain: 0.12, rate: 0.5 }, { name: 'radio', gain: 0.12, rate: 0.85 }], gap: [9, 20], echo: 0.12, tail: 0.6,
  },
  station: {
    layers: [
      { from: 'dark', at: 180, gain: 0.405 }, { from: 'buzz', at: 50, gain: 0.03 }, { from: 'note', at: 100, gain: 0.05 },
      { from: 'light', at: 1100, q: 0.4, shape: 'bandpass', gain: 0.124, sway: 0.06, depth: 0.3 },
    ],
    incidents: [...metal, { name: 'step', gain: 0.12, rate: 0.7 }], gap: [8, 21], echo: 0.26, tail: 1.1,
  },
  // No engines, no lights and no pressure to speak of. She's still settling.
  wreck: {
    layers: [
      { from: 'dark', at: 85, gain: 0.55, sway: 0.05, depth: 0.5 },
      { from: 'light', at: 330, q: 5, shape: 'bandpass', gain: 0.28, sway: 0.07, depth: 0.8, side: -0.5 },
      { from: 'light', at: 247, q: 6, shape: 'bandpass', gain: 0.24, sway: 0.043, depth: 0.85, side: 0.5 },
    ],
    incidents: [{ name: 'hull-buckle', gain: 0.32, rate: 0.36 }, { name: 'hull-buckle', gain: 0.22, rate: 0.28 }, { name: 'hull-spall', gain: 0.14, rate: 0.45 }, { name: 'collapse', gain: 0.13, rate: 0.4 }], gap: [7, 19], echo: 0.34, tail: 1.6,
  },
  foundry: {
    layers: [
      { from: 'dark', at: 110, gain: 0.76, sway: 0.9, depth: 0.55 }, { from: 'buzz', at: 36.7, gain: 0.07, sway: 0.9, depth: 0.5 },
      { from: 'light', at: 2600, q: 0.6, shape: 'bandpass', gain: 0.2, sway: 0.21, depth: 0.8, side: 0.4 },
    ],
    incidents: [{ name: 'armor', gain: 0.22, rate: 0.32 }, { name: 'hull-ignition', gain: 0.14, rate: 0.5 }, { name: 'door', gain: 0.18, rate: 0.36 }], gap: [4, 12], echo: 0.32, tail: 1.4,
  },
  // Three notes that were never going to get on.
  hive: {
    recording: { file: 'bed-harvester', level: 0.85 },
    layers: [
      { from: 'note', at: 58, gain: 0.15 }, { from: 'note', at: 61.4, gain: 0.128, sway: 0.11, depth: 0.5 }, { from: 'note', at: 87.6, gain: 0.038, sway: 0.07, depth: 0.9 },
      { from: 'light', at: 640, q: 7, shape: 'bandpass', gain: 0.421, sway: 0.13, depth: 0.85, side: 0.4 }, { from: 'dark', at: 130, gain: 0.225 },
    ],
    incidents: [{ name: 'pulse', gain: 0.1, rate: 0.28 }, { name: 'shield', gain: 0.12, rate: 0.3 }, { name: 'heal', gain: 0.07, rate: 0.35 }], gap: [7, 18], echo: 0.38, tail: 1.8,
  },
  // Somebody's carpets. You can hear yourself not belonging.
  hush: {
    layers: [{ from: 'dark', at: 140, gain: 0.288 }, { from: 'light', at: 700, q: 0.4, shape: 'bandpass', gain: 0.086, sway: 0.05, depth: 0.3 }, { from: 'note', at: 60, gain: 0.05 }],
    incidents: [{ name: 'door', gain: 0.1, rate: 0.5 }, { name: 'step', gain: 0.1, rate: 0.65 }], gap: [12, 28], echo: 0.1, tail: 0.5,
  },
  wind: {
    layers: [
      { from: 'dark', at: 260, gain: 0.5, sway: 0.08, depth: 0.5 },
      { from: 'light', at: 420, q: 1.3, shape: 'bandpass', gain: 0.17, sway: 0.11, depth: 0.7, side: -0.5 },
      { from: 'light', at: 780, q: 2.2, shape: 'bandpass', gain: 0.09, sway: 0.067, depth: 0.85, side: 0.5 },
    ],
    incidents: distant, gap: [8, 22], echo: 0.07, tail: 0.9,
  },
  ice: {
    layers: [
      { from: 'dark', at: 200, gain: 0.4, sway: 0.06, depth: 0.5 },
      { from: 'light', at: 980, q: 2.6, shape: 'bandpass', gain: 0.13, sway: 0.09, depth: 0.8, side: 0.5 },
      { from: 'light', at: 3800, q: 0.7, shape: 'bandpass', gain: 0.035, sway: 0.14, depth: 0.7, side: -0.4 },
    ],
    incidents: [{ name: 'hull-spall', gain: 0.14, rate: 0.4 }, ...distant], gap: [9, 24], echo: 0.1, tail: 1.2,
  },
  forest: {
    layers: [
      { from: 'light', at: 1700, q: 0.5, shape: 'bandpass', gain: 0.091, sway: 0.1, depth: 0.7, side: 0.4 },
      { from: 'light', at: 620, q: 0.9, shape: 'bandpass', gain: 0.117, sway: 0.073, depth: 0.7, side: -0.4 }, { from: 'dark', at: 160, gain: 0.3 },
    ],
    incidents: distant, gap: [10, 26], echo: 0.05, tail: 0.6,
  },
  // Your own breathing, and a pump.
  vacuum: {
    layers: [
      { from: 'light', at: 620, q: 0.8, shape: 'bandpass', gain: 0.26, sway: 0.27, depth: 1 },
      { from: 'note', at: 72, gain: 0.05 }, { from: 'dark', at: 90, gain: 0.2 },
    ],
    incidents: [{ name: 'radio', gain: 0.1, rate: 0.8 }], gap: [11, 25], echo: 0, tail: 0.3, muffled: true,
  },
  // A lot of Krell, one drum, and good stone floors.
  hall: {
    layers: [
      { from: 'dark', at: 170, gain: 0.6, sway: 0.31, depth: 0.5 }, { from: 'light', at: 480, q: 1.1, shape: 'bandpass', gain: 0.19, sway: 0.17, depth: 0.6, side: -0.4 },
      { from: 'light', at: 690, q: 1.8, shape: 'bandpass', gain: 0.13, sway: 0.23, depth: 0.7, side: 0.4 },
    ],
    incidents: [{ name: 'blast', gain: 0.3, rate: 0.28 }, { name: 'blast', gain: 0.24, rate: 0.33 }, { name: 'armor', gain: 0.14, rate: 0.45 }], gap: [2.5, 7], echo: 0.42, tail: 1.9,
  },
  // The spin's stopped, and so has everything it was driving.
  adrift: {
    layers: [{ from: 'note', at: 44, gain: 0.12, sway: 0.09, depth: 0.6 }, { from: 'light', at: 280, q: 6, shape: 'bandpass', gain: 0.333, sway: 0.061, depth: 0.9 }],
    incidents: [{ name: 'hull-buckle', gain: 0.24, rate: 0.3 }], gap: [5, 13], echo: 0.4, tail: 1.8,
  },
  war: {
    layers: [
      { from: 'dark', at: 140, gain: 0.807, sway: 0.19, depth: 0.5 }, { from: 'light', at: 520, q: 0.9, shape: 'bandpass', gain: 0.18, sway: 0.12, depth: 0.6 },
      { from: 'light', at: 2400, q: 0.5, shape: 'bandpass', gain: 0.045, sway: 0.31, depth: 0.7 },
    ],
    incidents: [{ name: 'blast', gain: 0.5, rate: 0.5 }, ...distant, { name: 'ricochet', gain: 0.07, rate: 0.7 }], gap: [1.2, 4.5], echo: 0.3, tail: 1.8,
  },
} satisfies Record<string, Bed>
export type BedName = keyof typeof beds

const inside: Record<string, BedName> = { hangar: 'station', lab: 'hive', wreck: 'wreck', station: 'station', counting: 'hush', foundry: 'foundry', marigold: 'hush', post: 'station' }
// Places that don't sound like the building they were drawn from.
const particular: Record<string, BedName> = {
  forge: 'foundry', shift: 'foundry', hall: 'hall', ring: 'hall', vow: 'hall', heart: 'hive', stand: 'hive', scrap: 'workshop', nose: 'workshop',
  ninth: 'hush', ward: 'hush', form: 'hush', mum: 'hush', beer: 'hush', chapel: 'hush', letters: 'wreck', kit: 'wreck', hush: 'wind', forty: 'station',
}
export function deckBed(t: Tactical): BedName {
  if (adrift(t)) return 'adrift'
  if (t.terrain >= 0 || t.field?.site === 'outpost') {
    const land = countryOf(t)
    return land.wind < 0.3 ? 'vacuum' : land.name === 'ice' ? 'ice' : land.name === 'forest' ? 'forest' : 'wind'
  }
  const own = particular[t.plan ?? '']
  if (own) return own
  return inside[t.field?.site ?? ''] ?? 'station'
}
// The old pictures have their own weather. Everything else happens with the ship going on round it.
const pictures: Record<string, BedName> = {
  'still-running': 'helm', 'closing-gap': 'helm', 'mind-the-step': 'hive', 'always-a-point': 'hive', 'radio-on': 'hive',
  harvester: 'hive', corridor: 'hive', middle: 'hive', 'every-call': 'hive', cable: 'hive',
  forgewindow: 'foundry', bleeding: 'foundry', invoices: 'foundry', controls: 'foundry',
  drumdoor: 'hall', hears: 'hall', 'war-drum': 'hall',
  anchor: 'helm', queue: 'helm', wayin: 'helm', rammed: 'wreck', aground: 'wreck',
  moonlet: 'ice', 'wagon-run': 'ice', directorate: 'war', synths: 'war', krell: 'war',
  recruits: 'war', fire: 'war', rollcall: 'wind', 'enemy-alive': 'war', 'first-spark': 'wind', breakers: 'wreck',
}
export const comicBed = (picture = ''): BedName => pictures[picture] ?? 'cabin'

const squash = (n: number) => Math.max(0, Math.min(1, n))
// 0 is nobody about, 1 is nobody left.
export function squadDanger(t: Tactical) {
  const ours = t.units.filter((u) => !u.hostile), up = ours.filter((u) => u.hp)
  if (!up.length) return 1
  const seen = living(t, true).filter((u) => spotted(t, u.pos)).length
  const hurt = up.reduce((s, u) => s + 1 - u.hp / u.max, 0) / up.length
  const down = 1 - up.length / ours.length
  const late = t.limit && t.limit - t.round < 2 ? 0.2 : 0
  return squash((seen ? 0.3 + Math.min(4, seen) * 0.05 : 0.08) + hurt * 0.45 + down * 0.5 + late + (up.length === 1 && ours.length > 1 ? 0.2 : 0))
}
export function shipDanger(b: Battle) {
  const broken = b.deck.damage.filter((d) => d.kind).length
  const ward = b.aim?.kind === 'guard' ? 1 - b.aim.hp / b.aim.max : 0
  return squash(0.3 + (1 - b.hp / b.full) * 0.6 + broken * 0.08 + ward * 0.25)
}
// One left standing, or nearly. The band stops and you can hear your heart.
export const alone = (t: Tactical) => t.units.filter((u) => !u.hostile).length > 1 && living(t, false).length === 1 && living(t, true).length > 0
// What the music does about it: how bright, how loud, and how hard the pulse underneath it hits.
export function scoring(danger: number, last = false) {
  if (last) return { open: 480, level: 0.42, pulse: 1, beat: 1.25 }
  const d = squash(danger)
  return { open: 900 * 22 ** Math.min(1, d / 0.4), level: 0.72 + 0.28 * Math.min(1, d / 0.4), pulse: squash((d - 0.55) / 0.45) * 0.8, beat: 0.85 + 0.35 * d }
}
