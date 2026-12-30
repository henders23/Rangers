import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { siteUniforms, siteVertex, siteFragment, siteLight, siteFinish } from './deckLight.ts'

// Everybody who isn't a soldier: prisoners, shoppers, the ones you came for. Dressed by scripts/assets/people.py
// on one shared sheet. Each is put in a pose once, when somebody first needs them, and after that costs what a crate does.
declare const RANGERS_SOLDIERS: Record<string, string> | undefined
export const inside = ['lag', 'boxer', 'kid', 'bruiser', 'grey', 'welder'] as const
export const folk = ['docker', 'pilot', 'elder', 'trader', 'clerk', 'broker', 'keeper'] as const
export type Look = (typeof inside)[number] | (typeof folk)[number] | 'sergeant'
// How big people come out next to the squad.
export const adult = 0.66
// Nobody out here owns anything new.
const dyes = [0xf0f0f0, 0xe0b868, 0x86b4c8, 0xe08a62, 0x9cc080]
export const dyeOf = (look: Look, n: number) => look === 'keeper' ? [0x6f8f98, 0xa05a48, 0x8a8450][n % 3] : dyes[n % 5]
type Three = [number, number, number]
// Turns are for the joint and everything after it. Limbs are the way they point: out to their left, up, and forwards.
type Pose = {
  hips?: Three; spine?: Three; chest?: Three; neck?: Three; head?: Three
  arms: [Three, Three, Three, Three]
  legs: [Three, Three, Three, Three]
  // How far the hands are closed, and any turn of the wrist.
  grip?: [number, number]; hands?: [Three, Three]
  // Toes up or down.
  feet?: [number, number]
}
const straight: Pose['legs'] = [[0.1, -1, 0.02], [0.05, -1, -0.06], [-0.1, -1, 0.02], [-0.05, -1, -0.06]]
export const poses = {
  // Weight on one leg, waiting to be told.
  stand: { hips: [0, 0.1, 0.05], spine: [0.02, 0, -0.05], chest: [0.05, -0.05, -0.02], neck: [0.05, 0, 0], head: [0, -0.12, 0], arms: [[0.3, -1, -0.05], [0.12, -1, 0.28], [-0.3, -1, 0.02], [-0.1, -1, 0.3]], legs: [[0.05, -1, 0.02], [0.02, -1, -0.03], [-0.2, -1, 0.14], [-0.06, -1, -0.14]], grip: [0.5, 0.5] },
  fold: { hips: [0, -0.1, -0.03], spine: [-0.03, 0, 0.03], chest: [0.02, 0, 0], head: [0.05, 0.2, 0.04], arms: [[0.42, -1, 0.22], [-1, 0.12, 0.62], [-0.42, -1, 0.3], [1, 0.3, 0.5]], legs: [[0.18, -1, 0.05], [0.05, -1, -0.05], [-0.06, -1, 0], [-0.02, -1, -0.05]], grip: [0.6, 0.5] },
  talk: { hips: [0, 0.15, 0.03], chest: [0.05, 0.1, 0], head: [-0.05, 0.1, 0.06], arms: [[0.35, -1, 0.1], [0.35, 0.25, 1], [-0.3, -1, -0.05], [0.1, -0.75, 0.7]], legs: [[0.12, -1, 0.12], [0.05, -1, -0.1], [-0.12, -1, -0.02], [-0.06, -1, -0.12]], grip: [0.25, 0.9], hands: [[0, 0, -0.9], [0, 0, 0]] },
  // Hands round the bars, about a third of a metre in front.
  bars: { spine: [0.06, 0, 0], chest: [0.06, 0, 0], neck: [0.06, 0, 0], head: [-0.04, 0.12, 0.05], arms: [[0.35, -1, 0.12], [-0.12, 0.72, 0.8], [-0.35, -1, 0.12], [0.12, 0.72, 0.8]], legs: [[0.12, -1, 0.1], [0.04, -1, -0.1], [-0.12, -1, -0.06], [-0.05, -1, -0.16]], grip: [1.5, 1.5] },
  lean: { hips: [0.05, 0.2, 0.06], spine: [0.08, 0, -0.05], chest: [0.12, -0.1, 0], neck: [0.12, 0, 0], head: [0.08, -0.25, 0.1], arms: [[0.5, 0.15, 0.6], [-0.35, 0.8, 0.5], [-0.3, -1, 0.35], [0.2, -0.45, 1]], legs: [[0.06, -1, 0], [0.02, -1, -0.1], [-0.2, -1, 0.2], [0.05, -1, -0.25]], grip: [1.5, 1.4] },
  // On the edge of a bunk, elbows on knees.
  sit: { hips: [0.1, 0, 0], spine: [0.28, 0, 0], chest: [0.3, 0, 0], neck: [0.1, 0, 0], head: [0.05, 0.1, 0], arms: [[0.3, -1, 0.55], [-0.38, -0.5, 1], [-0.3, -1, 0.55], [0.38, -0.5, 1]], legs: [[0.25, -0.05, 1], [0.04, -1, -0.05], [-0.28, -0.05, 1], [-0.06, -1, 0.1]], grip: [0.8, 0.8] },
  walk: { hips: [0.04, 0.12, 0], spine: [0.05, -0.1, 0], chest: [0.05, -0.12, 0], head: [-0.05, 0.08, 0], arms: [[0.2, -1, -0.42], [0.05, -1, 0.05], [-0.2, -1, 0.35], [0.05, -0.8, 0.65]], legs: [[0.06, -1, 0.42], [0.03, -1, 0.12], [-0.06, -1, -0.12], [-0.03, -0.85, -0.6]], grip: [0.7, 0.7], feet: [-0.15, 0.5] },
  stride: { hips: [0.06, -0.12, 0], spine: [0.08, 0.1, 0], chest: [0.08, 0.12, 0], head: [-0.05, -0.15, 0], arms: [[0.2, -1, 0.35], [-0.05, -0.75, 0.7], [-0.2, -1, -0.42], [-0.05, -1, 0.05]], legs: [[0.06, -1, -0.12], [0.03, -0.85, -0.6], [-0.06, -1, 0.42], [-0.03, -1, 0.12]], grip: [0.7, 0.7], feet: [0.5, -0.15] },
  // Hands on the head, the way they've been told to.
  yield: { spine: [0.05, 0, 0], neck: [0.15, 0, 0], head: [0.12, 0, 0], arms: [[1, 0.35, 0.15], [-0.85, 0.42, -0.2], [-1, 0.35, 0.15], [0.85, 0.42, -0.2]], legs: straight, grip: [0.6, 0.6] },
  // Wrists together behind them.
  bound: { hips: [0, 0.08, 0.03], spine: [0.1, 0, 0], chest: [0.12, 0, 0], neck: [0.1, 0, 0], head: [0.05, 0.2, 0], arms: [[0.3, -1, -0.35], [-0.5, -0.8, -0.35], [-0.3, -1, -0.35], [0.5, -0.8, -0.35]], legs: straight, grip: [0.8, 0.8] },
  // Down, on their back, holding where it went in.
  lie: { hips: [-1.52, 0, 0.1], spine: [0.05, 0, 0.05], chest: [0.08, 0, 0], head: [0.1, 0.5, 0], arms: [[0.8, -0.05, 0.6], [-0.8, 0.45, 0.35], [-0.95, -0.1, -0.1], [-0.3, 0.02, 0.9]], legs: [[0.25, 0, 1], [0.1, -0.05, 1], [-0.35, 0.7, 0.8], [-0.1, -0.85, 0.5]], grip: [0.8, 0.5] },
  // Down behind something with an arm over their head.
  duck: { hips: [0.5, 0, 0], spine: [0.4, 0, 0], chest: [0.35, 0, 0], neck: [0.2, 0, 0], head: [0.3, 0, 0], arms: [[0.7, 0.1, 0.8], [-0.7, 0.75, 0.05], [-0.5, -0.3, 0.9], [0.6, 0.7, -0.1]], legs: [[0.3, 0.1, 1], [0.05, -1, -0.45], [-0.3, -0.75, 0.75], [-0.05, -0.25, -1]], grip: [0.6, 0.6], feet: [0, 0.9] },
} satisfies Record<string, Pose>
export type Stance = keyof typeof poses

type Body = { at: Float32Array; normal: Float32Array; uv: T.BufferAttribute; role: T.BufferAttribute; bone: Uint8Array; weight: Float32Array; index: T.BufferAttribute; lists: number[]; joints: T.Vector3[] }
type Sheet = { people: Map<string, Body>; joints: [string, number][]; material: T.MeshStandardMaterial; posed: Map<string, T.BufferGeometry> }
const sheets = new Map<boolean, Sheet>(), loading = new Set<boolean>(), listeners = new Set<() => void>()
const waiting = new Set<Crowd>()
export const onPeople = (fn: () => void) => listeners.add(fn)
export const peopleReady = (light: boolean) => sheets.has(light)
// Breathing. Nobody stands as still as a statue.
const clock = { value: 0 }

function dressed(was: T.MeshStandardMaterial) {
  const mat = new T.MeshStandardMaterial({ map: was.map, roughness: 0.82, metalness: 0, alphaTest: 0.45, side: T.DoubleSide, envMapIntensity: 0.8 })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, siteUniforms, { clock })
    shader.vertexShader = siteVertex(shader.vertexShader)
      .replace('#include <common>', '#include <common>\nattribute vec4 role, cloth;\nuniform float clock;\nvarying vec3 vCloth;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vCloth=mix(vec3(1.),cloth.rgb,role.r);
float up=max(0.,position.y-.12);
transformed.x+=sin(clock*.8+cloth.a)*.009*up*up;
transformed.z+=sin(clock*1.7+cloth.a*1.7)*.006*up;`)
    shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)))
      .replace('#include <common>', '#include <common>\nvarying vec3 vCloth;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=.74*vCloth;')
  }
  mat.customProgramCacheKey = () => 'people'
  return mat
}

export function loadPeople(light: boolean) {
  if (typeof document === 'undefined' || loading.has(light)) return
  loading.add(light)
  const url = '/kit/' + (light ? 'light/' : '') + 'people.glb'
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(typeof RANGERS_SOLDIERS === 'undefined' ? url : RANGERS_SOLDIERS[url]).then(({ scene }) => {
    scene.updateMatrixWorld(true)
    const people = new Map<string, Body>(), p = new T.Vector3()
    let material: T.MeshStandardMaterial | undefined
    scene.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      material ??= dressed(o.material as T.MeshStandardMaterial)
      const g = o.geometry as T.BufferGeometry, n = g.attributes.position.count
      const at = new Float32Array(n * 3), normal = new Float32Array(n * 3), bone = new Uint8Array(n * 4), weight = new Float32Array(n * 4)
      for (let i = 0; i < n; i++) {
        p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(at, i * 3)
        p.fromBufferAttribute(g.attributes.normal, i).toArray(normal, i * 3)
        for (let k = 0; k < 4; k++) bone[i * 4 + k] = g.attributes.skinIndex.getComponent(i, k), weight[i * 4 + k] = g.attributes.skinWeight.getComponent(i, k)
      }
      const about = o.userData as { name: string; joints: Three[]; lists: number[] }
      people.set(about.name, { at, normal, bone, weight, uv: g.attributes.uv as T.BufferAttribute, role: g.attributes.color as T.BufferAttribute, index: g.index!, lists: about.lists, joints: about.joints.map((j) => new T.Vector3(...j)) })
    })
    if (material!.map) material!.map.anisotropy = light ? 2 : 8
    sheets.set(light, { people, joints: scene.userData.joints, material: material!, posed: new Map() })
    for (const c of waiting) c.end()
    waiting.clear()
    for (const fn of listeners) fn()
  }).catch(() => loading.delete(light))
}

const v = () => new T.Vector3(), turned = (e: Three) => new T.Quaternion().setFromEuler(new T.Euler(...e, 'YXZ'))
// Which way every joint faces, and where it's got to.
function bend(sheet: Sheet, body: Body, pose: Pose) {
  const id = (name: string) => sheet.joints.findIndex(([n]) => n === name), rest = body.joints
  const turn: T.Quaternion[] = [], at: T.Vector3[] = []
  const limbs: Record<string, [Three, string]> = {}
  for (const [i, s] of ['L', 'R'].entries()) Object.assign(limbs, { ['arm' + s]: [pose.arms[i * 2], 'fore' + s], ['fore' + s]: [pose.arms[i * 2 + 1], 'hand' + s], ['thigh' + s]: [pose.legs[i * 2], 'shin' + s], ['shin' + s]: [pose.legs[i * 2 + 1], 'foot' + s] })
  sheet.joints.forEach(([name, up], i) => {
    const side = name.endsWith('R') ? 1 : 0, bare = name.replace(/[LR]$/, ''), parent = up < 0 ? new T.Quaternion() : turn[up]
    const q = parent.clone()
    if (limbs[name]) {
      const [to, next] = limbs[name], now = v().subVectors(rest[id(next)], rest[i]).applyQuaternion(parent).normalize()
      q.premultiply(new T.Quaternion().setFromUnitVectors(now, v().set(...to).normalize()))
    } else if (bare === 'grip' || bare === 'curl' || bare === 'thumb') {
      const hand = rest[id('hand' + 'LR'[side])], along = v().subVectors(rest[id('grip' + 'LR'[side])], hand).normalize()
      const over = v().subVectors(rest[id('thumb' + 'LR'[side])], hand).projectOnPlane(along).normalize()
      const shut = pose.grip?.[side] ?? 0.4
      q.multiply(bare === 'thumb' ? new T.Quaternion().setFromAxisAngle(along, (side ? -1 : 1) * shut * 0.35) : new T.Quaternion().setFromAxisAngle(over, (side ? 1 : -1) * shut * (bare === 'curl' ? 1.1 : 0.75)))
    } else if (bare === 'hand' && pose.hands) q.multiply(turned(pose.hands[side]))
    else if (bare === 'foot') {
      // Feet stay flat, and point where the leg does.
      const knee = v().set(...pose.legs[side * 2]).setY(0), flat = Math.abs(pose.hips?.[0] ?? 0) < 1.2
      if (flat) q.copy(turned([pose.feet?.[side] ?? 0, Math.max(-0.5, Math.min(0.5, knee.x * 0.9)), 0]))
    } else if (name in pose) q.multiply(turned((pose as unknown as Record<string, Three>)[name]))
    turn.push(q)
    at.push(up < 0 ? rest[i].clone() : v().subVectors(rest[i], rest[up]).applyQuaternion(turn[up]).add(at[up]))
  })
  return { turn, at }
}
function posed(sheet: Sheet, look: string, stance: Stance) {
  const key = look + ' ' + stance
  let g = sheet.posed.get(key)
  if (g) return g
  const body = sheet.people.get(look)!, { turn, at } = bend(sheet, body, poses[stance]), n = body.at.length / 3
  const place = new Float32Array(n * 3), normal = new Float32Array(n * 3), p = v(), q = v(), sum = v(), way = v()
  let low = 9
  for (let i = 0; i < n; i++) {
    sum.set(0, 0, 0), way.set(0, 0, 0)
    for (let k = 0; k < 4; k++) {
      const w = body.weight[i * 4 + k], b = body.bone[i * 4 + k]
      if (!w) continue
      sum.addScaledVector(p.fromArray(body.at, i * 3).sub(body.joints[b]).applyQuaternion(turn[b]).add(at[b]), w)
      way.addScaledVector(q.fromArray(body.normal, i * 3).applyQuaternion(turn[b]), w)
    }
    sum.toArray(place, i * 3)
    way.normalize().toArray(normal, i * 3)
    low = Math.min(low, sum.y)
  }
  for (let i = 0; i < n; i++) place[i * 3 + 1] -= low
  g = new T.BufferGeometry()
  g.setIndex(body.index)
  g.setAttribute('position', new T.BufferAttribute(place, 3))
  g.setAttribute('normal', new T.BufferAttribute(normal, 3))
  g.setAttribute('uv', body.uv)
  g.setAttribute('role', body.role)
  g.userData.lists = body.lists
  sheet.posed.set(key, g)
  return g
}

type Put = { look: Look; pose: Stance; x: number; y: number; z: number; turn: number; cloth: number; size: number; phase: number }
const m = new T.Matrix4(), c = new T.Color(), here = v()
// How many pixels tall a metre has to be before anybody notices the small print.
const near = 260
// One lot of people. They're only written when somebody moves.
export class Crowd extends T.Group {
  private rows = new Map<string, Put[]>()
  private meshes = new Map<string, T.InstancedMesh>()
  private light = false
  private far: boolean
  private key?: string
  // Far: a face in a crowd, never looked at up close.
  constructor(far = false) {
    super()
    this.far = far
  }
  // Says whether they have to be placed again.
  begin(light: boolean, key?: string) {
    if (light !== this.light) this.strip()
    this.light = light
    loadPeople(light)
    if (key !== undefined && key === this.key) return false
    this.key = key
    this.rows.clear()
    return true
  }
  put(look: Look, pose: Stance, x: number, y: number, z: number, turn = 0, cloth = 0xffffff, size = 1) {
    const id = look + ' ' + pose
    let list = this.rows.get(id)
    if (!list) this.rows.set(id, (list = []))
    list.push({ look, pose, x, y, z, turn, cloth, size, phase: (x * 7.3 + z * 3.1) % 6.3 })
  }
  end() {
    const sheet = sheets.get(this.light)
    if (!sheet) return void waiting.add(this)
    for (const mesh of this.meshes.values()) mesh.count = 0
    for (const [id, list] of this.rows) {
      let mesh = this.meshes.get(id)
      if (!mesh || mesh.instanceMatrix.count < list.length) {
        mesh?.removeFromParent()
        mesh?.dispose()
        const shape = posed(sheet, list[0].look, list[0].pose), g = new T.BufferGeometry(), lists = shape.userData.lists as number[], room = list.length + 2
        g.setIndex(shape.index)
        for (const [k, a] of Object.entries(shape.attributes)) g.setAttribute(k, a)
        g.setAttribute('cloth', new T.InstancedBufferAttribute(new Float32Array(room * 4), 4))
        const show = (n: number) => g.setDrawRange(lists.slice(0, n).reduce((a, b) => a + b, 0), lists[n])
        show(this.far ? 2 : 1)
        mesh = new T.InstancedMesh(g, sheet.material, room)
        mesh.frustumCulled = false
        mesh.castShadow = !this.far
        mesh.receiveShadow = true
        const own = mesh
        mesh.onBeforeRender = (renderer, _, camera) => {
          clock.value = performance.now() / 1000
          if (this.far) return
          const p = camera.projectionMatrix.elements
          own.getMatrixAt(0, m)
          const away = -here.setFromMatrixPosition(m).applyMatrix4(own.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
          show((renderer.domElement.height / 2) * p[5] / (p[15] ? 1 : Math.max(0.1, away)) > near ? 0 : 1)
        }
        this.meshes.set(id, mesh)
        this.add(mesh)
      }
      const cloth = mesh.geometry.attributes.cloth as T.InstancedBufferAttribute
      list.forEach((r, i) => {
        mesh.setMatrixAt(i, m.makeRotationY(r.turn).scale(here.setScalar(r.size)).setPosition(r.x, r.y, r.z))
        c.setHex(r.cloth)
        // What they wear on the Rim is dark enough before the lights go out.
        if (r.look !== 'keeper' && (folk as readonly string[]).includes(r.look)) c.multiplyScalar(1.3)
        cloth.setXYZW(i, c.r, c.g, c.b, r.phase)
      })
      mesh.count = list.length
      mesh.instanceMatrix.needsUpdate = cloth.needsUpdate = true
    }
    for (const mesh of this.meshes.values()) mesh.visible = mesh.count > 0
  }
  private strip() {
    for (const mesh of this.meshes.values()) mesh.removeFromParent(), mesh.dispose()
    this.meshes.clear()
    this.key = undefined
  }
}
