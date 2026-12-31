import { holstered } from './brig.ts'
import { gunId, rigId } from './opposition.ts'
import { smooth, firingCycle, impactCycle, strikeCycle } from './soldierMotion.ts'
import { fieldWidth, fieldHeight, heightAt, type Battlefield } from './battlefield.ts'
import { col, row, spotted, covered, type Cue, type Tactical } from './tactics.ts'

// The longest anybody waits for one order or one enemy turn, in milliseconds.
export const longest = 9000
// How long one tile takes on foot, seen from above.
export const stepTime = 230
// What it takes to get going, and to pull up again, on top of that.
const gather = 170

// The simulator remains authoritative. Play its ordered steps and hits without
// running combat again, including reaction fire partway through a route.
export function sequence(cues: Cue[], cinematic = false, teamSize = 3) {
  let duration = 0
  const clips = cues.map((cue, i) => {
    let length = cue.kind === 'step' ? stepTime : cue.kind === 'heal' ? (cue.label ? 900 : 520) : 460
    if (cinematic) {
      if (cue.kind === 'step') length = cue.actor >= teamSize ? 180 : cues.length === 1 ? 620 : 355
      if (cue.kind === 'fire') length = cue.down ? 2500 : cue.reaction ? 1800 : cue.actor >= teamSize ? 1550 : 2100
    }
    if (cue.kind === 'step') for (const by of [cues[i - 1], cues[i + 1]]) if (by?.kind !== 'step' || by.actor !== cue.actor) length += gather
    if (cue.kind === 'fire' && cue.out && !cinematic) length += 260
    if (cue.kind === 'reload') length = cinematic ? 1070 : 510
    if (cue.kind === 'fire' && cue.down && !cinematic) length = 660
    if (cue.kind === 'fire' && cue.attack === 'melee' && cinematic) length = cue.down ? 1650 : 1070
    if (cue.kind === 'blast') length = (cue.grenade ? 940 : 520) * (cinematic ? 1.48 : 1)
    if (cue.kind === 'fire' && cue.attack === 'melee' && !cinematic) length = 580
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
// Orders given while somebody's still walking. A different pair of boots can set off at once.
// Anything else waits for what's already happening to finish.
export function join(old: Sequence, cues: Cue[], now: number) {
  const next = sequence(cues), busy = old.clips.filter((c) => c.start + c.length > now)
  if (!busy.length) return { track: next, wait: 0 }
  const walkers = new Set(busy.map((c) => c.cue.kind === 'step' ? c.cue.actor : -1))
  const alongside = !walkers.has(-1) && cues.every((c) => c.kind === 'step' && !walkers.has(c.actor))
  const from = alongside ? now : old.duration
  const clips = [...old.clips, ...next.clips.map((c) => ({ ...c, start: c.start + from }))]
  return { track: { duration: Math.max(old.duration, from + next.duration), clips, cinematic: false }, wait: from - now }
}
export const tileX = (p: number, field?: Battlefield) => col(p, field) - (field ? (fieldWidth - 1) / 2 : 3.5)
export const tileZ = (p: number, field?: Battlefield) => row(p, field) - (field ? (fieldHeight - 1) / 2 : 2.5)
// How far out from behind a wall whoever's at each end of a shot has stepped, in tiles across and tiles down.
export function outOf(cue: Extract<Cue, { kind: 'fire' }>, field?: Battlefield) {
  const by = (home: number, out = home) => ({ x: 0.62 * (col(out, field) - col(home, field)), z: 0.62 * (row(out, field) - row(home, field)) })
  return { from: by(cue.from, cue.out?.[0]), to: by(cue.to, cue.out?.[1]) }
}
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

// The line somebody walks through a list of tiles. It cuts across open floor instead of following the
// squares, and rounds off every corner, but it never touches a tile they couldn't have stood on.
export function trail(t: Tactical, tiles: number[], walker = -1) {
  const field = t.field, high = (p: number) => heightAt(field, p)
  const width = field ? fieldWidth : 8, depth = field ? fieldHeight : 6
  const shut = new Set([...t.cover, ...(field?.gone ?? []), ...t.units.filter((u, i) => i !== walker && u.hp && !tiles.includes(u.pos)).map((u) => u.pos)])
  const clear = (a: number, b: number) => {
    const ax = tileX(a, field), az = tileZ(a, field), dx = tileX(b, field) - ax, dz = tileZ(b, field) - az
    const span = Math.hypot(dx, dz), n = Math.ceil(span * 8)
    for (let i = 0; i <= n; i++) for (const side of [-0.3, 0, 0.3]) {
      const x = Math.round(ax + dx * i / n - dz / span * side - tileX(0, field)), z = Math.round(az + dz * i / n + dx / span * side - tileZ(0, field))
      const p = z * width + x
      if (x < 0 || z < 0 || x >= width || z >= depth || shut.has(p) || high(p) !== high(a) || field?.steps.includes(p)) return false
    }
    return true
  }
  const place = (p: number) => ({ x: tileX(p, field), y: high(p), z: tileZ(p, field) })
  type Spot = ReturnType<typeof place>
  const at = [place(tiles[0])], hole = (p: number) => !!field?.gone.includes(p)
  // Where they leave the deck and where they land on it again, in tiles walked. Usually there isn't one.
  const jumps: [Spot, Spot][] = []
  for (let i = 0; i < tiles.length - 1;) {
    let j = tiles.length - 1
    if (hole(tiles[i + 1])) {
      // Nothing under them, so it's one long straight push.
      j = i + 1
      while (j < tiles.length - 1 && hole(tiles[j])) j++
      const a = place(tiles[i]), b = place(tiles[j])
      jumps.push([a, b])
      for (let k = 1; k < 10; k++) at.push({ x: a.x + (b.x - a.x) * k / 10, y: a.y + (b.y - a.y) * k / 10 + Math.sin(Math.PI * k / 10) * 0.75, z: a.z + (b.z - a.z) * k / 10 })
    } else while (j > i + 1 && (hole(tiles[j]) || !clear(tiles[i], tiles[j]))) j--
    at.push(place(tiles[i = j]))
  }
  const mix = (a: Spot, b: Spot, k: number) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k })
  const spots = [at[0]]
  for (let i = 1; i < at.length - 1; i++) {
    const back = Math.hypot(at[i].x - at[i - 1].x, at[i].z - at[i - 1].z), on = Math.hypot(at[i + 1].x - at[i].x, at[i + 1].z - at[i].z)
    const a = mix(at[i], at[i - 1], Math.min(0.46, back / 2) / back), b = mix(at[i], at[i + 1], Math.min(0.46, on / 2) / on)
    for (let k = 0; k <= 8; k++) spots.push(mix(mix(a, at[i], k / 8), mix(at[i], b, k / 8), k / 8))
  }
  if (at.length > 1) spots.push(at.at(-1)!)
  const along = [0]
  for (let i = 1; i < spots.length; i++) along.push(along[i - 1] + Math.hypot(spots[i].x - spots[i - 1].x, spots[i].z - spots[i - 1].z))
  const length = along.at(-1)!, near = (s: { x: number; z: number }, d: { x: number; z: number }) => Math.hypot(s.x - d.x, s.z - d.z)
  return {
    spots, length,
    // How far off the deck they've got, from not at all to well clear of it.
    aloft: (s: { x: number; z: number }) => Math.max(0, ...jumps.map(([a, b]) => near(s, a) + near(s, b) < near(a, b) + 0.05 ? Math.min(1, near(s, a) / 0.8, near(s, b) / 0.8) : 0)),
    point(far: number) {
      const i = Math.min(spots.length - 1, Math.max(1, along.findIndex((d) => d >= far)))
      return far <= 0 ? spots[0] : far >= length ? spots.at(-1)! : mix(spots[i - 1], spots[i], (far - along[i - 1]) / (along[i] - along[i - 1] || 1))
    },
  }
}
type Walk = { actor: number; start: number; end: number; tiles: number[]; line: ReturnType<typeof trail> }
const walks = new WeakMap<Sequence, Walk[]>()
// Steps that follow straight on from one another are one walk.
function walksOf(t: Tactical, track: Sequence) {
  let all = walks.get(track)
  if (!all) {
    const runs: Omit<Walk, 'line'>[] = []
    for (const { cue, start, length } of track.clips) {
      if (cue.kind !== 'step') continue
      const run = runs.at(-1)
      if (run?.actor === cue.actor && run.tiles.at(-1) === cue.from && Math.abs(run.end - start) < 0.01) {
        run.tiles.push(cue.to)
        run.end = start + length
      } else runs.push({ actor: cue.actor, start, end: start + length, tiles: [cue.from, cue.to] })
    }
    walks.set(track, all = runs.map((run) => ({ ...run, line: trail(t, run.tiles, run.actor) })))
  }
  return all
}

// A look round before you start. You see who's in, as well as where it is.
export const tour = { on: false }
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
    alive = !!unit.hp || (!unit.inbound && !unit.gone && !unit.held && !t.units.some((v) => v.hp && v.pos === unit.pos))
  let stride = 0, run = 0, fireTime = -1, reloadTime = -1, meleeTime = -1
  let lean = 0, recoilSide = 0, flinch = 0
  const stance = (p: number) => rigId(unit) < 0 ? 0 : (unit.yielded && !unit.freed) || unit.guard ? 1 : covered(t, p) ? 0.86 : unit.watch ? 0.36 : 0
  let crouch = stance(unit.pos)
  let fall = unit.hp ? 0 : 1, walking = false
  // Wherever they are on the first walk they haven't finished.
  const mine = walksOf(t, track).filter((w) => w.actor === index)
  const walk = mine.find((w) => time < w.end) ?? mine.at(-1)
  if (walk) {
    const { line, tiles } = walk, n = tiles.length - 1
    const now = Math.max(0, Math.min(1, (time - walk.start) / (walk.end - walk.start)))
    // Get going, keep one speed, slow down. Nothing about it starts or stops suddenly.
    const ramp = Math.min(0.44, 420 / (walk.end - walk.start)), pace = 1 / (1 - ramp)
    const speeding = (k: number) => k < ramp ? pace * ramp * ((k / ramp) ** 3 - (k / ramp) ** 4 / 2) : pace * (k - ramp / 2)
    const share = now > 0.5 ? 1 - speeding(1 - now) : speeding(now)
    const far = share * line.length
    if (time < walk.end) {
      ({ x, y, z } = line.point(far))
      // Onto the stairs and off them without a bump.
      const reach = Math.min(0.3, far, line.length - far)
      y = (line.point(far - reach).y + 2 * y + line.point(far + reach).y) / 4
    }
    if (now > 0) {
      // Look a little way ahead, so a corner turns the shoulders before the feet.
      const a = line.point(Math.min(far, line.length - 0.05) - 0.12), b = line.point(Math.max(far + 0.6, 0.6))
      angle = Math.atan2(b.x - a.x, b.z - a.z)
    }
    walking = now > 0 && now < 1
    if (walking) {
      const enter = smooth(now / ramp), exit = smooth((1 - now) / ramp)
      gait = Math.sin(2 * Math.PI * far / 2.5)
      if (unit.body !== 'drone') {
        // The same beat all the way, with short steps at either end, so a boot on the floor stays put.
        stride = pace * line.length * now
        run = enter * exit
        crouch = stance(tiles[0]) * (1 - enter) + stance(tiles[n]) * (1 - exit)
        // Nothing to run on out there.
        const up = line.aloft({ x, z })
        run *= 1 - up
        crouch += (0.6 - crouch) * up
      }
    } else if (time <= walk.start) crouch = stance(tiles[0])
  }
  let busy = walking
  for (const { cue, start, length } of track.clips) {
    const u = (time - start) / length
    // Doing something, or having it done to them. The rest of the time they can look where they like.
    if (u >= 0 && u < 1 && cue.kind !== 'step' && (cue.actor === index || ('target' in cue && cue.target === index) || ('victims' in cue && cue.victims.includes(index)))) busy = true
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
      if (cue.out && u >= 0 && u < 1 && cue.attack !== 'melee' && (cue.actor === index || cue.target === index)) {
        // Out from behind the wall, and back once it's done. Not if that's where they fell.
        const by = outOf(cue, field)[cue.actor === index ? 'from' : 'to'], there = cue.target === index && cue.down
        const go = Math.min(1, u / 0.24), back = there ? 0 : Math.max(0, (u - 0.72) / 0.28), far = smooth(go) - smooth(back)
        x += by.x * far
        z += by.z * far
        if (by.x || by.z) {
          stride = go + back
          run = 0.7 * Math.sin(Math.PI * (go < 1 ? go : back))
        }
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
          if (cue.hit) hit = impactCycle((u - 0.46) / 0.54, track.cinematic ? 0.15 : 0.3)
          else if (cue.attack === 'suppress') flinch = smooth(u / 0.24) * (1 - smooth((u - 0.75) / 0.25))
        }
      }
    }
    if (cue.kind === 'heal' && !cue.label && cue.target === index && u >= 0 && u < 1) healing = Math.sin(Math.PI * u)
  }
  // How a body goes down: onto its back, onto its face, or twisted round.
  const style = unit.yielded ? 1 : (unit.pos * 7 + index * 5) % 3
  const { lunge, wind, swing } = strikeCycle(meleeTime)
  crouch = Math.max(crouch, flinch)
  const shot = firingCycle(gunId(unit), fireTime)
  if (rigId(unit) >= 0) kick = shot.kick
  if (unit.hostile && !spotted(t, unit.pos) && !(tour.on && !unit.inbound && unit.hp)) alive = false
  if (unit.arrived === t.round && time < track.duration && track.clips.some(c => c.cue.actor >= 0 && t.units[c.cue.actor].hostile))
    alive = false
  return { x, y, z, angle, pitch, lean, reloadTime, wind, swing, recoilSide, flinch, lunge, gait, kick, hit, healing, alive, fall, busy, walking, style, stride, run, crouch, fireTime, shot, stowed: !unit.hostile && holstered(t) }
}
