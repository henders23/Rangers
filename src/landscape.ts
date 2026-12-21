import { Parts, joint } from './miniatures.ts'
import { tileX, tileZ } from './playback.ts'
import { active, cells, moves, type Tactical } from './tactics.ts'
import { randomStream } from './survey.ts'

const landscapes = [
  { soil: 0x995535, sand: 0xd28d51, rock: 0x743e32, stone: 0xb36849, flora: 0xffb753 },
  { soil: 0x487495, sand: 0xb8deef, rock: 0x326084, stone: 0x74bcd9, flora: 0x66fcff },
  { soil: 0x335c50, sand: 0x649463, rock: 0x39404d, stone: 0x667077, flora: 0x8bdf71 },
]
// Tile tops stay on the same plane as the squad's boots. All relief is
// decorative except for the rock piles and tall spires in the simulation.
export function landscape(b: Parts, t: Tactical, light: boolean, filming = false) {
  b.reset()
  const add = b.add.bind(b),
    rand = randomStream(t.landSeed)
  const a = active(t),
    reach = new Set(!filming && a.ap ? moves(t, a) : [])
  const { soil, sand, rock, stone, flora } = landscapes[t.terrain]
  add(b.root, 'block', 0, -0.21, 0, 8.08, 0.25, 6.09, rock)
  for (const p of cells) {
    const base = joint(b.root, tileX(p), 0, tileZ(p))
    const blocked = t.cover.includes(p),
      tall = t.walls.includes(p)
    // Draw the underlying color even when a movement highlight covers it.
    const ground = rand() > 0.66 ? sand : soil
    const tint = !filming && p === a.pos ? 0xfcb23d : reach.has(p) ? 0x55d8ff : 0x253c4a
    add(base, 'block', 0, -0.07, 0, 0.995, 0.083, 0.995, tint)
    add(base, 'armor', 0, -0.056, 0, 0.952, 0.104, 0.952, reach.has(p) ? 0x2c788c : ground)
    for (const side of [-1, 1]) {
      if (reach.has(p) || (!filming && p === a.pos)) {
        add(base, 'light', side * 0.459, 0.006, 0, 0.024, 0.012, 0.9, tint)
        add(base, 'light', 0, 0.006, side * 0.459, 0.9, 0.012, 0.024, tint)
      }
      for (let j = 0; j < (light ? 2 : 5); j++) {
        const size = 0.04 + rand() * 0.11
        add(
          base,
          'rock',
          side * (0.21 + rand() * 0.21),
          0.015,
          rand() * 0.81 - 0.4,
          size,
          size * 0.6,
          size,
          sand,
        ).rotation.y = rand() * 6
      }
    }
    if (blocked) {
      for (let j = 0; j < 5; j++) {
        const x = j === 0 ? 0 : 0.26 * Math.cos(j * 1.57),
          z = j === 0 ? 0 : 0.26 * Math.sin(j * 1.57)
        const h = j === 0 ? (tall ? 1.04 : 0.52) : 0.21 + rand() * 0.27
        const chunk = add(
          base,
          'rock',
          x,
          h * 0.38,
          z,
          j === 0 ? 0.83 : 0.49,
          h,
          j === 0 ? 0.78 : 0.42,
          j % 2 ? rock : stone,
        )
        chunk.rotation.set(0.11, rand() * 6, 0.16)
      }
      if (tall) {
        for (let j = -1; j <= 1; j++) {
          const spike = add(base, 'rock', j * 0.14, 0.54, 0, 0.22, j === 0 ? 1.15 : 0.93, 0.24, flora)
          spike.rotation.z = -j * 0.36
        }
      }
    } else if (p === t.objective) {
      add(base, 'hoop', 0, 0.028, 0, 0.94, 1, 0.94, 0xffb72e)
      for (let j = -1; j <= 1; j++) {
        const crystal = add(base, 'rock', j * 0.13, 0.19, 0, 0.19, j === 0 ? 0.53 : 0.34, 0.2, 0xffb72e)
        crystal.rotation.z = -j * 0.44
      }
    } else if (rand() < 0.6) {
      const x = rand() > 0.5 ? 0.34 : -0.34
      for (let j = -1; j <= 1; j++) {
        const leaf = add(base, 'rock', x + j * 0.04, 0.051, -0.32, 0.064, 0.11 + rand() * 0.19, 0.071, flora)
        leaf.rotation.z = -j * 0.61
      }
    }
  }
  b.update(true)
}
