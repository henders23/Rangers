import { deckPlan } from './operations.ts'
import { equipEnemy } from './opposition.ts'
import type { Tactical } from './tactics.ts'

export const fieldWidth = 16
export const fieldHeight = 12
export const fieldCells = Array.from({ length: fieldWidth * fieldHeight }, (_, i) => i)

// # bulkhead, D door, C breakable cover, X volatile tank, + raised deck. Digits and letters
// mark insertion points. L pairs a commander with the vanguard.
// E is the airlock, * the objective and ! the recorder.
export const plans = {
  hangar: {
    name: 'Capital ship hangar',
    rows: [
      '...++......#....',
      '...++..C...D..C.',
      '..C...aX...#....',
      '.1.......###....',
      '.....X...#...d..',
      '.2..++..bD.....*',
      'E...++...#......',
      '..C......###....',
      '.3....c....#....',
      '.....X.....D.C..',
      '...++..C...#....',
      '...++......#....',
    ],
  },
  lab: {
    name: 'Alien research lab',
    rows: [
      '.....#....#..+++',
      '..XX.D..C.#..+++',
      '.....#....D...*.',
      '.1...####.#...?.',
      '..C..#....###D##',
      '.2...?.a.L#...?.',
      'E..++..X..D.C.b.',
      '...++...?.#.....',
      '.3...##D###D####',
      '.....#..C.#...d.',
      '..C..D..c.#..++.',
      '.....#....#..++.',
    ],
  },
  wreck: {
    name: 'Derelict archive',
    rows: [
      '.....#.....#....',
      '..C..D..C..#.?b.',
      '.....#..*..D....',
      '.1...#.....#..C.',
      '...###D#####..?.',
      '.....#.....###D#',
      'E2.X.D..a..#....',
      '.?...#.L.X.D..!.',
      '.3...##D####..c.',
      '..++......C#....',
      '..++..X.d..D....',
      '.....?.....#....',
    ],
  },
  station: {
    name: 'Industrial station',
    rows: [
      '....#...++..#...',
      '....D.C.++..D.C.',
      '..C.#.....b.#...',
      '.1..###D#####.?.',
      '..?.#.......#..*',
      '.2....?aXXL.D...',
      'E..C.....?..#.?.',
      '....#####D###.C.',
      '.3..#...#...#...',
      '..+.D.X.D.d.#.c.',
      '..+.#...#...D...',
      '....#...#...#...',
    ],
  },
  counting: {
    name: 'Counting house',
    rows: [
      '..C.#..C..C.#...',
      '....D.......D.c.',
      '.1..#..C..C.#.?.',
      '....####D####...',
      '..C.#...?...#.C.',
      '.2..D..a.L..D...',
      'E...#..XX...#.b.',
      '....####D####...',
      '.3..#..C..C.#.C.',
      '.?..D..d....D...',
      '..C.#..C.?C.#..*',
      '.++.#..++...#...',
    ],
  },
  foundry: {
    name: 'Memory foundry',
    rows: [
      '......#......+++',
      '..C...D..C...+++',
      '.?....#.......C.',
      '.1....#..####D##',
      '..C......#....?#',
      '.2?.X..a.D..*..#',
      'E......L.#..C..#',
      '..C......D...b.#',
      '.3....#..####D##',
      '......#..X...c..',
      '..++..D..C?.d.++',
      '..++..#......C++',
    ],
  },
  marigold: {
    name: 'Liner Marigold',
    rows: [
      '..C.#....C.#....',
      '....D..++..D..C.',
      '.1..#..++..#....',
      '....####D###.b..',
      '..C......C....#.',
      '.2..C.a..?..C.D.',
      'E.....X..L..C.#*',
      '..C.C....?..X.#.',
      '.3..####D###..#.',
      '....#......#..D.',
      '..C.D..C.d.D.c#.',
      '....#..?...#..#.',
    ],
  },
  post: {
    name: 'Listening post',
    rows: [
      '....#.....#.....',
      '..C.#..++.D..C*.',
      '....D..++.#.....',
      '.1..#.C...#..d..',
      '....###D###D####',
      '.2C.....a...C...',
      'E...C..X..L...b.',
      '......C......X..',
      '.3..###D###D####',
      '....#.....#..c..',
      '..C.D.C++.D..C!.',
      '....#..++.#.....',
    ],
  },
  outpost: {
    name: 'Frontier outpost',
    rows: [
      '..C..++?........',
      '.....++..###D###',
      '.?.#.....#.?..C#',
      '.1.#.X...D.X..*#',
      '......a..#...b.#',
      '.2.C.....###D###',
      'E.....XL........',
      '...++...#.C..++.',
      '.3.++...#...c++.',
      '.....C..#......?',
      '..#.......d..C..',
      '..#...C.........',
    ],
  },
}
export type Site = keyof typeof plans
export type Battlefield = {
  site: Site
  doors: number[]
  raised: number[]
  broken: number[]
  tanks: number[]
  sight: Set<number>
  gallery: number
  steps: number[]
  live: number[]
  generator: number
}

export function heightAt(field: Battlefield | undefined, p: number): number {
  if (!field) return 0
  const x = p % fieldWidth
  if (field.gallery && x >= field.gallery) return 0.96
  if (field.steps.includes(p)) return x === field.gallery - 2 ? 0.24 : 0.72
  return field.raised.includes(p) ? 0.32 : 0
}

// Vertical risers can only be crossed along the run of the stairs.
export function passable(field: Battlefield | undefined, a: number, b: number) {
  if (!field?.gallery) return true
  if (field.steps.includes(a) || field.steps.includes(b)) return Math.abs(a - b) === 1
  return heightAt(field, a) === heightAt(field, b)
}

export function installField(t: Tactical, site: Site, breach = false) {
  if (t.field) return
  const plan = deckPlan(t)
  const rows = [...(plan || plans[site]).rows]
  if (t.landSeed % 2) rows.reverse()
  const map = rows.join('')
  const find = (symbol: string) => fieldCells.filter((p) => map[p] === symbol)
  const doors = find('D')
  const steps = plan ? plan.stairs.flatMap((row) => {
    const end = row * fieldWidth + plan.upper
    return [end - 2, end - 1]
  }) : []
  const generator = map.indexOf('M')
  t.field = { site, doors, raised: find('+'), broken: [], tanks: find('X'), sight: new Set<number>(),
    gallery: plan ? plan.upper : 0, steps, generator, live: find('~') }
  t.walls = [...find('#'), ...doors]
  // Survey seeds also vary the cover at four optional positions.
  const extra = find('?').filter((_, i) => t.landSeed & (2 << i))
  t.cover = [...t.walls, ...find('C'), ...find('M'), ...t.field.tanks, ...extra]
  t.exit = map.indexOf('E')
  if (t.objective >= 0) t.objective = map.indexOf('*')
  if (t.recorder >= 0) t.recorder = map.indexOf('!')
  let enemy = 0
  t.units.forEach((unit, i) => {
    // The same rooms, but not the same people standing in them.
    const turn = t.raid || t.post || t.drill ? 0 : (t.landSeed >>> 5) % 4
    const symbol = unit.hostile ? (enemy < 4 ? 'abcd'[(enemy + turn) % 4] : 'abcdef'[enemy]) : '1234'[i]
    unit.pos = breach && !unit.hostile ? (2 + 2 * i) * fieldWidth : map.indexOf(symbol)
    if (!unit.hostile) {
      unit.speed++
      return
    }
    const slot = enemy++
    equipEnemy(t, unit, slot < 4 ? slot : slot === 4 ? 0 : 2)
    if (slot >= 4) {
      unit.name = unit.role + (slot === 4 && t.force !== 'machine' ? ' III' : ' II')
      unit.hp = 0
      unit.inbound = true
    }
    if (unit.leader && map.includes('L')) unit.pos = map.indexOf('L')
  })
}
