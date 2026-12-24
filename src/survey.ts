import { factions, shipForce, type Faction } from './opposition.ts'
import type { Campaign, Mission, Ship } from './campaign.ts'
import { commend } from './command.ts'
import { advance, ports } from './frontier.ts'
import { deploy, distance, type Tactical } from './tactics.ts'

export const cultures = [
  {
    name: 'The Pelagic Union',
    world: 'Pelagic',
    greeting: 'You have rain? Standing water, just falling? Out of the sky? Prove it.',
    exchange: 'Share a rain recording',
    trade: 'Sell atmospheric charts',
    reply: 'They play it back slowed down, four hundred times. Then they send you a map of everything under the ice, by way of thanks.',
  },
  {
    name: 'The Khar Ascendancy',
    world: 'Khar',
    greeting: 'You have parked over a tomb. We will overlook it for the reactor plans.',
    exchange: 'Exchange reactor designs',
    trade: 'License a drive design',
    reply: 'They send back your plans with the mistakes marked, and a lattice that holds heat for centuries. The tomb is never mentioned again.',
  },
  {
    name: 'The Iridi Gardens',
    world: 'Iridi',
    greeting: 'We post our children out as seeds. Most of them die. Where’s the soil good?',
    exchange: 'Share a seed bank',
    trade: 'Sell a survey of arable worlds',
    reply: 'A seedcase opens in the airlock and draws you a diagram. Brack puts it in a mug and gives it a name.',
  },
]
export const biomes = ['Amber dunes', 'Frost basin', 'Verdant shelf']
export const anomalies = [
  ['Echo storm', 'A burst of static repeats the last four seconds of every transmission.'],
  ['Gravity bloom', 'The rings fold into a spiral around a point with no detectable mass.'],
  ['Glass rain', 'Lightning flashes through clouds of suspended diamond dust.'],
]
export const projects = [
  { name: 'Phase screen', cost: 2, detail: 'Add one more shield to Kestrel 9.' },
  { name: 'Survey optics', cost: 3, detail: 'All Rangers gain 8 percentage points of accuracy.' },
  { name: 'Induction coils', cost: 4, detail: 'Reduce torpedo reload time by a second and a half.' },
  { name: 'Field synthesis', cost: 3, detail: 'Restore 10 hull after every successful mission.' },
]
export const signatures = ['Mineral trace', 'Distress beacon', 'Radio signal', 'Gravity spike']
export const surveyKinds = ['Landing site', 'Derelict', 'First contact', 'Anomaly']
export const rewards = [2, 2, 2, 1]
export const tradePrices = [0, 0, 400, 250]
// Store only the seed and outcomes. A survey stays identical after import and across graphics settings.
// -1 unknown, 0 scanned, 1 recovered or shared, 2 sold.
export function newSurvey(seed = 1) {
  return { seed, sites: ports.map(() => signatures.map(() => -1)), tech: projects.map(() => false),
    // Data that came from somewhere stranger than a survey.
    extra: 0,
    // The day each system was first swept. Zero means it hasn't been.
    swept: ports.map(() => 0) }
}
export type Survey = ReturnType<typeof newSurvey>
export function dataLeft(s: Survey) {
  const found = s.sites.reduce(
    (sum, row) => sum + row.reduce((n, v, i) => n + (v === 1 ? rewards[i] : 0), 0),
    0,
  )
  return found + s.extra - projects.reduce((n, p, i) => n + (s.tech[i] ? p.cost : 0), 0)
}
export function validSurvey(s: Survey) {
  return (
    s &&
    Number.isSafeInteger(s.seed) &&
    s.seed >= 0 &&
    s.seed <= 0xffffffff &&
    Array.isArray(s.sites) &&
    s.sites.length === ports.length &&
    s.sites.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 4 &&
        row.every((v, i) => [-1, 0, 1].includes(v) || (i >= 2 && v === 2)),
    ) &&
    Array.isArray(s.tech) &&
    s.tech.length === projects.length &&
    s.tech.every((v) => typeof v === 'boolean') &&
    Number.isSafeInteger(s.extra) && s.extra >= 0 &&
    Array.isArray(s.swept) && s.swept.length === ports.length && s.swept.every((n) => Number.isSafeInteger(n) && n >= 0) &&
    dataLeft(s) >= 0
  )
}
export function randomStream(seed: number) {
  let x = seed >>> 0
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
}
const roots = [
  'Aster',
  'Vel',
  'Inara',
  'Thess',
  'Oriel',
  'Sorin',
  'Auro',
  'Nyx',
  'Kyr',
  'Sel',
  'Oss',
  'Riven',
]
const endings = ['is', 'on', 'ea', 'ara', 'us', 'in']
const wrecks = ['Long Winter', 'Pilot Light', 'Tide Runner', 'Ember Crown', 'Grey Swan', 'Last Orchard']
export function system(s: Survey, port: number) {
  const seed = (s.seed + Math.imul(port + 1, 0x9e3779b9)) >>> 0
  const random = randomStream(seed)
  const roll = (n: number) => Math.floor(random() * n)
  const name = roots[(s.seed + port * 5) % roots.length] + endings[roll(endings.length)]
  const biome = (s.seed + port) % 3,
    culture = (Math.floor(s.seed / 3) + port * 2) % 3
  const anomaly = roll(anomalies.length)
  const star = roll(3)
  const wreck = (['escort', 'alien', 'machine'] as const)[roll(3)] as Ship
  const names = [name + ' I', wrecks[(s.seed + port) % wrecks.length], name + ' II', name + ' III']
  const position = [
    [31, 32],
    [44, 63],
    [61, 23],
    [81, 56],
  ].map(([x, y]) => [x + roll(5) - 2, y + roll(9) - 4])
  return {
    name,
    seed,
    biome,
    culture,
    anomaly,
    star,
    wreck,
    names,
    position,
    gravity: (0.45 + random() * 1.4).toFixed(2),
  }
}
function log(g: Campaign, message: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + message)
}
// One day's sweep has time for two signals. The other two won't wait about for you.
export const patience = 6
export const fading = (g: Campaign, port = g.port) => (g.survey.swept[port] ? Math.max(0, g.survey.swept[port] + patience - g.day) : patience)
export const lapsed = (g: Campaign, port: number, index: number) => g.survey.sites[port][index] === -1 && !freshSignal(g, port)
const freshSignal = (g: Campaign, port: number) => fading(g, port) > 0 || !freshSweep(g.survey, port)
export const freshSweep = (s: Survey, port: number) => s.sites[port].filter((v) => v !== -1).length % 2 === 0
export const promises = [
  '800 CR and 2 data, if the squad can take the ground',
  '700 CR and 2 data, if the squad can get to the recorder',
  '2 data, or 400 CR. Nobody gets shot',
  '1 data, or 250 CR. Nobody gets shot',
]
export function scan(g: Campaign, index: number) {
  const row = g.survey.sites[g.port]
  if (row[index] !== -1 || lapsed(g, g.port, index)) return
  if (freshSweep(g.survey, g.port)) {
    advance(g)
    commend(g, 3)
    g.survey.swept[g.port] ||= g.day
  }
  row[index] = 0
  const sys = system(g.survey, g.port)
  log(g, 'Scanned ' + sys.names[index] + ' · ' + surveyKinds[index] + '.')
}
export function investigate(g: Campaign, index: number, choice: number) {
  const s = g.survey,
    row = s.sites[g.port]
  if (row[index] !== 0 || ![2, 3].includes(index) || ![1, 2].includes(choice)) return
  const sys = system(s, g.port)
  row[index] = choice
  commend(g, 3)
  if (choice === 2) g.credits += tradePrices[index]
  const subject = index === 2 ? cultures[sys.culture].name : anomalies[sys.anomaly][0]
  log(
    g,
    sys.names[index] +
      ' · ' +
      subject +
      ' · ' +
      (choice === 2 ? '+' + tradePrices[index] + ' CR.' : '+' + rewards[index] + ' data.'),
  )
}
export function research(g: Campaign, i: number) {
  const p = projects[i],
    s = g.survey
  if (!p || s.tech[i] || dataLeft(s) < p.cost) return
  s.tech[i] = true
  log(g, p.name + ' installed. ' + p.detail)
}
export function expedition(g: Campaign, index: number): Mission | undefined {
  const s = g.survey
  if ((index !== 0 && index !== 1) || s.sites[g.port][index] !== 0) return
  const sys = system(s, g.port),
    wreck = index === 1
  return {
    id: 'survey-' + g.port + '-' + index,
    site: index,
    story: 0,
    port: g.port,
    title: (wreck ? 'Board the ' : 'Land on ') + sys.names[index],
    location: wreck ? 'Archive deck' : biomes[sys.biome],
    enemies: [],
    reward: wreck ? 700 : 800,
    briefing: wreck
      ? 'Cold engines, no bodies, and the sentries still walking their rounds. Read the gold access console to locate the recorder, then recover it. Each interaction costs one action on or beside its tile. You can leave the sentries alive.'
      : 'Something buried down there has started transmitting, and ' + locals[surveyForce(sys, index)] + ' Clear the landing site, then spend one action on or beside the gold marker to collect a sample. Tall rock spires block fire.',
    report:
      (wreck
        ? 'It’s six weeks of course data, and then somebody reading out a will.'
        : 'It hums if you leave it near a power cable. The lab would like it out of the lab.') + ' Recovered 2 research data.',
  }
}
const locals: Record<Faction, string> = {
  human: 'raiders got there first, with shovels.',
  veyri: 'a renegade lance has set up camp on top of it.',
  machine: 'it’s woken the sentries.',
}
export const expeditions = (g: Campaign) => [0, 1].flatMap((i) => expedition(g, i) ?? [])

// Reject terrain that cuts the squad off from a walkable tile. Both objectives
// and all deployment squares are reserved before placing cover.
function connected(cover: number[]) {
  const seen = new Set([8])
  for (const p of seen)
    for (let q = 0; q < 48; q++) if (!cover.includes(q) && distance(p, q) === 1) seen.add(q)
  return seen.size + cover.length === 48
}
export function surveyForce(sys: ReturnType<typeof system>, site: number) {
  return site === 1 ? shipForce(sys.wreck) : factions[sys.culture]
}

export function awayTeam(g: Campaign, site: number): Tactical {
  const sys = system(g.survey, g.port)
  return layDeck(g, site, sys.seed, sys.biome, surveyForce(sys, site))
}
// Somebody else's corridors. The same ones every time you look.
export function strangeDeck(g: Campaign) {
  let seed = g.survey.seed
  for (const ch of g.contacts.open + g.contacts.hulks) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0
  return layDeck(g, 1, seed, 0, 'machine')
}
function layDeck(g: Campaign, site: number, seed: number, biome: number, force: Faction): Tactical {
  const rand = randomStream(seed + site)
  const t = deploy(false, g.completed.includes('rescue'), g.roster)
  t.terrain = site === 0 ? biome : -1
  t.derelict = site === 1
  t.force = force
  t.landSeed = seed
  t.objective = site === 0 ? 22 : 11
  t.recorder = site === 1 ? 38 : -1
  const reserved = [...t.units.map((u) => u.pos), t.objective, t.recorder]
  t.cover = []
  const available = Array.from({ length: 48 }, (_, i) => i).filter((i) => !reserved.includes(i))
  while (available.length && t.cover.length < 10) {
    const [p] = available.splice(Math.floor(rand() * available.length), 1)
    if (connected([...t.cover, p])) t.cover.push(p)
  }
  t.walls = t.cover.slice(0, site === 0 ? 2 : 3)
  t.log =
    site === 0
      ? 'The landing zone’s hot. Clear it, then collect the sample.'
      : 'Find the console marked in gold. Read it to locate the recorder.'
  return t
}
