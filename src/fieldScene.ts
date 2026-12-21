import { fieldCells, fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import { joint, type Parts } from './miniatures.ts'
import { tileX, tileZ } from './playback.ts'
import { active, moves, spotted, type Tactical } from './tactics.ts'

// Deck, cladding and running lights. Keep navigation colours consistent across sites.
const palette = {
  hangar: [0x425973, 0x6b849a, 0xffbd53],
  lab: [0x345760, 0x83c9c5, 0x59ffcf],
  wreck: [0x4e3c40, 0xb95f42, 0xff6634],
  station: [0x414859, 0xd38343, 0xffbc60],
  outpost: [0x935638, 0xbb7850, 0xffcf6a],
}
const biomes = [palette.outpost, [0x56819b, 0x92c9dc, 0xa0faff], [0x355444, 0x68916c, 0xb3ef81]]
const dark = 0x0a121c
const steel = 0x405162

// Mechanical edge modules sit below the walkable deck, so rotating the
// camera cannot put a foreground wall between a soldier and the player.
function perimeter(b: Parts, lamp: number, light: boolean, gallery: number) {
  const add = b.add.bind(b)
  add(b.root, 'armor', 0, -0.36, 0, fieldWidth, 0.43, fieldHeight, 0x141e2e)
  for (let side = 0; side < 4; side++) {
    const count = side % 2 ? fieldHeight : fieldWidth
    const edge = joint(b.root)
    edge.rotation.y = side * Math.PI / 2
    for (let i = 0; i < count; i++) {
      const x = i + 0.5 - count / 2
      const module = joint(edge, x, 0, (side % 2 ? fieldWidth : fieldHeight) / 2)
      const col = [i, fieldWidth - 1, fieldWidth - 1 - i, 0][side]
      const h = gallery && col >= gallery ? 0.96 : 0
      add(module, 'block', 0, h / 2 - 0.29, 0.08, 0.985, h + 0.52, 0.21, dark)
      add(module, 'armor', 0, h - 0.057, 0.08, 0.956, 0.114, 0.186, steel)
      if (i % 3 === 0) {
        add(module, 'light', 0, h + 0.006, 0.071, 0.68, 0.018, 0.047, lamp)
        add(module, 'pool', 0, h + 0.039, -0.08, 1.94, 1, 1.25, lamp)
      }
      add(module, 'block', 0, h - 0.23, 0.19, 0.94, 0.172, 0.052, steel)
      add(module, 'light', 0, h - 0.23, 0.22, 0.717, 0.037, 0.012, i % 2 ? 0x4fafff : lamp)
      if (light) continue
      for (const s of [-1, 1]) {
        add(module, 'armor', s * 0.39, h / 2 - 0.3, 0.194, 0.114, h + 0.51, 0.12, 0x344254)
        add(module, 'drum', 0, -0.42 + s * 0.065, 0.18, 0.067, 1, 0.067, s > 0 ? steel : 0x88563a).rotation.z = Math.PI / 2
      }
      if (i % 3 !== 0)
        for (let k = -2; k <= 2; k++)
          add(module, 'block', k * 0.123, h + 0.004, 0.08, 0.073, 0.011, 0.138, dark).rotation.y = 0.34
    }
  }
}

function generator(b: Parts, base: ReturnType<typeof joint>) {
  const add = b.add.bind(b)
  for (const y of [0.078, 0.64]) add(base, 'armor', 0, y, 0, 0.81, 0.14, 0.76, 0xc96522)
  add(base, 'drum', 0, 0.35, 0, 0.57, 0.56, 0.57, dark)
  for (let i = 0; i < 5; i++) add(base, 'hoop', 0, 0.2 + i * 0.08, 0, 0.68, 1, 0.68, 0xff9822)
  for (const s of [-1, 1]) {
    add(base, 'drum', 0.321 * s, 0.34, 0.238, 0.102, 0.61, 0.102, dark)
    add(base, 'drum', 0.321 * s, 0.34, -0.238, 0.102, 0.61, 0.102, steel)
  }
  add(base, 'light', 0, 0.711, 0, 0.46, 0.013, 0.14, 0xffc148)
  add(base, 'pool', 0, 0.747, 0, 1.9, 1, 1.9, 0xff691a)
}

function stairway(b: Parts, base: ReturnType<typeof joint>) {
  const add = b.add.bind(b)
  for (let step = -2; step <= 2; step++) {
    const x = step * 0.2, y = step * 0.096
    add(base, 'block', x, y - 0.091, 0, 0.199, 0.182, 0.985, steel)
    add(base, 'light', x - 0.085, y, 0, 0.029, 0.009, 0.79, 0x67ebff)
  }
  for (const s of [-1, 1]) {
    add(base, 'block', 0, 0.037, s * 0.459, 1.11, 0.082, 0.088, dark).rotation.z = 0.448
    add(base, 'light', 0, 0.08, s * 0.459, 1.11, 0.012, 0.025, 0x7dfff5).rotation.z = 0.448
  }
}

export function buildField(b: Parts, t: Tactical, light: boolean, filming = false) {
  const field = t.field!
  const site = field.site
  const outside = site === 'outpost'
  const [floor, panel, lamp] = outside ? biomes[t.terrain] || palette.outpost : palette[site]
  const u = active(t)
  const reach = new Set(!filming && u.ap ? moves(t, u) : [])
  b.reset()
  const add = b.add.bind(b)
  add(b.root, 'block', 0, -0.17, 0, fieldWidth + 0.15, 0.18, fieldHeight + 0.15, dark)
  if (!outside) {
    perimeter(b, lamp, light, field.gallery)
    if (site === 'hangar' || site === 'station') {
      const start = field.gallery ? field.gallery + 0.95 : 13.47
      add(b.root, 'stencil', start - fieldWidth / 2, field.gallery ? 0.97 : 0.013, -4.79,
        1.84, 1, 1.84, 0xaac9db)
    }
  }
  for (const p of fieldCells) {
    const y = heightAt(field, p)
    const base = joint(b.root, tileX(p, field), y, tileZ(p, field))
    const seen = spotted(t, p)
    const selected = !filming && u.pos === p
    const moving = reach.has(p)
    const edge = selected ? 0xffba4c : moving ? 0x60ddff : y ? 0x458ba2 : seen ? 0x162231 : 0x090f1b
    const face = selected ? 0xb06b2c : moving ? 0x23678a : seen ? floor : 0x1a2535
    const clad = seen ? panel : 0x334255
    const glow = seen ? lamp : 0x455769
    if (field.steps.includes(p)) {
      if (moving) add(base, 'light', 0, 0.047, 0, 0.63, 0.022, 0.105, 0xffde83).rotation.z = 0.448
      add(base, 'block', 0, -y / 2 - 0.175, 0, 0.995, y - 0.13, 0.985, dark)
      stairway(b, base)
      continue
    }
    add(base, 'block', 0, -(y + 0.12) / 2, 0, 0.99, y + 0.08, 0.99, edge)
    const plate = add(base, outside ? 'armor' : 'plating', 0, -0.035, 0, 0.963, 0.07, 0.963, face)
    if (outside) plate.scale.set(0.96, 0.072, 0.96)
    else plate.rotation.y = Math.PI / 2 * ((p * 7 + Math.floor(p / 16)) % 4)
    if (field.gallery && p % fieldWidth === field.gallery && !field.steps.includes(p - 1)) {
      add(base, 'block', -0.5, -0.49, 0, 0.037, 0.93, 0.985, dark)
      add(base, 'plating', -0.53, -0.46, 0, 0.04, 0.66, 0.87, steel)
      add(base, 'light', -0.551, -0.15, 0, 0.018, 0.03, 0.71, glow)
      for (const side of [-1, 1])
        add(base, 'block', -0.55, -0.49, side * 0.417, 0.124, 0.94, 0.088, clad)
      for (let n = -2; n <= 2; n++)
        add(base, 'block', -0.372, 0.007, n * 0.19, 0.129, 0.011, 0.085, seen ? 0xf0ae51 : 0x936747).rotation.y = 0.56
    }
    if (t.cover.includes(p))
      add(base, 'contact', 0, 0.017, 0, 1.83, 1, 1.75, 0x000000)
    if (field.live.includes(p)) {
      add(base, 'block', 0, 0.006, 0, 0.94, 0.012, 0.61, dark)
      for (let k = -2; k <= 2; k++)
        add(base, 'light', k * 0.163, 0.017, 0, 0.092, 0.012, 0.556, 0xff7027).rotation.y = 0.34
      add(base, 'pool', 0, 0.028, 0, 1.84, 1, 1.78, 0xff590d)
    }
    if (t.units.some(v => v.inbound && v.pos === p)) {
      add(base, 'hoop', 0, 0.024, 0, 0.84, 1, 0.84, 0xff3554)
      add(base, 'pool', 0, 0.026, 0, 1.63, 1, 1.63, 0xdd1942)
    }
    if (field.doors.includes(p)) {
      // Rotate shutters to follow the wall they interrupt.
      if (t.walls.includes(p + fieldWidth) || t.walls.includes(p - fieldWidth)) base.rotation.y = Math.PI / 2
      const locked = t.walls.includes(p)
      for (const side of [-1, 1]) {
        add(base, 'block', side * 0.45, 0.37, 0, 0.1, 0.74, 0.46, steel)
        add(base, 'light', 0, 0.014, side * 0.28, 0.8, 0.022, 0.047, locked ? 0xffa837 : 0x54e4be)
      }
      if (locked) {
        add(base, 'block', 0, 0.32, 0, 0.84, 0.64, 0.31, dark)
        for (let i = 0; i < 4; i++)
          add(base, 'block', 0, 0.09 + i * 0.154, 0, 0.8, 0.118, 0.34, seen ? 0xdc7822 : 0x704327)
        add(base, 'light', 0, 0.65, 0, 0.8, 0.023, 0.075, 0xffae38)
        continue
      }
    } else if (t.walls.includes(p)) {
      add(base, 'block', 0, 0.34, 0, 0.99, 0.68, 0.99, seen ? steel : 0x172332)
      if (!light) for (let i = 0; i < 4; i++) {
        const side = joint(base)
        side.rotation.y = i * Math.PI / 2
        add(side, 'plating', 0, 0.369, 0.497, 0.716, 0.54, 0.047, clad)
        add(side, 'block', 0.373, 0.356, 0.496, 0.094, 0.634, 0.1, dark)
        add(side, 'light', 0.373, 0.493, 0.55, 0.036, 0.216, 0.01, glow)
      }
      add(base, 'armor', 0, 0.676, 0, 0.96, 0.09, 0.96, clad)
      for (const s of [-1, 1]) {
        add(base, 'block', s * 0.33, 0.728, 0, 0.085, 0.025, 0.95, dark)
        add(base, 'light', s * 0.33, 0.743, 0, 0.04, 0.01, 0.4, glow)
      }
      continue
    } else if (t.cover.includes(p)) {
      if (p === field.generator) {
        generator(b, base)
      } else if (field.tanks.includes(p)) {
        add(base, 'pool', 0, 0.019, 0, 1.51, 1, 1.51, 0xff5212)
        add(base, 'drum', 0, 0.28, 0, 0.55, 0.56, 0.55, seen ? 0xde3923 : 0x682e33)
        for (const h of [0.06, 0.46]) add(base, 'drum', 0, h, 0, 0.59, 0.08, 0.59, dark)
        add(base, 'drum', 0, 0.58, 0, 0.26, 0.09, 0.26, steel)
        add(base, 'hoop', 0, 0.569, 0, 0.47, 1, 0.47, seen ? 0xffaf39 : 0x8a4c37)
        for (const s of [-1, 1])
          add(base, 'light', 0, 0.27, s * 0.272, 0.06, 0.21, 0.025, seen ? 0xffc951 : 0x85503a)
      } else if (outside) {
        for (let j = -1; j <= 1; j++)
          add(base, 'rock', j * 0.27, 0.17, j * -0.13, 0.47, j ? 0.46 : 0.7, 0.56, clad).rotation.z = j
      } else if (site === 'station') {
        // A ribbed pressure vessel with twin end caps and a top gauge.
        add(base, 'armor', 0, 0.091, 0, 0.82, 0.182, 0.71, dark)
        add(base, 'drum', 0, 0.3, 0, 0.49, 0.82, 0.49, clad).rotation.z = Math.PI / 2
        for (const s of [-1, 1]) {
          add(base, 'drum', s * 0.29, 0.3, 0, 0.52, 0.078, 0.52, dark).rotation.z = Math.PI / 2
          add(base, 'drum', s * 0.412, 0.3, 0, 0.34, 0.048, 0.34, steel).rotation.z = Math.PI / 2
        }
        add(base, 'drum', 0, 0.545, 0, 0.23, 0.062, 0.23, dark)
        add(base, 'light', 0, 0.577, 0, 0.123, 0.008, 0.043, glow)
      } else if (site === 'wreck') {
        const server = joint(base)
        server.rotation.y = (p % 5 - 2) * 0.15
        add(server, 'armor', 0, 0.245, 0, 0.76, 0.49, 0.56, dark)
        for (const s of [-1, 1]) {
          add(server, 'armor', s * 0.336, 0.27, 0, 0.073, 0.53, 0.63, clad)
          for (let i = 0; i < 4; i++) {
            add(server, 'block', 0, 0.09 + i * 0.104, s * 0.28, 0.55, 0.079, 0.046, steel)
            add(server, 'light', 0.13, 0.09 + i * 0.104, s * 0.312, 0.17, 0.024, 0.019, glow)
          }
        }
      } else if (site === 'lab') {
        add(base, 'drum', 0, 0.24, 0, 0.64, 0.48, 0.64, clad)
        add(base, 'drum', 0, 0.5, 0, 0.72, 0.08, 0.72, dark)
        add(base, 'hoop', 0, 0.55, 0, 0.58, 1, 0.58, glow)
        add(base, 'dome', 0, 0.54, 0, 0.49, 0.22, 0.49, clad)
      } else {
        for (let j = -2; j <= 2; j++)
          add(base, 'block', j * 0.082, 0.466, -0.217, 0.045, 0.018, 0.156, seen ? 0xfcb442 : 0x765e46).rotation.y = 0.42
        add(base, 'armor', 0, 0.23, 0, 0.82, 0.46, 0.74, clad)
        for (const s of [-1, 1]) add(base, 'block', s * 0.24, 0.24, 0, 0.078, 0.5, 0.77, dark)
        for (const s of [-1, 1]) {
          add(base, 'plating', 0, 0.232, s * 0.37, 0.35, 0.319, 0.02, steel)
          add(base, 'light', 0, 0.264, s * 0.386, 0.136, 0.026, 0.01, glow)
          add(base, 'block', s * 0.39, 0.416, 0, 0.075, 0.116, 0.715, steel)
        }
        add(base, 'light', 0, 0.47, 0, 0.25, 0.02, 0.07, glow)
      }
      continue
    }
    if (field.broken.includes(p)) {
      const hot = field.ruptured.includes(p) || p === field.generator
      add(base, 'contact', 0, 0.012, 0, 1.59, 1, 1.42, 0x010102)
      if (hot) {
        add(base, 'drum', 0, 0.034, 0, 0.55, 0.068, 0.55, dark)
        add(base, 'pool', 0, 0.123, 0, 1.65, 1, 1.65, 0xff4715)
      }
      for (let j = 0; j < 9; j++) {
        const a = j * 2.4 + p
        const r = 0.22 + 0.16 * Math.sin(j * 13 + p)
        const x = Math.sin(a) * r, z = Math.cos(a) * r
        const piece = add(base, j % 2 ? 'rock' : 'block', x, 0.057, z, 0.123, 0.064,
          0.11 + (j % 3) * 0.054, j % 3 === 0 ? (hot ? 0x953519 : clad) : dark)
        piece.rotation.set(0.43 * Math.cos(a), a, 0.67 * Math.sin(a))
        if (hot && j % 2)
          add(base, 'light', x, 0.092, z, 0.089, 0.013, 0.027, 0xff9d29).rotation.copy(piece.rotation)
      }
    } else if (!light && outside && seen && p % 3 === 0) {
      for (let j = -1; j <= 1; j++)
        add(base, 'rock', 0.32 + j * 0.06, 0.054, 0.34, 0.06, 0.19, 0.08, panel).rotation.z = -j * 0.53
    } else if (!light && site === 'station' && p % 3 === 1) {
      for (let j = -2; j <= 2; j++) add(base, 'block', j * 0.103, 0.004, 0.29, 0.066, 0.009, 0.17, dark)
    } else if (!light && site === 'wreck' && p % 3 === 0) {
      // Broken, half-buried cable trays mark the decompression path.
      add(base, 'contact', 0, 0.012, 0.21, 0.98, 1, 0.58, 0x090a0f)
      for (let k = 0; k < 3; k++)
        add(base, 'block', 0.14 * Math.sin(p * k), 0.019, 0.13 * k,
          0.39 - k * 0.1, 0.027, 0.061, k ? steel : dark).rotation.y = p + k
      if (p % 4 === 0) add(base, 'light', 0.14, 0.043, 0.24, 0.115, 0.011, 0.027, 0xff5537).rotation.y = p
    } else if (!light && site === 'lab' && p % 2 === 1) {
      add(base, 'light', 0, 0.005, -0.39, 0.28, 0.01, 0.023, glow)
    }
    if (selected || moving)
      add(base, 'pool', 0, 0.018, 0, 1.18, 1, 1.18, selected ? 0xff8c20 : 0x0887b3)
    if (site === 'hangar' && !field.gallery && (p % fieldWidth === 4 || p % fieldWidth === 10)) {
      add(base, 'block', 0.325, 0.006, 0, 0.069, 0.012, 0.9, seen ? 0xffc16b : 0x62492c)
      add(base, 'block', 0.225, 0.006, -0.215, 0.032, 0.012, 0.47, seen ? 0xd4e3e3 : steel)
    }
    if (y || selected || moving)
      for (const s of [-1, 1])
        add(base, 'light', s * 0.433, 0.013, 0, 0.027, 0.018, 0.68, y ? (seen ? 0x76ffdf : 0x3a686e) : edge)
    if (t.extraction && p === t.exit) {
      add(base, 'pool', 0, 0.018, 0, 1.87, 1, 1.87, 0x17ff88)
      add(base, 'hoop', 0, 0.024, 0, 0.91, 1, 0.91, 0x54efba)
    } else if (p === t.objective) {
      add(base, 'pool', 0, 0.026, 0, 2.12, 1, 2.12, 0xffae22)
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, 0xffc74b)
      if (t.extraction && t.carrier < 0) {
        add(base, 'armor', 0, 0.292, -0.05, 0.37, 0.406, 0.26, 0xffb747)
        add(base, 'dome', 0, 0.58, -0.02, 0.26, 0.286, 0.255, 0xe4dac7)
        add(base, 'armor', 0, 0.59, 0.068, 0.23, 0.115, 0.112, dark)
        for (const s of [-1, 1]) {
          add(base, 'armor', s * 0.115, 0.12, 0.094, 0.16, 0.211, 0.348, dark)
          add(base, 'armor', s * 0.196, 0.318, 0.067, 0.105, 0.237, 0.145, 0xc48123).rotation.x = -0.56
        }
      } else if (outside) add(base, 'rock', 0.27, 0.17, 0, 0.21, 0.57, 0.27, 0xffbf37).rotation.z = -0.31
      else {
        add(base, 'armor', 0, 0.19, -0.32, 0.54, 0.38, 0.19, steel)
        add(base, 'light', 0, 0.39, -0.3, 0.45, 0.04, 0.18, 0xffc74b).rotation.x = 0.4
      }
    }
  }
  b.update(true)
}
