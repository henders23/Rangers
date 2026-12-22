import { contracts, type Raid } from './operations.ts'
import { newSurvey, expeditions } from './survey.ts'
import { newCommand, bonuses, redWatch, serviceReport, type DefenseResult } from './command.ts'
import { newWar, interventions, resolveClash } from './war.ts'
import { continuation, eligible, pending } from './story.ts'
import { lifeline, newRoster } from './roster.ts'
import { byName, callSign, commission, patrol, type Escort } from './fleet.ts'
import {
  advance,
  dispatch,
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
  site?: number
  raid?: Raid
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
      'Three colony ships vanished in Echo Drift nine days ago. Now a raider is broadcasting their distress code. Disable its hull and recover the flight recorder.',
    report:
      'The raider was following a machine signal. The recorder points to a relay near Vela Anchorage. Meet the Veyri there.',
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
      'Two patrol frigates are pinned down at Palisade. Break the blockade and the patrol will send a fresh escort to the gate.',
    report:
      'The shipping lane is clear. Patrol Command has assigned a frigate to your next battle at the gate.',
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
      'A Veyri pilot heard the missing captains on Relay Seven. Board the relay with your squad and clear its machine guards to access the logs.',
    report:
      'The convoy is alive. A machine warden sealed the gate to stop a human blockade. The captains are asking you to reopen it.',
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
      'Veyri surveyors are sheltering in a sealed hold. Eliminate the security drones. Their flight surgeon offers permanent field kits for your squad.',
    report: 'The surveyors are home. Veyri field kits add two health to every Ranger on future deployments.',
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
      'The warden and its Veyri protector stand between the convoy and home. Break their blockade and decide who will control the gate.',
    report:
      'The convoy is clear. Your bridge holds the only working gate key. The human patrol requests exclusive custody. Veyri pilots want an open crossing.',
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
      'A Warden carries the navigation keys to a lost survey fleet. Hold fire once its weapons and shields go down. Board the ship, reach the marked console and seize the bridge. Its first salvo can breach our hangar.',
    report:
      'The survey keys are intact. Haven traffic control has plotted a safe route for the missing ships.',
  },
  ...continuation,
]
export type Upgrade = 'armor' | 'guns' | 'shield'
export const upgrades = {
  armor: ['Hull plating', '+30 maximum hull and 30 hull restored', 450],
  guns: ['Rail accelerator', '+3 damage per battery volley', 600],
  shield: ['Shield matrix', '+15 maximum shields', 400],
} as const
export function newGame(seed = 1) {
  return {
    version: 8,
    survey: newSurvey(seed),
    command: newCommand(),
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
    level: { armor: 0, guns: 0, shield: 0 },
    completed: [] as string[],
    ending: '',
    log: ['Ranger charter issued at Haven Station.'],
  }
}
export type Campaign = ReturnType<typeof newGame>
export const maxHull = (g: Campaign) => 100 + g.level.armor * 30
export const maxShield = (g: Campaign) =>
  40 + g.level.shield * 15 + bonuses(g.command).shield + (g.survey.tech[0] ? 8 : 0)
export const story = (g: Campaign) =>
  pending(g) ? undefined : missions.find((m) => m.story && eligible(g, m) && !g.completed.includes(m.id))
export const available = (g: Campaign) =>
  missions.filter((m) => !g.completed.includes(m.id) && (!m.story || story(g) === m))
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
  const cost = price(g, upgrades[key][2])
  if (g.level[key] >= 2 || cost > g.credits) return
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
  if (intervention) resolveClash(g, intervention.side!, win)
  if (win && response) securePort(g)
  advance(g)
  const lines = serviceReport(g, win, hull, defense)
  g.hull = win ? Math.max(1, hull) : Math.max(hull, Math.ceil(maxHull(g) * 0.65))
  if (win) {
    if (!response && !intervention) reputation(g, stations[g.port].faction, 1)
    if (g.survey.tech[3] && g.hull < maxHull(g)) {
      const points = Math.min(10, maxHull(g) - g.hull)
      g.hull += points
      lines.push('Field synthesis · +' + points + ' hull')
    }
    if (away) g.survey.sites[g.port][away.site!] = 1
    else if (repeat) g.patrols++
    else if (rescue) g.roster.rescues++
    else if (!raid && !response && !intervention && !interception) g.completed.push(m.id)
    g.credits += m.reward
    if (model && captured) {
      const ship = commission(g, model, fraction)
      record(g, callSign(ship) + (ship.active ? ' assigned to Vanguard.' : ' held in reserve.'))
      g.credits += prizeBonus
      record(g, captured + ' captured. +' + prizeBonus + ' CR salvage.')
    }
  }
  record(g, m.title + (win ? ' completed. +' + m.reward + ' CR.' : ' interrupted. Emergency recovery.'))
  return lines
}

export const prizeBonus = 250
