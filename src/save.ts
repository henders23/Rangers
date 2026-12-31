import { readScars } from './duel/hull.ts'
import { newRival, validRival } from './rival.ts'
import { raidKeys, rebuild } from './operations.ts'
import { boarders, upgradeTale, validTale } from './tale.ts'
import { newQuarters, validQuarters } from './quarters.ts'
import { validSurvey } from './survey.ts'
import { validPlans } from './council.ts'
import { newContacts, validContacts } from './contacts.ts'
import { validCommand, validOrders } from './command.ts'
import { newConduct, validConduct } from './conduct.ts'
import { newWar } from './war.ts'
import { newFrontier } from './frontier.ts'
import { migrateRoster, validRoster } from './roster.ts'
import { classes, limit, type Escort } from './fleet.ts'
import { type Campaign, ports, validLosses } from './campaign.ts'

export function decodeCheckpoint(raw: string | null): Campaign | undefined {
  try {
    const saved = JSON.parse(raw || 'null')
    if (
      saved?.version === 8 && saved.tale &&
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
      // The guns and gadgets you could once fit to her aren't sold any more, so here's the money.
      const fitted = saved.tale?.watch as { goods?: unknown; upgrades?: unknown } | undefined
      for (const list of [fitted?.goods, fitted?.upgrades]) if (Array.isArray(list)) saved.credits += 300 * Math.min(20, list.filter((n) => n !== 0 || list === fitted?.upgrades).length)
      upgradeTale(saved.tale)
      if (!validTale(saved.tale)) return
      saved.quarters ??= newQuarters()
      if (!validQuarters(saved.quarters)) return
      saved.strikes ??= { sabotage: 0, hunt: 0, hostage: 0 }
      if (!raidKeys.every((raid) => Number.isSafeInteger(saved.strikes[raid]) && saved.strikes[raid] >= 0 && saved.strikes[raid] <= saved.day + rebuild)) return
      if (!validSurvey(saved.survey)) return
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
      if (!validCommand(saved.command)) return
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
        // Somebody from part way through the longer opening has more of a crew now than they had then.
        if (saved.tale.founding && Array.isArray(saved.roster.slots)) for (const id of boarders(saved.tale)) {
          if (saved.roster.members?.[id]) saved.roster.members[id].hired = true
          if (saved.roster.slots.length < 3 && !saved.roster.slots.includes(id)) saved.roster.slots.push(id)
        }
        saved.credits += migrateRoster(saved.roster, !!saved.tale.founding)
        if (validRoster(saved.roster, saved.tale.founding && boarders(saved.tale), saved.tale.lost)) {
          // No war runs in this story, so its dates never move on.
          // Left alone they'd run out on day four, and take the save with them.
          saved.frontier = newFrontier(saved.day)
          saved.war = newWar(saved.day)
          return saved
        }
      }
    }
  } catch {
    // Invalid JSON, start with an intact campaign.
  }
  return undefined
}
