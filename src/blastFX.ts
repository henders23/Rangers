import * as T from 'three'
import { surfaces } from './surfaces.ts'
import { heightAt } from './battlefield.ts'
import { impactAt, tileX, tileZ, type Sequence } from './playback.ts'
import type { Tactical } from './tactics.ts'

// All effects follow the playback clock, including when a cinematic is skipped.
export class BlastFX extends T.Group {
  private frag = new T.Mesh(new T.SphereGeometry(0.083, 10, 8), new T.MeshBasicMaterial({ color: 0xffd069 }))
  private flash = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({
    color: 0xffae38, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }))
  private bloom = new T.Sprite(new T.SpriteMaterial({
    map: surfaces.pool.map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xff8523,
  }))
  get positionOfFlash() { return this.flash.position }
  get brightness() { return this.bloom.visible ? this.bloom.material.opacity : 0 }
  private wave = new T.Mesh(new T.RingGeometry(0.92, 1, 40), new T.MeshBasicMaterial({
    color: 0xff7035, transparent: true, depthWrite: false,
  }))
  private debris = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: 0xffd17a }), 32)
  constructor() {
    super()
    this.visible = false
    this.debris.frustumCulled = false
    this.wave.rotation.x = -Math.PI / 2
    this.add(this.frag, this.flash, this.bloom, this.wave, this.debris)
  }
  paint(t: Tactical, track: Sequence, time: number) {
    this.visible = false
    const clip = track.clips.find((c) => time >= c.start && time < c.start + c.length)
    if (!clip || clip.cue.kind !== 'blast') return
    const { from, to, grenade } = clip.cue
    const u = (time - clip.start) / clip.length
    const impact = impactAt(clip.cue)
    const breach = clip.cue.breach
    const at = (p: number) => new T.Vector3(tileX(p, t.field), heightAt(t.field, p), tileZ(p, t.field))
    const target = at(to)
    this.visible = true
    this.frag.visible = u < impact
    this.bloom.visible = this.flash.visible = this.wave.visible = this.debris.visible = !this.frag.visible
    if (this.frag.visible) {
      if (breach) {
        this.frag.visible = u >= 0.29
        this.frag.position.lerpVectors(at(from), target, (u - 0.29) / (impact - 0.29))
        this.frag.position.y += 0.46
        return
      }
      const f = u / impact
      this.frag.position.lerpVectors(grenade ? at(from) : target, target, f)
      this.frag.position.y += grenade ? 0.64 * (1 - f) + 5.6 * f * (1 - f) + 0.12 : 0.28
      return
    }
    const progress = (u - impact) / (1 - impact)
    this.wave.visible = !breach
    this.wave.position.copy(target)
    this.wave.position.y += 0.045
    this.wave.scale.setScalar(1.49 * Math.sqrt(progress))
    this.wave.material.opacity = (1 - progress) ** 2
    this.flash.position.copy(target)
    this.flash.position.y += 0.25 + progress * 0.42
    this.flash.scale.setScalar((0.22 + Math.sqrt(progress) * 1.06) * (breach ? 0.52 : 1))
    this.flash.material.opacity = (1 - progress) ** 3
    this.bloom.position.copy(this.flash.position)
    this.bloom.scale.setScalar((1.81 + Math.sqrt(progress) * 2.83) * (breach ? 0.48 : 1))
    this.bloom.material.opacity = (1 - progress) ** 2 * (breach ? 0.61 : 1)
    const dt = progress * 0.56
    const part = new T.Object3D()
    for (let i = 0; i < this.debris.count; i++) {
      const angle = i * 2.4
      const radius = dt * (0.6 + (i % 9) * 0.23)
      const y = 0.24 + dt * (1 + (i % 7) * 0.45) - 4.9 * dt * dt
      part.position.copy(target).add(new T.Vector3(Math.sin(angle) * radius, y, Math.cos(angle) * radius))
      part.rotation.set(angle, dt * 11, i)
      part.scale.set(0.036, 0.036, 0.13).multiplyScalar(y > 0 ? 1 - progress : 0)
      part.updateMatrix()
      this.debris.setMatrixAt(i, part.matrix)
    }
    this.debris.instanceMatrix.needsUpdate = true
  }
}
