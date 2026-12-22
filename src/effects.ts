import * as T from 'three'

// A small procedural falloff texture keeps flashes and incandescent ejecta
// self-contained in the WebGL build.
function falloff() {
  const data = new Uint8Array(128 * 128 * 4)
  for (let i = 0; i < 128 * 128; i++) {
    const r = Math.hypot((i % 128) - 63.5, Math.floor(i / 128) - 63.5) / 64
    data.set([255, 255, 255, Math.round(255 * Math.pow(Math.max(0, 1 - r), 2.8))], i * 4)
  }
  const map = new T.DataTexture(data, 128, 128)
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
// Adds light without adding coverage. The canvas is see-through, so plain
// additive blending left a black hole wherever a glow faded out.
export const luminous = {
  transparent: true, depthWrite: false, blending: T.CustomBlending,
  blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
} as const
const stamp = new T.Object3D()
const paint = new T.Color()
const axis = new T.Vector3()
const warm = new T.Color(0xff9132),
  ember = new T.Color(0xbc1903),
  hot = new T.Color(0xffefd4)
const arc = new T.Color(0x62deff)
export function lossEffect(id: string, captured: boolean) {
  if (captured) return null
  return id.startsWith('f') ? 'hit' : 'wreck'
}
type Burst = {
  rotation?: T.Quaternion
  at: T.Vector3
  size: number
  time: number
  kind: 'shield' | 'hit' | 'wreck'
  seed: number
}

// Pool the whole fleet's effects. Debris keeps its initial velocity and spin
// in vacuum. Playback is visual only and never consumes the combat RNG.
export class Effects {
  group = new T.Group()
  private events: Burst[] = []
  private halo = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ ...luminous, map: falloff() }),
    512,
  )
  private splinters = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 640)
  private waves = new T.InstancedMesh(
    new T.RingGeometry(0.49, 0.5, 64),
    new T.MeshBasicMaterial({ ...luminous, side: T.DoubleSide }),
    32,
  )
  private shells = new T.InstancedMesh(
    new T.SphereGeometry(0.5, 40, 28),
    new T.ShaderMaterial({
      ...luminous,
      vertexShader: `varying vec3 tint;
 varying float edge;
 varying vec3 skin;
 varying float near;
 void main(){
 vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
 mat3 basis=mat3(instanceMatrix);
 vec3 n=normalize(normalMatrix*basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
 edge=pow(1.-abs(dot(n,normalize(-pos.xyz))),2.);
 tint=instanceColor;
 skin=position*2.;
 // Whoever's shooting is on the other side of the picture.
 near=dot(normalize(basis*position),normalize(vec3(-sign(instanceMatrix[3].x),.12,.5)));
 gl_Position=projectionMatrix*pos;
 }`,
      fragmentShader: `varying vec3 tint;
 varying float edge;
 varying vec3 skin;
 varying float near;
 float cell(vec2 p){
 vec2 r=vec2(1.,1.732),h=r*.5,a=mod(p,r)-h,b=mod(p-h,r)-h;
 vec2 g=abs(dot(a,a)<dot(b,b)?a:b);
 return smoothstep(.36,.49,max(dot(g,normalize(vec2(1.,1.732))),g.x));
 }
 void main(){
 // Bright where it was hit, a ring running out from there, and next to nothing anywhere else.
 float age=1.-sqrt(clamp(tint.b/.4,0.,1.));
 float d=1.-near;
 float hit=exp(-d*7.);
 float ring=exp(-(d-age*1.5)*(d-age*1.5)*81.);
 float hex=cell(skin.zy*vec2(11.,8.));
 gl_FragColor=vec4(tint*(1.+2.5*hit),.02+.1*edge+hit*(.3+.7*hex)+ring*(.12+.5*hex));
 #include <colorspace_fragment>
 }`,
    }),
    24,
  )
  private pools = [this.halo, this.splinters, this.waves, this.shells]
  constructor() {
    for (const mesh of this.pools) {
      mesh.frustumCulled = false
      mesh.count = 0
      mesh.setColorAt(0, warm)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      this.group.add(mesh)
    }
  }
  burst(at: T.Vector3, size: number, kind: Burst['kind'], delay = 0, rotation?: T.Quaternion) {
    this.events.push({
      rotation: rotation?.clone(),
      at: at.clone(),
      size,
      kind,
      time: performance.now() + delay,
      seed: at.x * 43 + at.y * 13 + size,
    })
  }
  clear() {
    this.events = []
    for (const mesh of this.pools) mesh.count = 0
  }
  private put(mesh: T.InstancedMesh, color: T.Color) {
    if (mesh.count >= mesh.instanceMatrix.count) return
    stamp.updateMatrix()
    mesh.setMatrixAt(mesh.count, stamp.matrix)
    mesh.setColorAt(mesh.count++, color)
  }
  draw(now: number, light: boolean) {
    if (!this.events.length) return false
    for (const mesh of this.pools) mesh.count = 0
    this.events = this.events.filter((e) => {
      const elapsed = (now - e.time) / 1000
      if (elapsed < 0) return true
      const big = e.kind === 'wreck'
      const shield = e.kind === 'shield'
      const t = elapsed / (big ? 1.38 : shield ? 0.42 : 0.48)
      if (t >= 1) return false
      const r = e.size
      stamp.position.copy(e.at)
      stamp.rotation.set(0, 0, 0)
      if (shield) {
        if (e.rotation) stamp.quaternion.copy(e.rotation)
        stamp.scale.set(r * 0.76, r * 0.54, r * 1.19)
        this.put(this.shells, paint.copy(arc).multiplyScalar(0.4 * (1 - t) ** 2))
        return true
      }
      stamp.rotation.set(0, 0, 0)
      stamp.scale.set(r * (1.2 + t), r * (0.78 + t), 1)
      this.put(this.halo, paint.copy(warm).multiplyScalar(1.8 * (1 - t) ** 4))
      stamp.scale.set(2.1 * r, 0.041 * r, 1)
      this.put(this.halo, paint.copy(hot).multiplyScalar((1 - t) ** 9))
      // Offset ignition points along the spine of the hull.
      const plumes = big ? (light ? 21 : 48) : 7
      for (let i = 0; i < plumes; i++) {
        const a = i * 2.399 + e.seed
        const fraction = i / plumes
        const age = t - fraction * 0.31
        if (age < 0 || age > 0.64) continue
        const x = (fraction - 0.5) * 0.63
        const s = r * (0.13 + 0.41 * Math.sin(age * 4.9)) * (0.71 + 0.27 * Math.sin(i * 37))
        stamp.position.set(
          e.at.x + r * (x + Math.cos(a) * age * 0.31),
          e.at.y + r * (x * 0.34 + Math.sin(a) * age * 0.45),
          e.at.z + r * 0.13 * Math.sin(a * 8),
        )
        stamp.scale.setScalar(s)
        this.put(
          this.halo,
          paint
            .copy(hot)
            .lerp(warm, Math.min(1, age * 8))
            .lerp(ember, Math.min(1, age * 2.1))
            .multiplyScalar((1 - age / 0.64) ** 2 * 1.8),
        )
      }
      const count = big ? (light ? 36 : 94) : 11
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996 + e.seed,
          speed = r * (0.15 + (0.85 * ((i * 31) % 97)) / 97)
        const dist = speed * (0.08 + t)
        axis.set(Math.cos(a), Math.sin(a) * 0.79, Math.sin(a * 4) * 0.47)
        stamp.position.copy(e.at).addScaledVector(axis, dist)
        const s = r * (1 - t)
        if (i % 4 === 0) {
          stamp.rotation.set(a + t * 6, t * 15, a - t * 9)
          stamp.scale.set(0.031 * s, 0.012 * s, 0.023 * s)
          this.put(this.splinters, paint.setHex(0x74655b))
        } else {
          stamp.rotation.set(0, 0, a)
          stamp.scale.set(s * (0.018 + speed * 0.052), s * 0.004, s * 0.005)
          this.put(
            this.splinters,
            paint
              .copy(hot)
              .lerp(warm, t)
              .lerp(ember, t * t),
          )
          stamp.scale.setScalar(0.046 * s)
          this.put(this.halo, warm)
        }
      }
      return true
    })
    for (const mesh of this.pools) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
    return true
  }
}
