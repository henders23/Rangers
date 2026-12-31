import { setTask } from './tasks.ts'
import { deckPlan } from './operations.ts'
import { equipEnemy } from './opposition.ts'
import { startOf } from './onward.ts'
import { crack } from './rupture.ts'
import { fillAir } from './air.ts'
import { gather } from './berth.ts'
import { stallholders } from './market.ts'
import { couple, iceCells } from './wagons.ts'
import { boxCells, load } from './freight.ts'
import { wire } from './lights.ts'
import { pairsOf } from './silence.ts'
import { summonLike, type Tactical } from './tactics.ts'

// Most decks are this big. Whichever one's being fought over sets its own size, and everything that
// counts tiles counts with these.
export let fieldWidth = 16
export let fieldHeight = 12
export let fieldCells = Array.from({ length: fieldWidth * fieldHeight }, (_, i) => i)
export function sizeField(across = 16, deep = 12) {
  if (across === fieldWidth && deep === fieldHeight) return
  fieldWidth = across
  fieldHeight = deep
  fieldCells = Array.from({ length: across * deep }, (_, i) => i)
}
// Put the tape measure back on a deck that's been away: out of a save, or behind a plan of another one.
export const fitField = (t: { field?: Battlefield }) => t.field && sizeField(t.field.across, t.field.deep)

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
  // Only on a deck that isn't the usual size.
  across?: number
  deep?: number
  raised: number[]
  broken: number[]
  tanks: number[]
  sight: Set<number>
  // Everything on the upper deck, and the stair tiles that lead to it.
  loft: Set<number>
  // The part of that which is another storey up again.
  top?: Set<number>
  steps: number[]
  // The stairs that climb up or down the map instead of across it.
  upright?: number[]
  live: number[]
  generator: number
  // Deck that isn't there any more. You can see across it, and that's all.
  gone: number[]
  // The part of that which was never there: a shaft or a dock, and not a hole somebody made.
  shaft?: number[]
}

// Which way is up from the top stair: 1 to the right, -1 to the left, 0 from the bottom one.
// On stairs that run up the map it's 1 down the screen and -1 up it.
export const upright = (field: Battlefield, p: number) => !!field.upright?.includes(p)
const stride = (field: Battlefield, p: number) => (upright(field, p) ? fieldWidth : 1)
const storey = (field: Battlefield, p: number) => (field.top?.has(p) ? 2 : field.loft.has(p) ? 1 : 0)
// Off either end of a flight, going back and going on.
const ends = (field: Battlefield, p: number) => [-1, 1].map((way) => {
  const by = way * stride(field, p)
  return storey(field, field.steps.includes(p + by) ? p + 2 * by : p + by)
})
export const uphill = (field: Battlefield, p: number) => {
  const [back, on] = ends(field, p)
  return Math.sign(on - back)
}
// How far round to turn something that's drawn climbing to the right.
export const climbTurn = (field: Battlefield, p: number) => (upright(field, p) ? (-Math.PI / 2) * uphill(field, p) : uphill(field, p) < 0 ? Math.PI : 0)

export function heightAt(field: Battlefield | undefined, p: number): number {
  if (!field) return 0
  if (field.loft.has(p)) return field.top?.has(p) ? 1.92 : 0.96
  if (field.steps.includes(p)) return Math.min(...ends(field, p)) * 0.96 + (field.steps.includes(p + uphill(field, p) * stride(field, p)) ? 0.24 : 0.72)
  return field.raised.includes(p) ? 0.32 : 0
}

// Risers can only be crossed along the run of the stairs.
export function passable(field: Battlefield | undefined, a: number, b: number) {
  if (field?.gone.length && (field.gone.includes(a) || field.gone.includes(b))) return false
  if (!field?.loft.size) return true
  for (const p of [a, b]) if (field.steps.includes(p) && Math.abs(a - b) !== stride(field, p)) return false
  if (field.steps.includes(a) || field.steps.includes(b)) return true
  return heightAt(field, a) === heightAt(field, b)
}

// The usual shape: everything from one column to the far wall is upstairs.
const galleries = ({ upper = 0, stairs = [] }: { upper?: number; stairs?: number[] }) =>
  Array.from({ length: fieldHeight }, (_, y) =>
    (stairs.includes(y) ? '--' : '..').padStart(upper, '.').padEnd(fieldWidth, '^'))
// Any other shape: blocks of upstairs by their corners, and flights of two by their first tile.
const storeys = ({ lofts = [], tops = [], flights = [] }: { lofts?: [number, number, number, number][]; tops?: [number, number, number, number][]; flights?: [number, number, 'down'?][] }) => {
  const grid = Array.from({ length: fieldHeight }, () => Array<string>(fieldWidth).fill('.'))
  for (const [x, y, right, bottom] of lofts) for (let j = y; j <= bottom; j++) grid[j].fill('^', x, right + 1)
  for (const [x, y, right, bottom] of tops) for (let j = y; j <= bottom; j++) grid[j].fill('%', x, right + 1)
  for (const [x, y, down] of flights) for (const n of [0, 1]) grid[y + (down ? n : 0)][x + (down ? 0 : n)] = down ? '|' : '-'
  return grid.map((row) => row.join(''))
}

export function installField(t: Tactical, site: Site, breach = false) {
  if (t.field) return
  const plan = deckPlan(t)
  const rows = [...(plan || plans[site]).rows]
  sizeField(rows[0].length, rows.length)
  const levels = plan ? [...(plan.levels ?? (plan.upper ? galleries(plan) : storeys(plan)))] : []
  if (t.landSeed % 2) {
    rows.reverse()
    levels.reverse()
  }
  const map = rows.join('')
  const find = (symbol: string) => fieldCells.filter((p) => map[p] === symbol)
  const doors = find('D')
  const level = levels.join('')
  const steps = fieldCells.filter((p) => level[p] === '-' || level[p] === '|')
  const shaft = find(' ')
  const generator = map.indexOf('M')
  t.field = { site, doors, raised: find('+'), broken: [], tanks: find('X'), sight: new Set<number>(),
    loft: new Set(fieldCells.filter((p) => '^%'.includes(level[p] ?? '.') && map[p] !== ' ')), steps, upright: steps.filter((p) => level[p] === '|'), generator, live: find('~'), gone: [...shaft], shaft,
    ...(fieldWidth === 16 && fieldHeight === 12 ? {} : { across: fieldWidth, deep: fieldHeight }), ...(level.includes('%') && { top: new Set(fieldCells.filter((p) => level[p] === '%' && map[p] !== ' ')) }) }
  if (plan?.weak) t.rupture = crack(plan.weak, t.landSeed % 2 > 0)
  if (plan?.people) t.crossing = gather(plan.people, t.landSeed % 2 > 0)
  if (plan?.shoppers) t.market = stallholders(find('P'), plan.shoppers.map(([x, y]) => (t.landSeed % 2 ? fieldHeight - 1 - y : y) * fieldWidth + x))
  if (plan?.wiring) t.lights = wire(plan.wiring, t.landSeed % 2 > 0)
  t.walls = [...find('#'), ...doors]
  // Survey seeds also vary the cover at four optional positions.
  const extra = find('?').filter((_, i) => t.landSeed & (2 << i))
  t.cover = [...t.walls, ...find('C'), ...find('M'), ...t.field.tanks, ...extra]
  t.exit = map.indexOf('E')
  if (plan?.rails) {
    t.wagons = couple(plan.rails, t.landSeed % 2 > 0)
    // Taller than anybody, the same as a container.
    t.walls.push(...iceCells(t.wagons))
    t.cover.push(...iceCells(t.wagons))
  }
  if (plan?.freight) {
    t.freight = load(plan.freight)
    // Too tall to see over and too heavy to break.
    t.walls.push(...boxCells(t.freight))
    t.cover.push(...boxCells(t.freight))
  }
  if (plan?.pairs) {
    t.doorways = pairsOf(plan.pairs)
    const shut = t.doorways.flatMap((d) => d.shut), voices = find('V')
    // Whatever the plan's drawn there, one of each pair's open and the other isn't.
    const open = new Set(t.doorways.flatMap((d) => d.open))
    t.walls = [...new Set([...t.walls, ...shut])].filter((p) => !open.has(p))
    t.cover = [...new Set([...t.cover, ...shut, ...voices])].filter((p) => !open.has(p))
    t.calls = voices.map((at, i) => ({ at, who: ['Vance', 'Post Forty', 'Halfway'][i], done: false }))
    t.hosts = voices.length
  }
  if (plan?.task) setTask(t, plan.task, map, fieldWidth)
  else if (t.objective >= 0) t.objective = map.indexOf('*')
  if (plan?.air) t.air = fillAir(plan.air, t.crossing!.groups.length, t.landSeed % 2 > 0)
  if (!t.task && t.recorder >= 0) t.recorder = map.indexOf('!')
  let enemy = 0
  t.units.forEach((unit, i) => {
    // The same rooms, but not the same people standing in them.
    const turn = t.raid || t.post || t.drill ? 0 : (t.landSeed >>> 5) % 4
    const symbol = unit.hostile ? (enemy < 4 ? 'abcd'[(enemy + turn) % 4] : 'abcdefgh'[enemy + (enemy === 4 && plan?.alone ? 2 : 0)]) : '123456'[i]
    unit.pos = breach && !unit.hostile ? (2 + 2 * i) * fieldWidth : (unit.hostile ? undefined : startOf(plan?.ways?.[t.way], i, t.landSeed % 2 > 0)) ?? map.indexOf(symbol)
    if (!unit.hostile) {
      unit.speed += 1 + (plan?.stride ?? 0)
      return
    }
    // Nobody's on the way, so the fifth and sixth are the two who come out because you brought more people.
    if (enemy === 4 && plan?.alone) enemy = 6
    const slot = enemy++
    // Past the second team there's a rifle and another of the first sort, already on the deck.
    equipEnemy(t, unit, slot < 4 ? slot : slot === 6 ? 3 : slot === 5 ? 2 : 0, t.raid ? 'abcdefgh'[slot] : '')
    if (slot === 4 || slot === 5) {
      unit.name = unit.role + (slot === 4 && t.force !== 'machine' ? ' III' : ' II')
      unit.hp = 0
      unit.inbound = true
    }
    if (unit.leader && map.includes('L')) unit.pos = map.indexOf('L')
  })
  // And each of those has a friend who's late.
  for (let n = 0; n < enemy - 6; n++) summonLike(t, n, 1 + n)
}
