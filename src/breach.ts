import * as T from 'three'
import { planOf, plated } from './hull.ts'

// Holes in ships. The hull is cut away where it's been hit, black and glowing
// round the edge, and the fires in fleetFire.ts come out of the same holes.
export const breaches = 5
export type Wound = { harm: { value: number }; seats: { value: T.Vector3[] }; far: { value: number }; parts: T.Mesh[]; found: boolean }
export const flicker = { value: 0 }
const wounds = new WeakMap<T.Object3D, Wound>()
const skins = new WeakMap<T.Material, (mat: T.MeshStandardMaterial) => void>()
export const woundOf = (ship: T.Object3D) => wounds.get(ship)
// A copy of a hull material forgets how it was compiled.
export const reopen = (from: T.Material, to: T.MeshStandardMaterial) => skins.get(from)?.(to)

// Call before the body's hung on its pivot, while its matrices are still its own.
export function wound(ship: T.Object3D, body: T.Object3D, side = 0) {
  const w: Wound = { harm: { value: 0 }, seats: { value: Array.from({ length: breaches }, () => new T.Vector3(9, 9, 9)) }, far: { value: 0 }, parts: [], found: false }
  body.updateMatrixWorld(true)
  body.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const mat = (o.material as T.MeshStandardMaterial).clone(), hull = { value: o.matrixWorld.clone() }
    const plan = planOf(o.material as T.Material)
    o.userData.hull = hull.value.toArray()
    const cut = (m: T.MeshStandardMaterial) => {
      m.side = T.DoubleSide
      m.onBeforeCompile = (shader) => {
        if (plan) plated(shader, plan)
        Object.assign(shader.uniforms, { hull, harm: w.harm, seats: w.seats, far: w.far, flicker, side: { value: side } })
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform mat4 hull;\nvarying vec3 vHull;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHull=(hull*vec4(transformed,1.)).xyz;')
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
uniform vec3 seats[${breaches}];
uniform float harm, flicker, far, side;
varying vec3 vHull;
float speck(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float torn(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(speck(i),speck(i+vec3(1,0,0)),f.x),mix(speck(i+vec3(0,1,0)),speck(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(speck(i+vec3(0,0,1)),speck(i+vec3(1,0,1)),f.x),mix(speck(i+vec3(0,1,1)),speck(i+vec3(1,1,1)),f.x),f.y),f.z);
}`)
          .replace('#include <map_fragment>', `#include <map_fragment>
float gone=-1.;
if(harm>0.){
  for(int i=0;i<${breaches};i++){
    float open=clamp(harm*${breaches}.-float(i),0.,1.);
    if(open>0.) gone=max(gone,open*(.044+.018*mod(float(i),2.))-distance(vHull,seats[i]));
  }
  gone+=(torn(vHull*24.)-.5)*.075+(torn(vHull*70.)-.5)*.034;
  if(gone>.003&&gl_FrontFacing) discard;
  diffuseColor.rgb*=mix(1.,.07,smoothstep(-.075,-.004,gone));
}`)
          .replace('#include <opaque_fragment>', `if(harm>0.){
  float ember=torn(vHull*34.+vec3(0.,flicker*.6,0.));
  if(!gl_FrontFacing) outgoingLight=vec3(1.5,.34,.05)*pow(ember,4.)*.8+vec3(.02,.006,.003);
  else outgoingLight+=vec3(1.7,.46,.07)*smoothstep(-.011,.002,gone)*(.15+1.1*ember*ember);
}
// Theirs catch a dirty red light along the edges and ours a cold one, so you
// know who's who before you've read a name.
float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
if(side>0.) outgoingLight=outgoingLight*vec3(1.02,.8,.68)+vec3(.55,.07,.03)*edge*.27;
else if(side<0.) outgoingLight+=vec3(.1,.3,.5)*edge*.4;
// Ships further off sink into the murk between here and there.
outgoingLight=mix(outgoingLight,vec3(.012,.022,.034)+dot(outgoingLight,vec3(.3,.5,.2))*vec3(.3,.36,.44),far);
#include <opaque_fragment>`)
      }
      m.customProgramCacheKey = () => 'breach' + !!plan
      skins.set(m, cut)
    }
    cut(mat)
    o.material = mat
    w.parts.push(o)
  })
  wounds.set(ship, w)
}

// Pick places along the side facing the lens, once, the first time she's hurt.
export function hurt(ship: T.Object3D, heat: number) {
  const w = wounds.get(ship)
  if (!w) return
  w.harm.value = heat
  if (w.found || !heat) return
  w.found = true
  const marks = [0.12, -0.2, 0.28, -0.05, -0.32]
  const p = new T.Vector3(), q = new T.Vector3(), hull = new T.Matrix4()
  const sum = marks.map(() => 0), count = marks.map(() => 0), best = marks.map(() => -Infinity)
  for (const pass of [0, 1])
    for (const part of w.parts) {
      hull.fromArray(part.userData.hull)
      const at = part.geometry.attributes.position
      for (let i = 0; i < at.count; i += 3) {
        p.fromBufferAttribute(at, i).applyMatrix4(hull)
        q.copy(p).applyQuaternion(ship.quaternion)
        marks.forEach((x, k) => {
          if (Math.abs(q.x - x) > 0.022) return
          if (!pass) {
            sum[k] += q.y
            count[k]++
          } else if (Math.abs(q.y - sum[k] / count[k] - (k % 2 ? 0.02 : -0.015)) < 0.025 && q.z > best[k]) {
            best[k] = q.z
            w.seats.value[k].copy(p)
          }
        })
      }
    }
}
