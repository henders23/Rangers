import { maxHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { equip, equipment, kit } from './roster.ts'
import { courier } from './crane.ts'
import { fitShip, jobs, refit, sideJob, type Tale } from './tale.ts'
import { ahead, drawn, jobAt, missionAt, routes, worlds } from './starmap.ts'

// Getting about. A lane costs one fuel. Some lanes have raiders on them, and there's often a longer way round.
export const tank = 12
export const toll = 120
const guns = [2, 5, 4], suits = [1, 3, 6]
// What each port sells, and for how much. The further out it is, the less it charges. Anybody with fuel can patch a hull.
type Port = { sells: string; fuel: number; items?: number[]; cut?: number; parts?: number; mend?: number }
const ports: Record<string, Port> = {
  halfway: { sells: 'Cheap fuel', fuel: 20 },
  virilon: { sells: 'Ship parts', fuel: 30, parts: 1 },
  greave: { sells: 'Cheap ship parts', fuel: 30, parts: 0.7 },
  lane: { sells: 'Guns', fuel: 30, items: guns },
  dunmore: { sells: 'Cheap guns', fuel: 30, items: guns, cut: 0.7 },
  ring: { sells: 'Armour', fuel: 30, items: suits },
  palisade: { sells: 'Armour', fuel: 30, items: suits },
  drift: { sells: 'Cheap armour', fuel: 30, items: suits, cut: 0.7 },
  coldharbour: { sells: 'Cheap repairs', fuel: 30, mend: 2 },
  tollgate: { sells: 'Fuel', fuel: 30 },
  lowtide: { sells: 'Fuel', fuel: 30 },
  marrow: { sells: 'Fuel', fuel: 30 },
  // By then the whole fleet's parked outside, with its shops open.
  heart: { sells: 'Everything, off the fleet', fuel: 20, items: [...suits, ...guns], parts: 1 },
}
// After Mission 6 there's nothing left at Halfway to dock at, and everybody else puts their prices up.
export const lost = (t: Tale, id: string) => id === 'halfway' && (t.mission > 6 || (t.mission === 6 && t.step === 'home'))
export function port(t: Tale, id = t.at): Port | undefined {
  const p = lost(t, id) ? undefined : ports[id]
  return p && lost(t, 'halfway') ? { ...p, fuel: p.fuel + 10 } : p
}
const tidy = (n: number) => Math.round(n / 10) * 10
// What there is for the squad where you are, and what it costs here.
export const stock = (t: Tale) => port(t)?.items ?? []
export const priceOf = (t: Tale, item: number, id = t.at) => tidy(kit[item].cost * (port(t, id)?.cut ?? 1))
export const partPrice = (g: Campaign, key: Upgrade, id = g.tale!.at) => tidy(refit(g, key) * (port(g.tale!, id)?.parts ?? 1))
// Anything they own goes on anywhere. Anything else has to be for sale here.
export function wear(g: Campaign, id: number, item: number, slot: 'gear' | 'weapon') {
  const t = g.tale!
  if (!equipment[slot].includes(item) || (!g.roster.members[id]?.owned.includes(item) && !stock(t).includes(item))) return
  equip(g, id, item, slot, priceOf(t, item))
}
export const fitPart = (g: Campaign, key: Upgrade) => !!port(g.tale!)?.parts && Object.hasOwn(upgrades, key) && fitShip(g, key, partPrice(g, key))
export function refuel(g: Campaign, want: number) {
  const t = g.tale!, price = port(t)?.fuel
  if (!price || t.trip) return 0
  const n = Math.max(0, Math.min(Math.floor(want), tank - t.fuel, Math.floor(g.credits / price))) || 0
  t.fuel += n
  g.credits -= n * price
  return n
}
// Munoz has always got a few plates put by for the middle of a mission.
export const mendPrice = (t: Tale, id = t.at) => (id !== t.at || t.step === 'home' ? (port(t, id) ? port(t, id)!.mend ?? 3 : 0) : 3)
export function mend(g: Campaign) {
  const price = mendPrice(g.tale!)
  if (!price) return 0
  const n = Math.min(maxHull(g) - g.hull, Math.floor(g.credits / price))
  g.hull += n
  g.credits -= n * price
  return n
}

// Lanes with somebody on them. They move about as the story does.
const lanes = (list: string) => list.split(' ').map((pair) => pair.split('-'))
const watched: [from: number, lanes: string[][]][] = [
  [1, lanes('reach-emberley palisade-redline ridge-anchor lowtide-tannery halfway-lane')],
  [4, lanes('halfway-lane reach-emberley palisade-redline ridge-anchor anchor-greave sump-dunmore tannery-lowtide')],
  [6, lanes('lane-anchor anchor-tollgate lowtide-palisade ridge-verdigris coldharbour-marrow reach-ring virilon-foxglove')],
  [9, lanes('drift-heart lane-anchor lowtide-palisade ridge-verdigris reach-ring virilon-foxglove')],
]
export function risky(t: Tale, a: string, b: string) {
  return watched.findLast(([from]) => t.mission >= from)![1].some((pair) => pair.includes(a) && pair.includes(b))
}
export type Course = { way: string[]; risk: number }
export const cost = (c: Course) => c.way.length - 1
// The fewest lanes there, and of those the one with the least trouble on it.
export function course(t: Tale, from: string, to: string, safe = false): Course | undefined {
  const known = drawn(t), seen = new Set([from])
  let level = new Map<string, Course>([[from, { way: [from], risk: 0 }]])
  while (level.size && !level.has(to)) {
    const next = new Map<string, Course>()
    for (const [here, { way, risk }] of level) for (const [a, b] of routes) {
      const id = a === here ? b : b === here ? a : ''
      if (!id || seen.has(id) || !known.includes(id) || (safe && risky(t, a, b))) continue
      const more = risk + Number(risky(t, a, b))
      if ((next.get(id)?.risk ?? Infinity) > more) next.set(id, { way: [...way, id], risk: more })
    }
    for (const id of next.keys()) seen.add(id)
    level = next
  }
  return level.get(to)
}
// The short way, and a longer one with nobody on it if the short one's got trouble.
export function courses(t: Tale, to: string): Course[] {
  const quick = course(t, t.at, to), calm = quick?.risk ? course(t, t.at, to, true) : undefined
  return [quick, calm].filter((c): c is Course => !!c)
}
const near = (t: Tale, from: string, ids: string[]) => ids.map((id) => course(t, from, id)).filter((c): c is Course => !!c).sort((a, b) => cost(a) - cost(b))[0]
export const nearestFuel = (t: Tale, from = t.at) => near(t, from, drawn(t).filter((id) => port(t, id)))
// Where there's work, the story first.
export const goal = (t: Tale) => missionAt[ahead(t)]
export const workAt = (g: Campaign, id: string) => jobs(g).filter((j) => jobPlace(g.tale!, j.id) === id)
// The odd job for when you're broke turns up wherever you are, so nobody's ever stuck.
export const jobPlace = (t: Tale, id: string) => (id === 'tale-haul' || id === courier ? t.at : jobAt[id])
export const nearestWork = (g: Campaign, from: string) => near(g.tale!, from, [...new Set([goal(g.tale!), ...jobs(g).map((j) => jobPlace(g.tale!, j.id))])].filter((id) => id && id !== from))
export const isHere = (t: Tale, id: string) => !!sideJob(id) && jobPlace(t, id) === t.at

// You can go where you like between missions, until you're inside the Harvester.
export const free = (t: Tale) => t.step === 'home' && !t.news && !t.trip && t.mission < 11
// Where she flew, for the map to draw. It starts or stops half way along a lane if somebody's on it.
export type Flight = { way: string[]; from: number; to: number }
function press(g: Campaign, way: string[], from: number): Flight {
  const t = g.tale!, flown = [way[0]]
  delete t.trip
  for (let i = 0; i < way.length - 1; i++) {
    const [a, b] = [way[i], way[i + 1]]
    flown.push(b)
    if (i || !from) {
      t.fuel--
      // There's somebody on the first bad lane you try, and on every other one after that.
      if (risky(t, a, b) && t.met++ % 2 === 0) {
        t.trip = way.slice(i)
        return { way: flown, from, to: 0.5 }
      }
    }
    t.at = b
  }
  return { way: flown, from, to: 1 }
}
export function depart(g: Campaign, to: string, n = 0): Flight | undefined {
  const t = g.tale!, c = Object.hasOwn(worlds, to) && to !== t.at ? courses(t, to)[n] : undefined
  if (!free(t) || !c || cost(c) > t.fuel) return
  return press(g, c.way, 0)
}
// The rest of the way, once whoever stopped you has been dealt with.
export function carryOn(g: Campaign): Flight | undefined {
  const t = g.tale!
  if (t.trip && !t.news) return press(g, t.trip, 0.5)
}
// Running burns one more fuel, so there has to be one over once you've got there.
export const canRun = (t: Tale) => !!t.trip && t.fuel > t.trip.length - 2
export function slip(g: Campaign, how: string) {
  const t = g.tale!
  if (!t.trip || t.news) return false
  if (how === 'pay' && g.credits >= toll) g.credits -= toll
  else if (how === 'run' && canRun(t)) {
    t.fuel--
    g.hull = Math.max(1, g.hull - 15)
  } else return false
  return true
}
// Out of fuel, with nobody to sell you any.
export const towPrice = (g: Campaign) => Math.min(150, g.credits)
export const adrift = (t: Tale) => free(t) && !port(t) && cost(nearestFuel(t)) > t.fuel
export function tow(g: Campaign) {
  const t = g.tale!
  if (!adrift(t)) return false
  t.at = nearestFuel(t).way.at(-1)!
  g.credits -= towPrice(g)
  t.fuel = Math.max(1, t.fuel)
  return true
}
