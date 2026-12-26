import * as T from 'three'

// The last things done to a picture of the deck: lamps bleed a little, the corners fall away, and the
// colours are pushed towards the comic's, warm in the light and cold in the dark. Three small
// passes at a quarter of the size and one at full size.
const vertex = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }'
const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>) =>
  new T.ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending })
const target = () => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false })

export class Bloom {
  private a = target()
  private b = target()
  private c = target()
  private d = target()
  private page = new T.Scene()
  private flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private sheet = new T.Mesh<T.PlaneGeometry, T.Material>(new T.PlaneGeometry(2, 2))
  private bright = pass(`uniform sampler2D from; uniform vec2 px; uniform float knee; varying vec2 vUv;
vec3 hot(vec2 o){ vec3 c=min(texture2D(from,vUv+o*px).rgb,vec3(14.)); float l=max(c.r,max(c.g,c.b)); return c*max(0.,l-knee)/max(l,1e-4)/(1.+l*.12); }
void main(){ gl_FragColor=vec4((hot(vec2(-1.,-1.))+hot(vec2(1.,-1.))+hot(vec2(-1.,1.))+hot(vec2(1.,1.)))*.25,1.); }`, { from: { value: null }, px: { value: new T.Vector2() }, knee: { value: 1 } })
  private blur = pass(`uniform sampler2D from; uniform vec2 px; varying vec2 vUv;
void main(){ vec3 c=texture2D(from,vUv).rgb*.227;
c+=(texture2D(from,vUv+px*1.385).rgb+texture2D(from,vUv-px*1.385).rgb)*.316;
c+=(texture2D(from,vUv+px*3.231).rgb+texture2D(from,vUv-px*3.231).rgb)*.0703;
gl_FragColor=vec4(c,1.); }`, { from: { value: null }, px: { value: new T.Vector2() } })
  readonly near = { value: this.b.texture }
  readonly far = { value: this.d.texture }
  constructor(private renderer: T.WebGLRenderer) {
    this.sheet.frustumCulled = false
    this.page.add(this.sheet)
  }
  private run(mat: T.ShaderMaterial, from: T.Texture, to: T.WebGLRenderTarget | null, x: number, y: number) {
    mat.uniforms.from.value = from
    mat.uniforms.px.value.set(x, y)
    this.show(mat, to)
  }
  show(mat: T.Material, to: T.WebGLRenderTarget | null) {
    this.sheet.material = mat
    this.renderer.setRenderTarget(to)
    this.renderer.render(this.page, this.flat)
  }
  make(from: T.Texture, width: number, height: number, knee: number) {
    const w = Math.max(1, width >> 2), h = Math.max(1, height >> 2)
    if (this.a.width !== w || this.a.height !== h) {
      for (const t of [this.a, this.b]) t.setSize(w, h)
      for (const t of [this.c, this.d]) t.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2))
    }
    this.bright.uniforms.knee.value = knee
    this.run(this.bright, from, this.a, 1 / width, 1 / height)
    this.run(this.blur, this.a.texture, this.c, 1 / w, 0)
    this.run(this.blur, this.c.texture, this.d, 0, 4 / h)
    this.run(this.blur, this.d.texture, this.c, 4 / w, 0)
    this.run(this.blur, this.c.texture, this.d, 0, 4 / h)
    // The tight one last, so it can borrow the same sheet.
    this.run(this.blur, this.a.texture, this.b, 1 / w, 0)
    this.run(this.blur, this.b.texture, this.a, 0, 1 / h)
    this.near.value = this.a.texture
  }
}

export class Finish {
  private view: T.WebGLRenderTarget
  private print: T.ShaderMaterial
  constructor(private renderer: T.WebGLRenderer, private bloom: Bloom, samples: number) {
    this.view = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples })
    this.print = pass(`uniform sampler2D view, near, far; uniform float exposure; varying vec2 vUv;
vec3 developed(vec3 c){
  const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);
  const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
  c=A*(c*exposure/.6);
  return clamp(B*((c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081)),0.,1.);
}
void main(){
  vec4 c=texture2D(view,vUv);
  vec3 bleed=texture2D(near,vUv).rgb*.34+texture2D(far,vUv).rgb*.5;
  vec2 q=vUv-.5;
  float edge=1.-dot(q,q)*.62;
  vec3 k=developed((c.rgb+bleed)*edge);
  float grey=dot(k,vec3(.299,.587,.114));
  // Ink in the shadows, cream in the lights.
  k=mix(k,k*k*(3.-2.*k),.34);
  k*=mix(vec3(.9,.98,1.1),vec3(1.05,1.,.93),smoothstep(.04,.62,grey));
  k=mix(vec3(grey),k,1.1);
  k=clamp(k,0.,1.);
  k=mix(k*12.92,1.055*pow(max(k,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,k));
  // A little grain, or the dark comes out in stripes.
  k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  float a=max(c.a,min(1.,max(bleed.r,max(bleed.g,bleed.b))));
  gl_FragColor=vec4(k*a,a);
}`, { view: { value: this.view.texture }, near: bloom.near, far: bloom.far, exposure: { value: 1 } })
  }
  edges(samples: number) {
    if (this.view.samples === samples) return
    this.view.dispose()
    this.view.samples = samples
  }
  render(scene: T.Scene, lens: T.Camera) {
    const { renderer: r, view } = this, { width, height } = r.domElement
    if (view.width !== width || view.height !== height) view.setSize(width, height)
    const tone = r.toneMapping
    r.toneMapping = T.NoToneMapping
    r.setRenderTarget(view)
    r.render(scene, lens)
    this.bloom.make(view.texture, width, height, 0.95)
    this.print.uniforms.exposure.value = r.toneMappingExposure
    this.bloom.show(this.print, null)
    r.toneMapping = tone
  }
}
