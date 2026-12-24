import { rigId } from './opposition.ts'
import { smooth, firingCycle, impactCycle, strikeCycle } from './soldierMotion.ts'
import { fieldWidth, fieldHeight, heightAt, type Battlefield } from './battlefield.ts'
import { col, row, spotted, covered, type Cue, type Tactical } from './tactics.ts'

// The longest anybody waits for one order or one enemy turn, in milliseconds.
export const longest = 9000

// The simulator remains authoritative. Play its ordered steps and hits without
// running combat again, including reaction fire partway through a route.
export function sequence(cues: Cue[], cinematic = false, teamSize = 3) {
  let duration = 0
  const clips = cues.map((cue) => {
    let length = cue.kind === 'step' ? 145 : cue.kind === 'heal' ? 450 : 285
    if (cinematic) {
      if (cue.kind === 'step') length = cue.actor >= teamSize ? 180 : cues.length === 1 ? 620 : 355
      if (cue.kind === 'fire') length = cue.down ? 2500 : cue.reaction ? 1800 : cue.actor >= teamSize ? 1550 : 2100
    }
    if (cue.kind === 'reload') length = cinematic ? 1070 : 510
    if (cue.kind === 'fire' && cue.down && !cinematic) length = 485
    if (cue.kind === 'fire' && cue.attack === 'melee' && cinematic) length = cue.down ? 1650 : 1070
    if (cue.kind === 'blast') length = (cue.grenade ? 940 : 520) * (cinematic ? 1.48 : 1)
    if (cue.kind === 'fire' && cue.attack === 'melee' && !cinematic) length = 430
    const start = duration
    duration += length
    return { cue, start, length }
  })
  // Bound the total wait even if several sentries interrupt the enemy phase.
  if (cinematic && duration > longest) {
    const factor = longest / duration
    for (const clip of clips) {
      clip.start *= factor
      clip.length *= factor
    }
    duration = longest
  }
  return { duration, clips, cinematic }
}
export type Sequence = ReturnType<typeof sequence>
export const tileX = (p: number, field?: Battlefield) => col(p, field) - (field ? (fieldWidth - 1) / 2 : 3.5)
export const tileZ = (p: number, field?: Battlefield) => row(p, field) - (field ? (fieldHeight - 1) / 2 : 2.5)
// In the shooter's local frame +X is the weapon side. Lean away from a
// side wall or over low frontal cover, with both boots on the source tile.
export function peekSide(t: Tactical, p: number, angle: number) {
  let side = 0, front = false
  for (const q of t.cover) {
    const dx = col(q, t.field) - col(p, t.field)
    const dz = row(q, t.field) - row(p, t.field)
    if (Math.abs(dx) + Math.abs(dz) !== 1) continue
    const lateral = dx * Math.cos(angle) - dz * Math.sin(angle)
    const forward = dx * Math.sin(angle) + dz * Math.cos(angle)
    if (forward > 0.85) front = true
    if (Math.abs(lateral) > 0.5) side -= Math.sign(lateral)
  }
  return Math.sign(side) || (front ? 0.48 : 0)
}

export function pose(t: Tactical, index: number, track: Sequence, time: number) {
  const unit = t.units[index]
  const field = t.field
  let y = heightAt(field, unit.pos)
  let x = tileX(unit.pos, field),
    z = tileZ(unit.pos, field),
    angle = unit.hostile ? -0.98 : 0.92
  let pitch = 0,
    gait = 0,
    kick = 0,
    hit = 0,
    healing = 0,
    // The dead stay where they fell until somebody needs the tile.
    alive = !!unit.hp || (!unit.inbound && !unit.gone && !t.units.some((v) => v.hp && v.pos === unit.pos))
  let stride = 0, run = 0, fireTime = -1, reloadTime = -1, meleeTime = -1
  let lean = 0, recoilSide = 0, flinch = 0
  const stance = (p: number) => rigId(unit) < 0 ? 0 : unit.yielded || unit.guard ? 1 : covered(t, p) ? 0.86 : unit.watch ? 0.36 : 0
  let crouch = stance(unit.pos)
  let located = false,
    fall = unit.hp ? 0 : 1
  for (const [i, { cue, start, length }] of track.clips.entries()) {
    const u = (time - start) / length
    if (cue.kind === 'step' && cue.actor === index) {
      const dx = col(cue.to, field) - col(cue.from, field),
        dz = row(cue.to, field) - row(cue.from, field)
      if (u < 1 && !located) {
        x = tileX(cue.from, field) + dx * Math.max(0, u)
        z = tileZ(cue.from, field) + dz * Math.max(0, u)
        const base = heightAt(field, cue.from)
        y = base + (heightAt(field, cue.to) - base) * smooth(u)
        if (unit.body !== 'drone') {
          const before = track.clips[i - 1]?.cue
          const after = track.clips[i + 1]?.cue
          const enter = before?.kind === 'step' && before.actor === index ? 1 : smooth(u / 0.25)
          const exit = after?.kind === 'step' && after.actor === index ? 1 : smooth((1 - u) / 0.25)
          stride = Math.max(0, u)
          run = enter * exit
          crouch = stance(cue.from) * (1 - enter) + stance(cue.to) * (1 - exit)
        }
        located = true
      }
      if (u >= 0 && u < 1) {
        angle = Math.atan2(dx, dz)
        // Lead the turn at a corner while the feet stay on the legal route.
        const next = track.clips[i + 1]?.cue
        if (track.cinematic && next?.kind === 'step' && next.actor === index && u > 0.66) {
          const blend = (u - 0.66) / 0.34
          const heading = Math.atan2(col(next.to, field) - col(next.from, field), row(next.to, field) - row(next.from, field))
          angle +=
            Math.atan2(Math.sin(heading - angle), Math.cos(heading - angle)) * blend * blend * (3 - 2 * blend)
        }
        gait = Math.sin(2 * Math.PI * u)
      }
    }
    if (cue.kind === 'blast') {
      const impact = cue.grenade ? 0.51 : 0.12
      const elapsed = (u - impact) / (1 - impact)
      if (cue.down.includes(index) && elapsed < 1) {
        alive = true
        fall = smooth(elapsed * 1.6)
      }
      if (cue.victims.includes(index) && elapsed >= 0 && elapsed < 1) {
        hit = impactCycle(elapsed)
        const dx = tileX(cue.to, field) - x, dz = tileZ(cue.to, field) - z
        if (dx || dz) angle = Math.atan2(dx, dz)
        recoilSide = dx < 0 ? 1 : -1
      }
      if (cue.actor === index && u >= 0 && u < 1 && cue.grenade) {
        angle = Math.atan2(col(cue.to, field) - col(cue.from, field), row(cue.to, field) - row(cue.from, field))
        crouch *= smooth(u * 2)
      }
    }
    if (cue.kind === 'reload' && cue.actor === index && u >= 0 && u < 1) {
      angle = Math.atan2(col(cue.to, field) - col(cue.from, field), row(cue.to, field) - row(cue.from, field))
      reloadTime = u
    }
    if (cue.kind === 'fire') {
      if (cue.target === index && cue.down && u < 1) {
        alive = true
        fall = Math.min(0.999, Math.max(0, (u - 0.47) / 0.4))
      }
      if (u >= 0 && u < 1) {
        if (cue.actor === index) {
          angle = Math.atan2(col(cue.to, field) - col(cue.from, field), row(cue.to, field) - row(cue.from, field))
          if (cue.attack === 'melee') meleeTime = u
          else {
            fireTime = u
            if (rigId(unit) >= 0)
              lean = peekSide(t, cue.from, angle) * smooth(u / 0.235) * (1 - smooth((u - 0.67) / 0.33))
            const span = Math.hypot(tileX(cue.to, field) - tileX(cue.from, field),
              tileZ(cue.to, field) - tileZ(cue.from, field))
            const rise = heightAt(field, cue.to) - heightAt(field, cue.from)
            pitch = Math.atan2(rise, span) * smooth(u / 0.24) * (1 - smooth((u - 0.76) / 0.24))
          }
          if (unit.hostile && cue.attack !== 'melee') kick = Math.max(0, 1 - Math.abs(u - 0.4) * 4)
          // Rise before discharge and settle back into the same cover.
          crouch *= 1 - smooth(u / 0.24) * (1 - smooth((u - 0.68) / 0.32))
        }
        if (cue.target === index) {
          const incoming = Math.atan2(col(cue.from, field) - col(cue.to, field), row(cue.from, field) - row(cue.to, field))
          const side = Math.sin(incoming - angle)
          recoilSide = Math.abs(side) < 0.08 ? (index % 2 ? 1 : -1) : -Math.sign(side)
          angle = incoming
          if (cue.hit) hit = impactCycle((u - 0.46) / 0.54)
          else if (cue.attack === 'suppress') flinch = smooth(u / 0.24) * (1 - smooth((u - 0.75) / 0.25))
        }
      }
    }
    if (cue.kind === 'heal' && cue.target === index && u >= 0 && u < 1) healing = Math.sin(Math.PI * u)
  }
  // How a body goes down: onto its back, onto its face, or twisted round.
  const style = unit.yielded ? 1 : (unit.pos * 7 + index * 5) % 3
  const { lunge, wind, swing } = strikeCycle(meleeTime)
  crouch = Math.max(crouch, flinch)
  const shot = firingCycle(rigId(unit), fireTime)
  if (rigId(unit) >= 0) kick = shot.kick
  if (unit.hostile && !spotted(t, unit.pos)) alive = false
  if (unit.arrived === t.round && time < track.duration && track.clips.some(c => c.cue.actor >= 0 && t.units[c.cue.actor].hostile))
    alive = false
  return { x, y, z, angle, pitch, lean, reloadTime, wind, swing, recoilSide, flinch, lunge, gait, kick, hit, healing, alive, fall, style, stride, run, crouch, fireTime, shot }
}
