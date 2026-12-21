import * as T from 'three'
import { tileX, tileZ } from './playback.ts'
import type { Tactical } from './tactics.ts'

// One dynamic buffer for the exposed cables. A fixed sample is used by
// reduced-motion mode. The electrical arcs are purely visual.
export class ArcFX extends T.LineSegments {
  private points = new T.BufferAttribute(new Float32Array(3 * 2 * 8 * 3), 3)
  constructor() {
    super(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffefac, blending: T.AdditiveBlending }))
    this.geometry.setAttribute('position', this.points)
    this.frustumCulled = false
    this.visible = false
  }
  paint(t: Tactical, time: number) {
    const cells = t.field?.live
    this.visible = !!cells?.length
    if (!cells?.length) return
    let i = 0
    for (const p of cells) {
      const x = tileX(p, t.field), z = tileZ(p, t.field)
      const phase = p * 17 + Math.floor(time / 85) * 27
      for (let j = 0; j <= 8; j++) {
        const lift = Math.sin(Math.PI * j / 8) * (0.13 + 0.114 * Math.sin(phase + j * 55))
        const depth = 0.16 * Math.sin(phase * 31 + j * 9)
        this.points.setXYZ(i++, x + (j - 4) * 0.1, 0.04 + lift, z + depth)
        if (j > 0 && j < 8)
          this.points.setXYZ(i++, x + (j - 4) * 0.1, 0.04 + lift, z + depth)
      }
    }
    this.geometry.setDrawRange(0, i)
    this.points.needsUpdate = true
  }
}
