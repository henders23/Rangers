import { impactAt, type Sequence } from './playback.ts'
import type { Tactical } from './tactics.ts'

// Combat has already committed the final terrain. Reconstruct only the
// scenery waiting for an impact, without undoing damage or changing sight.
export function pendingImpacts(track: Sequence, time: number) {
  return track.clips.filter(({ cue, start, length }) =>
    cue.kind === 'blast' && cue.destroyed?.length && time < start + length * impactAt(cue))
}
export function sceneryAt(t: Tactical, pending: Sequence['clips']) {
  const f = t.field
  if (!f || !pending.length) return t
  const cover = new Set<number>()
  let live = f.live
  for (const { cue } of pending) {
    if (cue.kind !== 'blast') continue
    for (const p of cue.destroyed ?? []) cover.add(p)
    if (cue.conduits) live = cue.conduits
  }
  return {
    ...t, cover: [...t.cover, ...cover],
    field: {
      ...f, live,
      broken: f.broken.filter(p => !cover.has(p)),
      tanks: [...f.tanks, ...f.ruptured.filter(p => cover.has(p))],
      ruptured: f.ruptured.filter(p => !cover.has(p)),
    },
  }
}
