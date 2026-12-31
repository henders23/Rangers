import type { TaskPlan } from './tasks.ts'
import type { Rails } from './wagons.ts'
import type { FreightPlan } from './freight.ts'
import type { Campaign } from './campaign.ts'
import type { Force, Ranks } from './opposition.ts'
import type { Site } from './battlefield.ts'
import type { Weak } from './rupture.ts'
import type { People } from './berth.ts'
import type { Wiring } from './lights.ts'
import type { AirPlan } from './air.ts'
import type { OrderPlan } from './order.ts'
import type { BrigPlan } from './brig.ts'
import type { Dead } from './risen.ts'
import type { Pair } from './silence.ts'

export type Late = { name: string; at: [number, number]; slot: number; letter?: 'd' | 'f' | 'h'; force?: Force; late?: number; here?: true; beat?: [number, number][] }
// The upper gallery starts at the specified column, and each approach spans two
// stair tiles to its west. A deck of any other shape says which blocks are upstairs and
// where the flights are, or draws its own levels: ^ is upstairs, -- is a flight along the
// row and | one tile of a flight that runs up the map. A space is no deck at all.
// M drives all the live orange conduits (~).
type Plan = {
  name: string
  title: string
  briefing: string
  report: string
  reward: number
  site: Site
  force: Force
  upper?: number
  stairs?: number[]
  levels?: string[]
  // Left, top, right and bottom of each block that's upstairs.
  lofts?: [number, number, number, number][]
  // And each that's another storey up again. Drawn as % in `levels`.
  tops?: [number, number, number, number][]
  // The first tile of each flight. They're two long, across the map unless it says down.
  flights?: [number, number, 'down'?][]
  rows: string[]
  // A job that isn't fetching something or throwing two switches.
  task?: TaskPlan
  // What the squad's told to do, where it isn't what the rules would say.
  goal?: string
  // Where the way out goes, if it isn't an airlock.
  home?: string
  // What happens when the rounds run out, on a hunt that isn't for somebody with a shuttle.
  leaves?: string
  // What there is to do twice, where it isn't a relay: the button, the count, and what happens then.
  // `each` names them one at a time, `hold` is what's left after both, and `say` is the line at the start and after each.
  twice?: { press: string; goal: string; then: string; help: string; each?: [string, string]; hold?: string; say?: [string, string, string] }
  // Rounds the sentries walk while nobody's noticed you, by letter, and who turns up once the first half's done.
  // Anybody marked `here` is on the deck already.
  beats?: Record<string, [number, number][]>
  later?: Late[]
  // Where the drum is, in a hall where nobody can hear a shot over it (src/drum.ts).
  drum?: [number, number]
  // The button, on a job with something other than a hostage or a parcel at the gold marker.
  press?: string
  // What there is to carry out, on the jobs that fetch something.
  fetch?: string
  // What the squad calls the drones, where they were built for something else.
  crew?: Record<string, string>
  // Who's on this deck where it isn't the usual four, by letter, and what colour they've turned up in.
  ranks?: Ranks
  coat?: number
  // How hard it is, from 0 for a first job, and whether a second team turns up.
  tier?: number
  alone?: boolean
  // The deck's spin comes and goes.
  drift?: boolean
  // While it's gone, they can push off across anywhere the deck isn't.
  leap?: boolean
  // A stretch of it that won't last the fight.
  weak?: Weak
  // Air that won't (src/air.ts).
  air?: AirPlan
  // Whoever gave the order, and one of yours who can walk in and ask him about it (src/order.ts).
  order?: OrderPlan
  // Whoever's locked up, and what's watching (src/brig.ts).
  brig?: BrigPlan
  // Lights that won't, either.
  wiring?: Wiring
  // Whoever's lying about when you get there (src/risen.ts).
  dead?: Dead[]
  // People who want to be on the ship when it goes.
  people?: People
  // Or who are only out shopping: they're the Ps, and these are the ways they'd run.
  shoppers?: [number, number][]
  // Cargo that goes up and down whether you're there or not.
  freight?: FreightPlan
  // Trains on a timetable, and somewhere to stand on them (src/wagons.ts).
  rails?: Rails
  // How often it shouts, once somebody's touched it (src/shout.ts).
  shout?: number
  // Doors that change places when nobody's looking (src/silence.ts). V on the plan is somebody calling.
  pairs?: Pair[]
  // How many go, where it isn't four, and how much further each of them gets. On the plan g and h are
  // two more of the other side, one for each of you past the fourth.
  squad?: number
  // Whoever’s locked up at the gold marker, by number. They join in once somebody gets to them, and then it’s them that has to get out.
  held?: number
  // Where they're locked up, if it isn't at the gold marker. That's the switch for the door, then.
  cell?: [number, number]
  stride?: number
  // When the second team turns up, where it's a longer walk than usual.
  wave?: number
  // The ways in, and where everybody starts if it isn't on the numbers.
  ways?: { name: string; tip: string; starts?: [number, number][] }[]
  // The deck after this one.
  next?: string
  // On a deck that's going a stretch at a time: the stretches, and the square that holds the lift.
  falls?: Weak[]
  lever?: [number, number]
  // What's said between this deck and the next.
  after?: { title: string; text: string; go: string }
}
// Whole rows of the slip, wall and all. There's nothing to fall where the ship is.
const across = (from: number, to: number) => Array.from({ length: 32 * (to - from + 1) }, (_, i): [number, number] => [i % 32, from + Math.floor(i / 32)]).filter(([x, y]) => x < 12 || x > 19 || y < 5 || y > 18 || y === 10 || y === 11)
export const raids = {
  sabotage: {
    title: 'Blackout Protocol', name: 'Induction foundry', site: 'station', force: 'machine',
    reward: 650, upper: 10, stairs: [2, 8],
    briefing: 'The legion is building warships under the station, and it’s using the station to do it. Cut the gold relay on the factory floor, then climb the cyan stairs and disable the gallery relay. Each takes 1 AP from the same level. The line takes two rounds to blow. Be alive when it does.',
    report: 'The line’s dead. It coughs out one last hull, half a ship with no front, and stops. The station gets its foundry back.',
    rows: [
      '.....#........C.',
      '..C..#.C...C....',
      '.1...D.......!..',
      '.....#....C..b..',
      '...X.#.a.......e',
      '.2....*..M..##D#',
      'E....C.~~~......',
      '.4...#......d.C.',
      '.....D..........',
      '.3.C.#.c...X...f',
      '.....#..C....C..',
      '.....#..........',
    ],
  },
  hunt: {
    title: 'The Red Corsair', name: 'Corsair launch bay', site: 'hangar', force: 'human',
    reward: 550, upper: 9, stairs: [3, 6, 10],
    briefing: 'Page nine. Another raider Captain has been taking lifeboats, and the Patrol won’t say so out loud, but it has sent a photograph. Find the gold star on the flight deck. Kill the Captain. Nobody’s paying for the rest.',
    report: 'It’s done. The others stopped shooting when they saw. You send the photograph back with a line through it.',
    rows: [
      '...C.......#...e',
      '......a....#.C..',
      '.1.C...C...D....',
      '...........#..b.',
      '....##D#.....C..',
      '.2.......X......',
      'E..C...........*',
      '.4...X.M....C...',
      '....~~~..##D####',
      '.3....c.....d...',
      '...C.........C.f',
      '.....C..........',
    ],
  },
  hostage: {
    title: 'A Life in Glass', name: 'Crystal detention wing', site: 'lab', force: 'veyri',
    reward: 750, upper: 11, stairs: [1, 7],
    briefing: 'Renegades have a Patrol navigator in the upper detention wing, and they’ve been asking the same question for two days. Climb the stairs, free the hostage for 1 AP and walk them out. Only the carrier can extract on the green airlock.',
    report: 'The navigator’s aboard. They won’t let go of the blanket, and they won’t say what they told them.',
    rows: [
      '......#........e',
      '...C..D......C..',
      '.1....#.a.......',
      '...C..#....##D##',
      '......#..M...b..',
      '.2...X..~~....*.',
      'E...C...~...C...',
      '.4..........d...',
      '.....#D##..##D##',
      '.3...#..c.......',
      '...C.#.....C...f',
      '.....#..........',
    ],
  },
} satisfies Record<string, Plan>
export type Raid = keyof typeof raids
// The story’s own set pieces. They borrow a strike’s rules and nothing else.
export const setPieces = {
  regulator: {
    mode: 'hostage', title: 'A Temporary Repair', name: 'Tannery cutting floor', site: 'hangar', force: 'security',
    reward: 0, briefing: '', report: '', fetch: 'the regulator', tier: 0, alone: true,
    rows: [
      '................',
      '..C....#....C.d.',
      '.1.....D..a.....',
      '....C..#....C...',
      'E......#..C..*..',
      '.2.C...D........',
      '.....C.#...b.C..',
      '.3..4..#.....c..',
      '................',
    ],
  },
  breakers: {
    coat: 0xb98a2c,
    mode: 'sabotage', title: 'Somewhere to Sleep', name: 'Breaker’s yard', site: 'outpost', force: 'security',
    reward: 0, briefing: '', report: '', tier: 0, alone: true, crew: { Hunter: 'Guard drone', Marksman: 'Sniper drone', Sentinel: 'Watch drone', Marauder: 'Cutter', Gunner: 'Foreman' },
    twice: {
      press: 'Connect relay', goal: 'Power relays', then: 'Launch in', help: 'Stand beside each gold relay to connect it. Then hold until launch.',
      each: ['Connect the first relay', 'Connect the second relay'], hold: 'Hold until launch',
      say: ['The drones haven’t seen you. Stay off the squares with an eye on them.', 'Her lights are on, and the cutting crew’s seen them. They’re on their way.', 'She’s awake. Hold for two rounds while the engines warm.'],
    },
    rows: [
      '................................',
      '........*..............b..!.....',
      '.......C...C...C...C..C.C...C...',
      '....C...........................',
      '..........C.............###D###.',
      '................a..C....#....C#.',
      '..C....C.......C........#.C...#.',
      '..................C...C.D..dC.#.',
      '........................#.....#.',
      '....###.....C.........X.###D###.',
      '................................',
      '.............C...C...C..........',
      '...C....##......................',
      '......C................###......',
      '....#......####D####..........C.',
      '....#......#.......#.C.....C....',
      '.........X.#.CC..C.D............',
      '......C....D...c...#...#...##...',
      '..C........#.C...C.#.X.#........',
      '..1.....C..#.......#............',
      'E..3.C.....#########......C..C..',
      '..2...................C.........',
      '.4......C....C....C.............',
      '................................',
    ],
    lofts: [[14, 4, 20, 8]], flights: [[12, 6], [17, 9, 'down']],
    beats: { a: [[12, 3], [9, 4], [16, 3]], b: [[29, 2], [22, 4]], c: [[16, 12], [21, 13]] },
    later: [{ name: 'Cutter', at: [31, 12], slot: 0 }, { name: 'Foreman', at: [31, 10], slot: 2 }],
  },
  dock: {
    coat: 0x4d6478,
    mode: 'hostage', title: 'Get Brack Back', name: 'Emberley Station, dock four', site: 'hangar', force: 'human',
    reward: 0, briefing: '', report: '', tier: 0, alone: true, held: 0, cell: [29, 15], goal: 'Cut the dock’s power', press: 'Cut the power',
    crew: { Marauder: 'Dock patrol', Captain: 'Patrol sergeant', Gunner: 'Patrol gunner' },
    // Kestrel 9's along the top. The office where Brack signed in is by the door, and the cell's at the back of the guardhouse.
    rows: [
      '...........E....................',
      '..........1.2........C..........',
      '.........3...4..C...............',
      '.C....C...........########.##...',
      '.............C....#......#......',
      '...###........##..#.C....#.C.C..',
      '........##........D....C.#......',
      '..................#......#......',
      '.....C....C.......####D###..###.',
      '.........a..C....C..............',
      '..##...............X.C...C..C...',
      '...C..###.......................',
      '.......................####D####',
      '..#......C..X.C.....C..#....####',
      '.................C.....#.cC.#..#',
      '.....####D###..........D....D..#',
      '.....#.C....#.C.b......#....#..#',
      '...C.#......#......##..#.C..####',
      '.....#.*....D..........#########',
      '.C...#....C.#..###...C.....d....',
      '.....########.........X..C...C..',
      '................................',
    ],
    beats: { a: [[4, 9], [12, 6], [15, 9]], b: [[13, 14], [16, 11], [21, 16]], c: [[25, 17], [22, 15], [21, 11]] },
    later: [{ name: 'Patrol sergeant', at: [31, 2], slot: 1 }, { name: 'Dock patrol', at: [31, 9], slot: 0 }],
  },
  // The new campaign. A flagship with her back broken: the bow half sits a deck
  // higher than the stern, and torn cable hangs in the gap.
  breach: {
    mode: 'hostage', title: 'The Dead-Zone Contract', name: 'Flagship, broken amidships', site: 'wreck', force: 'security',
    reward: 0, squad: 6, lofts: [[0, 0, 31, 7]], flights: [[4, 8, 'down'], [15, 8, 'down'], [16, 8, 'down'], [27, 8, 'down']], briefing: '', report: '',
    fetch: 'the black box', crew: { Hunter: 'Cutter', Marksman: 'Riveter', Sentinel: 'Welder' }, tier: 1.4, alone: true, drift: true, leap: true,
    weak: { name: 'Middle girders', cause: 'lifting the box', tiles: [[15, 10], [16, 10], [15, 11], [16, 11]], by: 14 },
    // Two halves of one ship, with a gap that used to be the other half of everything. The box is in the wardroom, up in the bow.
    rows: [
      '      ####################      ',
      '    ###......#......#.....###   ',
      '   ##.C...C..#.C..C.#..C...C##  ',
      '  ##.d....C..D...*..D....C...## ',
      '  #..C.......#.C....#.X......C# ',
      '  ###D########D######D######D## ',
      ' ..............b..........g.... ',
      ' .C...CC..  ..C......C  .C..C.. ',
      '    .          ..          .    ',
      '    .          ..          .    ',
      '    .          ..          .    ',
      '    .          ..          .    ',
      '  .......  ............   ..... ',
      ' ..C...Ch....C......C...c..C... ',
      ' ..####D####........####D####.. ',
      ' C.#..C....#...CC...#..X....#.. ',
      ' ..D.......D.a......D....C..D.. ',
      ' ..#..C..C.#.CM~~~C.#.C.....#.C ',
      ' C.####D####........####D####.. ',
      ' ......C.....C....C.....C...... ',
      '   .C...3.1.5C.2..C6.4...C..C   ',
      '        .......E.........       ',
    ],
    beats: { a: [[12, 13], [18, 16], [12, 19]], b: [[7, 6], [22, 6]], c: [[29, 14], [21, 13], [13, 13]], d: [[3, 6], [12, 6]] },
    later: [{ name: 'Cutter', at: [1, 13], slot: 0, force: 'security' }, { name: 'Riveter', at: [30, 13], slot: 1, force: 'security' }, { name: 'Welder', at: [1, 16], slot: 2, force: 'security' }, { name: 'Cutter', at: [30, 6], slot: 0, force: 'security' }, { name: 'Riveter', at: [1, 6], slot: 1, force: 'security' }],
  },
  // Mission 2. The front half of a frigate, with Krell going through its pockets and somebody still in the bow.
  prow: {
    ranks: { d: 'Brute', g: 'Howler' }, coat: 0x8a5a34,
    mode: 'sabotage', title: 'Aftermath at Redline-9', name: 'Frigate, forward half', site: 'wreck', force: 'veyri',
    reward: 0, squad: 6, alone: true, lofts: [[10, 8, 19, 11]], flights: [[13, 6, 'down'], [17, 6, 'down'], [13, 12, 'down'], [17, 12, 'down']], briefing: '', report: '',
    crew: { Blade: 'Boarder', Cantor: 'Foreman', Seeker: 'Lookout', Brute: 'Hauler', Howler: 'Horn' }, tier: 0.7,
    task: {
      kind: 'hold', goal: 'Hold the door', rounds: 3, clock: 9, who: 'Somebody inside',
      help: 'Somebody’s unbolting it from inside. The first bolt’s loud. Keep one of you within four tiles, and the Krell more than two away.',
      people: { name: 'The nine', each: 3, groups: 3 },
    },
    beats: { a: [[4, 12], [2, 8]], b: [[12, 9], [18, 9]], c: [[25, 13], [30, 9]], d: [[11, 18], [21, 16]] },
    later: [{ name: 'Boarder', at: [1, 11], slot: 0, force: 'veyri' }, { name: 'Boarder', at: [30, 11], slot: 0, force: 'veyri' }, { name: 'Lookout', at: [31, 4], slot: 2, force: 'veyri' }, { name: 'Boarder', at: [0, 7], slot: 0, force: 'veyri', late: 2 }, { name: 'Boarder', at: [30, 13], slot: 0, force: 'veyri', late: 2 }],
    rows: [
      '..C....C.#....E......#.C....C...',
      '.....C...#..1.3.2.C..#....C.....',
      '..C......D.C..5.6..4.D.......C..',
      '....C.g..#...C......C#..h.C.....',
      '.C.....C.#.....C.....#.C......C.',
      '###D######.C...C.....#######D###',
      '....#..C....................#...',
      '.C..#......C.......C.C......#.C.',
      '....D.C..#..........#...C...D...',
      '..C.#....#..C....C..#.......#.C.',
      '....#..C.#.....b....#..C....#...',
      ' .C.#....#..C...C...#.......#C. ',
      ' ...D..C.............C...C..D.. ',
      '  ..#....C..C..C...C........#.  ',
      '  .C####D##........##D#######.  ',
      '   ...a..#.C......C..#....C.C.  ',
      '   .C....D......C.....D..c....  ',
      '    ..C..#..C.......C.#..C..C   ',
      '     .C..#....C.d.C...#......   ',
      '      ...#..C......C..#.C..     ',
      '         #......*.....#         ',
    ],
  },
  // Mission 3. Nobody left Post Forty. They're still in it.
  post: {
    ranks: { d: 'Howler' },
    mode: 'hostage', title: 'Quiet on the Ridge', name: 'Listening Post 40', site: 'outpost', force: 'veyri',
    reward: 0, squad: 6, alone: true, briefing: '', report: '', fetch: 'the tape', tier: 0.8,
    crew: { Blade: 'Husk', Cantor: 'Husk, humming', Seeker: 'Husk with a rifle', Howler: 'Husk, screaming' },
    lofts: [[10, 9, 23, 11]], flights: [[12, 7, 'down'], [21, 7, 'down'], [13, 12, 'down'], [20, 12, 'down']],
    wiring: {
      cause: 'taking the tape', by: 11, box: [26, 5], black: [24, 8, 31, 20],
      parts: [{ name: 'The listening room', from: 14, to: 20 }, { name: 'The ridge', from: 8, to: 13 }, { name: 'The yard', from: 4, to: 7 }, { name: 'The landing', from: 0, to: 3 }],
    },
    beats: { a: [[8, 4], [21, 6]], b: [[11, 10], [22, 10]], c: [[27, 19], [27, 8]] },
    dead: [
      { at: [19, 17], slot: 0, name: 'Operator', body: 'human' }, { at: [3, 13], slot: 0, name: 'Private', body: 'human' }, { at: [5, 10], slot: 0, name: 'Private', body: 'human' },
      { at: [15, 10], slot: 2, name: 'Sentry', body: 'human' }, { at: [14, 5], slot: 0, name: 'Private', body: 'human' }, { at: [22, 2], slot: 2, name: 'Sentry', body: 'human' },
      { at: [15, 15], slot: 0, name: 'Operator', body: 'human' }, { at: [4, 9], slot: 0, name: 'Cook', body: 'human' }, { at: [20, 4], slot: 0, name: 'Raider', body: 'veyri' },
      { at: [7, 2], slot: 0, name: 'Raider', body: 'veyri' }, { at: [6, 13], slot: 0, name: 'Private', body: 'human' },
    ],
    rows: [
      '............5.E.6...............',
      '..........C.1.2.3.4..C......C...',
      '....C.............C.......h.....',
      '.C..........C..C...C....#####...',
      '........C..........C....D...#...',
      '..C...C......C......C...#...D.C.',
      '...........C.....a......#####...',
      '.##D#####....C.....C....C..C....',
      '.#......#.C.....C.......C.......',
      '.#.C..C.D..C...C..C..C.....C..C.',
      '.#......#...........C...C.......',
      '.###D####..C....b.C...C.......C.',
      '.#..C...#.............C....C....',
      '.#......D.C......C......C.......',
      '.#..C..C#...#####D#####.....C...',
      '.#########..#.C......C#..C......',
      '..C.........#....C....D.......C.',
      '....g.C.....#.*.......#...C..c..',
      '.C..........#....C.C.d#.........',
      '............###########..C......',
      '....C.......................C...',
    ],
  },
  vow: {
    ranks: { a: 'Brute', d: 'Howler', g: 'Blade' }, coat: 0x7a3a2c,
    mode: 'hunt', title: 'The Order at Palisade', name: 'Orrun’s yard', site: 'outpost', force: 'veyri',
    reward: 0, squad: 6, alone: true, lofts: [[15, 0, 20, 3]], flights: [[13, 2], [21, 2]], briefing: '', report: '',
    goal: 'Get to Orrun', home: 'the boat', 
    crew: { Blade: 'Yard guard', Cantor: 'Captain Orrun', Seeker: 'Yard lookout', Brute: 'Yard champion', Howler: 'Yard horn' }, tier: 1.2,
    // Hask goes in the front. The champion and the horn were at Palisade as well, so they'd know him.
    order: { gate: [18, 21], bed: [9, 14], fire: [19, 0], boat: [31, 4], bolted: [4, 11], ahead: [[8, 21], [11, 20], [13, 21], [6, 20], [16, 20]] },
    beats: { a: [[11, 6], [15, 6]], c: [[7, 8], [6, 1]], d: [[14, 11], [19, 14]] },
    later: [
      { name: 'Yard guard', at: [17, 17], slot: 0, force: 'veyri', here: true, beat: [[14, 17]] },
      { name: 'Yard guard', at: [25, 7], slot: 0, force: 'veyri', here: true, beat: [[26, 2], [24, 5]] },
      { name: 'Third Recon', at: [9, 15], slot: 0, force: 'veyri' }, { name: 'Third Recon', at: [11, 16], slot: 2, force: 'veyri' }, { name: 'Third Recon', at: [26, 15], slot: 0, force: 'veyri' }, { name: 'Third Recon', at: [7, 16], slot: 0, force: 'veyri' }, { name: 'Third Recon', at: [27, 15], slot: 2, force: 'veyri', late: 1 },
    ],
    rows: [
      '....#....#.......C.C.#..........',
      '....#.C..#.C......L..#........C.',
      '.........#.......b..............',
      'C.C......#......C....#..C.......',
      '....#.c..#.C.........#..........',
      '....#..C.#.......CC..#..........',
      '.C..#....D..C..a.....D..........',
      '...C#....#...........#..C.......',
      '.1..#C...#####D#######........C.',
      '....#..C...............X.C..C...',
      '.42.#.......C.....C...C.........',
      '....D...C....C.................C',
      '53C.#..........CC......###D###..',
      '....#.###D###..CC.d.C..#.C.CX#..',
      '..6.#.#.C.C.#..........D.....#C.',
      '...C#C#.....#........g.#....C#..',
      '.C..#.#.....D.C....C...#.C...#..',
      '....#.#.C.C.#........C.#######..',
      '..C.#.#######...................',
      '....#############DD#############',
      '.E.......C...........C..........',
      '.....C........C...........C.....',
    ],
  },
  // Mission 4. Berth nine, with the ship still tied to it.
  docks: {
    ranks: { c: 'Warden', g: 'Bulwark', f: 'Mortar' }, coat: 0x34506e,
    mode: 'sabotage', title: 'The Neutral Port Shakedown', name: 'Halfway, berth nine', site: 'hangar', force: 'human',
    reward: 0, briefing: '', report: '', squad: 6, alone: true,
    crew: { Marauder: 'Marine', Captain: 'Lieutenant', Gunner: 'Marine gunner', Warden: 'Marine marksman', Bulwark: 'Marine with a shield', Mortar: 'Marine mortar' }, tier: 2.3,
    // The flour store's behind the bakery. The short way to the ship is over the generator's cables.
    people: { name: 'Dovi’s twelve', at: [4, 8], groups: 3, patrol: 9, stride: 4, doors: [[0, 16], [31, 16]] },
    // Twelve stalls and a crane over the ship, a tea house up some stairs, and the arrivals hall in the middle.
    lofts: [[0, 0, 6, 3], [25, 9, 31, 15]],
    flights: [[7, 2], [2, 4, 'down'], [23, 13], [28, 7, 'down']],
    shoppers: [[0, 12], [31, 7], [0, 19], [31, 19]],
    twice: { press: 'Cut clamp', goal: 'Cut clamp', then: 'You cast off in', help: 'Stay in the crowd and nobody sees you. Cut both gold clamps: one’s up the crane stairs, one’s in the clamp house. The first one sets off the alarm.' },
    beats: { a: [[7, 13], [13, 14], [11, 6]], b: [[12, 2], [19, 3]], c: [[23, 11], [17, 9]], d: [[24, 2], [20, 5]] },
    later: [{ name: 'Marine', at: [0, 14], slot: 0 }, { name: 'Marine mortar', at: [31, 17], slot: 2, letter: 'f' }, { name: 'Marine', at: [31, 5], slot: 0 }, { name: 'Marine', at: [0, 18], slot: 0 }, { name: 'Marine gunner', at: [15, 0], slot: 2 }],
    rows: [
      '...C............E........#......',
      '.*....C...C..C.....C.....#..C.!.',
      '...........C........C....D......',
      'C....b.......P..P........#.C..d.',
      'C......C..C......C..C....###D###',
      '......C..CM~~~~CCCC....C...C....',
      '...######..C......P..C..C.....C.',
      'C..#.C..#..CC........CC...C.....',
      '...#....D..P..CC..CC..P.........',
      'C..#.C..#..CC........CC..C....C.',
      '...######.....P.CC.P...........C',
      '.C.a.....C..CC......CC..C.##D##.',
      '.....C......P..CC..P......#C..#.',
      '..C...C..C..CC......CC....D.c.#.',
      '...C..................C...#..C#.',
      '.....C....#####D#####...C.#####.',
      '..C.......#.C..C..C.#....C......',
      '....C.....D....g....D......C....',
      '.C........#.C.....C.#..C....C...',
      '......C...#####D#####......C....',
      '..C..3..1....C...2...4..5..C....',
      '....C......C..6....C......C.....',
    ],
  },
  brig: {
    ranks: { d: 'Bulwark', g: 'Bulwark' }, coat: 0x55606a,
    mode: 'hunt', title: 'Lost Property', name: 'Prison tender 12', site: 'station', force: 'human',
    reward: 0, squad: 6, alone: true, lofts: [[27, 6, 31, 14]], flights: [[25, 10], [28, 4, 'down'], [28, 15, 'down']], briefing: '', report: '',
    goal: 'Get to the cell desk', home: 'the airlock', crew: { Marauder: 'Warder', Captain: 'Head warder', Gunner: 'Warder’s mate', Bulwark: 'Warder with a shield' }, tier: 1.8,
    // Four cells on each side of the hall. Two of them are empty, and the doors on those aren't locked.
    brig: {
      desk: [30, 10], cobb: [30, 20], door: [31, 19],
      cells: [{ at: [8, 5], door: [8, 6] }, { at: [12, 5], door: [12, 6] }, { at: [20, 5], door: [20, 6] }, { at: [8, 15], door: [8, 14] }, { at: [12, 15], door: [12, 14] }, { at: [16, 15], door: [16, 14] }],
      cams: [{ at: [7, 10], ways: [0, 3, 0, 1] }, { at: [24, 1], ways: [2, 1] }, { at: [24, 19], ways: [2, 1] }, { at: [24, 12], ways: [2, 3] }],
    },
    beats: { a: [[8, 10], [20, 10]], b: [[29, 13], [28, 7]], c: [[8, 1], [22, 1]], d: [[22, 8], [22, 13]], g: [[31, 12], [29, 7]] },
    later: [
      { name: 'Warder', at: [20, 18], slot: 0, here: true, beat: [[9, 19], [22, 19]] },
      { name: 'Warder', at: [26, 17], slot: 0, here: true, beat: [[30, 17], [27, 20]] },
      { name: 'Warder', at: [2, 0], slot: 0 }, { name: 'Warder’s mate', at: [3, 21], slot: 2 }, { name: 'Warder', at: [30, 1], slot: 0 }, { name: 'Warder', at: [31, 17], slot: 0, late: 1 },
    ],
    rows: [
      '.C...C#...C.......C......#..C...',
      'C...C.D...c..C.......C...D.....C',
      '..C...#C........C......C.#C.....',
      '.....C####################.C....',
      '#D#####..C#C..#..C#C..###..C....',
      '..C..C#...#...#...#...#.C###.###',
      '....C.##D###D###D###D###..#..C..',
      '.13...#......C....C......C#.....',
      '.5.C..D...C.......b....C..#C.g..',
      '.24...#.......CC.......C..#L....',
      'E..C..D..C...a....C.............',
      '.6.C..#......CC......Cd...#..C..',
      '.....C#...C.......C....C..#C....',
      'C.....#.......C......C....#....C',
      '###D####D###D###D###D###..#..C..',
      '..C..C#C..#...#...#..C#.C###.###',
      'C.....#...#...#...#...###.....C.',
      '....C.####################.C....',
      '.C....D....C.......C.....D......',
      'C...C.#C.......C.....C...#..###D',
      '....C.#.....C.......C...C#C.#...',
      '..C...#..C......C........#..#...',
    ],
  },
  // Mission 5. A hold that sorts itself, and nobody's told it there's a fight on.
  carrier: {
    ranks: { g: 'Aegis', h: 'Sentinel', f: 'Burster' }, coat: 0xa8783c,
    mode: 'sabotage', title: 'Baiting the Bear', name: 'Carriage Paid, the freight hold', site: 'station', force: 'machine',
    reward: 0, squad: 6, alone: true, lofts: [[0, 0, 31, 3]], flights: [[4, 4, 'down'], [15, 4, 'down'], [16, 4, 'down'], [27, 4, 'down']], briefing: '', report: '',
    task: { kind: 'gather', goal: 'Collect the ledger', help: 'Three volumes. Two in the offices, and the clerk’s sitting on the third. Containers move when you end the turn.', press: 'Take the volume', thing: 'a volume' },
    crew: { Titan: 'Stock lifter', Conductor: 'Foreman', Marksman: 'Scanner', Sentinel: 'Packer', Aegis: 'Wrapper', Burster: 'Returned parcel' }, tier: 1.2,
    freight: {
      step: 3, clerk: { lane: 1, at: 0, long: 4 },
      lanes: [
        { row: 6, dir: 1, boxes: [[2, 4], [10, 3], [17, 4]] },
        { row: 10, dir: 1, boxes: [[7, 4], [14, 4], [21, 3]] },
        { row: 14, dir: -1, boxes: [[9, 4], [17, 3], [25, 4]] },
      ],
      open: 'The hold doors are opening. They’re throwing the cargo out, and the clerk with it. Catch that container.',
    },
    rows: [
      '.C...#......#..C....#.....#...C.',
      '.....D..S...#....C..#..C..#..C..',
      '..C..#...C..D...b...D.....D.....',
      '.....####D###..C..C.####D##.....',
      '..C......C...C......C.....C..C..',
      '......C.....C....C......C.......',
      '................................',
      '................................',
      '..C..C...CC....C...CC...C...C...',
      '.....................g......C...',
      '................................',
      '................................',
      '.C..C....C....C..C....C.d..CC...',
      '.....a.......C....C......C...c..',
      '................................',
      '................................',
      '..C...C...C..C...C.....###D###..',
      '.......C.....C......C..#C.....#.',
      '..CC......C....CC......D...S.h#.',
      '.....C.......C...C.....#C...C.#.',
      '..C.3.1.5C.2..6.4..C...########.',
      '...........E....................',
    ],
    beats: { a: [[13, 9], [18, 13]], b: [[7, 2], [22, 2]], c: [[21, 13], [27, 8]], d: [[21, 17], [24, 12]] },
    later: [{ name: 'Packer', at: [31, 1], slot: 3, force: 'machine' }, { name: 'Returned parcel', at: [0, 9], slot: 2, letter: 'f', force: 'machine' }, { name: 'Packer', at: [31, 12], slot: 3, force: 'machine' }, { name: 'Scanner', at: [31, 21], slot: 2, force: 'machine' }, { name: 'Packer', at: [0, 18], slot: 3, force: 'machine' }],
  },
  // Mission 6, and nowhere to go home to. Berth nine again, or as much of it as there is.
  ash: {
    ranks: { d: 'Mortar', h: 'Bulwark' }, coat: 0x57524c,
    mode: 'sabotage', title: 'Level Four', name: 'Halfway, level four', site: 'wreck', force: 'human',
    reward: 0, squad: 6, alone: true, lofts: [[0, 0, 6, 3]], flights: [[7, 2], [2, 4, 'down']], briefing: '', report: '',
    crew: { Marauder: 'Picker', Captain: 'Head picker', Gunner: 'Picker’s mate', Mortar: 'Picker with a mortar', Bulwark: 'Picker with a door' }, tier: 2.4,
    task: {
      kind: 'walk', goal: 'Open the door', press: 'Open the door',
      help: 'Six people are behind the gold door, with the last good air on the level. They’ve no suits. Open it and it starts to go.',
      people: { name: 'The six', each: 2, groups: 3, stride: 5 },
    },
    // The market's roof went on the first day. The rest only thinks it's still indoors.
    air: {
      open: [[0, 0, 24, 12]],
      parts: [{ name: 'the arrivals hall', at: [[0, 13, 12, 21]] }, { name: 'the gallery', at: [[13, 13, 24, 21]] }, { name: 'the cold store', at: [[25, 12, 31, 21]] }, { name: 'berth eight', at: [[25, 0, 31, 11]] }],
      tug: [31, 9],
    },
    beats: { a: [[7, 9], [6, 12]], b: [[22, 11], [20, 3]], c: [[7, 19], [4, 14]], d: [[29, 8], [30, 4]] },
    later: [{ name: 'Picker', at: [0, 19], slot: 0 }, { name: 'Picker’s mate', at: [17, 21], slot: 2 }, { name: 'Picker', at: [31, 20], slot: 0 }, { name: 'Picker with a door', at: [0, 9], slot: 0, letter: 'h' }, { name: 'Picker', at: [31, 0], slot: 0, late: 2 }],
    rows: [
      '..C...C..C......E........#..C...',
      'C......C....1.3...C..C...#.C..X.',
      '..C...C...C..2.4.....C...#....C.',
      '....C.....C...5.6...C..C.D..d...',
      'C.....g....C.......C.....#.C..C.',
      '.....C...C...      ..C..C#......',
      '......C..CC..      C..CC.###D###',
      '.....C......       ....C.#..C..C',
      'C..CC...C..C       C.b...#.....C',
      '.C.......CC..      ..C.C.D..C...',
      '...C.a.C......    ..C....#C.....',
      '.C....CC..C........C...C.#...C..',
      '..C.....C..C....C...C....###D###',
      '####D########D########D###.C..C.',
      '..C....C..C...C...C..C....D.....',
      '......C....C....C...C..C..#C..C.',
      '.C..C.....####..C.....C...#.....',
      'C.c..C...*####.C...C......#C.C..',
      '.C........####...C..h..C..#....C',
      '...C..C.C....C.......C..C.###D##',
      'C....C.....C...C..C.......D..C..',
      '..C.....C....C.......C..C.#.....',
    ],
  },
  // Mission 7. Two lumps of black glass in the reactor controls.
  forge: {
    ranks: { e: 'Burster', f: 'Aegis' }, coat: 0xa8431e,
    mode: 'sabotage', title: 'The Dying Star-Forge', name: 'The furnace deck', site: 'station', force: 'machine',
    reward: 0, briefing: '', report: '', tier: 2.8,
    crew: { Titan: 'Furnace hand', Conductor: 'Foreman', Marksman: 'Gauge', Sentinel: 'Riveter', Burster: 'Hot crucible', Aegis: 'Heat shield' },
    squad: 6, stride: 2, wave: 5, next: 'slip',
    ways: [
      { name: 'All together', tip: 'Six through the west door.' },
      { name: 'Down the crane shaft', tip: 'Three by the door, three to the east gallery.', starts: [[1, 1], [1, 3], [1, 11], [15, 9], [16, 11], [15, 12]] },
    ],
    after: { title: 'The furnace is out', text: 'It was holding the floor up. The way in’s gone, and the lift’s at the far end of the slip.', go: 'Get out' },
    twice: { press: 'Break the glass', goal: 'Break the glass', then: 'It all lets go in', help: 'Break both gold lumps of glass, each from its own level. Cyan stairs lead up.' },
    levels: [
      '^^^^^^........^^^^^^',
      '^^^^^^--....--^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^^^^^^^^^^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^........^^^^^^',
      '^^^^^^--....--^^^^^^',
      '^^^^^^........^^^^^^',
    ],
    rows: [
      '..C..#..C..C..#..C.e',
      '.1...D........D.....',
      '..C..#.C....C.#C.!C.',
      '.2.C.#....a...#.....',
      '.....#..C..C..#..C..',
      '.C..##........##....',
      '.5....C..C..C....Cb.',
      'E...C...C..C...C....',
      '.4..##.CM.....##..C.',
      '.6C..#..~~~~..#.C...',
      '.....#.C~~~~C.#...d.',
      '.3.C.#........#C..C.',
      '..C..D........D.....',
      '.....#C..*cC..#..C.f',
    ],
  },
  // Under the furnace deck, once it's gone out: three floors up the side of a ship nobody finished, and it's all
  // coming down from the bottom. The lift's at the top and the lever that holds it isn't.
  slip: {
    ranks: { c: 'Turret', f: 'Burster' }, coat: 0xa8431e,
    mode: 'sabotage', title: 'The Dying Star-Forge', name: 'The launch slip', site: 'station', force: 'machine',
    reward: 0, lofts: [[0, 0, 31, 11]], tops: [[0, 0, 31, 4]],
    flights: [[1, 12, 'down'], [10, 12, 'down'], [21, 12, 'down'], [30, 12, 'down'], [2, 5, 'down'], [11, 5, 'down'], [21, 5, 'down'], [29, 5, 'down']],
    report: '', tier: 2.8, stride: 2, goal: 'Get to the lift', press: 'Get in the lift',
    briefing: 'It’s going from the bottom. Three floors up to the lift, and somebody has to hold the lever.',
    crew: { Titan: 'Furnace hand', Conductor: 'Foreman', Marksman: 'Gauge', Sentinel: 'Riveter', Turret: 'Slip gun', Burster: 'Rivet keg' },
    falls: [
      { name: 'Bottom floor', cause: '', tiles: across(17, 20), by: 0 },
      { name: 'Lower stairs', cause: '', tiles: across(12, 16), by: 0 },
      { name: 'Middle floor', cause: '', tiles: across(8, 11), by: 0 },
      { name: 'Upper stairs', cause: '', tiles: across(5, 7), by: 0 },
    ],
    lever: [21, 2],
    rows: [
      '...#.C...#..............C.###...',
      'e..#...C.D..C.....C.......###..f',
      '...#.....#.....CC..........*....',
      '.C.###D###.C.....d..CC.C......C.',
      '..............C...C......C......',
      '............        ............',
      '......CX..C.        .....C......',
      '...#######..        ...######...',
      '.C.#.C...D..        .Ch#..C.#...',
      '...#...C.#gC        ...D....#.C.',
      '...###D###..C...Cc.....##D###...',
      '..C.....C......C...C....C.X..C..',
      '............        ............',
      '.....C..C...        ....C..C....',
      '.......X...C        ....X.......',
      '...#D####...        ...####D#...',
      '...#..a.D.C.        .C.#..b.#.C.',
      '.C.#..C.#...        ...D.C..#...',
      '...##D###...        ...###D##...',
      '..........C.C.C.C.C.C.........C.',
      '.C....C.....3E1562.4......C.....',
    ],
  },
  // Mission 8. A tower of homes at the edge of the ring, with grid control on the ninth level because the view's good.
  // Up the west stairs or the east ones. The west ones are only standing because the power's on.
  city: {
    ranks: { d: 'Bulwark', h: 'Warden' }, coat: 0x34506e,
    mode: 'hostage', title: 'The Crumbling Ring-City', name: 'Castigon grid control', site: 'station', force: 'human',
    reward: 0, squad: 6, alone: true, briefing: '', report: '',
    goal: 'Find the grid key', press: 'Pull the key', fetch: 'the grid key', home: 'the street', crew: { Marauder: 'Marine', Captain: 'Major Pell', Gunner: 'Marine gunner', Warden: 'Marine marksman', Bulwark: 'Marine with a shield', Mortar: 'Marine mortar' }, tier: 3.6, stride: 1,
    lofts: [[0, 0, 31, 7], [0, 8, 10, 13], [21, 8, 31, 13]], tops: [[0, 0, 31, 5]],
    flights: [[2, 6, 'down'], [3, 6, 'down'], [28, 6, 'down'], [29, 6, 'down'], [2, 14, 'down'], [3, 14, 'down'], [22, 14, 'down'], [23, 14, 'down']],
    weak: { name: 'West stairs', cause: 'pulling the key', by: 12, heavy: 9, tiles: [4, 5, 6, 7, 8].flatMap((y) => [0, 1, 2, 3, 4].map((x): [number, number] => [x, y])) },
    beats: { a: [[8, 16], [25, 16]], c: [[22, 8], [30, 8]], d: [[8, 4], [23, 4]] },
    // They come up through the west side, because that's the quick way. It is.
    later: [{ name: 'Marine', at: [1, 9], slot: 0 }, { name: 'Marine gunner', at: [3, 9], slot: 2 }, { name: 'Marine', at: [2, 10], slot: 0 }, { name: 'Marine mortar', at: [0, 21], slot: 0, letter: 'f' }, { name: 'Marine', at: [31, 21], slot: 0 }],
    rows: [
      '.C....#....#.C....C.#...#...C...',
      '......D..C.D...*....D...D......C',
      '..C...#.h..#C..b..C.#.C.#..C....',
      '#######....#####D####...########',
      '......C.........d.........C.....',
      '.........C..C.....C...C.........',
      '......C....C........C....C......',
      '..............C..C..............',
      '.......C...C......C..C..C......C',
      'C....###D##.....C.......##D###..',
      '.....DC...#..C.....C...c#....#.C',
      '..C..#...C#...X..C...C..D..C.#..',
      '.....######C........C...######..',
      '........g......C..............C.',
      '.....C.....C......C......C..C...',
      '..........C....a....C......C....',
      '..C..X..C.....####D##...C....C..',
      '.......C...C..D.C...#.C....C....',
      'C..C......C...#...C.D.......C...',
      '.....C..C.....#######...C......C',
      '..C......C.1..C..C.....C.....C..',
      '......5.32E46...C....C......C...',
    ],
  },
  // Mission 9. A Krell war-hall, end to end: the great doors, a long nave with the tables still laid, a gallery
  // over one side, kitchens down the other, and a drum the size of a house.
  hall: {
    ranks: { c: 'Seeker', d: 'Brute', g: 'Blade', h: 'Howler' }, coat: 0x8f2f24,
    mode: 'hunt', title: 'Into the Citadel-Drift', name: 'The War-Hall', site: 'hangar', force: 'veyri',
    reward: 0, squad: 6, alone: true, briefing: '', report: '',
    task: { kind: 'take', goal: 'Stop the drummer', help: 'On the beat, nobody hears a shot. Hurt the drummer until they kneel, then cuff them. Vohn wants them alive.' },
    drum: [30, 10],
    crew: { Blade: 'Guard, drumming', Cantor: 'The drummer', Seeker: 'Guard with a rifle', Howler: 'Guard with a horn', Brute: 'Hall champion' }, tier: 4.2, stride: 1,
    lofts: [[5, 0, 31, 4], [23, 5, 31, 16]], tops: [[26, 7, 31, 14]],
    flights: [[3, 2], [3, 3], [21, 10], [21, 11], [21, 15], [24, 8], [24, 13], [28, 17, 'down']],
    beats: { a: [[20, 9], [10, 12]], c: [[7, 1], [24, 2]], d: [[23, 6], [23, 14]], g: [[3, 19], [22, 19]] },
    // The ones who were too far off to see what stopped it.
    later: [{ name: 'Guard, drumming', at: [31, 18], slot: 0, force: 'veyri' }, { name: 'Hall champion', at: [31, 1], slot: 0, letter: 'd', force: 'veyri' }, { name: 'Guard, drumming', at: [30, 20], slot: 0, force: 'veyri' }, { name: 'Guard with a rifle', at: [24, 0], slot: 2, force: 'veyri' }, { name: 'Guard, drumming', at: [31, 3], slot: 0, force: 'veyri' }, { name: 'Guard with a horn', at: [31, 20], slot: 0, letter: 'h', force: 'veyri' }, { name: 'Guard with a rifle', at: [0, 8], slot: 2, force: 'veyri' }],
    rows: [
      'C......C......C.......C......C..',
      '..C........C.....C........C.....',
      '.......C........c..C.........C..',
      '......C...C..C.......C...C......',
      'C....C..C...C..C..C..C...C..C...',
      '..C...C...C...C...C...C.......C.',
      '......................C...h.....',
      '.C........C.....C.........C.....',
      '......CCCC.CCCC.CCC.........C.CC',
      '51.C....................C.....CC',
      'E.2.....CC....CC........C...b.CC',
      '.3......CC....CCa......d......CC',
      '6..4....................C.....CC',
      '......CCCC.CCCC.CCC.........C.CC',
      '.C........C.....C......C...C....',
      '..C...C...C...C...C......C....C.',
      '#######D#########D###..C....C...',
      '......C...C..#.C..C.#...C......C',
      '..C.......g..#......D......C....',
      '......CC...C.D...C..#..C........',
      '.C....CC.....#.C....#.....C..C..',
      '...C......C..#....C.#..C.......C',
    ],
  },
  // Mission 10. Both dials go up to "loud", and the ice trains still run on time.
  dials: {
    ranks: { c: 'Seeker', d: 'Brute', g: 'Blade', h: 'Howler' },
    mode: 'hunt', title: 'The Dampening Field', name: 'The old relay', site: 'outpost', force: 'veyri',
    reward: 0, squad: 6, alone: true, briefing: '', report: '', tier: 4, stride: 1,
    task: { kind: 'gather', goal: 'Turn up the dials', press: 'Turn it up', thing: 'turned it up', help: 'One’s in the winding house and one’s under the dish. Stand on a flat car and the train takes you.' },
    crew: { Blade: 'Husk', Cantor: 'Husk, humming', Seeker: 'Husk with a rifle', Howler: 'Husk, screaming', Brute: 'Husk, very large' },
    lofts: [[22, 0, 31, 7]], tops: [[26, 0, 31, 4]],
    flights: [[20, 3], [24, 3], [24, 8, 'down'], [30, 8, 'down'], [29, 5, 'down']],
    // The letters are cars: o has ice on it, and anybody can stand on the others.
    rails: { step: 6, lanes: [{ row: 4, at: 6, dir: -1, cars: 'oo__oo', to: 19 }, { row: 11, at: 0, dir: 1, cars: 'oo__oo__oo' }, { row: 18, at: 12, dir: -1, cars: 'oo__oo__oo' }] },
    shout: 3,
    beats: { a: [[9, 14], [13, 8]], c: [[23, 16], [18, 14]], d: [[23, 5], [27, 7]], g: [[29, 15], [28, 20]] },
    later: [{ name: 'Husk', at: [31, 14], slot: 0, force: 'veyri' }, { name: 'Husk, very large', at: [31, 10], slot: 0, letter: 'd', force: 'veyri' }, { name: 'Husk', at: [31, 21], slot: 0, force: 'veyri' }, { name: 'Husk with a rifle', at: [31, 7], slot: 2, force: 'veyri' }, { name: 'Husk', at: [0, 1], slot: 0, force: 'veyri' }, { name: 'Husk, screaming', at: [31, 16], slot: 0, letter: 'h', force: 'veyri' }, { name: 'Husk with a rifle', at: [0, 9], slot: 2, force: 'veyri' }],
    rows: [
      '..C....C.....C......C....C....CC',
      '.C....C...C.....C......C......C.',
      '...C.......C......C...C....Cb.S.',
      'C.....C..C.....C......C.........',
      '............................C...',
      '.......................d........',
      '..C...C....C...C..C....C..C.....',
      'C...C....C...C......C..C.....C..',
      '..C....C...C....C...C..........C',
      '.....C...C....C...C..C....C..C..',
      '.C......C....C..C......C........',
      '................................',
      '................................',
      '2.C..C....C....C.##########..C..',
      '..6......a...C...#..C...C.#.C...',
      'E1..C..C.........D...S....D..g..',
      '.4.3.....C...C...#.C..Cc..#..C..',
      '5..C...C....C....##########....C',
      '................................',
      '................................',
      '..C....C..C.....C....C...C..C...',
      'C....C......C......C..h...C.....',
    ],
  },
  // Mission 12. Whoever's been talking all this time is upstairs.
  heart: {
    ranks: { c: 'Seeker', d: 'Brute', g: 'Blade', h: 'Howler' },
    mode: 'hunt', title: 'The Heart of the Silence', name: 'Inside the Harvester', site: 'wreck', force: 'veyri',
    reward: 0, squad: 6, alone: true, briefing: '', report: '',
    goal: 'Stop the caretaker', crew: { Blade: 'Glass guard', Cantor: 'The caretaker', Seeker: 'Glass guard with a rifle', Howler: 'Glass guard, screaming', Brute: 'Glass giant' }, tier: 4, stride: 1,
    // The first open, the second shut.
    pairs: [
      { open: [[10, 4], [10, 5]], shut: [[10, 16], [10, 17]] }, { open: [[20, 18], [20, 19]], shut: [[20, 3], [20, 4]] },
      { open: [[25, 8], [25, 9]], shut: [[28, 6], [29, 6]] }, { open: [[28, 15], [29, 15]], shut: [[25, 12], [25, 13]] },
    ],
    lofts: [[16, 10, 20, 12]], flights: [[14, 11], [21, 11]],
    beats: { a: [[8, 5], [4, 7]], c: [[13, 5], [17, 2]], d: [[13, 18], [18, 14]], g: [[23, 16], [22, 6]] },
    later: [{ name: 'Glass guard', at: [31, 18], slot: 0, force: 'veyri' }, { name: 'Glass giant', at: [21, 0], slot: 0, letter: 'd', force: 'veyri' }, { name: 'Glass guard', at: [11, 21], slot: 0, force: 'veyri' }, { name: 'Glass guard with a rifle', at: [31, 21], slot: 2, force: 'veyri' }, { name: 'Glass guard', at: [11, 0], slot: 0, force: 'veyri' }, { name: 'Glass guard, screaming', at: [21, 21], slot: 0, letter: 'h', force: 'veyri' }, { name: 'Glass guard with a rifle', at: [31, 3], slot: 2, force: 'veyri' }],
    rows: [
      '..C....C..#..C....C...C.....C...',
      '...C......#...V....C#.....C..V..',
      '.C....C...#.C...C...#..C........',
      '......a...#.........#...........',
      '...C.........C...C..#.C.....C...',
      '.C......C........c..#......C....',
      '...C...C..#.C.......#....#######',
      '2.....C...#.....C...#....#..C...',
      '..C.......#...C....C#..C....C...',
      '4.....C...#.........#...........',
      'E1..C...C.#..C.......C...#....b.',
      '..3.......#..............#......',
      '6......C..#..C.......C..........',
      '..C.C.....#.........#..C....C...',
      '5......C..#...C.....#....#..C...',
      '..C.......#.....C...#....#######',
      '......C...#.C......C#.C.......h.',
      '.C.......C#.........#......C....',
      '....C.....#...C..d......C..g....',
      '.C......C.#.C.............C...C.',
      '...V..C...#......C..#..C....C...',
      'C....C....#.C...C...#.C....C....',
    ],
  },
  // The same room. Nothing to find in it now, and nowhere to go. Six of them, and a cable.
  stand: {
    ranks: { d: 'Howler', e: 'Brute' },
    mode: 'sabotage', title: 'The Heart of the Silence', name: 'The middle', site: 'wreck', force: 'veyri',
    reward: 0, squad: 6, briefing: '', report: '', tier: 2.4, stride: 1,
    // The first open, the second shut.
    pairs: [
      { open: [[10, 4], [10, 5]], shut: [[10, 16], [10, 17]] }, { open: [[20, 18], [20, 19]], shut: [[20, 3], [20, 4]] },
      { open: [[25, 8], [25, 9]], shut: [[28, 6], [29, 6]] }, { open: [[28, 15], [29, 15]], shut: [[25, 12], [25, 13]] },
    ],
    lofts: [[16, 10, 20, 12]], flights: [[14, 11], [21, 11]],
    crew: { Blade: 'Glass guard', Cantor: 'Glass guard, humming', Seeker: 'Glass guard with a rifle', Howler: 'Glass guard, screaming', Brute: 'Glass giant' },
    twice: { press: '', goal: '', then: 'Munoz is done in', help: '' },
    rows: [
      '..C....C..#..C....C...C.....C...',
      '...C......#...V....C#.....C..V..',
      '.C....C...#.C...C...#..C........',
      '..........#.........#.......c..e',
      '...C.........C...C..#.C.....C...',
      '.C......C...........#......C....',
      '...C...C..#.C.......#....#######',
      '......C...#.....C...#....#..C...',
      '..C.......#...C....C#..C....C36.',
      '......C...#.........#..a...1....',
      '....C...C.#..C.......C...#E...*.',
      '..........#.............g#......',
      '.......C..#..C.......C.....2.5..',
      '..C.C.....#.........#..b....C.4.',
      '.......C..#...C.....#....#..C...',
      '..C.......#.....C...#....#######',
      '......C...#.C......C#.C.........',
      '.C.......C#.........#......h....',
      '....C.....#...C.........C....d.f',
      '.C......C.#.C.............C...C.',
      '...V..C...#......C..#.......C...',
      'C....C....#.C...C...#.C....C....',
    ],
  },
} satisfies Record<string, Plan & { mode: Raid }>
export type StoryPlan = keyof typeof setPieces
export const deckPlan = (t: { raid?: Raid; plan?: StoryPlan }): Plan | undefined => (t.plan ? setPieces[t.plan] : t.raid && raids[t.raid])
export const raidKeys = Object.keys(raids) as Raid[]
// The Corsair’s crew are closer than anyone else’s.
export const raidWave = (raid: Raid) => (raid === 'hunt' ? 2 : waveRound)
export const waveRound = 3
export const shockDamage = 3
// A strike that has been done stays done for a while. Then somebody rebuilds.
export const rebuild = 9

export function strikeTeam(g: Campaign) {
  const slots = g.roster.slots.slice()
  // The Coyotes pick everybody themselves.
  if (g.tale) return [...slots, g.tale.fourth, ...(g.tale.more ?? [])].filter((i) => i >= 0)
  // Take the most senior spare hand, and leave anyone on a watch at it if you can.
  const { members } = g.roster
  const reserve = members.map((_, i) => i).filter((i) => members[i].hired && members[i].returns <= g.day && !slots.includes(i))
    .sort((a, b) => Number(members[a].duty === 'watch') - Number(members[b].duty === 'watch') || members[b].rank - members[a].rank || a - b)[0] ?? -1
  if (reserve >= 0) slots.push(reserve)
  return slots
}
