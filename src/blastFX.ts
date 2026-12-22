import * as T from 'three'
import { heightAt } from './battlefield.ts'
import { dark, Mask, noise, Particles } from './particles.ts'
import { tileX, tileZ, type Sequence } from './playback.ts'
import type { Tactical } from './tactics.ts'

const clamp = (n: number) => T.MathUtils.clamp(n, 0, 1)
// All effects follow the playback clock, including when a cinematic is skipped.
export class BlastFX extends T.Group {
  readonly flash = dark()
  private frag = new T.Mesh(new T.IcosahedronGeometry(0.06, 1), new T.MeshStandardMaterial({ color: 0x4c5648, metalness: 0.4, roughness: 0.5 }))
  private debris = new T.InstancedMesh(new T.DodecahedronGeometry(0.5), new T.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.9 }), 60)
  private puffs = new Particles(190)
  constructor() {
    super()
    this.visible = false
    this.debris.frustumCulled = false
    this.debris.castShadow = true
    this.add(this.frag, this.debris, this.puffs)
  }
  paint(t: Tactical, track: Sequence, time: number) {
    this.visible = false
    this.flash.power = 0
    const clip = track.clips.find((c) => time >= c.start && time < c.start + c.length)
    if (!clip || clip.cue.kind !== 'blast') return
    const { from, to, grenade } = clip.cue
    const u = (time - clip.start) / clip.length
    const impact = grenade ? 0.51 : 0.12
    const at = (p: number) => new T.Vector3(tileX(p, t.field), heightAt(t.field, p), tileZ(p, t.field))
    const target = at(to)
    this.visible = true
    this.frag.visible = u < impact && grenade
    this.debris.visible = u >= impact
    const { puffs } = this
    puffs.begin()
    if (u < impact) {
      const f = u / impact
      if (grenade) {
        const path = (g: number) => {
          const p = at(from).lerp(target, g)
          p.y += 0.64 * (1 - g) + 5.6 * g * (1 - g) + 0.06
          return p
        }
        this.frag.position.copy(path(f))
        this.frag.rotation.set(f * 13, f * 9, 0)
        for (let i = 1; i < 7; i++) if (f - i * 0.022 > 0)
          puffs.push({ at: path(f - i * 0.022), size: 0.07 + i * 0.012, color: 0xa8a59c, alpha: 0.22 - i * 0.03, mask: Mask.smoke, turn: i })
        puffs.push({ at: this.frag.position, size: 0.16, color: 0xff5a2a, alpha: 0.5 + 0.5 * Math.sin(f * 40), add: 1 })
      } else puffs.push({ at: target.setY(target.y + 0.4), size: 0.5 + f, color: 0xffa040, alpha: f, add: 1 })
      puffs.end()
      return
    }
    const progress = (u - impact) / (1 - impact)
    const dt = progress * (grenade ? 0.75 : 0.95)
    const big = grenade ? 1 : 1.3
    const center = target.clone().setY(target.y + 0.28)
    const pop = clamp(1 - progress / 0.14)
    this.flash.at.copy(center).setY(center.y + 0.5)
    this.flash.color = 0xff9440
    this.flash.power = 70 * big * clamp(1 - progress / 0.5) ** 2
    puffs.push({ at: center, size: 3 * big, color: 0xffb066, alpha: pop * 0.4, add: 1, bright: 2 })
    puffs.push({ at: center, size: 1.1 * big, color: 0xfff0cc, alpha: pop, add: 1, bright: 4 })
    // A dust ring races along the floor ahead of the smoke.
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * 6.283 + noise(i) * 0.3
      const r = 2 * big * (1 - (1 - clamp(progress * 1.4)) ** 3)
      puffs.push({ at: new T.Vector3(center.x + Math.cos(a) * r, target.y + 0.12 + 0.1 * noise(i + 5), center.z + Math.sin(a) * r),
        size: 0.35 + progress * 0.9, color: 0x6b6256, alpha: 0.3 * (1 - progress) * clamp(progress * 12), mask: Mask.smoke, turn: i + progress })
    }
    for (let i = 0; i < 30; i++) {
      const a = noise(i + 11) * 6.283, up = noise(i + 23), out = (0.25 + 0.7 * noise(i + 37)) * (1.1 - up * 0.6)
      const spread = big * (1 - (1 - clamp(progress * 1.5)) ** 4)
      const p = new T.Vector3(center.x + Math.cos(a) * out * spread, center.y + (up * 1.05 + 0.9 * progress * progress + 0.3 * progress) * spread, center.z + Math.sin(a) * out * spread)
      const heat = i % 3 ? 0 : clamp(1 - progress / (0.24 + 0.22 * noise(i + 61)))
      const scale = (0.55 + 0.55 * noise(i + 71)) * big * (0.55 + 0.9 * Math.sqrt(progress))
      puffs.push({ at: p, size: scale * (1 + 0.5 * progress), color: [0x2c2825, 0x3d3832, 0x524b42, 0x6b6256][Math.floor(noise(i + 81) * 4)], alpha: 0.82 * clamp((1 - progress) * 1.6) * clamp(progress * 14), mask: Mask.smoke, turn: i + progress * (noise(i) - 0.5) })
      if (heat > 0.22) puffs.push({ at: p.clone().lerp(center, 0.45), size: scale * 0.8, color: heat > 0.8 ? 0xffb050 : heat > 0.3 ? 0xff5a10 : 0xd24a08,
        alpha: (heat - 0.22) ** 0.8, add: 0.35 + 0.4 * heat, mask: Mask.smoke, turn: i * 2 - progress, bright: 0.7 + 1.7 * heat })
    }
    for (let i = 0; i < 40; i++) {
      const a = noise(i + 101) * 6.283, speed = big * (2.4 + 4.6 * noise(i + 131)), climb = 1 + 4.4 * noise(i + 151)
      const life = clamp(1 - progress / (0.35 + 0.6 * noise(i + 171)))
      const y = center.y + climb * dt - 4.9 * dt * dt
      if (!life || y < target.y) continue
      const flight = new T.Vector3(Math.cos(a) * speed, climb - 9.8 * dt, Math.sin(a) * speed)
      puffs.push({ at: new T.Vector3(center.x + Math.cos(a) * speed * dt, y, center.z + Math.sin(a) * speed * dt), along: flight.multiplyScalar(-0.035),
        size: 0.03, color: 0xffab48, alpha: life, add: 1, bright: 2.2 })
    }
    puffs.end()
    const part = new T.Object3D()
    for (let i = 0; i < this.debris.count; i++) {
      const a = noise(i + 201) * 6.283, speed = big * (0.8 + 2.6 * noise(i + 211)), climb = 1.4 + 3 * noise(i + 221)
      const land = climb / 4.9, s = Math.min(dt, land)
      part.position.set(target.x + Math.cos(a) * speed * s, target.y + 0.02 + Math.max(0, climb * s - 4.9 * s * s), target.z + Math.sin(a) * speed * s)
      part.rotation.set(a * 3 + s * 14, s * 11, i)
      part.scale.set(1, 0.6, 0.8).multiplyScalar(0.03 + 0.08 * noise(i + 231) ** 2)
      part.updateMatrix()
      this.debris.setMatrixAt(i, part.matrix)
    }
    this.debris.instanceMatrix.needsUpdate = true
  }
}
