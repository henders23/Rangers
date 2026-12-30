import { raiderHail } from './standing.ts'
import { maxHull, restoreHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { equip, equipment, item, kit, type Slot } from './roster.ts'
import { capacitor, jets, mountOf, pointDefence } from './refit.ts'
import { rigCost } from './watch.ts'
import { outfit } from './crossings.ts'
import { courier } from './crane.ts'
import { fitShip, jobs, refit, sideJob, type Tale } from './tale.ts'
import { due } from './stops.ts'
import { rushed, silent } from './hollis.ts'
import { decoyed } from './strangers.ts'
import { ahead, drawn, jobAt, missionAt, routes, worlds } from './starmap.ts'

// Getting about. A lane costs one fuel. Some lanes have raiders on them, and there's often a longer way round.
export const tank = 12
export const toll = 120
// What each port sells, and for how much. There's a shop at every one of them with the everyday things in it, and
// some have a lot more. The further out it is, the less it charges. Anybody with fuel can patch a hull.
type Port = { sells: string; fuel: number; items: number[]; rigs: number[]; cut?: number; parts?: number; mend?: number }
const everyday = [item.shotgun, 2, item.bayonet, 1, item.smoke, item.shock], standard = [1, 9, capacitor]
const guns = [item.shotgun, item.long, item.carbine, item.rotary, item.rivet, item.repeater, 2, 4, 5, item.grip, item.bayonet]
const suits = [1, 3, 6, item.cloak, item.harness, item.bandolier, item.shield]
const nades = equipment.nade.filter(Boolean), cannons = Object.keys(mountOf).map(Number), spare = [2, 3, 4, 5, capacitor, jets, pointDefence]
const shop = (sells: string, items: number[] = [], units: number[] = [], more: Partial<Port> = {}): Port =>
  ({ sells, fuel: 30, items: [...new Set([...everyday, ...items])], rigs: [...new Set([...standard, ...units])], ...more })
const ports: Record<string, Port> = {
  halfway: shop('Cheap fuel', [item.carbine, 3, item.harness, item.gas], [3, 10], { fuel: 20 }),
  virilon: shop('Ship guns', [item.rivet], cannons),
  greave: shop('Cheap ship parts', [item.repeater], [...spare, 6, 7], { parts: 0.7 }),
  lane: shop('Guns', guns, [8, 13]),
  dunmore: shop('Cheap guns', [...guns, item.marine, item.charge], [6, 10], { cut: 0.7 }),
  ring: shop('Armour', suits, [pointDefence]),
  palisade: shop('Armour', [...suits, item.shell, item.hook], [14]),
  drift: shop('Cheap armour', [...suits, item.shell, item.hook], [2, 14], { cut: 0.7 }),
  coldharbour: shop('Cheap repairs', [item.long, 6], [3, jets, pointDefence], { mend: 2 }),
  tollgate: shop('Grenades', [...nades, item.bandolier], [11, 12]),
  lowtide: shop('Medical kit', [item.harness, item.gas, 3], [4, 5, jets]),
  marrow: shop('Fuel', [item.long, item.cloak, item.grip], [13, 2]),
  // By then the whole fleet's parked outside, with its shops open.
  heart: shop('Everything, off the fleet', kit.map((_, n) => n).filter(Boolean), [...cannons, ...spare], { fuel: 20 }),
}
// After Mission 6 there's nothing left at Halfway to dock at, and everybody else puts their prices up.
export const lost = (t: Tale, id: string) => id === 'halfway' && (t.mission > 6 || (t.mission === 6 && t.step === 'home'))
export function port(t: Tale, id = t.at): Port | undefined {
  const p = lost(t, id) ? undefined : ports[id]
  return p && lost(t, 'halfway') ? { ...p, fuel: p.fuel + 10 } : p
}
export const docks = Object.keys(ports)
const tidy = (n: number) => Math.round(n / 10) * 10
// What there is for the squad where you are, and what it costs here.
// Before Mission 1 it comes from the crew: Teller's plating, and Dutch's armoury.
export const stock = (t: Tale) => t.founding ? [...(t.founding.stage > 2 ? [1] : []), ...(t.founding.contract ? [2] : [])] : port(t)?.items ?? []
export const priceOf = (t: Tale, item: number, id = t.at) => tidy(kit[item].cost * (port(t, id)?.cut ?? 1))
export const partPrice = (g: Campaign, key: Upgrade, id = g.tale!.at) => tidy(refit(g, key) * (port(g.tale!, id)?.parts ?? 1))
// Anything they own goes on anywhere. Anything else has to be for sale here.
export function wear(g: Campaign, id: number, item: number, slot: Slot) {
  const t = g.tale!
  if (!equipment[slot].includes(item) || (!g.roster.members[id]?.owned.includes(item) && !stock(t).includes(item))) return
  equip(g, id, item, slot, priceOf(t, item))
}
// And the same for what goes on the ship.
export const rigsHere = (t: Tale, id = t.at) => port(t, id)?.rigs ?? []
export const rigPrice = (t: Tale, i: number, id = t.at) => tidy(rigCost(i) * (port(t, id)?.parts ?? 1))
export function fitRig(g: Campaign, i: number) {
  const t = g.tale!
  if (t.watch!.goods.includes(i) || rigsHere(t).includes(i)) outfit(g, 'rig', i, rigPrice(t, i))
}
export const fitPart = (g: Campaign, key: Upgrade) => !!port(g.tale!) && Object.hasOwn(upgrades, key) && fitShip(g, key, partPrice(g, key))
export function refuel(g: Campaign, want: number) {
  const t = g.tale!, price = port(t)?.fuel
  if (!price || t.trip) return 0
  const n = Math.max(0, Math.min(Math.floor(want), tank - t.fuel, Math.floor(g.credits / price))) || 0
  t.fuel += n
  g.credits -= n * price
  return n
}
// Munoz has always got a few plates put by for the middle of a mission.
export const mendPrice = (t: Tale, id = t.at) => (id === t.at && rushed(t) ? 0 : id !== t.at || t.step === 'home' ? (port(t, id) ? port(t, id)!.mend ?? 3 : 0) : 3)
export function mend(g: Campaign) {
  const price = mendPrice(g.tale!)
  if (!price) return 0
  const n = Math.min(maxHull(g) - g.hull, Math.floor(g.credits / price))
  restoreHull(g, n)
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
  return !decoyed(t) && watched.findLast(([from]) => t.mission >= from)![1].some((pair) => pair.includes(a) && pair.includes(b))
}
// The ones you've been told about, which is all of them for as long as Hollis is on the radio.
export const marked = (t: Tale, a: string, b: string) => !silent(t) && risky(t, a, b)
// One of them near here, for her to read out.
export function reported(t: Tale): [string, string] | undefined {
  const known = drawn(t), red = routes.filter(([a, b]) => known.includes(a) && known.includes(b) && risky(t, a, b))
  const lane = red.find((r) => r.includes(t.at)) ?? red.find((r) => r.some((id) => routes.some((x) => x.includes(id) && x.includes(t.at)))) ?? red[0]
  return lane && [worlds[lane[0]].name.replace(/^The /, 'the '), worlds[lane[1]].name.replace(/^The /, 'the ')]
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
  const quick = course(t, t.at, to)
  // Nobody's said there's anything wrong with it.
  if (quick && silent(t)) return [{ ...quick, risk: 0 }]
  const calm = quick?.risk ? course(t, t.at, to, true) : undefined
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
// Where she's flying, for the map to draw. The whole trip's worked out when she leaves, and paid for a lane at
// a time. It starts or stops half way along a lane if somebody's on it.
export type Flight = {
  way: string[]
  from: number
  to: number
  // Where she was going after that, if somebody's about to stop her.
  rest: string[]
  // Which of the stops it is, when it isn't raiders.
  stop?: string
  // She's already been stopped once, so nobody else rings when she gets there.
  quiet?: boolean
  // How many lanes have been paid for.
  paid: number
}
function plan(g: Campaign, way: string[], from: number, stop?: { id: string; at: number }): Flight {
  const t = g.tale!
  let met = t.met
  for (let i = 0; i < way.length - 1; i++) {
    // There's somebody on the first bad lane you try, and on every other one after that.
    if ((i || !from) && risky(t, way[i], way[i + 1]) && met++ % 2 === 0) return { way: way.slice(0, i + 2), from, to: 0.5, rest: way.slice(i + 2), paid: 0 }
  }
  // Raiders are enough for one trip.
  if (stop) return { way: way.slice(0, stop.at + 1), from, to: 1, rest: way.slice(stop.at + 1), stop: stop.id, paid: 0 }
  return { way, from, to: 1, rest: [], paid: 0 }
}
// Pay for everything up to this lane. It's paid for as she starts down it, so closing the game doesn't get
// you out of anything.
export function pay(g: Campaign, f: Flight, lane: number) {
  const t = g.tale!
  while (f.paid <= lane && f.paid < f.way.length - 1) {
    const i = f.paid++, [a, b] = [f.way[i], f.way[i + 1]], ends = i === f.way.length - 2
    if (i || !f.from) {
      t.fuel--
      if (risky(t, a, b)) t.met++
    }
    if (ends && f.to < 1) {
      t.trip = [a, b, ...f.rest]
      return
    }
    t.at = b
    if (ends && f.stop) {
      t.trip = [b, ...f.rest]
      t.stop = f.stop
      t.stopped = [...(t.stopped ?? []), f.stop]
    }
  }
}
export const arriveNow = (g: Campaign, f: Flight) => pay(g, f, f.way.length)
// The next world she comes to, and whether that's somewhere she wasn't going to stop.
export const nextUp = (f: Flight, lane: number) => f.way[Math.min(lane + 1, f.way.length - 1)]
export const passing = (f: Flight, lane: number) => lane < f.way.length - 2 || f.rest.length > 0
// Change your mind. She'll stop at the next world and keep the rest of the fuel, unless there's somebody in between.
export function putIn(g: Campaign, f: Flight, lane: number) {
  const t = g.tale!
  if (!passing(f, lane)) return false
  pay(g, f, lane)
  if (lane < f.way.length - 2) {
    f.way = f.way.slice(0, lane + 2)
    f.to = 1
  } else if (f.to < 1) t.trip = f.way.slice(-2)
  else {
    // She was going to be stopped there anyway. It keeps.
    delete t.trip
    t.stopped = t.stopped?.filter((id) => id !== t.stop)
    delete t.stop
  }
  f.rest = []
  delete f.stop
  return true
}
export function depart(g: Campaign, to: string, n = 0): Flight | undefined {
  const t = g.tale!, c = Object.hasOwn(worlds, to) && to !== t.at ? courses(t, to)[n] : undefined
  if (!free(t) || !c || cost(c) > t.fuel) return
  const f = plan(g, c.way, 0, due(g, cost(c)))
  // A trip with raiders on it doesn't count, so whoever was going to stop you is still going to.
  if (cost(c) > 1 && f.to === 1) t.hauls = (t.hauls ?? 0) + 1
  pay(g, f, 0)
  return f
}
// The rest of the way, once whoever stopped you has been dealt with.
export function carryOn(g: Campaign): Flight | undefined {
  const t = g.tale!, way = t.trip
  if (!way || t.news) return
  const f = plan(g, way, t.stop ? 0 : 0.5)
  if (t.stop) f.quiet = true
  delete t.trip
  delete t.stop
  pay(g, f, 0)
  return f
}
// Or stay where they stopped you.
export function stayPut(g: Campaign) {
  const t = g.tale!
  if (!t.stop) return false
  delete t.trip
  delete t.stop
  return true
}
// Running burns one more fuel, so there has to be one over once you've got there.
export const canRun = (t: Tale) => !!t.trip && !t.stop && t.fuel > t.trip.length - 2
export function slip(g: Campaign, how: string) {
  const t = g.tale!
  if (!t.trip || t.stop || t.news) return false
  if (how === 'pass' && raiderHail(t)) {
    t.heard.push('lane.grace')
    g.log.unshift('A raider recognised the Coyotes and waved us through without a toll.')
  } else if (how === 'pay' && g.credits >= toll) g.credits -= toll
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
