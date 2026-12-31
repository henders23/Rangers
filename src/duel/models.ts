import { drives, layout } from './battlefield.ts'
import { breaker, canvas as grid, refitDrawing, type Hardware } from '../refit.ts'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { System } from './combat.ts'
import { isLook, picturePath, pictures, type Look } from './pictures.ts'
declare const DUEL_MODELS: Record<string, string> | undefined
const pins: Record<System, [number,number,number]> = { Bridge: [0,0.115,-0.1], Weapons: [0.012,0.018,0.276], Reactor: [0,0.076,-0.32], Shields: [-0.075,0.025,0.03] }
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
// `hull` is the name of a drawing of her, if she's further on than either of those.
export type Fit = Hardware & { worn?: boolean; hull?: string }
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
  const bare = { armor: 0, shield: 0, guns: 0, belt: false, rig: 0, mounts: [0, 0, 0, 0], hull: state && 'kestrel-hull' + state }
  // Friends are drawn alongside. She's drawn facing them, and so's anybody she's fighting.
  const friend = near && isLook(ship) ? ship : undefined
  const { canvas } = near ? await profile('architect-scout', light, friend, state ? bare : undefined) : await profile(ship, light)
  const side = near ? 0 : 1
  const [x, y] = layout(!friend)[side], k = canvas.width/1280, w = 640, h = 420
  const plate = document.createElement('canvas')
  plate.width=w;plate.height=h
  const c = plate.getContext('2d')!
  // The other ship's bow pokes into the corner. Cut along the diagonal between them, or down the middle if they're head on.
  c.beginPath()
  const cut = (py: number) => (friend ? 301 + py : 640) - (x - w/2)
  c.moveTo(cut(y-h/2), 0)
  c.lineTo(cut(y+h/2), h)
  c.lineTo(side ? w*3 : -w*2, h)
  c.lineTo(side ? w*3 : -w*2, 0)
  c.clip()
  c.drawImage(canvas, (x-w/2)*k, (y-h/2)*k, w*k, h*k, 0, 0, w, h)
  return plate
}
async function loadPicture(path: string) {
  const image = new Image()
  image.src = (typeof RANGERS_ART !== 'undefined' && RANGERS_ART[path]) || path
  await image.decode()
  return image
}
// Alongside, she's mirrored so both point the same way.
function place(id: Look, image: HTMLImageElement, canvas: HTMLCanvasElement, side: number, facing: boolean): Anchor[] {
  const { width, at } = pictures[id]
  const height = width * image.naturalHeight / image.naturalWidth
  const [x, y] = layout(facing)[side], way = facing ? 1 : -1
  const c = canvas.getContext('2d')!
  c.save()
  c.scale(canvas.width/1280, canvas.height/720)
  c.translate(x, y)
  c.scale(way, 1)
  c.imageSmoothingQuality = 'high'
  c.drawImage(image, -width/2, -height/2, width, height)
  c.restore()
  return (Object.keys(at) as System[]).map((k): Anchor =>
    [side, k, x + way*width*(at[k][0]/100 - 0.5), y + height*(at[k][1]/100 - 0.5)])
}
// Kestrel 9 is the drawing on her own page, with whatever she's had fitted. Hundredths of its width and height, like the others.
const kestrelWidth = 540
const kestrelAt: Record<System, [number, number]> = { Bridge: [42, 36], Weapons: [60, 27], Reactor: [20, 68], Shields: [62, 52] }
// The middle of each of her engines. A worn-out one never lights the odd ones.
const nozzles = [[10, 76], [3, 73], [20, 90], [11, 88.5], [15, 84], [6, 84], [15.4, 95]]
const ofHer = ([u, v]: number[]): [number, number] => {
  const [x, y] = layout(true)[0]
  return [x + kestrelWidth*(u/100 - 0.5), y + kestrelWidth*grid[1]/grid[0]*(v/100 - 0.5)]
}
async function placeKestrel(canvas: HTMLCanvasElement, fit?: Fit): Promise<Anchor[]> {
  const path = '/comic/' + (fit?.hull || (fit?.worn ? 'kestrel-hull-rust' : 'kestrel-hull')) + '.webp', hull = await loadPicture(path)
  const c = canvas.getContext('2d')!, k = canvas.width/1280, [x, y] = ofHer([0, 0]), [right, bottom] = ofHer([100, 100])
  c.save()
  c.scale(k, k)
  c.imageSmoothingQuality = 'high'
  // She's painted for a lit page. Out here she needs a bit more on her.
  c.filter = 'brightness(1.24) contrast(1.05)'
  c.drawImage(hull, x, y, right - x, bottom - y)
  if (fit) {
    let source = path
    // A drawing inside a drawing has to bring its picture with it.
    if (fit.mounts[2] === breaker) {
      const copy = document.createElement('canvas')
      copy.width = hull.naturalWidth
      copy.height = hull.naturalHeight
      copy.getContext('2d')!.drawImage(hull, 0, 0)
      source = copy.toDataURL('image/png')
    }
    const svg = refitDrawing(fit, source, fit.hull === 'kestrel-hull-krell').replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${grid[0]}" height="${grid[1]}" `)
    c.drawImage(await loadPicture('data:image/svg+xml,' + encodeURIComponent(svg)), x, y, right - x, bottom - y)
  }
  c.restore()
  return (Object.keys(kestrelAt) as System[]).map((n): Anchor => [0, n, ...ofHer(kestrelAt[n])])
}
async function renderProfile(enemy:string, light:boolean, friend?: Look, fit?: Fit) {
  const look = isLook(enemy) ? enemy : undefined
  const picture = look && await loadPicture(picturePath(look))
  const companion = friend && await loadPicture(picturePath(friend))
  const anchors:Anchor[]=[], facing = !friend, centers = layout(facing)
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
  const hulls = await Promise.all((look ? [] : [enemy]).map(async (id) => {
    const { scene: hull } = await loadHull(id)
    const pivot = new T.Group()
    pivot.position.set(centers[1][0],720-centers[1][1],0)
    // Equal foreshortening of all three axes in the orthographic projection.
    pivot.rotation.set(Math.asin(1 / Math.sqrt(3)), facing ? -Math.PI / 4 : Math.PI / 4, 0, 'ZXY')
    pivot.scale.setScalar(603)
    scene.add(pivot)
    // The raider was modelled stern first.
    if (id === 'raider') hull.rotation.y = Math.PI
    pivot.add(hull)
    hull.traverse(o=>{
      if (!(o instanceof T.Mesh)) return
      const mat = o.material as T.MeshStandardMaterial
      mat.metalness = 0.34
      mat.roughness = 0.62
      mat.customProgramCacheKey = () => 'duel-' + id
      mat.onBeforeCompile = shader => {
        const repaint = `
          float signal = max(0., diffuseColor.b - diffuseColor.r * 1.17 - 0.043);
          float panel = dot(diffuseColor.rgb,vec3(0.3,0.44,0.26));
          diffuseColor.rgb = vec3(1.06,0.78,0.81) * pow(panel,0.88) + vec3(0.008,0.004,0.007);
          totalEmissiveRadiance = vec3(1.,0.045,0.012) * min(1.0, signal * 10.0);`
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+repaint)
      }
    })
    function glow(x:number,y:number,z:number,size:number,color:number,a:number) {
      const o = new T.Sprite(new T.SpriteMaterial({map:flame,transparent:true,color,opacity:a,depthWrite:false,blending:T.AdditiveBlending}))
      o.position.set(x,y,z)
      o.scale.setScalar(size)
      pivot.add(o)
    }
    // Hers are in five places round the stern.
    for (const [x,y] of id === 'raider' ? [[-0.08,-0.02],[-0.05,-0.08],[0,-0.03],[0.05,-0.08],[0.08,-0.02]] : [[-0.043,0],[0.043,0]]) {
      glow(x,y,-0.506,0.082,0xff662e,1)
      glow(x,y,-0.536,0.14,0xff4022,0.54)
    }
    // Emissive ports at the aft edges, fitted in model space.
    for (const side of id === 'raider' ? [] : [-1,1]) {
      glow(side*0.078,0.034,-0.391,0.068,0xff240a,0.67)
      glow(side*0.043,0.042,0.21,0.056,0xff2906,0.8)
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
  gpu.setSize(1920,1080,false)
  function draw(){
    gpu.setRenderTarget(target)
    gpu.render(scene,cam)
    gpu.setRenderTarget(null)
    gpu.render(print,cam)
    canvas.getContext('2d')!.drawImage(gpu.domElement,0,0)
    hulls.forEach((pivot)=>{
      for (const k of Object.keys(pins) as System[]) {
        const p = new T.Vector3(...pins[k]).applyMatrix4(pivot.matrixWorld)
        anchors.push([1,k,p.x,720-p.y])
      }
    })
  }
  if (hulls.length) draw()
  if (look && picture) anchors.push(...place(look, picture, canvas, 1, facing))
  anchors.push(...friend && companion ? place(friend, companion, canvas, 0, facing) : await placeKestrel(canvas, fit))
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
  // Fixed installations have no drives.
  const fixed = (id?: Look) => id === 'defence-satellite' || id === 'harvester-pylon' || id === 'harvester-core'
  const sockets = [!friend ? nozzles.map(ofHer) : fixed(friend) ? [] : drives(image,0), fixed(look) ? [] : drives(image,1,!!picture,facing)]
  return {canvas,mask,anchors,sockets,facing}
}
