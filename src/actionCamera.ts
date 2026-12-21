import { heightAt, type Battlefield } from './battlefield.ts'
import { smooth, weapons } from './soldierMotion.ts'
import * as T from 'three'
import { impactAt, pose, sequence, tileX, tileZ } from './playback.ts'
import type { Tactical, Cue } from './tactics.ts'

type Shot = Extract<Cue, { kind: 'fire' }>
const point = (field: Battlefield | undefined, p: number, y = 0.51) =>
  new T.Vector3(tileX(p, field), heightAt(field, p) + y, tileZ(p, field))
const right = (axis: T.Vector3) => new T.Vector3(axis.z, 0, -axis.x)
const clamp = (n: number) => T.MathUtils.clamp(n, 0, 1)

// Pick a clear side once per take. Changing shoulders mid-stride would flip
// the direction of travel every time the subject passed a crate.
function clearOffset(
  t: Tactical,
  subjects: T.Vector3[],
  forward: T.Vector3,
  along: number,
  across: number,
  rise: number,
) {
  const boxes = t.cover.map((p) => {
    const height = t.walls.includes(p) ? (t.terrain >= 0 ? 1.18 : 0.72) : 0.49
    return new T.Box3().setFromCenterAndSize(point(t.field, p, height / 2), new T.Vector3(0.9, height, 0.9))
  })
  for (const lift of [0, 0.58, 1.4])
    for (const side of [1, -1]) {
      const offset = forward
        .clone()
        .multiplyScalar(along)
        .addScaledVector(right(forward), side * across)
      offset.y = rise + lift
      const ray = new T.Ray(new T.Vector3(), offset.clone().normalize())
      const hit = new T.Vector3()
      if (
        !subjects.some((subject) => {
          ray.origin.copy(subject)
          return boxes.some((box) => ray.intersectBox(box, hit) && hit.distanceTo(subject) < offset.length())
        })
      )
        return offset
    }
  return new T.Vector3(0.7, 2.6, 0.8)
}

export class ActionCamera {
  readonly camera = new T.PerspectiveCamera(40, 16 / 9, 0.035, 70)
  readonly track
  private offsets = new Map<number, T.Vector3>()
  private impactOffsets = new Map<number, T.Vector3>()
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
        const offset = clearOffset(t, path, forward, 0.96, 1.78, 0.83)
        for (let j = start; j <= i; j++) this.offsets.set(j, offset)
      }
      if (cue.kind === 'reload') {
        const source = point(t.field, cue.from)
        const aim = point(t.field, cue.to).sub(source).setY(0).normalize()
        this.offsets.set(i, clearOffset(t, [source], aim, 0.68, -1.23, 0.29))
      }
      if (cue.kind === 'fire') {
        const source = point(t.field, cue.from),
          dest = point(t.field, cue.to)
        const direction = dest.clone().sub(source).setY(0).normalize()
        const near = source.distanceTo(dest) < 1.7
        this.offsets.set(i, clearOffset(t, [source], direction, near ? -0.65 : -1.43, near ? 1.9 : 1.1, 0.63))
        if (cue.down) this.impactOffsets.set(i, clearOffset(t, [dest], direction, -0.96, 1.65, 0.61))
      }
    }
  }
  sample(t: Tactical, time: number, aspect: number) {
    const { clips, duration } = this.track
    const i = clips.findIndex((c) => time < c.start + c.length)
    if (i < 0 || time >= duration) return
    const { cue, start, length } = clips[i]
    const u = clamp((time - start) / length)
    const camera = this.camera
    camera.aspect = aspect
    camera.fov = aspect < 1.45 ? 50 : 40
    const actor = t.units[cue.actor]
    const offset = this.offsets.get(i)!
    let beat =
      cue.kind === 'fire'
        ? cue.reaction
          ? 'Overwatch'
          : actor.hostile
            ? 'Incoming fire'
            : weapons[actor.id].name
        : 'Advance'
    let outcome = ''
    if (cue.kind === 'blast') {
      beat = cue.breach ? 'Break cover' : cue.grenade ? 'Frag grenade' : 'Fuel tank'
      const a = point(t.field, cue.from)
      const b = point(t.field, cue.to)
      const center = cue.grenade ? a.clone().lerp(b, 0.52 + clamp(u * 1.8) * 0.48) : b
      const distance = (cue.breach ? 2.62 : 3.9) + (cue.grenade ? (1 - clamp(u * 1.8)) * a.distanceTo(b) : 0)
      camera.position.copy(center).addScaledVector(new T.Vector3(-0.42, 0.89, 0.65), distance)
      camera.lookAt(center)
      if (u >= impactAt(cue)) outcome = cue.breach
        ? cue.conduits ? 'Power cut' : 'Cover cleared'
        : cue.victims.length + ' hit · ' + cue.down.length + ' down'
    } else if (cue.kind === 'heal') {
      beat = 'Field repair'
      const p = pose(t, cue.target, this.track, time)
      const center = new T.Vector3(p.x, p.y + 0.48, p.z)
      camera.position.copy(center).add(new T.Vector3(-1.25, 1.6, 1.8))
      camera.lookAt(center)
      outcome = 'Repaired'
    } else if (cue.kind === 'reload') {
      beat = 'Reload'
      const p = pose(t, cue.actor, this.track, time)
      const center = new T.Vector3(p.x + Math.sin(p.angle) * 0.115,
        p.y + 0.555 - 0.13 * p.crouch, p.z + Math.cos(p.angle) * 0.115)
      camera.position.copy(center).addScaledVector(offset, 1.05 - 0.1 * u)
      camera.lookAt(center)
      if (u > 0.72) outcome = 'Ready'
    } else if (cue.kind === 'step') {
      const p = pose(t, cue.actor, this.track, time)
      const center = new T.Vector3(p.x, p.y + (actor.body === 'drone' ? 0.41 : 0.47), p.z)
      camera.position.copy(center).addScaledVector(offset, 1.03 - (0.09 * time) / duration)
      camera.lookAt(center)
    } else if (cue.kind === 'fire') {
      if (cue.attack === 'melee') beat = 'Close combat'
      if (cue.attack === 'suppress') beat = 'Suppressive fire'
      const a = point(t.field, cue.from, actor.body === 'drone' ? 0.44 : 0.57)
      const b = point(t.field, cue.to, t.units[cue.target].body === 'drone' ? 0.44 : 0.56)
      if (cue.down && u >= 0.46) {
        const progress = (u - 0.46) / 0.54
        const impact = this.impactOffsets.get(i)!
        const drop = smooth(progress)
        const follow = cue.attack === 'melee' ? 0.18 : 0.06
        // Arc around the impact, keeping the pair in frame through a strike.
        const boom = impact.clone().applyAxisAngle(new T.Vector3(0, 1, 0), 0.22 * drop)
        b.lerp(a, follow)
        b.y -= 0.26 * drop
        camera.position.copy(b).addScaledVector(boom, 1.06 - (cue.attack === 'melee' ? 0.05 : 0.16) * drop)
        camera.lookAt(b)
        if (cue.attack === 'melee') beat = 'Finishing strike'
      } else {
        camera.position.copy(a).addScaledVector(offset, 1.08 - 0.14 * u)
        // Bisect the sight lines in angle space so the distant target stays
        // in frame even when the shooter fills the near foreground.
        const aim = a.clone().sub(camera.position).normalize()
        aim.add(b.clone().sub(camera.position).normalize())
        camera.lookAt(aim.add(camera.position))
      }
      if (u >= 0.48)
        outcome = cue.attack === 'suppress' ? 'Pinned' : cue.down ? (actor.hostile ? 'Ranger down' : 'Takedown') : cue.hit ? 'Hit' : 'Miss'
    } else return
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return {
      index: i,
      cue,
      beat,
      actor: actor.name,
      enemy: actor.hostile,
      target: cue.kind === 'fire' || cue.kind === 'heal' ? t.units[cue.target].name : '',
      outcome,
      u,
      progress: clamp(time / duration),
    }
  }
}

// Tracers and ejecta live in the 3D scene so they stay registered during a
// camera move. Reuse the same meshes across all shots and deployments.
export class Gunfire extends T.Group {
  private bolt = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 8), new T.MeshBasicMaterial())
  private plasma = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({ color: 0xfff4d2 }))
  private sparks = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: 0xffbd50 }), 26)
  private glow: T.Sprite
  constructor() {
    super()
    const pixels = new Uint8Array(64 * 64 * 4)
    for (let i = 0; i < 4096; i++) {
      const r = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32
      pixels.set([255, 255, 255, 255 * clamp(1 - r) ** 2.4], i * 4)
    }
    const map = new T.DataTexture(pixels, 64, 64)
    map.magFilter = T.LinearFilter
    map.needsUpdate = true
    this.glow = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false, blending: T.AdditiveBlending }))
    this.sparks.frustumCulled = false
    this.add(this.bolt, this.plasma, this.sparks, this.glow)
  }
  paint(cue: Shot, u: number, enemy: boolean, source: T.Vector3, id = -1, field?: Battlefield) {
    const aim = point(field, cue.to, cue.hit ? (enemy ? 0.57 : 0.44) : 1.12)
    const direction = aim.clone().sub(source).setY(0).normalize()
    if (!cue.hit) aim.addScaledVector(direction, 1.25)
    const color = enemy ? 0xff5228 : (weapons[id]?.color ?? 0x56deff)
    if (cue.attack === 'suppress') u = (u * 3) % 1
    this.bolt.visible = cue.attack !== 'melee' && u >= 0.29 && u < 0.49
    if (this.bolt.visible) {
      const end = source.clone().lerp(aim, clamp((u - 0.29) / 0.17))
      const delta = end.clone().sub(source)
      this.bolt.position.lerpVectors(source, end, 0.5)
      this.bolt.material.color.setHex(color)
      this.bolt.scale.y = delta.length()
      this.bolt.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
    }
    const hit = u >= 0.46 && cue.hit
    const elapsed = hit ? u - 0.46 : u - 0.28
    const strength = clamp(1 - elapsed / (hit ? 0.28 : 0.16))
    this.plasma.visible = this.glow.visible = (cue.attack !== 'melee' || hit) && elapsed >= 0 && strength > 0
    this.plasma.position.copy(hit ? aim : source)
    this.plasma.scale.setScalar((hit && cue.down ? 0.26 : 0.107) * strength)
    this.glow.position.copy(this.plasma.position)
    if (hit) this.glow.position.addScaledVector(direction, -0.17)
    this.glow.scale.setScalar((hit && cue.down ? 2.2 : 1.05) * strength)
    this.glow.material.color.setHex(hit ? 0xff9031 : color)
    this.sparks.visible = hit
    if (!hit) return
    const fragment = new T.Object3D()
    this.sparks.count = cue.down ? 26 : 10
    for (let j = 0; j < this.sparks.count; j++) {
      const theta = j * 2.4
      const speed = 0.55 + (1.65 * (j % 5)) / 5
      const rise = 0.5 + (2.55 * ((j * 7) % 13)) / 13
      fragment.position
        .copy(aim)
        .addScaledVector(new T.Vector3(Math.cos(theta) * speed, rise, Math.sin(theta) * speed), elapsed)
      fragment.position.y -= 4.9 * elapsed ** 2
      fragment.rotation.set(theta, elapsed * 9, j * 1.6)
      fragment.scale.set(0.018, 0.018, 0.106).multiplyScalar(clamp(1 - elapsed * 1.91))
      fragment.updateMatrix()
      this.sparks.setMatrixAt(j, fragment.matrix)
    }
    this.sparks.instanceMatrix.needsUpdate = true
  }
}
