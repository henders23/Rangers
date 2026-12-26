import * as T from 'three'
import { fieldHeight, fieldWidth, heightAt, uphill, upright, type Battlefield } from './battlefield.ts'

// Where you can go, drawn on the deck like chalk under a lamp: a line round the edge of it and a little
// light just inside. The deck itself stays the colour it is.
export type Zone = { cells: Set<number>; color: number; kind: 'area' | 'danger' | 'spot' | 'swept' | 'shelter' }
const vertex = `
attribute vec4 tone;
attribute vec4 sides, corners;
varying vec2 vAt;
varying vec4 vTone, vSides, vCorners;
void main(){
  vAt=uv-.5; vTone=tone; vSides=sides; vCorners=corners;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
}`
const fragment = `
uniform float time;
varying vec2 vAt;
varying vec4 vTone, vSides, vCorners;
float gap(vec2 d){ return length(max(d,0.)); }
void main(){
  // How far to the nearest tile that isn't part of this. Round where two edges meet.
  vec2 p=vAt;
  vec4 d=mix(vec4(9.),vec4(.5-p.x,.5+p.x,.5-p.y,.5+p.y),vSides);
  float a=min(d.x,d.y), b=min(d.z,d.w);
  float k=.17, edge=(a<k&&b<k)?k-length(vec2(k-a,k-b)):min(a,b);
  vec4 c=vec4(gap(vec2(.5-p.x,.5-p.y)),gap(vec2(.5+p.x,.5-p.y)),gap(vec2(.5-p.x,.5+p.y)),gap(vec2(.5+p.x,.5+p.y)));
  c=mix(vec4(9.),c,vCorners);
  edge=min(edge,min(min(c.x,c.y),min(c.z,c.w)));
  float soft=fwidth(edge)*1.1+.002;
  float line=smoothstep(.035-soft,.035,edge)-smoothstep(.074,.074+soft,edge);
  float inner=edge>.05?exp(-(edge-.05)*7.):0.;
  float alpha, bright=1.;
  if(vTone.a<.5) alpha=line*.9+inner*.2+(edge>.05?.055:0.);
  else if(vTone.a<1.5){
    float s=fract((p.x+p.y)*3.5-time*.35), w=fwidth((p.x+p.y)*3.5);
    float stripe=smoothstep(0.,w,s)-smoothstep(.42,.42+w,s);
    alpha=line+inner*.45+(edge>.05?.12+stripe*.24:0.);
  }else if(vTone.a>3.5) alpha=line*.9+inner*.3+(edge>.05?.05:0.);
  else if(vTone.a>2.5) alpha=line*.45+(edge>.05?.075:0.);
  else{
    // Whoever's turn it is: four corners, and a light under their boots.
    float r=length(p);
    vec2 q=abs(p);
    float box=max(q.x,q.y), mark=step(.24,min(q.x,q.y));
    alpha=(smoothstep(.4,.4+soft,box)-smoothstep(.455,.455+soft,box))*mark+.42*exp(-r*r*9.);
  }
  gl_FragColor=vec4(vTone.rgb*bright,clamp(alpha,0.,1.));
  #include <colorspace_fragment>
}`
export class Reach extends T.InstancedMesh {
  constructor() {
    const g = new T.PlaneGeometry().rotateX(-Math.PI / 2), room = 700
    for (const k of ['tone', 'sides', 'corners']) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(room * 4), 4))
    super(g, new T.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, uniforms: { time: { value: 0 } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), room)
    this.frustumCulled = false
    this.renderOrder = 2
    this.count = 0
  }
  set(field: Battlefield, zones: Zone[]) {
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color(), one = new T.Vector3()
    const [tone, sides, corners] = ['tone', 'sides', 'corners'].map((k) => this.geometry.attributes[k] as T.InstancedBufferAttribute)
    let n = 0
    for (const { cells, color, kind } of zones) {
      const has = (x: number, z: number) => x >= 0 && z >= 0 && x < fieldWidth && z < fieldHeight && cells.has(z * fieldWidth + x)
      c.setHex(color)
      for (const p of cells) {
        if (n >= this.instanceMatrix.count) break
        const x = p % fieldWidth, z = Math.floor(p / fieldWidth), step = field.steps.includes(p)
        const rises = step && upright(field, p), tilt = step ? 0.448 * Math.sign(uphill(field, p)) : 0
        q.setFromEuler(rises ? e.set(-tilt, 0, 0) : e.set(0, 0, tilt))
        m.compose(new T.Vector3(x - (fieldWidth - 1) / 2, heightAt(field, p) + (step ? 0.09 : 0.014), z - (fieldHeight - 1) / 2), q, one.set(step && !rises ? 1.1 : 1, 1, rises ? 1.1 : 1))
        this.setMatrixAt(n, m)
        tone.setXYZW(n, c.r, c.g, c.b, kind === 'area' ? 0 : kind === 'danger' ? 1 : kind === 'spot' ? 2 : kind === 'swept' ? 3 : 4)
        // The picture runs up the tile as z runs down it.
        const e1 = +!has(x + 1, z), w1 = +!has(x - 1, z), up = +!has(x, z - 1), down = +!has(x, z + 1)
        sides.setXYZW(n, e1, w1, up, down)
        corners.setXYZW(n, +!has(x + 1, z - 1), +!has(x - 1, z - 1), +!has(x + 1, z + 1), +!has(x - 1, z + 1))
        n++
      }
    }
    this.count = n
    this.instanceMatrix.needsUpdate = tone.needsUpdate = sides.needsUpdate = corners.needsUpdate = true
  }
  tick(now: number) {
    ;(this.material as T.ShaderMaterial).uniforms.time.value = now / 1000
  }
}
