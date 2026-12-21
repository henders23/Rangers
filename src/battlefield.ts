import type { Tactical } from './tactics.ts'

export const fieldWidth = 16
export const fieldHeight = 12
export const fieldCells = Array.from({ length: fieldWidth * fieldHeight }, (_, i) => i)

// # bulkhead, D door, C breakable cover, + raised deck. Digits and letters
// mark insertion points. E is the airlock, * the objective and ! the recorder.
export const plans = {
  hangar: {
    name: 'Capital ship hangar',
    rows: [
      '...++......#....',
      '...++..C...D..C.',
      '..C...a....#....',
      '.1.......###....',
      '.....C...#...d..',
      '.2..++..bD.....*',
      'E...++...#......',
      '..C......###....',
      '.3....c....#....',
      '.....C.....D.C..',
      '...++..C...#....',
      '...++......#....',
    ],
  },
  lab: {
    name: 'Alien research lab',
    rows: [
      '.....#....#..+++',
      '..CC.D..C.#..+++',
      '.....#....D...*.',
      '.1...####.#.....',
      '..C..#....###D##',
      '.2.....a..#.....',
      'E..++..C..D.C.b.',
      '...++.....#.....',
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
      'E2.C.D..a..#....',
      '.?...#...C.D..!.',
      '.3...##D####..c.',
      '..++......C#....',
      '..++..C.d..D....',
      '.....?.....#....',
    ],
  },
  station: {
    name: 'Industrial station',
    rows: [
      '....#...++..#...',
      '....D.C.++..D.C.',
      '..C.#.....b.#...',
      '.1..###D#####...',
      '....#.......#..*',
      '.2.....a.C..D...',
      'E..C........#...',
      '....#####D###.C.',
      '.3..#...#...#...',
      '..+.D.C.D.d.#.c.',
      '..+.#...#...D...',
      '....#...#...#...',
    ],
  },
  outpost: {
    name: 'Frontier outpost',
    rows: [
      '..C..++?........',
      '.....++..###D###',
      '.?.#.....#.?..C#',
      '.1.#.C...D.C..*#',
      '......a..#...b.#',
      '.2.C.....###D###',
      'E.....C.........',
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
  sight: Set<number>
}

export function heightAt(field: Battlefield | undefined, p: number): number {
  return field?.raised.includes(p) ? 0.32 : 0
}

export function installField(t: Tactical, site: Site, breach = false) {
  if (t.field) return
  const rows = [...plans[site].rows]
  if (t.landSeed % 2) rows.reverse()
  const map = rows.join('')
  const find = (symbol: string) => fieldCells.filter((p) => map[p] === symbol)
  const doors = find('D')
  t.field = { site, doors, raised: find('+'), broken: [], sight: new Set<number>() }
  t.walls = [...find('#'), ...doors]
  // Survey seeds also vary the cover at four optional positions.
  const extra = find('?').filter((_, i) => t.landSeed & (2 << i))
  t.cover = [...t.walls, ...find('C'), ...extra]
  t.exit = map.indexOf('E')
  if (t.objective >= 0) t.objective = map.indexOf('*')
  if (t.recorder >= 0) t.recorder = map.indexOf('!')
  t.units.forEach((unit, i) => {
    unit.pos = breach && !unit.hostile ? (2 + 2 * i) * fieldWidth : map.indexOf('123abcd'[i])
    if (!unit.hostile) unit.speed++
  })
}
