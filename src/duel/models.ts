import { origins as centers, drives } from './battlefield.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { breaker, siege, type Hardware } from '../refit.ts'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { System } from './combat.ts'
import { isLook, picturePath, pictures, type Look } from './pictures.ts'
declare const DUEL_MODELS: Record<string, string> | undefined
export { centers }
const pins: Record<System, [number,number,number]>[] = [
  { Bridge: [-0.03,0.13,-0.146], Weapons: [-0.025,0.1,0.251], Reactor: [-0.092,0.02,-0.347], Shields: [-0.094,-0.004,-0.02] },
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

declare const RANGERS_SHIPS: Record<string,string> | undefined
declare const RANGERS_ART: Record<string,string> | undefined
type Anchor = [number,System,number,number]
// What's bolted to her, and whether anybody's looked after the rest of her yet.
export type Fit = Hardware & { worn?: boolean; krell?: boolean }
const cache = new Map<string, ReturnType<typeof renderProfile>>()
let renderer: T.WebGLRenderer | undefined
// Both ships in one picture. The near one is Kestrel 9 unless a friend's drawn there instead.
export function profile(enemy='alien', light=false, friend?: Look, equipment?: Fit) {
  const fit = friend ? undefined : equipment
  const key=[enemy,light,friend,JSON.stringify(fit)].join()
  // Cap the number of paired 1920 × 1080 profiles retained across refits.
  if (!cache.has(key) && cache.size >= 10) cache.delete(cache.keys().next().value!)
  if(!cache.has(key)) cache.set(key,renderProfile(enemy,light,friend,fit).catch(err=>{cache.delete(key);throw err}))
  return cache.get(key)!
}
// One ship on her own, for choosing who fights who.
export async function portrait(ship: string, light: boolean, near: boolean, state = '') {
  const bare = { armor: 0, shield: 0, guns: 0, belt: false, rig: 0, worn: state === '-rust', krell: state === '-krell' }
  const { canvas } = near ? await profile('alien', light, isLook(ship) ? ship : undefined, state ? bare : undefined) : await profile(ship, light)
  const side = near ? 0 : 1
  const [x, y] = centers[side], k = canvas.width/1280, w = 640, h = 420
  const plate = document.createElement('canvas')
  plate.width=w;plate.height=h
  const c = plate.getContext('2d')!
  // The other ship's bow pokes into the corner. Cut along the same diagonal the fight's drawn on.
  c.beginPath()
  const cut = (py: number) => 301 + py - (x - w/2)
  c.moveTo(cut(y-h/2), 0)
  c.lineTo(cut(y+h/2), h)
  c.lineTo(side ? w*3 : -w*2, h)
  c.lineTo(side ? w*3 : -w*2, 0)
  c.clip()
  c.drawImage(canvas, (x-w/2)*k, (y-h/2)*k, w*k, h*k, 0, 0, w, h)
  return plate
}
async function loadPicture(id: Look) {
  const path = picturePath(id)
  const image = new Image()
  image.src = (typeof RANGERS_ART !== 'undefined' && RANGERS_ART[path]) || path
  await image.decode()
  return image
}
// A drawn ship goes on beside the modelled one, mirrored so both point the same way.
function place(id: Look, image: HTMLImageElement, canvas: HTMLCanvasElement, side = 1): Anchor[] {
  const { width, at } = pictures[id]
  const height = width * image.naturalHeight / image.naturalWidth
  const [x, y] = centers[side]
  const c = canvas.getContext('2d')!
  c.save()
  c.scale(canvas.width/1280, canvas.height/720)
  c.translate(x, y)
  c.scale(-1, 1)
  c.imageSmoothingQuality = 'high'
  c.drawImage(image, -width/2, -height/2, width, height)
  c.restore()
  return (Object.keys(at) as System[]).map((k): Anchor =>
    [side, k, x + width*(0.5 - at[k][0]/100), y + height*(at[k][1]/100 - 0.5)])
}
// Attach hardware in the same model space as the hull. The ink pass,
// damage mask and breakup atlas will all see the equipment she carries.
function fitKestrel(pivot: T.Group, fit: Fit) {
  const dark = 0x303944, steel = 0x777972, brass = 0xcb7335, clan = 0x44627c, strap = 0x7a4429
  function panel(x:number, y:number, z:number, w:number, h:number, l:number, color:number) {
    const material = new T.MeshStandardMaterial({color, metalness:0.36, roughness:0.58})
    const mesh = new T.Mesh(new RoundedBoxGeometry(w,h,l,1,0.008), material)
    mesh.position.set(x*0.91,y*0.72,z)
    mesh.scale.set(0.87,0.74,1)
    pivot.add(mesh)
    return mesh
  }
  for (const side of [-1,1]) {
    // Krell plate down each side of the bow, strapped on, with a row of guns under it.
    if (fit.krell) for (let n = 0; n < 5; n++) {
      const z = 0.09 + n * 0.072
      panel(side*0.098,0.03,z,0.034,0.086,0.066,clan).rotation.z = side*0.3
      panel(side*0.104,0.031,z+0.036,0.034,0.094,0.011,strap).rotation.z = side*0.3
      panel(side*0.122,-0.02,z,0.06,0.02,0.022,dark)
      panel(side*0.16,-0.02,z,0.04,0.011,0.011,steel)
    }
    for (let n = 0; n < fit.armor * 3; n++) {
      const z = -0.18 + n * 0.061
      panel(side*0.105,-0.014,z,0.04,0.07,0.058,dark)
      panel(side*0.12,-0.008,z,0.025,0.06,0.052,steel).rotation.z = side*0.18
      panel(side*0.127,-0.005,z,0.019,0.04,0.011,brass)
    }
    for (let n = 0; n < fit.shield; n++) {
      const z = -0.29 + n * 0.082
      panel(side*0.084,0.062,z,0.066,0.048,0.062,dark)
      for (const dz of [-0.012,0.012])
        panel(side*0.084,0.088,z+dz,0.059,0.008,0.009,steel).material.emissive.setHex(0x45dfff)
    }
    if (fit.belt || fit.rig === breaker) {
      const x = side*0.052
      panel(x,0.105,0.034,0.064,0.052,0.112,dark)
      for (let j=0; j<4; j++) {
        panel(x,0.134,j*0.026,0.054,0.009,0.021,steel)
        panel(x,0.14,j*0.026,0.037,0.005,0.012,fit.rig===breaker ? brass : dark)
      }
    }
  }
  const heavy = fit.rig === siege
  if (fit.guns || heavy || fit.rig === 1) {
    const length = heavy ? 0.263 : 0.15 + fit.guns*0.03
    // One along each shoulder, either side of her turrets.
    for (const side of [-1,1]) {
      const x = side * 0.074
      panel(x,0.07,0.199,0.052,0.058,0.136,dark)
      panel(x,0.099,0.195,0.044,0.02,0.109,steel)
      for (let j=0; j<5; j++) panel(x,0.11,0.16+j*0.017,0.033,0.006,0.009,dark)
      panel(x,0.089,0.24+length/2,0.028,0.029,length,dark)
      panel(x,0.104,0.24+length/2,0.022,0.006,length,steel)
      panel(x,0.091,0.24+length,0.041,0.043,0.046,dark)
      for (let n=0; n<=fit.guns; n++) panel(x,0.09,0.26+n*0.026,0.037,0.04,0.012,brass)
      if (heavy) panel(x,0.092,0.264+length,0.022,0.022,0.004,brass).material.emissive.setHex(0xff8a15)
    }
  }
}

async function renderProfile(enemy:string, light:boolean, friend?: Look, fit?: Fit) {
  const look = isLook(enemy) ? enemy : undefined
  const picture = look && await loadPicture(look)
  const companion = friend && await loadPicture(friend)
  const anchors:Anchor[]=[]
  const canvas = document.createElement('canvas')
  canvas.width=1920;canvas.height=1080
  const gpu = renderer ??= new T.WebGLRenderer({ alpha:true })
  const scene = new T.Scene()
  const cam = new T.OrthographicCamera(0,1280,720,0,1,4200)
  cam.position.z=2000
  const hemi = new T.HemisphereLight(0xfff7e1,0xbbc5e6,1.89)
  scene.add(hemi)
  function addLight(x:number,y:number,z:number,col:number,power:number) {
    const key = new T.DirectionalLight(col,power)
    key.position.set(x,y,z)
    scene.add(key)
  }
  addLight(1,4,2,0xffebd3,3.6)
  addLight(-2,1,-2,0xb9eaff,4.4)
  addLight(0,-2,3,0xb4dafc,1.08)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  function loadHull(id: string) {
    const path='/ships/'+(light?'light/':'')+id+'.glb'
    const data = typeof DUEL_MODELS!=='undefined' ? DUEL_MODELS[id] :
      typeof RANGERS_SHIPS!=='undefined' ? RANGERS_SHIPS[path]?.split(',')[1] : ''
    if (!data) return loader.loadAsync(path)
    const binary = atob(data)
    const bytes = new Uint8Array(binary.length)
    for (let j = 0; j < binary.length; j++) bytes[j] = binary.charCodeAt(j)
    return loader.parseAsync(bytes.buffer, '')
  }
  const flame = plume()
  const hulls = await Promise.all(([[0,friend ? '' : 'vanguard'],[1,look ? '' : enemy]] as [number,string][]).filter(([,id])=>id).map(async ([i,id]) => {
    const { scene: hull } = await loadHull(id)
    const pivot = new T.Group()
    pivot.position.set(centers[i][0],720-centers[i][1],0)
    // Equal foreshortening of all three axes in the orthographic projection.
    pivot.rotation.set(Math.asin(1 / Math.sqrt(3)), Math.PI / 4, 0, 'ZXY')
    pivot.scale.setScalar(i ? 603 : 660)
    scene.add(pivot)
    pivot.add(hull)
    hull.traverse(o=>{
      if (!(o instanceof T.Mesh)) return
      const mat = o.material as T.MeshStandardMaterial
      mat.metalness = i ? 0.34 : 0.49
      mat.roughness = 0.62
      const worn = !i && !!fit?.worn
      mat.customProgramCacheKey = () => 'duel-' + i + id + worn
      mat.onBeforeCompile = shader => {
        const repaint = i ? `
          float signal = max(0., diffuseColor.b - diffuseColor.r * 1.17 - 0.043);
          float panel = dot(diffuseColor.rgb,vec3(0.3,0.44,0.26));
          diffuseColor.rgb = vec3(1.06,0.78,0.81) * pow(panel,0.88) + vec3(0.008,0.004,0.007);
          totalEmissiveRadiance = vec3(1.,0.045,0.012) * min(1.0, signal * 10.0);` : `
          diffuseColor.rgb *= vec3(1.08,1.14,1.16);
          totalEmissiveRadiance *= vec3(0.26,0.78,1.);
        ` + (worn ? `
          // Rust, in patches, with older rust inside it. It runs down her, so it's stretched that way.
          vec3 r = vSpot * vec3(17., 9., 17.);
          float n = 0.;
          for (int k = 0; k < 5; k++) {
            vec3 c = floor(r), f = fract(r); f = f*f*(3.-2.*f);
            #define RUST(o) fract(sin(dot(c + o, vec3(127.1,311.7,74.7))) * 43758.5453)
            #define FACE(z) mix(mix(RUST(vec3(0.,0.,z)),RUST(vec3(1.,0.,z)),f.x), mix(RUST(vec3(0.,1.,z)),RUST(vec3(1.,1.,z)),f.x), f.y)
            n += mix(FACE(0.), FACE(1.), f.z) * pow(0.62, float(k));
            r = r.zxy * 2.3 + 7.;
          }
          n /= 2.39;
          float tone = dot(diffuseColor.rgb, vec3(0.3,0.59,0.11));
          diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.74,0.7,0.66), tone * vec3(1.18,0.5,0.27) + vec3(0.016,0.005,0.), smoothstep(0.49,0.52,n) * 0.88);
          diffuseColor.rgb = mix(diffuseColor.rgb, tone * vec3(0.62,0.26,0.17), smoothstep(0.57,0.6,n) * 0.9);
          totalEmissiveRadiance *= 0.12;
        ` : '')
        if (worn) {
          shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = (modelMatrix * vec4(position, 1.)).xyz / 660.;')
          shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;')
        }
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+repaint)
      }
    })
    function glow(x:number,y:number,z:number,size:number,color:number,a:number) {
      const o = new T.Sprite(new T.SpriteMaterial({map:flame,transparent:true,color,opacity:a,depthWrite:false,blending:T.AdditiveBlending}))
      o.position.set(x,y,z)
      o.scale.setScalar(size)
      pivot.add(o)
    }
    if (i) for (const x of [-0.043,0.043]) {
      glow(x,0,-0.506,0.082,0xff662e,1)
      glow(x,0,-0.536,0.14,0xff4022,0.54)
    } else for (const x of [-0.048,0.048]) for (const y of [0.035,-0.036]) {
      if (fit?.worn) {
        if (x * y > 0) glow(x,y,-0.508,0.07,0xff8a3c,0.55)
        continue
      }
      glow(x,y,-0.508,0.1,0x80eaff,1)
      glow(x,y,-0.54,0.16,0x43baff,0.4)
    }
    // Emissive ports at the aft edges, fitted in model space.
    if (i) for (const side of [-1,1]) {
      glow(side*0.078,0.034,-0.391,0.068,0xff240a,0.67)
      glow(side*0.043,0.042,0.21,0.056,0xff2906,0.8)
    }
    if (!i && fit) fitKestrel(pivot, fit)
    return {i,pivot}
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
  gpu.setSize(1920,1080,false)
  function draw(){
    gpu.setRenderTarget(target)
    gpu.render(scene,cam)
    gpu.setRenderTarget(null)
    gpu.render(print,cam)
    canvas.getContext('2d')!.drawImage(gpu.domElement,0,0)
    hulls.forEach(({i,pivot})=>{
      for (const k of Object.keys(pins[i]) as System[]) {
        const p = new T.Vector3(...pins[i][k]).applyMatrix4(pivot.matrixWorld)
        anchors.push([i,k,p.x,720-p.y])
      }
    })
  }
  draw()
  if (friend && companion) anchors.push(...place(friend, companion, canvas, 0))
  if (look && picture) anchors.push(...place(look, picture, canvas))
  // Snapshot the hull alpha while the WebGL drawing buffer is still valid.
  const mask = document.createElement('canvas')
  mask.width = canvas.width
  mask.height = canvas.height
  const baked = mask.getContext('2d', { willReadFrequently: true })!
  baked.drawImage(canvas, 0, 0)
  // Exhaust glows are translucent. Keep them out of detached armour plates.
  const image = baked.getImageData(0,0,mask.width,mask.height)
  for (let i=3; i<image.data.length; i+=4) if (image.data[i]<240) image.data[i]=0
  baked.putImageData(image,0,0)
  target.dispose()
  ink.dispose()
  flame.dispose()
  scene.traverse(o=>{
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      for(const texture of Object.values(o.material)) if(texture instanceof T.Texture) texture.dispose()
      o.material.dispose()
    } else if(o instanceof T.Sprite) o.material.dispose()
  })
  // The illustrated contacts are mirrored. Fixed installations have no drives.
  const fixed = (id?: Look) => id === 'defence-satellite' || id === 'harvester-pylon' || id === 'harvester-core'
  const sockets = [fixed(friend) ? [] : drives(image,0), fixed(look) ? [] : drives(image,1,!!picture)]
  return {canvas,mask,anchors,sockets}
}
