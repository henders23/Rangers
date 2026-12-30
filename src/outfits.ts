import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Unit } from './tactics.ts'

// What the other side carry, and the machines that aren't a drone with a different lamp. All of it's made
// here from plain shapes, one mesh each, so a new sort of enemy costs a laptop next to nothing.
type Part = { geo: T.BufferGeometry; color: number }
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, color = 0x33322f, turn: [number, number, number] = [0, 0, 0]): Part =>
  ({ geo: new T.BoxGeometry(w, h, d).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(x, y, z), color })
const tube = (r: number, r2: number, h: number, x = 0, y = 0, z = 0, color = 0x33322f, turn: [number, number, number] = [0, 0, 0], sides = 14): Part =>
  ({ geo: new T.CylinderGeometry(r, r2, h, sides).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(x, y, z), color })
const ball = (r: number, x = 0, y = 0, z = 0, color = 0x33322f, flat = 1): Part =>
  ({ geo: new T.SphereGeometry(r, 18, 12).scale(1, flat, 1).translate(x, y, z), color })

export type Glow = { fill: { value: number }; outline: { value: number } }
const steel = 0x5d6063, dark = 0x24221f, hazard = 0xd9a21c, worn = 0x3a342c, red = 0xff4433
function paintwork(glow: Glow) {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.2, side: T.DoubleSide })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { fill: glow.fill, outline: glow.outline })
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;')
    // Scuffed and dirty like everybody else's kit, with the same help to stand out from the floor.
    shader.fragmentShader = ('uniform float fill, outline;\nvarying vec3 vAt;\nfloat grit(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int n=0;n<8;n++){vec3 o=vec3(n&1,(n>>1)&1,(n>>2)&1);vec3 w=mix(1.-f,f,o);a+=w.x*w.y*w.z*fract(sin(dot(i+o,vec3(12.9,78.2,37.7)))*43758.5);}return a;}\n' + shader.fragmentShader)
      .replace('#include <color_fragment>', `#include <color_fragment>
float rub=grit(vAt*24.)*.6+grit(vAt*60.)*.4;
diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.78)*(.26+.5*rub);
// Chipped back to bare metal along the edges of the dirt.
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.155,.15),smoothstep(.76,.84,grit(vAt*62.+9.))*.4);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.045,.04),smoothstep(.55,.85,grit(vAt*11.+4.))*.6);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*fill*1.2;
totalEmissiveRadiance+=vec3(1.,.09,.03)*outline*pow(1.-clamp(abs(dot(normalize(vViewPosition),normalize(vNormal))),0.,1.),2.8);`)
  }
  mat.customProgramCacheKey = () => 'outfit'
  return mat
}
function weld(parts: Part[], glow: Glow) {
  const all = parts.map(({ geo, color }) => {
    const g = geo.index ? geo.toNonIndexed() : geo, c = new T.Color(color), n = g.attributes.position.count
    g.deleteAttribute('uv')
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3])), 3))
    return g
  })
  const mesh = new T.Mesh(mergeGeometries(all), paintwork(glow))
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  return mesh
}
const lamp = (r: number, color: number, x: number, y: number, z: number) => {
  const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), new T.MeshBasicMaterial({ color }))
  m.position.set(x, y, z)
  return m
}
// A plate bent round a post, for shields that wrap round whoever's behind them.
function curved(w: number, h: number, bend: number, thick: number, color: number, y = 0): Part {
  const geo = new T.BoxGeometry(w, h, thick, 8, 1, 1), at = geo.attributes.position
  for (let i = 0; i < at.count; i++) at.setZ(i, at.getZ(i) - bend * (at.getX(i) / (w / 2)) ** 2)
  geo.computeVertexNormals()
  return { geo: geo.translate(0, y, 0), color }
}

// Something they've got on them. `on` is the bone it hangs from, in the model's own space, and `level` keeps it
// facing where they're facing instead of swinging with the arm.
export type Prop = { mesh: T.Object3D; on: string; level?: boolean; at: [number, number, number] }
export function kitFor(u: Unit, glow: Glow): Prop[] {
  const coat = u.coat || 0x8a2f26
  if (u.role === 'Bulwark') {
    const door = /door/.test(u.name)
    return [{ on: 'Spine2', level: true, at: [0.13, -0.2, 0.27], mesh: weld(door
      // Somebody's front door, with the handle still on it.
      ? [box(0.4, 0.76, 0.03, 0, 0, 0, coat), box(0.3, 0.27, 0.012, 0, 0.18, 0.018, worn), box(0.3, 0.27, 0.012, 0, -0.17, 0.018, worn), ball(0.022, 0.16, 0, 0.035, 0xc9a24a), box(0.41, 0.035, 0.036, 0, 0.36, 0, steel), box(0.41, 0.035, 0.036, 0, -0.36, 0, steel)]
      : [curved(0.44, 0.74, 0.07, 0.022, coat), curved(0.445, 0.05, 0.07, 0.034, steel, 0.35), curved(0.445, 0.05, 0.07, 0.034, steel, -0.35), curved(0.45, 0.07, 0.07, 0.028, 0xd8d2c4, -0.12), box(0.2, 0.055, 0.03, 0, 0.23, 0, dark), ball(0.045, 0, 0.04, 0.005, steel, 1)], glow) }]
  }
  if (u.role === 'Mortar') return [{ on: 'Spine2', at: [0, 0.05, -0.12], mesh: weld([
    tube(0.052, 0.058, 0.66, 0.02, 0.09, -0.02, steel, [0.12, 0, -0.42], 16), tube(0.066, 0.066, 0.05, 0.155, 0.38, 0.015, coat, [0.12, 0, -0.42], 16), tube(0.04, 0.04, 0.052, 0.16, 0.395, 0.015, dark, [0.12, 0, -0.42], 16),
    box(0.27, 0.25, 0.1, 0, -0.06, 0.01, coat), box(0.29, 0.03, 0.11, 0, 0.01, 0.01, dark),
    ...[-0.09, 0, 0.09].map((x) => tube(0.03, 0.03, 0.15, x, -0.21, -0.01, hazard, [0, 0, 0], 10)), ...[-0.09, 0, 0.09].map((x) => tube(0.004, 0.03, 0.05, x, -0.31, -0.01, dark, [Math.PI, 0, 0], 10)),
  ], glow) }]
  if (u.role === 'Warden') return [
    // A long coat, down to the backs of the knees, and an aerial.
    { on: 'Spine2', at: [0, 0.09, -0.02], mesh: (() => {
      const geo = new T.CylinderGeometry(0.15, 0.26, 0.56, 14, 5, true, Math.PI * 0.62, Math.PI * 0.76), at = geo.attributes.position
      for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) * 1.12), at.setZ(i, at.getZ(i) * (0.8 + 0.12 * Math.sin(at.getX(i) * 40)))
      geo.computeVertexNormals()
      return weld([{ geo: geo.translate(0, -0.25, 0), color: coat }, tube(0.003, 0.005, 0.5, -0.11, 0.24, -0.1, dark, [-0.1, 0, 0.06], 6), box(0.09, 0.13, 0.06, -0.09, 0, -0.13, worn)], glow)
    })() }]
  if (u.role === 'Brute') return [{ on: 'Spine2', at: [0, 0.07, 0], mesh: weld([
    ...[-1, 1].flatMap((s) => [ball(0.125, s * 0.19, 0.07, 0, coat, 0.72), tube(0.13, 0.135, 0.024, s * 0.195, 0.045, 0, steel, [0, 0, s * -0.25], 16), ...[-0.06, 0.02, 0.09].map((z) => tube(0.001, 0.018, 0.075, s * 0.235, 0.165, z - 0.02, 0xd8cdb0, [0, 0, s * -0.45], 7))]),
  ], glow) }]
  if (u.role === 'Howler') return [{ on: 'Spine2', at: [0, 0.02, -0.12], mesh: weld([
    // Two banners up out of the pack, and a horn as long as they are.
    ...[-1, 1].flatMap((s) => [tube(0.008, 0.01, 0.86, s * 0.13, 0.36, -0.03, dark, [0, 0, s * -0.16], 7), box(0.13, 0.36, 0.008, s * 0.26, 0.58, -0.03, coat, [0, 0, s * -0.16]), box(0.135, 0.03, 0.012, s * 0.232, 0.41, -0.03, 0xd8cdb0, [0, 0, s * -0.16])]),
    tube(0.028, 0.045, 0.3, 0, -0.02, -0.05, 0xcdbd95, [0, 0, 1.15]), tube(0.1, 0.045, 0.16, 0.205, -0.115, -0.05, 0xcdbd95, [0, 0, -1.99]), tube(0.106, 0.1, 0.02, 0.285, -0.15, -0.05, hazard, [0, 0, -1.99]),
  ], glow) }]
  return []
}
// A block of deck plate on the end of a girder.
export const hammer = (u: Unit, glow: Glow) => weld([
  tube(0.017, 0.02, 0.62, 0, 0, 0.16, worn, [Math.PI / 2, 0, 0], 10), box(0.17, 0.32, 0.17, 0, 0, 0.46, steel), box(0.18, 0.05, 0.18, 0, 0.12, 0.46, u.coat || hazard), box(0.18, 0.05, 0.18, 0, -0.12, 0.46, u.coat || hazard),
], glow)
// Where a marksman's looking. It's there for as long as they've a shot in hand.
export function beam() {
  const length = 3.2, geo = new T.BoxGeometry(0.006, 0.006, length, 1, 1, 6).translate(0, 0, length / 2), at = geo.attributes.position
  geo.setAttribute('color', new T.BufferAttribute(new Float32Array(Array.from({ length: at.count * 3 }, (_, i) => (i % 3 ? 0.08 : 1) * Math.max(0, 1 - at.getZ(Math.floor(i / 3)) / length))), 3))
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false }))
  m.frustumCulled = false
  return m
}

// Whatever the drones are painted, where somebody's painted them.
export type Rig = { hull: T.Group; animate: (p: { fall: number; kick: number; pitch: number; run: number; gait: number; stride: number; hit: number }, phase: number) => void; muzzle: [number, number, number] }
export function crawler(u: Unit, glow: Glow): Rig {
  const hull = new T.Group(), coat = u.coat || 0xb5482a
  // A drum of something, on six legs that were made for something else.
  hull.add(weld([
    tube(0.155, 0.155, 0.36, 0, 0.25, 0, coat, [Math.PI / 2, 0, 0], 20), ...[-0.13, 0, 0.13].map((z) => tube(0.163, 0.163, 0.03, 0, 0.25, z, z ? steel : hazard, [Math.PI / 2, 0, 0], 20)),
    box(0.1, 0.05, 0.22, 0, 0.42, -0.02, dark), tube(0.025, 0.025, 0.1, -0.03, 0.46, -0.06, 0xb23a24, [Math.PI / 2, 0, 0], 10), tube(0.025, 0.025, 0.1, 0.03, 0.46, -0.06, 0xb23a24, [Math.PI / 2, 0, 0], 10),
    box(0.17, 0.11, 0.07, 0, 0.24, 0.2, dark),
  ], glow))
  const eye = lamp(0.032, 0xff7a2a, 0, 0.25, 0.24), fuse = lamp(0.026, red, 0, 0.49, 0.05)
  hull.add(eye, fuse)
  const legs = [-1, 1].flatMap((s) => [-0.13, 0, 0.13].map((z, n) => {
    const leg = new T.Group()
    leg.add(weld([box(0.18, 0.03, 0.035, s * 0.09, 0.04, 0, steel, [0, 0, s * 0.45]), box(0.028, 0.27, 0.03, s * 0.19, -0.045, 0, dark, [0, 0, s * 0.18])], glow))
    leg.position.set(s * 0.12, 0.18, z)
    leg.rotation.y = -s * z * 2.6
    hull.add(leg)
    return { leg, s, z, n }
  }))
  return { hull, muzzle: [0, 0.25, 0.26], animate(p, phase) {
    // Whatever's left of it isn't worth drawing.
    hull.visible = p.fall < 0.12
    fuse.visible = Math.sin(phase * 7) > -0.2
    hull.position.y = 0.012 * Math.sin(phase * 3) + 0.02 * p.run * Math.abs(Math.sin(p.stride * 12))
    hull.rotation.set(-0.3 * p.hit, 0, 0.03 * Math.sin(phase * 2))
    for (const { leg, s, z, n } of legs) {
      const beat = Math.sin(p.stride * 19 + (n % 2 ? Math.PI : 0) + (s > 0 ? Math.PI : 0)) * p.run
      leg.rotation.set(0, -s * z * 2.6 + 0.4 * beat, s * 0.14 * Math.max(0, beat))
    }
  } }
}
export function turret(u: Unit, glow: Glow): Rig {
  const hull = new T.Group(), coat = u.coat || 0x7a2a26
  // Bolted to the floor on three feet, with a gun as long as the rest of it.
  hull.add(weld([
    tube(0.24, 0.27, 0.05, 0, 0.03, 0, dark, [0, 0, 0], 20), ...[0, 1, 2].flatMap((n) => { const a = (n * 2 * Math.PI) / 3 + Math.PI; return [box(0.09, 0.07, 0.3, Math.sin(a) * 0.23, 0.05, Math.cos(a) * 0.23, steel, [0, a, 0]), tube(0.028, 0.028, 0.03, Math.sin(a) * 0.34, 0.095, Math.cos(a) * 0.34, hazard)] }),
    tube(0.075, 0.12, 0.36, 0, 0.23, 0, steel),
  ], glow))
  const head = new T.Group()
  head.position.y = 0.5
  head.add(weld([
    box(0.32, 0.24, 0.34, 0, 0, -0.03, coat), box(0.36, 0.2, 0.05, 0, 0.0, 0.15, dark, [-0.12, 0, 0]), box(0.12, 0.17, 0.24, 0.22, -0.02, -0.05, worn), box(0.34, 0.025, 0.2, 0, 0.13, -0.05, hazard),
    ...[-0.065, 0.065].flatMap((x) => [tube(0.032, 0.036, 0.44, x, -0.02, 0.36, dark, [Math.PI / 2, 0, 0], 12), tube(0.043, 0.043, 0.07, x, -0.02, 0.56, steel, [Math.PI / 2, 0, 0], 12)]),
  ], glow))
  const eye = lamp(0.034, red, -0.1, 0.155, 0.12)
  head.add(eye)
  hull.add(head)
  return { hull, muzzle: [0, 0.48, 0.6], animate(p, phase) {
    eye.visible = p.fall < 0.2
    const down = Math.min(1, p.fall * 1.4)
    head.position.z = -0.07 * p.kick
    head.rotation.set(-p.pitch * (1 - down) - 0.05 * p.kick + 0.62 * down, 0.12 * Math.sin(phase * 0.4) * (1 - down) + 0.5 * down, 0.3 * p.hit + 0.28 * down)
  } }
}
// Three plates it holds out round its friends, and the light that joins them up.
export function screen(u: Unit, glow: Glow) {
  const group = new T.Group(), coat = u.coat || 0x4a6f86
  for (const n of [0, 1, 2]) {
    const arm = new T.Group()
    arm.rotation.y = (n * 2 * Math.PI) / 3
    const plate = weld([curved(0.46, 0.4, 0.1, 0.022, coat), curved(0.47, 0.035, 0.1, 0.032, steel, 0.19), curved(0.47, 0.035, 0.1, 0.032, steel, -0.19), box(0.03, 0.03, 0.26, 0, 0, -0.14, dark)], glow)
    plate.position.z = 0.46
    const edge = new T.Mesh(curved(0.4, 0.018, 0.076, 0.03, 0).geo, new T.MeshBasicMaterial({ color: 0x7fe9ff }))
    edge.position.set(0, 0.06, 0.462)
    arm.add(plate, edge)
    group.add(arm)
  }
  return group
}
