import type { Effect, Track } from './audio.ts'
import type { Foley } from './foley.ts'
import type { Beat } from './pages.ts'

// Use the reader’s own clock for cuts, effects and page turns. No independent
// timers carry sound or movement into the next page after a skip.
export type Shot = {
  seconds: number
  score?: Track | ''
  cue?: [Effect | Foley, gain: number, rate: number]
  overlay?: 'signal' | 'cut' | 'dark' | 'dust' | 'fleet'
}
export function shot(picture: string, timing: Shot, ...caption: string[]): Beat {
  return { picture, caption, timing }
}
export const timingOf = (beat?: Beat) => beat && 'caption' in beat ? beat.timing : undefined

export function filmLayer(effect: Shot['overlay']) {
  if (!effect) return ''
  const dust = effect === 'dust' || effect === 'fleet'
  const flecks = dust ? Array.from({length: 32}, (_, i) => {
    const depth = (i % 5 + 1) / 5
    return `<i style="left:${(i * 37) % 103}%;top:${(i * 61) % 101}%;--depth:${depth}"></i>`
  }).join('') : ''
  return `<div class="filmLayer ${effect}" aria-hidden="true">${flecks}</div>`
}
