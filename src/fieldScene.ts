import { fieldCells, fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import { joint, type Parts } from './miniatures.ts'
import { tileX, tileZ } from './playback.ts'
import { active, moves, spotted, type Tactical } from './tactics.ts'

// Deck, cladding and running lights. Keep navigation colours consistent across sites.
const palette = {
  hangar: [0x203449, 0x526e83, 0xffbd53],
  lab: [0x214042, 0x729ea0, 0x59ffcf],
  wreck: [0x35272c, 0x894535, 0xff6634],
  station: [0x312f36, 0xb47439, 0xffbc60],
  outpost: [0x935638, 0xbb7850, 0xffcf6a],
}
const biomes = [palette.outpost, [0x56819b, 0x92c9dc, 0xa0faff], [0x355444, 0x68916c, 0xb3ef81]]
const dark = 0x0a121c
const steel = 0x405162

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
  for (const p of fieldCells) {
    const y = heightAt(field, p)
    const base = joint(b.root, tileX(p, field), y, tileZ(p, field))
    const seen = spotted(t, p)
    const selected = !filming && u.pos === p
    const moving = reach.has(p)
    const edge = selected ? 0xffba4c : moving ? 0x60ddff : y ? 0x458ba2 : seen ? steel : 0x1e2a39
    const face = selected ? 0x805021 : moving ? 0x205574 : seen ? floor : 0x101a27
    const clad = seen ? panel : 0x2c3845
    const glow = seen ? lamp : 0x455769
    add(base, 'block', 0, -(y + 0.12) / 2, 0, 0.99, y + 0.08, 0.99, edge)
    add(base, light ? 'block' : 'armor', 0, -0.035, 0, 0.943, 0.07, 0.943, face)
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
      add(base, 'armor', 0, 0.676, 0, 0.96, 0.09, 0.96, clad)
      for (const s of [-1, 1]) {
        add(base, 'block', s * 0.33, 0.728, 0, 0.085, 0.025, 0.95, dark)
        add(base, 'light', s * 0.33, 0.743, 0, 0.04, 0.01, 0.4, glow)
      }
      continue
    } else if (t.cover.includes(p)) {
      if (field.tanks.includes(p)) {
        add(base, 'drum', 0, 0.28, 0, 0.55, 0.56, 0.55, seen ? 0xde3923 : 0x682e33)
        for (const h of [0.06, 0.46]) add(base, 'drum', 0, h, 0, 0.59, 0.08, 0.59, dark)
        add(base, 'drum', 0, 0.58, 0, 0.26, 0.09, 0.26, steel)
        add(base, 'hoop', 0, 0.569, 0, 0.47, 1, 0.47, seen ? 0xffaf39 : 0x8a4c37)
        for (const s of [-1, 1])
          add(base, 'light', 0, 0.27, s * 0.272, 0.06, 0.21, 0.025, seen ? 0xffc951 : 0x85503a)
      } else if (outside) {
        for (let j = -1; j <= 1; j++)
          add(base, 'rock', j * 0.27, 0.17, j * -0.13, 0.47, j ? 0.46 : 0.7, 0.56, clad).rotation.z = j
      } else if (site === 'lab') {
        add(base, 'drum', 0, 0.24, 0, 0.64, 0.48, 0.64, clad)
        add(base, 'drum', 0, 0.5, 0, 0.72, 0.08, 0.72, dark)
        add(base, 'hoop', 0, 0.55, 0, 0.58, 1, 0.58, glow)
        add(base, 'dome', 0, 0.54, 0, 0.49, 0.22, 0.49, clad)
      } else {
        if (site === 'wreck') base.rotation.y = (p % 5 - 2) * 0.15
        add(base, 'armor', 0, 0.23, 0, 0.82, 0.46, 0.74, clad)
        for (const s of [-1, 1]) add(base, 'block', s * 0.24, 0.24, 0, 0.078, 0.5, 0.77, dark)
        add(base, 'light', 0, 0.47, 0, 0.25, 0.02, 0.07, glow)
      }
      continue
    }
    if (field.broken.includes(p)) {
      for (let j = -2; j <= 2; j++)
        add(base, 'rock', j * 0.17, 0.028, Math.cos(j * 3) * 0.3, 0.21, 0.1, 0.16, clad)
    } else if (!light && outside && seen && p % 3 === 0) {
      for (let j = -1; j <= 1; j++)
        add(base, 'rock', 0.32 + j * 0.06, 0.054, 0.34, 0.06, 0.19, 0.08, panel).rotation.z = -j * 0.53
    } else if (!light && site === 'hangar' && p % fieldWidth === 3) {
      add(base, 'block', -0.34, 0.004, 0, 0.069, 0.008, 0.81, glow)
    } else if (!light && site === 'station' && p % 3 === 1) {
      for (let j = -2; j <= 2; j++) add(base, 'block', j * 0.103, 0.004, 0.29, 0.066, 0.009, 0.17, dark)
    } else if (!light && site === 'wreck' && p % 3 === 0) {
      add(base, 'block', 0, 0.009, 0.31, 0.66, 0.018, 0.055, clad).rotation.y = p
    } else if (!light && site === 'lab' && p % 2 === 1) {
      add(base, 'light', 0, 0.005, -0.39, 0.28, 0.01, 0.023, glow)
    }
    if (y || selected || moving)
      for (const s of [-1, 1])
        add(base, 'light', s * 0.433, 0.013, 0, 0.027, 0.018, 0.68, y ? (seen ? 0x76ffdf : 0x3a686e) : edge)
    if (t.extraction && p === t.exit) {
      add(base, 'hoop', 0, 0.024, 0, 0.91, 1, 0.91, 0x54efba)
    } else if (p === t.objective) {
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, 0xffc74b)
      if (outside) add(base, 'rock', 0.27, 0.17, 0, 0.21, 0.57, 0.27, 0xffbf37).rotation.z = -0.31
      else {
        add(base, 'armor', 0, 0.19, -0.32, 0.54, 0.38, 0.19, steel)
        add(base, 'light', 0, 0.39, -0.3, 0.45, 0.04, 0.18, 0xffc74b).rotation.x = 0.4
      }
    }
  }
  b.update(true)
}
