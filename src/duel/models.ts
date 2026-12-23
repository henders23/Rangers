import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { System } from './combat.ts'
declare const DUEL_MODELS: Record<string, string> | undefined
export const centers = [[372, 393], [916, 247]]
const pins: Record<System, [number,number,number]>[] = [
  { Bridge: [0,0.081,-0.115], Weapons: [-0.042,0.069,0.191], Reactor: [-0.14,0,-0.225], Shields: [-0.175,0.017,0.005] },
  { Bridge: [0,0.115,-0.1], Weapons: [0.012,0.018,0.276], Reactor: [0,0.076,-0.32], Shields: [-0.075,0.025,0.03] },
]
function plume() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(48,48,1,48,48,48)
  for (const [r, a] of [[0,1],[0.12,0.77],[0.29,0.24],[0.51,0.062],[0.81,0.004],[1,0]]) g.addColorStop(r,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g
  ctx.fillRect(0,0,96,96)
  return new T.CanvasTexture(c)
}

export async function models(canvas: HTMLCanvasElement, place: (side: number, k: System, x: number, y: number) => void) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true })
  const scene = new T.Scene()
  const cam = new T.OrthographicCamera(0,1280,720,0,1,4200)
  cam.position.z=2000
  const hemi = new T.HemisphereLight(0xfff7e1,0xbbc5e6,1.89)
  scene.add(hemi)
  function light(x:number,y:number,z:number,col:number,power:number) {
    const key = new T.DirectionalLight(col,power)
    key.position.set(x,y,z)
    scene.add(key)
  }
  light(1,4,2,0xffebd3,3.6)
  light(-2,1,-2,0xb9eaff,4.4)
  light(0,-2,3,0xb4dafc,1.08)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  function loadHull(id: string) {
    if (typeof DUEL_MODELS === 'undefined') return loader.loadAsync('/ships/' + id + '.glb')
    // Decode the portable build directly, avoiding multi-megabyte data URLs.
    const binary = atob(DUEL_MODELS[id])
    const bytes = new Uint8Array(binary.length)
    for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j)
    return loader.parseAsync(bytes.buffer, '')
  }
  const flame = plume()
  const hulls = await Promise.all(['vanguard','alien'].map(async (id,i) => {
    const { scene: hull } = await loadHull(id)
    const pivot = new T.Group()
    pivot.position.set(centers[i][0],720-centers[i][1],0)
    pivot.rotation.set(i ? 0.65 : 0.51, i ? 1.025 : 1.095,i ? -0.081 : -0.044,'ZXY')
    const scale = i ? 606 : 611
    pivot.scale.set(scale,scale*1.07,scale)
    scene.add(pivot)
    pivot.add(hull)
    hull.traverse(o=>{
      if (!(o instanceof T.Mesh)) return
      const mat = o.material as T.MeshStandardMaterial
      mat.metalness = i ? 0.34 : 0.49
      mat.roughness = 0.62
      mat.customProgramCacheKey = () => 'duel-' + id
      mat.onBeforeCompile = shader => {
        const repaint = i ? `
          float signal = max(0., diffuseColor.b - diffuseColor.r * 1.17 - 0.043);
          float panel = dot(diffuseColor.rgb,vec3(0.3,0.44,0.26));
          diffuseColor.rgb = vec3(1.06,0.78,0.81) * pow(panel,0.88) + vec3(0.008,0.004,0.007);
          totalEmissiveRadiance = vec3(1.,0.045,0.012) * min(1.0, signal * 10.0);` : `
          diffuseColor.rgb *= vec3(1.08,1.14,1.16);
          totalEmissiveRadiance *= vec3(0.26,0.78,1.);
        `
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+repaint)
      }
    })
    function glow(x:number,y:number,z:number,size:number,color:number,a:number) {
      const o = new T.Sprite(new T.SpriteMaterial({map:flame,transparent:true,color,opacity:a,depthWrite:false,blending:T.AdditiveBlending}))
      o.position.set(x,y,z)
      o.scale.setScalar(size)
      pivot.add(o)
    }
    for(const x of i ? [-0.043,0.043] : [-0.095,-0.05,0,0.05,0.095]) {
      for (const y of i ? [0] : [0.014,-0.052]) {
        glow(x,y,-0.506,0.082,i?0xff662e:0x80eaff,1)
        glow(x,y,-0.536,0.14,i?0xff4022:0x43baff,i?0.54:0.35)
      }
    }
    // Emissive ports at the aft edges, fitted to each hull in model space.
    for (const side of [-1,1]) {
      if (i) {
        glow(side*0.078,0.034,-0.391,0.068,0xff240a,0.67)
        glow(side*0.043,0.042,0.21,0.056,0xff2906,0.8)
      } else {
        glow(side*0.123,0.021,-0.451,0.047,0x55d6ff,0.68)
        glow(side*0.122,0.003,-0.286,0.058,0x35cfff,0.64)
      }
    }
    return pivot
  }))
  // Thin ink edges picked from neighbouring shaded pixels keep the hull
  // plating legible against the coloured shield even at laptop resolution.
  const target = new T.WebGLRenderTarget(1920,1080)
  const ink = new T.ShaderMaterial({
    uniforms:{ plate:{value:target.texture} },
    vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 v;
      uniform sampler2D plate;
      void main(){
        vec2 u=vec2(1./1920.,0.), w=vec2(0.,1./1080.);
        vec4 c=texture2D(plate,v);
        vec4 a=texture2D(plate,v+u),b=texture2D(plate,v-u),d=texture2D(plate,v+w),e=texture2D(plate,v-w);
        float line=length(a.rgb-b.rgb)+length(d.rgb-e.rgb);
        float edge=max(max(a.a,b.a),max(d.a,e.a));
        vec3 col=pow(max(c.rgb,vec3(0.)),vec3(0.92));
        col*=1.-0.82*smoothstep(0.12,0.61,line);
        gl_FragColor=vec4(col,max(c.a,edge*0.96));
        #include <colorspace_fragment>
      }`
  })
  const print = new T.Scene()
  print.add(new T.Mesh(new T.PlaneGeometry(2,2),ink))
  renderer.setSize(1920,1080,false)
  function draw(){
    renderer.setRenderTarget(target)
    renderer.render(scene,cam)
    renderer.setRenderTarget(null)
    renderer.render(print,cam)
    hulls.forEach((h,i)=>{
      for (const k of Object.keys(pins[i]) as System[]) {
        const p = new T.Vector3(...pins[i][k]).applyMatrix4(h.matrixWorld)
        place(i,k,p.x,720-p.y)
      }
    })
  }
  draw()
  const rest = hulls.map(h=>h.rotation.clone())
  let raf = 0
  const update = () => { if (!raf) raf=requestAnimationFrame(()=>{raf=0;draw()}) }
  const reset = (i:number) => {hulls[i].rotation.copy(rest[i]); update()}
  canvas.onpointerdown = e=>{
    const b = canvas.getBoundingClientRect()
    const side = Number((e.clientX-b.left)/b.width*1280 > 305 + (e.clientY-b.top)/b.height*720)
    const start = hulls[side].rotation.clone()
    canvas.setPointerCapture(e.pointerId)
    canvas.onpointermove = m=>{
      const rot = hulls[side].rotation
      rot.y = start.y + (m.clientX-e.clientX)*0.009
      rot.x = T.MathUtils.clamp(start.x + (m.clientY-e.clientY)*0.008,-1.25,1.25)
      update()
    }
    canvas.onlostpointercapture=()=>{canvas.onpointermove=null}
  }
  canvas.ondblclick=()=>{reset(0);reset(1)}
  return () => {reset(0);reset(1)}
}
