import { readScars } from './duel/hull.ts'
import { newRival, validRival } from './rival.ts'
import { raidKeys, rebuild } from './operations.ts'
import { upgradeTale, validTale } from './tale.ts'
import { newQuarters, validQuarters } from './quarters.ts'
import { newSurvey, validSurvey } from './survey.ts'
import { validPlans } from './council.ts'
import { newContacts, validContacts } from './contacts.ts'
import { newCommand, upgradeCommand, validCommand, validOrders } from './command.ts'
import { newConduct, validConduct } from './conduct.ts'
import { newWar, validWar } from './war.ts'
import { newFrontier, validFrontier } from './frontier.ts'
import { migrateRoster, newRoster, validRoster } from './roster.ts'
import { finales } from './story.ts'
import { byName, classes, commission, limit, type Escort } from './fleet.ts'
import { type Campaign, newGame, ports, validLosses } from './campaign.ts'

// Decode outside the UI so migration can be exercised with old station checkpoints.
export function readCheckpoint(raw: string | null): Campaign {
  return decodeCheckpoint(raw) ?? newGame()
}
export function decodeCheckpoint(raw: string | null): Campaign | undefined {
  try {
    const saved = JSON.parse(raw || 'null')
    if (
      (saved?.version === 1 ||
        saved?.version === 2 ||
        saved?.version === 3 ||
        saved?.version === 4 ||
        saved?.version === 5 ||
        saved?.version === 6 ||
        saved?.version === 7 ||
        saved?.version === 8) &&
      saved.level &&
      [
        saved.day,
        saved.credits,
        saved.hull,
        saved.port,
        saved.level.armor,
        saved.level.shield,
        saved.level.guns,
      ].every((n) => Number.isSafeInteger(n) && n >= 0) &&
      [saved.level.armor, saved.level.guns, saved.level.shield].every((n) => n <= 3) &&
      saved.hull >= 1 &&
      saved.hull <= 100 + saved.level.armor * 30 &&
      ports[saved.port] &&
      saved.day >= 1 &&
      typeof saved.ending === 'string' &&
      Array.isArray(saved.completed) &&
      saved.completed.every((entry: unknown) => typeof entry === 'string') &&
      Array.isArray(saved.log) &&
      saved.log.every((entry: unknown) => typeof entry === 'string')
    ) {
      saved.plates = readScars(JSON.stringify(saved.plates ?? []))
      // Conduct arrived after version 8 shipped. Earlier captains start with a clean page.
      if (saved.conduct === undefined) saved.conduct = newConduct()
      else {
        saved.conduct.captives ??= 0
        saved.conduct.debt ??= 0
        saved.conduct.locker ??= newConduct().locker
        saved.conduct.stow ??= false
        // Six more people can have an opinion of you now.
        if (Array.isArray(saved.conduct.trust) && saved.conduct.trust.length === 6) saved.conduct.trust.push(0, 0, 0, 0, 0, 0)
        if (!validConduct(saved.conduct)) return
      }
      saved.hard = saved.hard === true
      if (saved.tale !== undefined) upgradeTale(saved.tale)
      if (saved.tale !== undefined && !validTale(saved.tale)) return
      saved.quarters ??= newQuarters()
      if (!validQuarters(saved.quarters)) return
      saved.strikes ??= { sabotage: 0, hunt: 0, hostage: 0 }
      if (!raidKeys.every((raid) => Number.isSafeInteger(saved.strikes[raid]) && saved.strikes[raid] >= 0 && saved.strikes[raid] <= saved.day + rebuild)) return
      if (saved.version < 8) saved.survey = newSurvey()
      else {
        if (saved.survey) {
          saved.survey.extra ??= 0
          // The clock starts now on anything already half swept.
          saved.survey.swept ??= saved.survey.sites?.map?.((row: number[]) => (Array.isArray(row) && row.some((v) => v !== -1) ? saved.day : 0))
        }
        if (!validSurvey(saved.survey)) return
      }
      saved.contacts ??= newContacts(saved.day)
      if (!validContacts(saved.contacts)) return
      saved.orders ??= []
      if (!validOrders(saved.orders)) return
      saved.rival ??= newRival()
      if (!validRival(saved.rival)) return
      saved.losses ??= {}
      if (!validLosses(saved.losses)) return
      saved.plans ??= {}
      if (!validPlans(saved.plans)) return
      if (saved.version < 7) saved.command = newCommand()
      else {
        upgradeCommand(saved.command)
        if (!validCommand(saved.command)) return
      }
      if (saved.version < 6) saved.war = newWar(saved.day)
      // The previous release recorded captures newest first and paid the bonus immediately.
      if (saved.version === 1) {
        const g: Campaign = {
          ...saved,
          version: 8,
          alliance: -1,
          finale: '',
          frontier: newFrontier(saved.day),
          roster: newRoster(),
          fleet: [],
          patrols: 0,
        }
        for (const entry of [...g.log].reverse()) {
          const match = /^Day [0-9]+  \/  (.+) captured\. \+250 CR salvage\.$/.exec(entry)
          const model = match && byName(match[1])
          if (model) commission(g, model, 0.75)
        }
        return g
      }
      if (
        Number.isSafeInteger(saved.patrols) &&
        saved.patrols >= 0 &&
        Array.isArray(saved.fleet) &&
        saved.fleet.every(
          (s: Escort, i: number) =>
            s &&
            s.id === i + 1 &&
            Object.hasOwn(classes, s.model) &&
            Number.isInteger(s.hp) &&
            s.hp >= 0 &&
            s.hp <= classes[s.model].max &&
            typeof s.active === 'boolean' &&
            (!s.active || s.hp > 0) &&
            Number.isSafeInteger(s.sorties) &&
            s.sorties >= 0,
        ) &&
        saved.fleet.filter((s: Escort) => s.active).length <= limit
      ) {
        if (saved.version === 2)
          return {
            ...saved,
            version: 8,
            alliance: -1,
            finale: '',
            frontier: newFrontier(saved.day),
            roster: newRoster(),
          }
        migrateRoster(saved.roster)
        if (validRoster(saved.roster)) {
          if (saved.version === 3)
            return { ...saved, version: 8, alliance: -1, finale: '', frontier: newFrontier(saved.day) }
          // The old campaign's war doesn't run in the new one, so its dates never move on.
          // Left alone they'd run out on day four, and take the save with them.
          if (saved.tale) {
            saved.frontier = newFrontier(saved.day)
            saved.war = newWar(saved.day)
          }
          if (
            validFrontier(saved.frontier, saved.day) &&
            validWar(saved.war, saved.day, saved.frontier.standing)
          ) {
            if (saved.version === 4) return { ...saved, version: 8, alliance: -1, finale: '' }
            if (
              [-1, 0, 1, 2].includes(saved.alliance) &&
              finales.includes(saved.finale) &&
              (!saved.finale || (saved.alliance >= 0 && saved.completed.includes('dawn'))) &&
              (!saved.completed.includes('dawn') || saved.alliance >= 0)
            )
              return { ...saved, version: 8 }
          }
        }
      }
    }
  } catch {
    // Invalid JSON, start with an intact campaign.
  }
  return undefined
}
