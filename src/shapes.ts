import * as T from 'three'

// Boxes, drums and girders, each with its own colour, ready to be merged into one thing.
export type Shape = T.BufferGeometry
const colour = new T.Color()
export function tint(g: Shape, hex: number, shade = 1) {
  const s = g.index ? g.toNonIndexed() : g, n = s.attributes.position.count, c = new Float32Array(n * 3)
  colour.setHex(hex).multiplyScalar(shade)
  for (let i = 0; i < n; i++) colour.toArray(c, i * 3)
  for (const name of Object.keys(s.attributes)) if (name !== 'position' && name !== 'normal') s.deleteAttribute(name)
  return s.setAttribute('color', new T.BufferAttribute(c, 3))
}
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, hex: number, turn: [number, number, number] = [0, 0, 0]) =>
  tint(new T.BoxGeometry(w, h, d).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(x, y, z), hex)
export const drum = (x: number, y: number, z: number, r: number, long: number, hex: number, axis: 'x' | 'y' | 'z' = 'y', r2 = r, sides = 16) => {
  const g = new T.CylinderGeometry(r2, r, long, sides)
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  return tint(g.translate(x, y, z), hex)
}
// A girder from one place to another.
export function beam(a: T.Vector3Tuple, b: T.Vector3Tuple, thick: number, hex: number) {
  const from = new T.Vector3(...a), to = new T.Vector3(...b), way = to.clone().sub(from), long = way.length()
  const g = new T.BoxGeometry(thick, long, thick)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.normalize()))
  return tint(g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), hex)
}
// Two rails with zigzags between them, which is all a crane is.
export function lattice(out: Shape[], a: T.Vector3Tuple, b: T.Vector3Tuple, wide: number, hex: number, bays: number) {
  const from = new T.Vector3(...a), way = new T.Vector3(...b).sub(from), off = Math.abs(way.y) > Math.abs(way.x) + Math.abs(way.z) ? new T.Vector3(wide, 0, 0) : new T.Vector3(0, wide, 0)
  const spot = (k: number, s: number) => from.clone().addScaledVector(way, k).addScaledVector(off, s).toArray() as T.Vector3Tuple
  out.push(beam(spot(0, -0.5), spot(1, -0.5), wide * 0.16, hex), beam(spot(0, 0.5), spot(1, 0.5), wide * 0.16, hex))
  for (let i = 0; i < bays; i++) out.push(beam(spot(i / bays, i % 2 ? 0.5 : -0.5), spot((i + 1) / bays, i % 2 ? -0.5 : 0.5), wide * 0.1, hex))
}
