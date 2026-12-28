import type { Look } from './duel/pictures.ts'
import { newRival } from './rival.ts'
import { newContacts } from './contacts.ts'
import { type Plans } from './council.ts'
import { newQuarters } from './quarters.ts'
import { type Raid, type StoryPlan } from './operations.ts'
import { newSurvey } from './survey.ts'
import { newCommand } from './command.ts'
import { newWar } from './war.ts'
import { newRoster } from './roster.ts'
import { newConduct } from './conduct.ts'
import { type Escort } from './fleet.ts'
import { newFrontier, ports } from './frontier.ts'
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
export type Upgrade = 'armor' | 'guns' | 'shield'
export const upgrades = {
  armor: ['Hull plating', '+30 maximum hull and 30 hull restored. That’s 6 blocks in a fight', 450],
  guns: ['Rail accelerator', 'Guns charge 15% faster', 600],
  shield: ['Shield matrix', '+1 shield', 400],
} as const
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
export function record(g: Campaign, message: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + message)
}
// Dock crews replace the oldest scarred plates first. Combat patches
// and buying thicker armour leave the existing surface intact.
export function restoreHull(g: Campaign, points: number) {
  const missing = maxHull(g) - g.hull
  if (points >= missing) g.plates.length = 0
  else if (points > 0) g.plates.splice(0, Math.floor(g.plates.length * points / missing))
  g.hull += Math.min(points, missing)
}
export function repair(g: Campaign) {
  const points = Math.min(maxHull(g) - g.hull, Math.floor(g.credits / 3))
  if (!points) return
  g.credits -= points * 3
  restoreHull(g, points)
  record(g, 'Repaired ' + points + ' hull.')
}

