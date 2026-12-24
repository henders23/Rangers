import type { Look } from './duel/pictures.ts'
import { newRival } from './rival.ts'
import { closeJob, contactJob, newContacts } from './contacts.ts'
import { afterPlan, type Plans } from './council.ts'
import { newQuarters } from './quarters.ts'
import { contracts, rebuild, type Raid, type StoryPlan } from './operations.ts'
import { newSurvey, expeditions } from './survey.ts'
import { captainRank, seniority, newCommand, bonuses, redWatch, serviceReport, type DefenseResult } from './command.ts'
import { newWar, interventions, resolveClash } from './war.ts'
import { continuation, eligible, pending } from './story.ts'
import { lifeline, newRoster } from './roster.ts'
import { bounty, fallout, overheads, newConduct } from './conduct.ts'
import { byName, callSign, commission, patrol, type Escort } from './fleet.ts'
import {
  advance,
  dispatch,
  factions,
  newFrontier,
  ports,
  price,
  reputation,
  route,
  securePort,
  supplied,
  stations,
} from './frontier.ts'
export { ports }
export const ships = ['vanguard', 'escort', 'alien', 'machine', 'raider'] as const
export type Ship = (typeof ships)[number]
export type Mission = {
  id: string
  title: string
  location: string
  port: number
  story: number
  reward: number
  enemies: Ship[]
  // A drawn ship to show for each enemy, by the same index. How she fights still comes from `enemies`.
  looks?: (Look | undefined)[]
  site?: number
  raid?: Raid
  // A set piece with a deck of its own.
  plan?: StoryPlan
  side?: number
  capture?: boolean
  briefing: string
  report: string
}
export const missions: Mission[] = [
  {
    id: 'echo',
    title: 'The Silent Convoy',
    location: 'Echo Drift',
    port: 0,
    story: 1,
    reward: 650,
    enemies: ['raider'],
    briefing:
      'Three colony ships, four thousand people, nine days cold. This morning a raider in Echo Drift started playing their distress code on a loop. Either he found something or he did something. Disable his hull and pull the flight recorder.',
    report:
      'He was bait fishing. He’d picked the code up from a machine signal and played it to see who’d come. There’s a retainer in his accounts, paid weekly, and he swears he doesn’t know who from. Under the captains’ voices on the tape there’s a woman singing, and nobody can account for her. The recorder has the source, a relay near Vela Anchorage. The Veyri will meet you there. They say they’ve been hearing voices in the gates for seventy years, and that they did mention it.',
  },
  {
    id: 'line',
    title: 'Hold the Line',
    location: 'Palisade',
    port: 0,
    story: 0,
    reward: 850,
    enemies: ['raider', 'machine'],
    briefing:
      'Two Patrol frigates are pinned at Palisade, under the hill where the war started, and Command has already written the letters home. Break the blockade before they post them. The survivors will owe you a frigate at the gate.',
    report:
      'The lane’s open. The Patrol lost a hundred and ninety-eight. They send a frigate, a bottle, and a lieutenant who can’t stop shaking. The frigate will meet you at the gate.',
  },
  {
    id: 'relay',
    title: 'Ghost Frequency',
    location: 'Relay Seven',
    port: 1,
    story: 2,
    reward: 800,
    enemies: [],
    briefing:
      'A Veyri pilot heard the missing captains on Relay Seven, all three talking at once, none of them stopping for breath. Board the relay with your squad. Clear the machine guards and get the logs.',
    report:
      'They’re alive. The relay only had copies of their voices, and nobody can tell you why it had copies to hand. A machine Warden shut the gate on the convoy to stop a human blockade fleet coming the other way. It’s been holding four thousand people in the dark ever since, and it thinks it’s helping.',
  },
  {
    id: 'rescue',
    title: 'A Debt of Stars',
    location: 'Iris Shoal',
    port: 1,
    story: 0,
    reward: 700,
    enemies: [],
    briefing:
      'Eleven Veyri surveyors have welded themselves into a hold on Iris Shoal, and the station’s own security drones are cutting through the door. They’ve stopped answering the radio to save air. Destroy the drones. Their flight surgeon will pay in field kits.',
    report:
      'You got the door open with six minutes of air left. The surgeon gives you field kits. She drops the first two. Every Ranger gets +2 health on future deployments.',
  },
  {
    id: 'gate',
    title: 'The Last Crossing',
    location: 'Meridian Gate',
    port: 1,
    story: 3,
    reward: 1200,
    enemies: ['machine', 'alien'],
    briefing:
      'The Warden is parked across the gate. There’s a Veyri cruiser beside it, sent by the half of the Accord that didn’t invite you, and four thousand people are breathing each other’s air on the far side. You’ve asked nicely. You’ve asked twice. Break the blockade. Then somebody has to hold the key.',
    report:
      'They come through one at a time with their lights off. Three hundred and twelve didn’t last the wait.|They were nearly all on one deck of the Harrow, behind a sealed door. There were only three hundred and eight berths down there, and nobody can tell you what the other four were doing there. The rest are home. Your bridge now has the only working gate key. The Patrol wants it, and the Veyri want nobody to have it. The insurers have sent a form, and a woman in a grey coat to fill it in.',
  },
  {
    id: 'prize',
    title: 'Take It Intact',
    location: 'Ashen Belt',
    port: 0,
    story: 0,
    reward: 900,
    enemies: ['machine'],
    capture: true,
    briefing:
      'A Warden is hauling the navigation keys to a lost survey fleet, and it’s got people in the hold. Blow it up and you’ll never find either. Hold fire once its weapons and shields go down. Board, reach the marked console and seize the bridge. Its first salvo can breach our hangar.',
    report:
      'The keys are intact. Haven traffic control reads the list of missing ships out loud, twice, and then plots them a road home.',
  },
  {
    id: 'levy',
    title: 'Six Minutes',
    location: 'Palisade, position nine',
    port: 0,
    story: 0,
    reward: 300,
    enemies: [],
    briefing:
      'It’s the position Brack got out of the log. Fourth Levy, machine company, two hundred and six strong. They called for help here in the tenth year of the war, for six minutes, and he left them to it. Nobody ever told them that it was over. They’re still there. So is a salvage crew, with cutting gear, because the Concession’s sold them by weight. Find their signaller, and get it out.',
    report:
      'There are thirty-one left. They’ve been stood in a trench on that hill for fourteen years, holding it, because they’d been told to hold it. They’d swept it. They’d put up a little shelf for the ones who’d stopped.|Brack carries the signaller down himself. He won’t let anybody take the other arm.',
  },
  ...continuation,
]
export type Upgrade = 'armor' | 'guns' | 'shield'
export const upgrades = {
  armor: ['Hull plating', '+30 maximum hull and 30 hull restored. That’s 6 blocks in a fight', 450],
  guns: ['Rail accelerator', 'Guns charge 15% faster', 600],
  shield: ['Shield matrix', '+1 shield', 400],
} as const
// The yards won’t fit the good stuff until you’re somebody. Then they charge for it.
export const tiers = (g: Campaign) => (missions.some((m) => m.story >= 6 && g.completed.includes(m.id)) ? 3 : 2)
export const refitCost = (g: Campaign, key: Upgrade) => price(g, upgrades[key][2] * (g.level[key] >= 2 ? 2.5 : 1))
// You lost, but you didn't lose for nothing. They're carrying it too.
export const worn = (g: Campaign, id: string) => g.losses[id] ?? 0
export const validLosses = (l: unknown) => !!l && typeof l === 'object' && !Array.isArray(l) && Object.values(l).every((n) => Number.isSafeInteger(n) && n >= 1 && n <= 3)
export function newGame(seed = 1) {
  return {
    version: 8,
    survey: newSurvey(seed),
    contacts: newContacts(),
    // Whose plan you went with, for the jobs that went to the table.
    plans: {} as Plans,
    // Times you've lost each job since you last won it.
    losses: {} as Record<string, number>,
    // How you like things done. One for each rank you've made.
    orders: [] as string[],
    rival: newRival(),
    command: newCommand(),
    conduct: newConduct(),
    quarters: newQuarters(),
    // The first day each strike is on offer again. Zero means never done.
    strikes: { sabotage: 0, hunt: 0, hostage: 0 } as Record<Raid, number>,
    war: newWar(),
    alliance: -1,
    finale: '',
    frontier: newFrontier(),
    roster: newRoster(),
    fleet: [] as Escort[],
    patrols: 0,
    day: 1,
    port: 0,
    credits: 1200,
    hull: 100,
    plates: [] as import('./duel/hull.ts').Scar[],
    level: { armor: 0, guns: 0, shield: 0 },
    completed: [] as string[],
    ending: '',
    // Captains who want it told straight.
    hard: false,
    log: ['Day 1  /  Driftwatch under attack. Raiders take the port on day 4 unless somebody answers.', 'Ranger charter signed at Haven Station. Page one: bring them home. Page nine: whoever took them.'],
  }
}
export type Campaign = ReturnType<typeof newGame> & { tale?: import('./tale.ts').Tale }
export const maxHull = (g: Campaign) => 100 + g.level.armor * 30
export const maxShield = (g: Campaign) =>
  2 + g.level.shield + Number(g.survey.tech[0])
export const story = (g: Campaign) =>
  pending(g) ? undefined : missions.find((m) => m.story && eligible(g, m) && !g.completed.includes(m.id))
export const available = (g: Campaign) =>
  missions.filter((m) => !g.completed.includes(m.id) && (m.id === 'levy' ? 'forty' in g.quarters.told : !m.story || story(g) === m))
export function record(g: Campaign, message: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + message)
}
export function jump(g: Campaign, port: number) {
  if (!ports[port] || port === g.port) return
  advance(g, route(g.port, port).length - 1)
  g.port = port
  record(g, 'Docked at ' + ports[port] + '.')
}
export function upgrade(g: Campaign, key: Upgrade) {
  if (!supplied(g)) return
  const cost = refitCost(g, key)
  if (g.level[key] >= tiers(g) || cost > g.credits) return
  g.credits -= cost
  g.level[key]++
  g.frontier.stock[g.port]--
  if (key === 'armor') g.hull += 30
  record(g, upgrades[key][0] + ' upgraded.')
}
export function repair(g: Campaign) {
  const points = Math.min(maxHull(g) - g.hull, Math.floor(g.credits / 3))
  if (!points) return
  g.credits -= points * 3
  g.hull += points
  record(g, 'Repaired ' + points + ' hull.')
}
export function resolve(
  g: Campaign,
  m: Mission,
  win: boolean,
  hull: number,
  captured = '',
  fraction = 0.75,
  defense?: DefenseResult,
) {
  const raid = contracts(g).find((job) => job.id === m.id)
  if (raid) m = raid
  const away = expeditions(g).find((job) => job.id === m.id)
  if (away) m = away
  const strange = contactJob(g)?.id === m.id ? contactJob(g) : undefined
  if (strange) m = strange
  const watch = redWatch(g)
  const interception = m.id === watch.id
  if (interception) m = watch
  const intervention = interventions(g).find((job) => job.id === m.id)
  if (intervention) m = intervention
  const response = m.id === dispatch(g)?.id
  const repeat = m.id === patrol(g).id
  const rescue = m.id === lifeline(g).id
  if (
    (!raid &&
      !away &&
      !strange &&
      !interception &&
      !intervention &&
      !response &&
      !repeat &&
      !rescue &&
      !available(g).includes(m)) ||
    m.port !== g.port
  )
    return
  const model = byName(captured)
  if (!model || !m.enemies.includes(model)) captured = ''
  if (m.capture && !captured) win = false
  const held = intervention && resolveClash(g, intervention.side!, win)
  if (win && response) securePort(g)
  advance(g)
  if (win) delete g.losses[m.id]
  else g.losses[m.id] = Math.min(3, worn(g, m.id) + 1)
  const rank = captainRank(g), credit = afterPlan(g, m, win)
  const lines = serviceReport(g, win, hull, defense, m.enemies.length, !!captured)
  if (held) lines.push('Same flag on the docks tonight. They noticed who kept it there.')
  g.hull = win ? Math.max(1, hull) : Math.max(hull, Math.ceil(maxHull(g) * (m.story ? 0.7 : 0.3)))
  // They tow you in and weld on whatever's lying about. A bad week shouldn't become a bad war.
  if (!win && m.story && hull < g.hull) lines.push('Towed in and patched · ' + g.hull + ' hull')
  if (!win && m.story && g.frontier.standing[stations[g.port].faction] >= 0) {
    reputation(g, stations[g.port].faction, -1)
    lines.push('Word gets round · ' + factions[stations[g.port].faction] + ' −1 standing')
  }
  if (win) {
    if (!response && !intervention && !strange) reputation(g, stations[g.port].faction, 1)
    if (g.survey.tech[3] && g.hull < maxHull(g)) {
      const points = Math.min(10, maxHull(g) - g.hull)
      g.hull += points
      lines.push('Field synthesis · +' + points + ' hull')
    }
    if (m.raid) g.strikes[m.raid] = g.day + rebuild
    if (away) g.survey.sites[g.port][away.site!] = 1
    else if (repeat) g.patrols++
    else if (rescue) g.roster.rescues++
    else if (!raid && !response && !intervention && !interception && !strange) g.completed.push(m.id)
    const share = Math.round(m.reward * (m.raid === 'hostage' ? bounty(g.conduct, 'rescue') : raid ? bounty(g.conduct, 'strike') : rescue || m.id === 'rescue' || m.id === 'witness' || m.id === 'ledger' ? bounty(g.conduct, 'rescue') : 1)) - m.reward
    g.credits += m.reward + share
    if (share) lines.push('Reputation · +' + share + ' CR')
    lines.push(...fallout(g, m.id), ...overheads(g, m.reward + share))
    if (model && captured) {
      const ship = commission(g, model, fraction)
      record(g, callSign(ship) + (ship.active ? ' assigned to Kestrel 9.' : ' held in reserve.'))
      g.credits += prizeBonus
      record(g, captured + ' captured. +' + prizeBonus + ' CR salvage.')
    }
  }
  if (credit) lines.push(credit)
  if (strange) closeJob(g, win)
  if (captainRank(g) > rank) {
    const s = seniority[captainRank(g)]
    lines.push('Command has made you ' + s.name + '. ' + s.perk + '.')
  }
  record(g, m.title + (win ? ' completed. +' + m.reward + ' CR.' : ' interrupted. Emergency recovery.'))
  return lines
}

export const prizeBonus = 250
