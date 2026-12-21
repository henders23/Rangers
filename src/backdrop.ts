import * as T from 'three'
import { fieldHeight, fieldWidth, perimeterHeight, type Battlefield, type Site } from './battlefield.ts'
import { joint, Parts } from './miniatures.ts'

const ink = 0x0a1420, steel = 0x485565, pale = 0xa4baca, brass = 0xd57923
export const districts = {
  hangar: { code: '07', name: 'FLIGHT DECK', status: 'LAUNCH HOLD', skin: 0x324966, trim: 0xf69523, glow: 0x70daff, fill: 0xff8e3c },
  lab: { code: '03', name: 'CONTAINMENT', status: 'ISOLATION', skin: 0x205460, trim: 0x9ac4ca, glow: 0x41ffe1, fill: 0xb483ff },
  station: { code: '12', name: 'INDUCTION', status: 'HEAT WARNING', skin: 0x463b37, trim: 0xc0601e, glow: 0xff8d37, fill: 0x51d9ff },
  wreck: { code: '09', name: 'ARCHIVE', status: 'EVACUATE', skin: 0x383440, trim: 0x87322a, glow: 0xff492a, fill: 0x7698dc },
  outpost: { code: '04', name: 'SURVEY', status: 'UPLINK', skin: steel, trim: brass, glow: 0xffc975, fill: 0x7db7ff },
}
export const offline = (field: Battlefield) => field.generator >= 0 && field.broken.includes(field.generator)
const signs = new Map<string, T.MeshBasicMaterial>()
function placard(site: Site, emergency = false) {
  const key = site + (emergency ? '-off' : '')
  if (signs.has(key)) return signs.get(key)!
  const { code, name } = districts[site]
  const status = emergency ? 'GRID OFFLINE' : districts[site].status
  const glow = emergency ? 0xff5c37 : districts[site].glow
  const material = new T.MeshBasicMaterial({ color: ink })
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    const c = canvas.getContext('2d')!
    c.fillStyle = '#111c27'
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#' + glow.toString(16)
    c.fillRect(12, 12, 488, 7)
    for (let i = 0; i < 12; i++) c.fillRect(236 + 22 * i, 181, 13, 26)
    c.font = 'bold 33px monospace'
    c.fillText(status, 233, 161, 258)
    c.fillStyle = '#ebf4fa'
    c.font = '900 182px sans-serif'
    c.fillText(code, 7, 196, 210)
    c.font = 'bold 43px sans-serif'
    c.fillText(name, 232, 108, 258)
    c.fillRect(12, 232, 488, 4)
    for (let i = 0; i < 1700; i++) {
      c.fillStyle = '#111a2677'
      c.fillRect((i * 419.7) % 512, (i * i * 31.17) % 256, 1 + i % 11, 1)
    }
    material.map = new T.CanvasTexture(canvas)
    material.map.colorSpace = T.SRGBColorSpace
    material.map.anisotropy = 4
    material.color.setHex(0xffffff)
  }
  signs.set(key, material)
  return material
}
const signPlane = new T.PlaneGeometry(2.03, 1.01)
// Each section faces inward (+Z). Reuse the same instanced meshes across
// contracts. Only recreate the static scenery when the setting changes.
class Section extends T.Group {
  private parts = new Parts(400)
  private sign = new T.Mesh(signPlane, placard('hangar'))
  readonly side: number
  constructor(side: number) {
    super()
    this.side = side
    this.rotation.y = side * Math.PI / 2
    this.translateZ(-(side % 2 ? fieldWidth : fieldHeight) / 2)
    this.add(this.parts.group, this.sign)
  }
  build(field: Battlefield, light: boolean, terrain: number) {
    const { site } = field
    const b = this.parts
    b.reset()
    const add = b.add.bind(b)
    const width = this.side % 2 ? fieldHeight : fieldWidth
    const { skin, trim } = districts[site]
    const emergency = offline(field)
    const glow = emergency ? 0xfe5530 : districts[site].glow
    const outside = site === 'outpost'
    this.sign.visible = !outside
    this.sign.material = placard(site, emergency)
    this.sign.position.set(-width / 2 + 2, 1.35, -0.405)
    const height = perimeterHeight(field)
    // Extend the footings under the ridge and seal the gaps between the
    // four modular walls, which stand a little way outside the play area.
    for (const s of [-1, 1]) {
      if (outside) {
        add(b.root, 'rock', s * (width / 2 + 0.42), -0.29, -0.74, 2.14, 1.14, 2.3, steel)
        continue
      }
      const post = joint(b.root, s * (width / 2 + 0.52), 0, -0.95)
      add(post, 'block', 0, height / 2 - 0.22, 0, 1.06, height + 0.44, 1.16, ink)
      add(post, 'drum', 0, height / 2, 0.45, 0.58, height, 0.58, skin)
      for (const h of [0.3, height * 0.62, height - 0.2])
        add(post, 'drum', 0, h, 0.45, 0.64, 0.15, 0.64, trim)
    }
    for (let i = 0; i < width / 4; i++) {
      const x = 2 + 4 * i - width / 2
      const bay = joint(b.root, x, 0, -1.12)
      const variant = i + this.side
      if (outside) {
        // Set the relay antenna on a ridge beyond the playable grid.
        const stone = [0x925437, 0x8baabe, 0x485d47][terrain] ?? steel
        add(bay, 'block', 0, -0.43, 0.01, 4, 0.72, 2.3, stone)
        add(bay, 'block', 0, -0.31, 1.125, 3.98, 0.59, 0.18, ink)
        for (let j = -2; j <= 2; j++) {
          add(bay, 'rock', j * 0.8, -0.38, 0.55, 1.14, 0.95, 1.19, stone)
          const h = 0.55 + Math.sin(variant + 1.5 * j) ** 2 * 1.77
          add(bay, 'rock', j * 0.79, 0.02, -0.4, 1.36, h, 1.95, stone).rotation.y = j
          if (terrain === 2 && j % 2) add(bay, 'rock', j * 0.79, h / 2, -0.15, 0.62, 1.2, 0.53, 0x73a547)
        }
        if (i !== 1) continue
        add(bay, 'armor', 0, 0.52, 0, 0.78, 0.99, 0.76, ink)
        add(bay, 'light', 0, 0.91, 0.383, 0.43, 0.042, 0.027, glow)
        add(bay, 'drum', 0, 1, 0, 0.15, 2, 0.15, steel)
        const dish = joint(bay, 0, 1.78, 0)
        dish.rotation.set(0.9, -0.35, 0)
        add(dish, 'dome', 0, 0, 0, 1.71, 0.44, 1.71, pale)
        add(dish, 'drum', 0, 0.38, 0, 0.073, 0.64, 0.073, ink)
        add(dish, 'light', 0, 0.69, 0, 0.12, 0.12, 0.12, glow)
        continue
      }
      const breach = site === 'wreck' && i === 1
      if (!breach) {
        add(bay, 'block', 0, height / 2 - 0.23, -0.2, 4, height + 0.45, 0.41, ink)
        for (let s = -1; s <= 1; s += 2)
          add(bay, 'plating', s * 0.97, height * 0.49, 0.04, 1.9, height - 0.29, 0.11, skin)
      }
      // Cable runs, skirting, capped ribs and recessed overhead work lamps.
      add(bay, 'block', 0, 0.14, 0.28, 4, 0.86, 0.55, steel)
      add(bay, 'block', 0, height - 0.09, 0.24, 4, 0.2, 0.58, ink)
      add(bay, 'armor', 0, height - 0.2, 0.45, 2.2, 0.22, 0.42, skin)
      add(bay, 'light', 0, height - 0.26, 0.671, 1.7, 0.085, 0.037, glow)
      add(bay, 'pool', 0, height - 0.26, 0.735, 3.3, 1, 0.7, glow).rotation.x = Math.PI / 2
      if (!light) {
        const drop = height - 0.35
        if (!emergency) add(bay, 'shaft', 0, height - 0.3 - drop / 2, 0.84 + drop * 0.18, 3.45, drop * 1.06, 1, glow).rotation.x = -0.35
        add(bay, 'plating', 0, height + 0.012, -0.06, 3.94, 0.05, 0.68, steel)
        add(bay, 'block', 0, height + 0.042, -0.04, 2.08, 0.04, 0.48, ink)
        for (let j = -6; j <= 6; j++)
          add(bay, 'block', j * 0.153, height + 0.072, -0.04, 0.085, 0.043, 0.4, steel).rotation.y = 0.18
      }
      for (const s of [-1, 1]) {
        const support = joint(bay, s * 1.87, 0, 0.35)
        add(support, 'block', 0, height / 2, 0, 0.232, height, 0.63, steel)
        add(support, 'armor', 0, 0.54, 0.18, 0.25, 1.12, 0.54, trim)
        add(support, 'light', 0, 1.32, 0.33, 0.063, 0.39, 0.021, glow)
        add(support, 'block', -s * 0.24, height - 0.42, 0.19, 0.19, 1.02, 0.37, steel).rotation.z = s * 0.68
        if (!light) for (const h of [0.14, 0.34]) {
          add(bay, 'drum', s, h, 0.59, 0.138, 2, 0.138, h < 0.2 ? trim : ink).rotation.z = Math.PI / 2
          add(bay, 'drum', s * 1.26, h, 0.59, 0.18, 0.11, 0.18, pale).rotation.z = Math.PI / 2
        }
      }
      if (!i) {
        add(bay, 'armor', 0, 1.35, 0.53, 2.23, 1.21, 0.34, trim)
        for (const s of [-1, 1])
          for (let j = 0; j < 5; j++)
            add(bay, 'block', s * 1.35, 0.87 + j * 0.21, 0.24, 0.33, 0.12, 0.33, ink)
      } else if (site === 'lab') {
        for (const s of [-1, 1]) {
          const pod = joint(bay, s * 0.85, 0, 0.36)
          add(pod, 'drum', 0, 1.34, 0, 0.95, 1.56, 0.95, 0x092233)
          for (const h of [0.65, 2.03]) {
            add(pod, 'drum', 0, h, 0, 1.11, 0.22, 1.11, trim)
            add(pod, 'drum', 0, h + (h < 1 ? 0.14 : -0.14), 0, 0.98, 0.06, 0.98, glow)
          }
          for (let k = -1; k <= 1; k++) {
            add(pod, 'rock', k * 0.17, 1.35, 0.49, 0.234, k ? 0.55 : 0.99, 0.25, k ? 0x66bcff : glow).rotation.z = -k * 0.42
            add(pod, 'light', k * 0.31, 1.36, 0.55, 0.028, 0.98, 0.028, glow)
          }
        }
      } else if (site === 'station') {
        // Induction furnace behind protective slats, with a pair of feed lines.
        if (!emergency) add(bay, 'light', 0, 1.37, 0.12, 1.9, 1.44, 0.09, glow)
        if (!emergency) add(bay, 'pool', 0, 1.39, 0.42, 3.36, 1, 2.41, 0xff5809).rotation.x = Math.PI / 2
        for (let j = -4; j <= 4; j++)
          add(bay, 'block', 0, 1.37 + j * 0.16, 0.26, 2.08, 0.061, 0.1, ink).rotation.x = -0.32
        for (const s of [-1, 1]) {
          add(bay, 'drum', s * 1.31, 1.39, 0.46, 0.49, 2.07, 0.49, trim)
          for (let j = 0; j < 3; j++) add(bay, 'drum', s * 1.31, 0.64 + 0.71 * j, 0.46, 0.59, 0.17, 0.59, steel)
        }
      } else if (site === 'wreck') {
        if (breach) {
          for (let j = -4; j <= 4; j++) {
            const h = 0.39 + 0.71 * Math.cos(j * 1.7) ** 2
            add(bay, 'block', j * 0.37, height - h / 2, 0.23, 0.15, h, 0.11, j % 2 ? brass : steel).rotation.z = j * 0.075
            add(bay, 'rock', j * 0.37, 0.52, 0.12, 0.46, 1.54 - h, 0.56, skin)
          }
        } else for (let j = -2; j <= 2; j++) {
          const rack = joint(bay, j * 0.6, 1.37, 0.26)
          rack.rotation.z = j === 2 ? -0.14 : 0
          add(rack, 'armor', 0, 0, 0, 0.55, 1.64, 0.51, ink)
          for (let k = -3; k <= 3; k++)
            add(rack, 'light', 0, k * 0.18, 0.26, 0.31, 0.034, 0.02, (k + j) % 3 ? 0x4a6479 : glow)
        }
      } else if (i === 1) {
        // Split hangar shutters with diagonal safety markings.
        for (const s of [-1, 1]) {
          add(bay, 'plating', s * 0.79, 1.34, 0.19, 1.52, 1.83, 0.17, steel)
          add(bay, 'block', s * 0.76, 1.32, 0.31, 1.47, 0.38, 0.08, trim)
          for (let k = 0; k < 6; k++)
            add(bay, 'block', s * (0.18 + k * 0.22), 1.32, 0.36, 0.103, 0.4, 0.03, ink).rotation.z = -s * 0.44
          add(bay, 'light', s * 0.07, 1.36, 0.39, 0.043, 1.7, 0.03, 0xffc056)
        }
      } else {
        // Glazed control booths overlooking the flight line.
        add(bay, 'armor', 0, 1.21, 0.27, 3.23, 1.43, 0.65, steel)
        for (let j = -1; j <= 1; j++) {
          add(bay, 'block', j, 1.44, 0.61, 0.91, 0.62, 0.075, 0x0c354a)
          add(bay, 'light', j, 1.66, 0.66, 0.83, 0.045, 0.022, 0xa2f6ff)
          add(bay, 'light', j + 0.22, 1.23, 0.66, 0.28, 0.041, 0.033, glow)
        }
        add(bay, 'block', 0, 0.98, 0.65, 3.18, 0.15, 0.35, trim)
      }
    }
    b.update(true)
  }
}

export class Backdrop extends T.Group {
  private sides = [0, 1, 2, 3].map(i => new Section(i))
  private key = ''
  constructor() {
    super()
    this.add(...this.sides)
  }
  configure(field: Battlefield, light: boolean, terrain: number) {
    const key = [field.site, field.gallery, light, terrain, offline(field)].join('/')
    if (this.key === key) return
    this.key = key
    for (const s of this.sides) s.build(field, light, terrain)
  }
  cutaway(camera: T.Camera, action = false) {
    // Keep only the walls behind the board in planning views. An action
    // camera inside the room can face any wall, including during a pan.
    const { x, z } = camera.position
    const depth = [z, x, -z, -x]
    for (const section of this.sides) {
      const span = section.side % 2 ? fieldWidth : fieldHeight
      section.visible = depth[section.side] > (action ? -span / 2 + 0.24 : 0.001)
    }
  }
}
