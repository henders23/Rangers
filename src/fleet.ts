import type { Campaign } from './campaign.ts'

export const classes = {
  escort: { name: 'Escort', role: 'Patrol frigate', max: 75, damage: 1, interval: 7, armor: 3 },
  machine: { name: 'Warden', role: 'Machine bulwark', max: 85, damage: 1, interval: 8, armor: 5 },
  alien: { name: 'Veyri Lance', role: 'Veyri striker', max: 70, damage: 2, interval: 10, armor: 2 },
  raider: { name: 'Corsair', role: 'Fast raider', max: 70, damage: 1, interval: 5, armor: 1 },
}
export type Prize = keyof typeof classes
export const limit = 2
// What a borrowed ship can take.
export const allyHull = 8
export type Escort = {
  model: Prize
  id: number
  hp: number
  active: boolean
  sorties: number
}
export const callSign = (ship: Escort) => classes[ship.model].name + ' ' + String(ship.id).padStart(2, '0')
export const deployed = (g: Campaign) => g.fleet.filter((ship) => ship.active && ship.hp > 0)

