import { ports } from './frontier.ts'
import type { Campaign, Mission } from './campaign.ts'

export const classes = {
  escort: { name: 'Escort', role: 'Patrol frigate', max: 75, damage: 8, interval: 3.5, armor: 3 },
  machine: { name: 'Warden', role: 'Machine bulwark', max: 85, damage: 7, interval: 4, armor: 5 },
  alien: { name: 'Veyri Lance', role: 'Veyri striker', max: 70, damage: 11, interval: 4, armor: 2 },
  raider: { name: 'Corsair', role: 'Fast raider', max: 70, damage: 6, interval: 2.5, armor: 1 },
}
export type Prize = keyof typeof classes
export const limit = 2
// What a borrowed ship can take.
export const allyHull = 95
export const repairRate = 3
export type Escort = {
  model: Prize
  id: number
  hp: number
  active: boolean
  sorties: number
}
export const callSign = (ship: Escort) => classes[ship.model].name + ' ' + String(ship.id).padStart(2, '0')
export const deployed = (g: Campaign) => g.fleet.filter((ship) => ship.active && ship.hp > 0)
export const byName = (name: string) =>
  (Object.keys(classes) as Prize[]).find((k) => classes[k].name === name)
export function commission(g: Campaign, model: Prize, fraction: number) {
  const hp = Math.max(1, Math.round(classes[model].max * Math.min(1, fraction)))
  const ship = { model, id: g.fleet.length + 1, hp, active: deployed(g).length < limit, sorties: 0 }
  g.fleet.push(ship)
  return ship
}
export function toggleEscort(g: Campaign, index: number) {
  const s = g.fleet[index]
  if (!s || !s.hp || (!s.active && deployed(g).length >= limit)) return
  s.active = !s.active
}
export function repairBill(g: Campaign, ship: Escort) {
  return Math.min(classes[ship.model].max - ship.hp, Math.floor(g.credits / repairRate)) * repairRate
}
export function repairEscort(g: Campaign, index: number) {
  const ship = g.fleet[index]
  if (!ship) return
  const cost = repairBill(g, ship)
  if (cost <= 0) return
  ship.hp += cost / repairRate
  g.credits -= cost
  g.log.unshift('Day ' + g.day + '  /  ' + callSign(ship) + ' repaired. −' + cost + ' CR.')
}

// Battles operate on copies. Commit wear on the return to port, even after withdrawal.
export function recover(g: Campaign, flight: Escort[]) {
  for (const fought of flight) {
    const ship = g.fleet.find((s) => s.id === fought.id)
    if (!ship) continue
    ship.sorties++
    ship.hp = fought.hp
    if (!ship.hp) ship.active = false
  }
}

// A rotating contract is available even when the player has finished the story.
export function patrol(g: Campaign): Mission {
  const pairs: Prize[][] = [
    ['alien', 'raider'],
    ['machine', 'alien'],
    ['raider', 'machine'],
  ]
  const enemies = pairs[g.patrols % pairs.length]
  return {
    id: 'patrol-' + g.patrols,
    port: g.port,
    story: 0,
    reward: 480,
    enemies,
    title: 'Frontier Patrol',
    location: ports[g.port] + ' approach',
    briefing:
      'A ' +
      classes[enemies[0]].name +
      ' and a ' +
      classes[enemies[1]].name +
      ' are working the approach, stopping civilian ships and leaving them open to space. Stop them. You can bring one back intact, if you’re feeling thrifty.',
    report: 'Traffic’s moving. They’ve started waving again, the brave ones. Fleet command has the next patrol.',
  }
}
