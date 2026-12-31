import { maxHull, restoreHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { act, jobs, sideJob, type Tale } from './tale.ts'
import { equip, equipment, item, kit, type Slot } from './roster.ts'
import { ahead, drawn, jobAt, missionAt, worlds } from './starmap.ts'

// Getting about, and what there is to buy. She flies straight to wherever you send her. Everything's sold aboard, on
// the page of whoever or whatever it's for, and there's more of it every act.

// What there is for the squad, by act.
const shelves = [[item.shotgun, 1, item.long, item.rivet], [item.rotary, 3, item.shield, item.cloak, item.marine], [6, item.shell, item.hook]]
export const stock = (t: Tale) => shelves.slice(0, act(t)).flat()
// The ones that turned up this act.
export const fresh = (t: Tale) => shelves[act(t) - 1] ?? []
export const priceOf = (n: number) => kit[n].cost
export function wear(g: Campaign, id: number, n: number, slot: Slot) {
  if (!equipment[slot].includes(n) || (!g.roster.members[id]?.owned.includes(n) && !stock(g.tale!).includes(n))) return
  equip(g, id, n, slot, priceOf(n))
}
// Three systems, three levels each, and one more level of each to be had every act.
export const top = 3
export const partPrice = (g: Campaign, key: Upgrade) => Math.round((upgrades[key][2] * (1 + g.level[key] / 2)) / 10) * 10
export const partReady = (g: Campaign, key: Upgrade) => g.level[key] < Math.min(top, act(g.tale!))
export function fitPart(g: Campaign, key: Upgrade) {
  const price = Object.hasOwn(upgrades, key) ? partPrice(g, key) : Infinity
  if (!partReady(g, key) || price > g.credits) return false
  g.credits -= price
  g.level[key]++
  if (key === 'armor') g.hull += 30
  return true
}
export const mendPrice = 3
// As much of it as you can pay for.
export const mendable = (g: Campaign) => Math.min(maxHull(g) - g.hull, Math.floor(g.credits / mendPrice))
export function mend(g: Campaign) {
  const n = mendable(g)
  if (n <= 0) return 0
  restoreHull(g, n)
  g.credits -= n * mendPrice
  return n
}

// After Mission 6 there's nothing left at Halfway to dock at.
export const lost = (t: Tale, id: string) => id === 'halfway' && (t.mission > 6 || (t.mission === 6 && t.step === 'home'))
// Where the story's going next, or where it is now.
export const goal = (t: Tale) => t.founding ? ['virilon', 'emberley', 'emberley', 'reach'][t.founding.leg] : missionAt[ahead(t)]
export const workAt = (g: Campaign, id: string) => jobs(g).filter((j) => jobAt[j.id] === id)
export const isHere = (t: Tale, id: string) => !!sideJob(id) && jobAt[id] === t.at

// You can go where you like between missions, until you're inside the Harvester.
export const free = (t: Tale) => t.founding ? t.founding.leg === 1 || t.founding.leg === 3 : t.step === 'home' && !t.news && t.mission < 11
// Where she's flying, for the map to draw. It stops half way if somebody's in the way.
export type Flight = { way: [from: string, to: string]; from: number; to: number }
// Nothing's written down until she lands, so closing the game on the way leaves her where she was.
export function depart(g: Campaign, to: string): Flight | undefined {
  const t = g.tale!
  if (!free(t) || to === t.at || !Object.hasOwn(worlds, to) || !drawn(t).includes(to) || (t.founding && to !== goal(t))) return
  return { way: [t.at, to], from: 0, to: t.founding?.leg === 1 ? 0.5 : 1 }
}
export function arrive(g: Campaign, f: Flight) {
  if (f.to === 1) g.tale!.at = f.way[1]
}
