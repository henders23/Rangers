import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { along, blight, hash, radiusOf, skins, spotOf, type Make, type Spot } from './skies.ts'

declare const RANGERS_SHIPS: Record<string, string> | undefined

// The galaxy: ninety thousand stars, the gas they sit in, the worlds and everybody going between them.
// Anything slow is painted once into a picture, a piece at a time, so it isn't worked out again every frame.
const noise = /* glsl */ `
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float a=h3(i).x,b=h3(i+vec3(1,0,0)).x,c=h3(i+vec3(0,1,0)).x,d=h3(i+vec3(1,1,0)).x,e=h3(i+vec3(0,0,1)).x,g=h3(i+vec3(1,0,1)).x,k=h3(i+vec3(0,1,1)).x,l=h3(i+vec3(1,1,1)).x;
 return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y),mix(mix(e,g,f.x),mix(k,l,f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float ridge(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*(1.-abs(n3(p)*2.-1.));p=p*2.07+3.7;a*=.5;}return s;}`
const ends = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
const plain = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
// Two pictures for each world. The first is its colour, with how high the ground is in the alpha. The second has what
// glows, what's water, and the weather.
const paint = /* glsl */ `varying vec2 u;uniform float s,craters,stretch,clouds,which;uniform vec3 D,M,P;
float pits(vec3 p){float h=0.;vec3 i=floor(p);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=i+vec3(x,y,z),r=h3(c+s);if(r.x>.42)continue;
 float w=.16+.3*r.y,d=length(p-c-.25-.5*r.zxy)/w;h+=(smoothstep(.55,1.,d)*smoothstep(1.35,1.,d)*1.1-(1.-smoothstep(.0,.95,d))*.9)*w;}return h;}
void main(){float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415927;vec3 p=vec3(cos(b)*cos(a),sin(b),-cos(b)*sin(a));vec3 col;float h,glow=0.,sea=0.;
#ifdef GAS
 float w=fbm(p*2.+s),q=fbm(p*vec3(3.,14.,3.)+w*2.+s);float y=p.y*9.*stretch+w*3.4+q*1.9;h=.5+.5*sin(y);h=mix(h,fbm(vec3(p.x*2.,p.y*30.*stretch+w*14.,p.z*2.)+s),.42);
 col=mix(D,M,smoothstep(.12,.55,h));col=mix(col,P,smoothstep(.5,.86,h));vec3 e=normalize(vec3(.72,-.32,.6));float o=length((p-e)*vec3(1.,1.9,1.));col=mix(col,mix(P,D,smoothstep(.0,.22,abs(o-.13)*3.)),smoothstep(.3,.18,o)*.75);h*=.35;
#else
 float w=fbm(p*2.2+s);float r=ridge(p*2.6+w*1.4+s),f=fbm(p*7.+s);h=r*.62+f*.38;
 #ifdef ROCK
 h+=(pits(p*2.2)+pits(p*5.+9.)*.45+pits(p*11.+4.)*.2)*craters*.55;float t=smoothstep(.34,.78,h);col=mix(D,M,smoothstep(0.,.55,t));col=mix(col,P,smoothstep(.55,1.,t)*.85);col*=.82+.36*fbm(p*16.);
 #endif
 #ifdef ICE
 float cr=smoothstep(.05,.0,abs(fbm(p*3.6+s+4.)-.48));float bare=smoothstep(.54,.42,fbm(p*2.4+s*2.));col=mix(P,M,smoothstep(.75,.45,h));col=mix(col,D,max(bare*.9,cr*.55));h=h*(1.-bare*.5)-cr*.06;sea=.35+bare*.5;
 #endif
 #ifdef SEA
 float l=fbm(p*1.7+w*1.1+s);float land=smoothstep(.50,.515,l+(h-.5)*.16);col=mix(D*(.75+.7*smoothstep(.36,.5,l)),mix(P,M,smoothstep(.505,.56,l+f*.03)),land);col=mix(col,vec3(.95),smoothstep(.86,.95,abs(p.y)+f*.08));h=mix(.42,h+.05,land);sea=1.-land;glow=land*smoothstep(.70,.80,n3(p*60.))*smoothstep(.5,.62,n3(p*7.+s));
 #endif
 #ifdef LAVA
 float cr=smoothstep(.055,.0,abs(fbm(p*2.1+w*.8+s+9.)-.47));cr*=smoothstep(.42,.6,fbm(p*2.6+s*3.));col=mix(D,M,smoothstep(.35,.62,h));col=mix(col,P,smoothstep(.62,.85,h)*.8);h-=cr*.18;h+=pits(p*3.)*craters*.3;glow=cr*(.55+.8*n3(p*22.));col*=1.-cr*.5;
 #endif
 #ifdef BLACK
 vec3 g=abs(p);float line=smoothstep(.010,.002,min(abs(fbm(p*1.5+s)-.5)*.5,min(g.y,g.x)+(n3(p*5.)-.5)*.02));vec3 e=normalize(vec3(.25,-.02,.96));float o=acos(dot(p,e));glow=line*smoothstep(.35,.6,n3(p*4.+2.))+smoothstep(.035,.0,abs(o-.3))*1.2+smoothstep(.15,.02,o)*1.6;float pl=smoothstep(.04,.0,abs(fract(p.y*9.)-.5)*.3)+smoothstep(.04,.0,abs(fract(a*4.)-.5)*.2);col=mix(M,D,pl*.6)+P*.25*step(.7,h3(floor(vec3(a*12.,b*14.,1.))).x);h=.5-smoothstep(.32,.05,o)*.25-pl*.03;
 #endif
#endif
 float c=0.;if(clouds>0.){vec3 q=p;for(int i=0;i<3;i++){vec3 e=normalize(h3(vec3(float(i)*7.+s,3.,9.))-.5);float d=length(q-e),k=exp(-d*d*9.)*5.;float ca=cos(k),sa=sin(k);q=q*ca+cross(e,q)*sa+e*dot(e,q)*(1.-ca);}float v=fbm(q*vec3(2.4,3.6,2.4)+s*3.),z=fbm(q*8.+v*3.);c=smoothstep(.47,.74,v*.72+z*.36)*clouds;}
 gl_FragColor=which<.5?vec4(pow(col,vec3(1./2.2)),clamp(h,0.,1.)):vec4(glow,sea,c,1.);}`
const around = /* glsl */ `varying vec3 n,w,o;varying vec2 u;void main(){u=uv;o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`
const ground = /* glsl */ `varying vec3 n,w,o;varying vec2 u;uniform sampler2D skin,more;uniform vec3 L,H,air;uniform float t,lit,relief,gas,cut,puffs;uniform vec2 px;
void main(){
 #ifdef BROKEN
 vec3 k=normalize(o);float edge=dot(k,normalize(vec3(.86,.12,.5)))-.34+.30*(texture2D(skin,u*2.).a-.5)+.2*(texture2D(skin,u*5.).a-.5);if(edge>0.)discard;
 #endif
 vec4 c=texture2D(skin,u),m=texture2D(more,u);vec3 col=pow(c.rgb,vec3(2.2)),N=normalize(n),E=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4)),Q=cross(N,E);
 float hx=texture2D(skin,u+vec2(px.x,0.)).a-c.a,hy=texture2D(skin,u+vec2(0.,px.y)).a-c.a;vec3 B=normalize(N-(E*hx+Q*hy)*relief*(1.-m.g*.85));
 vec3 V=normalize(cameraPosition-w);float d=dot(B,L),raw=dot(N,L);
 float over=0.;if(puffs>0.){over=texture2D(more,u+vec2(t*.0016,0.)).b;float sh=texture2D(more,u+vec2(t*.0016-.006,.005)).b;col*=1.-sh*.5;col=mix(col,vec3(.95),over);d=mix(d,raw+over*.12,over);}
 float day=smoothstep(-.06,.95,d);float rim=pow(1.-max(dot(N,V),0.),3.2);
 vec3 r=col*(day*1.2+.012)+col*rim*vec3(.35,.5,.9)*.12;
 r+=vec3(1.,.9,.75)*pow(max(dot(reflect(-L,B),V),0.),38.)*m.g*(1.-over)*day*.9;
 float night=1.-smoothstep(-.08,.2,raw);
 r+=H*m.r*(gas>1.5?2.6+.7*sin(t*1.3+c.a*30.):night*1.9*(1.-over));
 #ifdef BROKEN
 r+=H*smoothstep(-.10,.0,edge)*2.2;
 #endif
 r+=air*rim*smoothstep(-.3,.55,raw)*.7;
 gl_FragColor=vec4(r*(1.+lit*.3)+air*lit*rim*.6,1.);
${ends}}`
const haze = /* glsl */ `varying vec3 n,w,o;uniform vec3 L,air;void main(){vec3 V=normalize(cameraPosition-w);float f=pow(max(dot(normalize(n),-V),0.),2.8);gl_FragColor=vec4(air*f*(.05+1.9*smoothstep(-.35,.7,dot(normalize(n),L))),1.);
${ends}}`
const dots = (more: string, end = '') => /* glsl */ `attribute vec3 c;attribute float s;varying vec3 k;uniform float px,t,near;uniform vec4 dead;
void main(){vec3 at=position;k=c;float z=s;${more}vec4 g=modelMatrix*vec4(at,1.);float gone=dead.w*smoothstep(dead.z*1.25,dead.z*.55,length(g.xz-dead.xy)+3.*sin(at.x*1.7)*sin(at.z*1.3));k=mix(k,vec3(.5,.02,.03)*max(k.r,max(k.g,k.b)),gone)*(1.-gone*.86);vec4 m=viewMatrix*g;gl_Position=projectionMatrix*m;gl_PointSize=max(1.,z*px*120./-m.z);${end}}`
const dot = 'varying vec3 k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(k*pow(max(0.,1.-d*2.),1.8),1.);}'

const sunward = new T.Vector3(-0.66, 0.5, 0.42).normalize()
const spiral = (r: number) => Math.log(r / 6 + 0.55) * 2.15 + 0.7
const middle: Spot = [3, 0, -2]
const colour = (n: number) => new T.Color(n)
const defines: Record<Make, string> = { rock: 'ROCK', gas: 'GAS', sea: 'SEA', lava: 'LAVA', ice: 'ICE', black: 'BLACK' }
type Globe = { id: string; group: T.Group; ball: T.Mesh<T.BufferGeometry, T.ShaderMaterial>; radius: number; at: T.Vector3 }
export type Lane = { key: string; a: string; b: string; bad: boolean }

export class Galaxy {
  readonly canvas = document.createElement('canvas')
  readonly camera = new T.PerspectiveCamera(42, 1, 0.1, 900)
  readonly globes = new Map<string, Globe>()
  readonly ship = new T.Group()
  ready = false
  broken = false
  private r: T.WebGLRenderer
  private scene = new T.Scene()
  private jobs: (() => void)[] = []
  private clock = { value: 0 }
  private px = { value: 1 }
  private dead = { value: new T.Vector4(0, 0, 0, 0) }
  private close = { value: 0 }
  private wheel = new T.Group()
  private core: T.Sprite[] = []
  private burn: T.Sprite[] = []
  private alarm = new T.PointLight(0xff3010, 0, 12)
  private lines?: T.Mesh<T.BufferGeometry, T.ShaderMaterial>
  private traffic?: T.Points
  private halos?: T.Points
  private stems?: T.LineSegments
  private spans: Lane[] = []
  private drawing = ''
  private ratio: number
  private slow = 0
  private seen = 0
  private size = [0, 0]
  private seed = 7
  private glowing: T.Texture

  constructor(readonly light: boolean, private changed: () => void) {
    this.r = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' })
    this.r.toneMapping = T.ACESFilmicToneMapping
    this.r.toneMappingExposure = 1.0
    this.ratio = Math.min(devicePixelRatio, light ? 1 : 1.5)
    this.canvas.className = 'deep-space'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.canvas.addEventListener('webglcontextlost', () => {
      this.broken = true
      this.changed()
    })
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [at, col] of [[0, '#fff'], [0.18, '#ffffffa0'], [0.45, '#ffffff30'], [0.75, '#ffffff08'], [1, '#fff0']] as const) g.addColorStop(at, col)
    x.fillStyle = g
    x.fillRect(0, 0, 128, 128)
    this.glowing = new T.CanvasTexture(c)
    const key = new T.DirectionalLight(0xffe8cc, 3.4)
    key.position.copy(sunward)
    this.scene.add(key, new T.AmbientLight(0x4a68a0, 0.9), this.wheel, this.ship)
    this.wheel.position.set(...middle)
    this.jobs.push(() => this.sky(), () => this.stars(), () => this.gas(), () => this.dust(), () => this.vessel())
  }
  private rnd() {
    this.seed = Math.imul(this.seed, 48271) & 0x7fffffff
    return this.seed / 0x7fffffff
  }
  private glow(tint: number, size: number, strength: number) {
    const m = new T.Sprite(new T.SpriteMaterial({ map: this.glowing, color: tint, blending: T.AdditiveBlending, depthWrite: false, opacity: strength }))
    m.scale.setScalar(size)
    return m
  }
  // Draw something once, into a picture.
  private bake(width: number, height: number, frag: string, uniforms: Record<string, T.IUniform>, extra: Record<string, string> = {}, wrap = false) {
    const to = new T.WebGLRenderTarget(width, height, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: this.light ? 2 : 6, wrapS: wrap ? T.RepeatWrapping : T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping })
    const mat = new T.ShaderMaterial({ vertexShader: plain, fragmentShader: noise + frag, uniforms, defines: extra, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false })
    const sheet = new T.Mesh(new T.PlaneGeometry(2, 2), mat), page = new T.Scene()
    sheet.frustumCulled = false
    page.add(sheet)
    this.r.setRenderTarget(to)
    this.r.render(page, this.camera)
    this.r.setRenderTarget(null)
    sheet.geometry.dispose()
    mat.dispose()
    return to.texture
  }
  private sky() {
    const page = new T.Scene(), size = this.light ? 512 : 1024
    const box = new T.Mesh(new T.BoxGeometry(2, 2, 2), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: noise + `varying vec3 d;void main(){vec3 p=normalize(d),w=vec3(fbm(p*2.2+3.),fbm(p*2.2+17.),fbm(p*2.2+31.));
      float band=exp(-pow((p.y+p.x*.28-.2+.4*(w.x-.5))*1.9,2.)),n=fbm(p*3.+w*2.6),f=fbm(p*7.+w*4.+5.),dust=smoothstep(.42,.66,fbm(p*4.5+w*3.+40.));
      vec3 col=vec3(.05,.21,.36)*pow(n,2.2)*2.8*band+vec3(.50,.13,.09)*pow(f,2.5)*3.*band*smoothstep(.38,.68,w.y)+vec3(.62,.34,.55)*pow(max(0.,n*f*2.35),3.)*2.2*band;col*=1.-dust*.8;col+=vec3(.004,.006,.013);
      float st=0.;for(int i=0;i<3;i++){vec3 q=p*(130.+float(i)*110.),h=h3(floor(q));st+=step(.988-.012*band,h.x)*smoothstep(.34,.0,length(fract(q)-.5))*(.3+h.y*1.1);}
      col+=mix(vec3(1.,.8,.6),vec3(.7,.85,1.),h3(floor(p*60.)).x)*st*(1.-dust*.6);gl_FragColor=vec4(col,1.);}` }))
    page.add(box)
    const cube = new T.WebGLCubeRenderTarget(size, { type: T.HalfFloatType, generateMipmaps: false })
    new T.CubeCamera(0.1, 10, cube).update(this.r, page)
    box.geometry.dispose()
    box.material.dispose()
    this.scene.background = cube.texture
  }
  private cloud(p: number[], c: number[], s: number[], more = '', end = '', extra: Record<string, [number[], number]> = {}) {
    const g = new T.BufferGeometry()
    for (const [name, [list, n]] of Object.entries({ position: [p, 3], c: [c, 3], s: [s, 1], ...extra } as Record<string, [number[], number]>)) g.setAttribute(name, new T.Float32BufferAttribute(list, n))
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, uniforms: { px: this.px, t: this.clock, dead: this.dead, near: this.close }, vertexShader: dots(more, end), fragmentShader: dot }))
    m.frustumCulled = false
    return m
  }
  private stars() {
    const p: number[] = [], c: number[] = [], s: number[] = [], k = new T.Color(), rnd = () => this.rnd(), g = () => (rnd() + rnd() + rnd()) / 1.5 - 1
    for (let i = 0, count = this.light ? 42000 : 90000; i < count; i++) {
      const core = rnd() < 0.2, r = core ? Math.abs(g()) * 13 : 4 + rnd() ** 0.8 * 84, main = rnd() < 0.78
      const an = core ? rnd() * 6.283 : (rnd() < 0.5 ? 0 : Math.PI) + (main ? 0 : 1.5708) + spiral(r) + g() * (rnd() < 0.24 ? 1.5 : 0.36)
      p.push(Math.cos(an) * r, g() * (core ? 6 * Math.exp(-r / 7) : 0.9 + r * 0.006), Math.sin(an) * r)
      const u = Math.min(1, r / 55), pink = !core && rnd() < 0.035
      k.setHSL(pink ? 0.95 : core ? 0.085 : u < 0.35 ? 0.08 : 0.58 + rnd() * 0.06, core ? 0.8 : 0.75, core ? 0.6 : 0.62)
      const e = (core ? 0.24 : 0.85) * (rnd() < 0.02 ? 2.6 : 0.4 + rnd() * 0.8) * (1 - 0.45 * u) * (this.light ? 1.3 : 1)
      c.push(k.r * e, k.g * e, k.b * e)
      s.push(rnd() < 0.012 ? 4.2 : 1 + rnd() * 1.1)
    }
    this.wheel.scale.set(1.05, 1, 0.8)
    // Each star glitters in its own time, and the middle doesn't glare once you're down among it.
    this.wheel.add(this.cloud(p, c, s, 'k*=.82+.18*sin(t*2.+at.x*9.);k*=1.-near*.55*smoothstep(16.,0.,length(at.xz));'))
  }
  private gas() {
    const size = this.light ? 1024 : 2048
    const map = this.bake(size, size, `varying vec2 u;void main(){vec2 q=(u-.5)*200.;q.y=-q.y;float r=length(q),an=atan(q.y,q.x),tw=log(r/6.+.55)*2.15+.7;vec3 w=vec3(q*.05,1.);float w1=fbm(w*2.+4.),w2=fbm(w*5.+w1*2.),a=an-tw+(w1-.5)*1.1;
      float arm=pow(.5+.5*cos(a*2.),3.)+.35*pow(.5+.5*cos(a*2.+3.14159),5.),lane=pow(.5+.5*cos((a+.42)*2.),14.)*smoothstep(.36,.6,w2),fall=exp(-r*.026)*smoothstep(98.,58.,r);
      vec3 col=mix(vec3(1.,.62,.32),vec3(.22,.42,1.),smoothstep(8.,42.,r))*arm*pow(w2*1.55,2.2)*fall*.95;col+=vec3(1.,.16,.34)*pow(max(0.,fbm(w*8.+20.)-.55)*4.,2.)*arm*fall*.9;col+=vec3(1.,.74,.42)*exp(-r*.16)*.3;col*=1.-lane*.85;
      gl_FragColor=vec4(pow(min(col,1.),vec3(.45)),clamp(lane*.7*fall*1.6,0.,.8));}`, {})
    const grain = this.bake(512, 512, 'varying vec2 u;void main(){vec3 p=vec3(u*9.,2.);float a=fbm(p+fbm(p*.7)*2.),b=fbm(p*2.6+9.);gl_FragColor=vec4(a,b,ridge(p*1.4),1.);}', {}, {})
    grain.wrapS = grain.wrapT = T.MirroredRepeatWrapping
    // Close in you're looking through three thin sheets of it, so it slides over itself.
    for (let i = 0; i < (this.light ? 1 : 3); i++) {
      const sheet = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { map: { value: map }, grain: { value: grain }, near: this.close, dead: this.dead, t: this.clock, part: { value: [0.62, 0.2, 0.14][i] } },
        vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 g=modelMatrix*vec4(position,1.);w=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}',
        fragmentShader: `varying vec2 u;varying vec3 w;uniform sampler2D map,grain;uniform float near,part,t;uniform vec4 dead;void main(){vec4 m=texture2D(map,u);vec3 col=pow(m.rgb,vec3(2.22));vec3 g=texture2D(grain,u*7.+part).rgb,f=texture2D(grain,u*23.-part).rgb;
        float r=length(u-.5)*200.;col*=mix(1.,(.25+1.5*g.r)*(.45+1.1*f.g),.55+near*.4)*part;col+=vec3(1.,.74,.42)*exp(-r*r*.02)*.6*(1.-near*.95)*part;float dk=m.a*part;
        if(dead.w>0.){float d=length(w.xz-dead.xy)+(g.r-.5)*16.+(f.r-.5)*5.,k=smoothstep(dead.z*1.15,dead.z*.75,d);float vein=(pow(f.b,16.)*2.2+pow(g.b,18.)*2.6)*smoothstep(dead.z*1.3,dead.z*.95,d)*smoothstep(dead.z*.3,dead.z*.9,d);col=mix(col,vec3(.004,.001,.002),k*.96)+vec3(.6,.012,.02)*vein*part*(.5+.25*sin(t*.8+d*.6));dk=max(dk,k*.9*part);}
        gl_FragColor=vec4(col,dk);
        ${ends}}` }))
      sheet.rotation.x = -Math.PI / 2
      sheet.position.y = [-1.2, 0.4, -2.6][i]
      sheet.renderOrder = -4 + i
      this.wheel.add(sheet)
    }
    for (const [tint, size, strength] of [[0xffc080, 20, 0.34], [0xff8a40, 62, 0.09]]) {
      const b = this.glow(tint, size, strength)
      b.position.set(...middle)
      b.userData.strength = strength
      this.core.push(b)
      this.scene.add(b)
    }
  }
  // Specks close by. You don't notice them until you move.
  private dust() {
    const p: number[] = [], c: number[] = [], s: number[] = []
    for (let i = 0; i < (this.light ? 350 : 900); i++) {
      p.push(this.rnd() * 44, this.rnd() * 26, this.rnd() * 44)
      const b = 0.16 + this.rnd() * 0.3
      c.push(b * 0.8, b * 0.9, b)
      s.push(0.1 + this.rnd() * 0.14)
    }
    this.scene.add(this.cloud(p, c, s, 'vec3 box=vec3(44.,26.,44.);at=mod(at-cameraPosition,box)-box*.5;k*=near*smoothstep(22.,12.,length(at))*smoothstep(1.,4.,length(at));at+=cameraPosition;'))
  }
  private vessel() {
    const path = '/ships/light/vanguard.glb'
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(typeof RANGERS_SHIPS === 'undefined' ? path : RANGERS_SHIPS[path]).then(({ scene: hull }) => {
      const box = new T.Box3().setFromObject(hull), size = box.getSize(new T.Vector3()), turn = new T.Group()
      hull.position.sub(box.getCenter(new T.Vector3()))
      turn.add(hull)
      if (size.x > size.z) turn.rotation.y = Math.PI / 2
      turn.scale.setScalar(1 / Math.max(...size.toArray()))
      this.ship.add(turn)
      this.changed()
    }).catch(() => {})
    const lamp = new T.PointLight(0xffe4c4, 9, 0, 0.4)
    lamp.position.set(-0.8, 1.4, 0.6)
    this.ship.add(lamp, this.alarm)
    this.alarm.position.set(0, 1.5, 0)
    for (const x of [-0.05, 0.05]) {
      const b = this.glow(0x68c4ff, 0.42, 0.9)
      b.position.set(x, 0, -0.5)
      this.burn.push(b)
      this.ship.add(b)
    }
  }

  // What's on the map at the moment. Nothing's rebuilt unless it's different.
  set(list: { id: string; ruined: boolean }[], lanes: Lane[], mission: number) {
    const now = JSON.stringify([list, lanes, mission])
    if (now === this.drawing) return
    this.drawing = now
    const r = blight(mission), [hx, , hz] = spotOf('heart')
    this.dead.value.set(hx, hz, r, r ? 1 : 0)
    for (const { id, ruined } of list) {
      const old = this.globes.get(id)
      if (old && old.group.userData.ruined === ruined) continue
      if (old) this.scene.remove(old.group)
      this.world(id, ruined)
    }
    for (const [id, one] of this.globes) if (!list.some((w) => w.id === id)) {
      this.scene.remove(one.group)
      this.globes.delete(id)
    }
    this.spans = lanes
    this.network()
  }
  private world(id: string, ruined: boolean) {
    const own = skins[id], skin = ruined ? { ...own, make: 'lava' as Make, dark: 0x0c0a0a, main: 0x2c2623, pale: 0x4a4038, hot: 0xff5a1c, clouds: 0 } : own
    const group = new T.Group(), radius = radiusOf(id), at = new T.Vector3(...spotOf(id)), wide = this.light ? 512 : 1024, blank = { value: null as T.Texture | null }, second = { value: null as T.Texture | null }
    const airy = skin.make === 'black' ? colour(0xff1c20).multiplyScalar(0.35) : skin.make === 'lava' ? colour(skin.hot!).multiplyScalar(0.32) : colour(skin.make === 'sea' ? 0x5cb4ff : skin.pale).lerp(colour(0x7ab4ff), 0.45).multiplyScalar(skin.make === 'rock' ? (skin.clouds ? 0.7 : 0.3) : 0.95)
    const sea = skin.make === 'sea'
    const mat = new T.ShaderMaterial({ vertexShader: around, fragmentShader: ground, defines: id === 'reach' ? { BROKEN: '' } : {}, side: id === 'reach' ? T.DoubleSide : T.FrontSide, uniforms: { skin: blank, more: second, L: { value: sunward }, H: { value: sea ? colour(0xffb050) : colour(skin.hot ?? 0) }, air: { value: airy }, t: this.clock, lit: { value: 0 }, relief: { value: skin.make === 'gas' ? 1.6 : skin.make === 'black' ? 2.5 : wide / 95 }, gas: { value: skin.hot ? 2 : skin.make === 'gas' ? 1 : 0 }, cut: { value: 0 }, puffs: { value: skin.clouds ?? 0 }, px: { value: new T.Vector2(1.5 / wide, 3 / wide) } } })
    const ball = new T.Mesh<T.BufferGeometry, T.ShaderMaterial>(globe, mat), air = new T.Mesh(shell, new T.ShaderMaterial({ transparent: true, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false, vertexShader: around, fragmentShader: haze, uniforms: { L: { value: sunward }, air: { value: airy } } }))
    air.scale.setScalar(1.16)
    ball.visible = air.visible = false
    group.add(ball, air)
    group.scale.setScalar(radius)
    group.position.copy(at)
    group.rotation.z = (hash(id + 'lean') - 0.5) * 0.7
    group.userData.ruined = ruined
    this.jobs.push(() => {
      if (this.globes.get(id)?.group !== group) return
      const u = (which: number) => ({ s: { value: hash(id) * 40 }, which: { value: which }, craters: { value: skin.craters ?? 0 }, stretch: { value: skin.stretch ?? 1 }, clouds: { value: skin.clouds ?? 0 }, D: { value: colour(skin.dark) }, M: { value: colour(skin.main) }, P: { value: colour(skin.pale) } })
      blank.value = this.bake(wide, wide / 2, paint, u(0), { [defines[skin.make]]: '' }, true)
      second.value = this.bake(wide / 2, wide / 4, paint, u(1), { [defines[skin.make]]: '' }, true)
      ball.visible = air.visible = true
    })
    if (skin.ring && !ruined) {
      const [low, tall] = [1.4, 2.25]
      const band = new T.Mesh(new T.RingGeometry(low, tall, 128, 1), new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { A: { value: colour(skin.ring) }, L: { value: sunward }, city: { value: id === 'ring' ? 1 : 0 }, t: this.clock }, vertexShader: 'varying vec3 o,w;void main(){o=position;w=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `float h(float x){return fract(sin(x*127.1)*43758.5);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}varying vec3 o,w;uniform vec3 A,L;uniform float city,t;void main(){float d=length(o);float b=.2+.45*n(d*34.)+.4*n(d*110.);b*=smoothstep(${low.toFixed(2)},1.46,d)*smoothstep(${tall.toFixed(2)},2.18,d)*(1.-.9*smoothstep(.03,.0,abs(d-1.93)));vec3 q=normalize(w);float back=-dot(w,L),sh=back>0.&&length(w+L*back)<length(w)/d?.07:1.;
        vec3 col=A*sh*(.7+.8*b);float an=atan(o.y,o.x);float l=step(.90,h(floor(an*160.)+floor(d*42.)*77.))*city;col+=vec3(1.,.72,.34)*l*1.8;gl_FragColor=vec4(col,clamp(b*.9+l*.8,0.,1.));
        ${ends}}` }))
      band.rotation.set(1.27, id === 'palisade' ? 0.36 : -0.34, 0)
      group.add(band)
    }
    if (id === 'reach') this.rubble(group)
    if (id === 'forge') this.yard(group)
    if (id === 'drift') this.forts(group)
    if (id === 'heart') this.spikes(group)
    this.scene.add(group)
    this.globes.set(id, { id, group, ball, radius, at })
  }
  private scatter(geo: T.BufferGeometry, tint: number, count: number, place: (o: T.Object3D, i: number) => void, metal = 0) {
    const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: tint, roughness: 0.85 - metal * 0.4, metalness: metal, flatShading: true }), count), o = new T.Object3D()
    for (let i = 0; i < count; i++) {
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1)
      place(o, i)
      o.updateMatrix()
      im.setMatrixAt(i, o.matrix)
    }
    return im
  }
  // The half that's missing, and what's left of it.
  private rubble(group: T.Group) {
    const heart = new T.Mesh(shell, new T.ShaderMaterial({ uniforms: { t: this.clock }, vertexShader: around, fragmentShader: noise + `varying vec3 n,w,o;uniform float t;void main(){float a=fbm(o*4.+t*.03),b=smoothstep(.3,.7,ridge(o*3.+a));gl_FragColor=vec4(mix(vec3(1.,.55,.12),vec3(.22,.03,.01),b)*1.5,1.);${ends}}` }))
    heart.scale.setScalar(0.72)
    const rocks = this.scatter(new T.DodecahedronGeometry(1, 0), 0x9a7350, this.light ? 130 : 260, (o) => {
      const far = this.rnd() ** 1.6, an = (this.rnd() - 0.5) * (1.5 - far * 0.5)
      const d = 0.75 + far * 1.9
      o.position.set(Math.cos(an) * d, (this.rnd() - 0.5) * (1.5 - far * 0.7), Math.sin(an) * d + 0.35)
      o.rotation.set(this.rnd() * 6, this.rnd() * 6, 0)
      o.scale.set(1, 0.6 + this.rnd() * 0.6, 0.7).multiplyScalar(0.02 + this.rnd() ** 3 * 0.19 * (1.2 - far))
    })
    const ember = this.glow(0xff6a20, 2.2, 0.5)
    ember.position.set(0.5, 0, 0.3)
    rocks.name = 'drift'
    group.add(heart, rocks, ember)
  }
  // A shipyard built round a dying star.
  private yard(group: T.Group) {
    const hoops = new T.Group()
    for (const [size, x, y] of [[1.55, 1.2, 0.2], [1.8, 1.75, -0.4]]) {
      const hoop = new T.Mesh(new T.TorusGeometry(size, 0.028, 6, 90), new T.MeshStandardMaterial({ color: 0x8a7a68, metalness: 0.6, roughness: 0.5 }))
      hoop.rotation.set(x, y, 0)
      const lots = this.scatter(new T.BoxGeometry(0.13, 0.09, 0.16), 0x6e665c, 26, (o, i) => {
        const an = (i / 26) * Math.PI * 2
        o.position.set(Math.cos(an) * size, Math.sin(an) * size, 0)
        o.rotation.z = an
        o.scale.setScalar(0.6 + this.rnd() * 0.9)
      }, 0.4)
      hoop.add(lots)
      hoops.add(hoop)
    }
    hoops.name = 'drift'
    group.add(hoops, this.glow(0xff7a24, 5.4, 0.55))
  }
  // A dozen fortresses, tied together and going round in a circle.
  private forts(group: T.Group) {
    const on = new T.Group()
    on.add(this.scatter(new T.CylinderGeometry(0.05, 0.11, 0.3, 6), 0x9aa4c0, 12, (o, i) => {
      const an = (i / 12) * Math.PI * 2
      o.position.set(Math.cos(an) * 1.7, (i % 3) * 0.05, Math.sin(an) * 1.7)
      o.scale.setScalar(0.8 + (i % 4) * 0.22)
    }, 0.3))
    const chain = new T.Mesh(new T.TorusGeometry(1.7, 0.009, 4, 90), new T.MeshBasicMaterial({ color: 0xa88cff }))
    chain.rotation.x = Math.PI / 2
    on.add(chain)
    on.rotation.x = 0.3
    const spin = new T.Group()
    spin.name = 'drift'
    spin.add(on)
    group.add(spin)
  }
  private spikes(group: T.Group) {
    group.add(this.scatter(new T.OctahedronGeometry(1, 0), 0x2a2024, 8, (o, i) => {
      const an = (i / 8) * Math.PI * 2, long = i % 2 ? 0.45 : 0.85
      o.position.set(Math.cos(an) * (1.32 + long * 0.35), Math.sin(an) * (1.32 + long * 0.35), 0)
      o.rotation.z = an - Math.PI / 2
      o.scale.set(0.045, long, 0.045)
    }, 0.5), this.glow(0xff1018, 6.5, 0.5))
  }

  // Lanes, everybody on them, and a line down to the disc from each world so you can see where it is.
  private network() {
    for (const old of [this.lines, this.traffic, this.halos, this.stems]) if (old) {
      this.scene.remove(old)
      old.geometry.dispose()
    }
    const p: number[] = [], n: number[] = [], u: number[] = [], state: number[] = [], index: number[] = []
    const side = 5, steps = 28, a3 = new T.Vector3(), b3 = new T.Vector3(), dir = new T.Vector3(), out = new T.Vector3(), up = new T.Vector3()
    for (const { a, b, bad } of this.spans) {
      const A = spotOf(a), B = spotOf(b), far = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), from = (radiusOf(a) * 1.3) / far, to = 1 - (radiusOf(b) * 1.3) / far, base = p.length / 3
      for (let i = 0; i <= steps; i++) {
        const f = from + ((to - from) * i) / steps
        a3.set(...along(A, B, f))
        dir.copy(b3.set(...along(A, B, f + 0.01))).sub(a3).normalize()
        out.crossVectors(dir, new T.Vector3(0, 1, 0)).normalize()
        up.crossVectors(out, dir)
        for (let j = 0; j < side; j++) {
          const an = (j / side) * Math.PI * 2
          p.push(a3.x, a3.y, a3.z)
          n.push(...out.clone().multiplyScalar(Math.cos(an)).addScaledVector(up, Math.sin(an)).toArray())
          u.push(i / steps, far * (to - from))
          state.push(bad ? 1 : 0, 0)
          if (i < steps) {
            const k = base + i * side, q = (j + 1) % side
            index.push(k + j, k + q, k + side + j, k + q, k + side + q, k + side + j)
          }
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setIndex(index)
    for (const [name, list, size] of [['position', p, 3], ['away', n, 3], ['at', u, 2], ['state', state, 2]] as [string, number[], number][]) g.setAttribute(name, new T.Float32BufferAttribute(list, size))
    this.lines = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: this.clock },
      vertexShader: 'attribute vec3 away;attribute vec2 at,state;varying vec2 u,z;void main(){u=at;z=state;float d=length(cameraPosition-position);vec3 w=position+away*min(.13,d*(.0009+.0011*z.y+.0004*z.x));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec2 u,z;uniform float t;void main(){float e=smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x),x=u.x*u.y;vec3 col=vec3(.30,.52,1.)*(.55+.2*sin(x*3.));col=mix(col,vec3(1.,.09,.02)*.8,z.x);
      col=mix(col,mix(vec3(1.,.55,.05),vec3(1.,.12,.02),z.x)*(.6+2.2*smoothstep(.5,1.,fract(x*.24-t*.75))),z.y);gl_FragColor=vec4(col*1.5,e*mix(mix(.62,1.,z.x)*(z.x>.5?step(.45,fract(x*.55))*.75+.25:1.),1.,z.y));${ends}}` }))
    this.lines.frustumCulled = false
    this.scene.add(this.lines)

    // Freighters are pale and slow. Raiders are red, quick, and go both ways.
    const at: number[] = [], c: number[] = [], s: number[] = [], to: number[] = [], how: number[] = []
    for (const { a, b, bad } of this.spans) {
      const A = spotOf(a), B = spotOf(b), far = Math.hypot(B[0] - A[0], B[2] - A[2])
      for (let i = 0, count = bad ? 7 : Math.round(far / (this.light ? 5 : 3)); i < count; i++) {
        const back = this.rnd() < 0.5
        at.push(...(back ? B : A))
        to.push(...(back ? A : B))
        const pick = this.rnd()
        c.push(...(bad ? [1.6, 0.16, 0.06] : pick < 0.6 ? [0.9, 0.8, 0.55] : [0.45, 0.8, 1]))
        s.push(bad ? 0.75 : 0.34 + this.rnd() * 0.3)
        how.push(this.rnd(), (bad ? 2.2 : 0.7 + this.rnd() * 0.7) / far, 0.07 * far, this.rnd() * 6.28)
      }
    }
    // And whatever's in orbit.
    for (const [id, one] of this.globes) for (let i = 0, count = one.group.userData.ruined ? 0 : id === 'heart' ? 60 : id === 'halfway' ? 26 : id === 'anchor' ? 20 : 7; i < count; i++) {
      at.push(one.at.x, one.at.y, one.at.z)
      to.push(one.radius * (id === 'heart' ? 2 + this.rnd() * 1.6 : 1.25 + this.rnd() * 0.75), this.rnd() * 2 - 1, this.rnd() * 2 - 1)
      c.push(...(id === 'heart' || (id === 'anchor' && i % 2) ? [0.5, 0.75, 1.1] : [0.95, 0.78, 0.45]))
      s.push(0.16 + this.rnd() * 0.16)
      how.push(this.rnd(), 0.02 + this.rnd() * 0.03, -1, this.rnd() * 6.28)
    }
    this.traffic = this.cloud(at, c, s, `if(how.z<0.){float an=how.w+t*how.y*6.28;at+=tow.x*normalize(vec3(cos(an),(tow.y*cos(an)+tow.z*sin(an))*.5,sin(an)));k*=.25+near*.9;}
      else{float f=fract(how.x+t*how.y*.35);at=mix(at,tow,f);at.y+=2.*f*(1.-f)*how.z;vec3 off=vec3(sin(how.w),cos(how.w*3.),cos(how.w))*.28;at+=off;k*=smoothstep(.03,.12,f)*smoothstep(.97,.88,f)*(.8+.4*sin(t*7.+how.w));}`, '', { tow: [to, 3], how: [how, 4] })
    ;(this.traffic.material as T.ShaderMaterial).vertexShader = 'attribute vec3 tow;attribute vec4 how;' + (this.traffic.material as T.ShaderMaterial).vertexShader
    this.scene.add(this.traffic)

    const hp: number[] = [], hc: number[] = [], hs: number[] = [], sp: number[] = []
    for (const one of this.globes.values()) {
      const tint = colour(skins[one.id].hot ?? skins[one.id].pale)
      hp.push(...one.at.toArray())
      hc.push(tint.r * 0.24, tint.g * 0.24, tint.b * 0.26)
      hs.push(one.radius * 30)
      sp.push(one.at.x, one.at.y - one.radius * 1.15, one.at.z, one.at.x, -0.6, one.at.z)
    }
    this.halos = this.cloud(hp, hc, hs, 'k*=1.-near*.75;')
    this.halos.renderOrder = -1
    this.stems = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sp, 3)), new T.LineBasicMaterial({ color: 0x9cc4ff, transparent: true, opacity: 0.22, depthWrite: false }))
    this.scene.add(this.halos, this.stems)
  }
  // Light the way somewhere.
  mark(lit: Set<string>, over = '') {
    const list = this.lines?.geometry.getAttribute('state')
    if (list) {
      const each = 29 * 5
      this.spans.forEach((l, i) => {
        for (let j = 0; j < each; j++) list.setY(i * each + j, lit.has(l.key) ? 1 : 0)
      })
      list.needsUpdate = true
    }
    for (const [id, one] of this.globes) one.ball.material.uniforms.lit.value = id === over ? 1 : 0
  }
  // Red lights all round.
  trouble(on: number) {
    this.alarm.intensity = on * 30
  }
  thrust(power: number) {
    for (const b of this.burn) b.scale.set(0.24 + power * 0.3, 0.24 + power * 0.3, 1)
  }

  fit(box: HTMLElement) {
    const w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight)
    if (w === this.size[0] && h === this.size[1] && this.r.getPixelRatio() === this.ratio) return false
    this.size = [w, h]
    this.r.setPixelRatio(this.ratio)
    this.r.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.px.value = (this.ratio * h) / 900
    return true
  }
  // Something to do between frames. True while there's more.
  work(count = 1) {
    while (count-- && this.jobs.length) this.jobs.shift()!()
    if (!this.jobs.length && !this.ready) this.ready = true
    return this.jobs.length > 0
  }
  draw(seconds: number, distance: number) {
    this.clock.value = seconds
    const near = (this.close.value = 1 - T.MathUtils.clamp((distance - 10) / 62, 0, 1))
    this.scene.backgroundIntensity = 0.42 + near * 0.34
    for (const b of this.core) b.material.opacity = b.userData.strength * (1 - near * 0.8)
    this.wheel.rotation.y = -seconds * 0.0016
    for (const one of this.globes.values()) {
      one.ball.rotation.y = seconds * 0.02 + hash(one.id) * 6
      if (one.id === 'reach' || one.id === 'heart') one.ball.rotation.y = Math.sin(seconds * 0.05) * 0.08 - (one.id === 'heart' ? 0.35 : 0)
      const moving = one.group.getObjectByName('drift')
      if (moving) moving.rotation.y = one.id === 'reach' ? Math.sin(seconds * 0.04) * 0.1 : seconds * 0.05
    }
    if (this.stems) (this.stems.material as T.LineBasicMaterial).opacity = 0.24 * (1 - near * 0.7)
    this.r.render(this.scene, this.camera)
  }
  // Keep it moving smoothly by drawing fewer pixels. False if even that isn't enough and the flat chart would be kinder.
  pace(ms: number) {
    // A gap that long is somebody looking at another tab.
    if (ms > 2500) return true
    this.slow += Math.min(ms, 700)
    if (++this.seen < 45 && (this.slow < 3000 || this.seen < 5)) return true
    const each = this.slow / this.seen
    this.slow = this.seen = 0
    if (each > 26 && this.ratio > 0.62) {
      this.ratio = Math.max(0.6, this.ratio * 0.8)
      return true
    }
    return each < 70
  }
  dispose() {
    this.scene.traverse((o) => {
      const m = o as T.Mesh
      m.geometry?.dispose()
      for (const one of [m.material ?? []].flat()) one.dispose()
    })
    this.r.dispose()
    this.r.forceContextLoss()
  }
}
const globe = new T.SphereGeometry(1, 64, 40), shell = new T.SphereGeometry(1, 40, 26)
