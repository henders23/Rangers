import { fieldHeight, fieldWidth, heightAt, type Battlefield } from './battlefield.ts'
import * as T from 'three'
import { tileX, tileZ } from './playback.ts'
import { drift, type Drift } from './soldierMotion.ts'

export const views = ['Tactical', 'Isometric', 'Overhead'] as const
export type Place = { x: number; y: number; z: number }
export type View = (typeof views)[number]
export const magnifications = [1, 1.25, 1.5, 2, 2.5, 3, 4]

// Which way round to start, so the squad's got its back to you and the deck in front of it.
export function facing(squad: number[], field: Battlefield) {
  const n = squad.length || 1
  const x = -squad.reduce((s, p) => s + tileX(p, field), 0) / n / fieldWidth, z = -squad.reduce((s, p) => s + tileZ(p, field), 0) / n / fieldHeight
  const size = Math.hypot(x, z)
  // In the middle of it there's no back to have.
  if (size < 0.14) return 0
  const ahead = (turn: number) => {
    const yaw = T.MathUtils.degToRad(-29 + turn * 90)
    return (-x * Math.sin(yaw) - z * Math.cos(yaw)) / size
  }
  return ahead(0) > 0.3 ? 0 : [1, -1, 2].sort((a, b) => ahead(b) - ahead(a))[0]
}

// The board and its HUD share a 3:2 viewport. Fit the projected volume,
// including the raised scenery, before applying the player's zoom and pan.
export class TacticalCamera {
  private perspective = new T.PerspectiveCamera(36, 1.5, 0.1, 100)
  private ortho = new T.OrthographicCamera(-7.5, 7.5, 5, -5, 0.1, 100)
  camera: T.PerspectiveCamera | T.OrthographicCamera = this.perspective
  field?: Battlefield
  rotation = 0
  // The way round it starts, and goes back to.
  home = 0
  step = 0
  // Width over height.
  aspect = 1.5
  private overhead = false
  private offset = new T.Vector2()
  // Where the picture is now. It glides to wherever it's been told to go.
  private shown = { turn: 0, zoom: 1, x: 0, y: 0 }
  private speed = { turn: 0, zoom: 0, x: 0, y: 0 }
  // On, frame() only says where to go, and glide() takes it there.
  gliding = false
  // Something standing along the north side that's worth keeping in the picture, and how high up it goes.
  tall = 0
  // How far past the edge of the deck a closer picture may go, so whoever's in the corner can be in the middle.
  slack = 0
  // Moved by hand, so it can go a bit past the edge even with the whole deck in the picture.
  private loose = false
  get zoom() {
    // The wheel can stop anywhere between two of them.
    const low = Math.floor(this.step), a = magnifications[low], b = magnifications[low + 1] ?? a
    return a * (b / a) ** (this.step - low)
  }
  reset() {
    this.step = 0
    // The short way round.
    this.shown.turn -= 4 * Math.round(this.shown.turn / 4)
    this.rotation = this.home
    this.offset.set(0, 0)
    this.loose = false
  }
  // `held` is a hand on the picture: it goes exactly where the hand does.
  pan(dx: number, dy: number, held = false) {
    this.loose = true
    this.offset.add(new T.Vector2(2 * dx, -2 * dy))
    if (held) {
      this.shown.x += 2 * dx
      this.shown.y -= 2 * dy
    }
  }
  // The bit of deck in the middle of the picture, once it's got where it's going.
  private middle(mode: View): Place {
    this.place(mode, this.rotation, this.zoom, this.offset)
    const a = new T.Vector3(0, 0, -1).unproject(this.camera), b = new T.Vector3(0, 0, 1).unproject(this.camera)
    const p = a.lerp(b, (a.y - 0.35) / (a.y - b.y))
    return { x: p.x, y: 0, z: p.z }
  }
  // Turn the deck by hand, round whatever's in the middle. `by` is in quarter turns.
  spin(mode: View, by: number) {
    const at = this.middle(mode), was = this.offset.clone(), s = this.shown
    this.rotation += by
    s.turn += by
    this.place(mode, this.rotation, this.zoom, this.offset, at)
    s.x += this.offset.x - was.x
    s.y += this.offset.y - was.y
    this.place(mode, s.turn, s.zoom, new T.Vector2(s.x, s.y))
  }
  // Zoom, keeping whatever's under a point of the board where it is. The point runs from 0 to 1.
  zoomAt(step: number, x: number, y: number) {
    const was = this.zoom
    this.step = Math.max(0, Math.min(magnifications.length - 1, step))
    const at = new T.Vector2(2 * x - 1, 1 - 2 * y)
    this.offset.sub(at).multiplyScalar(this.zoom / was).add(at)
  }
  // Take the picture a little further. Says whether it moved.
  glide(mode: View, gap: number) {
    const s = this.shown, v = this.speed
    const far = Math.max(Math.abs(this.rotation - s.turn), Math.abs(Math.log(this.zoom / s.zoom)), Math.abs(this.offset.x - s.x), Math.abs(this.offset.y - s.y))
    const pace = Math.max(...Object.values(v).map(Math.abs))
    if (!far && !pace) return false
    if (far < 0.0008 && pace < 0.00001) {
      Object.assign(s, { turn: this.rotation, zoom: this.zoom, x: this.offset.x, y: this.offset.y })
      Object.assign(v, { turn: 0, zoom: 0, x: 0, y: 0 })
    } else {
      // It leaves as gently as it arrives.
      const go = (k: keyof typeof s, at: number, to: number) => {
        const d: Drift = { at, speed: v[k] }, now = drift(d, to, 210, gap)
        v[k] = d.speed
        return now
      }
      s.turn = go('turn', s.turn, this.rotation)
      s.zoom = Math.exp(go('zoom', Math.log(s.zoom), Math.log(this.zoom)))
      s.x = go('x', s.x, this.offset.x)
      s.y = go('y', s.y, this.offset.y)
    }
    this.place(mode, s.turn, s.zoom, new T.Vector2(s.x, s.y))
    return true
  }
  // `focus` is a tile, or a place on the way to one.
  frame(mode: View, focus?: number | Place) {
    if (focus !== undefined) this.loose = false
    this.place(mode, this.rotation, this.zoom, this.offset, focus)
    const s = this.shown
    if (!this.gliding) {
      Object.assign(s, { turn: this.rotation, zoom: this.zoom, x: this.offset.x, y: this.offset.y })
      Object.assign(this.speed, { turn: 0, zoom: 0, x: 0, y: 0 })
    }
    else this.place(mode, s.turn, s.zoom, new T.Vector2(s.x, s.y))
  }
  private place(mode: View, turn: number, zoom: number, offset: T.Vector2, focus?: number | Place) {
    const [angle, elevation] =
      mode === 'Tactical'
        ? [-29, 42]
        : mode === 'Isometric'
          ? [-45, (Math.asin(1 / Math.sqrt(3)) * 180) / Math.PI]
          : [0, 79]
    const yaw = T.MathUtils.degToRad(angle + turn * 90)
    const cam = mode === 'Tactical' ? this.perspective : this.ortho
    this.camera = cam
    this.perspective.aspect = this.aspect
    this.ortho.right = 5 * this.aspect
    this.ortho.left = -this.ortho.right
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
        for (const y of [this.field ? -0.58 : -0.28, this.field?.top ? 2.7 : this.field?.loft.size ? 2.1 : this.field ? 1.35 : 1.03]) {
          const p = new T.Vector3(x, y, z).project(cam)
          bounds.expandByPoint(new T.Vector2(p.x, p.y))
        }
    // Not from the back of it.
    const over = cam.position.z > -halfDepth ? this.tall : 0
    if (over) for (const x of [-halfWidth, halfWidth]) {
      const p = new T.Vector3(x, over, -halfDepth - 2).project(cam)
      bounds.expandByPoint(new T.Vector2(p.x, p.y))
    }
    const center = bounds.getCenter(new T.Vector2())
    const size = bounds.getSize(new T.Vector2())
    const scale = (1.97 * zoom) / Math.max(size.x, size.y)
    if (focus !== undefined) {
      const at = typeof focus === 'number' ? { x: tileX(focus, this.field), y: heightAt(this.field, focus), z: tileZ(focus, this.field) } : focus
      const p = new T.Vector3(at.x, 0.35 + at.y + over * 0.4, at.z).project(cam)
      offset.set(center.x - p.x, center.y - p.y).multiplyScalar(scale)
    }
    const limit = size
      .multiplyScalar(scale / 2)
      .subScalar(1)
      .max(new T.Vector2())
      // Less of it above and below, where there's only dark to look at.
      .add(new T.Vector2(1, 0.6).multiplyScalar(this.slack * Math.min(1, Math.max(this.loose ? 0.6 : 0, (zoom - 1) * 4))))
    offset.clamp(limit.clone().negate(), limit)
    const shift = offset.clone().sub(center.multiplyScalar(scale))
    cam.projectionMatrix.premultiply(
      new T.Matrix4().set(scale, 0, 0, shift.x, 0, scale, 0, shift.y, 0, 0, 1, 0, 0, 0, 0, 1),
    )
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
  project(x: number, y: number, z: number) {
    const v = new T.Vector3(x, y, z).project(this.camera)
    return { x: 50 * (1 + v.x), y: 50 * (1 - v.y) }
  }
  // `at` is where a unit has got to, if it's on its way to the tile.
  tileStyle(p: number, unit: boolean, at?: { x: number; y: number; z: number }) {
    const { x, y, z } = at ?? { x: tileX(p, this.field), y: heightAt(this.field, p), z: tileZ(p, this.field) }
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
      const crown = foot.y - this.project(x, y + (this.overhead ? 0.4 : 1.78), z).y
      const lift = 18 + (100 * (crown + (this.overhead ? width : 0))) / height
      return `--lift:${lift.toFixed(1)}%;left:${foot.x}%;top:${top}%;width:${width}%;height:${height}%;z-index:${Math.round(200 + foot.y)}`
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
