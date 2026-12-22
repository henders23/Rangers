import * as T from 'three'

// One pooled draw call for every flash, puff, spark, tracer and stain. Callers
// push sprites as a pure function of the playback clock, so a skipped or
// replayed shot always looks the same.
const size = 128
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
function lattice(x: number, y: number, period: number) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy
  const at = (a: number, b: number) => noise(((a % period) + period) % period * 13.7 + ((b % period) + period) % period * 71.3)
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy)
  return (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - w) + (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * w
}
const cloud = (x: number, y: number) =>
  0.53 * lattice(x * 4, y * 4, 4) + 0.28 * lattice(x * 9, y * 9, 9) + 0.19 * lattice(x * 19, y * 19, 19)

// Six masks in one sheet: smoke, soft glow, muzzle star, splatter, pool, scorch.
function atlas() {
  const side = size * 2, tall = size * 3
  const pixels = new Uint8Array(side * tall * 4)
  const spots = Array.from({ length: 26 }, (_, i) => {
    const a = noise(i + 3) * 6.283, r = 0.3 + 0.55 * noise(i + 47)
    return [Math.cos(a) * r, Math.sin(a) * r, 0.02 + 0.09 * noise(i + 91) * (1.1 - r)]
  })
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size, v = (y + 0.5) / size
      const px = 2 * u - 1, py = 2 * v - 1, r = Math.hypot(px, py), a = Math.atan2(py, px)
      const n = cloud(u, v)
      const smoke = clamp((1 - r) * 1.5) * clamp(n * 2.1 - 0.35 - r * 0.35) * clamp((1 - r) * 5)
      const glow = clamp(1 - r) ** 2.4
      // Burning gas, not petals: tongues of every length, torn up on the way out.
      const lick = (lobes: number, salt: number) => {
        const s = (a / 6.2832 + 0.5) * lobes, i = Math.floor(s), f = s - i, k = f * f * (3 - 2 * f)
        return noise((i % lobes) + salt) * (1 - k) + noise(((i + 1) % lobes) + salt) * k
      }
      const reach = 0.12 + 0.62 * lick(9, 211) ** 2 + 0.34 * lick(23, 307) ** 3
      const star = clamp((clamp(1 - r / reach) * 2.2 * clamp(n * 2.4 - 0.45) + clamp(1 - r * 3.2) * 1.2) * clamp((1 - r) * 5))
      // The edge of a pool follows the plates and the dirt, not a circle.
      const pool = clamp((0.62 + 0.5 * (cloud(u * 0.8 + 0.1, v * 0.8 + 0.3) - 0.5) + 0.12 * Math.sin(a * 2 + 1) - r) * 9)
      const burn = clamp((0.95 + 0.7 * (n - 0.5) + 0.12 * Math.sin(a * 9) * Math.sin(a * 5) - r) * 1.5)
      let drop = clamp((0.26 + 0.5 * (cloud(u * 0.9 + 0.4, v * 0.9 + 0.2) - 0.5) - r) * 12)
      for (const [sx, sy, sr] of spots) drop = Math.max(drop, clamp((sr - Math.hypot(px - sx, py - sy)) * 50))
      for (const [mask, cx, cy] of [[smoke, 0, 0], [glow, 1, 0], [star, 0, 1], [drop, 1, 1], [pool, 0, 2], [burn, 1, 2]])
        pixels.set([255, 255, 255, 255 * mask], ((y + cy * size) * side + x + cx * size) * 4)
    }
  const map = new T.DataTexture(pixels, side, tall)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
let sheet: T.DataTexture | undefined
export const Mask = { smoke: 0, glow: 1, star: 2, splat: 3, pool: 4, scorch: 5 } as const

export type Puff = {
  at: T.Vector3
  size: number
  color: number
  // Opacity, then how much of the light is added instead of blended.
  alpha: number
  add?: number
  mask?: number
  turn?: number
  // A streak runs from `at` along this vector. `size` becomes its width.
  along?: T.Vector3
  flat?: boolean
  bright?: number
}
const tint = new T.Color()

export class Particles extends T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial> {
  private max: number
  private used = 0
  private attributes: Record<'place' | 'look' | 'shade' | 'along', T.InstancedBufferAttribute>
  constructor(max: number, decal = false) {
    const shape = new T.InstancedBufferGeometry()
    shape.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3))
    shape.setIndex([0, 1, 2, 0, 2, 3])
    const attributes = {} as Particles['attributes']
    for (const name of ['place', 'look', 'shade', 'along'] as const) {
      attributes[name] = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4)
      attributes[name].setUsage(T.DynamicDrawUsage)
      shape.setAttribute(name, attributes[name])
    }
    shape.instanceCount = 0
    sheet ??= atlas()
    super(shape, new T.ShaderMaterial({
      uniforms: { sheet: { value: sheet } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: decal,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `
attribute vec4 place, look, shade, along;
varying vec2 vSheet; varying vec4 vShade; varying float vAdd, vLit;
void main(){
  float s=sin(look.x), c=cos(look.x);
  vec2 q=mat2(c,s,-s,c)*position.xy;
  vec4 view;
  if(along.w>1.5) view=viewMatrix*vec4(place.xyz+vec3(q.x,0.,q.y)*place.w,1.);
  else if(along.w>.5){
    vec3 a=(viewMatrix*vec4(place.xyz,1.)).xyz, d=(viewMatrix*vec4(along.xyz,0.)).xyz;
    vec3 mid=a+d*(position.x+.5);
    view=vec4(mid+normalize(cross(d,mid)+vec3(1e-6))*position.y*place.w,1.);
  } else { view=viewMatrix*vec4(place.xyz,1.); view.xy+=q*place.w; }
  gl_Position=projectionMatrix*view;
  // Pull the depth of a puff forward so walls and floors do not slice it.
  if(along.w<.5){
    vec4 front=projectionMatrix*vec4(view.xy,min(view.z+place.w*.5,-.12),1.);
    gl_Position.z=front.z/front.w*gl_Position.w;
  }
  vSheet=((position.xy+.5)*.968+.016+vec2(mod(look.y,2.),floor(look.y*.5+.01)))*vec2(.5,1./3.);
  vShade=shade; vAdd=look.z;
  // Smoke catches the lamps on top and sits in its own shadow below.
  vLit=look.y<.5&&along.w<.5?mix(1.,.55+q.y*1.5+.45,1.-look.z):1.;
}`,
      fragmentShader: `
uniform sampler2D sheet;
varying vec2 vSheet; varying vec4 vShade; varying float vAdd, vLit;
void main(){
  float a=texture2D(sheet,vSheet).a*vShade.a;
  if(a<.002) discard;
  // Encode the full colour first. Encoding a faded one lifts its edge into a disc.
  gl_FragColor=vec4(vShade.rgb*vLit,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vAdd));
}`,
    }))
    this.max = max
    this.attributes = attributes
    this.frustumCulled = false
    this.renderOrder = decal ? 1 : 4
  }
  begin() {
    this.used = 0
  }
  push(p: Puff) {
    if (this.used >= this.max || p.alpha <= 0 || p.size <= 0) return
    const i = this.used++
    tint.setHex(p.color).multiplyScalar(p.bright ?? 1)
    this.attributes.place.setXYZW(i, p.at.x, p.at.y, p.at.z, p.size)
    this.attributes.look.setXYZW(i, p.turn ?? 0, p.mask ?? Mask.glow, p.add ?? 0, 0)
    this.attributes.shade.setXYZW(i, tint.r, tint.g, tint.b, Math.min(1, p.alpha))
    this.attributes.along.setXYZW(i, p.along?.x ?? 0, p.along?.y ?? 0, p.along?.z ?? 0, p.flat ? 2 : p.along ? 1 : 0)
  }
  end() {
    this.geometry.instanceCount = this.used
    this.visible = this.used > 0
    for (const a of Object.values(this.attributes)) a.needsUpdate = true
  }
}

// The brightest flash of the moment. The view owns the lamp, so the number of
// lights never changes and materials are not rebuilt in the middle of a shot.
export type Flash = { at: T.Vector3; color: number; power: number }
export const dark = (): Flash => ({ at: new T.Vector3(), color: 0xffffff, power: 0 })

export type Flesh = 'blood' | 'ichor' | 'machine'
export const fluids = { blood: 0x450504, ichor: 0x06281f, machine: 0x090a0c }
export const flesh = (body?: string): Flesh =>
  body === 'drone' || body === 'walker' ? 'machine' : body === 'veyri' ? 'ichor' : 'blood'
