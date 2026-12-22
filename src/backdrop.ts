import * as T from 'three'
import { stations } from './chart.ts'

const spots = stations.map((s) => [s.x, s.y] as const)
const cloudShader = `
varying vec2 vUv;
uniform vec2 at[6];
uniform vec3 tint[6];
uniform float side[6];
uniform float aspect, seed, territory;
uniform vec3 warm;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.7; a*=.5; } return s; }
float star(vec2 p, float cells, float keep){ vec2 q=p*cells,i=floor(q); float h=hash(i+seed); if(h<keep) return 0.;
 vec2 c=vec2(hash(i+7.1),hash(i+3.3))*.7+.15; float d=length(fract(q)-c); return pow(max(0.,1.-d*7.),3.)*(h-keep)/(1.-keep); }
void main(){
 vec2 p=vec2(vUv.x*aspect,vUv.y);
 vec2 w=vec2(fbm(p*2.2+seed),fbm(p*2.2+seed+9.))-.5;
 float gas=fbm(p*2.6+w*2.4+seed*.7), dust=fbm(p*5.5+w*1.6+21.);
 vec3 c=vec3(.006,.012,.024);
 c+=vec3(.03,.06,.1)*pow(gas,2.2)*1.5;
 c+=warm*pow(fbm(p*1.7+w*1.3+40.),3.2)*1.3;
 if(territory>.5){
  // Whoever's flag is nearest colours the dust. The line is where two of them disagree.
  vec3 pull=vec3(0.);
  for(int i=0;i<6;i++){
   vec2 d=p+w*.16-vec2(at[i].x*aspect,at[i].y);
   float f=exp(-dot(d,d)*9.)+.03/(dot(d,d)+.05)*.12;
   if(side[i]<.5) pull.x+=f; else if(side[i]<1.5) pull.y+=f; else pull.z+=f;
  }
  float top=max(pull.x,max(pull.y,pull.z)), low=min(pull.x,min(pull.y,pull.z)), mid=pull.x+pull.y+pull.z-top-low;
  vec3 flag=pull.x==top?vec3(.1,.38,.72):pull.y==top?vec3(.07,.55,.4):vec3(.36,.2,.74);
  float hold=smoothstep(.05,.75,top);
  c+=flag*hold*(.05+.42*pow(gas,1.8));
  float edge=(top-mid)/(top+.001);
  float line=smoothstep(.055,.0,edge)*smoothstep(.06,.2,top);
  float dash=step(.45,fract((p.x+p.y)*46.));
  c+=mix(flag,vec3(.9),.35)*line*.34*dash;
 }
 c*=.55+.75*smoothstep(.2,.7,dust);
 // Space is black. The gas only shows where there's enough of it.
 float glow=dot(c,vec3(.3,.5,.2));
 c*=mix(.16,1.,smoothstep(.02,.2,glow));
 c=mix(vec3(dot(c,vec3(.33))),c,1.25);
 float bright=1.;
 c+=vec3(.75,.86,1.)*(star(p,46.,.86)*.9+star(p+5.,92.,.84)*.5);
 c+=vec3(1.,.8,.58)*star(p+2.,21.,.9)*1.2*bright;
 vec2 v=vUv-.5;
 c*=1.-dot(v,v)*.9;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
// The backdrop is expensive and never moves, so it's drawn once and pinned up.
export class Backdrop {
  readonly mesh: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>
  private target = new T.WebGLRenderTarget(4, 4, { colorSpace: T.SRGBColorSpace })
  private shader = new T.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy*2.,0.,1.); }',
    fragmentShader: cloudShader,
    depthTest: false,
    uniforms: {
      at: { value: spots.map(([x, y]) => new T.Vector2(x / 100, 1 - y / 100)) },
      tint: { value: spots.map(() => new T.Vector3()) },
      side: { value: [0, 1, 0, 2, 1, 2] },
      aspect: { value: 1.6 }, seed: { value: 3 }, territory: { value: 1 },
      warm: { value: new T.Vector3(0.2, 0.09, 0.03) },
    },
  })
  private quad = new T.Mesh(new T.PlaneGeometry(1, 1), this.shader)
  private drawn = ''
  constructor() {
    this.mesh = new T.Mesh(new T.PlaneGeometry(100, 1), new T.MeshBasicMaterial({ map: this.target.texture, toneMapped: false, depthWrite: false }))
    this.mesh.position.z = -60
    this.mesh.renderOrder = -1
    this.quad.frustumCulled = false
  }
  set(look: { control?: number[]; seed: number; warm: T.Color }) {
    const u = this.shader.uniforms
    u.territory.value = look.control ? 1 : 0
    if (look.control) u.side.value = look.control.slice()
    u.seed.value = look.seed
    u.warm.value.set(look.warm.r, look.warm.g, look.warm.b)
  }
  develop(renderer: T.WebGLRenderer, width: number, height: number) {
    const u = this.shader.uniforms
    const key = [width, height, u.side.value, u.seed.value, u.territory.value, ...u.warm.value.toArray()].join()
    this.mesh.scale.y = (100 * height) / width
    if (key === this.drawn) return
    this.drawn = key
    u.aspect.value = width / height
    this.target.setSize(width, height)
    const scene = new T.Scene()
    scene.add(this.quad)
    const before = renderer.getRenderTarget()
    renderer.setRenderTarget(this.target)
    renderer.render(scene, new T.Camera())
    renderer.setRenderTarget(before)
  }
}
