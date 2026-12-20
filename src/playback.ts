import { col, row, type Cue, type Tactical } from './tactics.ts'

// The simulator remains authoritative. Play its ordered steps and hits without
// running combat again, including reaction fire partway through a route.
export function sequence(cues: Cue[]) {
  let duration = 0
  const clips = cues.map((cue) => {
    const length = cue.kind === 'step' ? 145 : cue.kind === 'heal' ? 450 : 285
    const start = duration
    duration += length
    return { cue, start, length }
  })
  return { duration, clips }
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
  let located = false
  for (const { cue, start, length } of track.clips) {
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
        gait = Math.sin(2 * Math.PI * u)
      }
    }
    if (cue.kind === 'fire') {
      if (cue.target === index && cue.down && u < 0.53) alive = true
      if (u >= 0 && u < 1) {
        if (cue.actor === index) {
          angle = Math.atan2(col(cue.to) - col(cue.from), row(cue.to) - row(cue.from))
          kick = Math.max(0, 1 - Math.abs(u - 0.4) * 4)
        }
        if (cue.target === index && cue.hit) hit = Math.max(0, 1 - Math.abs(u - 0.64) * 4)
      }
    }
    if (cue.kind === 'heal' && cue.target === index && u >= 0 && u < 1) healing = Math.sin(Math.PI * u)
  }
  return { x, z, angle, gait, kick, hit, healing, alive }
}
