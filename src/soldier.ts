import { bodies, recruits, trades } from './recruits.ts'
import { siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { gunId } from './opposition.ts'
import type { pose } from './playback.ts'
import { bone, collapse, legPose, reloadCycle, smooth, weapons } from './soldierMotion.ts'
import type { Unit } from './tactics.ts'
import { beam, crawler, hammer, kitFor, screen, turret } from './outfits.ts'
import { paints, visors } from './training.ts'

// Skinned characters driven by the same poses as the block figures in
// miniatures.ts. The block figures stand in until a model has loaded, and in
// tests that run without a browser. scripts/assets/soldiers.py prepares the files.
type Pose = ReturnType<typeof pose>
type Kit = { body: string; weapon: string; height: number; bulk?: number; paint?: number[]; aged?: boolean; wear?: number }
// Paint keys are [hue, tolerance, minimum saturation]. A negative hue marks
// light, unsaturated panels. Heads are never repainted.
// Aged kit has its dirt painted on already, and only gets a dusting more.
// Helmet fit is [scale, height above the head joint, depth].
export const suits = [0xe27a28, 0x4b4474, 0x5d6142, 0xd9d0b8, 0x9366b9, 0x485164, 0x9c3a26, 0xd8d2c4, 0x2c3c58, 0x6b7350, 0x4f8a86, 0xc8702a, 0x6f7a44, 0xd9d0b8, 0x7c2f2a, ...recruits.map((r) => trades[r.trade].coat)]
export const squad: Kit[] = [
  { body: 'brack', weapon: 'rifle', height: 1, paint: [0.045, 0.045, 0.5], aged: true },
  { body: 'hask', weapon: 'sniper', height: 1.05, paint: [0.74, 0.08, 0.18], aged: true },
  { body: 'teller', weapon: 'pulse', height: 0.95, paint: [0.19, 0.09, 0.2], aged: true },
  { body: 'grist', weapon: 'cannon', height: 1.24, paint: [-1, 0.4, 0.5], aged: true },
  { body: 'sira', weapon: 'rifle', height: 0.99, paint: [0.76, 0.09, 0.3] },
  { body: 'ax4', weapon: 'railgun', height: 1.06, paint: [0.125, 0.05, 0.5] },
  { body: 'dutch', weapon: 'rifle', height: 0.97, paint: [0.02, 0.05, 0.5] },
  { body: 'ossa', weapon: 'pulse', height: 1.03, paint: [-1, 0.45, 0.36] },
  { body: 'psalm', weapon: 'railgun', height: 1.08, paint: [0.6, 0.12, 0.25] },
  { body: 'juno', weapon: 'rifle', height: 0.97, paint: [-1, 0.45, 0.44] },
  { body: 'moth', weapon: 'cannon', height: 1.05, paint: [0.48, 0.09, 0.2] },
  { body: 'mule', weapon: 'cannon', height: 1.13, paint: [0.07, 0.05, 0.5] },
  // Yale, Tally and Vohn, in somebody else's frame and their own colours.
  { body: 'juno', weapon: 'rifle', height: 1, paint: [-1, 0.45, 0.44], wear: 0x6f7a44 },
  { body: 'ax4', weapon: 'pulse', height: 0.8, paint: [0.125, 0.05, 0.5], wear: 0xd9d0b8 },
  { body: 'ossa', weapon: 'pulse', height: 1.12, paint: [-1, 0.45, 0.36], wear: 0x7c2f2a },
  // Three bodies the game already has, in a different coat for each trade.
  ...recruits.map((r): Kit => ({ ...bodies[r.from], weapon: trades[r.trade].gun as Kit['weapon'], wear: trades[r.trade].coat })),
]
// Conscripts and dockers don’t get raider red. They get whatever was in the locker.
const work = (u: Unit) => (!u.hostile || u.body !== 'human' ? 0 : u.name.startsWith('Docker') ? 0x8a7448 : u.role === 'Operator' ? 0x5c7a86 : u.role === 'Adjuster' ? u.coat || 0xb8b2a2 : u.coat)
// Which model each gun you can buy looks most like.
const rack = ['rifle', 'sniper', 'pulse', 'cannon', 'railgun', 'cannon', 'rifle', 'pulse']
function kitOf(u: Unit): Kit {
  if (u.body === 'drone') return { body: u.role === 'Burster' || u.role === 'Turret' ? '' : 'drone', weapon: '', height: 1, paint: [0, 0.07, 0.35] }
  if (u.body === 'walker') return { body: 'titan', weapon: 'cannon', height: 1.22, ...(u.coat ? { paint: [0, 0.055, 0.5], wear: u.coat } : {}) }
  if (!u.hostile) return u.gun ? { ...squad[u.id], weapon: rack[u.gun - 7] } : squad[u.id]
  // No two people are the same height.
  const tall = 1 + 0.045 * (([...u.name].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) >>> 0) % 5 - 2) / 2
  if (u.body === 'veyri') {
    const big = u.role === 'Brute'
    return { body: 'veyri', weapon: big ? 'hammer' : u.role === 'Blade' ? 'blade' : u.role === 'Seeker' ? 'sniper' : 'pulse', height: (big ? 1.27 : u.leader ? 1.12 : 1.05) * tall, bulk: big ? 0.022 : 0, ...(u.coat ? { paint: [0.74, 0.09, 0.3], wear: u.coat } : {}) }
  }
  return { body: 'raider', weapon: u.role === 'Gunner' ? 'cannon' : u.role === 'Warden' ? 'sniper' : u.role === 'Mortar' ? 'pulse' : 'rifle', height: (u.leader ? 1.05 : 1) * tall, bulk: u.role === 'Bulwark' || u.role === 'Gunner' ? 0.01 : 0, ...(work(u) ? { paint: [0, 0.07, 0.35] } : {}) }
}

declare const RANGERS_SOLDIERS: Record<string, string> | undefined
type Model = {
  root: T.Object3D
  at: Record<string, T.Vector3>
  turn: Record<string, T.Quaternion>
  extras: Record<string, number[]>
}
const models = new Map<string, Model>()
const waiting = new Map<string, Promise<void>>()
let loader: GLTFLoader | undefined
const listeners = new Set<() => void>()
// Extra fill light for small figures on a dark deck.
export const fill = { value: 0 }
// And a coloured edge on the planning board, so nobody sinks into the floor. Yours are cold, theirs are hot.
export const outline = { value: 0 }
const ours = new T.Color(0x7fd6ff), theirs = new T.Color(0xff4326)
export const onModels = (fn: () => void) => listeners.add(fn)

const byHand = (weapon: string) => weapon === 'blade' || weapon === 'hammer'
function files(u: Unit) {
  const kit = kitOf(u)
  const list = kit.body ? [kit.body] : []
  if (kit.weapon && !byHand(kit.weapon)) list.push(kit.weapon)
  return list
}
function load(path: string) {
  if (!waiting.has(path)) {
    loader ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const url = '/soldiers/' + path + '.glb'
    waiting.set(path, loader
      .loadAsync(typeof RANGERS_SOLDIERS === 'undefined' ? url : RANGERS_SOLDIERS[url])
      .then(({ scene }) => {
        scene.updateMatrixWorld(true)
        const model: Model = { root: scene, at: {}, turn: {}, extras: {} }
        scene.traverse((o) => {
          for (const [k, v] of Object.entries(o.userData)) if (Array.isArray(v)) model.extras[k] = v
          if (o instanceof T.Bone) {
            model.at[o.name] = o.getWorldPosition(new T.Vector3())
            model.turn[o.name] = o.getWorldQuaternion(new T.Quaternion())
          }
          if (o instanceof T.Mesh) {
            o.castShadow = o.receiveShadow = true
            o.frustumCulled = false
          }
        })
        models.set(path, model)
      }, () => {
        waiting.delete(path)
      }))
  }
  return waiting.get(path)!
}
const hurt = 'raider'
// Ask for every model a scene needs. Returns true once they are all here.
export function muster(units: Unit[], light: boolean, rescue = false) {
  if (typeof document === 'undefined') return false
  const missing = [...new Set([...units.flatMap(files), ...(rescue ? [hurt] : [])])].map((f) => (light ? 'light/' : '') + f).filter((f) => !models.has(f))
  if (!missing.length) return true
  Promise.all(missing.map(load)).then(() => {
    if (missing.every((f) => models.has(f))) for (const fn of listeners) fn()
  })
  return false
}

// Each model carries three triangle lists: all of it, one for the board and one for its shadow (scripts/assets/thin.mjs).
// A close-up gets everything. On the board a soldier's about a hundred pixels tall, and a third will do.
export const closeUp = 330
export function listFor(lists: number[], tall: number, shadow = false): [number, number] {
  const n = shadow ? 2 : tall < closeUp ? 1 : 0
  return [lists.slice(0, n).reduce((a, b) => a + b, 0), lists[n]]
}
const here = new T.Vector3()
function thin(o: T.Mesh) {
  const lists = o.userData.lists as number[] | undefined
  if (lists?.length !== 3) return
  // How many pixels a metre takes up where this one's standing.
  let tall = 0
  o.onBeforeRender = (renderer, _, camera) => {
    const p = camera.projectionMatrix.elements, away = -here.setFromMatrixPosition(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
    tall = (renderer.domElement.height / 2) * p[5] / (p[15] ? 1 : Math.max(0.1, away))
    o.geometry.setDrawRange(...listFor(lists, tall))
  }
  // In a close-up the shadow falls across the face, so it needs the better list.
  o.onBeforeShadow = () => o.geometry.setDrawRange(...listFor(lists, 0, tall < closeUp))
}

function tinted(source: T.Material, key: number[] | undefined, paint: number, glass: number, top: number, metal: number, hostile = false, dirt = 1, more: { bulk?: number; cloth?: number; black?: boolean } = {}) {
  const mat = source.clone() as T.MeshStandardMaterial
  mat.envMapIntensity = metal
  const uniforms = {
    paintKey: { value: new T.Vector3(...(key ?? [0, 0, 2])) },
    paintColor: { value: new T.Color(paint || 0xffffff) },
    paintOn: { value: paint && key ? 1 : 0 },
    glassColor: { value: new T.Color(glass || 0xffffff) },
    glassOn: { value: glass ? 1 : 0 },
    headLine: { value: top },
    dirt: { value: dirt },
    bulk: { value: more.bulk ?? 0 },
    cloth: { value: new T.Color(more.cloth || 0xffffff) },
    clothOn: { value: more.cloth ? 1 : 0 },
    black: { value: more.black ? 1 : 0 },
    foe: { value: hostile ? 1 : 0 },
    fill,
    outline,
    side: { value: hostile ? theirs : ours },
  }
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    Object.assign(shader.uniforms, siteUniforms)
    shader.vertexShader = siteVertex(shader.vertexShader)
      .replace('#include <common>', '#include <common>\nuniform float bulk, headLine;\nvarying float vRest;\nvarying vec3 vBody;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position.y;\nvBody = position;\ntransformed += normal * bulk * (1. - smoothstep(headLine * .93, headLine, position.y));')
    shader.fragmentShader = siteLight(siteFragment(shader.fragmentShader))
      .replace('#include <common>', `#include <common>
varying float vRest;
varying vec3 vBody;
float mote(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float muck(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(mote(i),mote(i+vec3(1,0,0)),f.x),mix(mote(i+vec3(0,1,0)),mote(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(mote(i+vec3(0,0,1)),mote(i+vec3(1,0,1)),f.x),mix(mote(i+vec3(0,1,1)),mote(i+vec3(1,1,1)),f.x),f.y),f.z);
}
uniform vec3 paintKey, paintColor, glassColor, side, cloth;
uniform float clothOn, black, foe;
uniform float outline;
uniform float paintOn, glassOn, headLine, fill, dirt;
vec3 toHsv(vec3 c){
  vec4 K=vec4(0.,-1./3.,2./3.,-1.);
  vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));
  vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));
  float d=q.x-min(q.w,q.y);
  return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-5)),d/(q.x+1e-5),q.x);
}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
vec3 tone=toHsv(pow(diffuseColor.rgb,vec3(.4545)));
float dye=0.;
if(paintKey.x<0.) dye=smoothstep(paintKey.z,paintKey.z+.16,tone.z)*(1.-smoothstep(paintKey.y*.6,paintKey.y,tone.y));
else{
  float away=abs(tone.x-paintKey.x); away=min(away,1.-away);
  dye=(1.-smoothstep(paintKey.y*.7,paintKey.y,away))*smoothstep(paintKey.z*.7,paintKey.z,tone.y)*smoothstep(.12,.24,tone.z);
}
// Big shoulders come up past the chin. They still get painted.
float crown=smoothstep(headLine*.985,headLine*1.015,vRest)*(1.-foe*smoothstep(.075,.1,abs(vBody.x)));
dye*=paintOn*(1.-crown);
diffuseColor.rgb=mix(diffuseColor.rgb,paintColor*pow(tone.z,2.2)*1.25,dye);
// The rest of what they've got on isn't all the same brown either.
float plain=clothOn*(1.-dye)*(1.-smoothstep(.42,.66,tone.y))*smoothstep(.08,.2,tone.z)*(1.-crown);
diffuseColor.rgb=mix(diffuseColor.rgb,cloth/max(dot(cloth,vec3(.33)),.004)*dot(diffuseColor.rgb,vec3(.33))*1.25,plain*.85);
// Visors, eyes and power cells keep their own light.
float gleam=smoothstep(.55,.8,tone.y)*smoothstep(.62,.86,tone.z)*(1.-smoothstep(.07,.1,abs(tone.x-.5)));
diffuseColor.rgb=mix(diffuseColor.rgb,glassColor*pow(tone.z,2.2)*1.1,gleam*glassOn);
// Nobody's kit is clean: mud from the boots up, soot in patches.
vec3 at=vBody/max(headLine,1e-3);
float mud=(1.-smoothstep(.02,.42,at.y+.22*(muck(at*8.)-.5)))*mix(.12,.42,dirt)*(1.-.5*clothOn);
float soot=smoothstep(.5,.8,muck(at*5.+3.)*.65+muck(at*13.)*.35)*mix(.2,.42,dirt);
float skin=smoothstep(headLine*.985,headLine*1.015,vRest);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.052,.036),mud*(1.-gleam));
diffuseColor.rgb*=1.-soot*(1.-skin*.75)*(1.-gleam);
// Bright paint is the first to show it: yellowed, streaked, and rubbed to
// primer on the bits that hit doorframes.
float bright=smoothstep(.45,.85,tone.z)*(1.-skin)*(1.-gleam);
float drips=smoothstep(.45,.8,muck(vec3(at.x*26.,at.y*5.,at.z*26.)));
diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.68,.58)*(1.-.26*drips),bright);
float worn=smoothstep(.62,.68,muck(at*21.)*.6+muck(at*47.)*.4)*bright;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.08,.075),worn*.24*(1.-step(.3,outline)));
// Black glass: whoever they were, and nothing in it but a light.
float vein=smoothstep(.035,.0,abs(muck(at*7.)-.5))*smoothstep(.5,.7,muck(at*3.+9.));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.014,.02)+.05*diffuseColor.rgb,black);
// From the ceiling you're a painted model on a table, so the paint has to shout.
diffuseColor.rgb=max(mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,1.+.35*step(.2,outline)),0.);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(max(roughnessFactor,.54+.14*bright)+(soot+mud)*.2+(drips-.5)*.12*bright,0.,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=.4*(1.-soot);\nroughnessFactor=mix(roughnessFactor,.16,black);\nmetalnessFactor=mix(metalnessFactor,.55,black);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
// On the board there's a lamp over your shoulder, for them and nobody else, so a face has a lit side.
float turned=max(dot(normalize(vNormal),vec3(-.38,.55,.74)),0.);
totalEmissiveRadiance+=diffuseColor.rgb*(gleam*1.7+fill*(1.15+3.2*turned*step(.2,outline))*(1.-.7*smoothstep(.12,.7,dot(diffuseColor.rgb,vec3(.33)))));
float rimmed=pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.2);
totalEmissiveRadiance+=black*(vec3(.16,.75,.95)*vein*.45+vec3(.08,.3,.46)*rimmed*.7);
totalEmissiveRadiance+=side*outline*pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),mix(3.6,2.8,step(.3,outline)));`)
  }
  mat.customProgramCacheKey = () => 'soldier'
  return mat
}

const v = () => new T.Vector3()
const basis = new T.Matrix4()
// The rotation that carries one direction and pole onto another pair.
function frame(dir: T.Vector3, pole: T.Vector3, out: T.Quaternion) {
  const y = v().copy(dir).normalize()
  const x = v().crossVectors(y, pole).normalize()
  const z = v().crossVectors(x, y)
  return out.setFromRotationMatrix(basis.makeBasis(x, y, z))
}
const qa = new T.Quaternion(), qb = new T.Quaternion()
const carry = (fromDir: T.Vector3, fromPole: T.Vector3, dir: T.Vector3, pole: T.Vector3) =>
  frame(dir, pole, new T.Quaternion()).multiply(frame(fromDir, fromPole, qa).invert())

// Place the middle joint of a two-bone limb. The target is pulled in if the
// limb cannot reach it, and the reached end point is returned.
function bend(from: T.Vector3, to: T.Vector3, a: number, b: number, pole: T.Vector3, joint: T.Vector3) {
  const line = v().subVectors(to, from)
  const reach = Math.min(line.length(), (a + b) * 0.995)
  line.normalize()
  const side = v().copy(pole).addScaledVector(line, -pole.dot(line)).normalize()
  const along = (a * a - b * b + reach * reach) / (2 * reach)
  joint.copy(from).addScaledVector(line, along).addScaledVector(side, Math.sqrt(Math.max(0, a * a - along * along)))
  return v().copy(from).addScaledVector(line, reach)
}

function edge(color: number) {
  const group = new T.Group()
  // A slab of dark ceramic with one lit edge.
  const outline = new T.Shape([[-0.012, 0.05], [0.03, 0.05], [0.036, 0.4], [0.014, 0.53], [-0.004, 0.42]].map(([x, y]) => new T.Vector2(x, y)))
  const blade = new T.Mesh(new T.ExtrudeGeometry(outline, { depth: 0.006, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }).rotateX(Math.PI / 2).rotateZ(Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0x1b1a22, metalness: 0.85, roughness: 0.28 }))
  const core = new T.Mesh(new T.BoxGeometry(0.004, 0.005, 0.36).translate(-0.003, -0.012, 0.23),
    new T.MeshBasicMaterial({ color }))
  const hilt = new T.Mesh(new T.CylinderGeometry(0.013, 0.016, 0.12, 8).rotateX(Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0x23182f, metalness: 0.6, roughness: 0.4 }))
  group.add(blade, core, hilt)
  return group
}

const free = new T.Euler(0, 0, 0, 'YXZ')
const turnOf = (x: number, y: number, z: number, out = new T.Quaternion()) => out.setFromEuler(free.set(x, y, z, 'YXZ'))

// The points of a model that could ever be its lowest: the furthest each bone's share of it reaches, in every direction.
const tips = new WeakMap<T.BufferGeometry, number[]>()
const ways = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z]))).filter((d) => d.some(Boolean))
function tipsOf(mesh: T.Mesh) {
  const known = tips.get(mesh.geometry)
  if (known) return known
  const at = mesh.geometry.attributes.position, skin = mesh.geometry.attributes.skinIndex
  const best = new Map<number, { far: number; i: number }[]>()
  for (let i = 0; i < at.count; i++) {
    const bone = skin ? skin.getX(i) : 0, x = at.getX(i), y = at.getY(i), z = at.getZ(i)
    let most = best.get(bone)
    if (!most) best.set(bone, most = ways.map(() => ({ far: -Infinity, i })))
    ways.forEach(([a, b, c], n) => {
      const far = a * x + b * y + c * z
      if (far > most[n].far) most[n].far = far, most[n].i = i
    })
  }
  const found = [...new Set([...best.values()].flatMap((most) => most.map((m) => m.i)))]
  tips.set(mesh.geometry, found)
  return found
}
const tip = new T.Vector3()
function lowest(meshes: T.Mesh[]) {
  let low = Infinity
  for (const mesh of meshes) for (const i of tipsOf(mesh)) low = Math.min(low, mesh.getVertexPosition(i, tip).applyMatrix4(mesh.matrixWorld).y)
  return low
}
const meshesIn = (o: T.Object3D) => {
  const found: T.Mesh[] = []
  o.traverse((m) => { if (m instanceof T.Mesh) found.push(m) })
  return found
}

function biped(u: Unit, kit: Kit, folder: string) {
  const model = models.get(folder + kit.body)!
  const { at, turn, extras } = model
  const id = gunId(u)
  const spec = weapons[id] ?? weapons[3]
  const holder = new T.Group()
  const root = clone(model.root)
  root.scale.setScalar(kit.height)
  holder.add(root)
  const flesh = meshesIn(root)
  // Found now, so nobody waits for it the first time somebody falls.
  flesh.forEach(tipsOf)
  const bones: Record<string, T.Bone> = {}
  root.traverse((o) => {
    if (o instanceof T.Bone) bones[o.name] = o
    if (o instanceof T.Mesh) {
      thin(o)
      const box = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox!)
      const line = box.min.y + (box.max.y - box.min.y) * 0.845
      o.material = tinted(o.material as T.Material, kit.paint, u.hostile ? kit.wear ?? work(u) : paints[u.paint][1] || (kit.wear ?? 0), 0, line, 1, u.hostile, kit.aged ? 0 : 1, u.hostile ? { bulk: kit.bulk, cloth: u.body === 'human' && !u.husk && u.role !== 'Adjuster' ? second(u.coat) : 0, black: u.husk } : {})
    }
  })
  const extra = (name: string) => v().fromArray(extras[name])
  const hands = [
    { side: 'Left', s: 1, palm: extra('leftPalm'), f: extra('leftForward'), n: extra('leftNormal') },
    { side: 'Right', s: -1, palm: extra('rightPalm'), f: extra('rightForward'), n: extra('rightNormal') },
  ]
  const weapon = new T.Group()
  root.add(weapon)
  const muzzle = new T.Object3D()
  const fore = v().set(0, 0, 0.12)
  let stock = 0.13
  if (kit.weapon === 'blade') {
    weapon.add(edge(0x3dffd2))
    muzzle.position.z = 0.5
  } else if (kit.weapon === 'hammer') {
    weapon.add(hammer(u, { fill, outline }))
    muzzle.position.z = 0.5
  } else {
    const gun = models.get(folder + kit.weapon)!
    const body = clone(gun.root)
    body.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      thin(o)
      o.material = tinted(o.material as T.Material, undefined, 0, 0, 1, 1, u.hostile)
    })
    weapon.add(body)
    fore.fromArray(gun.extras.fore)
    muzzle.position.fromArray(gun.extras.muzzle)
    const box = new T.Box3().setFromObject(gun.root)
    stock = -box.min.z
  }
  weapon.add(muzzle)
  const props = u.hostile ? kitFor(u, { fill, outline }) : []
  for (const p of props) root.add(p.mesh)
  const ray = u.role === 'Warden' && u.hostile ? beam() : undefined
  if (ray) muzzle.add(ray)

  const spin: Record<string, T.Quaternion> = {}, spot: Record<string, T.Vector3> = {}
  for (const name in bones) {
    spin[name] = new T.Quaternion()
    spot[name] = v().copy(at[name])
  }
  const parent: Record<string, string> = {}
  for (const name in bones) if (bones[name].parent instanceof T.Bone) parent[name] = bones[name].parent.name
  const order = Object.keys(bones)
  const rest = (a: string, b: string) => v().subVectors(at[b], at[a])
  const follow = (name: string) =>
    spot[name].copy(at[name]).sub(at[parent[name]]).applyQuaternion(spin[parent[name]]).add(spot[parent[name]])
  const torso = new T.Quaternion(), gaze = new T.Quaternion(), barrel = new T.Quaternion()
  const grip = v(), pole = v(), joint = v(), target = v()
  const shoulderY = at.RightArm.y, shoulderX = -at.RightArm.x
  const front = v().set(0, 0, 1), back = v().set(0, 0, -1)
  const planted = v()
  const pivot = v(), undo = new T.Quaternion(), rest3 = v()
  const legLength = at.LeftUpLeg.y - at.LeftFoot.y
  const large = kit.body === 'titan'
  const oneHanded = byHand(kit.weapon)

  const arms = meshesIn(weapon)
  arms.forEach(tipsOf)
  let bounce = 0, loose = 0
  const animate = (p: Pose, phase: number) => {
    const { run, stride, crouch, shot } = p
    const reload = reloadCycle(p.reloadTime)
    const { buckle, roll } = collapse(p.fall)
    // Go limp: the rifle leaves the hands and the head follows late.
    const limp = smooth((p.fall - 0.22) / 0.4)
    const late = smooth((p.fall - 0.4) / 0.5)
    const settled = smooth((p.fall - 0.62) / 0.38)
    const thud = p.fall > 0.74 && p.fall < 1 ? Math.abs(Math.sin((p.fall - 0.74) * 24)) * (1 - p.fall) * 0.09 : 0
    const forward = p.style === 1 ? 1 : -1
    const side = p.recoilSide || 1
    const strike = p.wind + p.lunge
    const sway = run * Math.sin(2 * Math.PI * stride)
    const bob = run * Math.cos(4 * Math.PI * (stride - 0.16))
    const breath = (1 - run) * (1 - shot.aim) * Math.sin(phase)
    const aim = Math.max(shot.aim, u.watch ? 0.85 : 0)
    const kneel = u.yielded && !u.freed ? 1 - roll : 0
    weapon.visible = !u.yielded && !u.freed && !p.stowed
    const low = kneel ? 0.2 : Math.max(crouch * (1 - roll), 0.6 * buckle * (1 - 0.85 * roll))

    // The body topples from the ankles once the knees have given way.
    root.rotation.set(forward * 1.52 * roll + (forward > 0 ? 0.03 : 0), 0, side * (p.style === 2 ? 0.5 * roll * (1 - 0.4 * settled) : 0.12 * roll))
    root.rotation.order = 'YXZ'
    root.rotation.y = p.style === 2 ? side * 1.1 * smooth((p.fall - 0.05) / 0.7) : side * 0.18 * roll
    // The hips drop almost straight down and everything else hangs off them.
    pivot.set(0, at.Hips.y * kit.height, 0)
    const drop = Math.max(roll, 0.55 * buckle)
    root.position.copy(pivot).applyEuler(root.rotation).negate()
    root.position.y += T.MathUtils.lerp(at.Hips.y, forward > 0 ? 0.1 : 0.085, roll) * kit.height
    bounce = thud
    loose = limp
    root.position.z += -forward * -0.2 * drop
    undo.copy(root.quaternion).invert()

    const settle = legLength * (0.03 + 0.4 * low) + 0.035 * run + 0.014 * bob - 0.0035 * breath + 0.1 * buckle * (1 - roll)
    spin.Hips.copy(turnOf(0.1 * run + 0.12 * low, -0.24 * (1 - run) + 0.16 * sway, 0.03 * sway))
    spot.Hips.copy(at.Hips)
    spot.Hips.y -= settle
    if (kneel) spot.Hips.y = T.MathUtils.lerp(spot.Hips.y, rest('LeftUpLeg', 'LeftLeg').length() + at.Hips.y - at.LeftUpLeg.y + 0.03, kneel)
    spot.Hips.x += 0.018 * sway
    spot.Hips.z -= 0.15 * p.hit + 0.03 * low

    // Standing soldiers blade the torso so both hands can reach the weapon.
    const lean = p.lean * 0.4
    const blade = (oneHanded ? 0.1 : -(0.42 - 0.12 * run)) * (1 - limp)
    turnOf(0.06 + 0.4 * p.lunge + 0.24 * run + 0.2 * low + 0.05 * aim - 0.62 * p.hit - shot.kick * spec.climb * 0.5 +
      0.3 * buckle * (1 - 1.3 * roll) + 0.1 * reload.lift, blade - 0.13 * sway + 0.5 * p.swing + side * 0.7 * p.hit + 0.1 * reload.lift,
      0.04 * sway - lean - side * 0.3 * p.hit, torso)
    for (const [name, k] of [['Spine', 0.34], ['Spine1', 0.7], ['Spine2', 1]] as const) {
      follow(name)
      spin[name].copy(spin.Hips).slerp(torso, k)
    }
    turnOf((forward > 0 ? -0.35 * roll + 0.5 * late : 0.55 * roll - 0.6 * late) + 0.1 * low - p.pitch * 0.7 + 0.1 * aim + 0.36 * reload.lift + 0.4 * p.flinch - 0.45 * p.hit + 0.3 * buckle * (1 - 1.8 * roll),
      0.1 * Math.sin(phase * 0.37) * (1 - aim) * (1 - run) - 0.09 * aim + side * 0.3 * p.hit - 0.3 * p.swing,
      -0.13 * aim - lean * 0.5, gaze)
    follow('Neck')
    spin.Neck.copy(torso).slerp(gaze, 0.55)
    follow('Head')
    spin.Head.copy(gaze)

    for (const s of [1, -1]) {
      const name = s > 0 ? 'Left' : 'Right'
      const hipName = name + 'UpLeg', kneeName = name + 'Leg', footName = name + 'Foot'
      follow(hipName)
      const hip = 0.451 - 0.15 * crouch - 0.036 * run - 0.014 * bob
      const leg = legPose(s, stride, run, crouch, hip)
      const bent = leg.thigh + leg.knee
      const lift = hip - bone * (Math.cos(leg.thigh) + Math.cos(bent)) - 0.061
      const reach = -bone * (Math.sin(leg.thigh) + Math.sin(bent))
      // Left foot leads while standing. The stance widens as it lowers.
      const stance = s * (0.055 + 0.05 * low) * (1 - run) * (1 - 0.8 * roll) + 0.02 * s * strike
      target.copy(at[footName])
      target.x += s * (0.012 + 0.03 * low + (large ? 0.02 : 0)) * (1 - run)
      target.y += Math.max(0, lift) / kit.height
      target.z += (run * reach) / kit.height + stance 
      const pitch = leg.thigh + leg.knee + leg.ankle
      target.y += Math.max(0, Math.sin(pitch)) * 0.05
      const upper = rest(hipName, kneeName), lower = rest(kneeName, footName)
      if (roll > 0 && !kneel) {
        // Boots stay on the deck while the body goes over, then slide out.
        planted.set(s * 0.1, at[footName].y * kit.height, s * 0.09 - forward * 0.12 * settled)
        planted.sub(root.position).applyQuaternion(undo).divideScalar(kit.height)
        rest3.set(target.x + s * (0.04 + 0.05 * p.style), at.Hips.y - legLength * (s > 0 ? 0.97 : 0.8), forward > 0 ? -0.02 : 0.02)
        target.lerp(planted.lerp(rest3, settled), Math.min(1, roll * 4))
      }
      if (kneel) target.set(spot[hipName].x + s * 0.02, T.MathUtils.lerp(target.y, 0.07, kneel), spot[hipName].z - lower.length() * 0.94 * kneel)
      pole.set(s * (0.14 + 0.2 * low), 0, 1)
      if (kneel) pole.set(s * 0.1, -0.4, 1)
      const end = bend(spot[hipName], target, upper.length(), lower.length(), pole, joint)
      spot[kneeName].copy(joint)
      spin[hipName].copy(carry(upper, front, v().subVectors(joint, spot[hipName]), pole))
      spin[kneeName].copy(carry(lower, front, v().subVectors(end, joint), pole))
      spot[footName].copy(end)
      turnOf(kneel ? 1.25 * kneel : pitch - 0.5 * roll, s * 0.14 * (1 - run) - 0.08 * (1 - run), 0, spin[footName])
    }

    // Weapon: stock in the shoulder to aim, muzzle low and across to carry.
    const rise = large ? -0.2 : 0
    const hold = 1 - aim
    const carryLow = hold * (1 - run)
    const lift = reload.lift
    if (oneHanded) {
      grip.set(-shoulderX - 0.06 + 0.12 * p.swing, shoulderY - 0.27 + 0.2 * strike, 0.13 + 0.17 * p.lunge - 0.05 * p.wind)
      turnOf(0.1 - 0.9 * p.wind + 0.35 * p.lunge - 0.5 * run, 0.35 + 0.8 * p.swing, 0, barrel)
    } else {
      grip.set(
        -shoulderX * 0.72 + 0.035 * hold,
        shoulderY - 0.05 - 0.125 * carryLow - 0.085 * hold * run + rise - 0.03 * lift + 0.05 * strike,
        at.RightArm.z + 0.045 + Math.min(stock, 0.17) - 0.035 * carryLow + 0.03 * low - shot.kick * spec.recoil * 0.55 +
          0.24 * p.lunge - 0.07 * p.wind,
      )
      turnOf(
        -p.pitch + 0.42 * carryLow - 0.32 * hold * run + 0.02 * breath - shot.kick * spec.climb * 0.8 - 0.5 * lift -
          0.35 * p.wind - 0.5 * p.lunge + 0.3 * p.hit + 0.5 * buckle + 0.75 * roll,
        0.5 * carryLow + 0.85 * hold * run + 1.15 * strike + 0.25 * lift + 0.06 * sway,
        -0.16 * carryLow - 0.5 * lift - 0.1 * lean, barrel)
    }
    // Position follows the chest. Direction stays on the target.
    turnOf(0, blade, 0, qb).invert()
    grip.sub(at.Spine2).applyQuaternion(qa.copy(torso).multiply(qb)).add(spot.Spine2)
    weapon.position.copy(grip)
    weapon.quaternion.copy(barrel)
    if (limp > 0) {
      // It clatters down beside them and stays where it stops.
      planted.set(-0.34 * side - 0.05, 0.035, 0.22 * -forward + 0.1)
      planted.sub(root.position).applyQuaternion(undo).divideScalar(kit.height)
      rest3.copy(grip)
      weapon.position.lerp(planted, limp)
      weapon.quaternion.slerp(turnOf(0, 0.9 * side, Math.PI / 2 * side, qb).premultiply(undo), limp)
    }

    for (const { side: name, s, palm, f, n } of hands) {
      const shoulder = name + 'Shoulder', armName = name + 'Arm', elbow = name + 'ForeArm', hand = name + 'Hand'
      follow(shoulder)
      spin[shoulder].copy(torso)
      follow(armName)
      const fingers = v(), normal = v()
      if (s < 0) {
        fingers.set(0.12, -0.34, 0.93)
        normal.set(1, 0.05, -0.1)
        target.set(-0.012, 0.004, -0.006)
      } else if (oneHanded) {
        fingers.set(-0.25, -0.5, 0.8)
        normal.set(-0.8, -0.3, -0.4)
        target.set(0, 0, 0)
      } else {
        fingers.set(-0.62, 0.1, 0.78)
        normal.set(-0.1, 1, 0.05)
        target.copy(fore)
        target.y -= 0.006
      }
      let wrist: T.Vector3
      const place = () => {
        fingers.normalize()
        normal.addScaledVector(fingers, -normal.dot(fingers)).normalize()
        spin[hand].copy(carry(f, n, fingers, normal))
        return target.clone().sub(v().subVectors(palm, at[hand]).applyQuaternion(spin[hand]))
      }
      if (kneel) {
        // Fingers laced behind the head.
        fingers.set(-s * 0.85, 0.35, -0.3)
        normal.set(-s * 0.1, 0.1, 1)
        target.set(s * 0.075, 0.075, -0.075).applyQuaternion(gaze).add(spot.Head)
        wrist = place()
      } else if (p.stowed) {
        // Nothing in them, and swinging a bit so you can see that.
        fingers.set(-s * 0.1, -1, 0.16).applyQuaternion(torso)
        normal.set(-s, 0, 0.1).applyQuaternion(torso)
        target.set(s * (shoulderX + 0.055), shoulderY - 0.44, 0.03 - s * 0.13 * sway).sub(at.Spine2).applyQuaternion(torso).add(spot.Spine2)
        wrist = place()
      } else if (oneHanded && s > 0) {
        target.set(shoulderX + 0.1 - 0.07 * p.swing, shoulderY - 0.24, 0.12 + 0.05 * p.wind - 0.09 * p.lunge)
          .sub(at.Spine2).applyQuaternion(torso).add(spot.Spine2)
        wrist = place()
      } else {
        const local = target.clone()
        fingers.applyQuaternion(barrel)
        normal.applyQuaternion(barrel)
        target.applyQuaternion(barrel).add(grip)
        if (s > 0 && reload.hold) {
          // Change magazines: receiver, belt, receiver.
          const cell = v().set(0.012, -0.03, 0.07).applyQuaternion(barrel).add(grip)
          const belt = v().set(0.11, at.Hips.y + 0.03, 0.07).sub(at.Hips).applyQuaternion(spin.Hips).add(spot.Hips)
          target.lerp(cell.lerp(belt, Math.max(reload.reach, reload.withdraw)), reload.hold)
        }
        wrist = place()
        // Shorter arms take the handguard further back.
        if (s > 0 && !reload.hold) {
          const span = (rest(armName, elbow).length() + rest(elbow, hand).length()) * 0.985
          const far = (back: number) => {
            target.set(local.x, local.y, local.z - fore.z * back).applyQuaternion(barrel).add(grip)
            wrist = place()
            return wrist.distanceTo(spot[armName]) > span
          }
          if (far(0)) {
            let near = 0.07
            while (near < 0.84 && far(near)) near += 0.07
            // Exactly as far as it has to go, or the hand ticks along the gun as they move.
            for (let i = 0, step = 0.035; i < 6; i++, step /= 2) near += far(near - step) ? 0 : -step
            far(near)
          }
        }
      }
      const upper = rest(armName, elbow), lower = rest(elbow, hand)
      if (limp > 0 && !kneel) {
        // Arms trail behind the fall and land wherever they land.
        const up = p.style === 2 ? (s === side ? 0.9 : 0.1) : s > 0 ? 0.55 : 0.05
        rest3.set(s * (0.3 - 0.1 * up), -0.34 + 0.55 * up + 0.3 * Math.sin(Math.PI * roll), forward * (0.02 - 0.24 * Math.sin(Math.PI * roll)))
        rest3.applyQuaternion(torso).add(spot[armName])
        wrist.lerp(rest3, limp)
        // An arm lands on the floor with the rest of them, not through it.
        const height = (at: T.Vector3) => joint.copy(at).multiplyScalar(kit.height).applyQuaternion(root.quaternion).y + root.position.y
        const under = Math.min(0.04, height(spot.Spine2) - 0.08) - height(wrist)
        if (under > 0) wrist.add(joint.set(0, under / kit.height, 0).applyQuaternion(undo))
      }
      pole.set(s * (0.55 + (large ? 0.4 : 0)), -1, -0.35 + 0.2 * run)
      if (kneel) pole.set(s, 0.1, 0.15)
      const end = bend(spot[armName], wrist, upper.length(), lower.length(), pole, joint)
      spot[elbow].copy(joint)
      const line = v().subVectors(end, joint)
      spin[armName].copy(carry(upper, back, v().subVectors(joint, spot[armName]), pole))
      spin[elbow].copy(carry(lower, back, line, pole)).slerp(carry(lower, n, line, normal), 0.45)
    }

    for (const name of order) {
      const b = bones[name]
      const world = qa.copy(spin[name]).multiply(turn[name])
      if (parent[name]) b.quaternion.copy(qb.copy(spin[parent[name]]).multiply(turn[parent[name]]).invert()).multiply(world)
      else {
        b.quaternion.copy(world)
        b.position.copy(spot[name])
      }
    }
    if (ray) ray.visible = !!u.watch && !u.suppressed && !u.yielded && p.fall <= 0 && run < 0.1
    for (const { mesh, on, level, at: [x, y, z] } of props) {
      mesh.visible = !level || !u.yielded
      mesh.quaternion.copy(level ? turnOf(0, 0, 0, qa).slerp(spin[on], roll) : spin[on])
      mesh.position.set(x, y, z).applyQuaternion(mesh.quaternion).add(spot[on])
    }
    return muzzle
  }
  // However they go down, they come to rest on whatever part of them is lowest, and so does what they dropped.
  let rested: [number, number] | undefined
  const land = (floor: number, fall: number) => {
    const scale = holder.scale.y
    if (fall < 1) rested = undefined
    const [up, gun] = rested ?? (() => {
      const lift = Math.max(0, floor - lowest(flesh)) * smooth(fall / 0.1), drop = -lift * loose
      return [lift / scale + bounce, (drop + (weapon.visible ? Math.max(0, floor - lowest(arms) - lift - drop) * smooth(fall / 0.1) : 0)) / scale]
    })()
    if (fall >= 1) rested ??= [up, gun]
    holder.position.y += up * scale
    weapon.position.add(joint.set(0, gun / kit.height, 0).applyQuaternion(undo))
    holder.updateMatrixWorld(true)
  }
  return { holder, animate, land }
}

// The shade under the coat, a long way darker and duller than the coat is.
function second(coat: number) {
  if (!coat) return 0
  const c = new T.Color(coat), at = { h: 0, s: 0, l: 0 }
  c.getHSL(at)
  return c.setHSL(at.h, at.s * 0.55, Math.min(0.42, at.l * 0.8)).getHex()
}
// The ones that go along the floor, and the ones that don't go anywhere.
function machine(u: Unit) {
  const holder = new T.Group(), rig = (u.role === 'Turret' ? turret : crawler)(u, { fill, outline }), muzzle = new T.Object3D()
  muzzle.position.set(...rig.muzzle)
  holder.add(rig.hull, muzzle)
  return { holder, animate: (p: Pose, phase: number) => (rig.animate(p, phase), muzzle), land: () => {} }
}
function drone(u: Unit, kit: Kit, folder: string) {
  const holder = new T.Group()
  const hull = new T.Group()
  const body = clone(models.get(folder + kit.body)!.root)
  body.position.y = -0.2
  // Bare polished metal goes solid white under the film lights. These things are scuffed.
  body.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    thin(o)
    const mat = (o.material as T.MeshStandardMaterial).clone()
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { fill, outline, coat: { value: new T.Color(u.coat || 0xffffff) }, coated: { value: u.coat ? 1 : 0 }, black: { value: u.husk ? 1 : 0 } })
      // The same help people get to stand out from the floor, with a red edge so nobody mistakes whose side they're on.
      shader.fragmentShader = ('uniform float fill;\nuniform float outline, coated, black;\nuniform vec3 coat;\n' + shader.fragmentShader)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec3 was=pow(diffuseColor.rgb,vec3(.4545));
float reds=smoothstep(.12,.3,(was.r-max(was.g,was.b))/max(was.r,.01))*(1.-smoothstep(.8,.9,was.r));
diffuseColor.rgb=mix(diffuseColor.rgb,coat*pow(max(was.r,.3),1.4)*1.5,reds*coated);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.014,.02),black*(1.-smoothstep(.8,.9,was.r)));`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*fill*1.1*step(.2,outline);
totalEmissiveRadiance+=black*vec3(.1,.34,.5)*pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.);
totalEmissiveRadiance+=vec3(1.7,.16,.06)*outline*1.2*pow(1.-clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.),2.6);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,.62);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=.5;')
    }
    mat.customProgramCacheKey = () => 'drone'
    o.material = mat
  })
  hull.add(body)
  const shell = meshesIn(body)
  shell.forEach(tipsOf)
  hull.scale.setScalar(u.leader ? 0.86 : u.role === 'Hunter' ? 0.68 : u.role === 'Aegis' ? 0.6 : 0.74)
  const plates = u.role === 'Aegis' ? screen(u, { fill, outline }) : undefined
  if (plates) hull.add(plates)
  holder.add(hull)
  const lamp = u.leader ? 0xffc04a : u.husk ? 0x7fe9ff : u.role === 'Aegis' ? 0x7fe9ff : u.role === 'Marksman' ? 0xd79bff : u.role === 'Hunter' ? 0xff7a2a : 0xff4433
  const eye = new T.Mesh(new T.SphereGeometry(0.042, 20, 14), new T.MeshBasicMaterial({ color: lamp }))
  // Set back in its socket, so it reads as a lens and not a ball on the nose.
  eye.position.set(0, 0.035, 0.292)
  hull.add(eye)
  const muzzle = new T.Object3D()
  muzzle.position.set(0, -0.16, 0.51)
  hull.add(muzzle)
  return {
    holder,
    animate(p: Pose, phase: number) {
      eye.visible = p.fall < 0.3
      if (plates) plates.rotation.y = Math.PI / 3 + phase * 0.25 * Number(p.fall <= 0)
      // Nothing holds it up once it's hit, so nothing sways it either.
      const up = 1 - Math.min(1, p.fall * 1.35)
      hull.position.set(0, 0.56 + 0.04 * up * Math.sin(phase * 1.35), -p.kick * 0.09 * up)
      hull.rotation.set((-p.pitch + 0.19 * Math.abs(p.gait) - 0.24 * p.kick) * up, 0, (0.05 * Math.sin(phase) - 0.44 * p.hit) * up)
      return muzzle
    },
    // Shot out of the air, it hits the deck and stays there. It doesn't go through it, or stop short of it.
    land(floor: number, fall: number) {
      const gap = floor - lowest(shell)
      holder.position.y += gap > 0 ? gap : gap * smooth(fall / 0.7)
      holder.updateMatrixWorld(true)
    },
  }
}

// Somebody limp, face down across a pair of shoulders. Nothing here moves by
// itself, so the bones are set once.
export function casualty(light: boolean) {
  const folder = light ? 'light/' : ''
  const model = models.get(folder + hurt)
  if (!model) return
  const { at, turn } = model
  const holder = new T.Group()
  const root = clone(model.root)
  holder.add(root)
  const bones: Record<string, T.Bone> = {}
  root.traverse((o) => {
    if (o instanceof T.Bone) bones[o.name] = o
    if (o instanceof T.Mesh) {
      thin(o)
      // A station worker's suit: the same cut, faded to canvas.
      const mat = tinted(o.material as T.Material, undefined, 0, 0, 9e9, 0.6)
      const compile = mat.onBeforeCompile
      mat.onBeforeCompile = (shader, renderer) => {
        compile.call(mat, shader, renderer)
        shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>',
          'float worn=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.5,1.12,.7)*pow(worn,.8),.82);\n#include <roughnessmap_fragment>')
      }
      mat.customProgramCacheKey = () => 'casualty'
      o.material = mat
    }
  })
  const spin: Record<string, T.Quaternion> = {}
  // Head to the carrier's right, belly down, sagging at both ends.
  const lie = (roll: number, twist = 0) =>
    frame(v().set(-Math.cos(roll), -Math.sin(roll), 0), v().set(Math.sin(roll) * 1, -Math.cos(roll), twist), new T.Quaternion())
      .multiply(frame(v().set(0, 1, 0), v().set(0, 0, 1), new T.Quaternion()).invert())
  const hang = (from: string, to: string, x: number, y: number, z: number) =>
    carry(v().subVectors(at[to], at[from]), v().set(0, 0, 1), v().set(x, y, z), v().set(-1, -0.2, 0))
  Object.assign(spin, {
    Hips: lie(-0.42), Spine: lie(-0.14), Spine1: lie(0.12), Spine2: lie(0.34), Neck: lie(0.75, 0.2), Head: lie(1.05, 0.35),
    LeftUpLeg: hang('LeftUpLeg', 'LeftLeg', 0.62, -0.8, 0.1), LeftLeg: hang('LeftLeg', 'LeftFoot', 0.12, -1, 0.04),
    RightUpLeg: hang('RightUpLeg', 'RightLeg', 0.75, -0.66, -0.06), RightLeg: hang('RightLeg', 'RightFoot', 0.3, -1, -0.1),
    LeftArm: hang('LeftArm', 'LeftForeArm', -0.25, -1, 0.16), LeftForeArm: hang('LeftForeArm', 'LeftHand', 0.05, -1, 0.1),
    RightArm: hang('RightArm', 'RightForeArm', -0.1, -1, -0.14), RightForeArm: hang('RightForeArm', 'RightHand', 0.12, -1, -0.02),
  })
  // Parents come first in a skeleton, so anything unnamed goes with its parent.
  root.traverse((o) => {
    if (!(o instanceof T.Bone)) return
    const up = o.parent instanceof T.Bone ? o.parent.name : ''
    spin[o.name] ??= up ? spin[up] : new T.Quaternion()
    const world = spin[o.name].clone().multiply(turn[o.name])
    if (up) o.quaternion.copy(spin[up].clone().multiply(turn[up]).invert()).multiply(world)
    else {
      o.quaternion.copy(world)
      o.position.set(0.17, 0, 0)
    }
  })
  return holder
}

export function soldier(u: Unit, light: boolean) {
  const folder = light ? 'light/' : ''
  if (!files(u).every((f) => models.has(folder + f))) return
  const kit = kitOf(u)
  if (!kit.body) return machine(u)
  return u.body === 'drone' ? drone(u, kit, folder) : biped(u, kit, folder)
}
