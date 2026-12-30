import { surfaces, weathered } from './surfaces.ts'
import { rigId } from './opposition.ts'
import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { paints, visors } from './training.ts'
import type { Unit } from './tactics.ts'
import { bodyScale, bone, legPose, smooth, weapons, reloadCycle, collapse } from './soldierMotion.ts'
import type { pose } from './playback.ts'
import { casualty, soldier, suits } from './soldier.ts'

// A chipped, layered stone. Shared by every scree slope and ridge.
function boulder() {
  const rough = new T.IcosahedronGeometry(0.5, 4)
  rough.deleteAttribute('normal')
  rough.deleteAttribute('uv')
  const shape = mergeVertices(rough)
  const at = shape.attributes.position, p = new T.Vector3()
  for (let i = 0; i < at.count; i++) {
    p.fromBufferAttribute(at, i)
    const wave = (k: number, s: number) => Math.sin(p.x * k + s) * Math.sin(p.y * k * 1.3 + s * 2) * Math.sin(p.z * k * 0.9 + s * 3)
    const strata = Math.round((p.y + 0.06 * Math.sin(p.x * 9)) * 9) / 9 - p.y
    const r = 1 + 0.42 * wave(5, 1) + 0.24 * wave(11, 4) + 0.12 * wave(23, 2)
    p.multiplyScalar(r)
    p.y += strata * 0.45
    at.setXYZ(i, p.x, p.y, p.z)
  }
  shape.computeVertexNormals()
  shape.setAttribute('uv', new T.BufferAttribute(new Float32Array(at.count * 2), 2))
  return shape
}
const geometries = {
  stencil: new T.PlaneGeometry().rotateX(-Math.PI / 2),
  plating: new T.BoxGeometry(),
  earth: new RoundedBoxGeometry(1, 1, 1, 1, 0.06),
  pool: new T.PlaneGeometry().rotateX(-Math.PI / 2),
  contact: new T.PlaneGeometry().rotateX(-Math.PI / 2),
  rock: boulder(),
  block: new T.BoxGeometry(),
  armor: new RoundedBoxGeometry(1, 1, 1, 1, 0.15),
  dome: new T.SphereGeometry(0.5, 12, 8),
  drum: new T.CylinderGeometry(0.5, 0.5, 1, 20),
  hoop: new T.RingGeometry(0.465, 0.5, 40).rotateX(-Math.PI / 2),
  light: new T.BoxGeometry(),
}
const metal = weathered(new T.MeshStandardMaterial({ metalness: 0.36, roughness: 0.66 }))
export const ground = weathered(new T.MeshStandardMaterial({ metalness: 0, roughness: 0.96 }), 1.2)
const lamp = new T.MeshBasicMaterial()
const black = 0x09111d
const graphite = 0x263342
const steel = 0x728399
const porcelain = 0xc4d5de
const cyan = 0x62ebff
const red = 0xff3826
type Form = keyof typeof geometries
type Joint = T.Object3D
const paint = new T.Color()

// Keep the joint hierarchy for animation, but submit all pieces of a given
// shape in one draw call. Static scenery and moving figures use separate sets.
export class Parts {
  readonly group = new T.Group()
  readonly root = new T.Group()
  private batches = new Map<Form, { mesh: T.InstancedMesh; parts: Joint[] }>()
  private capacity: number
  private models: T.Object3D[] = []
  light = false
  constructor(capacity: number) {
    this.capacity = capacity
  }
  // Skinned models render beside the instanced pieces.
  attach(model: T.Object3D) {
    this.models.push(model)
    this.group.add(model)
  }
  reset() {
    this.root.clear()
    for (const model of this.models.splice(0)) {
      model.removeFromParent()
      model.traverse((o) => {
        if (o instanceof T.Mesh) (o.material as T.Material).dispose()
        if (o instanceof T.SkinnedMesh) o.skeleton.dispose()
      })
    }
    for (const { parts } of this.batches.values()) parts.length = 0
  }
  add(
    parent: Joint,
    form: Form,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
  ) {
    let batch = this.batches.get(form)
    if (!batch) {
      const mesh = new T.InstancedMesh(
        geometries[form],
        form === 'light' || form === 'hoop' ? lamp : form === 'armor' ? surfaces.shell :
          form === 'earth' || form === 'rock' ? ground : form === 'stencil' || form === 'plating' || form === 'pool' || form === 'contact' ? surfaces[form] : metal,
        this.capacity,
      )
      mesh.frustumCulled = false
      mesh.castShadow = mesh.material !== lamp && !mesh.material.transparent
      mesh.receiveShadow = mesh.castShadow
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      batch = { mesh, parts: [] }
      this.group.add(mesh)
      this.batches.set(form, batch)
    }
    const piece = joint(parent, x, y, z)
    piece.scale.set(w, h, d)
    // A crowded deck loses a buckle, not the picture.
    if (batch.parts.length >= this.capacity) return piece
    const index = batch.parts.push(piece) - 1
    batch.mesh.setColorAt(index, paint.setHex(tint))
    return piece
  }
  update(colors = false) {
    this.root.updateMatrixWorld(true)
    for (const { parts, mesh } of this.batches.values()) {
      mesh.count = parts.length
      parts.forEach((p, i) => mesh.setMatrixAt(i, p.matrixWorld))
      mesh.instanceMatrix.needsUpdate = true
      if (colors && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
}
export function joint(parent: Joint, x = 0, y = 0, z = 0) {
  const part = new T.Group()
  part.position.set(x, y, z)
  parent.add(part)
  return part
}
const optics = [cyan, 0x55ffea, 0x35ffba, 0xffdf64, 0xfe91fc, 0xff9c28, 0xffb060, 0xf0e080, 0xffffff, 0x9fe0ff, 0x80ffd8, 0xffa830]
const sides = [-1, 1]
type Pose = ReturnType<typeof pose>

// Solve in chest space. The wrist follows a grip on the animated weapon,
// and a pole vector keeps the bend of the elbow down and out from the ribs.
function arm(b: Parts, chest: Joint, s: number, heavy: boolean, plated: boolean,
  suit: number, glass: number, model: number) {
  const add = b.add.bind(b)
  const shoulder = joint(chest, s * 0.198, 0.173, 0.008)
  const upper = joint(chest), fore = joint(chest), hand = joint(chest)
  const edge = heavy || plated ? 0.107 : 0.085
  add(shoulder, 'dome', 0, -0.024, 0, 0.16, 0.167, 0.168, black)
  add(shoulder, 'armor', 0, 0.018, 0, edge * 1.85, 0.128, 0.178, suit)
  add(shoulder, 'armor', s * 0.021, 0.062, 0, edge * 1.84, 0.066, 0.192, plated ? porcelain : suit)
  add(shoulder, 'block', s * 0.031, 0.096, 0, 0.033, 0.006, 0.149, porcelain)
  add(shoulder, 'armor', s * edge, 0.018, 0, 0.023, 0.08, 0.133, graphite)
  for (let n = 0; n <= model % 3; n++)
    add(shoulder, 'block', s * (edge + 0.013), 0.019, -0.035 + n * 0.032,
      0.008, 0.046, 0.016, porcelain).rotation.x = 0.32
  // Segment meshes span local Y, scaled to the two endpoints at playback.
  add(upper, 'drum', 0, 0, 0, 0.109, 1, 0.109, graphite)
  add(upper, 'armor', 0, 0.092, 0, 0.118, 0.45, 0.119, suit)
  add(upper, 'drum', 0, -0.227, 0, 0.122, 0.103, 0.122, black)
  add(fore, 'dome', 0, -0.48, 0, 0.133, 0.59, 0.133, graphite)
  add(fore, 'drum', 0, -0.475, 0, 0.086, 0.66, 0.086, steel)
  add(fore, 'drum', 0, 0, 0, 0.1, 0.98, 0.1, black)
  add(fore, 'armor', 0, -0.04, 0, heavy ? 0.143 : 0.12, 0.64, 0.121, suit)
  add(fore, 'drum', 0, 0.191, 0, 0.128, 0.08, 0.128, steel)
  add(fore, 'light', 0, 0.051, 0, 0.124, 0.053, 0.124, glass)
  add(hand, 'armor', 0, 0, 0, 0.088, 0.086, 0.106, black)
  add(hand, 'armor', s * 0.034, 0.005, 0, 0.029, 0.066, 0.089, graphite)
  for (let n = -1; n <= 1; n++)
    add(hand, 'armor', -s * 0.021, n * 0.024, 0.041, 0.075, 0.021, 0.035, steel)
  add(hand, 'armor', -s * 0.042, 0.031, -0.009, 0.029, 0.046, 0.062, black)
  const axis = new T.Vector3(0, 1, 0), delta = new T.Vector3()
  const direction = new T.Vector3(), pole = new T.Vector3(), elbow = new T.Vector3()
  function connect(link: Joint, a: T.Vector3, z: T.Vector3) {
    link.position.lerpVectors(a, z, 0.5)
    link.scale.y = delta.subVectors(z, a).length()
    link.quaternion.setFromUnitVectors(axis, delta.normalize())
  }
  return (aim: Joint, weapon: Joint, magazine: Joint, reload: ReturnType<typeof reloadCycle>) => {
    const wrist = hand.position
    if (s > 0) wrist.set(0.004, -0.079, -0.047)
    else {
      wrist.set(-0.039, -0.065, 0.117)
      wrist.lerp(delta.set(-0.041, -0.033, 0.005).add(magazine.position), reload.hold)
    }
    wrist.applyQuaternion(weapon.quaternion).add(weapon.position)
    wrist.applyQuaternion(aim.quaternion).add(aim.position)
    hand.quaternion.copy(aim.quaternion).multiply(weapon.quaternion)
    const origin = shoulder.position
    const half = direction.subVectors(wrist, origin).length() / 2
    direction.normalize()
    pole.set(s * 0.53, -1, -0.32)
    pole.addScaledVector(direction, -pole.dot(direction)).normalize()
    elbow.lerpVectors(origin, wrist, 0.5).addScaledVector(pole, Math.sqrt(Math.max(0, 0.224 ** 2 - half ** 2)))
    shoulder.rotation.z = s * (0.1 + 0.8 * Math.abs(elbow.x - origin.x))
    connect(upper, origin, elbow)
    connect(fore, elbow, wrist)
  }
}

function ranger(b: Parts, root: Joint, u: Unit) {
  const add = b.add.bind(b)
  const model = rigId(u)
  const robot = [3, 5, 8, 11].includes(model),
    veyri = [1, 4, 7].includes(model)
  const suit = u.hostile ? (veyri ? 0x773ab4 : 0xb42629) : paints[u.paint][1] || suits[model],
    glass = u.hostile ? (veyri ? 0x76ffec : 0xff982c) : visors[u.visor][1] || optics[model],
    heavy = [3, 5, 8, 10, 11].includes(model)
  const plated = u.gear === 1 || u.gear === 6
  const hip = joint(root, 0, 0.45, 0)
  const legs = sides.map((s) => {
    const thigh = joint(hip, s * 0.086, 0, 0)
    const knee = joint(thigh, 0, -bone, 0)
    const ankle = joint(knee, 0, -bone, 0)
    add(thigh, 'armor', 0, -0.10, 0, 0.126, 0.207, 0.14, graphite)
    add(thigh, 'armor', s * 0.051, -0.10, 0.018, 0.056, 0.13, 0.135, suit)
    add(thigh, 'block', s * 0.08, -0.077, 0.02, 0.008, 0.018, 0.094, porcelain)
    add(knee, 'drum', 0, 0, 0, 0.105, 0.137, 0.105, steel).rotation.z = Math.PI / 2
    add(knee, 'armor', 0, -0.106, 0, 0.112, 0.191, 0.119, graphite)
    add(knee, 'armor', 0, -0.013, 0.059, 0.132, 0.114, 0.088, suit).rotation.x = 0.18
    add(knee, 'armor', 0, -0.103, 0.058, 0.096, 0.101, 0.043, plated ? porcelain : steel)
    for (const y of [-0.086, -0.118]) add(knee, 'block', 0, y, 0.081, 0.063, 0.009, 0.008, black)
    add(ankle, 'armor', 0, 0, 0.028, 0.14, 0.097, 0.199, graphite)
    add(ankle, 'block', 0, -0.047, 0.028, 0.144, 0.028, 0.206, black)
    add(ankle, 'armor', 0, 0.008, 0.097, 0.141, 0.061, 0.074, suit)
    if (u.gear === 3) {
      add(ankle, 'drum', 0, 0.019, -0.077, 0.079, 0.086, 0.079, steel)
      add(ankle, 'light', 0, -0.019, -0.077, 0.065, 0.014, 0.065, glass)
    }
    return { thigh, knee, ankle, s }
  })
  add(hip, 'armor', 0, 0, 0, 0.275, 0.14, 0.19, black)
  for (let i = -2; i <= 2; i++)
    add(hip, 'block', i * 0.056, 0.035, 0.091, 0.05, 0.076, 0.055, i === 0 ? steel : graphite)
  const chest = joint(hip, 0, 0.065, 0)
  chest.scale.x = heavy ? 1.13 : veyri ? 0.92 : 1
  add(chest, 'armor', 0, 0.106, 0, 0.303, 0.228, 0.209, graphite)
  add(chest, 'armor', 0, 0.15, 0.031, 0.342, 0.15, 0.211, suit)
  add(chest, 'armor', 0, 0.084, 0.105, 0.197, 0.09, 0.075, steel)
  add(chest, 'light', 0, 0.154, 0.142, 0.128, 0.026, 0.014, glass)
  add(chest, 'armor', 0, 0.145, -0.127, 0.228, 0.257, 0.118, black)
  for (const s of sides) {
    add(chest, 'drum', s * 0.091, 0.148, -0.157, 0.075, 0.242, 0.075, suit)
    add(chest, 'light', s * 0.091, 0.275, -0.157, 0.05, 0.009, 0.05, glass)
  }
  // Split cuirass, utility webbing and vented power pack.
  for (const s of sides) {
    const plate = joint(chest, s * 0.086, 0.167, 0.117)
    plate.rotation.z = -s * 0.19
    add(plate, 'armor', 0, 0, 0, 0.14, 0.083, 0.054, plated ? porcelain : suit)
    add(plate, 'block', 0, 0.025, 0.027, 0.089, 0.009, 0.006, steel)
    add(chest, 'armor', s * 0.119, 0.094, -0.098, 0.043, 0.177, 0.055, suit)
    add(hip, 'armor', s * 0.139, 0.012, -0.02, 0.064, 0.108, 0.109, graphite)
    add(hip, 'block', s * 0.168, 0.038, -0.02, 0.012, 0.029, 0.099, steel)
    if (plated) add(chest, 'armor', s * 0.153, 0.08, 0.04, 0.052, 0.13, 0.131, porcelain)
  }
  for (const y of [0.068, 0.094, 0.212, 0.238])
    add(chest, 'block', 0, y, -0.191, 0.123, 0.013, 0.018, steel)
  if (model !== 2) add(chest, 'light', 0, 0.154, -0.19, 0.081, 0.014, 0.016, glass)
  if (model === 3) {
    add(chest, 'light', 0, 0.154, -0.19, 0.114, 0.032, 0.01, 0x00ff9d)
    add(chest, 'light', 0, 0.154, -0.19, 0.032, 0.114, 0.01, 0x00ff9d)
  }
  if (model === 1 || model === 5) {
    add(chest, 'drum', -0.157, 0.297, -0.103, 0.017, 0.244, 0.017, graphite)
    add(chest, 'light', -0.157, 0.423, -0.103, 0.022, 0.033, 0.022, glass)
  }
  if (u.gear === 6) {
    add(chest, 'armor', 0, 0.174, 0.121, 0.355, 0.127, 0.08, suit)
    add(chest, 'light', 0, 0.174, 0.163, 0.14, 0.015, 0.012, glass)
    for (const s of sides)
      add(hip, 'armor', s * 0.144, -0.04, 0.026, 0.106, 0.181, 0.18, suit)
  }
  // Collar, segmented shoulder guards and high-visibility squad markings.
  for (const s of sides) {
    const collar = joint(chest, s * 0.125, 0.235, -0.006)
    collar.rotation.z = -s * 0.23
    add(collar, 'armor', 0, 0, 0, 0.071, 0.085, 0.207, graphite)
    add(collar, 'block', 0, 0.045, 0.02, 0.064, 0.008, 0.136, steel)
    add(collar, 'light', 0, 0.024, 0.104, 0.045, 0.008, 0.012, glass)
    for (const x of [0.028, 0.086]) {
      add(chest, 'block', s * x, 0.074, 0.149, 0.043, 0.053, 0.026, graphite)
      add(chest, 'block', s * x, 0.084, 0.164, 0.043, 0.01, 0.008, steel)
    }
  }
  const head = joint(chest, 0, 0.326, 0.031)
  head.scale.set(0.87, 0.93, 0.91)
  add(head, 'drum', 0, -0.104, 0, 0.172, 0.07, 0.172, black)
  add(head, robot ? 'armor' : 'dome', 0, 0, 0, 0.269, 0.254, 0.271, robot ? graphite : porcelain)
  add(head, 'armor', 0, -0.014, 0.074, 0.254, 0.161, 0.158, black)
  add(head, 'armor', 0, -0.069, 0.119, 0.154, 0.065, 0.098, steel)
  add(head, 'armor', 0, 0.061, 0.052, 0.251, 0.091, 0.204, suit)
  add(head, 'light', 0, 0.001, 0.156, robot ? 0.077 : 0.213, robot ? 0.068 : 0.048, 0.014, glass)
  add(head, 'armor', 0, 0.103, -0.02, 0.102, 0.055, 0.188, graphite)
  for (const s of sides) {
    add(head, 'drum', s * 0.13, -0.01, 0, 0.101, 0.049, 0.101, suit).rotation.z = Math.PI / 2
    if (veyri) add(head, 'armor', s * 0.092, 0.061, -0.079, 0.045, 0.108, 0.224, suit).rotation.x = 0.59
  }
  if (!u.hostile || !veyri) {
    for (const s of sides) {
      add(head, 'armor', s * 0.111, -0.058, 0.113, 0.042, 0.091, 0.071, suit).rotation.z = -s * 0.3
      add(head, 'light', s * 0.066, 0.016, 0.165, 0.064, 0.008, 0.005, 0xe2ffff)
      add(head, 'armor', s * 0.065, 0.108, 0.04, 0.019, 0.02, 0.185, steel).rotation.x = 0.16
    }
    add(head, 'armor', 0, 0.038, 0.14, 0.26, 0.027, 0.052, graphite)
    add(head, 'block', 0, -0.063, 0.17, 0.054, 0.064, 0.02, black)
    for (let i = 0; i < 3; i++)
      add(head, 'block', 0, -0.046 - i * 0.016, 0.182, 0.046, 0.006, 0.005, steel)
  }
  add(head, 'armor', 0, 0.027, -0.093, 0.211, 0.126, 0.091, suit)
  add(head, 'block', 0, 0.032, -0.139, 0.103, 0.016, 0.011, graphite)
  for (const s of sides) {
    add(head, 'drum', s * 0.155, -0.01, 0, 0.065, 0.018, 0.065, steel).rotation.z = Math.PI / 2
    add(head, 'light', s * 0.165, -0.01, 0, 0.029, 0.008, 0.029, glass)
    for (const y of [-0.052, -0.074])
      add(head, 'block', s * 0.037, y, 0.168, 0.048, 0.008, 0.01, black)
  }
  if (u.hostile && veyri) {
    add(head, 'dome', 0, 0, 0.11, 0.29, 0.286, 0.24, 0x251838)
    for (const side of sides) {
      for (const y of [0.025, -0.019])
        add(head, 'light', side * 0.056, y, 0.216, 0.092, 0.016, 0.024, glass).rotation.z = side * 0.4
      const crest = joint(head, side * 0.11, 0.034, 0)
      crest.rotation.set(-0.76, 0, -side * 0.51)
      add(crest, 'rock', 0, 0.095, 0, 0.12, 0.32, 0.18, u.leader ? 0xffb24d : suit)
      add(crest, 'light', 0, 0.165, 0.063, 0.019, 0.14, 0.022, glass)
      if (u.leader) {
        add(chest, 'rock', side * 0.24, 0.26, -0.119, 0.15, 0.49, 0.23, suit).rotation.z = -side * 0.57
        add(chest, 'light', side * 0.32, 0.39, -0.07, 0.03, 0.19, 0.04, glass).rotation.z = -side * 0.57
      }
    }
  } else if (u.leader) {
    add(head, 'armor', 0, 0.077, 0.094, 0.295, 0.046, 0.214, 0xf5ae40)
    for (const side of sides) {
      add(chest, 'drum', side * 0.163, 0.34, -0.149, 0.017, 0.32, 0.017, steel)
      add(chest, 'light', side * 0.163, 0.485, -0.149, 0.026, 0.075, 0.026, glass)
      add(chest, 'armor', side * 0.223, 0.245, 0, 0.177, 0.045, 0.239, 0xf5ae40)
    }
  } else if (u.helmet === 1) {
    // A projecting brow, rangefinder and illuminated asymmetric comms mast.
    add(head, 'armor', 0, 0.053, 0.133, 0.294, 0.036, 0.149, suit)
    add(head, 'drum', -0.11, 0.019, 0.163, 0.082, 0.09, 0.082, steel).rotation.x = Math.PI / 2
    add(head, 'light', -0.11, 0.019, 0.209, 0.046, 0.046, 0.014, glass)
    add(head, 'drum', 0.149, 0.11, -0.04, 0.016, 0.202, 0.016, steel)
    add(head, 'light', 0.149, 0.212, -0.04, 0.021, 0.031, 0.021, glass)
  } else if (u.helmet === 2 || u.hostile) {
    add(head, 'armor', 0, 0.105, 0.026, 0.269, 0.088, 0.274, suit)
    add(head, 'armor', 0, 0.14, 0.031, 0.067, 0.04, 0.277, graphite)
    for (const s of sides) {
      add(head, 'armor', s * 0.125, -0.041, 0.088, 0.075, 0.137, 0.156, suit)
      add(head, 'light', s * 0.125, -0.045, 0.17, 0.019, 0.066, 0.014, glass)
    }
  }
  const aim = joint(chest, 0, 0.161, 0.01)
  const arms = sides.map(s => arm(b, chest, s, heavy, plated, suit, glass, model))
  const weapon = joint(aim, 0.091, -0.05, 0.211)
  add(weapon, 'armor', 0, 0, 0, heavy ? 0.178 : 0.097, 0.126, 0.346, black)
  add(weapon, 'block', 0, 0.018, 0.133, 0.125, 0.076, 0.248, graphite)
  add(weapon, 'armor', 0, -0.083, -0.049, 0.053, 0.109, 0.069, graphite).rotation.x = 0.18
  const magazine = joint(weapon, 0, -0.093, 0.052)
  const spent = joint(weapon)
  for (const cell of [magazine, spent]) {
    add(cell, 'armor', 0, 0, 0, 0.078, 0.126, 0.083, steel)
    add(cell, 'armor', 0, -0.057, 0, 0.085, 0.024, 0.091, black)
    for (const side of sides) {
      add(cell, 'block', side * 0.039, 0, 0, 0.01, 0.073, 0.066, graphite)
      add(cell, 'light', side * 0.045, 0, 0, 0.008, 0.051, 0.018, glass)
    }
  }
  // Recessed stock, sight rail, receiver pins and selector.
  add(weapon, 'armor', 0, 0, -0.177, 0.103, 0.126, 0.04, graphite)
  for (let i = 0; i < 6; i++)
    add(weapon, 'block', 0, 0.067, 0.047 + i * 0.02, 0.091, 0.018, 0.012, steel)
  for (const side of sides) {
    add(weapon, 'armor', side * 0.055, 0.021, -0.045, 0.017, 0.049, 0.171, graphite)
    for (const z of [-0.102, 0.011])
      add(weapon, 'drum', side * 0.064, 0.021, z, 0.017, 0.008, 0.017, steel).rotation.z = Math.PI / 2
  }
  const spec = weapons[model]
  const barrel = joint(weapon, 0, 0, 0.219)
  const slide = add(weapon, 'armor', 0, 0.056, -0.018, 0.079, 0.042, 0.165, steel)
  const energy = add(weapon, 'light', 0, 0.064, 0.192, 0.054, 0.015, 0.109, spec.color)
  const tube = spec.length + (u.weapon === 5 ? 0.116 : 0)
  if (u.weapon === 4) {
    for (let n = 0; n < 3; n++)
      add(barrel, 'drum', 0, 0, 0.024 + n * 0.034, 0.157, 0.018, 0.157, suit).rotation.x = Math.PI / 2
    add(weapon, 'light', 0, 0.065, 0.12, 0.033, 0.026, 0.127, glass)
  }
  const rotary = model === 3
  if (u.role === 'Blade') {
    add(barrel, 'armor', 0, 0, 0.035, 0.079, 0.27, 0.084, suit)
    add(barrel, 'rock', 0, 0, 0.223, 0.068, 0.172, 0.49, 0x1aac97)
    for (const side of sides)
      add(barrel, 'light', 0, side * 0.043, 0.229, 0.036, 0.021, 0.423, glass).rotation.x = side * 0.19
  } else if (rotary) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2
      add(barrel, 'drum', 0.044 * Math.cos(a), 0.044 * Math.sin(a), tube / 2,
        0.046, tube, 0.046, steel).rotation.x = Math.PI / 2
    }
    add(barrel, 'drum', 0, 0, tube * 0.65, 0.145, 0.037, 0.145, graphite).rotation.x = Math.PI / 2
    add(weapon, 'drum', 0.073, -0.066, -0.015, 0.154, 0.12, 0.154, suit).rotation.z = Math.PI / 2
  } else if (model === 5) {
    for (const side of sides) {
      add(barrel, 'armor', side * 0.058, 0, tube / 2, 0.054, 0.093, tube, steel)
      add(barrel, 'light', side * 0.029, 0, tube / 2, 0.008, 0.054, tube, glass)
    }
  } else {
    add(barrel, 'drum', 0, 0, tube / 2, 0.058, tube, 0.058, black).rotation.x = Math.PI / 2
    add(barrel, 'drum', 0, 0, tube - 0.032, 0.083, 0.064, 0.083, graphite).rotation.x = Math.PI / 2
    if (model === 3) {
      for (const z of [0.037, 0.064, 0.091])
        add(barrel, 'drum', 0, 0, z, 0.103, 0.016, 0.103, steel).rotation.x = Math.PI / 2
    } else {
      for (const side of sides) {
        add(weapon, 'armor', side * 0.062, 0.017, 0.128, 0.021, 0.053, 0.163, suit)
        for (let i = 0; i < 3; i++)
          add(weapon, 'block', side * 0.074, 0.017, 0.094 + i * 0.036, 0.006, 0.042, 0.014, black)
      }
    }
  }
  if (model === 1 || u.weapon === 2) {
    const scope = model === 1 ? 0.207 : 0.086
    add(weapon, 'drum', 0, 0.105, 0.052, 0.076, scope, 0.076, black).rotation.x = Math.PI / 2
    add(weapon, 'light', 0, 0.105, 0.053 + scope / 2, 0.042, 0.043, 0.004, glass)
  }
  const muzzle = joint(barrel, 0, 0, tube)
  return (p: Pose, phase: number) => {
    const { run, stride, crouch, fireTime } = p
    const shot = p.shot
    const reload = reloadCycle(p.reloadTime)
    const { buckle, roll, drop } = collapse(p.fall)
    const side = p.recoilSide || 1
    const lean = p.lean * 0.35
    const strike = p.wind + p.lunge
    const sway = run * Math.sin(2 * Math.PI * stride)
    const bob = run * Math.cos(4 * Math.PI * (stride - 0.16))
    const breath = (1 - run) * (1 - shot.aim) * Math.sin(phase)
    hip.position.y = 0.451 - 0.15 * crouch - 0.036 * run - 0.014 * bob + 0.004 * breath
    hip.position.y -= drop * (1 - 0.47 * crouch)
    hip.position.x = 0.021 * sway + side * 0.068 * roll
    hip.position.z = -0.047 * p.hit - 0.055 * buckle
    for (const { s, thigh, knee, ankle } of legs) {
      const leg = legPose(s, stride, run, crouch, hip.position.y)
      thigh.rotation.z = s * 0.19 * buckle
      thigh.rotation.x = leg.thigh
      knee.rotation.x = leg.knee
      ankle.rotation.x = leg.ankle
    }

    chest.rotation.x = 0.12 + 0.23 * p.lunge + run * 0.19 + crouch * 0.23 - 0.37 * p.hit -
      shot.kick * spec.climb * 0.48 + 0.36 * buckle - 0.57 * roll + 0.11 * reload.lift
    chest.rotation.y = -0.15 * sway + 0.48 * p.swing + side * 0.36 * p.hit + 0.12 * reload.lift
    chest.rotation.z = 0.046 * sway - lean - side * (0.24 * p.hit + 1.51 * roll)
    head.rotation.set(-chest.rotation.x * 0.74 - p.pitch * 0.65 + 0.42 * reload.lift -
      0.27 * p.hit + 0.35 * p.flinch, -0.4 * p.swing + 0.12 * sway + 0.055 * breath, lean * 0.4 - 0.036 * sway)
    const ready = u.watch ? 0.07 : 0.16
    aim.position.y = 0.161 + shot.aim * 0.036 - 0.042 * reload.lift + 0.071 * strike - 0.048 * buckle
    aim.position.z = 0.01 + 0.058 * reload.lift - shot.kick * spec.recoil + 0.096 * p.lunge - 0.069 * p.wind
    aim.rotation.x = -chest.rotation.x - p.pitch + ready * (1 - shot.aim) + 0.25 * run -
      shot.kick * spec.climb - 0.31 * reload.lift - 0.26 * p.wind + 0.31 * p.hit + 0.39 * buckle
    aim.rotation.y = -0.25 * reload.lift - 0.37 * p.swing
    aim.rotation.z = -run * 0.28 - 0.53 * reload.lift + lean * 0.48 + 0.36 * p.swing
    weapon.rotation.y = u.role === 'Blade' ? 0.68 * p.swing : -1.29 * strike
    weapon.rotation.z = 0.16 * p.wind
    weapon.position.x = 0.091 - 0.091 * strike - 0.063 * reload.lift
    // Eject the old cell and reach to the belt for the replacement.
    const t = p.reloadTime
    const eject = smooth((t - 0.2) / 0.29)
    spent.scale.setScalar(t >= 0.2 && t < 0.49 ? 1 - smooth((t - 0.42) / 0.07) : 0)
    spent.position.set(0.12 * eject, -0.093 - 0.5 * eject, 0.052 - 0.086 * eject)
    spent.rotation.x = -0.87 * eject
    magazine.scale.setScalar(t >= 0.2 && t < 0.47 ? 0 : 1)
    magazine.position.set(-0.081 * reload.withdraw - 0.08 * reload.reach,
      -0.093 - 0.159 * reload.withdraw + 0.018 * reload.seat, 0.052 - 0.145 * reload.reach)
    for (const solve of arms) solve(aim, weapon, magazine, reload)
    slide.position.z = -0.018 - 0.073 * shot.bolt
    barrel.position.z = 0.219 - (heavy ? 0.044 : 0.012) * shot.kick
    if (rotary) barrel.rotation.z = 2 * Math.PI * smooth(fireTime / 0.72)
    energy.scale.z = 0.055 + 0.087 * shot.charge
    return muzzle
  }
}
function drone(b: Parts, root: Joint, u: Unit) {
  const add = b.add.bind(b)
  const hull = joint(root, 0, 0.42, 0)
  add(hull, 'armor', 0, 0, 0, 0.377, 0.263, 0.422, 0x942536)
  add(hull, 'armor', 0, 0.043, 0.068, 0.313, 0.219, 0.389, black)
  add(hull, 'armor', 0, 0.145, 0.008, 0.32, 0.109, 0.298, 0xd34131)
  add(hull, 'light', 0, 0.066, 0.269, 0.211, 0.06, 0.023, red)
  add(hull, 'light', 0, 0.066, 0.283, 0.08, 0.035, 0.01, 0xffe5bc)
  add(hull, 'drum', 0, -0.12, 0.23, 0.112, 0.286, 0.112, steel).rotation.x = Math.PI / 2
  for (const s of sides) {
    add(hull, 'block', s * 0.238, 0, -0.055, 0.243, 0.088, 0.102, steel)
    add(hull, 'drum', s * 0.29, 0, -0.035, 0.22, 0.144, 0.22, 0xb9322d)
    add(hull, 'drum', s * 0.29, 0.071, -0.035, 0.157, 0.028, 0.157, black)
    add(hull, 'light', s * 0.29, -0.08, -0.035, 0.11, 0.039, 0.118, red)
    add(hull, 'armor', s * 0.29, 0.068, -0.128, 0.057, 0.226, 0.178, 0xd34131).rotation.x = -0.71
    add(hull, 'light', s * 0.29, 0.107, -0.018, 0.086, 0.015, 0.024, 0xff9265)
  }
  if (u.leader) {
    for (let n = -2; n <= 2; n++) {
      const vane = joint(hull, 0.08 * n, 0.11, -0.093)
      vane.rotation.z = -n * 0.45
      add(vane, 'armor', 0, 0.164, 0, 0.075, 0.34, 0.107, 0xf5a637)
      add(vane, 'light', 0, 0.246, 0.055, 0.039, 0.125, 0.014, 0xffed9d)
    }
  } else if (u.role === 'Hunter') {
    for (const s of sides) {
      add(hull, 'armor', s * 0.21, -0.05, 0.27, 0.09, 0.13, 0.43, 0xc14221).rotation.y = s * 0.19
      add(hull, 'light', s * 0.21, -0.055, 0.42, 0.03, 0.075, 0.23, 0xff9d37).rotation.y = -s * 0.38
    }
  } else if (u.role === 'Marksman') {
    add(hull, 'block', 0, -0.12, 0.39, 0.086, 0.084, 0.56, steel)
    add(hull, 'light', 0, -0.12, 0.665, 0.076, 0.071, 0.032, 0xe2abff)
    add(hull, 'drum', 0, 0.236, 0.07, 0.14, 0.28, 0.14, black).rotation.x = Math.PI / 2
    add(hull, 'dome', 0, 0.236, 0.21, 0.099, 0.099, 0.045, 0xe2abff)
  } else if (u.role === 'Sentinel') {
    for (const s of sides)
      add(hull, 'armor', s * 0.28, -0.02, 0.145, 0.242, 0.34, 0.1, 0x883438).rotation.y = s * 0.42
  }
  const muzzle = joint(hull, 0, -0.12, u.role === 'Marksman' ? 0.68 : 0.373)
  return (p: Pose, phase: number) => {
    hull.position.y = 0.454 + 0.046 * Math.sin(phase * 1.35)
    hull.position.z = -p.kick * 0.09
    hull.rotation.z = 0.065 * Math.sin(phase) - 0.44 * p.hit
    hull.rotation.x = -p.pitch + 0.19 * Math.abs(p.gait) - 0.31 * p.kick
    return muzzle
  }
}
// The gun platform shares the Rangers' planted-foot solver. Its turret and
// hydraulic recoil move independently of the load-bearing hip assembly.
function walker(b: Parts, root: Joint) {
  const add = b.add.bind(b)
  const enamel = 0xa9261d, trim = 0xe7aa52
  const hip = joint(root, 0, 0.44)
  add(hip, 'armor', 0, 0, 0, 0.46, 0.14, 0.26, graphite)
  add(hip, 'drum', 0, 0.1, 0, 0.35, 0.16, 0.35, steel)
  const turret = joint(hip, 0, 0.31)
  add(turret, 'armor', 0, 0, 0, 0.54, 0.41, 0.49, black)
  add(turret, 'armor', 0, 0.15, 0, 0.53, 0.19, 0.55, enamel)
  add(turret, 'armor', 0, -0.105, 0.21, 0.39, 0.2, 0.15, graphite).rotation.x = -0.29
  add(turret, 'light', 0, 0.035, 0.255, 0.38, 0.039, 0.02, red)
  add(turret, 'light', 0, 0.035, 0.268, 0.13, 0.032, 0.012, 0xffeb94)
  for (let i = -2; i <= 2; i++)
    add(turret, 'block', i * 0.055, -0.095, 0.287, 0.025, 0.1, 0.02, black).rotation.x = -0.29
  const legs = sides.map((s) => {
    const thigh = joint(hip, s * 0.164)
    const knee = joint(thigh, 0, -bone)
    const ankle = joint(knee, 0, -bone)
    add(thigh, 'armor', 0, -0.09, 0, 0.166, 0.24, 0.212, steel)
    add(thigh, 'drum', 0, 0, 0, 0.166, 0.25, 0.166, black).rotation.z = Math.PI / 2
    add(knee, 'armor', 0, -0.012, 0.06, 0.21, 0.185, 0.184, enamel)
    add(knee, 'block', 0, -0.015, 0.154, 0.146, 0.032, 0.01, trim)
    add(knee, 'drum', 0, -0.118, 0, 0.156, 0.21, 0.156, graphite)
    add(knee, 'drum', s * 0.085, -0.103, 0, 0.055, 0.2, 0.055, steel)
    add(ankle, 'armor', 0, 0, 0.04, 0.237, 0.122, 0.32, black)
    for (const side of sides)
      add(ankle, 'armor', side * 0.062, 0.004, 0.151, 0.088, 0.113, 0.124, steel)
    const pod = joint(turret, s * 0.347, 0, 0)
    add(pod, 'armor', 0, 0.05, 0, 0.22, 0.34, 0.49, enamel)
    add(pod, 'block', 0, 0.18, 0, 0.064, 0.09, 0.49, trim)
    add(pod, 'drum', 0, -0.113, 0.124, 0.21, 0.59, 0.21, graphite).rotation.x = Math.PI / 2
    for (const z of [0.27, 0.39])
      add(pod, 'drum', 0, -0.113, z, 0.23, 0.049, 0.23, steel).rotation.x = Math.PI / 2
    add(pod, 'drum', 0, -0.113, 0.42, 0.15, 0.018, 0.15, black).rotation.x = Math.PI / 2
    add(pod, 'light', 0, -0.113, 0.432, 0.086, 0.086, 0.01, red)
    return { s, thigh, knee, ankle, pod }
  })
  const muzzle = joint(legs[0].pod, 0, -0.113, 0.44)
  return (p: Pose) => {
    hip.position.y = 0.44 - p.run * 0.03 * Math.abs(p.gait)
    for (const { s, thigh, knee, ankle, pod } of legs) {
      const leg = legPose(s, p.stride, p.run, 0, hip.position.y)
      thigh.rotation.x = leg.thigh
      knee.rotation.x = leg.knee
      ankle.rotation.x = leg.ankle
      pod.position.z = -p.kick * 0.1
    }
    turret.rotation.set(-p.pitch - 0.13 * p.kick - 0.27 * p.hit, -0.11 * p.gait, 0.06 * p.gait)
    return muzzle
  }
}
const larger = 2.3
export const boardScale = bodyScale * larger
// Whatever they came for, strapped across somebody's back.
function parcel() {
  const load = new T.Group()
  const piece = (w: number, h: number, d: number, color: number) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.2 }))
    mesh.position.set(0, -0.14, -0.05)
    load.add(mesh)
  }
  piece(0.44, 0.3, 0.2, 0xd4622a)
  for (const w of [0.1, 0.28]) piece(w, 0.32, 0.17, 0x1a1816)
  piece(0.07, 0.07, 0.22, 0xffd873)
  return load
}
export function figure(b: Parts, u: Unit, index: number, grounded = false, laden?: () => boolean, boxed = false) {
  const base = joint(b.root),
    body = joint(base)
  const model = soldier(u, b.light)
  if (model) b.attach(model.holder)
  const animate = model ? model.animate : u.body === 'walker' ? walker(b, body) : u.body === 'drone' ? drone(b, body, u) : ranger(b, body, u)
  const shadow = grounded ? b.add(base, 'contact', 0, 0.021, 0, 1.1, 1, 0.92, 0x000000) : undefined
  const stand = b.add(base, 'drum', 0, 0.017, 0, 0.7, 0.014, 0.611, black)
  // A pool of dark to stand in, so nobody's lost against a lit floor.
  const pit = grounded ? undefined : b.add(base, 'contact', 0, 0.03, 0, 2, 1, 2, 0x000000)
  const ring = b.add(base, 'hoop', 0, 0.033, 0, 0.75, 1, 0.75, u.hostile ? red : cyan)
  const marker = b.add(base, 'hoop', 0, 0.034, 0, 0.84, 1, 0.84, 0xffb43b)
  const healing = b.add(base, 'hoop', 0, 0.04, 0, 0.8, 1, 0.8, 0x42ffae)
  const load = laden && !u.hostile ? (boxed ? parcel() : casualty(b.light)) : undefined
  if (load) b.attach(load)
  return (p: Pose, phase: number, selected: number) => {
    base.position.set(p.x, p.y, p.z)
    // Locked up isn't dead. There they are, waiting.
    if (u.held) Object.assign(p, { alive: true, fall: 0, crouch: 0, stowed: true })
    base.scale.setScalar(p.alive ? 1 : 0)
    // Figures stand a little larger than life on the tactical board.
    body.scale.setScalar(selected === -1 ? bodyScale : boardScale)
    body.rotation.order = 'YXZ'
    body.rotation.y = p.angle
    base.position.x += Math.sin(p.angle) * p.lunge * 0.5
    base.position.z += Math.cos(p.angle) * p.lunge * 0.5
    const filming = selected === -1
    // Longer legs, longer strides.
    if (!filming) p.stride /= larger
    pit?.scale.setScalar(filming ? 0 : 2)
    if (filming || grounded) stand.scale.setScalar(0)
    else stand.scale.set(0.7, 0.014, 0.611)
    const down = p.fall >= 1
    shadow?.scale.set(1.1, 1, 0.92).multiplyScalar(1 - 0.7 * Math.min(1, p.fall))
    ring.scale.setScalar(filming || down || u.held ? 0 : u.watch ? 1 : 0.74)
    marker.scale.setScalar(index === selected || (!filming && !down && !u.held && u.leader && !u.suppressed) ? 0.86 : 0)
    healing.scale.setScalar(0.83 * p.healing)
    healing.position.y = p.healing * 0.89
    const muzzle = animate(p, phase + index * 2.3)
    const fall = Math.min(1, p.fall * 1.35)
    // Some of them are on legs, or bolted down.
    if (u.role === 'Turret' || u.role === 'Burster') body.rotation.x = 0
    else if (u.body === 'drone') {
      // How one really comes to rest: over on its back, nose down. Level, it looks like it's still flying.
      body.rotation.z = fall * 2.55
      body.rotation.x = fall * 0.275
      // Roll about the hovering hull instead of swinging around the floor.
      const drift = 0.43 * Math.sin(body.rotation.z)
      body.position.set(
        drift * Math.cos(p.angle),
        0.43 * (1 - Math.cos(body.rotation.z)) - 0.33 * fall ** 2,
        -drift * Math.sin(p.angle),
      )
    } else {
      body.rotation.x = u.body === 'walker' && !model ? -1.32 * fall ** 2 : 0
    }
    if (model) {
      const { holder } = model
      holder.visible = p.alive
      holder.position.copy(base.position).add(body.position)
      holder.quaternion.copy(body.quaternion)
      holder.scale.copy(body.scale)
      holder.updateMatrixWorld(true)
      if (p.alive && p.fall > 0) model.land(base.position.y, p.fall)
      if (load) {
        load.visible = p.alive && !p.fall && laden!()
        load.quaternion.copy(body.quaternion)
        load.scale.copy(body.scale).multiplyScalar(0.94)
        load.position.set(0, 0.86 - 0.19 * p.crouch - 0.03 * p.run, -0.1 + 0.1 * p.run + 0.04 * p.crouch)
          .multiply(body.scale).applyQuaternion(body.quaternion).add(holder.position)
        load.updateMatrixWorld(true)
      }
    }
    return muzzle
  }
}
