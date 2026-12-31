import { nadeOf } from './blast.ts'
import { gunId } from './opposition.ts'
import { fieldHeight, fieldWidth, heightAt, type Battlefield } from './battlefield.ts'
import { smooth, volley, weapons, type Fires } from './soldierMotion.ts'
import * as T from 'three'
import { dark, flesh, fluids, Mask, noise, Particles, type Flesh } from './particles.ts'
import { outOf, pose, sequence, tileX, tileZ } from './playback.ts'
import { verdict } from './impact.ts'
import type { Tactical, Cue, Unit } from './tactics.ts'

type Shot = Extract<Cue, { kind: 'fire' }>
const point = (field: Battlefield | undefined, p: number, y = 0.51, by = { x: 0, z: 0 }) =>
  new T.Vector3(tileX(p, field) + by.x, heightAt(field, p) + y, tileZ(p, field) + by.z)
// The nearest tile on the deck to a lens hanging over its edge.
const tileAt = (at: T.Vector3) =>
  T.MathUtils.clamp(Math.floor(at.z + fieldHeight / 2), 0, fieldHeight - 1) * fieldWidth + T.MathUtils.clamp(Math.floor(at.x + fieldWidth / 2), 0, fieldWidth - 1)
const right = (axis: T.Vector3) => new T.Vector3(axis.z, 0, -axis.x)
// How much room each kind of body needs in the frame.
// Grist and Mule stand head and shoulders over everybody else.
const tall = (u: Unit) => (u.hostile || u.body !== 'human' ? 0 : u.id === 3 ? 0.24 : u.id === 11 ? 0.13 : 0)
const size = (u: Unit) => (u.body === 'walker' ? 1.45 : u.body === 'drone' ? 0.85 : 1 + tall(u))
const clamp = (n: number) => T.MathUtils.clamp(n, 0, 1)

// Everything on this deck that a lens can't see through. `spare` is whoever it's looking at.
function obstacles(t: Tactical, spare: T.Vector3[]) {
  const boxes = t.cover.map((p) => {
    const height = t.walls.includes(p) ? (t.terrain >= 0 ? 1.18 : 0.76) : p === t.field?.generator ? 0.78 : 0.55
    return new T.Box3().setFromCenterAndSize(point(t.field, p, height / 2), new T.Vector3(0.94, height, 0.94))
  })
  // The raised deck is as solid from the side as anything standing on it.
  for (const p of t.field?.raised ?? [])
    boxes.push(new T.Box3().setFromCenterAndSize(point(t.field, p, -0.18), new T.Vector3(1, 0.32, 1)))
  for (const p of t.field?.loft ?? [])
    boxes.push(new T.Box3().setFromCenterAndSize(point(t.field, p, -heightAt(t.field, p) / 2 - 0.02), new T.Vector3(1, heightAt(t.field, p) - 0.02, 1)))
  // Nobody else should stand between the lens and the action.
  for (const u of t.units) {
    const at = point(t.field, u.pos, 0.55)
    if (!u.hp || spare.some((s) => Math.hypot(s.x - at.x, s.z - at.z) < 0.6)) continue
    const wide = u.body === 'walker' ? 1.15 : 0.8
    boxes.push(new T.Box3().setFromCenterAndSize(at, new T.Vector3(wide, 1.3, wide)))
  }
  const ray = new T.Ray(), hit = new T.Vector3()
  const hidden = (from: T.Vector3, to: T.Vector3) => {
    ray.origin.copy(from)
    ray.direction.copy(to).sub(from).normalize()
    const span = to.distanceTo(from)
    return boxes.some((box) => !box.containsPoint(to) && ray.intersectBox(box, hit) && hit.distanceTo(from) < span)
  }
  // Too close to something, or out through the wall of the ship.
  const cramped = (lens: T.Vector3) => {
    const out = t.field ? Math.max(Math.abs(lens.x) - fieldWidth / 2, Math.abs(lens.z) - fieldHeight / 2) : 0
    return (boxes.some((box) => box.distanceToPoint(lens) < 0.3) ? 3 : 0) +
      // Over a gallery, the parapet is as tall as the lens is high.
      (t.field && (out > 3.1 || (out > -0.1 && t.field.loft.has(tileAt(lens)))) ? 4 : 0)
  }
  return { hidden, cramped }
}

// A shot is two pictures: the face behind the gun, and whoever it's pointed at. Both lenses stay on the
// same side of the line between them, so the two of them look at each other across the gutter.
function portraits(t: Tactical, a: T.Vector3, b: T.Vector3, forward: T.Vector3, sizes: [number, number]) {
  const { hidden, cramped } = obstacles(t, [a, b])
  const side = right(forward).negate()
  const pick = (at: T.Vector3, way: number, hand: number, size: number, [ahead, across, up]: number[]) => {
    let best = new T.Vector3(), least = Infinity, taste = 0
    for (const [k, swing, lift] of [[1, 1, 0], [0.75, 1.35, 0], [1.1, 0.6, 0.1], [0.4, 1.7, 0.05], [1, 1, 0.4], [0.8, 1.1, 0.8], [0.5, 0.8, 1.3]]) {
      const offset = forward.clone().multiplyScalar(way * ahead * k * size).addScaledVector(side, hand * across * swing * size).setY(up * size + lift)
      const lens = at.clone().add(offset)
      let cost = 0.12 * taste++ + cramped(lens)
      for (const [y, worth] of [[0.26, 4], [0, 3], [-0.25, 0.8]]) if (hidden(lens, at.clone().setY(at.y + y))) cost += worth
      if (cost < least) [best, least] = [offset, cost]
    }
    return { best, least }
  }
  const takes = [1, -1].map((hand) => {
    const from = pick(a, 1, hand, sizes[0], [0.98, 0.6, 0]), to = pick(b, -1, hand, sizes[1], [1.2, 0.72, 0.14])
    return { from: from.best, to: to.best, cost: from.least + to.least + (hand < 0 ? 2.5 : 0) }
  })
  return takes[0].cost <= takes[1].cost ? takes[0] : takes[1]
}

// Try a handful of angles and keep the clearest. Settle it once per take:
// changing shoulders mid-stride would flip the direction of travel.
function clearOffset(
  t: Tactical,
  subjects: T.Vector3[],
  forward: T.Vector3,
  along: number,
  across: number,
  rise: number,
  far?: T.Vector3,
) {
  const { hidden, cramped } = obstacles(t, [...subjects, ...(far ? [far] : [])])
  const side = right(forward)
  let best = new T.Vector3(0.7, 2.6, 0.8), least = Infinity
  // In order of preference: the chosen angle, then wider, then higher.
  let taste = 0
  for (const [lift, swing] of [[0, 1], [0, 0.55], [0.2, 1.25], [0.35, 1], [0.58, 1], [0.7, 0.5], [1, 0.8], [1.4, 1], [1.7, 0.4]])
    for (const hand of [1, -1]) {
      const offset = forward.clone().multiplyScalar(along).addScaledVector(side, hand * across * swing).setY(rise + lift)
      let cost = 0.02 * taste++
      for (const subject of subjects) {
        const lens = subject.clone().add(offset)
        // The chest matters most, but legs behind a crate and an arm behind a wall count too.
        for (const [x, y, worth] of [[0, 0, 4], [0, 0.24, 2], [0, -0.28, 0.6], [0.26, 0, 0.5], [-0.26, 0, 0.5]]) {
          const mark = subject.clone().addScaledVector(side, x)
          mark.y += y
          if (hidden(lens, mark)) cost += worth / subjects.length
        }
        if (far && hidden(lens, far.clone().setY(far.y + 0.2))) cost += 2.5 / subjects.length
        cost += cramped(lens)
      }
      if (cost < least) [best, least] = [offset, cost]
    }
  return { offset: best, blind: !!far && subjects.every((s) => hidden(s.clone().add(best), far.clone().setY(far.y + 0.2))) }
}

export class ActionCamera {
  readonly camera = new T.PerspectiveCamera(40, 16 / 9, 0.035, 70)
  // The second picture on the page, when there is one.
  readonly reverse = new T.PerspectiveCamera(40, 16 / 9, 0.035, 70)
  readonly track
  private offsets = new Map<number, T.Vector3>()
  private impactOffsets = new Map<number, T.Vector3>()
  private pairs = new Map<number, ReturnType<typeof portraits>>()
  constructor(t: Tactical, cues: Cue[]) {
    this.track = sequence(cues, true, t.units.filter(u => !u.hostile).length)
    const clips = this.track.clips
    for (let i = 0; i < clips.length; i++) {
      const { cue } = clips[i]
      if (cue.kind === 'step') {
        const start = i,
          path = [point(t.field, cue.from), point(t.field, cue.to)]
        while (i + 1 < clips.length) {
          const next = clips[i + 1].cue
          if (next.kind !== 'step' || next.actor !== cue.actor) break
          path.push(point(t.field, next.to))
          i++
        }
        const forward = path[path.length - 1].clone().sub(path[0]).normalize()
        const { offset } = clearOffset(t, path, forward, 0.96, 1.78, 0.83)
        for (let j = start; j <= i; j++) this.offsets.set(j, offset)
      }
      if (cue.kind === 'reload') {
        const source = point(t.field, cue.from)
        const aim = point(t.field, cue.to).sub(source).setY(0).normalize()
        this.offsets.set(i, clearOffset(t, [source], aim, 0.68, -1.23, 0.29).offset)
      }
      if (cue.kind === 'fire') {
        const out = outOf(cue, t.field)
        const source = point(t.field, cue.from, undefined, out.from),
          dest = point(t.field, cue.to, undefined, out.to)
        const direction = dest.clone().sub(source).setY(0).normalize()
        if (cue.attack !== 'melee') {
          this.pairs.set(i, portraits(t, source, dest, direction, [size(t.units[cue.actor]), size(t.units[cue.target])]))
          continue
        }
        const near = source.distanceTo(dest) < 1.7
        const { offset } = clearOffset(t, [source], direction, near ? -0.65 : -1.43, near ? 1.9 : 1.1, 0.63, dest)
        this.offsets.set(i, offset)
        if (cue.down) this.impactOffsets.set(i, clearOffset(t, [dest, point(t.field, cue.to, 0.14), point(t.field, cue.to, 0.14).addScaledVector(direction, 0.5)], direction, -0.96, 1.65, 0.61).offset)
      }
    }
  }
  // Bulkhead tiles the lens has to see across during this take.
  sightlines(t: Tactical) {
    const open = new Set<number>()
    const walls = t.walls.map((p) => [p, tileX(p, t.field), tileZ(p, t.field)])
    for (const { cue, start, length } of this.track.clips) {
      const ends = [cue.actor, 'target' in cue ? cue.target : -1].filter((i) => i >= 0)
      for (const u of [0.02, 0.3, 0.45, 0.48, 0.75, 0.98]) {
        const time = start + length * u
        const shot = this.sample(t, time, 16 / 9)
        if (!shot) continue
        const marks = ends.map((i) => pose(t, i, this.track, time)).map((p) => [p.x, p.z])
        if (cue.kind === 'blast') for (const x of [-1.6, 0, 1.6]) for (const z of [-1.6, 0, 1.6])
          marks.push([tileX(cue.to, t.field) + x, tileZ(cue.to, t.field) + z])
        for (const [n, [x, z]] of marks.entries()) {
          const from = (shot.split && n ? this.reverse : this.camera).position
          const dx = x - from.x, dz = z - from.z, span = dx * dx + dz * dz || 1
          for (const [p, wx, wz] of walls) {
            const k = clamp(((wx - from.x) * dx + (wz - from.z) * dz) / span)
            if (Math.hypot(from.x + dx * k - wx, from.z + dz * k - wz) < 0.95) open.add(p)
          }
        }
      }
    }
    return open
  }
  sample(t: Tactical, time: number, aspect: number) {
    const { clips, duration } = this.track
    const i = clips.findIndex((c) => time < c.start + c.length)
    if (i < 0 || time >= duration) return
    const { cue, start, length } = clips[i]
    const u = clamp((time - start) / length)
    const camera = this.camera
    camera.aspect = aspect
    camera.fov = aspect < 0.8 ? 74 : aspect < 1.45 ? 50 : 40
    const actor = t.units[cue.actor]
    const offset = this.offsets.get(i)!
    let subject = new T.Vector3()
    let other: T.Vector3 | undefined
    let beat =
      cue.kind === 'fire'
        ? cue.reaction
          ? 'Overwatch'
          : actor.hostile
            ? 'Incoming fire'
            : weapons[gunId(actor)].name
        : 'Advance'
    let outcome = '', split = 0
    if (cue.kind === 'blast') {
      beat = cue.label ? (actor?.role === 'Adjuster' ? 'Crane' : actor?.role === 'Burster' ? 'It’s gone off' : 'Collapse') : cue.grenade ? nadeOf({ nade: cue.nade ?? 0 }).name : 'Fuel tank'
      const a = point(t.field, cue.from)
      const b = point(t.field, cue.to)
      const center = cue.grenade ? a.clone().lerp(b, 0.52 + clamp(u * 1.8) * 0.48) : b
      const distance = 3.9 + (cue.grenade ? (1 - clamp(u * 1.8)) * a.distanceTo(b) : 0)
      camera.position.copy(center).addScaledVector(new T.Vector3(-0.56, 0.5, 0.72), distance * 0.92)
      camera.lookAt(center)
      subject = center
      if (u >= (cue.grenade ? 0.51 : 0.12)) outcome = nadeOf({ nade: cue.nade ?? 0 }).soft ? '' : cue.victims.length + ' hit · ' + cue.down.length + ' down'
    } else if (cue.kind === 'heal') {
      beat = cue.label ?? 'Field repair'
      const p = pose(t, cue.target, this.track, time)
      const center = new T.Vector3(p.x, p.y + 0.48, p.z)
      camera.position.copy(center).add(new T.Vector3(-1.25, 1.6, 1.8))
      camera.lookAt(center)
      subject = center
      outcome = cue.label ? 'Shaken' : 'Repaired'
    } else if (cue.kind === 'reload') {
      beat = 'Reload'
      const p = pose(t, cue.actor, this.track, time)
      const center = new T.Vector3(p.x + Math.sin(p.angle) * 0.115,
        p.y + 0.555 - 0.13 * p.crouch, p.z + Math.cos(p.angle) * 0.115)
      camera.position.copy(center).addScaledVector(offset, 1.05 - 0.1 * u)
      camera.lookAt(center)
      subject = center
      if (u > 0.72) outcome = 'Ready'
    } else if (cue.kind === 'step') {
      const p = pose(t, cue.actor, this.track, time)
      const center = new T.Vector3(p.x, p.y + (actor.body === 'drone' ? 0.41 : 0.47), p.z)
      camera.position.copy(center).addScaledVector(offset, 1.03 - (0.09 * time) / duration)
      camera.lookAt(center)
      subject = center
    } else if (cue.kind === 'fire') {
      if (cue.attack === 'melee') beat = 'Close combat'
      if (cue.attack === 'suppress') beat = 'Suppressive fire'
      const out = outOf(cue, t.field)
      const a = point(t.field, cue.from, actor.body === 'drone' ? 0.44 : 0.57, out.from)
      const b = point(t.field, cue.to, t.units[cue.target].body === 'drone' ? 0.44 : 0.56, out.to)
      const pair = this.pairs.get(i)
      if (pair) {
        // The face behind the gun, then a second picture beside it for what it did.
        split = smooth((u - 0.32) / 0.07)
        const lens = this.reverse, drop = cue.down ? smooth((u - 0.47) / 0.34) : 0
        const mine = size(actor), theirs = size(t.units[cue.target])
        // Half a page is a tall picture.
        camera.aspect = aspect * (1 - 0.5 * split)
        lens.aspect = aspect * 0.5
        lens.fov = camera.fov
        lens.rotation.set(0, 0, 0)
        a.y += 0.2 * mine + 0.6 * tall(actor)
        b.y += 0.12 * theirs + 0.6 * tall(t.units[cue.target])
        camera.position.copy(a).add(pair.from).addScaledVector(pair.from, 0.1 - 0.16 * u)
        camera.lookAt(a)
        lens.position.copy(b).add(pair.to).addScaledVector(pair.to, 0.12 - 0.14 * u)
        b.y -= 0.34 * drop
        lens.position.y -= 0.12 * drop
        lens.lookAt(b)
        subject = a
        other = b
      } else if (cue.down && u >= 0.46) {
        const progress = (u - 0.46) / 0.54
        const impact = this.impactOffsets.get(i)!
        const drop = smooth(progress)
        const follow = 0.18
        // Arc around the impact, keeping the pair in frame through a strike.
        const boom = impact.clone().applyAxisAngle(new T.Vector3(0, 1, 0), 0.22 * drop)
        b.lerp(a, follow)
        // Some of them don't fit in the frame.
        const big = t.units[cue.target].body === 'walker' ? 1 : 0, tiny = t.units[cue.target].body === 'drone' ? 1 : 0
        b.y += 0.12 * big
        b.y -= 0.39 * drop
        camera.position.copy(b).addScaledVector(boom, 1.06 + 0.24 * big - 0.2 * tiny - 0.05 * drop)
        camera.lookAt(b)
        subject = b
        other = b.clone().lerp(a, 0.25)
        beat = 'Finishing strike'
      } else {
        camera.position.copy(a).addScaledVector(offset, 1.08 - 0.14 * u)
        // Bisect the sight lines in angle space so the distant target stays
        // in frame even when the shooter fills the near foreground.
        const aim = a.clone().sub(camera.position).normalize()
        aim.add(b.clone().sub(camera.position).normalize())
        camera.lookAt(aim.add(camera.position))
        subject = a
        other = b
      }
      if (u >= 0.48)
        outcome = cue.execution ? 'Executed' : cue.down ? (actor.hostile ? 'Man down' : 'Enemy down') : verdict(cue)
    } else return
    // Recoil, impacts and explosions reach the operator.
    let shock = 0
    const jolt = (at: number, force: number, decay: number, camera = this.camera) => {
      const age = u - at
      if (age < 0 || age > decay) return
      const k = force * (1 - age / decay) ** 2, s = time * 0.071
      shock = Math.max(shock, Math.min(1, k * 14))
      camera.position.add(new T.Vector3(Math.sin(s * 1.7) * k, Math.sin(s * 2.3 + 1) * k, Math.sin(s * 1.3 + 2) * k))
      camera.rotateZ(Math.sin(s * 2.1) * k * 0.5)
      camera.fov -= k * 30
    }
    if (cue.kind === 'fire') {
      if (cue.attack !== 'melee') {
        const recoil = weapons[gunId(actor)]?.recoil ?? 0.06
        jolt(0.29, 0.008 + recoil * 0.15, 0.13)
      }
      if (cue.hit) jolt(0.46, cue.down ? 0.045 : 0.026, 0.2, split ? this.reverse : camera)
    }
    if (cue.kind === 'blast' && !nadeOf({ nade: cue.nade ?? 0 }).soft) jolt(cue.grenade ? 0.51 : 0.12, 0.16, 0.42)
    for (const lens of [camera, this.reverse]) {
      lens.updateProjectionMatrix()
      lens.updateMatrixWorld()
    }
    return {
      // How far the second picture has come across the page, from 0 to 1.
      split,
      index: i,
      subject,
      other: other ?? subject,
      cue,
      jolt: shock,
      beat,
      actor: cue.kind === 'blast' && cue.label ? cue.label : actor.name,
      enemy: actor.hostile,
      target: cue.kind === 'fire' || cue.kind === 'heal' ? t.units[cue.target].name : '',
      outcome,
      u,
      progress: clamp(time / duration),
    }
  }
}

// Tracers and ejecta live in the 3D scene so they stay registered during a
// camera move. Reuse the same pool across all shots and deployments.
export class Gunfire extends T.Group {
  readonly flash = dark()
  private puffs = new Particles(210)
  constructor() {
    super()
    this.add(this.puffs)
  }
  // Everything between the trigger and the target, for each kind of gun.
  private shoot(fires: Fires, u: number, source: T.Vector3, aim: T.Vector3, direction: T.Vector3, color: number, seed: number, enemy: boolean) {
    const { puffs, flash } = this
    const across = right(direction), run = aim.clone().sub(source), span = run.length(), line = run.clone().normalize()
    const [count, gap] = volley[fires]
    const light = fires === 'bolt' || fires === 'rail', big = fires === 'shot' ? 2 : fires === 'stream' ? 1.2 : fires === 'rail' ? 1.3 : 1
    const tip = source.clone().addScaledVector(direction, 0.05)
    // Hot gas for powder, a bloom of its own colour for anything electric, and next to nothing for air and springs.
    for (let n = 0; n < count; n++) {
      const age = u - 0.29 - n * gap, pop = clamp(1 - age / (fires === 'shot' ? 0.08 : count > 1 ? Math.min(0.055, gap * 0.8) : 0.055))
      if (age < 0 || !pop) continue
      if (fires === 'rivet' || fires === 'hook') {
        puffs.push({ at: tip, size: 0.16 * pop, color, alpha: 0.7 * pop, add: 1, bright: 2 })
        flash.power = 4 * pop
        flash.color = color
      } else if (light) {
        puffs.push({ at: tip, size: 0.5 * big * (0.5 + 0.5 * pop), color, alpha: pop, add: 1, bright: 1.2 })
        puffs.push({ at: tip, size: 0.13 * Math.min(1.3, big), color: 0xffffff, alpha: pop, add: 1, bright: 3 })
        flash.color = color
        flash.power = 15 * big * pop
      } else {
        puffs.push({ at: tip, size: 0.2 * Math.min(1.4, big) * (0.6 + 0.4 * pop), color: 0xffd9a0, alpha: pop, add: 1, bright: 3, mask: Mask.star, turn: seed + n * 2.1 + Math.floor(age * 60) })
        for (const [bend, reach] of fires === 'shot' ? [[0.5, 0.3], [-0.5, 0.3], [0.22, 0.5], [-0.24, 0.46], [0, 0.62]] : [[0.16, 0.24], [-0.2, 0.2], [0.02, 0.36]])
          puffs.push({ at: tip, along: direction.clone().multiplyScalar(reach * (0.7 + 0.5 * noise(seed + bend + n))).addScaledVector(across, bend * reach).setY(bend * 0.12), size: 0.075 * big, color: 0xffa040, alpha: pop, add: 1, bright: 3.2 })
        puffs.push({ at: tip, size: 0.9 * big, color, alpha: 0.12 * pop, add: 1 })
        flash.color = 0xffb878
        flash.power = 16 * Math.min(1.1, big) * pop
      }
      flash.at.copy(tip).setY(tip.y + 0.12)
    }
    // A dart with a thinner coloured wake. Later rounds wander a little round the first.
    const dart = (age: number, end: T.Vector3, long: number, width: number, heat = 1) => {
      if (age < 0 || age > 0.18) return
      const head = clamp(age / 0.165), way = end.clone().sub(source), tail = Math.max(0, head - Math.min(0.85, long / span))
      puffs.push({ at: source.clone().addScaledVector(way, tail), along: way.clone().multiplyScalar(head - tail), size: width, color, alpha: 0.7, add: 1, bright: 2 })
      if (heat) puffs.push({ at: source.clone().addScaledVector(way, tail + (head - tail) * 0.45), along: way.multiplyScalar((head - tail) * 0.55), size: width * 0.4, color: 0xfff3dc, alpha: 1, add: 1, bright: 5 })
    }
    const stray = (n: number, wide: number) => aim.clone().addScaledVector(across, (noise(seed + n * 5) - 0.5) * wide).add(new T.Vector3(0, (noise(seed + n * 9) - 0.5) * wide, 0))
    const age = u - 0.29
    if (fires === 'shot') for (let n = 0; n < 9; n++) dart(age - 0.012 * noise(seed + n * 3), stray(n + 1, 0.3 + 0.13 * span), 0.55, 0.022)
    else if (fires === 'bolt') for (let n = 0; n < count; n++) {
      // Slugs of light. They glow, and they don't leave a trail.
      const t = age - n * gap
      if (t < 0 || t > 0.17) continue
      const at = source.clone().lerp(n ? stray(n, 0.22) : aim, clamp(t / 0.165))
      puffs.push({ at, size: 0.42, color, alpha: 0.75, add: 1 })
      puffs.push({ at: at.clone().addScaledVector(line, -0.17), along: line.clone().multiplyScalar(0.34), size: 0.1, color, alpha: 1, add: 1, bright: 1.2 })
      puffs.push({ at: at.clone().addScaledVector(line, -0.1), along: line.clone().multiplyScalar(0.2), size: 0.03, color: 0xffffff, alpha: 0.9, add: 1, bright: 1.5 })
    }
    else if (fires === 'rail') {
      // Both rails at once, straight through the air, and the air takes a moment to close.
      const head = clamp(age / 0.165), left = clamp(1 - (age - 0.1) / 0.26)
      if (age >= 0 && left) for (const side of [-0.035, 0.035]) {
        const from = source.clone().addScaledVector(across, side)
        puffs.push({ at: from, along: run.clone().multiplyScalar(head), size: 0.16 * left, color, alpha: 0.6 * left, add: 1, bright: 1.1 })
        puffs.push({ at: from, along: run.clone().multiplyScalar(head), size: 0.028 * left, color: 0xffffff, alpha: left, add: 1, bright: 4 })
      }
      if (age >= 0 && left) for (let n = 0; n < 12; n++) {
        const f = (n + 0.5) / 12, a = n * 2.4 + age * 9
        if (f < head) puffs.push({ at: source.clone().addScaledVector(run, f).addScaledVector(across, Math.cos(a) * 0.09 * (2 - left)).add(new T.Vector3(0, Math.sin(a) * 0.09 * (2 - left), 0)), size: 0.1, color, alpha: 0.8 * left, add: 1, bright: 1.2 })
      }
    } else if (fires === 'rivet') {
      // A bolt of steel, still glowing from the press.
      const head = clamp(age / 0.165)
      if (age >= 0 && age < 0.17) {
        const at = source.clone().addScaledVector(run, head), long = Math.min(0.24, head * span)
        puffs.push({ at: at.clone().addScaledVector(line, -long), along: line.clone().multiplyScalar(long), size: 0.06, color: 0xff6a18, alpha: 1, add: 0.4, bright: 1.6 })
        puffs.push({ at, size: 0.08, color: 0xffd890, alpha: 1, add: 1, bright: 2.6 })
        for (let n = 1; n < 6 && 0.24 + n * 0.09 < head * span; n++) puffs.push({ at: at.clone().addScaledVector(line, -0.24 - n * 0.09), size: 0.03, color, alpha: 0.8 - n * 0.14, add: 1, bright: 2 })
      }
    } else if (fires === 'hook') {
      // Out on a line, and the line comes back.
      const out = clamp(age / 0.165), back = smooth((age - 0.24) / 0.2), reach = out * (1 - back)
      if (age >= 0 && reach > 0.02) {
        const slack = 0.1 * Math.sin(Math.PI * clamp(age / 0.3)) * Math.sin(age * 70), end = source.clone().addScaledVector(run, reach)
        const mid = source.clone().lerp(end, 0.5).add(new T.Vector3(0, slack - 0.05 * back, 0))
        for (const [a, b] of [[source, mid], [mid, end]]) {
          puffs.push({ at: a.clone(), along: b.clone().sub(a), size: 0.05, color: 0x2a1c2c, alpha: 1 })
          puffs.push({ at: a.clone(), along: b.clone().sub(a), size: 0.022, color, alpha: 0.9, add: 1, bright: 1.3 })
        }
        for (const bend of [-0.55, 0, 0.55]) puffs.push({ at: end.clone(), along: line.clone().multiplyScalar(bend ? -0.17 : 0.13).addScaledVector(across, bend * 0.2), size: 0.06, color: bend ? 0xd8c8d0 : 0xffffff, alpha: 1, bright: 1.4 })
        puffs.push({ at: end, size: 0.36, color, alpha: 0.6, add: 1 })
      }
    } else for (let n = 0; n < count; n++) dart(age - n * gap, n ? stray(n, fires === 'pipe' ? 0.5 : 0.26) : aim, count > 3 ? 0.9 : 1.5, fires === 'pipe' ? 0.065 : 0.05)
    // Powder smokes. Air blows out white and quick. Light leaves nothing.
    const smoke = light || fires === 'hook' ? 0 : fires === 'shot' || fires === 'pipe' ? 12 : fires === 'rivet' ? 7 : 6
    if (age > 0.01) for (let i = 0; i < smoke; i++) {
      const life = clamp(1 - age / ((fires === 'rivet' ? 0.16 : 0.32) + 0.3 * noise(seed + i)))
      puffs.push({ at: source.clone().addScaledVector(direction, 0.05 + (0.06 + (smoke > 7 ? 0.075 : 0.1) * i) * Math.sqrt(age)).add(new T.Vector3(0.05 * (noise(i) - 0.5), age * (0.16 + 0.05 * i), 0)),
        size: 0.1 + age * (0.4 + 0.12 * i), color: fires === 'rivet' ? 0xd5dce0 : fires === 'pipe' ? 0x5a554e : 0x8f8b84, alpha: 0.2 * big * life, mask: Mask.smoke, turn: i + age })
    }
    // Spent cases tumble out of the breech. A shell's fatter, and it's red.
    const cases = light || fires === 'rivet' || fires === 'hook' ? 0 : enemy ? 1 : Math.min(count, 5)
    for (let n = 0; n < cases; n++) {
      const t = age - n * gap - (fires === 'shot' ? 0.12 : 0), drop = t * 1.5
      if (t < 0 || t > 0.35) continue
      const y = 1.1 * drop - 4.9 * drop * drop
      puffs.push({ at: source.clone().addScaledVector(direction, -0.3).addScaledVector(across, -0.05 - (0.75 + 0.2 * noise(n)) * drop).setY(source.y + y),
        along: new T.Vector3(Math.cos(t * 60 + n), Math.sin(t * 60 + n), 0).multiplyScalar(fires === 'shot' ? 0.06 : 0.035), size: fires === 'shot' ? 0.036 : 0.022, color: fires === 'shot' ? 0xc8402a : 0xd9a24a, alpha: 1, bright: 1.3 })
    }
  }
  paint(cue: Shot, u: number, enemy: boolean, source: T.Vector3, id = -1, field?: Battlefield, struck: Flesh = 'blood') {
    const { puffs, flash } = this
    const melee = cue.attack === 'melee'
    const aim = point(field, cue.to, cue.hit ? (cue.execution ? 0.5 : enemy ? 0.57 : 0.5) : 0.95, outOf(cue, field).to)
    const direction = aim.clone().sub(source).setY(0).normalize()
    // Into whatever they're behind, or past them altogether.
    const stopped = !cue.hit && cue.struck === 'cover'
    if (stopped) aim.addScaledVector(direction, -0.55).y -= 0.5
    else if (!cue.hit) aim.addScaledVector(direction, 1.1)
    if (cue.struck === 'plate') struck = 'machine'
    const color = enemy ? 0xff5a28 : (weapons[id]?.color ?? 0x56deff)
    if (cue.attack === 'suppress') u = (u * 3) % 1
    puffs.begin()
    flash.power = 0
    const seed = cue.from * 7 + cue.to * 13
    const fires = enemy ? 'round' : weapons[id]?.fires ?? 'round'
    if (!melee) this.shoot(fires, u, source, aim, direction, color, seed, enemy)
    const age = u - 0.46
    if (age >= 0) {
      const time = age * 1.35
      const target = aim
      const spray = (count: number, tint: number, speed: number, width: number, add: number, salt: number, forward: number, life: number, aim = target) => {
        for (let i = 0; i < count; i++) {
          const a = noise(seed + salt + i) * 6.283, k = speed * (0.35 + noise(seed + salt + i * 3))
          const flight = new T.Vector3(Math.cos(a) * k, 0.4 + k * 0.9 * noise(salt + i * 7), Math.sin(a) * k).addScaledVector(direction, forward * k)
          const p = aim.clone().addScaledVector(flight, time)
          p.y -= 4.9 * time * time
          const fade = clamp(1 - age / (life * (0.5 + noise(salt + i))))
          if (p.y < aim.y - 0.62 || fade <= 0) continue
          flight.y -= 9.8 * time
          puffs.push({ at: p, along: flight.multiplyScalar(add ? -0.035 : -0.028), size: width * (0.6 + noise(i + salt)), color: tint, alpha: fade, add, bright: add ? 2.2 : 1 })
        }
      }
      if (cue.hit) {
        const heavy = cue.down ? 1 : 0.55
        const wet = struck !== 'machine'
        const pop = clamp(1 - age / 0.05)
        puffs.push({ at: aim, size: wet ? 0.12 : 0.45, color: 0xffc27a, alpha: pop * (wet ? 0.6 : 1), add: 1, bright: 2, mask: wet ? Mask.glow : Mask.star, turn: seed })
        flash.at.copy(aim)
        flash.color = 0xff9040
        flash.power = Math.max(flash.power, (wet ? 5 : 14) * pop)
        if (wet) {
          const shade = fluids[struck]
          for (let i = 0; i < 4; i++) {
            const grow = 1 - (1 - clamp(age * 5)) ** 3
            puffs.push({ at: aim.clone().addScaledVector(direction, grow * (0.08 + 0.34 * noise(i + seed))).add(new T.Vector3((noise(i * 3) - 0.5) * 0.3 * grow, (noise(i * 5) - 0.4) * 0.3 * grow - age * 0.25, (noise(i * 9) - 0.5) * 0.3 * grow)),
              size: (0.16 + 0.42 * grow) * (0.6 + noise(i)), color: shade, alpha: 0.42 * heavy * clamp(1 - age / 0.22), mask: Mask.smoke, turn: i * 2 })
          }
          // Thick ropes thrown out along the line of the round.
          for (let i = 0; i < 12 * heavy; i++) {
            const k = 0.5 + 1.5 * noise(seed + i * 3), across = right(direction)
            const flight = direction.clone().multiplyScalar(1.5 * k).addScaledVector(across, (noise(seed + i) - 0.5) * 1.5).setY(0.2 + 1.3 * noise(seed + i * 7))
            const at = aim.clone().addScaledVector(flight, time)
            at.y -= 4.9 * time * time
            const fade = clamp(1 - age / (0.2 + 0.2 * noise(i)))
            if (at.y < aim.y - 0.5 || !fade) continue
            flight.y -= 9.8 * time
            puffs.push({ at, along: flight.multiplyScalar(-0.075), size: 0.022 + 0.022 * noise(i + 5), color: shade, alpha: 0.95 * fade })
          }
          spray(Math.round(26 * heavy), shade, 1.7, 0.02, 0, 40, 1.1, 0.4)
          spray(melee ? 0 : 6, 0xffb35c, 2.6, 0.018, 1, 90, -0.4, 0.2)
        } else {
          spray(Math.round(40 * heavy), 0xffbf62, 3, 0.024, 1, 140, -0.2, 0.42)
          // What's left of it goes on burning.
          if (cue.down) for (let i = 0; i < 8; i++) {
            const life = (age * 2.2 + i / 8) % 1
            const seat = aim.clone().addScaledVector(direction, 0.12 * smooth(clamp(age * 3))).setY(aim.y - 0.42 * smooth(clamp(age * 3)))
            puffs.push({ at: seat.add(new T.Vector3((noise(i + seed) - 0.5) * 0.25 + life * 0.12, life * 0.85, (noise(i * 3) - 0.5) * 0.25)), size: 0.14 + 0.5 * life, color: 0x141416, alpha: 0.5 * clamp(age * 8) * (1 - life) * clamp(life * 7), mask: Mask.smoke, turn: i * 2 + life * 1.4 })
            if (life < 0.24) puffs.push({ at: seat.clone().setY(seat.y - life * 0.5), size: 0.13 * (1 - life), color: life < 0.15 ? 0xffc070 : 0xff5a18, alpha: 0.8 * clamp(age * 8) * (1 - life / 0.24), add: 1, bright: 1.7, mask: Mask.smoke, turn: i })
          }
          for (let i = 0; i < 9 * heavy; i++)
            puffs.push({ at: aim.clone().add(new T.Vector3((noise(i) - 0.5) * 0.2, age * (0.3 + 0.5 * noise(i + 7)), (noise(i + 4) - 0.5) * 0.2)),
              size: 0.18 + age * 1.3, color: 0x17171a, alpha: 0.5 * clamp(1 - age / 0.52) * clamp(age * 30), mask: Mask.smoke, turn: i + age })
        }
      } else if (!melee && age < 0.4) {
        spray(stopped ? 22 : 12, 0xffc070, 2.2, 0.018, 1, 60, -0.7, 0.24)
        for (let i = 0; i < (stopped ? 11 : 5); i++)
          puffs.push({ at: aim.clone().addScaledVector(direction, -age * 0.4 * noise(i)).setY(aim.y + age * 0.3 * noise(i + 3)), size: 0.14 + age * 0.9,
            color: 0x77716a, alpha: 0.3 * clamp(1 - age / 0.4), mask: Mask.smoke, turn: i })
      }
      // Most of a crate, going everywhere.
      if (cue.gone && age < 0.45) {
        const crate = point(field, cue.behind!, 0.6)
        spray(30, 0x5a4a36, 2.4, 0.05, 0, 300, 0.7, 0.42, crate)
        for (let i = 0; i < 12; i++)
          puffs.push({ at: crate.clone().add(new T.Vector3((noise(i) - 0.5) * 0.7, age * 0.5 * noise(i + 3) - 0.2, (noise(i + 8) - 0.5) * 0.7)), size: 0.2 + age * 2.2,
            color: 0x77716a, alpha: 0.4 * clamp(1 - age / 0.45), mask: Mask.smoke, turn: i })
      }
    }
    puffs.end()
  }
}

// What a fight leaves on the floor. Rebuilt from the deck state and the poses.
export class Stains extends Particles {
  constructor() {
    super(200, true)
  }
  paint(t: Tactical, poses: ReturnType<typeof pose>[], scars: Iterable<number> = [], brass: Iterable<[number, number]> = []) {
    this.begin()
    for (const p of scars)
      this.push({ at: point(t.field, p, 0.024), size: 2.7, color: 0x040302, alpha: 0.85, mask: Mask.scorch, turn: p * 1.7, flat: true })
    for (const p of t.field?.broken ?? [])
      this.push({ at: point(t.field, p, 0.026), size: 1.7, color: 0x050403, alpha: 0.72, mask: Mask.smoke, turn: p, flat: true })
    // Splinters round the foot of anything that's taken a few.
    for (const [p, n] of Object.entries(t.worn)) if (t.cover.includes(+p))
      for (let i = 0; i < 1 + n; i++)
        this.push({ at: point(t.field, +p, 0.022 + i * 0.001).add(new T.Vector3((noise(+p + i * 3) - 0.5) * 1.25, 0, (noise(+p * 3 + i) - 0.5) * 1.25)), size: 0.5, color: 0x0d0a07, alpha: 0.6, mask: Mask.splat, turn: +p + i * 2, flat: true })
    // And brass, wherever anybody's stood and fired.
    for (const [p, n] of brass) for (let i = 0; i < Math.min(6, n * 2); i++) {
      const turn = noise(p * 5 + i) * 6.28, away = 0.3 + 0.25 * noise(p + i * 7)
      this.push({ at: point(t.field, p, 0.03).add(new T.Vector3(Math.cos(turn) * away, 0, Math.sin(turn) * away)), size: 0.075, color: 0xd9a24a, alpha: 0.9, bright: 1.2, mask: Mask.glow, turn, flat: true })
    }
    poses.forEach((p, i) => {
      if (!p.alive || p.fall <= 0.12) return
      const kind = flesh(t.units[i].body)
      const grow = smooth((p.fall - 0.12) / 0.88)
      const at = (back: number, side: number, y: number) =>
        new T.Vector3(p.x - Math.sin(p.angle) * back + Math.cos(p.angle) * side, p.y + y, p.z - Math.cos(p.angle) * back - Math.sin(p.angle) * side)
      // Thrown behind at the instant of the hit, then a pool that spreads.
      const way = p.style === 1 ? -1 : 1
      this.push({ at: at(0.95, 0.12, 0.03), size: 1.1, color: fluids[kind], alpha: 0.8 * clamp(grow * 6), mask: Mask.splat, turn: i * 5 + 1, flat: true })
      this.push({ at: at(0.3 * way, 0.04, 0.034), size: 0.25 + 0.95 * grow, color: fluids[kind], alpha: 0.95 * clamp(grow * 3), mask: Mask.pool, turn: i * 2.4, flat: true })
    })
    this.end()
  }
}
