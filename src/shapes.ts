import * as T from 'three'
import { noise } from './particles.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Boxes, drums and girders, each with its own colour, ready to be merged into one thing.
export type Shape = T.BufferGeometry
const colour = new T.Color()
export function tint(g: Shape, hex: number, shade = 1) {
  const s = g.index ? g.toNonIndexed() : g, n = s.attributes.position.count, c = new Float32Array(n * 3)
  colour.setHex(hex).multiplyScalar(shade)
  for (let i = 0; i < n; i++) colour.toArray(c, i * 3)
  for (const name of Object.keys(s.attributes)) if (name !== 'position' && name !== 'normal') s.deleteAttribute(name)
  return s.setAttribute('color', new T.BufferAttribute(c, 3)).setAttribute('edge', new T.BufferAttribute(new Float32Array(n * 4), 4))
}
// How far each corner of a box is from the middle of its side, and how big the side is. `worked` rounds them off with it.
function sided(g: Shape, w: number, h: number, d: number) {
  const e = g.attributes.edge as T.BufferAttribute
  for (let i = 0; i < 36; i++) {
    const face = Math.floor(i / 6), [a, b] = face < 2 ? [d, h] : face < 4 ? [w, d] : [w, h]
    // Two triangles a side, in the order BoxGeometry writes them: 0 2 1, then 2 3 1.
    const k = [0, 2, 1, 2, 3, 1][i % 6]
    e.setXYZW(i, (k % 2 ? 0.5 : -0.5) * a, (k < 2 ? 0.5 : -0.5) * b, a / 2, b / 2)
  }
  return g
}
// Nothing real has a perfect corner. Edges catch the light, paint's gone where they've been knocked, and anything
// a metre across is made of plates, bolted on. It's all worked out in the paint, so it costs no more to build.
export function worked<M extends T.Material>(mat: M, plates: 'steel' | 'stone' | '' = 'steel') {
  const was = mat.onBeforeCompile.bind(mat), key = mat.customProgramCacheKey.bind(mat)
  mat.onBeforeCompile = (shader, renderer) => {
    was(shader, renderer)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 edge;\nvarying vec4 vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge=edge;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vEdge;
float chip(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);
return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 toEdge=vEdge.zw-abs(vEdge.xy);
float rim=min(toEdge.x,toEdge.y), small=min(vEdge.z,vEdge.w), bevel=clamp(small*.24,.004,.028), dab=max(fwidth(vEdge.x),fwidth(vEdge.y));
float made=vEdge.z>0.?clamp(bevel/(dab*.8+1e-5),0.,1.):0.;
vec2 crumb=vEdge.xy*17.+vEdge.zw*31.;
// Only bother where there's an edge to knock.
float knocks=made>0.&&rim<bevel*3.?chip(crumb)*.65+chip(crumb*3.1)*.35:0.;
float rub=made*(1.-smoothstep(bevel*.35,bevel*(.7+2.2*knocks),rim))*smoothstep(.3,.62,knocks);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+vec3(.045,.042,.038),rub*.8);
diffuseColor.rgb*=1.-.22*made*smoothstep(bevel*4.5,bevel*1.2,rim)*(1.-rub);
${plates ? `if(made>0.&&small>.42){
  vec2 count=max(vec2(1.),floor(vEdge.zw*2./.85)), wide=vEdge.zw*2./count, cell=mod(vEdge.xy+vEdge.zw,wide), side=min(cell,wide-cell);
  float seam=min(count.x>1.?side.x:9.,count.y>1.?side.y:9.), crisp=clamp(.022/(dab+1e-5),0.,1.);
  diffuseColor.rgb*=1.-.42*crisp*(1.-smoothstep(.006,.016,seam));
  diffuseColor.rgb*=1.+.16*crisp*(smoothstep(.014,.02,seam)-smoothstep(.02,.034,seam));
  ${plates === 'steel' ? `float bolt=length(side-.07);
  diffuseColor.rgb*=1.+crisp*(.3*(1.-smoothstep(.01,.016,bolt))-.3*(smoothstep(.012,.018,bolt)-smoothstep(.018,.032,bolt)));` : ''}
  vec2 plate=floor((vEdge.xy+vEdge.zw)/wide);
  diffuseColor.rgb*=.93+.14*fract(sin(dot(plate+floor(vEdge.zw*9.),vec2(12.99,78.23)))*4375.5);
}` : ''}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition);
vec2 ex=dFdx(vEdge.xy),ey=dFdy(vEdge.xy);
if(made>0.&&rim<bevel*1.5){
  float turn=ex.x*ey.y-ex.y*ey.x;
  if(abs(turn)>1e-9){
    vec3 along=(py*ex.y-px*ey.y)*sign(turn),upward=(px*ey.x-py*ex.x)*sign(turn);
    along/=max(length(along),1e-9);upward/=max(length(upward),1e-9);
    vec2 lean=sign(vEdge.xy)*(1.-smoothstep(vec2(0.),vec2(bevel*1.5),vEdge.zw-abs(vEdge.xy)));
    vec3 eased=normal+made*.75*(along*lean.x+upward*lean.y);
    if(dot(eased,eased)>1e-4)normal=normalize(eased);
  }
}`)
  }
  mat.customProgramCacheKey = () => key() + ' worked ' + plates
  return mat
}
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, hex: number, turn: [number, number, number] = [0, 0, 0]) =>
  sided(tint(new T.BoxGeometry(w, h, d).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(x, y, z), hex), w, h, d)
export const drum = (x: number, y: number, z: number, r: number, long: number, hex: number, axis: 'x' | 'y' | 'z' = 'y', r2 = r, sides = 16) => {
  const g = new T.CylinderGeometry(r2, r, long, sides)
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  return tint(g.translate(x, y, z), hex)
}
// A lump of rock with flat breaks in it. Eighty faces, or twenty for one that's a long way off.
export function boulder(x: number, y: number, z: number, r: number, squash: number, hex: number, seed: number, fine = true) {
  const g = new T.IcosahedronGeometry(1, fine ? r > 1 ? 2 : 1 : 0), at = g.attributes.position, v = new T.Vector3(), c = new Float32Array(at.count * 3)
  // Slice bits off it, which is how rock breaks.
  const cuts = Array.from({ length: 6 }, (_, i) => new T.Vector3(noise(seed + i) - 0.5, noise(seed + i * 3 + 1) - 0.4, noise(seed + i * 5 + 2) - 0.5).normalize())
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i)
    v.multiplyScalar(0.92 + 0.3 * noise(Math.round(v.x * 40) + Math.round(v.y * 40) * 7 + Math.round(v.z * 40) * 13 + seed))
    cuts.forEach((n, k) => { const over = v.dot(n) - 0.62 - 0.25 * noise(seed + k * 9); if (over > 0) v.addScaledVector(n, -over) })
    at.setXYZ(i, v.x * r, v.y * r * squash, v.z * r)
  }
  g.rotateY(seed)
  g.computeVertexNormals()
  const n = g.attributes.normal
  for (let i = 0; i < at.count; i++) colour.setHex(hex).multiplyScalar(0.62 + 0.42 * Math.max(0, n.getY(i)) + 0.22 * noise(Math.floor(i / 3) + seed)).toArray(c, i * 3)
  return (tint(g, hex).setAttribute('color', new T.BufferAttribute(c, 3)) as Shape).translate(x, y, z)
}
// Leaves, every one of them, growing out from the middle.
export function leaves(x: number, y: number, z: number, r: number, hexes: number[], many: number, seed: number) {
  const pos: number[] = [], c: number[] = [], out = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(0, 1, 0), a = new T.Vector3(), tip = new T.Vector3()
  for (let i = 0; i < many; i++) {
    const turn = i * 2.4 + noise(seed + i), high = 1 - 2 * (i + 0.5) / many * 0.8, flat = Math.sqrt(1 - high * high)
    out.set(Math.cos(turn) * flat, high, Math.sin(turn) * flat)
    side.crossVectors(out, up).normalize().applyAxisAngle(out, (noise(seed + i * 7) - 0.5) * 2)
    const far = r * (0.75 + 0.5 * noise(seed + i * 3)), wide = r * (0.26 + 0.14 * noise(seed + i * 5))
    a.copy(out).multiplyScalar(far * 0.35)
    tip.copy(out).multiplyScalar(far * 1.15).y -= r * 0.25
    const mid = out.clone().multiplyScalar(far * 0.85), left = mid.clone().addScaledVector(side, wide), right = mid.clone().addScaledVector(side, -wide)
    colour.setHex(hexes[Math.floor(noise(seed + i * 11) * hexes.length)]).multiplyScalar(0.55 + 0.35 * (high + 1) / 2 + 0.35 * noise(seed + i * 13))
    for (const [p, dim] of [[a, 0.45], [left, 1], [tip, 1.1], [a, 0.45], [tip, 1.1], [right, 0.85]] as const) pos.push(x + p.x, y + p.y, z + p.z), c.push(colour.r * dim, colour.g * dim, colour.b * dim)
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return tint(g, 0).setAttribute('color', new T.Float32BufferAttribute(c, 3)) as Shape
}
// A tree trunk, or what's left of one: bark in ridges, roots going out at the bottom, rings where the saw went.
export function trunk(x: number, z: number, r: number, high: number, bark: number, cut: number, seed: number, sides = 14) {
  const pos: number[] = [], c: number[] = [], rows: [number, number][] = [[0, 1.5], [0.28, 1.08], [1, 0.94]]
  const spot = (i: number, k: number) => {
    const a = (i % sides) / sides * Math.PI * 2, [h, out] = rows[k], root = k ? 0 : 0.5 * Math.max(0, Math.sin(a * 4 + seed)) ** 2, ridge = (i % 2 ? -0.07 : 0.05) + 0.08 * (noise(seed + i % sides) - 0.5)
    return [Math.cos(a) * r * (out + root + ridge), h * high + (k === 2 ? 0.07 * high * (noise(seed + i % sides * 3) - 0.5) : 0), Math.sin(a) * r * (out + root + ridge)]
  }
  const push = (p: number[], hex: number, dim: number) => { pos.push(x + p[0], p[1], z + p[2]); colour.setHex(hex).multiplyScalar(dim); c.push(colour.r, colour.g, colour.b) }
  for (let i = 0; i < sides; i++) {
    const dim = i % 2 ? 0.6 : 1.1
    for (let k = 0; k < 2; k++) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) push(spot(i + a, k + b), bark, dim * (0.7 + 0.2 * (k + b)))
    // Four rings, light and dark.
    for (let k = 0; k < 4; k++) {
      const ring = (a: number, u: number) => { const p = spot(i + a, 2), v = u / 4; return [p[0] * v, high * (1 - v) + p[1] * v, p[2] * v] }
      const hex = k === 3 ? bark : cut, tone = k % 2 ? 0.72 : 1
      for (const [a, b] of k ? [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]] : [[0, 0], [1, 1], [0, 1]]) push(ring(a, k + b), hex, tone)
    }
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.computeVertexNormals()
  return tint(g, 0).setAttribute('color', new T.Float32BufferAttribute(c, 3)) as Shape
}
// A girder from one place to another.
export function beam(a: T.Vector3Tuple, b: T.Vector3Tuple, thick: number, hex: number) {
  const from = new T.Vector3(...a), to = new T.Vector3(...b), way = to.clone().sub(from), long = way.length()
  const g = new T.BoxGeometry(thick, long, thick)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.normalize()))
  return sided(tint(g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), hex), thick, long, thick)
}
// The same in rolled steel: two flanges, a web, and a plate at each end to bolt it down. Thin ones stay square.
export function rolled(a: T.Vector3Tuple, b: T.Vector3Tuple, thick: number, hex: number) {
  if (thick < 0.2) return beam(a, b, thick, hex)
  const from = new T.Vector3(...a), way = new T.Vector3(...b).sub(from), long = way.length(), wide = thick * 1.15
  const g = mergeGeometries([
    ...[-1, 1].map((s) => box(0, 0, s * thick * 0.46, wide, long, thick * 0.17, hex)), box(0, 0, 0, thick * 0.2, long, thick * 0.8, hex),
    ...[-1, 1].map((s) => box(0, s * long * 0.5 - s * thick * 0.12, 0, wide * 1.3, thick * 0.2, thick * 1.5, hex)),
  ])!
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.clone().normalize()))
  return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) as Shape
}
// Two rails with zigzags between them, which is all a crane is.
export function lattice(out: Shape[], a: T.Vector3Tuple, b: T.Vector3Tuple, wide: number, hex: number, bays: number) {
  const from = new T.Vector3(...a), way = new T.Vector3(...b).sub(from), off = Math.abs(way.y) > Math.abs(way.x) + Math.abs(way.z) ? new T.Vector3(wide, 0, 0) : new T.Vector3(0, wide, 0)
  const spot = (k: number, s: number) => from.clone().addScaledVector(way, k).addScaledVector(off, s).toArray() as T.Vector3Tuple
  out.push(beam(spot(0, -0.5), spot(1, -0.5), wide * 0.16, hex), beam(spot(0, 0.5), spot(1, 0.5), wide * 0.16, hex))
  for (let i = 0; i < bays; i++) out.push(beam(spot(i / bays, i % 2 ? 0.5 : -0.5), spot((i + 1) / bays, i % 2 ? -0.5 : 0.5), wide * 0.1, hex))
}
