import type { Cue } from './tactics.ts'

// What a round did when it got there. The rules settle it once, as the shot is resolved, and the
// words, sparks, sound and camera all read it from the cue. Nothing here can hurt anybody.
export type Struck = 'body' | 'plate' | 'cover' | 'wide'
type Shot = Extract<Cue, { kind: 'fire' }>

// `cover` is what being behind something took off the odds. If that's what saved them, say so.
export const landing = (hit: boolean, plated: boolean, roll: number, odds: number, cover: number): Struck =>
  hit ? (plated ? 'plate' : 'body') : cover > 0 && roll < odds + cover ? 'cover' : 'wide'

export function verdict(cue: Shot) {
  if (cue.attack === 'suppress') return cue.down ? 'Down' : 'Pinned' + (cue.dealt ? ' · −' + cue.dealt : '')
  if (cue.down) return 'Down'
  if (!cue.hit) return cue.struck === 'cover' && cue.gone ? 'Cover gone' : cue.struck === 'cover' ? 'Hit cover' : 'Miss'
  if (cue.dealt === 0) return 'Held on'
  return (cue.struck === 'plate' ? 'Armour' : 'Hit') + (cue.dealt ? ' · −' + cue.dealt : '')
}

// The camera cuts in for these. Everything else can be read from above.
export const decisive = (cues: Cue[]) =>
  cues.some((c) => (c.kind === 'blast' && (c.grenade || c.victims.length > 0)) || (c.kind === 'fire' && (c.down || !!c.execution)))

export const cameras = ['Every shot', 'Key moments', 'Off'] as const
type Choice = { cinema: boolean; brief: boolean }
export const cameraMode = (p: Choice) => cameras[p.cinema ? Number(p.brief) : 2]
export function nextCamera(p: Choice) {
  const i = (cameras.indexOf(cameraMode(p)) + 1) % cameras.length
  p.cinema = i < 2
  p.brief = i !== 0
}
