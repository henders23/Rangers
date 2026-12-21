import { col, row, type Cue, type Tactical } from './tactics.ts'

// The simulator remains authoritative. Play its ordered steps and hits without
// running combat again, including reaction fire partway through a route.
export function sequence(cues: Cue[], cinematic = false) {
  let duration = 0
  const clips = cues.map((cue) => {
    let length = cue.kind === 'step' ? 145 : cue.kind === 'heal' ? 450 : 285
    if (cinematic) {
      if (cue.kind === 'step') length = cue.actor >= 3 ? 180 : cues.length === 1 ? 620 : 355
      if (cue.kind === 'fire') length = cue.down ? 1450 : cue.reaction ? 1050 : cue.actor >= 3 ? 770 : 1120
    }
    const start = duration
    duration += length
    return { cue, start, length }
  })
  // Bound the total wait even if several sentries interrupt the enemy phase.
  if (cinematic && duration > 5700) {
    const factor = 5700 / duration
    for (const clip of clips) {
      clip.start *= factor
      clip.length *= factor
    }
    duration = 5700
  }
  return { duration, clips, cinematic }
}
export type Sequence = ReturnType<typeof sequence>
export const tileX = (p: number) => col(p) - 3.5
export const tileZ = (p: number) => row(p) - 2.5
export function pose(t: Tactical, index: number, track: Sequence, time: number) {
  const unit = t.units[index]
  let x = tileX(unit.pos),
    z = tileZ(unit.pos),
    angle = unit.hostile ? -0.98 : 0.92
  let gait = 0,
    kick = 0,
    hit = 0,
    healing = 0,
    alive = !!unit.hp
  let located = false,
    fall = 0
  for (const [i, { cue, start, length }] of track.clips.entries()) {
    const u = (time - start) / length
    if (cue.kind === 'step' && cue.actor === index) {
      const dx = col(cue.to) - col(cue.from),
        dz = row(cue.to) - row(cue.from)
      if (u < 1 && !located) {
        x = tileX(cue.from) + dx * Math.max(0, u)
        z = tileZ(cue.from) + dz * Math.max(0, u)
        located = true
      }
      if (u >= 0 && u < 1) {
        angle = Math.atan2(dx, dz)
        // Lead the turn at a corner while the feet stay on the legal route.
        const next = track.clips[i + 1]?.cue
        if (track.cinematic && next?.kind === 'step' && next.actor === index && u > 0.66) {
          const blend = (u - 0.66) / 0.34
          const heading = Math.atan2(col(next.to) - col(next.from), row(next.to) - row(next.from))
          angle +=
            Math.atan2(Math.sin(heading - angle), Math.cos(heading - angle)) * blend * blend * (3 - 2 * blend)
        }
        gait = Math.sin(2 * Math.PI * u)
      }
    }
    if (cue.kind === 'fire') {
      if (cue.target === index && cue.down && u < (track.cinematic ? 1 : 0.53)) {
        alive = true
        if (track.cinematic) fall = Math.max(0, (u - 0.5) * 2)
      }
      if (u >= 0 && u < 1) {
        if (cue.actor === index) {
          angle = Math.atan2(col(cue.to) - col(cue.from), row(cue.to) - row(cue.from))
          kick = Math.max(0, 1 - Math.abs(u - 0.4) * 4)
        }
        if (track.cinematic && cue.target === index)
          angle = Math.atan2(col(cue.from) - col(cue.to), row(cue.from) - row(cue.to))
        if (cue.target === index && cue.hit) hit = Math.max(0, 1 - Math.abs(u - 0.64) * 4)
      }
    }
    if (cue.kind === 'heal' && cue.target === index && u >= 0 && u < 1) healing = Math.sin(Math.PI * u)
  }
  return { x, z, angle, gait, kick, hit, healing, alive, fall }
}
