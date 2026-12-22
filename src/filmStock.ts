import * as T from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

// Close-ups are shot on film: soft highlights, thin colour, dirt in the grain.
// The last pass also applies the tone curve the renderer normally would.
const stock = {
  uniforms: {
    tDiffuse: { value: null },
    exposure: { value: 1 },
    time: { value: 0 },
    jolt: { value: 0 },
    tint: { value: new T.Color(1, 1, 1) },
    wash: { value: 0.92 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
uniform sampler2D tDiffuse; uniform float exposure, time, jolt, wash; uniform vec3 tint; varying vec2 vUv;
vec3 aces(vec3 c){
  const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);
  const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
  c=A*(c*exposure/.6);
  c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
  return clamp(B*c,0.,1.);
}
float grain(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 d=vUv-.5; float edge=dot(d,d);
  vec2 split=d*edge*(.004+jolt*.022);
  vec3 c=vec3(texture2D(tDiffuse,vUv+split).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-split).b);
  c=aces(c*tint);
  float grey=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(grey),c,wash);
  c=mix(c,c*c*(3.-2.*c),.3);
  // Cold in the shadows, warm where the light lands.
  c+=vec3(.0,.0035,.0075)*(1.-smoothstep(.0,.35,grey));
  c*=mix(vec3(1.),vec3(1.05,1.,.94),smoothstep(.25,.8,grey));
  c*=1.-smoothstep(.12,.62,edge)*.42;
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(grain(floor(gl_FragCoord.xy)+fract(time)*91.7)-.5)*.05*(1.-.6*grey);
  gl_FragColor=vec4(c,1.);
}`,
}

export class FilmStock {
  private composer: EffectComposer
  private shot: RenderPass
  private bloom: UnrealBloomPass
  private look = new ShaderPass(stock)
  private renderer: T.WebGLRenderer
  private size = new T.Vector2()
  constructor(renderer: T.WebGLRenderer, scene: T.Scene) {
    this.renderer = renderer
    this.composer = new EffectComposer(renderer, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 }))
    this.shot = new RenderPass(scene, new T.Camera())
    this.bloom = new UnrealBloomPass(new T.Vector2(256, 256), 0.3, 0.5, 1.4)
    this.composer.addPass(this.shot)
    this.composer.addPass(this.bloom)
    this.composer.addPass(this.look)
  }
  render(camera: T.Camera, time: number, jolt = 0, wash = 0.92) {
    const { renderer, composer, look } = this
    const now = renderer.getDrawingBufferSize(new T.Vector2())
    if (!now.equals(this.size)) {
      this.size.copy(now)
      composer.setPixelRatio(1)
      composer.setSize(now.x, now.y)
    }
    this.shot.camera = camera
    look.uniforms.exposure.value = renderer.toneMappingExposure
    look.uniforms.time.value = time
    look.uniforms.jolt.value = jolt
    look.uniforms.wash.value = wash
    const curve = renderer.toneMapping
    renderer.toneMapping = T.NoToneMapping
    composer.render()
    renderer.toneMapping = curve
  }
}
