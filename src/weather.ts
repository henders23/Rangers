import * as T from 'three'
import type { Country } from './country.ts'
import { noise } from './particles.ts'

// Air. Dust in the lamps indoors, and a sky with weather in it outdoors.
const count = 420

export class Weather extends T.Group {
  private sky = new T.Mesh(
    new T.SphereGeometry(60, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { low: { value: new T.Color() }, high: { value: new T.Color() }, glow: { value: new T.Color() }, time: { value: 0 }, air: { value: 1 }, disc: { value: new T.Vector3(-0.55, 0.16, -0.82).normalize() }, big: { value: 0 } },
      vertexShader: 'varying vec3 way; void main(){ way=position/60.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `
varying vec3 way; uniform vec3 low, high, glow, disc; uniform float time, air, big;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float soft(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 d=normalize(way);
  float up=clamp(d.y,0.,1.);
  vec3 c=mix(low,high,smoothstep(.02,.6,up));
  // Banks of blown dust, flattened towards the horizon.
  vec2 q=d.xz/(up+.16)*1.5+time*.02;
  float cloud=soft(q)*.5+soft(q*2.3+7.)*.3+soft(q*5.1)*.2;
  c=mix(c,low*1.25,smoothstep(.45,.8,cloud)*smoothstep(.02,.2,up)*.7*air);
  // Nothing between you and the stars.
  if(air<.3){ vec2 s=d.xz/(up+.35)*70.; vec2 at=fract(s)-.5; float h=hash(floor(s));
    c+=vec3(.8,.88,1.)*step(.965,h)*smoothstep(.2,.02,length(at))*(h-.96)*28.*smoothstep(.03,.2,up); }
  float sun=max(dot(d,disc),0.);
  if(big>0.){
    // Long banks of smoke across the whole sky, lit from underneath, and the sun going down behind them.
    vec2 s=vec2(atan(d.x,-d.z)*2.6+time*.004,d.y*13.);
    float bank=soft(s)*.55+soft(s*vec2(2.1,2.4)+3.)*.3+soft(s*vec2(4.7,5.)+9.)*.15;
    float smoke=smoothstep(.42,.6,bank)*smoothstep(.0,.12,d.y);
    c=mix(low,high,smoothstep(.0,.75,d.y))+glow*pow(sun,9.)*.42;
    vec3 day=mix(c,glow*vec3(2.6,2.3,1.9),smoothstep(.9868,.9876,sun));
    c=mix(day,high*.8+low*.12*pow(sun,3.),smoke*(1.-.45*smoothstep(.985,.988,sun)));
    c+=low*.5*smoothstep(.40,.5,bank)*(1.-smoothstep(.5,.6,bank))*smoothstep(.02,.2,d.y);
  } else
  c+=glow*(pow(sun,7.)*.4*air+pow(sun,900.)*3.);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    }),
  )
  private motes: T.Points<T.BufferGeometry, T.PointsMaterial>
  private outdoors = false
  private wind = 1
  private snow = false
  constructor() {
    super()
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage))
    this.motes = new T.Points(shape, new T.PointsMaterial({ size: 0.02, transparent: true, depthWrite: false, opacity: 0.4, fog: false }))
    // Round and soft, however close they drift.
    this.motes.material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_particle_fragment>', '#include <map_particle_fragment>\ndiffuseColor.a*=smoothstep(.5,.08,length(gl_PointCoord-.5));')
    }
    this.motes.frustumCulled = this.sky.frustumCulled = false
    this.sky.renderOrder = -10
    this.add(this.sky, this.motes)
  }
  set(outdoors: boolean, land: Country) {
    const [low, high, glow] = land.sky
    this.wind = land.wind
    this.outdoors = this.sky.visible = outdoors
    this.sky.material.uniforms.low.value.setHex(low)
    this.sky.material.uniforms.high.value.setHex(high)
    this.sky.material.uniforms.glow.value.setHex(glow)
    this.sky.material.uniforms.big.value = land.low && !land.snow ? 1 : 0
    this.sky.material.uniforms.disc.value.set(...(land.low?.disc ?? [-0.55, 0.16, -0.82])).normalize()
    this.sky.material.uniforms.air.value = land.snow ? 0.2 : Math.min(1, land.wind)
    this.snow = outdoors && !!land.snow
    this.motes.material.color.setHex(this.snow ? 0xe4eefa : outdoors ? glow : 0xc8b89a)
    this.motes.material.opacity = this.snow ? 0.8 : outdoors ? 0.2 + 0.3 * Math.min(1, land.wind) : 0.26
    this.motes.material.size = this.snow ? 0.05 : outdoors ? 0.026 : 0.012
  }
  // Specks wrap around the lens, so a few hundred fill any deck.
  paint(eye: T.Vector3, seconds: number) {
    this.sky.position.copy(eye)
    this.sky.material.uniforms.time.value = seconds
    const at = this.motes.geometry.attributes.position
    const wind = this.outdoors ? 1.7 * this.wind : 0.05
    const wrap = (v: number, span: number) => ((v % span) + span) % span - span / 2
    for (let i = 0; i < count; i++) {
      const slow = 0.5 + noise(i + 9)
      at.setXYZ(i,
        eye.x + wrap(noise(i) * 9 + seconds * wind * slow - eye.x, 9),
        eye.y + wrap(noise(i + 500) * 4 - (this.snow ? seconds * 0.9 * slow : 0) + Math.sin(seconds * 0.5 * slow + i) * 0.12 - eye.y, 4),
        eye.z + wrap(noise(i + 900) * 9 + seconds * wind * 0.4 * slow - eye.z, 9))
    }
    at.needsUpdate = true
  }
}
