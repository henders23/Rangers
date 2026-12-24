import type { Campaign, Mission } from './campaign.ts'
import type { Force } from './opposition.ts'
import type { Site } from './battlefield.ts'

// The upper gallery starts at the specified column. Each approach spans two
// stair tiles to its west. M drives all the live orange conduits (~).
type Plan = {
  name: string
  title: string
  briefing: string
  report: string
  reward: number
  site: Site
  force: Force
  upper: number
  stairs: number[]
  rows: string[]
  // What the squad's told to do, where it isn't what the rules would say.
  goal?: string
  // What happens when the rounds run out, on a hunt that isn't for somebody with a shuttle.
  leaves?: string
  // What there is to do twice, where it isn't a relay: the button, the count, and what happens then.
  twice?: { press: string; goal: string; then: string; help: string }
  // The button, on a job with something other than a hostage or a parcel at the gold marker.
  press?: string
  // What there is to carry out, on the jobs that fetch something.
  fetch?: string
  // What the squad calls the drones, where they were built for something else.
  crew?: Record<string, string>
  // How hard it is, from 0 for a first job, and whether a second team turns up.
  tier?: number
  alone?: boolean
  // The deck's spin comes and goes.
  drift?: boolean
}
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
  toll: {
    mode: 'sabotage', title: 'The Toll House', name: 'Toll House Four', site: 'station', force: 'human',
    reward: 0, upper: 10, stairs: [4, 9], briefing: '', report: '',
    rows: [
      '...C....#.......',
      '........#..C.b..',
      '.1..C...D.......',
      '....#.......!...',
      '....#.C.........',
      '.2.....a..##D##.',
      'E..C...*..C...e.',
      '......M.........',
      '.4...~~~..X.d...',
      '....#...........',
      '.3..#..c..#..C.f',
      '...C....C.#.....',
    ],
  },
  ninth: {
    mode: 'hunt', title: 'Page Nine', name: 'The Perpetuity', site: 'hangar', force: 'human',
    reward: 0, upper: 9, stairs: [2, 6, 9], briefing: '', report: '',
    rows: [
      '...........#...e',
      '.1.C..a....#.C..',
      '...........D....',
      '..##...C...#.b..',
      '..#......C......',
      '.2....X....#.C..',
      'E..C.......#...*',
      '.4.....C...D....',
      '..#...M....#.d..',
      '..##.~~~........',
      '.3....c..C.#.C..',
      '...C.......#...f',
    ],
  },
  // The new campaign. A flagship with her back broken: the bow half sits a deck
  // higher than the stern, and torn cable hangs in the gap.
  breach: {
    mode: 'hostage', title: 'The Dead-Zone Contract', name: 'Flagship, broken amidships', site: 'wreck', force: 'security',
    reward: 0, upper: 9, stairs: [2, 9], briefing: '', report: '',
    fetch: 'the black box', crew: { Hunter: 'Cutter', Marksman: 'Riveter', Sentinel: 'Welder' }, tier: 0.8, drift: true,
    rows: [
      '....#....#....e.',
      '.1.C#..C..C..b..',
      '....D......X....',
      '..C.#.C..#....*.',
      '....##...#..C...',
      '.2.....a.#......',
      'E..C..M..##D##..',
      '.4...~~~..C.....',
      '....##....#.....',
      '..C.D......D..d.',
      '.3..#.c..C#..C..',
      '....#.X...#...f.',
    ],
  },
  scrap: {
    mode: 'sabotage', title: 'Scrap Rights', name: 'Breaker’s Dock', site: 'hangar', force: 'human',
    reward: 0, upper: 10, stairs: [3, 8], briefing: '', report: '', tier: 0.6,
    twice: { press: 'Cut clamp', goal: 'Cut clamp', then: 'She floats off in', help: 'Cut both gold clamps, each from its own level. Cyan stairs lead up.' },
    rows: [
      '.....#......C...',
      '.1.C.#.a..C...!.',
      '.....D.....#....',
      '..C........#..b.',
      '.2...#.X..##D##.',
      'E...C#....C...Ce',
      '.4...#.M........',
      '..C..D~~~..C..d.',
      '.....#..........',
      '.3.C.#C.*.##D##.',
      '.....#..c.C....f',
      '...C.#.......C..',
    ],
  },
  ward: {
    mode: 'hostage', title: 'Ward Nine', name: 'Ward Nine', site: 'lab', force: 'security',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '',
    fetch: 'the ward book', crew: { Hunter: 'Orderly', Marksman: 'Anaesthetist', Sentinel: 'Porter' }, tier: 0.8,
    rows: [
      '...#..C.#.......',
      '.1.D....D..C.C..',
      '...#..........b.',
      '.C.#.C..#.......',
      '...##D###..C.C..',
      '.2........##D##.',
      'E..C.a.C..C...*.',
      '.4........##D##.',
      '...##D###....C..',
      '.C.#..........d.',
      '.3.D.c..D..C...f',
      '...#..CM#~~....e',
    ],
  },
  haul: {
    mode: 'hostage', title: 'Odds and Ends', name: 'Derelict hauler', site: 'wreck', force: 'security',
    reward: 0, upper: 11, stairs: [5], briefing: '', report: '',
    fetch: 'the power cell', tier: 0.4, alone: true,
    rows: [
      '....#.....#.....',
      '.1..#..C..#..C..',
      '..C.D.....#...b.',
      '....#.X...#.....',
      '.2..###D###..C..',
      'E...C.........*.',
      '.4....a.M.#.....',
      '....###D###..C..',
      '..C.#..~~.#.....',
      '.3..D.c...#..d..',
      '....#..C..#.C..f',
      '....#.....#....e',
    ],
  },
  // Mission 2. The front half of a frigate, with Krell going through its pockets.
  prow: {
    mode: 'hostage', title: 'Aftermath at Redline-9', name: 'Frigate, forward half', site: 'wreck', force: 'veyri',
    reward: 0, upper: 10, stairs: [3, 9], briefing: '', report: '',
    goal: 'Find the beacon', press: 'Open the door', fetch: 'the beacon', crew: { Blade: 'Boarder', Cantor: 'Foreman', Seeker: 'Lookout' }, tier: 0.7,
    rows: [
      '.....#...C....e.',
      '.1.C.#.a..#.C...',
      '.....D....#...b.',
      '..C..#C.....C...',
      '.....#....##D##.',
      '.2...##D##....C.',
      'E..C....C.....*.',
      '.4..X...M.C.....',
      '.....#.~~~##D##.',
      '.3.C.D........d.',
      '.....#..c.C.C...',
      '..C..#....#....f',
    ],
  },
  // Mission 3. Nobody left Post Forty. They're still in it.
  post: {
    mode: 'hostage', title: 'Quiet on the Ridge', name: 'Listening Post 40', site: 'outpost', force: 'veyri',
    reward: 0, upper: 10, stairs: [2, 8], briefing: '', report: '',
    fetch: 'the tape', crew: { Blade: 'Husk', Cantor: 'Husk, humming', Seeker: 'Husk with a rifle' }, tier: 0.8,
    rows: [
      '....#.C...#....e',
      '.1..D.....#..C..',
      '..C.#..a....b...',
      '....#...C...C...',
      '.2..###D####D##.',
      '..C........C....',
      'E.....C...C...*.',
      '.4.C......#..C..',
      '....##D#....##D#',
      '..C.#.....C.....',
      '.3..D..c..#.d.C.',
      '....#C....#....f',
    ],
  },
  letters: {
    mode: 'hostage', title: 'Dead Letters', name: 'Mail ship, sorting deck', site: 'station', force: 'human',
    reward: 0, upper: 11, stairs: [5], briefing: '', report: '',
    fetch: 'the mail sack', crew: { Marauder: 'Picker', Captain: 'Head picker', Gunner: 'Picker’s mate' }, tier: 0.6,
    rows: [
      '....#......#...e',
      '.1..#.CC.CC#.C..',
      '..C.D......#...b',
      '....#.CCaCC#....',
      '.2..#......#.C..',
      'E...D.C.........',
      '.4..#........C*.',
      '....#.CC.CC#....',
      '..C.#......#.C..',
      '.3..D.CCcCC#...d',
      '....#......#.C..',
      '..C.#..X...#...f',
    ],
  },
  vow: {
    mode: 'hunt', title: 'The Order at Palisade', name: 'Orrun’s yard', site: 'hangar', force: 'veyri',
    reward: 0, upper: 10, stairs: [3, 8], briefing: '', report: '',
    crew: { Blade: 'Yard guard', Cantor: 'Captain Orrun', Seeker: 'Yard lookout' }, tier: 0.7,
    rows: [
      '...C......#....e',
      '.1....C...#.C...',
      '....a.....#...C.',
      '..C...C.........',
      '.2...##.........',
      '.....##.C.#.C...',
      'E..C......#...b.',
      '.4...X....#.C...',
      '..C...C.......d.',
      '....C.....#..C..',
      '.3.....c..#.....',
      '...C..C...#....f',
    ],
  },
  ring: {
    mode: 'hunt', title: 'Second Place', name: 'Regimental ring', site: 'hangar', force: 'veyri',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '',
    goal: 'Beat the champion', leaves: 'The bout ends', crew: { Blade: 'Second', Cantor: 'The champion', Seeker: 'Referee' }, tier: 0.9,
    rows: [
      '..C.......#....e',
      '.1..C..C..#.C...',
      '......a.........',
      '..C.......#..C..',
      '.2..C##C..#.....',
      '.....##.....C...',
      'E.C.......#...b.',
      '.4..C..C..#.C...',
      '......X...#.....',
      '..C.........C.d.',
      '.3..C..c..#.....',
      '..C.......#....f',
    ],
  },
  // After Mission 3.
  hush: {
    mode: 'sabotage', title: 'Say It Again', name: 'Relay mast', site: 'station', force: 'machine',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '', tier: 0.4,
    rows: [
      '.....#....#.....',
      '.1.C.#.C..#..C!.',
      '.....D......b...',
      '..C..#..a.#.....',
      '.2...#....##D##.',
      '.....##D##.....e',
      'E..C........C...',
      '.4.....CM.#.....',
      '..C..#.~~~##D##.',
      '.....#C......d..',
      '.3.C.D...*#.C...',
      '.....#.c..#....f',
    ],
  },
  kit: {
    mode: 'hostage', title: 'His Last Patient', name: 'Aid post', site: 'lab', force: 'security',
    reward: 0, upper: 11, stairs: [2, 8], briefing: '', report: '',
    fetch: 'the cold box', crew: { Hunter: 'Stretcher', Marksman: 'Lamp', Sentinel: 'Steriliser' }, tier: 0.9,
    rows: [
      '...#.......#...e',
      '.1.D..C.C..#.C..',
      '...#...a......b.',
      '.C.#..C.C..#....',
      '...####D####D##.',
      '.2............C.',
      'E..C.C...C.#..*.',
      '.4.........#....',
      '...####D#...##D#',
      '.C.#..C.C....C..',
      '.3.D....c..#..d.',
      '...#..C.M~~#...f',
    ],
  },
  // Mission 4. Berth nine, with the ship still tied to it.
  docks: {
    mode: 'sabotage', title: 'The Neutral Port Shakedown', name: 'Halfway, berth nine', site: 'hangar', force: 'human',
    reward: 0, upper: 10, stairs: [2, 8], briefing: '', report: '',
    crew: { Marauder: 'Marine', Captain: 'Lieutenant', Gunner: 'Marine gunner' }, tier: 1.6,
    twice: { press: 'Cut clamp', goal: 'Cut clamp', then: 'You cast off in', help: 'Cut both gold clamps, each from its own level. Cyan stairs lead up.' },
    rows: [
      '....C.....#....e',
      '.1..C..C..#..!..',
      '.......a....C...',
      '..C..##...#.....',
      '.2...##...##D##.',
      '.......C......b.',
      'E..C......#.C...',
      '.4....CM..#.....',
      '..C..~~~......C.',
      '....C.....#.....',
      '.3.....*..#C.d..',
      '...C..c...#....f',
    ],
  },
  brig: {
    mode: 'hostage', title: 'Lost Property', name: 'Brig tender', site: 'station', force: 'human',
    reward: 0, upper: 11, stairs: [3, 9], briefing: '', report: '',
    goal: 'Find Sergeant Cobb', press: 'Open the door', fetch: 'Sergeant Cobb', crew: { Marauder: 'Warder', Captain: 'Head warder', Gunner: 'Warder’s mate' }, tier: 1.4,
    rows: [
      '...#...#...#...e',
      '.1.#.C.#.C.#.C..',
      '...D...D...#....',
      '.C.#...#.....bC.',
      '...##D##.a.#....',
      '.2.........##D##',
      'E..C...C...#..*.',
      '.4.........##D##',
      '...##D##...#....',
      '.C.#...#C.....d.',
      '.3.D.c.D...#.C..',
      '...#.C.#...#...f',
    ],
  },
  forty: {
    mode: 'hostage', title: 'Forty Credits', name: 'Pike’s place', site: 'wreck', force: 'human',
    reward: 0, upper: 10, stairs: [2, 8], briefing: '', report: '',
    goal: 'Find Pike’s cash box', press: 'Pay up', fetch: 'the receipt', crew: { Captain: 'Pike', Gunner: 'Pike’s cousin' }, tier: 1.4,
    rows: [
      '.....C....#....e',
      '.1.C...C..#..C..',
      '.....#........b.',
      '..C..#.a..#.....',
      '.2...#C...##D##.',
      '........C.....C.',
      'E..C..C...#...*.',
      '.4........#.....',
      '...C.#.C......C.',
      '.....#....##D##.',
      '.3.C.#.c..#...d.',
      '......C...#.C..f',
    ],
  },
  chapel: {
    mode: 'sabotage', title: 'Last Service', name: 'Chapel ship', site: 'station', force: 'security',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '', tier: 1.9,
    crew: { Hunter: 'Usher', Marksman: 'Candle', Sentinel: 'Verger' },
    twice: { press: 'Turn it off', goal: 'Turn off speaker', then: 'The service ends in', help: 'Turn off both gold speakers, each from its own level. Cyan stairs lead up.' },
    rows: [
      '...C.C.C..#....e',
      '.1........#.C...',
      '...C.C.C.....!..',
      '......a.........',
      '.2.C.C.C..##D##.',
      '..........#...b.',
      'E..C.C.CM.#.C...',
      '.4.....~~.#.....',
      '...C.C.C..##D##.',
      '.......*....C.d.',
      '.3.C.C.c........',
      '...X......#....f',
    ],
  },
  // Mission 5. The gravity goes here as well. The clerk hasn't noticed.
  carrier: {
    mode: 'hostage', title: 'Baiting the Bear', name: 'Carriage Paid', site: 'station', force: 'machine',
    reward: 0, upper: 10, stairs: [3, 9], briefing: '', report: '',
    goal: 'Find the ledger', press: 'Take a number', fetch: 'the clerk', crew: { Titan: 'Stock lifter', Conductor: 'Foreman', Marksman: 'Scanner', Sentinel: 'Packer' }, tier: 1.6, drift: true,
    rows: [
      '....C.....#....e',
      '.1..CC..C.#.CC..',
      '....C........b..',
      '..C...a.........',
      '.2..CC..C.##D##.',
      '....C.........C.',
      'E.C...C.C.#...*.',
      '.4..C.....#.....',
      '....CC..M.##D##.',
      '..C...~~......d.',
      '.3..C..c..#.CC..',
      '....C.C...#....f',
    ],
  },
  stock: {
    mode: 'sabotage', title: 'Stock Check', name: 'Collective depot', site: 'station', force: 'machine',
    reward: 0, upper: 11, stairs: [2, 9], briefing: '', report: '', tier: 1.9,
    crew: { Titan: 'Stock lifter', Conductor: 'Foreman', Marksman: 'Scanner', Sentinel: 'Packer' },
    twice: { press: 'Light it', goal: 'Burn stack', then: 'It all goes up in', help: 'Burn both gold stacks, each from its own level. Cyan stairs lead up.' },
    rows: [
      '...CC.....X#...e',
      '.1.....CC..#.C..',
      '...CC........!..',
      '.C.....CC..#....',
      '...CC.a....##D##',
      '.2.....CC..#....',
      'E..CC........C..',
      '.4.....CC..#..b.',
      '...CC.*....##D##',
      '.C....M.C.......',
      '.3.CC.~~c..#.Cd.',
      '...X..~....#...f',
    ],
  },
  loader: {
    mode: 'hostage', title: 'Serial 87', name: 'Freighter, hold six', site: 'wreck', force: 'machine',
    reward: 0, upper: 11, stairs: [2, 8], briefing: '', report: '',
    goal: 'Find the loader', press: 'Say hello', fetch: 'the loader', crew: { Titan: 'Hold crane', Conductor: 'Foreman', Marksman: 'Scanner', Sentinel: 'Packer' }, tier: 1.6,
    rows: [
      '..CC..CC...#...e',
      '.1.........#.C..',
      '..CC..CC........',
      '......a....#..b.',
      '.2CC..CC...##D##',
      '...........#....',
      'E..C.CC..C.#..*.',
      '.4.........#....',
      '..CC..CC......C.',
      '...........##D##',
      '.3CC..Cc...#..d.',
      '...........#...f',
    ],
  },
  first: {
    mode: 'hostage', title: 'Number One', name: 'Yard canteen', site: 'outpost', force: 'security',
    reward: 0, upper: 11, stairs: [2, 8], briefing: '', report: '',
    goal: 'Find the mine', press: 'Pick it up', fetch: 'the mine', crew: { Hunter: 'Yard dog', Marksman: 'Watchman', Sentinel: 'Gate unit' }, tier: 1.8,
    rows: [
      '...C.......#...e',
      '.1...X..C..#.C..',
      '..C..........C..',
      '......a.C..#....',
      '.2.###D##..##D##',
      '...#....#.....C.',
      'E..D..C.D..#..*.',
      '.4.#....#..#....',
      '...##D##......C.',
      '.C....C....##D##',
      '.3..X.c....#..b.',
      '...C.....C.#d..f',
    ],
  },
  // Mission 6, and nowhere to go home to.
  ash: {
    mode: 'hostage', title: 'Level Four', name: 'Halfway, level four', site: 'wreck', force: 'human',
    reward: 0, upper: 10, stairs: [3, 8], briefing: '', report: '',
    goal: 'Find who’s knocking', press: 'Open the door', fetch: 'the six', crew: { Marauder: 'Picker', Captain: 'Head picker', Gunner: 'Picker’s mate' }, tier: 0.7,
    rows: [
      '..C..#....#...Ce',
      '.1...D..C.#.....',
      '...C.#....#C..b.',
      '.....#C.........',
      '.2C..##D####D##.',
      '........C.#...C.',
      'E..C...a..#...*.',
      '.4....C...#.....',
      '..C..#.M......C.',
      '.....#.~~~##D##.',
      '.3.C.D..c.#...d.',
      '..C..#C...#.C..f',
    ],
  },
  call: {
    mode: 'hostage', title: 'Say Again', name: 'Listening Post 19', site: 'outpost', force: 'veyri',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '',
    goal: 'Find who’s calling', press: 'Open the door', fetch: 'the operator', crew: { Blade: 'Husk', Cantor: 'Husk, humming', Seeker: 'Husk with a rifle' }, tier: 2.2,
    rows: [
      '...C.#....#....e',
      '.1...D..C.#.C...',
      '..C..#........b.',
      '.....#..a.#.....',
      '.2.C.##D####D##.',
      '..........#...C.',
      'E...C..C..#...*.',
      '.4........#.....',
      '..C..##D####D##.',
      '.....#.C......d.',
      '.3.C.D..c.#..C..',
      '.....#C...#....f',
    ],
  },
  // Mission 7. Two lumps of black glass in the reactor controls.
  forge: {
    mode: 'sabotage', title: 'The Dying Star-Forge', name: 'The furnace deck', site: 'station', force: 'machine',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '', tier: 2.1,
    crew: { Titan: 'Furnace hand', Conductor: 'Foreman', Marksman: 'Gauge', Sentinel: 'Riveter' },
    twice: { press: 'Break the glass', goal: 'Break the glass', then: 'It all lets go in', help: 'Break both gold lumps of glass, each from its own level. Cyan stairs lead up.' },
    rows: [
      '..C..#....#....e',
      '.1...#.C..#.C...',
      '.....D........!.',
      '..C..#.a..#..C..',
      '.2...#....##D##.',
      '......C...#...b.',
      'E..C....C.#.C...',
      '.4......M.#.....',
      '..C..#.~~.##D##.',
      '.....#........d.',
      '.3.C.D.*c.#.C...',
      '...X.#....#....f',
    ],
  },
  shift: {
    mode: 'sabotage', title: 'Night Shift', name: 'Forge, line four', site: 'station', force: 'machine',
    reward: 0, upper: 11, stairs: [2, 9], briefing: '', report: '', tier: 2.2,
    crew: { Titan: 'Furnace hand', Conductor: 'Shift leader', Marksman: 'Gauge', Sentinel: 'Riveter' },
    twice: { press: 'Switch it off', goal: 'Switch off line', then: 'The line stops in', help: 'Switch off both gold panels, each from its own level. Cyan stairs lead up.' },
    rows: [
      '....C......#...e',
      '.1..C..CC..#.C..',
      '..............!.',
      '..C.C..CC..#....',
      '.2..C..a...##D##',
      '..........C#....',
      'E..C.C.CC..#.C..',
      '.4..C......#..b.',
      '..C.C..CCM.##D##',
      '.......~~.....d.',
      '.3..*...c..#.C..',
      '....C..X...#...f',
    ],
  },
  form: {
    mode: 'hostage', title: 'Notice', name: 'Records office', site: 'lab', force: 'security',
    reward: 0, upper: 10, stairs: [3, 9], briefing: '', report: '',
    goal: 'Find the form', press: 'Take the form', fetch: 'the form', crew: { Hunter: 'Usher', Marksman: 'Filing clerk', Sentinel: 'Stamp' }, tier: 2,
    rows: [
      '...#..C...#...e.',
      '.1.D....C.#.C...',
      '...#.C....#...b.',
      '.C.#...a........',
      '...##D##..##D##.',
      '.2........#.....',
      'E..C..C...#.C.*.',
      '.4......M.#.....',
      '...##D##~~##D##.',
      '.C.#..........d.',
      '.3.D..Cc..#..C..',
      '...#......#....f',
    ],
  },
  // Mission 8. Pell's at the top of the stairs, tidying.
  city: {
    mode: 'hostage', title: 'The Crumbling Ring-City', name: 'Castigon grid control', site: 'station', force: 'human',
    reward: 0, upper: 11, stairs: [3, 8], briefing: '', report: '',
    goal: 'Find the grid key', press: 'Pull the key', fetch: 'the grid key', crew: { Marauder: 'Marine', Captain: 'Major Pell', Gunner: 'Marine gunner' }, tier: 2.1,
    rows: [
      '....#..C...#...e',
      '.1..#......#.C..',
      '..C.D..C.a.#....',
      '....#.........b.',
      '.2..#.CC...##D##',
      '....##.....#....',
      'E..C...C...#.C*.',
      '.4......M..#....',
      '....##.~~.....C.',
      '..C.#..C...##D##',
      '.3..D...c..#..d.',
      '....#.C....#...f',
    ],
  },
  lift: {
    mode: 'hostage', title: 'Going Down', name: 'Castigon, lift six', site: 'station', force: 'security',
    reward: 0, upper: 11, stairs: [2, 8], briefing: '', report: '',
    goal: 'Find the lift', press: 'Force the doors', fetch: 'the nineteen', crew: { Hunter: 'Doorman', Marksman: 'Bellhop', Sentinel: 'Concierge' }, tier: 2.2,
    rows: [
      '.....#..C..#...e',
      '.1.C.#.....#.C..',
      '.....D.a......b.',
      '..C..#..C..#....',
      '.2...##D##.#.C..',
      '...........##D##',
      'E..C..C....#..*.',
      '.4......M..##D##',
      '..C..#.~~.......',
      '.....#..C..#.Cd.',
      '.3.C.D..c..#....',
      '.....#.....#...f',
    ],
  },
  mum: {
    mode: 'hostage', title: 'Level Nine', name: 'Castigon, level nine', site: 'lab', force: 'human',
    reward: 0, upper: 10, stairs: [2, 9], briefing: '', report: '',
    goal: 'Find the blue door', press: 'Knock', fetch: 'Yale’s mum', crew: { Marauder: 'Marine', Captain: 'Lieutenant', Gunner: 'Marine gunner' }, tier: 2.1,
    rows: [
      '...#...#..#....e',
      '.1.D.C.#..#.C...',
      '...#...D......b.',
      '.C.#.C.#..#.....',
      '...##D##..##D##.',
      '.2......a.....C.',
      'E..C..C...#...*.',
      '.4......C.#.....',
      '...##D##..##D##.',
      '.C.#...D......d.',
      '.3.D.c.#..#.C...',
      '...#.X.#..#....f',
    ],
  },
  // Mission 9. The drummer's upstairs, and so is everybody listening.
  hall: {
    mode: 'hunt', title: 'Into the Citadel-Drift', name: 'The War-Hall', site: 'hangar', force: 'veyri',
    reward: 0, upper: 10, stairs: [2, 8], briefing: '', report: '',
    goal: 'Stop the drummer', leaves: 'The whole hall wakes up', crew: { Blade: 'Guard, drumming', Cantor: 'The drummer', Seeker: 'Guard with a rifle' }, tier: 2.2,
    rows: [
      '..C....C..#....e',
      '.1..##....#.C...',
      '....##.a......C.',
      '..C....C..#.....',
      '.2........#..C..',
      '.....C..C.#.....',
      'E..C......#...b.',
      '.4...X....#.C...',
      '..C..C........d.',
      '....##.C..#..C..',
      '.3..##..c.#.....',
      '..C.......#.C..f',
    ],
  },
  fuel: {
    mode: 'sabotage', title: 'Kind Regards', name: 'The broker’s depot', site: 'hangar', force: 'human',
    reward: 0, upper: 11, stairs: [3, 8], briefing: '', report: '', tier: 2.3,
    crew: { Marauder: 'Contractor', Captain: 'Account manager', Gunner: 'Senior contractor' },
    twice: { press: 'Open the valve', goal: 'Open valve', then: 'The tanks are empty in', help: 'Open both gold valves, each from its own level. Cyan stairs lead up.' },
    rows: [
      '.....C.....#...e',
      '.1.C...CC..#.C..',
      '.......CC....!..',
      '..C...a.........',
      '.2...CC....##D##',
      '.....CC..C.#....',
      'E..C.......#..b.',
      '.4...CC.M..#.C..',
      '..C..CC~~.......',
      '.........C.##D##',
      '.3.C.*..c..#..d.',
      '...X..C....#...f',
    ],
  },
  seal: {
    mode: 'hostage', title: 'The Other Half', name: 'The Grave Oath', site: 'wreck', force: 'veyri',
    reward: 0, upper: 10, stairs: [2, 8], briefing: '', report: '',
    goal: 'Find the seal', press: 'Take the seal', fetch: 'the seal', crew: { Blade: 'Husk', Cantor: 'Husk, humming', Seeker: 'Husk with a rifle' }, tier: 2.2, drift: true,
    rows: [
      '..C..#....#....e',
      '.1...#.C..#..C..',
      '.....D........b.',
      '..C..#..a.#.....',
      '.2...#....##D##.',
      '....##.C......C.',
      'E..C......#...*.',
      '.4......C.#.....',
      '..C.##........C.',
      '....#..C..##D##.',
      '.3.CD...c.#...d.',
      '....#.....#.C..f',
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
export const quiet = (g: Campaign) => raidKeys.filter((raid) => g.strikes[raid] > g.day)
const again: Record<Raid, [string, string]> = {
  sabotage: ['They’ve rebuilt the line. New relays, same gold paint, and this time somebody’s told them about you. Cut the floor relay, climb the cyan stairs, cut the gallery relay, and live through what happens next.', 'It’s scrap again. The station has started a sweepstake on how long it lasts.'],
  hunt: ['There’s another Captain in the Corsair’s chair. It’s the same chair, and it’s the same photograph with a different face. Find the gold star. Page nine.', 'The chair’s empty. You take the chair.'],
  hostage: ['They’ve taken somebody else. It’s the same wing and the same question. Climb the stairs, free the hostage for 1 AP and walk them out through the green airlock.', 'They’re aboard. They asked if you do this a lot, and nobody answered.'],
}
export function contracts(g: Campaign): Mission[] {
  return raidKeys.filter((raid) => g.strikes[raid] <= g.day).map((raid) => {
    const p = g.strikes[raid] ? { ...raids[raid], briefing: again[raid][0], report: again[raid][1] } : raids[raid]
    return {
      id: ['raid', raid, g.port, g.day].join('-'), raid, port: g.port, story: 0, enemies: [],
      title: p.title, location: p.name, reward: p.reward, briefing: p.briefing, report: p.report,
    }
  })
}

export function strikeTeam(g: Campaign) {
  const slots = g.roster.slots.slice()
  // The Coyotes pick all four themselves.
  if (g.tale) return g.tale.fourth < 0 ? slots : [...slots, g.tale.fourth]
  // Take the most senior spare hand, and leave anyone on a watch at it if you can.
  const { members } = g.roster
  const reserve = members.map((_, i) => i).filter((i) => members[i].hired && members[i].returns <= g.day && !slots.includes(i))
    .sort((a, b) => Number(members[a].duty === 'watch') - Number(members[b].duty === 'watch') || members[b].rank - members[a].rank || a - b)[0] ?? -1
  if (reserve >= 0) slots.push(reserve)
  return slots
}
