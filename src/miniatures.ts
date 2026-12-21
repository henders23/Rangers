import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Unit } from './tactics.ts'
import type { pose } from './playback.ts'

const geometries = {
  rock: new T.DodecahedronGeometry(0.5),
  block: new T.BoxGeometry(),
  armor: new RoundedBoxGeometry(1, 1, 1, 1, 0.15),
  dome: new T.SphereGeometry(0.5, 12, 8),
  drum: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  hoop: new T.RingGeometry(0.465, 0.5, 40).rotateX(-Math.PI / 2),
  light: new T.BoxGeometry(),
}
const metal = new T.MeshStandardMaterial({ metalness: 0.36, roughness: 0.66 })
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
  constructor(capacity: number) {
    this.capacity = capacity
  }
  reset() {
    this.root.clear()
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
        form === 'light' || form === 'hoop' ? lamp : metal,
        this.capacity,
      )
      mesh.frustumCulled = false
      mesh.castShadow = form !== 'light' && form !== 'hoop'
      mesh.receiveShadow = mesh.castShadow
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      batch = { mesh, parts: [] }
      this.group.add(mesh)
      this.batches.set(form, batch)
    }
    const piece = joint(parent, x, y, z)
    piece.scale.set(w, h, d)
    const index = batch.parts.push(piece) - 1
    if (index >= this.capacity) throw Error('Deck instance budget exceeded')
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
const suits = [0xe27a28, 0x4678bc, 0xf1f7fc, 0xcf9a36, 0x9366b9, 0x485164]
const optics = [cyan, 0x55ffea, 0x35ffba, 0xffdf64, 0xfe91fc, 0xff9c28]
const sides = [-1, 1]
type Pose = ReturnType<typeof pose>

function ranger(b: Parts, root: Joint, u: Unit) {
  const add = b.add.bind(b)
  const suit = suits[u.id],
    glass = optics[u.id],
    heavy = u.id === 3 || u.id === 5
  const robot = u.id === 2 || u.id === 5,
    veyri = u.id === 1 || u.id === 4
  const hip = joint(root, 0, 0.42, 0)
  const legs = sides.map((s) => {
    const thigh = joint(hip, s * 0.083, 0, -s * 0.04)
    const knee = joint(thigh, 0, -0.2, 0)
    add(thigh, 'armor', 0, -0.092, 0, 0.127, 0.217, 0.157, graphite)
    add(thigh, 'armor', s * 0.045, -0.092, 0.018, 0.078, 0.125, 0.137, suit)
    add(knee, 'armor', 0, -0.084, 0, 0.116, 0.196, 0.13, steel)
    add(knee, 'armor', 0, 0, 0.061, 0.125, 0.106, 0.09, graphite)
    add(knee, 'armor', 0, -0.165, 0.03, 0.152, 0.099, 0.213, black)
    add(knee, 'block', 0, -0.137, 0.087, 0.124, 0.041, 0.099, suit)
    return { thigh, knee, s }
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
  if (u.id === 2) {
    add(chest, 'light', 0, 0.154, -0.19, 0.114, 0.032, 0.01, 0x00ff9d)
    add(chest, 'light', 0, 0.154, -0.19, 0.032, 0.114, 0.01, 0x00ff9d)
  }
  if (u.id === 1 || u.id === 5) {
    add(chest, 'drum', -0.157, 0.297, -0.103, 0.017, 0.244, 0.017, graphite)
    add(chest, 'light', -0.157, 0.423, -0.103, 0.022, 0.033, 0.022, glass)
  }
  const head = joint(chest, 0, 0.322, 0.025)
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
  // Upper arm, articulated support grip and stock share the recoil pivot.
  const aim = joint(chest, 0, 0.161, 0.01)
  for (const s of sides) {
    const shoulder = joint(aim, s * 0.196, 0, 0)
    add(shoulder, 'armor', 0, -0.052, 0.032, 0.117, 0.182, 0.153, graphite).rotation.x = -0.46
    add(shoulder, 'armor', 0, 0.004, 0, heavy ? 0.193 : 0.155, 0.135, 0.185, suit)
    add(shoulder, 'block', 0, 0.053, 0.025, 0.14, 0.044, 0.094, porcelain)
    add(
      shoulder,
      'armor',
      s === -1 ? 0.081 : -0.016,
      -0.092,
      0.158,
      0.112,
      0.115,
      s === -1 ? 0.334 : 0.198,
      steel,
    ).rotation.y = s === -1 ? 0.65 : -0.15
    add(
      shoulder,
      'armor',
      s === -1 ? 0.203 : -0.057,
      -0.083,
      s === -1 ? 0.316 : 0.219,
      0.102,
      0.12,
      0.106,
      black,
    )
  }
  const weapon = joint(aim, 0.091, -0.05, 0.211)
  add(weapon, 'armor', 0, 0, 0, heavy ? 0.178 : 0.097, 0.126, 0.346, black)
  add(weapon, 'block', 0, 0.018, 0.133, 0.125, 0.076, 0.248, graphite)
  add(weapon, 'light', 0, 0.062, 0.169, 0.05, 0.011, 0.117, glass)
  add(weapon, 'block', 0, -0.079, 0.052, 0.08, 0.101, 0.076, steel)
  const tube = u.id === 1 ? 0.271 : 0.173
  add(
    weapon,
    'drum',
    0,
    0,
    0.219 + tube / 2,
    heavy ? 0.116 : 0.061,
    tube,
    heavy ? 0.116 : 0.061,
    black,
  ).rotation.x = Math.PI / 2
  if (u.id === 1) add(weapon, 'drum', 0, 0.092, 0.061, 0.075, 0.204, 0.075, black).rotation.x = Math.PI / 2
  if (heavy)
    for (const s of sides)
      add(weapon, 'drum', s * 0.05, 0.03, 0.32, 0.057, 0.203, 0.057, steel).rotation.x = Math.PI / 2
  const muzzle = joint(weapon, 0, 0, 0.219 + tube)
  return (p: Pose, phase: number) => {
    const crouch = u.guard ? 0.088 : u.watch ? 0.04 : 0
    hip.position.y = 0.42 - crouch + 0.024 * Math.abs(p.gait) + 0.007 * Math.sin(phase)
    chest.rotation.x = 0.14 + 0.16 * Math.abs(p.gait) + crouch - 0.31 * p.hit - 0.1 * p.kick
    head.rotation.y = 0.07 * Math.sin(phase * 0.7)
    head.rotation.x = -0.16
    aim.position.z = 0.01 - p.kick * 0.098
    aim.rotation.x = (u.watch ? -0.18 : -0.04) - 0.22 * p.kick
    for (const { s, thigh, knee } of legs) {
      thigh.rotation.x = -0.22 + s * 0.17 + s * p.gait * 0.68 - crouch * 4
      thigh.rotation.z = s * 0.14
      knee.rotation.x = 0.37 + crouch * 8 + Math.max(0, p.gait * s) * 0.69
    }
    return muzzle
  }
}
function drone(b: Parts, root: Joint) {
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
  const muzzle = joint(hull, 0, -0.12, 0.373)
  return (p: Pose, phase: number) => {
    hull.position.y = 0.454 + 0.046 * Math.sin(phase * 1.35)
    hull.position.z = -p.kick * 0.09
    hull.rotation.z = 0.065 * Math.sin(phase) - 0.44 * p.hit
    hull.rotation.x = 0.19 * Math.abs(p.gait) - 0.31 * p.kick
    return muzzle
  }
}
export function figure(b: Parts, u: Unit, index: number) {
  const base = joint(b.root),
    body = joint(base)
  const animate = u.hostile ? drone(b, body) : ranger(b, body, u)
  const stand = b.add(base, 'drum', 0, 0.017, 0, 0.7, 0.014, 0.611, black)
  const ring = b.add(base, 'hoop', 0, 0.033, 0, 0.75, 1, 0.75, u.hostile ? red : cyan)
  const marker = b.add(base, 'hoop', 0, 0.034, 0, 0.84, 1, 0.84, 0xffb43b)
  const healing = b.add(base, 'hoop', 0, 0.04, 0, 0.8, 1, 0.8, 0x42ffae)
  return (p: Pose, phase: number, selected: number) => {
    base.position.set(p.x, 0, p.z)
    base.scale.setScalar(p.alive ? 1 : 0)
    body.scale.setScalar(0.94)
    body.rotation.y = p.angle
    const filming = selected === -1
    if (filming) stand.scale.setScalar(0)
    else stand.scale.set(0.7, 0.014, 0.611)
    ring.scale.setScalar(filming ? 0 : u.watch ? 1 : 0.74)
    marker.scale.setScalar(index === selected ? 0.86 : 0)
    healing.scale.setScalar(0.83 * p.healing)
    healing.position.y = p.healing * 0.89
    const muzzle = animate(p, phase + index * 2.3)
    const fall = Math.min(1, p.fall * 1.35)
    if (u.hostile) {
      body.rotation.z = fall * 2.6
      // Roll about the hovering hull instead of swinging around the floor.
      const drift = 0.43 * Math.sin(body.rotation.z)
      body.position.set(
        drift * Math.cos(p.angle),
        0.43 * (1 - Math.cos(body.rotation.z)) - 0.22 * fall ** 2,
        -drift * Math.sin(p.angle),
      )
    } else {
      body.rotation.x = -1.32 * fall ** 2
    }
    return muzzle
  }
}
