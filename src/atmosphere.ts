import * as T from 'three'
import { districts, offline } from './backdrop.ts'
import { fieldWidth, fieldHeight, heightAt, type Battlefield } from './battlefield.ts'
import { tileX, tileZ } from './playback.ts'

// Single batch of camera-facing particles. Give each source a fixed phase,
// so changing camera or pausing the clock never re-rolls the plume.
function smokeMaterial() {
  return new T.ShaderMaterial({
    uniforms: { clock: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float clock;
      attribute vec3 source;
      attribute vec3 params;
      varying vec2 local;
      varying float density;
      varying vec3 tint;
      void main() {
        float seed = params.x;
        float age = fract(seed + clock * (0.28 + 0.027 * sin(seed * 13.)));
        float size = params.y * (0.32 + age);
        float vapor = params.z;
        vec3 p = source + vec3((0.25 * sin(seed * 31.0 + age * 4.0) + 0.21) * age,
          age * params.y * 1.44, age * 0.14 * cos(seed * 11.0));
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        float a = age * 1.6 + seed * 32.;
        local = position.xy * 2.;
        eye.xy += mat2(cos(a),sin(a),-sin(a),cos(a)) * position.xy * size;
        gl_Position = projectionMatrix * eye;
        density = (1. - age) * smoothstep(0., 0.19, age) * smoothstep(0.3, 1.5, -eye.z);
        tint = mix(mix(vec3(0.29, 0.106, 0.031), vec3(0.113, 0.124, 0.15), smoothstep(0., 0.35, age)),
          vec3(0.38, 0.59, 0.75), vapor);
        density *= mix(0.84, 0.34, vapor);
      }`,
    fragmentShader: `
      varying vec2 local;
      varying float density;
      varying vec3 tint;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(23.16, 87.5))) * 7331.8); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
          mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x), f.y);
      }
      void main() {
        float n = noise(local * 3.) * 0.66 + noise(local * 8. + 2.) * 0.34;
        float alpha = (1. - smoothstep(0.12, 0.96, length(local) + (n-0.5)*0.43)) * density;
        gl_FragColor = vec4(tint * (0.81+n*0.42), alpha);
        #include <colorspace_fragment>
      }`,
  })
}

const capacity = 256
export class Atmosphere extends T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial> {
  private origins = new T.InstancedBufferAttribute(new Float32Array(capacity * 3), 3)
  private params = new T.InstancedBufferAttribute(new Float32Array(capacity * 3), 3)
  constructor() {
    const geo = new T.InstancedBufferGeometry()
    const plane = new T.PlaneGeometry()
    geo.setIndex(plane.index)
    geo.setAttribute('position', plane.attributes.position)
    super(geo, smokeMaterial())
    geo.setAttribute('source', this.origins)
    geo.setAttribute('params', this.params)
    geo.instanceCount = 0
    this.frustumCulled = false
    this.renderOrder = 3
  }
  configure(field: Battlefield, light: boolean) {
    let count = 0
    function level(col: number) {
      return field.gallery && col >= field.gallery ? 0.96 : 0
    }
    const source = (x: number, y: number, z: number, size: number, mist: boolean) => {
      const layers = light ? 3 : 7
      for (let i = 0; i < layers && count < capacity; i++, count++) {
        this.origins.setXYZ(count, x, y, z)
        this.params.setXYZ(count, i / layers + Math.abs(x + z * 3) * 0.71, size, Number(mist))
      }
    }
    for (const p of field.broken) {
      const hot = field.ruptured.includes(p) || p === field.generator
      if (light && !hot) continue
      source(tileX(p, field), heightAt(field, p) + 0.05, tileZ(p, field), hot ? 1.37 : 0.52, !hot && field.site === 'lab')
    }
    if (!light && field.site !== 'outpost') {
      for (const side of [-1, 1]) {
        const wreck = field.site === 'wreck'
        const x = 2.3 * side
        source(x, level(x + fieldWidth / 2) + 0.03, side * (fieldHeight / 2 - 0.04), wreck ? 1.74 : 1.12, !wreck)
        source(side * (fieldWidth / 2 - 0.08), level(side * fieldWidth / 2 + fieldWidth / 2), -side * 2, 1.24, !wreck)
      }
    }
    this.geometry.instanceCount = count
    this.origins.needsUpdate = this.params.needsUpdate = true
    this.visible = count > 0
  }
  paint(time: number) {
    this.material.uniforms.clock.value = time * 0.001
  }
}

// Reuse the two local lights already budgeted for full-quality combat.
export function deckLighting(lights: T.Group, field?: Battlefield) {
  const zone = field && districts[field.site]
  const emergency = field && offline(field)
  const colors = emergency ? [0xff4128, 0x4b7ec9] : zone ? [zone.glow, zone.fill] : [0x51caff, 0xff8331]
  lights.children.forEach((lamp, i) => {
    if (!(lamp instanceof T.PointLight)) return
    lamp.color.setHex(colors[i])
    lamp.intensity = emergency ? 15 : zone ? (i ? 32 : 43) : 23
    lamp.position.set(i ? 4 : -5, field?.gallery && i ? 3.25 : 2.3, i ? -2 : 2)
  })
}
