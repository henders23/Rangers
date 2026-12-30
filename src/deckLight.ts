import * as T from 'three'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { focus } from './surfaces.ts'

// Light that's worked out once, when somebody moves the furniture, and then costs one look-up a pixel.
// `glow` holds the colour that lamps, screens and fires throw across the floor, stopped by walls, and how
// closed-in each spot is. `sight` holds what the squad can see, fading from one tile to the next.
const grain = 7, margin = 4
const picture = (w: number, h: number) => {
  const map = new T.DataTexture(new Uint8Array(w * h * 4), w, h)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
let wide = 1, deep = 1, sw = 1, sh = 1
let glow = picture(1, 1), sight = picture(1, 1)
let now = new Float32Array(1), want = now, level = now, settled = true
const deckSize = { value: new T.Vector2(16, 12) }
// Cut the sheets to fit the deck that's being lit.
function fit() {
  if (glow.image.width > 1 && deckSize.value.x === fieldWidth && deckSize.value.y === fieldHeight) return
  deckSize.value.set(fieldWidth, fieldHeight)
  wide = (fieldWidth + margin * 2) * grain
  deep = (fieldHeight + margin * 2) * grain
  sw = fieldWidth + 2
  sh = fieldHeight + 2
  glow.dispose()
  sight.dispose()
  siteUniforms.siteGlow.value = glow = picture(wide, deep)
  siteUniforms.siteSight.value = sight = picture(sw, sh)
  ;[now, want, level] = [0, 1, 2].map(() => new Float32Array(sw * sh))
}
export const siteUniforms = {
  siteGlow: { value: glow as T.Texture }, siteSight: { value: sight as T.Texture }, deckSize, siteOn: { value: 0 }, siteWild: { value: 0 }, siteDusk: { value: 0 }, siteFog: { value: 0 },
  flare: { value: new T.Vector3() }, torches: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0)) }, focusA: focus.a, focusB: focus.b, dim: focus.dim, heat: focus.heat,
}
export type Lamp = { x: number; z: number; color: number; power: number; reach?: number }
// Brightest thing the picture can hold.
const most = 3

// `tall` is how much of the light each tile stops: 1 for a wall, about a half for something you can lean on.
export function bakeGlow(tall: (p: number) => number, lamps: Lamp[]) {
  fit()
  const cell = new Float32Array(fieldWidth * fieldHeight).map((_, p) => tall(p))
  const at = (x: number, z: number) => x < 0 || z < 0 || x >= fieldWidth || z >= fieldHeight ? 0 : cell[Math.floor(z) * fieldWidth + Math.floor(x)]
  const n = wide * deep
  let shut = new Float32Array(n)
  for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) shut[j * wide + i] = at((i + 0.5) / grain - margin, (j + 0.5) / grain - margin)
  // How closed-in: the neighbours, blurred twice each way.
  const blur = (from: Float32Array, dx: number, dz: number, r: number) => {
    const to = new Float32Array(n)
    for (let j = 0; j < deep; j++) for (let i = 0; i < wide; i++) {
      let s = 0
      for (let k = -r; k <= r; k++) s += from[Math.max(0, Math.min(deep - 1, j + k * dz)) * wide + Math.max(0, Math.min(wide - 1, i + k * dx))]
      to[j * wide + i] = s / (2 * r + 1)
    }
    return to
  }
  for (const r of [2, 1]) shut = blur(blur(shut, 1, 0, r), 0, 1, r)
  let rgb = [0, 1, 2].map(() => new Float32Array(n))
  const c = new T.Color()
  for (const l of lamps) {
    c.setHex(l.color)
    const lx = l.x + fieldWidth / 2, lz = l.z + fieldHeight / 2, reach = l.reach ?? 4.5
    const i0 = Math.max(0, Math.floor((lx - reach + margin) * grain)), i1 = Math.min(wide - 1, Math.ceil((lx + reach + margin) * grain))
    const j0 = Math.max(0, Math.floor((lz - reach + margin) * grain)), j1 = Math.min(deep - 1, Math.ceil((lz + reach + margin) * grain))
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) / grain - margin, z = (j + 0.5) / grain - margin, d = Math.hypot(x - lx, z - lz)
      if (d > reach) continue
      let through = 1
      const steps = Math.ceil(d / 0.22)
      for (let k = 1; k < steps && through > 0.02; k++) {
        const u = k / steps
        // A wall stops itself being lit from behind, but not the face the lamp's on.
        if (d * u < 0.35 || d * (1 - u) < 0.3) continue
        if (at(x + (lx - x) * u, z + (lz - z) * u) >= 0.95) through *= 0.2
      }
      const fall = (1 - (d / reach) ** 2) ** 2 / (0.5 + d * d * 0.8) * l.power * through
      rgb[0][j * wide + i] += c.r * fall
      rgb[1][j * wide + i] += c.g * fall
      rgb[2][j * wide + i] += c.b * fall
    }
  }
  rgb = rgb.map((a) => blur(blur(a, 1, 0, 1), 0, 1, 1))
  const out = glow.image.data as Uint8Array
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) out[i * 4 + k] = 255 * Math.sqrt(Math.min(1, rgb[k][i] / most))
    out[i * 4 + 3] = 255 * (1 - Math.min(1, shut[i]))
  }
  glow.needsUpdate = true
}

// What can be seen comes up like a lamp, and what can't goes the same way.
export function setSight(see: (p: number) => number, height: (p: number) => number, atOnce: boolean) {
  const was = now.length
  fit()
  atOnce ||= now.length !== was
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    const p = Math.max(0, Math.min(fieldHeight - 1, j - 1)) * fieldWidth + Math.max(0, Math.min(fieldWidth - 1, i - 1))
    want[j * sw + i] = see(p)
    level[j * sw + i] = height(p)
  }
  if (atOnce) now.set(want)
  settled = false
  ageSight(0)
}
export function ageSight(gap: number) {
  if (settled) return false
  const k = 1 - Math.exp(-gap / 160), out = sight.image.data as Uint8Array
  let far = 0
  for (let i = 0; i < now.length; i++) {
    now[i] += (want[i] - now[i]) * k
    far = Math.max(far, Math.abs(want[i] - now[i]))
    out[i * 4] = 255 * now[i]
    out[i * 4 + 1] = 127 * level[i]
  }
  if (far < 0.01) {
    now.set(want)
    settled = true
  }
  sight.needsUpdate = true
  return true
}

// ---- The same few lines go into everything that stands on the deck. ----
const size = 'deckSize'
export const siteVertex = (s: string) => s
  .replace('#include <common>', '#include <common>\nvarying vec3 vSite, vOut;')
  .replace('#include <project_vertex>', `#include <project_vertex>
vec4 site=vec4(transformed,1.);
vec3 facing=objectNormal;
#ifdef USE_INSTANCING
site=instanceMatrix*site;
facing=mat3(instanceMatrix)*facing;
#endif
vSite=(modelMatrix*site).xyz;
vOut=normalize(mat3(modelMatrix)*facing);`)
export const siteFragment = (s: string) => s.replace('#include <common>', `#include <common>
uniform sampler2D siteGlow, siteSight;
uniform float siteOn, siteWild, siteDusk, siteFog, dim, heat;
uniform vec3 focusA, focusB;
uniform vec2 deckSize;
uniform vec4 torches[8];
uniform vec3 flare;
varying vec3 vSite, vOut;`)
export const siteLight = (s: string) => s.replace('#include <aomap_fragment>', `#include <aomap_fragment>
vec2 stand=vSite.xz+vOut.xz*.3;
vec4 lent=texture2D(siteGlow,(stand+${size}*.5+${margin}.)/(${size}+${margin * 2}.));
vec4 known=texture2D(siteSight,(stand+${size}*.5+1.)/(${size}+2.));
float above=max(0.,vSite.y-known.g*2.);
if(siteOn>0.){
  // Dark in the corners, and darkest where things meet the floor.
  float near=1.-smoothstep(0.,mix(.75,.12,max(vOut.y,0.)),above);
  float open=mix(1.,smoothstep(-.05,.95,lent.a),near);
  reflectedLight.indirectDiffuse*=mix(.34,1.,open);
  reflectedLight.indirectSpecular*=mix(.4,1.,open);
  reflectedLight.directDiffuse*=mix(.55,1.,open);
  // Lamps are at head height. Their light thins out above that, and lands on whatever faces it.
  reflectedLight.indirectDiffuse+=lent.rgb*lent.rgb*${most}.*diffuseColor.rgb*(1.-smoothstep(.7,2.6,above))*(dim>0.?.7:1.)*mix(1.,.8,near);
  // The lamps along here, on their way out.
  reflectedLight.indirectDiffuse+=vec3(1.,.78,.5)*diffuseColor.rgb*flare.z*smoothstep(flare.x-1.,flare.x,vSite.z)*(1.-smoothstep(flare.y,flare.y+1.,vSite.z))*(1.-smoothstep(1.4,2.8,above))*smoothstep(.1,.5,known.r);
  // Whoever's in the dark has a torch on: a beam the way they're looking, and a bit of spill round their boots.
  for(int i=0;i<8;i++){
    vec4 torch=torches[i];
    float power=dot(torch.zw,torch.zw);
    if(power<.01) continue;
    vec2 off=vSite.xz-torch.xy;
    float far=length(off), ahead=dot(off/max(far,.001),torch.zw)/sqrt(power);
    float beam=smoothstep(.74,.93,ahead)*smoothstep(.2,.9,far)*exp(-far*.24)*1.5;
    float spill=.3*exp(-far*far*.32);
    float facing=mix(.45,1.,max(0.,dot(vOut.xz,-off/max(far,.001))));
    reflectedLight.indirectDiffuse+=vec3(.86,.96,1.)*diffuseColor.rgb*(beam*(vOut.y>.5?.8:facing)+spill)*power*(1.-smoothstep(1.4,2.8,above))*smoothstep(.1,.5,known.r);
  }
}`)
// Unseen parts of the deck are cold and quiet. On film, the set falls away either side of the people in it.
// `ground` runs on past the deck, and nobody can see who's out there either.
export const siteFinish = (s: string, ground = false) => s.replace('#include <opaque_fragment>', `${ground ? 'known.r*=exp(-.7*length(max(abs(vSite.xz)-deckSize*.5,0.)));' : ''}
if(siteFog>0.){
  float lit=dot(outgoingLight,vec3(.3,.59,.11));
  // You can make out a roof before you can make out what's under it.
  float roof=smoothstep(.6,.85,above)*.4;
  vec3 lost=mix(vec3(lit),outgoingLight,.35)*vec3(.29,.37,.52)+vec3(.0015,.003,.007);
  // Under an open sky at sundown you can't see who's there, but you can see there's a there.
  lost=mix(lost,mix(vec3(lit),outgoingLight,.62)*vec3(1.12,.88,.8),siteDusk);
  outgoingLight=mix(outgoingLight,lost,(1.-smoothstep(.08,.92,known.r))*(1.-roof)*siteFog${ground ? '' : `*step(max(abs(vSite.x)-${size}.x*.5,abs(vSite.z)-${size}.y*.5),.2)`});
}
// The fight is lit. Everything round it falls away into the dark.
vec2 past=max(abs(vSite.xz)-${size}*.5-.25,0.);
float beyond=max(past.x,past.y)*siteFog${ground ? '*.12' : ''};
if(beyond>0.) outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,.35+.65*exp(-beyond*mix(.5,.2,siteWild)))*mix(mix(vec3(.2,.26,.36),vec3(.62,.46,.44),siteDusk),vec3(.95,.95,1.),exp(-beyond*mix(.3,.16,siteWild)));
if(dim>0.){
  vec3 span=focusB-focusA;
  float near=distance(vSite,focusA+span*clamp(dot(vSite-focusA,span)/max(dot(span,span),1e-4),0.,1.));
  float away=smoothstep(.5,4.5,near)*dim;
  float lit=dot(outgoingLight,vec3(.3,.59,.11));
  outgoingLight=mix(vec3(lit),outgoingLight,mix(.8,1.12,heat))*mix(.9/(1.+lit*.8),.96/(1.+lit*.4),heat);
  outgoingLight*=mix(vec3(1.),vec3(.2,.25,.33),away);
}
#include <opaque_fragment>`)
