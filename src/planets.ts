import * as T from 'three'
import type { system } from './survey.ts'

type System = ReturnType<typeof system>
export const sunColors = ['#ffb45c', '#90cfff', '#ff8157']
const colors = [
  [0x9c3922, 0xffc477],
  [0x225785, 0xd7ffff],
  [0x00586e, 0x81d283],
  [0x1548ae, 0x70f3ff],
  [0x782c23, 0xf7ae5e],
  [0x493582, 0xf998cc],
  [0x622669, 0xffcca0],
  [0x154a6b, 0x8fede9],
  [0x542e1a, 0xffbd6a],
]
const vertexShader = `
varying vec3 vPoint;
varying vec3 vNormal;
void main(){
 vPoint=position;
 vNormal=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
varying vec3 vPoint;
varying vec3 vNormal;
uniform vec3 low,high;
uniform float salt;
uniform int kind;
float hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p), f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 d=vec2(0.,1.);
 return mix(
 mix(mix(hash(i),hash(i+d.yxx),f.x),mix(hash(i+d.xyx),hash(i+d.yyx),f.x),f.y),
 mix(mix(hash(i+d.xxy),hash(i+d.yxy),f.x),mix(hash(i+d.xyy),hash(i+d.yyy),f.x),f.y),f.z);
}
float field(vec3 p){
 float s=0.,a=.52;
 for(int i=0;i<5;i++){
  s+=a*noise(p);p=p.zxy*2.07+7.1;a*=.5;
 }
 return s;
}
void main(){
 vec3 n=normalize(vNormal), p=vPoint;
 float rim=pow(1.-max(n.z,0.),3.);
 float f=field(p*3.+salt);
 vec3 albedo;
 if(kind==0){
  float flares=field(p*14.+f*4.);
  albedo=mix(low,high,smoothstep(.18,.76,flares))+vec3(.45,.22,.11)*(1.-rim);
 }else{
  if(kind==3){
    float lat=p.y*46.+f*4.;
    albedo=mix(low,high,clamp(.43+.33*sin(lat)+.18*cos(2.31*lat)+.21*sin(lat*.23),0.,1.));
  }else{
    float land=smoothstep(.45,.55,f);
    float cloud=field(p*vec3(6.,13.,6.)+salt+f*1.6);
    albedo=mix(low,high,land);
    albedo=mix(albedo,vec3(.96),smoothstep(.56,.78,cloud)*.77);
    albedo=mix(albedo,vec3(.8,.9,1.),smoothstep(.94,1.14,abs(p.y)+f*.24));
  }
  float light=dot(n,normalize(vec3(-.93,.34,.39)));
  albedo*=.028+max(0.,light)*1.42;
  albedo+=vec3(.16,.39,.74)*rim*(.48+max(light,0.));
 }
 gl_FragColor=vec4(albedo,1.);
 #include <colorspace_fragment>
}`
const sphere = new T.SphereGeometry(1, 56, 36)
export function globe(kind: number) {
  const mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      low: { value: new T.Color() },
      high: { value: new T.Color() },
      salt: { value: 0 },
      kind: { value: kind },
    },
  })
  return new T.Mesh(sphere, mat)
}

// Chart coordinates are percentages, like the HTML selection rings. The horizontal
// span stays at 100 world units, and the vertical span follows the panel aspect.
export class Orrery {
  readonly camera = new T.OrthographicCamera(-50, 50, 30, -30, 0.1, 250)
  private worlds = [0, 1, 2, 3].map(globe)
  private rings = new T.Group()
  private sys?: System
  private derelict?: T.Group
  constructor() {
    this.camera.position.z = 100
    for (const [inner, outer, opacity] of [
      [1.26, 1.34, 0.35],
      [1.38, 1.64, 0.76],
      [1.68, 1.74, 0.4],
      [1.8, 1.85, 0.27],
    ]) {
      this.rings.add(
        new T.Mesh(
          new T.RingGeometry(inner, outer, 96),
          new T.MeshBasicMaterial({ color: 0xffd8af, side: T.DoubleSide, transparent: true, opacity }),
        ),
      )
    }
    this.rings.rotation.set(1.18, -0.28, 0)
  }
  mount(stage: T.Group, sys: System, derelict: T.Group) {
    this.sys = sys
    this.derelict = derelict
    stage.add(...this.worlds, this.rings)
    this.worlds.forEach((world, i) => {
      const u = world.material.uniforms
      if (i === 0) {
        u.low.value.set(sunColors[sys.star])
        u.high.value.set(0xffffff)
      } else {
        const pair = colors[[0, sys.biome, 3 + sys.culture, 6 + sys.anomaly][i]]
        u.low.value.setHex(pair[0])
        u.high.value.setHex(pair[1])
      }
      u.salt.value = (sys.seed % 197) + i * 13
      world.rotation.z = (sys.seed % 11) * 0.04 - 0.2
    })
  }
  resize(aspect: number) {
    if (!this.sys || !this.derelict) return
    const span = 100 / aspect
    this.camera.top = span / 2
    this.camera.bottom = -span / 2
    this.camera.updateProjectionMatrix()
    const pos = this.sys.position
    const factor = Math.min(1, span / 49)
    this.worlds.forEach((world, i) => {
      const [x, y] = [[9, 49], pos[0], pos[2], pos[3]][i]
      world.position.set(x - 50, (0.5 - y / 100) * span, 0)
      world.scale.setScalar([9, 5.4, 6.6, 8.5][i] * factor)
    })
    this.rings.position.copy(this.worlds[3].position)
    this.rings.scale.copy(this.worlds[3].scale)
    this.derelict.position.set(pos[1][0] - 50, (0.5 - pos[1][1] / 100) * span, 0)
    this.derelict.scale.setScalar(15 * factor)
  }
  spin(time: number) {
    this.worlds.forEach((world, i) => (world.rotation.y = time * (0.024 + 0.006 * i)))
    if (this.derelict) this.derelict.rotation.z = 0.19 + 0.06 * Math.sin(time * 0.35)
  }
}
