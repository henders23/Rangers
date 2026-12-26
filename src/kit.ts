import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { siteUniforms, siteVertex, siteFragment, siteLight, siteFinish } from './deckLight.ts'

// The set the squad fights on: pieces modelled and painted in Blender by scripts/assets/kit.py, on two
// shared sheets, so a whole deck of them is a few dozen draw calls however much is standing on it.

// The optional single-file build supplies a table of embedded models.
declare const RANGERS_SOLDIERS: Record<string, string> | undefined
type Shape = { geometry: T.BufferGeometry; material: T.MeshStandardMaterial; shades: boolean }
const kits = new Map<boolean, Map<string, Shape>>()
const loading = new Set<boolean>()
const listeners = new Set<() => void>()
export const onKit = (fn: () => void) => listeners.add(fn)
export const kitReady = (light: boolean) => kits.has(light)

// Each corner says whose colour it takes. Red: 0 as painted, a half for the walls', 1 for the trim's. Green glows.
export const lampColor = { value: new T.Color(0xffb65a) }
const power = { value: 1 }
function painted(mat: T.MeshStandardMaterial) {
  mat.vertexColors = false
  mat.metalnessMap = mat.roughnessMap
  mat.roughnessMap = null
  mat.envMapIntensity = 0.8
  if (mat.normalMap) mat.normalScale.setScalar(0.8)
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, siteUniforms, { lampColor, power })
    shader.vertexShader = siteVertex(shader.vertexShader)
      .replace('#include <common>', '#include <common>\nattribute vec4 role, clad, trim;\nvarying vec3 vTint;\nvarying vec2 vGlow;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vTint=role.r<.25?vec3(1.):role.r<.75?clad.rgb:trim.rgb;
vGlow=vec2(role.g*trim.a,step(.75,role.r)*role.g);`)
    shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)))
      .replace('#include <common>', '#include <common>\nuniform vec3 lampColor;\nuniform float power;\nvarying vec3 vTint;\nvarying vec2 vGlow;')
      .replace('#include <map_fragment>', `#include <map_fragment>
vec4 finish=texture2D(metalnessMap,vMetalnessMapUv);
diffuseColor.rgb*=.66*mix(mix(vec3(1.),vTint,finish.r),lampColor,step(.5,vGlow.y));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(finish.g,.2,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=finish.b*.75;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vGlow.x*power;')
  }
  mat.customProgramCacheKey = () => 'kit'
  return mat
}
export function loadKit(light: boolean) {
  if (typeof document === 'undefined' || loading.has(light)) return
  loading.add(light)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const url = (sheet: string) => '/kit/' + (light ? 'light/' : '') + sheet + '.glb'
  Promise.all(['set', 'props'].map((sheet) => loader.loadAsync(typeof RANGERS_SOLDIERS === 'undefined' ? url(sheet) : RANGERS_SOLDIERS[url(sheet)])))
    .then((sheets) => {
      const kit = new Map<string, Shape>()
      for (const { scene } of sheets) {
        scene.updateMatrixWorld(true)
        let material: T.MeshStandardMaterial | undefined
        scene.traverse((o) => {
          if (!(o instanceof T.Mesh)) return
          if (!material) {
            material = painted(o.material as T.MeshStandardMaterial)
            for (const map of [material.map, material.metalnessMap, material.normalMap]) if (map) map.anisotropy = light ? 2 : 8
          }
          // Packed coordinates come with their own scale. Unpack them once, here.
          const g = o.geometry as T.BufferGeometry
          const at = new Float32Array(g.attributes.position.count * 3), p = new T.Vector3()
          for (let i = 0; i < g.attributes.position.count; i++) p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(at, i * 3)
          g.setAttribute('position', new T.BufferAttribute(at, 3))
          g.setAttribute('role', g.attributes.color)
          g.deleteAttribute('color')
          // The loader swaps the dots in a name for nothing, so ask the file.
          const name = (o.userData.name as string) ?? o.name
          kit.set(name, { geometry: g, material, shades: !/^(floor|cap|rim|proptrack|propdebris)/.test(name) })
        })
      }
      kits.set(light, kit)
      for (const fn of listeners) fn()
    })
    // The old boxes are still there. Nobody has to stop playing over the furniture.
    .catch(() => loading.delete(light))
}

type Put = { x: number; y: number; z: number; turn: number; clad: number; trim: number; glow: number; w: number; h: number; d: number; lean: number }
const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color()
// One arrangement of the kit. Nothing in it moves, so it's only written when the arrangement changes.
export class Dressing extends T.Group {
  private rows = new Map<string, Put[]>()
  private meshes = new Map<string, T.InstancedMesh>()
  private key = ''
  private light = false
  // Says whether the set has to be built again.
  begin(key: string, light: boolean) {
    if (light !== this.light) this.strip()
    this.light = light
    if (key === this.key) return false
    this.key = key
    this.rows.clear()
    return true
  }
  put(name: string, x: number, y: number, z: number, turn = 0, clad = 0xffffff, trim = 0xffffff, extra: Partial<Put> = {}) {
    let list = this.rows.get(name)
    if (!list) this.rows.set(name, (list = []))
    list.push({ x, y, z, turn, clad, trim, glow: 1, w: 1, h: 1, d: 1, lean: 0, ...extra })
  }
  end() {
    const kit = kits.get(this.light)!
    for (const mesh of this.meshes.values()) mesh.count = 0
    for (const [name, list] of this.rows) {
      const shape = kit.get(name.replace(/\./g, '')) ?? kit.get(name)
      if (!shape) continue
      let mesh = this.meshes.get(name)
      if (!mesh || mesh.instanceMatrix.count < list.length) {
        mesh?.removeFromParent()
        mesh?.dispose()
        const room = Math.ceil(list.length * 1.4) + 4
        const g = new T.BufferGeometry()
        g.setIndex(shape.geometry.index)
        for (const [k, a] of Object.entries(shape.geometry.attributes)) g.setAttribute(k, a)
        for (const k of ['clad', 'trim']) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(room * 4), 4))
        mesh = new T.InstancedMesh(g, shape.material, room)
        mesh.frustumCulled = false
        mesh.castShadow = shape.shades
        mesh.receiveShadow = true
        this.meshes.set(name, mesh)
        this.add(mesh)
      }
      const clad = mesh.geometry.attributes.clad as T.InstancedBufferAttribute, trim = mesh.geometry.attributes.trim as T.InstancedBufferAttribute
      list.forEach((r, i) => {
        q.setFromEuler(e.set(0, r.turn, r.lean, 'YXZ'))
        mesh.setMatrixAt(i, m.compose(new T.Vector3(r.x, r.y, r.z), q, new T.Vector3(r.w, r.h, r.d)))
        c.setHex(r.clad)
        clad.setXYZW(i, c.r, c.g, c.b, 1)
        c.setHex(r.trim)
        trim.setXYZW(i, c.r, c.g, c.b, r.glow)
      })
      mesh.count = list.length
      mesh.instanceMatrix.needsUpdate = clad.needsUpdate = trim.needsUpdate = true
    }
    for (const mesh of this.meshes.values()) mesh.visible = mesh.count > 0
  }
  private strip() {
    for (const mesh of this.meshes.values()) {
      mesh.removeFromParent()
      mesh.dispose()
    }
    this.meshes.clear()
    this.key = ''
  }
}
