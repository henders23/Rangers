import { fieldHeight, fieldWidth, heightAt, perimeterHeight, type Battlefield } from './battlefield.ts'
import * as T from 'three'
import { tileX, tileZ } from './playback.ts'

export const views = ['Tactical', 'Isometric', 'Overhead'] as const
export type View = (typeof views)[number]
export const magnifications = [1, 1.25, 1.5, 2, 2.5, 3]

// The board and its HUD share a 3:2 viewport. Fit the projected volume,
// including the raised scenery, before applying the player's zoom and pan.
export class TacticalCamera {
  private perspective = new T.PerspectiveCamera(36, 1.5, 0.1, 100)
  private ortho = new T.OrthographicCamera(-7.5, 7.5, 5, -5, 0.1, 100)
  camera: T.Camera = this.perspective
  field?: Battlefield
  rotation = 0
  step = 0
  private overhead = false
  private offset = new T.Vector2()
  get zoom() {
    return magnifications[this.step]
  }
  reset() {
    this.step = 0
    this.rotation = 0
    this.offset.set(0, 0)
  }
  pan(dx: number, dy: number) {
    this.offset.add(new T.Vector2(2 * dx, -2 * dy))
  }
  frame(mode: View, focus?: number) {
    const [angle, elevation] =
      mode === 'Tactical'
        ? [-29, 42]
        : mode === 'Isometric'
          ? [-45, (Math.asin(1 / Math.sqrt(3)) * 180) / Math.PI]
          : [0, 79]
    const yaw = T.MathUtils.degToRad(angle + this.rotation * 90)
    const cam = mode === 'Tactical' ? this.perspective : this.ortho
    this.camera = cam
    this.overhead = mode === 'Overhead'
    const halfWidth = this.field ? fieldWidth / 2 : 4
    const halfDepth = this.field ? fieldHeight / 2 : 3
    cam.position.setFromSphericalCoords(halfWidth * 3.5, T.MathUtils.degToRad(90 - elevation), yaw)
    cam.lookAt(0, 0, 0)
    cam.updateMatrixWorld()
    cam.updateProjectionMatrix()

    const bounds = new T.Box2()
    for (const x of [-halfWidth - 0.18, halfWidth + 0.18])
      for (const z of [-halfDepth - 0.24, halfDepth + 0.24])
        for (const y of [this.field ? -0.58 : -0.28, this.field?.gallery ? 2.1 : this.field ? 1.35 : 1.03]) {
          const p = new T.Vector3(x, y, z).project(cam)
          bounds.expandByPoint(new T.Vector2(p.x, p.y))
        }
    // Frame the two visible back walls, including the caps on their open
    // ends. A hidden foreground wall must not shrink the playable area.
    if (this.field) {
      const roof = perimeterHeight(this.field) + 0.14
      const outset = this.field.site === 'outpost' ? 2.55 : 1.56
      for (const side of [-1, 1]) for (const y of [-0.68, roof]) {
        const x = -Math.sign(cam.position.x) * (halfWidth + outset)
        const z = -Math.sign(cam.position.z) * (halfDepth + outset)
        if (Math.abs(cam.position.x) > 0.001) {
          const p = new T.Vector3(x, y, side * (halfDepth + 1.1)).project(cam)
          bounds.expandByPoint(new T.Vector2(p.x, p.y))
        }
        if (Math.abs(cam.position.z) > 0.001) {
          const p = new T.Vector3(side * (halfWidth + 1.1), y, z).project(cam)
          bounds.expandByPoint(new T.Vector2(p.x, p.y))
        }
      }
    }
    const center = bounds.getCenter(new T.Vector2())
    const size = bounds.getSize(new T.Vector2())
    const scale = (1.97 * this.zoom) / Math.max(size.x, size.y)
    if (focus !== undefined) {
      const p = new T.Vector3(tileX(focus, this.field), 0.35 + heightAt(this.field, focus), tileZ(focus, this.field)).project(cam)
      this.offset.set(center.x - p.x, center.y - p.y).multiplyScalar(scale)
    }
    const limit = size
      .multiplyScalar(scale / 2)
      .subScalar(1)
      .max(new T.Vector2())
    this.offset.clamp(limit.clone().negate(), limit)
    const shift = this.offset.clone().sub(center.multiplyScalar(scale))
    cam.projectionMatrix.premultiply(
      new T.Matrix4().set(scale, 0, 0, shift.x, 0, scale, 0, shift.y, 0, 0, 1, 0, 0, 0, 0, 1),
    )
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
  project(x: number, y: number, z: number) {
    const v = new T.Vector3(x, y, z).project(this.camera)
    return { x: 50 * (1 + v.x), y: 50 * (1 - v.y) }
  }
  tileStyle(p: number, unit: boolean) {
    const x = tileX(p, this.field),
      z = tileZ(p, this.field),
      y = heightAt(this.field, p)
    if (unit) {
      const foot = this.project(x, y, z),
        head = this.project(x, y + 1, z)
      // A perspective tile narrows with depth. Keep the model target inside
      // its silhouette so it cannot steal a click from the next row.
      const half = this.camera === this.perspective ? 0.19 : 0.33
      const width =
        Math.abs(this.project(x + half, y, z).x - this.project(x - half, y, z).x) +
        Math.abs(this.project(x, y, z + half).x - this.project(x, y, z - half).x)
      // A raised unit overlaps the floor behind it in oblique views.
      const height = this.overhead
        ? width * 1.8
        : this.field
          ? Math.max(2.5, foot.y - head.y + 0.4) * (y ? 0.64 : 1)
          : Math.max(5, foot.y - head.y + 0.9)
      const top = this.overhead ? foot.y + height * 0.31 : foot.y
      return `left:${foot.x}%;top:${top}%;width:${width}%;height:${height}%;z-index:${Math.round(200 + foot.y)}`
    }
    const points = [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ].map(([dx, dz]) => this.project(x + dx, y, z + dz))
    const xs = points.map((v) => v.x),
      ys = points.map((v) => v.y)
    const left = Math.min(...xs),
      top = Math.min(...ys),
      width = Math.max(...xs) - left,
      height = Math.max(...ys) - top
    const polygon = points
      .map((v) => (100 * (v.x - left)) / width + '% ' + (100 * (v.y - top)) / height + '%')
      .join(',')
    return `left:${left}%;top:${top}%;width:${width}%;height:${height}%;clip-path:polygon(${polygon})`
  }
}
