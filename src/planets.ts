import * as T from 'three'
import type { system } from './survey.ts'

type System = ReturnType<typeof system>
export const sunColors = ['#ffb45c', '#90cfff', '#ff8157']
const colors = [
  [0x5a2418, 0xc08a56],
  [0x24455e, 0xb4cbd0],
  [0x15424c, 0x7f9a5e],
  [0x1f3f78, 0x7fb4c4],
  [0x5a2a20, 0xc08d58],
  [0x3b3056, 0xb07f98],
  [0x46243f, 0xc2a184],
  [0x1d4052, 0x86b0ab],
  [0x43281a, 0xc2945a],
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
uniform vec3 light;
uniform float close;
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
// A world filling half the frame needs coastlines, weather and a night side.
vec3 portrait(vec3 n, vec3 p){
 vec3 warp=vec3(field(p*2.3+salt),field(p*2.3+salt+19.),field(p*2.3+salt+47.))-.5;
 float h=field(p*2.6+warp*1.9+salt)+.16*(field(p*17.+salt)-.5);
 float shore=smoothstep(.5,.512,h);
 float relief=field(p*31.+warp*4.);
 vec3 ground=mix(high*.42,high*.85,smoothstep(.5,.68,h))*(.55+.75*relief);
 ground=mix(ground,vec3(.23,.2,.17),smoothstep(.45,.75,field(p*8.+salt*2.))*.65);
 vec3 sea=low*mix(.42,.85,smoothstep(.41,.5,h));
 vec3 albedo=mix(sea,ground,shore);
 float ice=smoothstep(.86,.94,abs(p.y)+(h-.5)*.35);
 albedo=mix(albedo,vec3(.72,.77,.8),ice);
 vec3 q=p*vec3(3.2,5.4,3.2)+warp*3.4+salt*.7;
 float sky=field(q)+.28*(field(q*6.3)-.5);
 float cloud=smoothstep(.5,.78,sky);
 float under=smoothstep(.5,.78,field(q+vec3(.05,.03,0.)));
 albedo*=1.-.45*under*(1.-cloud);
 float sun=dot(n,light), day=smoothstep(-.06,.32,sun)*max(sun+.05,0.);
 float glint=pow(max(dot(reflect(-light,n),vec3(0.,0.,1.)),0.),38.)*(1.-shore)*(1.-cloud);
 albedo=mix(albedo,vec3(.8,.82,.84),cloud*.88);
 vec3 dusk=mix(vec3(1.,.42,.16),vec3(1.),smoothstep(0.,.3,sun));
 vec3 c=albedo*day*dusk*1.5+vec3(1.,.85,.6)*glint*.18;
 float town=smoothstep(.71,.8,noise(p*74.))*smoothstep(.5,.66,field(p*9.+3.))*shore;
 c+=vec3(1.,.55,.2)*town*(1.-smoothstep(-.12,.04,sun))*(1.-cloud)*.5;
 float rim=pow(1.-max(n.z,0.),3.2);
 c+=vec3(.2,.42,.72)*rim*smoothstep(-.25,.5,sun)*.95;
 return c*.5+albedo*.004;
}
void main(){
 vec3 n=normalize(vNormal), p=vPoint;
 if(close>.5){
  gl_FragColor=vec4(portrait(n,p),1.);
  #include <colorspace_fragment>
  return;
 }
 float rim=pow(1.-max(n.z,0.),3.);
 float f=field(p*3.+salt);
 vec3 albedo;
 if(kind==0){
  float flares=field(p*14.+f*4.);
  // Boiling plasma, darker at the limb where we see less of it.
  float limb=pow(max(n.z,0.),.55);
  albedo=mix(low*vec3(.75,.4,.22),mix(low,high,.22),smoothstep(.3,.72,flares))*(.35+.85*limb);
  albedo+=low*pow(1.-max(n.z,0.),4.)*.5;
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
  float lit=dot(n,light);
  albedo*=.028+max(0.,lit)*1.42;
  albedo+=vec3(.16,.39,.74)*rim*(.48+max(lit,0.));
 }
 gl_FragColor=vec4(albedo,1.);
 #include <colorspace_fragment>
}`
const sphere = new T.SphereGeometry(1, 56, 36)
const fine = new T.SphereGeometry(1, 160, 100)
export function globe(kind: number, close = false) {
  const mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      low: { value: new T.Color() },
      high: { value: new T.Color() },
      salt: { value: 0 },
      kind: { value: kind },
      close: { value: close ? 1 : 0 },
      // Direction to the sun, as the camera sees it.
      light: { value: new T.Vector3(-0.93, 0.34, 0.39).normalize() },
    },
  })
  return new T.Mesh(close ? fine : sphere, mat)
}

// Chart coordinates are percentages, like the HTML selection rings. The horizontal
// span stays at 100 world units, and the vertical span follows the panel aspect.
export class Orrery {
  readonly camera = new T.OrthographicCamera(-50, 50, 30, -30, 0.1, 250)
  private worlds = [0, 1, 2, 3].map((kind) => globe(kind, kind === 1 || kind === 2))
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
