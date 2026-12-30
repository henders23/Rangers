import type { Dressing } from './kit.ts'
import { noise } from './particles.ts'

// Ground, sky and what's been left lying about, for every place with no roof on it.
type Triple = [number, number, number]
// What's stood outside the fight: a piece of the kit, how far along the edge it is from the middle (-1 to 1),
// how far out, which way it's turned, how big, and how tall.
type Landmark = [piece: string, side: 'n' | 'e' | 's' | 'w', along: number, out: number, turn?: number, size?: number, high?: number]
export type Country = {
  name: string
  // The board, then the land round it, then dust and rust.
  ground: number; rock: number; lamp: number; soil: number; stone: number; stain: Triple
  // Horizon, overhead, and the sun.
  sky: Triple
  relief: 'dunes' | 'craters' | 'ruts' | 'hummocks'
  // How much weather there is.
  wind: number
  // What the weather is.
  snow?: boolean
  // Where the sun's low enough to matter: its colour, how strong, where it comes from, what fills the shadows, and the haze a long way off.
  low?: { sun: number; power: number; from: Triple; fill: number; haze: number; disc: Triple }
  // What there is to hide behind, if it isn't rocks, and what the walls are.
  cover?: string[]
  clad: number; trim: number
  marks: Landmark[]
  // Masts, with a light on top.
  masts: [side: 'n' | 'e' | 's' | 'w', along: number, out: number, high: number][]
}
const desert: Country = {
  name: 'desert', ground: 0xb08a68, rock: 0xc09a78, lamp: 0xffc476, soil: 0x6d5646, stone: 0x84705c, stain: [1.12, 0.86, 0.66],
  sky: [0x6f665c, 0x2a2622, 0xd8a468], relief: 'dunes', wind: 1, clad: 0xa08a70, trim: 0x8a4a2c, marks: [], masts: [],
}
export const countries: Country[] = [
  desert,
  { ...desert, name: 'ice', ground: 0xa8c0cc, rock: 0xb4cad4, lamp: 0xb4eaf0, soil: 0x5d7180, stone: 0x7f98a6, stain: [0.82, 1, 1.16], sky: [0x7d8b94, 0x28323c, 0xcfe0ea] },
  { ...desert, name: 'forest', ground: 0x6f8060, rock: 0x8a9680, lamp: 0xb7d68a, soil: 0x3f4d3a, stone: 0x59604f, stain: [0.84, 1.02, 0.62], sky: [0x5d6658, 0x1f2822, 0xb9c98a], relief: 'hummocks' },
  // Post Forty. A ridge, a kettle, and a lot of aerials.
  {
    ...desert, name: 'ridge', ground: 0xaebfd0, rock: 0x6c7884, lamp: 0xffb868, soil: 0x8a9aaa, stone: 0x5c6670, stain: [0.86, 0.96, 1.12], sky: [0x16202e, 0x05080f, 0x8fb0d8], wind: 0.7, snow: true,
    low: { sun: 0xa8c4f0, power: 1.15, from: [5, 7, 6], fill: 0x5c7298, haze: 0x0c121c, disc: [0.32, 0.5, 0.8] },
    cover: ['prop.crate', 'prop.drums', 'prop.rock', 'prop.stack', 'prop.rock', 'prop.generator'],
    clad: 0x8f9a86, trim: 0x9a5a2a,
    marks: [
      ['far.container', 'n', -0.45, 3.4, 0.1, 0.9, 0.7], ['far.tank', 'n', 0.1, 3.6, 0, 0.7, 0.55], ['prop.generator', 'n', -0.12, 2.6], ['prop.drums', 'n', 0.34, 2.4], ['prop.sacks', 'n', 0.45, 2.2], ['prop.sacks', 'n', 0.53, 2.3, 0.3],
      ['prop.console', 'w', -0.5, 2.6, 1.6], ['prop.crate', 'w', -0.3, 2.2, 0.5], ['prop.stack', 'w', 0.55, 2.8, 1.2], ['prop.sacks', 'w', 0.2, 2, 1.57], ['prop.sacks', 'w', 0.34, 2.05, 1.7],
      ['prop.bedding', 's', -0.6, 2.4, 0.4], ['prop.scrap', 's', 0.3, 2.8, 2], ['far.pipes', 'e', -0.2, 3.2, 1.57, 0.7, 0.5], ['prop.cart', 'e', 0.5, 2.4, 0.8],
    ],
    masts: [['n', -0.8, 3.3, 3.4], ['n', 0.75, 4.4, 4.4], ['w', 0, 4.6, 2.8], ['s', 0.7, 3.8, 3], ['e', 0.05, 5, 3.8]],
  },
  // The moonlet. No air to speak of. They were digging ice when somebody rang.
  {
    ...desert, name: 'moonlet', ground: 0x8e939b, rock: 0xa4a9b2, lamp: 0xa9dcff, soil: 0x595b60, stone: 0x7c7d82, stain: [0.9, 0.94, 1],
    sky: [0x0c1018, 0x020306, 0xffe2b8], relief: 'craters', wind: 0.12,
    low: { sun: 0xffe6c4, power: 3.6, from: [-7.5, 5.2, 4.5], fill: 0x5a6c8c, haze: 0x07090f, disc: [-0.62, 0.3, 0.72] },
    cover: ['prop.rock', 'prop.crate', 'prop.rock', 'prop.rock', 'prop.drums', 'prop.rock'], clad: 0x8a98a8, trim: 0xb8802c,
    // Few kinds of thing, and most of them already on the board. Every new one's another trip to the graphics card.
    marks: [
      ['far.turbine', 'n', -0.3, 3.8, 0, 0.9, 0.7], ['far.tank', 'n', 0.32, 3.5, 0, 0.8, 0.6], ['prop.crate', 'n', 0.02, 2.4, 0.2], ['prop.drums', 'n', 0.62, 2.4, 0.8],
      ['prop.wagon', 'e', 0.35, 2.5, 0.35], ['prop.wagon', 'e', -0.5, 3.2, 1.9], ['prop.drums', 'e', 0, 2.3], ['prop.crate', 'e', -0.16, 2.2, 1],
      ['prop.wagon', 'w', 0.5, 3, 0.2], ['prop.crate', 'w', -0.1, 2.3, 0.4], ['far.tank', 'w', -0.45, 3.6, 1.57, 0.7, 0.5],
      ['prop.crate', 's', -0.35, 2.3, 0.2], ['prop.wagon', 's', 0.2, 2.9, 1.2], ['prop.drums', 's', 0.55, 2.4, 0.1],
    ],
    masts: [['n', -0.75, 4.2, 3.2], ['e', 0.75, 4.4, 3.6], ['w', -0.85, 4, 3]],
  },
  // The yard canteen. Flat, oily and driven over.
  {
    ...desert, name: 'yard', ground: 0x8c8478, rock: 0x9a8c7a, lamp: 0xffd08a, soil: 0x544e46, stone: 0x6c6458, stain: [1.08, 0.88, 0.68],
    sky: [0x6e5f58, 0x231f24, 0xff9a5c], relief: 'ruts', wind: 0.6, clad: 0x6f8a94, trim: 0xb5552a,
    marks: [
      ['far.container', 'n', -0.6, 3.2, 0, 1, 0.75], ['far.container', 'n', 0, 3.3, 0.05, 1, 0.75], ['far.container', 'n', 0.6, 3.2, -0.04, 1, 0.75], ['prop.stack', 'n', -0.28, 2.2, 0.4], ['prop.drums', 'n', 0.3, 2.1],
      ['far.rack', 'e', -0.4, 3.2, 1.57, 0.9, 0.6], ['far.rack', 'e', 0.4, 3.2, 1.57, 0.9, 0.6], ['prop.engine', 'e', 0, 2.4, 0.4], ['prop.cart', 'e', 0.16, 2.2, 1.2],
      ['far.tank', 'w', -0.4, 3.4, 1.57, 0.8, 0.6], ['prop.barrier', 'w', 0.1, 2, 1.57], ['prop.barrier', 'w', 0.26, 2, 1.57], ['prop.scrap', 'w', 0.6, 2.8], ['prop.drums', 'w', 0.42, 2.5, 1],
      ['prop.barrier', 's', -0.5, 2.2], ['prop.barrier', 's', -0.36, 2.2], ['prop.crate', 's', 0.2, 2.4, 0.4], ['prop.sofa', 's', 0.45, 2.6, 3], ['prop.engine', 's', 0.7, 2.8, 1.8],
    ],
    masts: [['n', -0.95, 3.4, 2.4], ['n', 0.95, 3.4, 2.4], ['s', 0.95, 3.4, 2.4], ['s', -0.95, 3.4, 2.4]],
  },
  // Post Nineteen. It rains, and nobody's cut anything back since they stopped answering.
  {
    ...desert, name: 'moor', ground: 0x7c8268, rock: 0x92988a, lamp: 0x9fd0b8, soil: 0x5c6a50, stone: 0x747c74, stain: [0.86, 1, 0.74],
    sky: [0x56646a, 0x1a2226, 0xa8c4c0], relief: 'hummocks', wind: 1.5, clad: 0x7a8c86, trim: 0x54706a,
    marks: [
      ['far.container', 'n', 0.4, 3.5, 0.3, 0.9, 0.65], ['prop.server', 'n', 0.05, 2.5, 0.3], ['prop.console', 'n', -0.12, 2.3, -0.2], ['prop.scrap', 'n', -0.5, 2.8, 1], ['far.pipes', 'n', -0.75, 3.8, 0.4, 0.7, 0.45],
      ['prop.drawers', 'w', -0.3, 2.4, 1.2], ['prop.crate', 'w', 0.2, 2.2, 0.8], ['prop.scrap', 'e', -0.3, 2.6, 2], ['prop.generator', 'e', 0.3, 2.6, 0.5], ['prop.bedding', 's', 0.1, 2.4, 2.4], ['prop.stack', 's', -0.6, 2.5, 0.5],
    ],
    masts: [['n', -0.25, 4.6, 4.6], ['w', 0.7, 3.6, 2.6], ['e', 0.7, 4.4, 3.4]],
  },
  // The breakers' yard at sundown. Old ships come here to be cut up, and Kestrel 9's next.
  {
    ...desert, name: 'breakers', ground: 0xa68268, rock: 0x7d6250, lamp: 0xffb04a, soil: 0x6a5442, stone: 0x64503f, stain: [1.2, 0.72, 0.5],
    sky: [0xb8431c, 0x2c1216, 0xff9a40], relief: 'ruts', wind: 0.8, clad: 0x8a6248, trim: 0xc87a2a,
    low: { sun: 0xff9a52, power: 5.4, from: [-7.5, 5, -4.5], fill: 0x7c86b8, haze: 0x4a2018, disc: [0.42, 0.34, -0.84] },
    cover: ['prop.scrap', 'prop.engine', 'prop.stack', 'prop.drums', 'prop.crate', 'prop.scrap'],
    marks: [
      ['prop.scrap', 's', -0.55, 2.4, 0.6, 1.5], ['prop.engine', 's', 0.1, 2.6, 2, 1.3], ['prop.drums', 's', 0.4, 2.2, 0.2], ['prop.scrap', 's', 0.72, 3.4, 1.8, 1.8],
      ['prop.cart', 'w', -0.1, 2.4, 0.8], ['prop.scrap', 'w', 0.5, 2.6, 2.4, 1.5], ['prop.stack', 'w', -0.6, 2.4, 0.3],
      ['prop.scrap', 'e', -0.2, 2.6, 1, 1.7], ['prop.engine', 'e', 0.35, 2.8, 0.4, 1.4], ['prop.drums', 'e', 0.7, 2.3, 1],
      ['prop.generator', 'n', -0.86, 1.9, 0.2], ['prop.stack', 'n', 0.3, 1.8, 0.2], ['prop.drums', 'n', -0.12, 1.7, 1],
    ],
    masts: [],
  },
  // Palisade, after dark. The rest of it's in src/palisade.ts.
  {
    ...desert, name: 'palisade', ground: 0x6e5a66, rock: 0x7a6c78, lamp: 0xffa850, soil: 0x241c2c, stone: 0x4e444e, stain: [1, 0.93, 1.08],
    sky: [0x2a1838, 0x07060e, 0xb05ac0], relief: 'dunes', wind: 0.3, clad: 0x5c3a2a, trim: 0xc0903c, marks: [], masts: [],
  },
]
const story: Record<string, number> = { post: 3, dials: 4, first: 5, call: 6, breakers: 7, vow: 8 }
// A landing says what the ground's like. A story deck says where it is.
export const countryOf = (t: { terrain: number; plan?: string }) => (t.terrain >= 0 ? countries[t.terrain] : countries[story[t.plan ?? '']]) ?? desert
const ferny = (c: Country) => c.relief === 'hummocks'
export { ferny }

const turned = { n: 0, e: -Math.PI / 2, s: Math.PI, w: Math.PI / 2 }
export function spot(side: 'n' | 'e' | 's' | 'w', along: number, out: number, wide: number, deep: number): [number, number] {
  const x = side === 'e' ? wide / 2 + out : side === 'w' ? -wide / 2 - out : along * wide / 2
  const z = side === 's' ? deep / 2 + out : side === 'n' ? -deep / 2 - out : along * deep / 2
  return [x, z]
}
// Everything they left outside, and the loose stone round the edge of it. `low` keeps it from blocking the planning view.
export function landmarks(set: Dressing, c: Country, wide: number, deep: number, light: boolean, floor = 0, low = true) {
  const kept: [number, number, number][] = []
  for (const [piece, side, along, out, turn = 0, size = 1, high = 1] of c.marks) {
    const [x, z] = spot(side, along, out, wide, deep)
    set.put(piece, x, floor, z, turned[side] + turn, c.clad, c.trim, { w: size, d: size, h: low ? high : Math.max(1, high * 1.4) })
    kept.push([x, z, piece.startsWith('far') ? 2.2 : 0.8])
  }
  // Stone, thick near the board and thinning out.
  const count = light ? 30 : 80
  for (let i = 0; i < count; i++) {
    const a = noise(i * 3 + 5) * Math.PI * 2, far = 1 + 7 * noise(i * 7 + 2) ** 1.5, s = 0.2 + 0.9 * noise(i * 11 + 9) ** 3
    const x = Math.cos(a) * (wide * 0.62 + far), z = Math.sin(a) * (deep * 0.62 + far)
    if (Math.max(Math.abs(x) - wide / 2, Math.abs(z) - deep / 2) < 0.35 + s * 0.6 || kept.some(([mx, mz, r]) => Math.hypot(mx - x, mz - z) < r + s * 0.5)) continue
    if (ferny(c) && i % 2) set.put('prop.fern', x, floor, z, a * 5, 0xffffff, 0xffffff, { w: 0.9 + s, h: 0.8 + s, d: 0.9 + s })
    else set.put(s > 0.6 ? 'prop.boulder' : 'prop.rock', x, floor - 0.06, z, a * 9, c.rock, c.rock, { w: s, h: s * 0.8, d: s })
  }
}

// How the land lies, `d` tiles from the edge of the board, and how light or dark that leaves it.
const pits = Array.from({ length: 34 }, (_, i): [number, number, number] => {
  const a = i * 2.4 + noise(i + 11), far = 3 + i * 0.75, r = 0.9 + 2.2 * noise(i + 91) ** 2 + far * 0.04
  return [Math.cos(a) * (10 + far), Math.sin(a) * (7 + far), r]
})
export function lie(c: Country, x: number, z: number, d: number): [high: number, shade: number] {
  const ease = Math.min(1, d / 4), roll = Math.sin(x * 0.31 + 1) * Math.cos(z * 0.27) + 0.5 * Math.sin(x * 0.7 - z * 0.5)
  if (c.relief === 'craters') {
    let y = roll * 0.14, shade = 1
    for (const [px, pz, r] of pits) {
      const u = Math.hypot(x - px, z - pz) / r
      if (u > 1.7) continue
      // A bowl, a lip thrown up round it, and shadow in the bottom.
      y += r * 0.3 * (u < 1 ? u * u - 0.72 : 0.28 * (1 - (u - 1) / 0.7) ** 2)
      shade *= u < 0.85 ? 0.3 + 0.5 * u : u < 1.15 ? 1.75 : 1.75 - 0.75 * Math.min(1, (u - 1.15) / 0.55)
    }
    return [y * ease, shade]
  }
  if (c.relief === 'ruts') {
    // Everybody drives round the outside.
    const track = Math.abs(((d - 4.4) % 5 + 5) % 5 - 0.7), rut = Math.max(0, 1 - Math.abs(track - 0.45) / 0.22)
    return [(roll * 0.08 - 0.09 * rut) * ease, 1 - 0.42 * rut]
  }
  if (c.relief === 'hummocks') {
    const h = Math.sin(x * 1.1 + Math.sin(z * 0.7)) * Math.sin(z * 1.2 + Math.sin(x * 0.6))
    // Water stands in the low parts.
    return [(roll * 0.3 + 0.26 * Math.max(-0.3, h)) * ease, h < -0.3 ? 0.42 : 0.85 + 0.35 * h]
  }
  // Wind-blown, in ripples, with ledges of harder rock through it.
  const ridge = roll * 0.55, step = Math.floor(ridge * 3) / 3, edge = Math.min(1, (ridge * 3 - Math.floor(ridge * 3)) / 0.25)
  return [(step + edge / 3 + 0.05 * Math.sin(x * 2.1 + z * 1.2 + Math.sin(z))) * ease, 0.7 + 0.3 * edge + 0.14 * Math.sin(x * 2.1 + z * 1.2 + Math.sin(z))]
}
