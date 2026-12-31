import { refuses } from './crane.ts'
import { warned } from './dovi.ts'
import { closeQuarrel } from './quarrel.ts'
import { maxHull, type Campaign } from './campaign.ts'
import { mountOf } from './refit.ts'
import { ink, rigCost, rigs } from './watch.ts'
import { profiles } from './roster.ts'
import { portrait } from './pages.ts'
import { decide } from './tale.ts'
import { affords, callerOf, calls, ringing } from './strangers.ts'

// Somebody who's been stopped on the way doesn't get rung up as well. The call comes next time.
export function arrive(g: Campaign, quiet = false) {
  const m = g.tale!.watch
  if (!m || m.pending >= 0) return
  m.visits++
  if (m.visits % 2 === 0 && m.upgrades.includes(2)) g.tale!.fuel = Math.min(12, g.tale!.fuel + 1)
  const who = quiet ? undefined : ringing(g)
  if (who) m.pending = calls[who].n
}
export function answer(g: Campaign, help: boolean) {
  const t = g.tale!, m = t.watch!, who = callerOf(m.pending)
  if (!who) return
  const c = calls[who]
  if (help && !affords(g, c)) return
  if (help) {
    t.fuel -= c.cost.fuel ?? 0
    g.credits -= c.cost.credits ?? 0
    g.hull -= c.cost.hull ?? 0
    if (who === 'tug') m.favour = true
  }
  m.strangers = { ...m.strangers, [who]: { did: help, at: t.mission, lost: t.lost.length } }
  ink(g, c.picture, c.title, (help ? c.yes : c.no).after)
  m.seen.push(m.pending)
  m.pending = -1
}
export const upgrades = [
  ['Feed belt', 'One extra missile each battle.'],
  ['Field clinic', 'An extra dressing on every sortie.'],
  ['Fuel scoop', 'Recover a unit of fuel every second arrival.'],
  ['Scrap press', 'Recover 50 CR after a successful side job.'],
]
export function outfit(g: Campaign, cmd: string, i: number, price = rigCost(i)) {
  const t = g.tale!,
    m = t.watch!
  if (cmd === 'rig' && rigs[i]) {
    if (!m.goods.includes(i)) {
      if (g.credits < price) return
      g.credits -= price
      m.goods.push(i)
      ink(g, 'controls', rigs[i][0], 'Munoz found a place for it. Someone has lost a bunk.')
    }
    if (Object.hasOwn(mountOf, i)) m.guns[mountOf[i]] = i
    else m.rig = i
  }
  // Back to the gun she came with.
  if (cmd === 'stock' && i in m.guns) m.guns[i] = 0
  if (cmd === 'build' && upgrades[i] && !m.upgrades.includes(i) && g.credits >= 250) {
    g.credits -= 250
    m.upgrades.push(i)
    ink(g, 'kestrel-hull', upgrades[i][0], upgrades[i][1])
  }
  if (cmd === 'deal' && !refuses(g) && m.clashes >= 4 && !m.truce && g.credits >= 450) {
    m.truce = true
    g.credits -= 450
    ink(g, 'invoices', 'Account settled', 'The Adjuster stamped the file CLOSED. Then she asked if we were hiring.')
  }
  if (cmd === 'ransom' && m.prisoner >= 0 && g.credits >= 200) {
    g.credits -= 200
    release(g)
  }
}
export function release(g: Campaign) {
  const m = g.tale!.watch!,
    id = m.prisoner
  if (id < 0) return
  ink(g, portrait(id)!, profiles[id].name + ' came home', 'Nobody asked what happened inside. Somebody had kept a plate warm.')
  g.roster.members[id].returns = 0
  closeQuarrel(g, 'fetched')
  m.prisoner = -1
  m.rescues++
}
export const doors = [
  ['Sickbay', 4, 30],
  ['Forward bunks', 3, 15],
  ['Radio room', 2, 5],
] as const
export const boats = [
  ['Clinic launch', 'An extra dressing on future sorties.'],
  ['Ordnance lighter', 'One extra emergency order in every ship battle.'],
  ['Signal boat', 'Three rounds of delay when calling Kestrel inside the Harvester.'],
]
// A blast travels along the wreck. The exposed compartment changes every thirty seconds.
// Waiting for it to pass can save the plating, but the radio room shears off after the second docking.
export function redline(g: Campaign, i: number) {
  const m = g.tale!.watch!,
    turn = m.rescuedBy.length
  const exposed = (m.seed + turn) % 3 === i
  const gone = i === 2 && turn >= 2 && !m.rescuedBy.includes(2)
  const cost = doors[i][2] + (exposed ? 10 : 0)
  return { exposed, gone, cost, closed: gone || m.rescuedBy.includes(i) }
}
export function rescue(g: Campaign, i: number) {
  const t = g.tale!,
    m = t.watch!
  if (t.mission !== 2 || t.step !== 'offer') return
  if (i === 3 && m.rescued > 0) {
    const hull = g.hull
    decide(g, 'stayed')
    g.hull = t.news!.hull = hull
    ink(g, m.rescued === 9 ? 'nine-out' : 'scene-rescue', 'Ninety seconds', m.rescued + ' of nine made it through the airlock.')
    return
  }
  if (!doors[i] || redline(g, i).closed) return
  const [name, n] = doors[i],
    { cost } = redline(g, i)
  m.rescued += n
  m.rescuedBy.push(i)
  g.hull = Math.max(1, g.hull - cost)
  ink(
    g,
    'scene-frigate',
    name,
    n +
      ' aboard. ' +
      (m.rescuedBy.length === 1 ? 'Sarro was first through. He held the hatch for the others.' : 'Kestrel took another hit.'),
  )
}
export function escort(g: Campaign, i: number) {
  const t = g.tale!,
    m = t.watch!
  if (t.mission !== 6 || t.step !== 'home' || !boats[i] || m.boats.includes(i) || m.boats.length >= 2) return
  m.boats.push(i)
  ink(g, 'halfway-gone', boats[i][0], boats[i][1])
  // With a bit of warning, the third one had time to start her engines.
  const other = [0, 1, 2].find((n) => !m.boats.includes(n))
  if (m.boats.length < 2 || other === undefined || !warned(t)) return
  m.boats.push(other)
  ink(g, 'halfway-gone', boats[other][0] + ', on her own', 'She’d heard the bell, and had her engines warm. ' + boats[other][1])
}
