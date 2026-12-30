import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { atDock, outage } from './dockside.ts'
import { atMarket } from './halfway.ts'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { inYard } from './hulk.ts'
import { noise } from './particles.ts'
import { tileX, tileZ } from './playback.ts'
import { beam, box, drum, type Shape } from './shapes.ts'
import type { Tactical } from './tactics.ts'

// Tall thin things with a light on top. They say how big the place is without standing in front of anybody.
export const lampColour = (t: Tactical) => (inYard(t) ? 0xffa94e : 0xffc27a)
const reach = 2.9

// On top of the walls, well apart, and a few out past the edge of the fight.
export function lampSpots(t: Tactical): [x: number, z: number, foot: number][] {
  if (!inYard(t) && !atDock(t) && !atMarket(t)) return []
  const out: [number, number, number][] = [], far = (x: number, z: number) => out.every(([a, b]) => Math.hypot(a - x, b - z) > 7.5)
  const doors = new Set(t.field!.doors)
  for (const p of t.walls.filter((p) => !doors.has(p)).sort((a, b) => noise(a * 3 + 1) - noise(b * 3 + 1))) {
    const x = tileX(p, t.field), z = tileZ(p, t.field)
    if (out.length < 6 && far(x, z)) out.push([x, z, 0.8])
  }
  const w = fieldWidth / 2, h = fieldHeight / 2
  for (const [x, z] of [[-w - 1.4, h * 0.5], [-w * 0.45, h + 1.4], [w * 0.4, h + 1.4], [w + 2.4, h * 0.6], [w + 2.4, -h * 0.4], [-w - 1.4, -h * 0.55]]) if (far(x, z)) out.push([x, z, 0])
  return out
}

export class Lampposts extends T.Group {
  private key = ''
  private bulbs = new T.MeshBasicMaterial({ fog: false })
  // Adds light and leaves how solid the picture is alone, or the shafts show with the power off.
  private beams = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, depthWrite: false, fog: false, side: T.DoubleSide })
  // Looked down on, a shaft of light is only in the way, so on the board there's just a trace of it.
  film(on: boolean) {
    this.beams.opacity = on ? 1 : 0.22
  }
  set(t: Tactical, light: boolean, paint: T.Material) {
    const spots = lampSpots(t)
    this.visible = !!spots.length
    const key = [spots.join(), light].join('|')
    if (this.visible && key !== this.key) {
      this.key = key
      for (const m of this.children as T.Mesh[]) m.geometry.dispose()
      this.clear()
      const solid: Shape[] = [], lit: Shape[] = [], shafts: Shape[] = []
      for (const [i, [x, z, foot]] of spots.entries()) {
        // The lamp leans in over the fight.
        const turn = Math.atan2(-z, -x), dx = Math.cos(turn) * 0.42, dz = Math.sin(turn) * 0.42, top = foot + reach
        solid.push(beam([x, foot, z], [x, top, z], 0.07, 0x4a4038), drum(x, foot + 0.09, z, 0.13, 0.18, 0x6a3c22), beam([x, top - 0.04, z], [x + dx, top + 0.08, z + dz], 0.05, 0x4a4038), drum(x + dx, top + 0.06, z + dz, 0.26, 0.16, 0x54462f, 'y', 0.1))
        if (i % 2) solid.push(box(x, foot + 1.5, z, 0.16, 0.3, 0.13, 0x7a5a2a))
        lit.push(drum(x + dx, top - 0.03, z + dz, 0.17, 0.04, 0xffffff))
        if (light) continue
        const cone = new T.CylinderGeometry(0.2, 1.7, top - 0.1, 18, 4, true).toNonIndexed(), at = cone.attributes.position, c = new Float32Array(at.count * 3)
        for (let k = 0; k < at.count; k++) c.fill(((at.getY(k) + (top - 0.1) / 2) / top) ** 2 * 0.17, k * 3, k * 3 + 3)
        cone.deleteAttribute('uv')
        cone.setAttribute('color', new T.BufferAttribute(c, 3))
        shafts.push(cone.translate(x + dx, (top - 0.1) / 2, z + dz))
      }
      for (const [parts, mat] of [[solid, paint], [lit, this.bulbs], [shafts, this.beams]] as const) {
        if (!parts.length) continue
        const mesh = new T.Mesh(mergeGeometries(parts)!, mat)
        for (const g of parts) g.dispose()
        mesh.frustumCulled = false
        mesh.castShadow = false
        this.add(mesh)
      }
    }
    const on = !outage(t)
    this.bulbs.color.setHex(on ? lampColour(t) : 0x0c0a08).multiplyScalar(on ? 4 : 1)
    this.beams.color.setHex(on ? lampColour(t) : 0)
  }
}
