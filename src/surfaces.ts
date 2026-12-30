import * as T from 'three'

// Shared, deterministic surface maps. All geometry instances use the same
// materials, including the single-file build running without a network.
function texture(draw: (ctx: CanvasRenderingContext2D) => void) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function weather(c: CanvasRenderingContext2D, density: number) {
  let seed = 835
  const next = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  for (let n = 0; n < density; n++) {
    c.fillStyle = next() > 0.5 ? '#ffffff24' : '#080f1918'
    c.fillRect(next() * 256, next() * 256, next() ** 6 * 9 + 1, 1)
  }
  for (let n = 0; n < 82; n++) {
    c.save()
    c.translate(next() * 256, next() * 256)
    c.rotate(next() * Math.PI)
    c.fillStyle = '#ffffff40'
    c.fillRect(0, 0, 1 + next() * 28, next() * 1.2)
    c.restore()
  }
}
const deckMap = texture(c => {
  c.fillStyle = '#525965'
  c.fillRect(0, 0, 256, 256)
  const metal = c.createLinearGradient(0, 0, 210, 256)
  metal.addColorStop(0, '#f8fbff')
  metal.addColorStop(0.5, '#c3c8cd')
  metal.addColorStop(1, '#e0e6ec')
  c.beginPath()
  for (const [x,y] of [[25,5],[231,5],[251,25],[251,231],[231,251],[25,251],[5,231],[5,25]]) c.lineTo(x,y)
  c.closePath()
  c.fillStyle = metal
  c.fill()
  c.lineWidth = 3
  c.strokeStyle = '#ffffff'
  c.stroke()
  for (let i = 0; i < 4; i++) {
    c.translate(256,0)
    c.rotate(Math.PI / 2)
    c.fillStyle = '#707784'
    c.fillRect(36,13,184,2)
    c.fillStyle = '#ffffff'
    c.fillRect(36,15,184,1)
    c.fillStyle = '#363c46'
    c.fillRect(106,9,44,10)
    c.fillStyle = '#969daa'
    c.fillRect(111,12,34,5)
    c.fillStyle = '#646a73'
    c.beginPath()
    c.arc(24,24,6,0,Math.PI * 2)
    c.fill()
    c.fillStyle = '#f6faff'
    c.fillRect(21,23,6,2)
  }
  c.fillStyle = '#8b929b'
  for (let i = 0; i < 9; i++) c.fillRect(176 + i * 5,223,3,i % 3 ? 9 : 12)
  weather(c, 5100)
})
const paintMap = texture(c => {
  c.fillStyle = '#e4e7ec'
  c.fillRect(0,0,256,256)
  weather(c, 9000)
  c.lineWidth = 7
  c.strokeStyle = '#ffffff'
  c.strokeRect(4,4,248,248)
})
const halo = texture(c => {
  const grad = c.createRadialGradient(128,128,0,128,128,128)
  for (const [r,a] of [[0,1],[0.32,0.68],[0.66,0.17],[1,0]]) grad.addColorStop(r,'rgba(255,255,255,' + a + ')')
  c.fillStyle = grad
  c.fillRect(0,0,256,256)
})
// White paint over the coloured panels, worn thin enough that a tile's
// selection, light and shadow still show through.
const stencil = texture(c => {
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.font = 'italic 900 111px sans-serif'
  c.fillText('07', 128, 161)
  c.fillRect(35, 48, 186, 6)
  c.fillRect(35, 185, 186, 6)
  for (let i = 0; i < 13; i++) c.fillRect(35 + 15 * i, 204, 7, 12)
  c.globalCompositeOperation = 'destination-out'
  weather(c, 20000)
})
export const surfaces = {
  stencil: new T.MeshStandardMaterial({ map: stencil, roughness: 0.93, transparent: true, opacity: 0.49, depthWrite: false }),
  plating: new T.MeshStandardMaterial({ map: deckMap, metalness: 0.49, roughness: 0.72 }),
  shell: new T.MeshStandardMaterial({ map: paintMap, metalness: 0.46, roughness: 0.42 }),
  pool: new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0.32, depthWrite: false, blending: T.AdditiveBlending }),
  contact: new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0.85, depthWrite: false }),
}

// Oil, scorching and runs of rust, worked out from the position in the world
// so neighbouring pieces share one stain. Costs no texture memory.
// What the dirt is made of here: rust aboard, frost on ice, moss in a jungle.
export const stain = { value: new T.Vector3(1.12, 0.86, 0.66) }
// On film the set falls away into the dark either side of the people in it.
export const focus = { a: { value: new T.Vector3() }, b: { value: new T.Vector3() }, dim: { value: 0 }, heat: { value: 0 } }
// Dirt, worked out once and looked up after: broad patches, fine grit, and runs. Working it out for every dot on
// the screen was the dearest thing in the picture.
let grit: T.DataTexture | undefined
export function dirt() {
  if (grit) return grit
  const size = 512, out = new Uint8Array(size * size * 4)
  const layer = (cells: number, seed: number) => {
    const grid = Float32Array.from({ length: cells * cells }, (_, i) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v) })
    return (x: number, y: number) => {
      const u = x * cells / size, v = y * cells / size, i = Math.floor(u), j = Math.floor(v), a = (u - i) ** 2 * (3 - 2 * (u - i)), b = (v - j) ** 2 * (3 - 2 * (v - j)), r = (j + 1) % cells * cells, q = (i + 1) % cells
      return (grid[j * cells + i] * (1 - a) + grid[j * cells + q] * a) * (1 - b) + (grid[r + i] * (1 - a) + grid[r + q] * a) * b
    }
  }
  const [b0, b1, f0, f1, r0] = [layer(32, 1), layer(91, 2), layer(64, 3), layer(154, 4), layer(64, 5)]
  for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
    out[i] = 255 * (b0(x, y) * 0.6 + b1(x, y) * 0.4)
    out[i + 1] = 255 * (f0(x, y) * 0.6 + f1(x, y) * 0.4)
    out[i + 2] = 255 * r0(x, y)
    out[i + 3] = 255
  }
  grit = new T.DataTexture(out, size, size)
  grit.wrapS = grit.wrapT = T.RepeatWrapping
  grit.magFilter = T.LinearFilter
  grit.minFilter = T.LinearMipmapLinearFilter
  grit.generateMipmaps = true
  grit.needsUpdate = true
  return grit
}
export function weathered<M extends T.Material>(mat: M, amount = 1) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.stain = stain
    shader.uniforms.dirt = { value: dirt() }
    shader.uniforms.focusA = focus.a
    shader.uniforms.focusB = focus.b
    shader.uniforms.dim = focus.dim
    shader.uniforms.heat = focus.heat
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSite;')
      .replace('#include <project_vertex>', `#include <project_vertex>
vec4 site=vec4(transformed,1.);
#ifdef USE_INSTANCING
site=instanceMatrix*site;
#endif
vSite=(modelMatrix*site).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 stain, focusA, focusB;
uniform float dim, heat;
varying vec3 vSite;
uniform sampler2D dirt;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
vec2 lie=vSite.xz+vSite.y*vec2(.37,.61);
float broad=texture2D(dirt,lie*.0406).r;
float fine=texture2D(dirt,lie*.266).g;
float runs=texture2D(dirt,vec2((vSite.x+vSite.z*.37)*.172,vSite.z*.13+vSite.y*.017)).b;
float grime=clamp(smoothstep(.46,.76,broad)*.5+smoothstep(.55,.85,runs)*.3+(fine-.5)*.34,0.,1.)*${amount.toFixed(2)};
diffuseColor.rgb*=1.-grime*.5;
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*stain,smoothstep(.5,.8,runs*broad*1.7)*.7);`)
      .replace('#include <opaque_fragment>', `if(dim>0.){
  vec3 span=focusB-focusA;
  float near=distance(vSite,focusA+span*clamp(dot(vSite-focusA,span)/max(dot(span,span),1e-4),0.,1.));
  float away=smoothstep(.5,4.5,near)*dim;
  // Quieter paint than whoever's stood in front of it, and nothing white burns out.
  float lit=dot(outgoingLight,vec3(.3,.59,.11));
  // A muzzle flash or a hit gets its colour back.
  outgoingLight=mix(vec3(lit),outgoingLight,mix(.8,1.12,heat))*mix(.9/(1.+lit*.8),.96/(1.+lit*.4),heat);
  outgoingLight*=mix(vec3(1.),vec3(.2,.25,.33),away);
}
#include <opaque_fragment>`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(grime-.3)*.4+(fine-.5)*.25,.25,1.);')
  }
  mat.customProgramCacheKey = () => 'weathered' + amount
  return mat
}
weathered(surfaces.plating)
weathered(surfaces.shell, 0.9)
