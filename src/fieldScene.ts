import { comingRound } from './drum.ts'
import { holed } from './frigate.ts'
import { ownSet } from './halfway.ts'
import { ahead, contained } from './freight.ts'
import { countryOf, ferny, spot } from './country.ts'
import { deckPlan } from './operations.ts'
import { fieldCells, fieldHeight, fieldWidth, climbTurn, heightAt, type Battlefield } from './battlefield.ts'
import { failing } from './rupture.ts'
import { crowds, nextStep } from './berth.ts'
import { nextStop, raked, rolling } from './wagons.ts'
import { fuseBox, nextOut } from './lights.ts'
import { stirring } from './risen.ts'
import { noise } from './particles.ts'
import { joint, type Parts } from './miniatures.ts'
import { tileX, tileZ } from './playback.ts'
import type { Zone } from './reach.ts'
import { active, moves, dashes, spotted, type Tactical, splash } from './tactics.ts'

// Deck, cladding and running lights. Keep navigation colours consistent across sites.
const palette = {
  hangar: [0x4c545a, 0x767c7a, 0xffb65a],
  lab: [0x47565a, 0x8a9c98, 0x7fe3c8],
  wreck: [0x4a4240, 0x87543f, 0xff6a38],
  station: [0x4a4b4f, 0x9a6f49, 0xffb566],
  counting: [0x46524a, 0x6d7a68, 0x9be08a],
  marigold: [0x5a4a3c, 0x7a6450, 0xffa648],
  foundry: [0x33303c, 0x6a5b80, 0xb99cff],
  post: [0x42474a, 0x5f6a68, 0x9fd0b8],
  outpost: [0x6d5646, 0x84705c, 0xffc476],
}
const biomes = [palette.outpost, [0x6c8390, 0x93a9b1, 0xb4eaf0], [0x3f4d41, 0x647262, 0xb7d68a]]
// A ship looks like the people who fly it, whatever the room is for.
const owners: Record<string, readonly [number, number, number]> = {
  raider: [0x4a3b31, 0x6b4a36, 0xff8a3c],
  machine: [0x24272c, 0x3d434b, 0xb08cff],
  alien: [0x2f2940, 0x54436b, 0x4ff0d2],
}
// Four places in the story that nobody would mistake for anywhere else.
const sets: Record<string, readonly [number, number, number]> = {
  archive: [0x46524a, 0x6d7a68, 0x9be08a],
  lodgings: [0x5a4a3c, 0x7a6450, 0xffa648],
  customs: [0x4b4f50, 0x86703a, 0xffc93c],
  liner: [0x33231c, 0xb9a888, 0xffd9a0],
}
export const dressing = (t: Tactical) => t.look || (t.plan === 'toll' ? 'customs' : t.plan === 'ninth' ? 'liner' : '')
const dark = 0x101112
const blend = (a: number, b: number, k: number) =>
  [16, 8, 0].reduce((c, s) => c | (Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s), 0)
const steel = 0x45484a

// Mechanical edge modules sit below the walkable deck, so rotating the
// camera cannot put a foreground wall between a soldier and the player.
function perimeter(b: Parts, lamp: number, light: boolean, field: Battlefield, filming: boolean) {
  const add = b.add.bind(b)
  add(b.root, 'armor', 0, -0.36, 0, fieldWidth, 0.43, fieldHeight, 0x141e2e)
  for (let side = 0; side < 4; side++) {
    const count = side % 2 ? fieldHeight : fieldWidth
    const edge = joint(b.root)
    edge.rotation.y = side * Math.PI / 2
    for (let i = 0; i < count; i++) {
      const x = i + 0.5 - count / 2
      const module = joint(edge, x, 0, (side % 2 ? fieldWidth : fieldHeight) / 2)
      const col = [i, fieldWidth - 1, fieldWidth - 1 - i, 0][side], row = [fieldHeight - 1, fieldHeight - 1 - i, 0, i][side]
      const h = field.loft.has(row * fieldWidth + col) ? heightAt(field, row * fieldWidth + col) : 0
      add(module, 'block', 0, h / 2 - 0.29, 0.08, 0.985, h + 0.52, 0.21, dark)
      add(module, 'armor', 0, h - 0.057, 0.08, 0.956, 0.114, 0.186, steel)
      if (i % 3 === 0) {
        // One lamp in three still works. A ring of lit edges reads as a mat.
        const lit = i % 9 === 3
        add(module, 'light', 0, h + 0.006, 0.071, 0.68, 0.018, 0.047, lit ? lamp : 0x22272b)
        if (lit) add(module, 'pool', 0, h + 0.039, -0.08, 1.94, 1, 1.25, lamp)
      }
      add(module, 'block', 0, h - 0.23, 0.19, 0.94, 0.172, 0.052, steel)
      if (!filming && i % 6 === 1) add(module, 'light', 0, h - 0.23, 0.22, 0.717, 0.037, 0.012, lamp)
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

function stairway(b: Parts, base: ReturnType<typeof joint>, filming: boolean) {
  const add = b.add.bind(b)
  for (let step = -2; step <= 2; step++) {
    const x = step * 0.2, y = step * 0.096
    add(base, 'block', x, y - 0.091, 0, 0.199, 0.182, 0.985, steel)
    add(base, filming ? 'block' : 'light', x - 0.085, y, 0, 0.029, 0.009, 0.79, filming ? 0x7a5120 : 0x67ebff)
  }
  for (const s of [-1, 1]) {
    add(base, 'block', 0, 0.037, s * 0.459, 1.11, 0.082, 0.088, dark).rotation.z = 0.448
    add(base, filming ? 'block' : 'light', 0, 0.08, s * 0.459, 1.11, 0.012, 0.025, filming ? 0x55585a : 0x7dfff5).rotation.z = 0.448
  }
}

// Beyond the playable tiles: apron, ribbed walls, conduit, lamps and trusses.
// Only filmed, so it never hides the board from the planning camera.
function hall(b: Parts, lamp: number, light: boolean, wreck: boolean, kitted: boolean) {
  const add = b.add.bind(b)
  const reach = 3.4, tall = 4.4
  const w = fieldWidth + reach * 2, d = fieldHeight + reach * 2
  add(b.root, 'block', 0, -0.62, 0, w, 0.1, d, 0x1a1c1e)
  if (!kitted) for (let side = 0; side < 4; side++) {
    const wall = joint(b.root)
    wall.rotation.y = side * Math.PI / 2
    const span = side % 2 ? d : w, depth = (side % 2 ? w : d) / 2
    add(wall, 'block', 0, tall / 2 - 0.6, depth + 0.2, span, tall, 0.2, 0x24282b)
    const bays = Math.round(span / 2.2)
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) / bays * span - span / 2
      const bay = joint(wall, x, 0, depth)
      if (wreck && (i * 5 + side) % 7 === 0) bay.rotation.z = 0.09
      add(bay, 'armor', -1.05, tall / 2 - 0.6, 0, 0.22, tall, 0.36, 0x3a3c3b)
      add(bay, 'plating', 0, 0.35, 0.05, 1.8, 1.55, 0.09, i % 3 ? 0x45494a : 0x54483c)
      add(bay, 'plating', 0, 2.1, 0.05, 1.8, 1.5, 0.09, 0x383d40)
      add(bay, 'block', 0, 1.22, -0.08, 2.2, 0.16, 0.2, 0x211f1d)
      for (const y of [2.96, 3.14]) add(bay, 'drum', 0, y, -0.12, 0.1, 2.2, 0.1, y > 3 ? 0x5c4635 : 0x3c4346).rotation.z = Math.PI / 2
      if ((i + side) % 2 === 0 && !(wreck && i % 4 === 0)) {
        add(bay, 'block', 0, 1.62, -0.05, 0.9, 0.14, 0.14, 0x15171a)
        add(bay, 'light', 0, 1.6, -0.13, 0.74, 0.06, 0.03, lamp)
        const wash = add(bay, 'pool', 0, 1.2, -0.01, 3.2, 1, 3, lamp)
        wash.rotation.x = -Math.PI / 2
      }
      if (light) continue
      if (i % 3 === 1) {
        add(bay, 'armor', 0.2, -0.22, -0.7, 0.9, 0.66, 0.7, 0x4b4335)
        add(bay, 'block', 0.2, -0.05, -0.7, 0.93, 0.07, 0.73, 0x1b1a18)
        add(bay, 'armor', -0.45, -0.34, -0.95, 0.42, 0.42, 0.42, 0x3e4648)
      } else if (i % 3 === 2)
        for (const s of [-0.3, 0.15]) add(bay, 'drum', s, -0.24, -0.6, 0.38, 0.62, 0.38, s > 0 ? 0x5a2f25 : 0x3f4a45)
    }
  }
  for (let i = -3; i <= 3; i++) {
    const beam = joint(b.root, i * 3.1, 3.7, 0)
    if (wreck && i === 1) beam.rotation.x = 0.07
    for (const y of [0, 0.4]) add(beam, 'block', 0, y, 0, 0.14, 0.09, d, 0x2a2b2b)
    for (let j = 0; j < 12; j++) add(beam, 'block', 0, 0.2, (j - 5.5) * d / 12, 0.06, 0.06, d / 11, 0x242626).rotation.x = j % 2 ? 0.27 : -0.27
    if (i % 2 === 0) for (const z of [-3.6, 3.6]) {
      add(beam, 'armor', 0, -0.12, z, 0.5, 0.14, 1.5, 0x17191b)
      add(beam, 'light', 0, -0.2, z, 0.34, 0.02, 1.3, 0xffe1b0)
    }
  }
}
// The Veyri grow their cells. This is what they grow them from.
function crystals(b: Parts, base: ReturnType<typeof joint>, p: number, seen: boolean) {
  b.add(base, 'rock', 0, 0.06, 0, 0.78, 0.22, 0.74, 0x2a2733).rotation.y = p
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + p, tall = 0.42 + 0.4 * noise(p * 3 + i)
    const shard = b.add(base, 'armor', Math.cos(a) * 0.2, tall * 0.42, Math.sin(a) * 0.2, 0.17, tall, 0.17, seen ? (i % 2 ? 0x7a5fc4 : 0x4f7fb4) : 0x37324c)
    shard.rotation.set(Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35)
  }
  b.add(base, 'light', 0, 0.34, 0, 0.09, 0.6, 0.09, seen ? 0xb59cff : 0x4b4470).rotation.y = 0.78
}
// One thing per site that you would describe if you had to say where you were.
function landmark(b: Parts, site: string, lamp: number) {
  const add = b.add.bind(b)
  for (const end of [0, 1]) {
    const base = joint(b.root)
    base.rotation.y = end * Math.PI
    const spot = joint(base, -2.5, -0.55, -(fieldHeight / 2 + 1.75))
    if (site === 'hangar') {
      // A dropship with its ramp down and one engine out for repair.
      add(spot, 'armor', 0, 1.15, 0, 5.2, 1.3, 1.7, 0x4b4f4c)
      add(spot, 'armor', 2.9, 0.98, 0, 1.6, 0.8, 1.2, 0x3c4140)
      add(spot, 'block', 3.1, 1.32, 0.3, 0.8, 0.2, 0.7, 0x0d1518)
      add(spot, 'plating', -0.3, 1.2, 0.87, 2.4, 0.7, 0.04, 0x6b4a2c)
      for (const x of [-2.1, -0.9, 1.2, 2]) add(spot, 'block', x, 1.15, 0.87, 0.07, 1.25, 0.06, 0x1a1c1d)
      for (const x of [-1.9, 1.5]) {
        add(spot, 'drum', x, 1.95, 0.4, 0.62, 1.2, 0.62, 0x35393a).rotation.z = Math.PI / 2
        add(spot, 'drum', x - 0.62, 1.95, 0.4, 0.5, 0.06, 0.5, 0x0b0c0d).rotation.z = Math.PI / 2
        for (const z of [-0.5, 0.6]) add(spot, 'block', x, 0.28, z, 0.13, 0.62, 0.13, 0x2a2d2e)
      }
      add(spot, 'light', 0.4, 1.68, 0.88, 0.5, 0.05, 0.03, lamp)
    } else if (site === 'cells') {
      // Five cells, grown shut. Somebody is sitting in two of them.
      for (let i = 0; i < 5; i++) {
        const cell = joint(spot, -3 + i * 1.6, 0, 0.1)
        add(cell, 'block', 0, 1.1, -0.62, 1.5, 2.3, 0.1, 0x15141c)
        add(cell, 'armor', 0, 0.06, -0.1, 1.5, 0.14, 1.1, 0x2c2936)
        for (const s of [-1, 1]) add(cell, 'armor', s * 0.76, 1.15, -0.1, 0.14, 2.4, 1.1, 0x34303f)
        for (let k = 0; k < 5; k++) {
          const bar = add(cell, k === 2 ? 'light' : 'armor', -0.56 + k * 0.28, 1.15, 0.42, k === 2 ? 0.05 : 0.11, 2.3, k === 2 ? 0.05 : 0.11, k === 2 ? 0x9f86ff : k % 2 ? 0x6d58ad : 0x4a74a6)
          bar.rotation.set(0, 0.78, 0.05 * (noise(i * 5 + k) - 0.5))
        }
        if (i % 3 === 1) {
          add(cell, 'dome', 0.1, 0.72, -0.3, 0.24, 0.3, 0.24, 0x4a4038)
          add(cell, 'armor', 0.1, 0.42, -0.28, 0.42, 0.52, 0.34, 0x4c4436)
          add(cell, 'armor', 0.1, 0.24, 0.02, 0.4, 0.18, 0.5, 0x3a352d)
        }
        add(cell, 'pool', 0, 0.16, 0.1, 1.7, 1, 1.5, 0x7a5cff)
      }
    } else if (site === 'lab') {
      // Cold sleep. Most of the lamps are out.
      for (let i = 0; i < 8; i++) {
        const pod = joint(spot, -3.4 + i * 1, 0, 0.3)
        const dead = i % 3 !== 1
        add(pod, 'armor', 0, 1.1, -0.18, 0.82, 2.3, 0.5, 0x3b4244)
        add(pod, 'drum', 0, 1.16, 0.1, 0.6, 1.75, 0.6, dead ? 0x10181a : 0x274a48)
        for (const y of [0.24, 1.16, 2.08]) add(pod, 'drum', 0, y, 0.1, 0.66, 0.08, 0.66, 0x202426)
        add(pod, 'light', 0, 2.24, 0.24, 0.34, 0.05, 0.05, dead ? 0x3a0f0a : lamp)
        if (!dead) add(pod, 'pool', 0, 1.1, 0.42, 1.2, 1, 2, lamp).rotation.x = Math.PI / 2
      }
    } else if (site === 'wreck') {
      // Something came through here, and took the wall with it.
      add(spot, 'block', 0, 1.5, -0.9, 5, 3.2, 0.1, 0x020203)
      for (let i = 0; i < 13; i++) {
        const k = i / 12, a = k * 6.283
        const shard = add(spot, 'block', Math.cos(a) * 2.5, 1.5 + Math.sin(a) * 1.5, -0.4, 0.5 + 0.7 * noise(i), 0.22 + 0.2 * noise(i + 4), 0.07, i % 3 ? 0x34302c : 0x54402f)
        shard.rotation.set(0.5 * noise(i + 9), 0.7 * (noise(i + 2) - 0.5), a + 1.2 * (noise(i + 7) - 0.5))
      }
      for (const [x, tilt] of [[-0.9, 0.5], [0.4, -0.35], [1.4, 0.8]]) add(spot, 'drum', x, 1.2, 0.1, 0.16, 3.4, 0.16, 0x3f352c).rotation.set(0.25, 0, tilt)
    } else if (site === 'post') {
      // Seventy years of other people's calls, on tape.
      for (let i = 0; i < 7; i++) {
        const rack = joint(spot, -3.3 + i * 1.12, 0, 0.1)
        add(rack, 'armor', 0, 1.15, 0, 1, 2.3, 0.7, 0x35393a)
        for (const s of [-1, 1]) {
          add(rack, 'drum', s * 0.23, 1.8, 0.37, 0.4, 0.05, 0.4, 0x6a6458).rotation.x = Math.PI / 2
          add(rack, 'drum', s * 0.23, 1.8, 0.4, 0.13, 0.05, 0.13, 0x141516).rotation.x = Math.PI / 2
        }
        for (let k = 0; k < 4; k++) add(rack, 'light', -0.3 + k * 0.2, 1.38, 0.36, 0.05, 0.03, 0.02, noise(i * 4 + k) > 0.6 ? 0xff4a22 : noise(i + k) > 0.4 ? lamp : 0x20221f)
        for (const y of [0.35, 0.65, 0.95]) add(rack, 'plating', 0, y, 0.36, 0.84, 0.24, 0.03, 0x4a4b45)
      }
    } else {
      // The air plant. It is why anybody is still alive in here.
      for (const x of [-2, 1.2]) {
        const fan = joint(spot, x, 1.5, -0.1)
        fan.rotation.x = Math.PI / 2
        add(fan, 'drum', 0, 0, 0, 2.7, 0.7, 2.7, 0x3d3b37)
        add(fan, 'drum', 0, 0.34, 0, 2.35, 0.06, 2.35, 0x07080a)
        for (let i = 0; i < 6; i++) add(fan, 'block', Math.cos(i * 1.047) * 0.6, 0.38, Math.sin(i * 1.047) * 0.6, 1.05, 0.03, 0.36, 0x57504a).rotation.set(0.3, -i * 1.047, 0)
        add(fan, 'drum', 0, 0.42, 0, 0.4, 0.14, 0.4, 0x6a4a2a)
        for (let i = -3; i <= 3; i++) add(fan, 'block', i * 0.36, 0.52, 0, 0.035, 0.035, 2.5, 0x24272a)
      }
      for (const y of [0.5, 0.9]) add(spot, 'drum', 3.4, y + 1, 0.2, 0.34, 2.2, 0.34, 0x5a4331).rotation.z = 0.02
    }
  }
}
// Open country out to a hazy ridge line.
function country(b: Parts, soil: number, rock: number, light: boolean) {
  // Level with the board, near enough, so nobody's stood on a tray.
  const add = b.add.bind(b)
  add(b.root, 'earth', 0, -0.09, 0, 90, 0.1, 90, soil)
  const count = light ? 40 : 130
  for (let i = 0; i < count; i++) {
    const a = noise(i + 7) * 6.283, far = 9.5 + 32 * noise(i + 31) ** 1.6
    const s = 0.25 + (far - 9) * 0.13 * noise(i + 57) + (i % 11 ? 0 : 1.2)
    const stone = add(b.root, 'rock', Math.cos(a) * far, s * 0.1 - 0.05, Math.sin(a) * far, s * 1.5, s * (0.6 + noise(i)), s * 1.3, rock)
    stone.rotation.set(noise(i) * 3, a * 3, 0)
  }
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * 6.283, far = 40 + 5 * noise(i + 3), s = 9 + 10 * noise(i + 19)
    add(b.root, 'rock', Math.cos(a) * far, -2, Math.sin(a) * far, s * 1.7, s, s, rock).rotation.y = i
  }
}

// Broad leaves and a few stems. Enough to say that something lives here.
function growth(b: Parts, base: ReturnType<typeof joint>, p: number, blades: number, size = 1) {
  const clump = joint(base, 0.3 * (noise(p) - 0.5), 0, 0.3 * (noise(p + 5) - 0.5))
  for (let i = 0; i < blades; i++) {
    const leaf = joint(clump)
    leaf.rotation.set(0, i / blades * 6.283 + noise(p + i), 0.5 + 0.55 * noise(p * 3 + i))
    const long = size * (0.34 + 0.24 * noise(p * 7 + i))
    b.add(leaf, 'dome', 0.02, long * 0.5, 0, 0.022, long, 0.1 * size + 0.02, [0x3d6b3a, 0x2c5236, 0x587a3a, 0x37604c][i % 4])
  }
}
// Bulkheads reach head height and beyond once the camera is down among them.
function rampart(b: Parts, base: ReturnType<typeof joint>, p: number, light: boolean, clad: number, lamp: number, owner = '') {
  const add = b.add.bind(b)
  if (owner === 'alien') {
    // Grown rather than built: ribs over a dark skin, lit from between.
    add(base, 'block', 0, 1, 0, 0.96, 2, 0.96, 0x15111f)
    add(base, 'dome', 0, 2, 0, 1.16, 0.5, 1.16, 0x2a2238)
    for (let i = 0; i < (light ? 0 : 4); i++) {
      const side = joint(base)
      side.rotation.y = i * Math.PI / 2
      for (const x of [-0.34, 0, 0.34]) {
        const rib = 0.17 + 0.07 * noise(p * 3 + x * 9 + i)
        add(side, 'dome', x, 0.55, 0.48, rib * 1.35, 1.5, 0.2, clad)
        add(side, 'dome', x, 1.5, 0.46, rib * 1.15, 1.3, 0.24, blend(clad, 0x000000, 0.3))
      }
      for (const x of [-0.17, 0.17]) if (noise(p + i + x) > 0.45) add(side, 'light', x, 0.9 + 0.3 * noise(p + x), 0.5, 0.018, 0.9, 0.012, blend(lamp, 0x000000, 0.35))
    }
    return
  }
  add(base, 'block', 0, 1, 0, 0.99, 2, 0.99, steel)
  add(base, 'armor', 0, 2.03, 0, 1.03, 0.16, 1.03, dark)
  if (light) return
  const worn = noise(p + 3)
  for (let i = 0; i < 4; i++) {
    const side = joint(base)
    side.rotation.y = i * Math.PI / 2
    // Neighbouring tiles share a build, so a wall reads as bays instead of a grid.
    const pick = noise(Math.floor(p / 2) * 3 + 17)
    // Sheet and panels outdoors, bare pipework on machines, patched sheet on raiders.
    const kind = owner === 'outdoors' ? (pick < 0.55 ? 0 : 3) : owner === 'machine' ? (pick < 0.6 ? 1 : 2)
      : owner === 'raider' ? [0, 0, 3, 3, 1][Math.floor(pick * 5)] : Math.floor(pick * 5)
    if (owner === 'outdoors') {
      // The wind banks soil against anything that stands still.
      for (const x of [-0.3, 0.05, 0.36]) add(side, 'rock', x, 0, 0.58, 0.46, 0.22 + 0.16 * noise(p * 3 + x * 5 + i), 0.34, clad)
    } else if (owner === 'raider' && noise(p * 11 + i) > 0.6) {
      const patch = add(side, 'plating', 0.2 * (noise(p + i) - 0.5), 0.8 + 0.5 * noise(p * 2 + i), 0.57, 0.46, 0.36, 0.02, 0x7a3a24)
      patch.rotation.z = 0.5 * (noise(p * 5) - 0.5)
    } else if (owner === 'machine') add(side, 'light', -0.44, 1, 0.555, 0.02, 1.5, 0.01, blend(lamp, 0x000000, 0.45))
    const low = worn > 0.7 ? 0x5d4a3a : clad, high = worn < 0.3 ? 0x54504a : clad
    if (kind === 0) {
      // Corrugated sheet.
      add(side, 'block', 0, 1, 0.49, 0.98, 1.98, 0.02, 0x2a2d2f)
      for (let k = 0; k < 7; k++) add(side, 'drum', -0.42 + k * 0.14, 1, 0.5, 0.11, 1.92, 0.07, k === (p % 7) ? 0x5a3a28 : blend(low, 0x16191b, 0.42 + 0.3 * noise(p * 5 + k)))
      for (const h of [0.3, 1.05, 1.8]) add(side, 'block', 0, h, 0.545, 0.99, 0.05, 0.02, dark)
    } else if (kind === 1) {
      // Pipe bank over a recess.
      add(side, 'block', 0, 1, 0.47, 0.98, 1.98, 0.02, 0x141618)
      for (const [h, w, c] of [[0.3, 0.2, 0x5c4635], [0.56, 0.12, 0x3f4649], [0.74, 0.12, 0x6a5a30], [1.1, 0.26, 0x474b4c], [1.42, 0.1, 0x5a3428], [1.62, 0.16, 0x3f4649]])
        add(side, 'drum', 0, h, 0.5, w, 0.99, w, c).rotation.z = Math.PI / 2
      for (const x of [-0.36, 0.36]) add(side, 'block', x, 1, 0.585, 0.06, 1.7, 0.05, dark)
      if (p % 2) add(side, 'drum', 0.1, 1.1, 0.64, 0.2, 0.05, 0.2, 0x7a2a1c).rotation.x = Math.PI / 2
    } else if (kind === 2) {
      // One tall blast panel with a vent.
      add(side, 'plating', 0, 0.86, 0.497, 0.95, 1.68, 0.05, low)
      add(side, 'block', 0, 1.68, 0.5, 0.86, 0.36, 0.05, 0x121416)
      for (let k = 0; k < 5; k++) add(side, 'block', 0, 1.55 + k * 0.066, 0.53, 0.82, 0.02, 0.05, 0x4c4f50).rotation.x = 0.6
      add(side, 'block', -0.1, 0.4, 0.528, 0.5, 0.07, 0.006, 0x86612a)
    } else {
      add(side, 'plating', 0, 0.5, 0.497, 0.86, 0.84, 0.05, low)
      add(side, 'plating', 0, 1.42, 0.497, 0.86, 0.86, 0.05, high)
      add(side, 'block', 0, 0.97, 0.51, 0.98, 0.07, 0.06, dark)
    }
    if (kind !== 0) add(side, 'block', 0.46, 1, 0.5, 0.07, 1.98, 0.09, dark)
    // Old fights: a row of rounds stitched across the plate.
    if (kind > 1 && noise(p * 7 + i) > 0.62) for (let k = 0; k < 7; k++)
      add(side, 'drum', -0.34 + k * 0.11 + 0.03 * noise(k + p), 0.75 + 0.5 * noise(p + i) + 0.06 * noise(k * 3 + p) + k * 0.02, 0.524, 0.028 + 0.02 * noise(k + i), 0.012, 0.03, 0x050505).rotation.x = Math.PI / 2
    if ((p + i) % 3 === 0) add(side, 'drum', -0.28, 1, 0.56, 0.07, 2, 0.07, 0x5c4635)
    if ((p * 5 + i) % 7 === 0) {
      add(side, 'light', 0.05, 1.76, 0.55, 0.4, 0.05, 0.02, lamp)
      add(side, 'pool', 0.05, 1.5, 0.535, 1.2, 1, 1.4, lamp).rotation.x = Math.PI / 2
    }
  }
}

// On the planning board a wall is a cutaway: one dark mass, as long as it is,
// with a bright line round the outside. Nothing else on the deck looks like that.
function bulkhead(b: Parts, base: ReturnType<typeof joint>, t: Tactical, p: number, seen: boolean, light: boolean, outside: boolean, clad: number, glow: number) {
  const add = b.add.bind(b), high = 0.86
  const solid = (x: number, z: number) => {
    const n = p + x + z * fieldWidth
    return (p % fieldWidth) + x >= 0 && (p % fieldWidth) + x < fieldWidth && t.walls.includes(n) && !t.field!.doors.includes(n)
  }
  const body = outside ? blend(0x4a4038, 0x000000, seen ? 0 : 0.5) : seen ? blend(clad, 0x101316, 0.4) : blend(clad, 0x0d1117, 0.6)
  add(base, outside ? 'rock' : 'block', 0, high / 2, 0, outside ? 1.12 : 1, high, outside ? 1.12 : 1, body)
  if (outside) return
  const top = seen ? blend(clad, 0x0b1218, 0.72) : 0x0a1018
  add(base, 'block', 0, high + 0.004, 0, 1, 0.012, 1, top)
  const rim = !glow ? 0x23282c : seen ? blend(glow, 0xffffff, 0.35) : 0x5a6f88
  // What runs through a wall, seen from above: a cable tray, a vent, a hatch.
  if (!light) {
    const along = solid(1, 0) || solid(-1, 0) ? 0 : Math.PI / 2, run = joint(base)
    run.rotation.y = along
    const metal = seen ? blend(clad, 0x5d666b, 0.42) : 0x18212c, deep = seen ? 0x0a0d10 : 0x070b12
    add(run, 'armor', 0, high + 0.018, 0, 0.98, 0.03, 0.62, seen ? blend(clad, 0x20282e, 0.45) : 0x111a25)
    const kind = Math.floor(noise(p * 13 + 5) * 5)
    if (kind < 2) for (const z of [-0.12, 0.02, 0.15]) add(run, 'drum', 0, high + 0.06, z, 0.07 + 0.03 * noise(z * 40 + p), 1, 0.08, z > 0.1 ? (seen ? blend(clad, 0x6b3f28, 0.55) : 0x211e22) : metal).rotation.z = Math.PI / 2
    else if (kind === 2) {
      add(run, 'block', 0, high + 0.036, 0, 0.62, 0.01, 0.42, deep)
      for (let k = -3; k <= 3; k++) add(run, 'block', k * 0.085, high + 0.05, 0, 0.03, 0.03, 0.42, metal).rotation.z = 0.5
    } else if (kind === 3) {
      add(run, 'plating', 0, high + 0.045, 0, 0.6, 0.04, 0.46, metal)
      if (seen) for (let k = -2; k <= 2; k++) add(run, 'block', k * 0.11, high + 0.067, 0.19, 0.05, 0.006, 0.07, 0x7d5d2a).rotation.y = 0.5
    } else add(run, 'block', 0, high + 0.036, 0, 0.98, 0.008, 0.05, deep)
  }
  for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    if (solid(x, z)) continue
    const side = joint(base)
    side.rotation.y = Math.atan2(x, z)
    add(side, 'light', 0, high + 0.02, 0.478, 1, 0.026, seen ? 0.036 : 0.026, rim)
    if (light) continue
    add(side, 'plating', 0, 0.4, 0.502, 0.94, 0.62, 0.02, blend(clad, 0x20262a, 0.4))
    add(side, 'block', 0, 0.06, 0.512, 1, 0.12, 0.03, dark)
    add(side, 'block', 0, 0.76, 0.51, 1, 0.045, 0.024, dark)
    const extra = noise(p * 7 + x * 3 + z)
    if (extra > 0.7) for (let k = -1; k <= 1; k++) add(side, 'block', k * 0.13, 0.52, 0.516, 0.08, 0.2, 0.014, dark)
    else if (extra < 0.3) add(side, 'drum', extra < 0.15 ? 0.32 : -0.32, 0.4, 0.55, 0.09, 0.72, 0.09, seen ? blend(clad, 0x8a5632, 0.5) : 0x1c2430)
  }
}

// The open floor, broken up by its walls and doors.
let plan: { key: Battlefield; rooms: number[][] } | undefined
function roomsOf(t: Tactical) {
  if (plan?.key === t.field) return plan!.rooms
  const shut = new Set([...t.walls, ...t.field!.doors]), rooms: number[][] = []
  for (const start of fieldCells) {
    if (shut.has(start)) continue
    const room = [start]
    shut.add(start)
    for (const p of room)
      for (const n of [p % fieldWidth ? p - 1 : -1, (p + 1) % fieldWidth ? p + 1 : -1, p - fieldWidth, p + fieldWidth])
        if (n >= 0 && n < fieldWidth * fieldHeight && !shut.has(n)) {
          shut.add(n)
          room.push(n)
        }
    if (room.length > 5) rooms.push(room)
  }
  plan = { key: t.field!, rooms }
  return rooms
}
// With a grenade in hand, where you could walk to is noise.
export const intent = { aiming: false, dashing: false }
type Add = Parts['add']
// What they stood up in: coat, trousers, skin, hair, and something wrapped round them or slung on them.
const folk = [
  [0x8c5a3a, 0x3a3f46, 0xc99a78, 0x2a1d16],
  [0x4d6a72, 0x4a3b2c, 0x7a5238, 0x8a8a86],
  [0xb79a5c, 0x2d3640, 0xe0b894, 0x5a3520],
  [0x6a4a5e, 0x51493c, 0x9a6a4c, 0x1a1a1c],
]
function four(add: Add, base: ReturnType<typeof joint>, p: number, down = false, many = 4, from = 0, facing = 0) {
  // Close together, no two the same height, and nobody standing like a soldier.
  ;[[-0.2, -0.14], [0.17, -0.2], [-0.12, 0.19], [0.21, 0.14]].slice(0, many).forEach(([x, z], i) => {
    const n = noise(from * 13 + p * (from ? 0 : 1) + i * 7), h = 0.98 + 0.2 * n, who = joint(base, x * 1.2, 0, z * 1.2)
    const [coat, legs, skin, hair] = folk[(i + from) % 4], cape = (i + from) % 3 === 0
    who.rotation.y = facing + noise(p * 3 + i) * (down ? 6 : from ? 1 : 2) - (from ? 0.5 : 1)
    if (down) who.rotation.x = -Math.PI / 2, who.position.y = 0.12
    for (const leg of [-1, 1]) {
      // One foot in front.
      const l = joint(who, leg * 0.06, h * 0.47, 0)
      l.rotation.x = leg * (down ? 0.1 : 0.26)
      add(l, 'armor', 0, -h * 0.13, 0, 0.1, h * 0.28, 0.115, legs)
      add(l, 'armor', 0, -h * 0.34, 0.006, 0.075, h * 0.22, 0.085, legs)
      add(l, 'armor', 0, -h * 0.45, 0.03, 0.08, 0.055, 0.16, 0x1c1815)
    }
    const top = joint(who, 0, h * 0.47, 0)
    top.rotation.x = down ? 0 : 0.1 + 0.1 * n
    add(top, 'armor', 0, h * 0.02, 0, 0.215, h * 0.14, 0.15, blend(coat, 0x000000, 0.2))
    add(top, 'armor', 0, h * 0.17, 0, 0.225, h * 0.23, 0.145, coat)
    add(top, 'armor', 0, h * 0.255, 0, 0.285, h * 0.075, 0.13, cape ? 0xb8b0a0 : coat)
    if (cape) add(top, 'armor', 0, h * 0.13, -0.07, 0.29, h * 0.3, 0.05, 0xa89f8e)
    else add(top, 'armor', 0.03, h * 0.17, -0.12, 0.19, h * 0.2, 0.11, 0x5c4630)
    for (const side of [-1, 1]) {
      const arm = joint(top, side * 0.155, h * 0.265, 0)
      arm.rotation.set(-0.35 * side - 0.3, 0, side * 0.09)
      add(arm, 'armor', 0, -h * 0.085, 0, 0.075, h * 0.19, 0.08, coat)
      const fore = joint(arm, 0, -h * 0.17, 0)
      fore.rotation.x = -0.55 - 0.5 * n
      add(fore, 'armor', 0, -h * 0.07, 0, 0.06, h * 0.15, 0.065, blend(coat, 0x000000, 0.15))
      add(fore, 'dome', 0, -h * 0.16, 0, 0.055, 0.07, 0.055, skin)
    }
    const head = joint(top, 0, h * 0.31, 0.01)
    head.rotation.set(0.08, (n - 0.5) * 0.9, 0)
    add(head, 'dome', 0, -0.005, 0, 0.075, 0.1, 0.075, skin)
    add(head, 'dome', 0, 0.09, 0.008, 0.125, 0.165, 0.14, skin)
    add(head, 'dome', 0, 0.115, -0.014, 0.142, 0.145, 0.146, hair)
  })
}
export function buildField(b: Parts, t: Tactical, light: boolean, filming = false, sightlines?: Set<number>, owner?: string, kitted = false) {
  const field = t.field!
  const site = field.site
  const outside = site === 'outpost'
  const look = dressing(t)
  const [floor, panel, lamp] = sets[look] ?? (outside ? biomes[t.terrain] || palette.outpost : owners[owner ?? ''] ?? palette[site])
  const u = active(t)
  const near = new Set(!filming && u.ap && !intent.aiming ? moves(t, u) : [])
  // Blue is one action, yellow is both.
  const reach = new Set([...near, ...(near.size && intent.dashing ? dashes(t, u) : [])])
  const danger = new Set(t.mortar >= 0 ? splash(t, t.mortar) : [])
  const falling = failing(t)?.cells ?? []
  const people = new Map(crowds(t).map((g) => [g.pos, g])), shoppers = new Map(t.market?.groups.filter((g) => g.state !== 'away').map((g) => [g.pos, g])), trail = new Set(crowds(t).flatMap((g) => nextStep(t, g))), store = !t.task?.clock && t.crossing?.groups.some((g) => g.state === 'hiding') ? t.crossing.door : -1
  const ice = new Set(filming ? [] : rolling(t)), soon = new Set(filming ? [] : nextStop(t)), rails = new Set(t.wagons?.track)
  const black = t.lights?.dark, flicker = new Set(nextOut(t)?.cells), fuse = fuseBox(t), rising = new Set(filming ? [] : [...stirring(t), ...[comingRound(t)].filter((u) => u && spotted(t, u.pos))].map((u) => u!.pos))
  // They're drawn with the hold.
  const boxes = contained(t)
  b.reset()
  const add = b.add.bind(b)
  // On a planet the squad stands on the planet: one stretch of ground, no plates.
  const wild = outside
  const cells = t.raid === 'hostage' && !deckPlan(t)?.fetch && deckPlan(t)?.held === undefined
  if (!wild && !kitted) add(b.root, 'block', 0, -0.17, 0, fieldWidth + 0.15, 0.18, fieldHeight + 0.15, dark)
  if (!outside) {
    if (!kitted) perimeter(b, lamp, light, field, filming)
    if (site === 'hangar' || site === 'station') {
      const start = field.loft.size ? 10.95 : 13.47
      // Only where there's a clear stretch of one height to paint it on.
      const under = [0, 1].flatMap((row) => [-1, 0, 1].map((n) => row * fieldWidth + Math.floor(start) + n)), y = heightAt(field, under[4])
      if (start + 1 < fieldWidth && under.every((p) => heightAt(field, p) === y && !field.gone.includes(p) && !field.steps.includes(p)))
        add(b.root, 'stencil', start - fieldWidth / 2, y + 0.013, 1.21 - fieldHeight / 2,
        1.84, 1, 1.84, 0xaac9db)
    }
  }
  if (filming) {
    if (outside) country(b, light ? blend(blend(countryOf(t).ground, 0xa07848, 0.25), 0x000000, 0.56) : blend(countryOf(t).ground, 0x000000, 0.45), countryOf(t).stone, light)
    if (outside) for (const [side, along, out, high] of countryOf(t).masts) {
      const [x, z] = spot(side, along, out, fieldWidth, fieldHeight)
      add(b.root, 'block', x, high / 2, z, 0.045, high, 0.045, dark)
      // Aerials, hung any old how. A straight crossbar looks like a grave.
      for (const [up, wide, over] of [[0.93, 0.34, 0.12], [0.84, 0.7, 0.2], [0.75, 0.46, -0.13]]) add(b.root, 'block', x + over, high * up, z, wide, 0.022, 0.022, dark)
      add(b.root, 'light', x, high + 0.04, z, 0.08, 0.08, 0.08, 0xff4a3a)
    }
    // The flagship has a real outside to film.
    else if (!ownSet(t)) {
      hall(b, lamp, light, site === 'wreck', kitted)
      if (!light) landmark(b, cells ? 'cells' : site, lamp)
    }
  }
  // Somebody left a light on in each of them, and no two the same.
  if (!filming && !light && !outside && !kitted)
    roomsOf(t).forEach((room, i) => {
      const spots = room.length > 34 ? [0, 1] : [0]
      const wide = [...room].sort((a, z) => (a % fieldWidth) - (z % fieldWidth))
      spots.forEach((n) => {
        const slice = spots.length > 1 ? wide.slice(n ? wide.length / 2 : 0, n ? undefined : wide.length / 2) : wide
        const x = slice.reduce((s, p) => s + tileX(p, field), 0) / slice.length, z = slice.reduce((s, p) => s + tileZ(p, field), 0) / slice.length
        const at = slice.reduce((a, p) => (Math.hypot(tileX(p, field) - x, tileZ(p, field) - z) < Math.hypot(tileX(a, field) - x, tileZ(a, field) - z) ? p : a))
        const hue = [lamp, 0x4f95c8, 0xc98a5a][(i + n) % 3], size = Math.min(7, 2.4 + Math.sqrt(slice.length) * 0.75)
        for (const k of [1.3, 1])
          add(b.root, 'pool', tileX(at, field), heightAt(field, at) + 0.017 - k * 0.003, tileZ(at, field), size * k, 1, size * k, t.units.some((s) => !s.hostile && s.hp && room.includes(s.pos)) ? blend(hue, 0x000000, 0.72) : spotted(t, at) ? hue : blend(hue, 0x0a1420, 0.3))
      })
    })
  for (const p of fieldCells) {
    const y = heightAt(field, p)
    const base = joint(b.root, tileX(p, field), y, tileZ(p, field))
    const seen = filming || spotted(t, p)
    const selected = !filming && u.pos === p
    const moving = reach.has(p)
    const shelled = !filming && (danger.has(p) || falling.includes(p))
    // Unlit, or about to be.
    const ground = filming ? floor : black?.has(p) ? blend(floor, 0x000000, 0.8) : flicker.has(p) ? blend(floor, 0x000000, 0.4) : floor
    const edge = shelled ? 0xff3b24 : wild ? blend(ground, 0x000000, seen ? 0.45 : 0.75) : selected ? 0xffba4c : moving ? (near.has(p) ? 0x60ddff : 0xffd84a) : y ? (filming ? 0x2c3338 : 0x8a939a) : seen ? 0x162231 : 0x090f1b
    const face = shelled ? (selected ? 0xc0401c : 0x7d1610) : wild
      ? blend(blend(ground, 0x000000, seen ? 0 : 0.58), selected ? 0xd07a24 : near.has(p) ? 0x1d86b4 : 0xb8921c, selected ? 0.7 : moving ? 0.68 : 0)
      : selected ? 0xb06b2c : moving ? (near.has(p) ? 0x1c6590 : 0x7d6418) : seen ? ground : 0x1a2535
    const clad = seen ? panel : outside ? blend(panel, 0x000000, 0.55) : blend(panel, 0x141c26, 0.72)
    const tall = filming && !sightlines?.has(p)
    const glow = seen ? lamp : 0x455769
    // A line round the edge of each, so you can see at a glance where it stops.
    if (!kitted && (moving || (selected && near.size))) for (const [x, z] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const col = p % fieldWidth + x, row = Math.floor(p / fieldWidth) + z, next = row * fieldWidth + col
      const inside = col >= 0 && row >= 0 && col < fieldWidth && row < fieldHeight && (next === u.pos || near.has(next) || (!near.has(p) && !selected && reach.has(next)))
      if (inside || field.steps.includes(p)) continue
      add(base, 'light', x * 0.47, 0.02, z * 0.47, x ? 0.055 : 1, 0.03, z ? 0.055 : 1, near.has(p) || selected ? 0x7fe6ff : 0xffdf4d)
    }
    if (field.gone.includes(p)) {
      // Nothing there, and a long way down. If it was built like that the edge is finished; if it's just gone, it's torn plate.
      const built = field.shaft?.includes(p)
      if (!field.top) base.position.y = 0
      // Somewhere with a proper hole in it doesn't need one painted on.
      if (!holed(t)) add(base, 'block', 0, -0.06, 0, 1, 0.02, 1, 0x03060c)
      if (!holed(t)) for (let j = 0; j < (built ? 1 : 4); j++)
        add(base, 'light', noise(p * 3 + j) * 0.8 - 0.4, -0.045, noise(p * 7 + j * 5) * 0.8 - 0.4, 0.022, 0.006, 0.022, 0xbfd4ff)
      for (const [x, z] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const col = p % fieldWidth + x, row = Math.floor(p / fieldWidth) + z
        if (col < 0 || row < 0 || col >= fieldWidth || row >= fieldHeight || field.gone.includes(row * fieldWidth + col)) continue
        if (built) {
          add(base, 'light', x * 0.49, 0.016, z * 0.49, x ? 0.035 : 0.98, 0.014, z ? 0.035 : 0.98, seen ? 0xc79a3a : 0x4a3d20)
          continue
        }
        for (let j = -2; j <= 2; j++) {
          const far = 0.47 - 0.13 * noise(p * 5 + j * 3 + x)
          const scrap = add(base, 'plating', x ? x * far : j * 0.2, 0.012, z ? z * far : j * 0.2, x ? 0.22 : 0.17, 0.035, z ? 0.22 : 0.17, steel)
          scrap.rotation.set(z * 0.5, noise(p + j) - 0.5, -x * 0.5)
        }
        add(base, 'light', x * 0.48, 0.018, z * 0.48, x ? 0.03 : 0.96, 0.02, z ? 0.03 : 0.96, 0xff5a24)
      }
      continue
    }
    if (field.steps.includes(p)) {
      base.rotation.y = climbTurn(field, p)
      if (kitted) {
        if (!outside) add(base, 'block', 0, -y / 2 - 0.175, 0, 0.995, y - 0.13, 0.84, dark)
        continue
      }
      if (moving) add(base, 'light', 0, 0.047, 0, 0.63, 0.022, 0.105, 0xffde83).rotation.z = 0.448
      add(base, 'block', 0, -y / 2 - 0.175, 0, 0.995, y - 0.13, 0.985, dark)
      stairway(b, base, filming)
      continue
    }
    if (!kitted) {
    add(base, 'block', 0, -(y + 0.12) / 2, 0, 0.99, y + 0.08, 0.99, edge)
    const plate = add(base, outside ? 'earth' : 'plating', 0, -0.035, 0, 0.963, 0.07, 0.963, face)
    if (outside) plate.scale.set(1.02, 0.072, 1.02)
    if (wild && !filming) {
      // A chalk grid, only as strong as it needs to be to count steps.
      const line = blend(face, 0x000000, 0.3)
      add(base, 'block', 0.5, 0.0015, 0, 0.018, 0.003, 1, line)
      add(base, 'block', 0, 0.0015, 0.5, 1, 0.003, 0.018, line)
    }
    if (!outside) plate.rotation.y = Math.PI / 2 * ((p * 7 + Math.floor(p / 16)) % 4)
    // The upper deck shows its frame wherever it stops short of the wall.
    if (field.loft.has(p)) for (const [x, z] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const col = p % fieldWidth + x, row = Math.floor(p / fieldWidth) + z, next = row * fieldWidth + col
      if (col < 0 || row < 0 || col >= fieldWidth || row >= fieldHeight || field.loft.has(next) || field.steps.includes(next)) continue
      const side = joint(base)
      side.rotation.y = Math.atan2(z, -x)
      add(side, 'block', -0.5, -0.49, 0, 0.037, 0.93, 0.985, dark)
      add(side, 'plating', -0.53, -0.46, 0, 0.04, 0.66, 0.87, steel)
      add(side, 'light', -0.551, -0.15, 0, 0.018, 0.03, 0.71, glow)
      for (const end of [-1, 1])
        add(side, 'block', -0.55, -0.49, end * 0.417, 0.124, 0.94, 0.088, clad)
      for (let n = -2; n <= 2; n++)
        add(side, 'block', -0.372, 0.007, n * 0.19, 0.129, 0.011, 0.085, seen ? 0xf0ae51 : 0x936747).rotation.y = 0.56
    }
    }
    if (!kitted && t.cover.includes(p))
      add(base, 'contact', 0, 0.017, 0, 1.83, 1, 1.75, 0x000000)
    if (rails.has(p)) {
      if (!kitted) for (let k = -1; k <= 1; k++) add(base, 'block', k * 0.33, 0.008, 0, 0.1, 0.016, 0.72, 0x3a2c22)
      if (!kitted) for (const s of [-1, 1]) add(base, 'block', 0, 0.03, s * 0.24, 1, 0.035, 0.05, seen ? 0x9aa4aa : 0x4a5258)
      if (soon.has(p) && !ice.has(p)) add(base, 'hoop', 0, 0.05, 0, 0.7, 1, 0.7, 0x9fdcf0)
    }
    if (!kitted && !filming && !t.cover.includes(p) && t.wagons?.open.has(p)) {
      // Red where it lands, blue-white where it doesn't.
      if (raked(t, p)) {
        for (const k of [-1, 1]) add(base, 'light', k * 0.2, 0.012, 0, 0.05, 0.012, 0.62, 0xc8371c).rotation.y = 0.6
      } else {
        add(base, 'pool', 0, 0.02, 0, 1.5, 1, 1.5, 0x9fdcf0)
        add(base, 'hoop', 0, 0.022, 0, 0.8, 1, 0.8, 0xc4ecf8)
      }
    }
    if (field.live.includes(p)) {
      add(base, 'block', 0, 0.006, 0, 0.94, 0.012, 0.61, dark)
      for (let k = -2; k <= 2; k++)
        add(base, 'light', k * 0.163, 0.017, 0, 0.092, 0.012, 0.556, 0xff7027).rotation.y = 0.34
      add(base, 'pool', 0, 0.028, 0, 1.84, 1, 1.78, 0xff590d)
    }
    // Where the mortar is about to land.
    if (!filming && t.mortar >= 0 && danger.has(p)) {
      add(base, 'hoop', 0, 0.026, 0, p === t.mortar ? 0.9 : 0.5, 1, p === t.mortar ? 0.9 : 0.5, 0xff8a1e)
      add(base, 'pool', 0, 0.027, 0, 1.7, 1, 1.7, 0xff5a10)
    }
    if (t.units.some(v => v.inbound && v.pos === p)) {
      add(base, 'hoop', 0, 0.024, 0, 0.84, 1, 0.84, 0xff3554)
      add(base, 'pool', 0, 0.026, 0, 1.63, 1, 1.63, 0xdd1942)
    }
    if (boxes.has(p)) continue
    if (kitted && (field.doors.includes(p) || t.walls.includes(p) || t.cover.includes(p))) continue
    if (field.doors.includes(p)) {
      // Rotate shutters to follow the wall they interrupt.
      if (t.walls.includes(p + fieldWidth) || t.walls.includes(p - fieldWidth)) base.rotation.y = Math.PI / 2
      const locked = t.walls.includes(p)
      for (const side of [-1, 1]) {
        add(base, 'block', side * 0.45, 0.37, 0, 0.1, 0.74, 0.46, steel)
        add(base, 'light', 0, 0.014, side * 0.28, 0.8, 0.022, filming ? 0.02 : 0.047, filming ? (locked ? 0x6a3c10 : 0x1c4a3e) : locked ? 0xffa837 : 0x54e4be)
      }
      if (locked) {
        add(base, 'block', 0, 0.32, 0, 0.84, 0.64, 0.31, dark)
        for (let i = 0; i < 4; i++)
          add(base, 'block', 0, 0.09 + i * 0.154, 0, 0.8, 0.118, 0.34, seen ? (filming ? 0x5b4632 : 0x8a5a34) : 0x5a3a26)
        add(base, 'light', 0, 0.65, 0, 0.8, 0.023, 0.075, filming ? 0x7a4a12 : 0xffae38)
        continue
      }
    } else if (t.walls.includes(p)) {
      if (tall) {
        rampart(b, base, p, light, clad, lamp, outside ? 'outdoors' : owner)
        continue
      }
      bulkhead(b, base, t, p, seen, light, outside, clad, filming ? 0 : glow)
      continue
    } else if (t.cover.includes(p)) {
      if (t.wagons && rolling(t).includes(p)) {
        // A block of ice on a flat car, taller than anybody.
        add(base, 'plating', 0, 0.16, 0, 0.94, 0.08, 0.66, seen ? 0x6a4a30 : 0x322a26)
        for (const x of [-0.3, 0.3]) for (const s of [-1, 1]) add(base, 'drum', x, 0.08, s * 0.27, 0.16, 0.06, 0.16, dark).rotation.x = Math.PI / 2
        add(base, 'armor', 0, 0.62, 0, 0.84, 0.84, 0.56, seen ? 0x9cc4d4 : 0x4a6470)
        add(base, 'armor', 0.1, 1.06, -0.04, 0.5, 0.14, 0.4, seen ? 0xc4e2ea : 0x5a7680)
        for (const x of [-0.24, 0.22]) add(base, 'block', x, 0.62, 0, 0.05, 0.86, 0.6, seen ? 0x3a3f44 : 0x22272b)
      } else if (p === field.generator) {
        generator(b, base)
      } else if (field.tanks.includes(p)) {
        if (!filming) add(base, 'pool', 0, 0.019, 0, 1.51, 1, 1.51, 0xff5212)
        add(base, 'drum', 0, 0.28, 0, 0.5, 0.56, 0.5, seen ? 0x5a2a20 : 0x4a2626)
        for (const h of [0.04, 0.2, 0.37, 0.54]) add(base, 'drum', 0, h, 0, 0.535, 0.035, 0.535, h > 0.5 || h < 0.1 ? dark : 0x3b231c)
        add(base, 'drum', 0.12, 0.575, 0.05, 0.1, 0.05, 0.1, steel)
        if (filming) {
          add(base, 'block', 0, 0.285, 0.252, 0.2, 0.12, 0.012, 0x9a7a2c).rotation.z = 0.03
          add(base, 'block', 0, 0.285, -0.252, 0.2, 0.12, 0.012, 0x9a7a2c)
          continue
        }
        add(base, 'hoop', 0, 0.569, 0, 0.47, 1, 0.47, seen ? 0xffaf39 : 0x8a4c37)
        for (const s of [-1, 1])
          add(base, 'light', 0, 0.27, s * 0.272, 0.06, 0.21, 0.025, seen ? 0xffc951 : 0x85503a)
      } else if (outside) {
        if (ferny(countryOf(t)) && !light) growth(b, base, p, filming ? 9 : 5)
        for (let j = -1; j <= 1; j++)
          add(base, 'rock', j * 0.27, 0.17, j * -0.13, 0.47, j ? 0.46 : 0.7, 0.56, clad).rotation.z = j
      } else if (cells) {
        crystals(b, base, p, seen)
      } else if (site === 'lab') {
        add(base, 'drum', 0, 0.24, 0, 0.64, 0.48, 0.64, clad)
        add(base, 'drum', 0, 0.5, 0, 0.72, 0.08, 0.72, dark)
        add(base, 'hoop', 0, 0.55, 0, 0.58, 1, 0.58, glow)
        add(base, 'dome', 0, 0.54, 0, 0.49, 0.22, 0.49, clad)
      } else if (look === 'archive') {
        // Rows of drawers, one of them left open.
        for (const s of [-1, 1]) {
          add(base, 'armor', s * 0.2, 0.27, 0, 0.37, 0.54, 0.8, seen ? 0x4c5a50 : 0x28302e)
          for (let k = 0; k < 3; k++) for (const face of [-1, 1]) {
            const out = face > 0 && (p + k * 3 + s) % 7 === 0 ? 0.13 : 0
            add(base, 'plating', s * 0.2, 0.11 + k * 0.165, face * 0.402 + out * 0.5, 0.32, 0.14, 0.02 + out, seen ? 0x74806f : 0x333c3a)
            add(base, 'block', s * 0.2, 0.12 + k * 0.165, face * 0.417 + out, 0.1, 0.022, 0.02, 0xb09a5e)
          }
        }
        if (p % 2) add(base, 'block', 0.12, 0.555, 0.1, 0.3, 0.03, 0.22, seen ? 0xc9bfa4 : 0x5a574e).rotation.y = 0.3
      } else if (look === 'liner') {
        // Good furniture. Benches in cream leather, and the odd plinth.
        if (p % 3 === 0) {
          add(base, 'plating', 0, 0.2, 0, 0.5, 0.4, 0.5, seen ? 0x2a1c16 : 0x1b1715)
          add(base, 'plating', 0, 0.42, 0, 0.58, 0.04, 0.58, seen ? 0xb58a3e : 0x4c4028)
          add(base, 'dome', 0, 0.4, 0, 0.3, 0.42, 0.3, seen ? 0xd8cdb6 : 0x55524b)
        } else {
          base.rotation.y = p % 2 ? Math.PI / 2 : 0
          add(base, 'block', 0, 0.04, 0, 0.8, 0.08, 0.5, seen ? 0x8a6a30 : 0x3a3222)
          for (const s of [-1, 1]) add(base, 'armor', s * 0.225, 0.2, 0.04, 0.44, 0.2, 0.54, seen ? 0xcfc0a2 : 0x55503f)
          add(base, 'armor', 0, 0.27, -0.27, 0.92, 0.4, 0.14, seen ? 0xbfae8e : 0x4d4838)
        }
      } else if (look === 'lodgings') {
        // Whatever the families could drag across the door.
        const cloth = [0x6b4a36, 0x4f5a4a, 0x5a5148, 0x6a3f34]
        // Mattresses, mostly, with a crate under them and a blanket over the top.
        const shade = (k: number) => (seen ? cloth[(p + k) % 4] : 0x2e2f30)
        base.rotation.y = (noise(p * 7) - 0.5) * 0.5
        add(base, 'armor', 0, 0.09, 0, 0.78, 0.18, 0.5, seen ? 0x54402c : 0x292522)
        for (let k = 0; k < 3; k++) {
          const pad = add(base, 'armor', (noise(p + k * 3) - 0.5) * 0.12, 0.24 + k * 0.115, 0, 0.88, 0.105, 0.56, shade(k))
          pad.rotation.y = (noise(p * 3 + k) - 0.5) * 0.3
        }
        add(base, 'plating', 0.12, 0.532, 0, 0.42, 0.02, 0.6, shade(3)).rotation.y = 0.12
        for (const s of [-1, 1]) add(base, 'plating', 0.12, 0.42, s * 0.3, 0.42, 0.22, 0.015, shade(3))
        if (p % 3 === 0) add(base, 'light', -0.2, 0.58, 0, 0.07, 0.09, 0.07, seen ? 0xffb35c : 0x6a5030)
      } else if (site !== 'wreck' && noise(p * 5 + 2) > (look === 'customs' ? 0.3 : 0.62)) {
        // A blast barrier: low, sloped and obviously something you lean over.
        const turn = noise(p * 9) > 0.5 ? Math.PI / 2 : 0
        base.rotation.y = turn
        add(base, 'armor', 0, 0.1, 0, 0.94, 0.2, 0.56, seen ? 0x4a4d4c : 0x262d33)
        add(base, 'armor', 0, 0.3, 0, 0.94, 0.26, 0.26, clad)
        for (let k = -2; k <= 2; k++) add(base, 'block', k * 0.19, 0.31, 0, 0.07, 0.2, 0.275, seen ? 0xb9822c : 0x4f4228).rotation.x = 0
        add(base, 'block', 0, 0.44, 0, 0.95, 0.03, 0.29, dark)
      } else {
        if (site === 'wreck') base.rotation.y = (p % 5 - 2) * 0.15
        // A crate, smaller than its tile and never the colour of the walls.
        const crate = seen ? [0x5f6a52, 0x7a6038, 0x56626b][p % 3] : 0x2b3034
        add(base, 'armor', 0, 0.2, 0, 0.72, 0.4, 0.62, crate)
        add(base, 'plating', 0, 0.41, 0, 0.66, 0.03, 0.56, blend(crate, 0xffffff, 0.12))
        for (const s of [-1, 1]) {
          add(base, 'plating', 0, 0.2, s * 0.312, 0.35, 0.22, 0.02, steel)
          add(base, 'block', s * 0.33, 0.2, 0, 0.05, 0.41, 0.64, blend(crate, 0x000000, 0.45))
        }
      }
      continue
    }
    if (!kitted) {
    if (field.broken.includes(p)) {
      // Charred scraps of whatever stood here, thrown about and mostly small.
      for (let j = 0; j < 9; j++) {
        const a = noise(p * 11 + j) * 6.283, r = 0.08 + 0.42 * noise(p * 5 + j * 3), s = 0.04 + 0.11 * noise(p + j * 7) ** 2
        const soot = [0x14110f, 0x1f1a17, 0x2b2521][j % 3]
        const scrap = add(base, wild ? 'rock' : j % 4 ? 'plating' : 'armor', Math.cos(a) * r, s * 0.25, Math.sin(a) * r, s * 1.7, s * 0.5, s, soot)
        scrap.rotation.set(noise(j + p) * 0.6 - 0.3, a * 2, noise(j * 3 + p) * 0.6 - 0.3)
      }
    } else if (!light && ferny(countryOf(t)) && seen && p % 2 === 0) growth(b, base, p, filming ? 6 : 3, 0.55)
    else if (!light && outside && seen && p % 3 === 0) {
      for (let j = -1; j <= 1; j++)
        add(base, 'rock', 0.32 + j * 0.06, 0.054, 0.34, 0.06, 0.19, 0.08, panel).rotation.z = -j * 0.53
    } else if (!light && look === 'customs' && Math.floor(p / fieldWidth) % 4 === 1) {
      // Queue here. Have your papers ready.
      for (let j = -2; j <= 2; j++) add(base, 'block', j * 0.2, 0.004, 0.36, 0.1, 0.009, 0.17, seen ? 0xc79a28 : 0x4a3d1c).rotation.y = 0.5
    } else if (!light && look === 'liner') {
      add(base, 'block', 0.47, 0.004, 0, 0.018, 0.008, 0.96, seen ? 0xa98440 : 0x3a301f)
      if (Math.floor(p / fieldWidth) === 6) add(base, 'plating', 0, 0.004, 0, 0.98, 0.01, 0.74, seen ? 0x6a2420 : 0x2a1716)
    } else if (!light && look === 'lodgings' && p % 4 === 1) {
      add(base, 'plating', 0.1, 0.006, 0.08, 0.6, 0.012, 0.7, seen ? [0x7a3f34, 0x4c5f5a, 0x7d6a40][p % 3] : 0x2a2826).rotation.y = p
    } else if (!light && site === 'station' && p % 3 === 1) {
      for (let j = -2; j <= 2; j++) add(base, 'block', j * 0.103, 0.004, 0.29, 0.066, 0.009, 0.17, dark)
    } else if (!light && site === 'wreck' && p % 3 === 0) {
      add(base, 'block', 0, 0.009, 0.31, 0.66, 0.018, 0.055, clad).rotation.y = p
    } else if (!light && site === 'lab' && p % 2 === 1) {
      add(base, filming ? 'block' : 'light', 0, 0.005, -0.39, 0.28, 0.01, 0.023, filming ? 0x4a5a56 : glow)
    }
    if (selected || moving)
      add(base, 'pool', 0, 0.018, 0, 1.18, 1, 1.18, selected ? 0xff8c20 : 0x0887b3)
    if (site === 'hangar' && !field.loft.size && (p % fieldWidth === 4 || p % fieldWidth === 10)) {
      add(base, 'block', 0.325, 0.006, 0, 0.069, 0.012, 0.9, filming ? 0x6e4c1c : seen ? 0xffc16b : 0x62492c)
      add(base, 'block', 0.225, 0.006, -0.215, 0.032, 0.012, 0.47, filming ? 0x6a6e6c : seen ? 0xd4e3e3 : steel)
    }
    // Up close, a raised plate has a scuffed painted lip. The planning board keeps its light.
    if (y && filming && !outside)
      for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) {
        if (noise(p * 3 + k + s) > 0.3) add(base, 'block', s * 0.45, 0.004, k * 0.3, 0.055, 0.008, 0.2 + 0.08 * noise(p + k), 0x7a5120)
      }
    else if (wild) {
      if (y) for (let k = 0; k < (filming && !light ? 20 : 6); k++) {
        // A rock shelf rather than a platform.
        const s = 0.16 + 0.14 * noise(p * 5 + k)
        const along = noise(p * 3 + k * 2) - 0.5, side = k % 4
        const at = side % 2 ? [along, side > 1 ? 0.47 : -0.47] : [side > 1 ? 0.47 : -0.47, along]
        const n = p + (side % 2 ? (side > 1 ? fieldWidth : -fieldWidth) : side > 1 ? 1 : -1)
        if (!field.raised.includes(n)) add(base, 'rock', at[0], filming ? -0.1 - 0.24 * noise(k + p) : -0.12, at[1], s * (filming ? 2.1 : 1.4), filming ? 0.42 : 0.3, s * (filming ? 1.7 : 1.4), clad).rotation.y = k + p
      }
      if (selected || moving) for (const s of [-1, 1])
        add(base, 'light', s * 0.433, 0.013, 0, 0.022, 0.012, 0.5, selected ? 0xffba4c : 0x60ddff)
    } else if (y || selected || moving)
      for (const s of [-1, 1])
        add(base, 'light', s * 0.433, 0.013, 0, 0.027, 0.018, 0.68, y && !moving && !selected ? (seen ? 0xf4f1e4 : 0x5d6468) : edge)
    }
    if (t.extraction && p === t.exit) {
      add(base, 'pool', 0, 0.018, 0, 1.87, 1, 1.87, 0x17ff88)
      add(base, 'hoop', 0, 0.024, 0, 0.91, 1, 0.91, 0x54efba)
    } else if (t.side?.state === 'open' && p === t.side.pos) {
      add(base, 'pool', 0, 0.026, 0, 2, 1, 2, 0xa65cff)
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, 0xc79bff)
      add(base, 'armor', 0, 0.12, 0, 0.34, 0.24, 0.26, 0x3a2f4d)
      add(base, 'light', 0, 0.25, 0, 0.24, 0.03, 0.16, 0xc79bff)
    } else if (people.has(p) || p === store) {
      const held = people.get(p)?.state === 'held'
      add(base, 'pool', 0, 0.026, 0, 2, 1, 2, held ? 0xff5a3c : 0xfff0c4)
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, held ? 0xff8a6a : 0xfff0c4)
      // They look where they're walking. Whoever hasn't got through the door yet is queueing behind it.
      crowds(t).filter((g) => g.pos === p).forEach((g, k) => {
        const to = nextStep(t, g)[0] ?? p, step = to - p, fresh = !!t.task?.clock && p === t.crossing!.door
        four(add, k ? joint(base, 0.12 * (k % 2 ? 1 : -1), 0, 0.85 * k) : base, p, false, t.crossing!.each ?? 4, t.crossing!.groups.indexOf(g) + 1, fresh ? Math.PI : Math.atan2(Math.abs(step) === 1 ? step : 0, Math.abs(step) > 1 ? step : 0))
      })
      if (p === store && !people.has(p)) four(add, base, p)
    } else if (shoppers.has(p)) {
      const down = shoppers.get(p)!.state === 'hurt'
      // Standing there: a soft ring once anybody might shoot them. Hurt: they've got down, and they're staying there.
      if (down || t.market!.fire) add(base, 'pool', 0, 0.026, 0, 1.8, 1, 1.8, down ? 0xff3a2a : 0xffb060)
      four(add, base, p, down)
    } else if (trail.has(p) && !moving && !selected) {
      add(base, 'hoop', 0, 0.023, 0, 0.5, 1, 0.5, 0xffd98a)
      add(base, 'light', 0, 0.02, 0, 0.2, 0.02, 0.2, 0xffd98a)
    } else if (rising.has(p) && !selected) {
      // Post Forty's own, about to get up.
      const calm = !!comingRound(t)
      // Or somebody in the hall, about to remember who they are.
      add(base, 'pool', 0, 0.026, 0, 1.9, 1, 1.9, calm ? 0x58e0a0 : 0xff3a2a)
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, calm ? 0xa8ffd0 : 0xff8a6a)
    } else if (p === fuse || p === t.slip?.lever) {
      add(base, 'pool', 0, 0.026, 0, 2, 1, 2, 0x4ec3ff)
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, 0x9fe0ff)
      if (!kitted && p === fuse) {
        add(base, 'armor', 0, 0.24, 0, 0.36, 0.48, 0.2, 0x26343d)
        add(base, 'light', 0, 0.36, 0.11, 0.2, 0.1, 0.02, 0x9fe0ff)
      }
    } else if (p === t.objective || t.task?.spots.includes(p)) {
      const loot = t.task ? t.task.kind === 'gather' : t.extraction && !!deckPlan(t)?.fetch
      add(base, 'pool', 0, 0.026, 0, 2.12, 1, 2.12, 0xffae22)
      add(base, 'hoop', 0, 0.023, 0, 0.92, 1, 0.92, 0xffc74b)
      if (t.task?.kind === 'smash') {
        // It’s drawn with the rest of the cover. This is only so you can find it.
      } else if (loot) {
        // Something worth coming for, and small enough to run with.
        if (t.carrier < 0 && !kitted) {
          add(base, 'armor', 0, 0.21, 0, 0.62, 0.36, 0.42, 0xd4622a)
          add(base, 'plating', 0, 0.4, 0, 0.5, 0.03, 0.32, 0xe4dac7)
          for (const s of [-1, 1]) add(base, 'block', s * 0.2, 0.21, 0, 0.07, 0.38, 0.45, dark)
          add(base, 'light', 0, 0.43, 0, 0.12, 0.03, 0.12, 0xffd873)
        }
      } else if (t.extraction && t.carrier < 0) {
        add(base, 'armor', 0, 0.292, -0.05, 0.37, 0.406, 0.26, 0xffb747)
        add(base, 'dome', 0, 0.58, -0.02, 0.26, 0.286, 0.255, 0xe4dac7)
        add(base, 'armor', 0, 0.59, 0.068, 0.23, 0.115, 0.112, dark)
        for (const s of [-1, 1]) {
          add(base, 'armor', s * 0.115, 0.12, 0.094, 0.16, 0.211, 0.348, dark)
          add(base, 'armor', s * 0.196, 0.318, 0.067, 0.105, 0.237, 0.145, 0xc48123).rotation.x = -0.56
        }
      } else if (outside) add(base, 'rock', 0.27, 0.17, 0, 0.21, 0.57, 0.27, 0xffbf37).rotation.z = -0.31
      else if (!kitted) {
        add(base, 'armor', 0, 0.19, -0.32, 0.54, 0.38, 0.19, steel)
        add(base, 'light', 0, 0.39, -0.3, 0.45, 0.04, 0.18, 0xffc74b).rotation.x = 0.4
      }
    }
  }
  // What you came to break is part of the furniture, so it gets a ring and something hanging over it.
  if (t.task?.kind === 'smash') for (const p of t.task.spots) {
    const base = joint(b.root, tileX(p, field), heightAt(field, p), tileZ(p, field))
    add(base, 'pool', 0, 0.026, 0, 2.3, 1, 2.3, 0xffae22)
    add(base, 'hoop', 0, 0.03, 0, 1.25, 1, 1.25, 0xffc74b)
    const mark = add(base, 'light', 0, 1.42, 0, 0.2, 0.2, 0.2, 0xffc74b)
    mark.rotation.set(Math.PI / 4, 0, Math.PI / 4)
  }
  b.update(true)
}

// The lines on the deck: where you can get to, where not to be standing, and whose turn it is.
export function zones(t: Tactical): Zone[] {
  const u = active(t), field = t.field!
  const near = new Set(u.ap && !intent.aiming ? moves(t, u) : [])
  const far = near.size && intent.dashing ? dashes(t, u) : []
  const list: Zone[] = []
  // Red where the ship's gun lands, and a cold clean line round where it doesn't.
  if (t.wagons) {
    const open = [...t.wagons.open].filter((p) => !t.cover.includes(p))
    list.push({ cells: new Set(open.filter((p) => raked(t, p))), color: 0xff4a2a, kind: 'swept' }, { cells: new Set(open.filter((p) => !raked(t, p))), color: 0xc8f0ff, kind: 'shelter' })
  }
  // Everywhere a container's about to go, and round where it'll have stopped.
  if (t.freight) {
    const { next, path } = ahead(t.freight), now = contained(t)
    list.push({ cells: path, color: 0xff4a2a, kind: 'swept' }, { cells: new Set([...next].filter((p) => !now.has(p))), color: 0xffc860, kind: 'shelter' })
  }
  list.push({ cells: new Set([u.pos]), color: 0xffa63a, kind: 'spot' })
  if (near.size) list.unshift({ cells: new Set([...near, u.pos]), color: 0x4fd0ff, kind: 'area' })
  if (far.length) list.unshift({ cells: new Set([...near, u.pos, ...far]), color: 0xffc233, kind: 'area' })
  const hot = new Set([...(t.mortar >= 0 ? splash(t, t.mortar) : []), ...(failing(t)?.cells ?? [])].filter((p) => !field.gone.includes(p)))
  if (hot.size) list.push({ cells: hot, color: 0xff3a1e, kind: 'danger' })
  return list
}
