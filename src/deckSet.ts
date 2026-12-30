import { climbTurn, fieldCells, fieldHeight, fieldWidth, heightAt } from './battlefield.ts'
import { atRidge, lit, postLamps } from './ridge.ts'
import { countryOf, ferny, landmarks, type Country } from './country.ts'
import { bakeGlow, setSight, siteUniforms, type Lamp } from './deckLight.ts'
import { lampColor, type Dressing } from './kit.ts'
import { atDock, outage } from './dockside.ts'
import { atProw, holed } from './frigate.ts'
import { atSlip } from './slipway.ts'
import { atHall } from './drum.ts'
import { hearth, inDrum, isTrophy } from './warhall.ts'
import { atCity, grid, isFitting, plasterOf } from './tower.ts'
import { contained } from './freight.ts'
import { atMarket, isStall, ownSet } from './halfway.ts'
import { atHold } from './hold.ts'
import { awake, inYard, relays } from './hulk.ts'
import { candle, fuseBox, nextOut } from './lights.ts'
import { lampColour, lampSpots } from './lampposts.ts'
import { deckPlan, type StoryPlan } from './operations.ts'
import { noise } from './particles.ts'
import { tileX, tileZ } from './playback.ts'
import { distance, living, spotted, type Tactical } from './tactics.ts'
import { rolling } from './wagons.ts'
import { airless, atAsh, nextGone } from './air.ts'
import { isBurnt } from './ruin.ts'
import { atVow } from './order.ts'
import { isTimber, tree, yardLamps } from './palisade.ts'
import { atBrig, isGate } from './brig.ts'
import { isFixture, tubes } from './prison.ts'
import { atHeart, shutCells } from './silence.ts'
import { inGlass } from './harvester.ts'
import { atMoon } from './moon.ts'

// Which pieces of the kit go where. Rules live elsewhere: this only reads the deck and dresses it.
export type Style = { floor: number; wall: number; trim: number; lamp: number; tiles: string[]; odd: string[]; walls: string[]; caps: string[]; props: string[] }
const industrial = ['floor.quad', 'floor.plate', 'floor.long']
const styles: Record<string, Style> = {
  hangar: { floor: 0x8b8f8c, wall: 0x8f9a98, trim: 0xb8652c, lamp: 0xffb65a, tiles: industrial, odd: ['floor.vent', 'floor.hatch', 'floor.grate', 'floor.tread'], walls: ['wall.panel', 'wall.locker', 'wall.pipes', 'wall.lamp', 'wall.vent'], caps: ['cap.band', 'cap.duct'], props: ['prop.crate', 'prop.stack', 'prop.drums', 'prop.cart', 'prop.barrier', 'prop.engine'] },
  lab: { floor: 0x9fb0ab, wall: 0xb4c4bf, trim: 0x3f8f86, lamp: 0x7fe3c8, tiles: ['floor.tile', 'floor.plate', 'floor.tile'], odd: ['floor.vent', 'floor.grate', 'floor.hatch'], walls: ['wall.screen', 'wall.panel', 'wall.lamp', 'wall.vent'], caps: ['cap.plain', 'cap.tray'], props: ['prop.pod', 'prop.bench', 'prop.console', 'prop.server', 'prop.pod'] },
  wreck: { floor: 0x8a7a70, wall: 0x97705a, trim: 0x8a3e22, lamp: 0xff6a38, tiles: ['floor.plate', 'floor.quad', 'floor.tread'], odd: ['floor.grate', 'floor.cable', 'floor.hatch'], walls: ['wall.sheet', 'wall.pipes', 'wall.panel', 'wall.vent'], caps: ['cap.pipes', 'cap.plain', 'cap.tray'], props: ['prop.scrap', 'prop.crate', 'prop.drums', 'prop.engine', 'prop.scrap'] },
  station: { floor: 0x8d8a82, wall: 0xa89a82, trim: 0xb3742f, lamp: 0xffb566, tiles: ['floor.long', 'floor.tread', 'floor.quad'], odd: ['floor.grate', 'floor.vent', 'floor.cable'], walls: ['wall.pipes', 'wall.panel', 'wall.vent', 'wall.lamp', 'wall.locker'], caps: ['cap.duct', 'cap.plain'], props: ['prop.valve', 'prop.crate', 'prop.barrier', 'prop.stack', 'prop.cart', 'prop.drums'] },
  counting: { floor: 0x8b9a86, wall: 0x93a48c, trim: 0x6f7a4c, lamp: 0x9be08a, tiles: ['floor.tile', 'floor.tile', 'floor.quad'], odd: ['floor.vent', 'floor.hatch'], walls: ['wall.panel', 'wall.screen', 'wall.lamp', 'wall.locker'], caps: ['cap.tray', 'cap.plain'], props: ['prop.drawers', 'prop.drawers', 'prop.bench', 'prop.server'] },
  marigold: { floor: 0xa88460, wall: 0xb58a5c, trim: 0x8c4630, lamp: 0xffa648, tiles: ['floor.plank', 'floor.plank', 'floor.quad'], odd: ['floor.grate', 'floor.hatch', 'floor.cable'], walls: ['wall.sheet', 'wall.lamp', 'wall.pipes', 'wall.locker'], caps: ['cap.boards'], props: ['prop.bedding', 'prop.stack', 'prop.sacks', 'prop.bedding', 'prop.drums'] },
  foundry: { floor: 0x6f6a80, wall: 0x7d7494, trim: 0x5a4a86, lamp: 0xb99cff, tiles: ['floor.tread', 'floor.grate', 'floor.long'], odd: ['floor.cable', 'floor.vent', 'floor.plate'], walls: ['wall.pipes', 'wall.vent', 'wall.screen', 'wall.lamp'], caps: ['cap.grate', 'cap.pipes'], props: ['prop.engine', 'prop.server', 'prop.valve', 'prop.drums'] },
  post: { floor: 0x808a86, wall: 0x8b9a94, trim: 0x54706a, lamp: 0x9fd0b8, tiles: ['floor.quad', 'floor.plate', 'floor.tile'], odd: ['floor.vent', 'floor.cable', 'floor.hatch'], walls: ['wall.screen', 'wall.panel', 'wall.locker', 'wall.lamp'], caps: ['cap.plain', 'cap.duct'], props: ['prop.server', 'prop.console', 'prop.crate', 'prop.drawers'] },
  customs: { floor: 0x92948e, wall: 0xb49a5a, trim: 0xc08a24, lamp: 0xffc93c, tiles: ['floor.quad', 'floor.tile', 'floor.long'], odd: ['floor.vent', 'floor.grate'], walls: ['wall.panel', 'wall.screen', 'wall.lamp', 'wall.vent'], caps: ['cap.band', 'cap.plain'], props: ['prop.barrier', 'prop.barrier', 'prop.stack', 'prop.console', 'prop.crate'] },
  liner: { floor: 0x7a5644, wall: 0xd6c6a6, trim: 0x8a6a34, lamp: 0xffd9a0, tiles: ['floor.plank', 'floor.plank', 'floor.tile'], odd: ['floor.plank'], walls: ['wall.panel', 'wall.lamp', 'wall.panel', 'wall.screen'], caps: ['cap.boards'], props: ['prop.sofa', 'prop.sofa', 'prop.plinth'] },
  raider: { floor: 0x91796a, wall: 0xa0705a, trim: 0x9c4224, lamp: 0xff8a3c, tiles: ['floor.tread', 'floor.plate', 'floor.quad'], odd: ['floor.grate', 'floor.cable', 'floor.hatch'], walls: ['wall.sheet', 'wall.sheet', 'wall.pipes', 'wall.panel', 'wall.lamp'], caps: ['cap.plain', 'cap.grate'], props: ['prop.scrap', 'prop.stack', 'prop.drums', 'prop.sacks', 'prop.crate', 'prop.cart'] },
  machine: { floor: 0x5f646c, wall: 0x6a717c, trim: 0x4c4670, lamp: 0xb08cff, tiles: ['floor.long', 'floor.grate', 'floor.plate'], odd: ['floor.cable', 'floor.vent'], walls: ['wall.pipes', 'wall.vent', 'wall.lamp', 'wall.screen'], caps: ['cap.tray', 'cap.duct'], props: ['prop.server', 'prop.engine', 'prop.valve', 'prop.server'] },
  alien: { floor: 0x9d86c4, wall: 0xa48cc8, trim: 0x4c8a86, lamp: 0x4ff0d2, tiles: ['floor.scale'], odd: ['floor.scale'], walls: ['wall.ribs'], caps: ['cap.flesh'], props: ['prop.crystal', 'prop.pod', 'prop.crystal'] },
}
// Rooms next door, with the lights off. They tell you the deck carries on without you.
export function dressAround(set: Dressing, style: Style, place: string, light: boolean, free: (x: number, z: number, r: number) => boolean) {
  if (!set.begin([place, style.wall, light, fieldWidth, fieldHeight].join(), light)) return
  const y = -0.2, big = place === 'machine' ? ['far.turbine', 'far.tank', 'far.pipes'] : place === 'liner' || place === 'counting' ? ['far.rack'] : ['far.container', 'far.rack', 'far.tank', 'far.turbine', 'far.pipes']
  const taken = new Set<string>(), alien = place === 'alien'
  for (let i = -28; i <= 28; i++) for (let j = -22; j <= 22; j++) {
    const x = i + 0.5, z = j + 0.5, k = noise(i * 57 + j * 13 + 900), quarter = Math.floor(k * 4) * Math.PI / 2
    if (!free(x, z, 0.44)) continue
    if (!light) set.put(alien ? 'floor.scale' : k > 0.9 ? 'floor.vent' : 'floor.plate', x, y, z, quarter, scaled(style.floor, 0.75 + 0.3 * noise(i * 31 + j * 7 + 400)), style.trim)
    if (taken.has(i + ',' + j)) continue
    const bulkhead = ((i % 6) + 6) % 6 === 0 && Math.abs(j) !== 3 && Math.abs(j) !== 8
    if (bulkhead) {
      for (const s of [-1, 1]) set.put(style.walls[(Math.abs(j) + (s > 0 ? 1 : 0)) % style.walls.length], x + s * 0.06, y, z, s * Math.PI / 2, style.wall, style.trim, { h: 0.8, glow: 0.5 })
      continue
    }
    // Something large in the bigger spaces, if there's room to walk round it.
    if (!alien && noise(i * 19 + j * 71 + 3) > 0.86 && free(x, z, 1.9) && [-2, -1, 0, 1, 2].every((a) => ((((i + a) % 6) + 6) % 6) !== 0)) {
      set.put(big[Math.floor(noise(i * 3 + j * 5) * big.length)], x, y, z, noise(i + j * 9) > 0.5 ? Math.PI : 0, style.wall, style.trim, { w: 0.92, h: 0.62, d: 0.92, glow: 0.4 })
      for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) taken.add(i + a + ',' + (j + b))
    } else if (noise(i * 43 + j * 29) > 0.8) set.put(style.props[Math.floor(noise(i * 7 + j * 3) * style.props.length)], x, y, z, quarter, style.wall, style.trim, { glow: 0.5 })
  }
  set.end()
}
// Out of doors: whatever they left out there, and a lot of stone.
export function dressLand(set: Dressing, land: Country, light: boolean) {
  if (!set.begin([land.name, light, fieldWidth, fieldHeight].join(), light)) return
  landmarks(set, land, fieldWidth, fieldHeight, light)
  set.end()
}
// How tall the walls are left on the planning board, and how tall they really are.
export const sliced = 0.86
const eaves = 1.14
const screens = ['wall.screen', 'wall.lamp', 'wall.vent', 'wall.screen']
const sides = [[0, 1], [1, 0], [0, -1], [-1, 0]]
const pick = <V>(list: V[], n: number) => list[Math.min(list.length - 1, Math.floor(n * list.length))]

export type Shoot = { filming: boolean; light: boolean; owner?: string; look: string; sightlines?: Set<number> }
// What makes one deck of a kind different from the next: its own paint, lamps and furniture, over the
// style of the place it's in. Keyed by plan.
const fitted: Partial<Record<StoryPlan, Partial<Style>>> = {
  // Wrecks.
  breach: { floor: 0xaea69a, wall: 0xaaa79e, trim: 0xa8541e, lamp: 0xff9a50, tiles: ['floor.quad', 'floor.plate', 'floor.quad'], caps: ['cap.pipes', 'cap.tray'], props: ['prop.scrap', 'prop.stack', 'prop.barrier', 'prop.scrap'] },
  haul: { wall: 0x7f8c74, trim: 0xa8662a, lamp: 0xffb04a, tiles: ['floor.quad', 'floor.tread'], caps: ['cap.band', 'cap.plain'], props: ['prop.crate', 'prop.stack', 'prop.sacks', 'prop.drums'] },
  ash: { floor: 0x70685f, wall: 0x6f7884, trim: 0x83412c, lamp: 0xff7a48, caps: ['cap.grate', 'cap.plain'], props: ['prop.scrap', 'prop.engine', 'prop.drums'] },
  forty: { floor: 0x9c7a58, wall: 0xa06a44, trim: 0x3f7a74, lamp: 0xffa03c, tiles: ['floor.plank', 'floor.quad', 'floor.plank'], walls: ['wall.sheet', 'wall.lamp', 'wall.locker'], caps: ['cap.boards'], props: ['prop.sofa', 'prop.stack', 'prop.drums', 'prop.sacks'] },
  // Stations, and ships that never leave one.
  chapel: { floor: 0x8c6a4e, wall: 0xcbbd9e, trim: 0x9a7430, lamp: 0xffd08a, tiles: ['floor.plank', 'floor.tile'], odd: ['floor.plank'], walls: ['wall.panel', 'wall.lamp', 'wall.panel'], caps: ['cap.boards'], props: ['prop.sofa', 'prop.sofa', 'prop.plinth', 'prop.drawers'] },
  brig: { floor: 0x80868a, wall: 0x7d8c9c, trim: 0xb5552a, lamp: 0xd8ecff, tiles: ['floor.long', 'floor.quad'], walls: ['wall.locker', 'wall.vent', 'wall.lamp', 'wall.panel'], caps: ['cap.duct'], props: ['prop.barrier', 'prop.bench', 'prop.drawers', 'prop.console'] },
  forge: { floor: 0x7c746c, wall: 0x8a6a58, trim: 0xc2621f, lamp: 0xff8a3a, tiles: ['floor.tread', 'floor.grate', 'floor.long'], walls: ['wall.pipes', 'wall.vent', 'wall.lamp', 'wall.pipes'], caps: ['cap.grate', 'cap.pipes'], props: ['prop.valve', 'prop.engine', 'prop.barrier', 'prop.drums'] },
  letters: { floor: 0x8f8b7c, wall: 0x7f92a4, trim: 0xb23f2c, lamp: 0xffe0a8, tiles: ['floor.long', 'floor.quad'], walls: ['wall.locker', 'wall.locker', 'wall.lamp', 'wall.panel'], caps: ['cap.plain'], props: ['prop.sacks', 'prop.sacks', 'prop.drawers', 'prop.cart'] },
  slip: { floor: 0x7a7672, wall: 0x7c6a62, trim: 0xd09024, lamp: 0xff7038, tiles: ['floor.long', 'floor.tread'], caps: ['cap.band', 'cap.grate'], props: ['prop.barrier', 'prop.stack', 'prop.cart', 'prop.engine'] },
  stock: { floor: 0x8a9298, wall: 0x92a0a8, trim: 0x3d78a8, lamp: 0xbfe6ff, tiles: ['floor.long', 'floor.long', 'floor.quad'], walls: ['wall.locker', 'wall.panel', 'wall.screen'], caps: ['cap.band'], props: ['prop.stack', 'prop.crate', 'prop.crate', 'prop.sacks'] },
  shift: { floor: 0x74706e, wall: 0x7a6f7a, trim: 0xb87018, lamp: 0xffc060, tiles: ['floor.grate', 'floor.tread'], caps: ['cap.grate', 'cap.duct'], props: ['prop.engine', 'prop.cart', 'prop.valve', 'prop.server'] },
  city: { floor: 0x9a8e80, wall: 0xa88c72, trim: 0x4a6a66, lamp: 0xffb868, tiles: ['floor.tile', 'floor.quad'], walls: ['wall.panel', 'wall.lamp', 'wall.panel', 'wall.panel'], caps: ['cap.boards'], props: ['prop.sofa', 'prop.drawers'] },
  lift: { floor: 0x80796c, wall: 0xa09468, trim: 0x4a6a58, lamp: 0xe8e08a, tiles: ['floor.tread', 'floor.quad'], walls: ['wall.panel', 'wall.vent', 'wall.pipes', 'wall.lamp'], caps: ['cap.duct', 'cap.grate'], props: ['prop.stack', 'prop.valve', 'prop.barrier', 'prop.bedding'] },
  hush: { floor: 0x767e8a, wall: 0x808ea6, trim: 0x8a6a9a, lamp: 0xa8c0ff, tiles: ['floor.cable', 'floor.quad', 'floor.plate'], walls: ['wall.screen', 'wall.vent', 'wall.pipes'], caps: ['cap.tray', 'cap.duct'], props: ['prop.server', 'prop.console', 'prop.engine'] },
  loader: { floor: 0x868078, wall: 0xa88c4a, trim: 0x44545e, lamp: 0xffd05a, tiles: ['floor.long', 'floor.tread'], caps: ['cap.band', 'cap.duct'], props: ['prop.crate', 'prop.crate', 'prop.stack', 'prop.cart'] },
  seal: { floor: 0x6e7484, wall: 0x7c7698, trim: 0x8c5a34, lamp: 0x9a9cff, walls: ['wall.vent', 'wall.panel', 'wall.sheet', 'wall.lamp'], caps: ['cap.plain', 'cap.grate'], props: ['prop.stack', 'prop.plinth', 'prop.scrap', 'prop.bedding'] },
  prow: { floor: 0x7e7a78, wall: 0x9c5444, trim: 0x54606a, lamp: 0xff8c50, caps: ['cap.pipes', 'cap.grate'], props: ['prop.engine', 'prop.crate', 'prop.scrap', 'prop.barrier'] },
  carrier: { floor: 0x868a86, wall: 0x6f8078, trim: 0xc08a34, lamp: 0xffc27a, tiles: ['floor.quad'], walls: ['wall.locker', 'wall.panel', 'wall.lamp', 'wall.vent'], caps: ['cap.band', 'cap.plain'], props: ['prop.crate', 'prop.stack', 'prop.crate', 'prop.cart', 'prop.barrier', 'prop.drums'] },
  // Nobody human laid these floors.
  heart: { floor: 0x544c68, wall: 0x5c5078, trim: 0x6a3a8c, lamp: 0xc05cff, tiles: ['floor.scale'], odd: ['floor.scale', 'floor.cable'], walls: ['wall.ribs'], caps: ['cap.flesh'], props: ['prop.crystal', 'prop.scrap', 'prop.crystal'] },
  stand: { floor: 0x4c4456, wall: 0x6c4a68, trim: 0x8c3048, lamp: 0xff4c74, tiles: ['floor.scale'], odd: ['floor.scale'], walls: ['wall.ribs'], caps: ['cap.flesh'], props: ['prop.crystal'] },
  // Rooms with a desk in them.
  form: { floor: 0x9c9682, wall: 0xb8ab84, trim: 0x64704c, lamp: 0xf0eaa0, walls: ['wall.locker', 'wall.panel', 'wall.screen', 'wall.lamp'], caps: ['cap.plain', 'cap.duct'], props: ['prop.drawers', 'prop.drawers', 'prop.bench', 'prop.console'] },
  mum: { floor: 0xa08468, wall: 0xa2b094, trim: 0xb06a40, lamp: 0xffc27a, tiles: ['floor.plank', 'floor.tile'], walls: ['wall.panel', 'wall.lamp', 'wall.locker'], caps: ['cap.boards'], props: ['prop.sofa', 'prop.bedding', 'prop.drawers', 'prop.sacks'] },
  beer: { floor: 0x7c4e3c, wall: 0x8c5a48, trim: 0xb88a34, lamp: 0xffb050, tiles: ['floor.plank'], odd: ['floor.plank', 'floor.tile'], walls: ['wall.lamp', 'wall.panel', 'wall.lamp', 'wall.locker'], caps: ['cap.boards'], props: ['prop.sofa', 'prop.drums', 'prop.sofa', 'prop.plinth'] },
  kit: { floor: 0x9aa094, wall: 0xaaa88a, trim: 0xa83c30, lamp: 0xe8f4d8, walls: ['wall.locker', 'wall.lamp', 'wall.panel'], caps: ['cap.plain'], props: ['prop.bedding', 'prop.bench', 'prop.sacks', 'prop.crate'] },
  // Out in the open. Everything they had was sent up in the same crates.
  post: { floor: 0x8a8478, wall: 0x6d7f88, trim: 0xb0622a, lamp: 0xffb868, tiles: ['floor.plank', 'floor.quad'], walls: ['wall.sheet', 'wall.panel', 'wall.sheet', 'wall.locker'], caps: ['cap.plain', 'cap.band'], props: ['prop.bedding', 'prop.drawers', 'prop.console', 'prop.server', 'prop.bench'] },
  breakers: { wall: 0x9a5c38, trim: 0xc88a34, lamp: 0xffb04a, walls: ['wall.sheet', 'wall.panel', 'wall.sheet', 'wall.pipes'], caps: ['cap.pipes', 'cap.grate', 'cap.plain'], props: ['prop.scrap', 'prop.engine', 'prop.stack', 'prop.drums'] },
  // Big doors, high ceilings.
  scrap: { floor: 0x827a70, wall: 0x9a7a58, trim: 0x50708a, lamp: 0xffa050, walls: ['wall.sheet', 'wall.pipes', 'wall.sheet', 'wall.lamp'], caps: ['cap.grate', 'cap.pipes'], props: ['prop.scrap', 'prop.engine', 'prop.cart', 'prop.drums'] },
  hall: { floor: 0x8a7462, wall: 0x84503e, trim: 0xb08430, lamp: 0xffa04a, tiles: ['floor.long', 'floor.tile'], walls: ['wall.panel', 'wall.lamp', 'wall.vent'], caps: ['cap.band'], props: ['prop.plinth', 'prop.barrier', 'prop.crate', 'prop.plinth'] },
  vow: { floor: 0x8a5e44, wall: 0x7a5038, trim: 0xb08430, lamp: 0xffa850, tiles: ['floor.plank'], odd: ['floor.plank'], caps: ['cap.pipes', 'cap.plain'], props: ['prop.engine', 'prop.stack', 'prop.sacks', 'prop.barrier'] },
  ring: { floor: 0x80748a, wall: 0x6c74a0, trim: 0xb89038, lamp: 0xb8b0ff, tiles: ['floor.tile', 'floor.long'], walls: ['wall.panel', 'wall.lamp', 'wall.locker'], caps: ['cap.plain', 'cap.band'], props: ['prop.barrier', 'prop.plinth', 'prop.barrier', 'prop.bench'] },
  fuel: { floor: 0x86827a, wall: 0xb0843c, trim: 0xa83a24, lamp: 0xffc048, tiles: ['floor.grate', 'floor.long'], walls: ['wall.pipes', 'wall.pipes', 'wall.vent', 'wall.lamp'], caps: ['cap.pipes'], props: ['prop.drums', 'prop.valve', 'prop.drums', 'prop.cart'] },
  nose: { floor: 0x7c7e80, wall: 0x8a5c48, trim: 0x3c7884, lamp: 0xff9a4c, walls: ['wall.sheet', 'wall.panel', 'wall.sheet', 'wall.lamp'], caps: ['cap.plain', 'cap.tray'], props: ['prop.scrap', 'prop.scrap', 'prop.engine', 'prop.cart'] },
  courier: { floor: 0x74706c, wall: 0xc4b48c, trim: 0x3c3834, lamp: 0xfff0c8, tiles: ['floor.tile', 'floor.quad'], walls: ['wall.panel', 'wall.lamp', 'wall.screen', 'wall.locker'], caps: ['cap.plain'], props: ['prop.drawers', 'prop.console', 'prop.crate', 'prop.plinth'] },
}
export function styleOf(t: Tactical, look: string, owner?: string): Style {
  if (t.raid === 'hostage' && !deckPlan(t)?.fetch && deckPlan(t)?.held === undefined) return { ...styles.alien, props: ['prop.crystal'] }
  const chosen = styles[look === 'archive' ? 'counting' : look === 'lodgings' ? 'marigold' : look] ?? styles[owner ?? '']
  if (chosen) return chosen
  const site = styles[t.field!.site] ?? styles.station, own = t.plan && fitted[t.plan]
  return own ? { ...site, ...own } : site
}

// The big places are drawn as one piece of ground (src/ground.ts).
// What's left of the floor on a deck with holes in it.
export function standing(t: Tactical): [number, number, number][] {
  const f = t.field!, wall = new Set(t.walls), gone = new Set(f.gone), steps = new Set(f.steps)
  return fieldCells.filter((p) => !wall.has(p) && !gone.has(p) && !steps.has(p)).map((p) => [tileX(p, f), heightAt(f, p), tileZ(p, f)])
}
const torchlit = (t: Tactical, p: number) => {
  const near = Math.min(...living(t, false).map((u) => distance(u.pos, p, t.field)))
  return near <= candle ? 1 : near <= candle + 2 ? 0.6 : 0.3
}
export const seamless = (t: Tactical) => inYard(t) || ownSet(t)
const biggest = (room: Map<number, number>) => {
  const size = new Map<number, number>()
  for (const r of room.values()) size.set(r, (size.get(r) ?? 0) + 1)
  return [...size].sort((a, b) => b[1] - a[1])[0]?.[0]
}
export function dress(set: Dressing, t: Tactical, { filming, light, owner, look, sightlines }: Shoot, atOnce: boolean) {
  const field = t.field!, outside = field.site === 'outpost'
  const land = countryOf(t), ferns = ferny(land)
  const style = styleOf(t, look, owner)
  // The rocks in the kit are brown, and there's nothing brown up there.
  const grit = atMoon(t) ? 0x8a9cc8 : land.rock
  const black = t.lights?.dark, flicker = new Set(nextOut(t)?.cells ?? nextGone(t)?.cells)
  const fuse = fuseBox(t), post = atRidge(t) || atMoon(t) || atVow(t)
  // The containers and the trains move, so they're not part of it (src/hold.ts, src/moon.ts).
  const boxes = t.wagons ? new Set(rolling(t)) : t.doorways ? shutCells(t) : contained(t), fixed = (cells: number[]) => (boxes.size ? cells.filter((p) => !boxes.has(p)) : cells)
  const walls = fixed(t.walls), covers = fixed(t.cover), spots = fixed(t.task?.spots ?? []), aim = boxes.has(t.objective) ? -1 : t.objective
  const wall = new Set(walls), door = new Set(field.doors), cover = new Set(covers), gone = new Set(field.gone)
  siteUniforms.siteOn.value = 1
  siteUniforms.siteWild.value = outside ? 1 : 0
  siteUniforms.siteDusk.value = inYard(t) ? 1 : 0
  siteUniforms.siteFog.value = filming ? 0 : 1
  lampColor.value.setHex(outside ? land.lamp : style.lamp)
  const solid = (x: number, z: number) => x >= 0 && z >= 0 && x < fieldWidth && z < fieldHeight && wall.has(z * fieldWidth + x) && !door.has(z * fieldWidth + x)
  // A wall's as well known as the floor in front of it.
  setSight((p) => {
    // Where it's gone dark there's only what somebody's torch is on.
    const lit = black?.has(p) ? (atRidge(t) ? torchlit(t, p) : 0.3) : flicker.has(p) ? 0.72 : 1
    return filming ? 1 : spotted(t, p) ? lit : atMarket(t) || atHold(t) || atProw(t) || atSlip(t) ? 0.34 : atAsh(t) ? 0.42 : atCity(t) || atHall(t) ? 0.5 : atMoon(t) ? 0.62 : atHeart(t) ? 0.45 : atRidge(t) ? 0.2 : atVow(t) ? 0.62 : atBrig(t) ? 0.5 : 0
  }, (p) => heightAt(field, p), atOnce || filming)
  // One floor to a room, and something different underfoot every so often.
  const room = rooms(wall, door)
  // Anywhere with one floor right through it only needs pieces for indoors.
  const open = seamless(t) ? biggest(room) : undefined, main = open, bare = (p: number) => open !== undefined && (room.get(p) === open || atAsh(t)) && !door.has(p) && (holed(t) || heightAt(field, p) === 0)
  // A room nobody can see into still has its roof on.
  const inside = new Map<number, number[]>(), lids = new Set<number>()
  if (main !== undefined && !filming && !atAsh(t) && !atVow(t) && !atBrig(t)) {
    for (const [p, r] of room) if (r !== main) inside.set(r, [...(inside.get(r) ?? []), p])
    const wanted = new Set([t.objective, t.recorder, t.exit, ...(inYard(t) ? relays(t) : [])])
    for (const cells of inside.values()) if (cells.length > 3 && !cells.some((p) => spotted(t, p) || wanted.has(p) || !holed(t) && heightAt(field, p))) for (const p of cells) if (!door.has(p)) lids.add(p)
  }
  const key = [[...lids].join('.'), fieldWidth, fieldHeight, field.site, look, owner, t.terrain, t.raid, t.plan, filming, light, walls, covers, field.gone, field.broken, field.live, field.doors, field.tanks, field.generator, aim, inYard(t) && awake(t), outage(t), spots.join(), t.air?.out, t.order?.paper, t.brig && !t.sneak, t.exit, fuse, atRidge(t) && [t.lights?.out, t.lights?.state], t.carrier, [...(sightlines ?? [])]].join('|')
  if (!set.begin(key, light)) return style
  const lamps: Lamp[] = []
  // Out in the open there's only starlight, and whatever's still smouldering.
  const shine = (p: number, color: number, power: number, reach?: number, dx = 0, dz = 0) => {
    const out = color === style.lamp && airless(t, p + Math.sign(dx) + Math.sign(dz) * fieldWidth)
    lamps.push({ x: tileX(p, field) + dx, z: tileZ(p, field) + dz, color: out ? 0x7a9ad8 : color, power: out ? power * 0.4 : power, reach })
  }
  // Lamps and screens go when whatever's next to them does.
  const wrecked = new Set(field.broken.flatMap((b) => [-1, 0, 1].flatMap((dz) => [-1, 0, 1].map((dx) => b + dz * fieldWidth + dx))))
  for (const p of fieldCells) {
    const col = p % fieldWidth, row = Math.floor(p / fieldWidth), x = tileX(p, field), z = tileZ(p, field), y = heightAt(field, p)
    const n = noise(p * 7 + 3), quarter = Math.floor(n * 4) * Math.PI / 2
    const tall = filming && !sightlines?.has(p)
    if (gone.has(p)) {
      // A shaft that was always there has the same lip as the outside of the deck.
      if (field.shaft?.includes(p)) for (const [dx, dz] of sides) {
        const nx = col + dx, nz = row + dz, q = nz * fieldWidth + nx
        if (nx < 0 || nz < 0 || nx >= fieldWidth || nz >= fieldHeight || gone.has(q)) continue
        set.put('rim', x + dx * 0.5, field.top ? heightAt(field, q) : 0, z + dz * 0.5, Math.atan2(-dx, -dz), style.wall, style.trim)
      }
      continue
    }
    const step = field.steps.includes(p)
    if (step) {
      set.put('stairs', x, y, z, climbTurn(field, p), style.wall, style.trim)
      continue
    }
    // The hall's own walls are drawn with the rest of it.
    if ((atHall(t) || atHeart(t) || atVow(t) || atBrig(t)) && solid(col, row)) continue
    if (solid(col, row)) {
      const shade = atCity(t) ? plasterOf(p) : style.wall
      if (outside && !land.cover) {
        const s = 1.04 + 0.16 * n
        set.put('prop.boulder', x, 0, z, n * 6.28, land.rock, land.rock, { w: s, h: (tall ? 2.1 : 0.94) * (0.9 + 0.2 * noise(p + 40)), d: s })
        continue
      }
      // A building's a bit taller while it's got its roof.
      const roofed = lids.size > 0 && [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => lids.has(p + a + b * fieldWidth)))
      const high = tall ? 1 : roofed ? eaves : sliced
      const along = solid(col - 1, row) || solid(col + 1, row) ? 0 : Math.PI / 2
      if (!tall) set.put(pick(style.caps, noise(Math.floor(p / 2) * 5 + 1)), x, y + high - 1, z, along, shade, style.trim)
      for (const [dx, dz] of sides) {
        const nx = col + dx, nz = row + dz
        if (solid(nx, nz) || nx < 0 || nz < 0 || nx >= fieldWidth || nz >= fieldHeight) continue
        // Bays run in pairs, so a wall reads as a wall and not a row of samples.
        const bay = noise(Math.floor((dx ? row : col) / 2) * 7 + (dx ? col : row) * 31 + dx + 2 * dz)
        const name = pick(atCity(t) && grid(p) ? screens : style.walls, bay), turn = Math.atan2(dx, dz)
        const out = wrecked.has(p)
        set.put(name, x + dx * 0.45, y, z + dz * 0.45, turn, shade, style.trim, { h: high, ...(out && { glow: 0.03 }) })
        if (name === 'wall.lamp' && !out) shine(p, style.lamp, 2.6, 4.4, dx * 0.62, dz * 0.62)
        if (name === 'wall.screen' && !out) shine(p, 0x7fe6ff, 1.1, 2.8, dx * 0.62, dz * 0.62)
        if (tall) {
          const lit = noise(p * 3 + dx) > 0.55
          set.put(lit ? 'upper.lamp' : 'upper.pipes', x + dx * 0.45, y + 1, z + dz * 0.45, turn, shade, style.trim)
          if (lit) shine(p, style.lamp, 1.6, 4, dx * 0.62, dz * 0.62)
        }
      }
      // A post wherever two faces meet.
      for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
        if (!solid(col + dx, row) && !solid(col, row + dz) && !door.has(row * fieldWidth + col + dx) && !door.has((row + dz) * fieldWidth + col))
          set.put('wall.post', x + dx * 0.44, y, z + dz * 0.44, 0, shade, style.trim, { h: tall ? 2 : high + 0.02 })
      continue
    }
    if (lids.has(p)) {
      const vent = noise(p * 23 + 1)
      set.put(vent > (atProw(t) ? 0.97 : 0.9) ? 'floor.hatch' : vent > (atProw(t) ? 0.93 : 0.76) ? 'floor.vent' : holed(t) || atMarket(t) || atHold(t) || atRidge(t) ? 'floor.quad' : 'floor.tread', x, y + eaves - 0.05, z, quarter, scaled(atRidge(t) ? 0xf4faff : style.wall, (atProw(t) ? 0.42 : 0.8) + 0.2 * n), style.trim)
      if (vent < (atProw(t) ? 0.03 : 0.09)) set.put('prop.valve', x, y + eaves - 0.05, z, quarter, style.wall, style.trim, { w: 0.7, h: 0.6, d: 0.7 })
      continue
    }
    // ---- Floor. ----
    if (bare(p)) {
      if (!outside && noise(p * 11 + 5) > (holed(t) ? 0.9 : 0.965)) set.put(pick(style.odd, noise(p * 5 + 9)), x, y, z, quarter, scaled(style.floor, 0.8), style.trim)
    } else if (outside && !(post && !y) && !atVow(t)) set.put('floor.earth', x, y, z, quarter, blendRock(land.ground, n), land.rock)
    else {
      const kind = pick(style.tiles, noise((room.get(p) ?? 0) * 13 + 2)), odd = noise(p * 11 + 5) > 0.9 && !door.has(p)
      const name = door.has(p) ? atMarket(t) || atHold(t) || atProw(t) || atAsh(t) || atBrig(t) ? 'floor.quad' : 'floor.tread' : odd ? pick(style.odd, noise(p * 5 + 9)) : kind
      const lines = name === 'floor.long' || name === 'floor.plank' || name === 'floor.cable'
      const shade = 0.9 + 0.16 * noise(p * 17 + 4)
      set.put(name, x, y, z, lines ? 0 : quarter, scaled(style.floor, shade), style.trim)
    }
    if (y > 0 && !atVow(t) && !atBrig(t)) for (const [dx, dz] of sides) {
      const nx = col + dx, nz = row + dz, q = nz * fieldWidth + nx
      if (nx < 0 || nz < 0 || nx >= fieldWidth || nz >= fieldHeight || heightAt(field, q) >= y || field.steps.includes(q) || solid(nx, nz) && y - heightAt(field, q) < 1) continue
      const turn = Math.atan2(dx, dz)
      if (outside) for (const k of light ? [-0.75, 0.75] : [-1, 0, 1]) set.put('prop.rock', x + dx * 0.44 + dz * k * 0.33, y - 0.3, z + dz * 0.44 + dx * k * 0.33, p + k * 2, grit, grit, { w: light ? 0.7 : 0.5, h: y * 0.62, d: 0.5 })
      else set.put('loft.edge', x, y, z, turn, style.wall, style.trim, { h: (y - (field.top ? heightAt(field, q) : 0)) / 0.96 })
    }
    // ---- And whatever's standing on it. ----
    if (isGate(t, p)) {
      // Bars (src/prison.ts).
      shine(p, wall.has(p) ? p === t.brig?.door || t.brig?.doors.includes(p) ? 0xff4020 : 0xffa837 : 0x54e4be, 0.8, 2.2)
      continue
    }
    if (door.has(p)) {
      const turn = wall.has(p + fieldWidth) || wall.has(p - fieldWidth) ? Math.PI / 2 : 0, shut = wall.has(p)
      set.put(shut ? 'door.shut' : 'door.open', x, y, z, turn, style.wall, style.trim, { h: tall ? 1.25 : sliced + 0.05 })
      shine(p, shut ? 0xffa837 : 0x54e4be, 0.7, 2.2)
      continue
    }
    // The voices are drawn with the rest of the ship (src/harvester.ts).
    if (t.calls?.some((c) => c.at === p)) {
      if (t.calls.some((c) => c.at === p && !c.done)) shine(p, 0xb060ff, filming ? 0.9 : 1.4, 3.4)
    } else if (inGlass(t, p)) {
      if (noise(p * 9) > 0.66) shine(p, style.lamp, filming ? 0.5 : 0.8, 2.6)
    } else if (isBurnt(t, p)) {
      // Drawn with the rest of the market (src/ruin.ts).
    } else if (isTimber(t, p)) {
      // Orrun's (src/palisade.ts), and whatever he keeps lit.
      if (p === t.order!.fire) shine(p, 0xff8a3a, t.order!.paper === 'fire' ? 3 : 1.4, 4)
      else if (!tree(p) && noise(p * 5) > 0.8 && !bare(p)) shine(p, style.lamp, filming ? 0.6 : 1, 2.6)
    } else if (isFixture(t, p)) {
      // Bolted down (src/prison.ts). Somebody's screens, upstairs.
      if (y) shine(p, 0x9fe0d0, filming ? 0.6 : 1, 2.6)
    } else if (isStall(t, p)) {
      // Drawn with the rest of the market. This is only the lamp over it.
      if (p % 2) shine(p, noise(p) > 0.3 ? 0xffa848 : 0x5fe0d0, filming ? 0.55 : 1.1, 2.8)
    } else if (isFitting(t, p)) {
      // Somebody's furniture (src/tower.ts), and the odd lamp left on.
      if (heightAt(field, p) && noise(p * 5) > 0.55) shine(p, 0xffb35c, filming ? 0.5 : 0.9, 2.4)
    } else if (isTrophy(t, p)) {
      // The fires, and what's in the drum (src/warhall.ts).
      if (inDrum(p) ? p % 2 === 0 && Math.floor(p / fieldWidth) % 3 === 1 : hearth(p) || heightAt(field, p) && noise(p * 5) > 0.6) shine(p, inDrum(p) ? 0x9a5cff : 0xff9a40, inDrum(p) ? 1.6 : hearth(p) ? 1.3 : 0.9, hearth(p) ? 4 : 3, inDrum(p) ? -1 : 0)
    } else if (cover.has(p)) {
      if (p === field.generator) {
        set.put('prop.generator', x, y, z)
        shine(p, 0xff7a2a, 3, 4.2)
      } else if (field.tanks.includes(p)) {
        set.put('prop.tank', x, y, z, quarter)
        shine(p, 0xff6a24, 1.3, 2.6)
      } else if (outside && land.cover && !(post && !bare(p) && !y)) {
        const name = pick(land.cover, noise(p * 13 + 4)), s = name === 'prop.scrap' ? 1.12 : 1
        set.put(name, x, y, z, name === 'prop.scrap' ? n * 6.28 : Math.floor(n * 4) * Math.PI / 2 + (noise(p + 60) - 0.5) * 0.5, name === 'prop.rock' && atMoon(t) ? grit : style.wall, style.trim, { w: s, h: s, d: s })
      } else if (outside && (!post || bare(p) || y)) {
        set.put('prop.rock', x, y, z, n * 6.28, land.rock, land.rock, { w: 1.02, h: 1.05, d: 1.02 })
        if (ferns) set.put('prop.fern', x + 0.2, y, z + 0.24, n * 9)
      } else {
        // The same sort of thing stands together.
        const name = pick(style.props, noise(Math.floor(col / 3) * 5 + Math.floor(row / 3) * 41 + (n > 0.7 ? 7 : 0)))
        set.put(name, x, y, z, name === 'prop.scrap' ? n * 6.28 : Math.floor(noise(p * 3 + 1) * 4) * Math.PI / 2 + (noise(p + 60) - 0.5) * 0.14, style.wall, style.trim)
        if (name === 'prop.console') shine(p, 0x9fdcf0, 0.8, 2.2)
        if (name === 'prop.pod') shine(p, 0x6dffb0, 0.9, 2.4)
        if (name === 'prop.crystal' || name === 'prop.voice') shine(p, 0x9a7aff, 1.2, 2.8)
        if (name === 'prop.bedding') shine(p, 0xffb35c, 0.7, 2)
      }
    } else if (field.broken.includes(p)) set.put('prop.debris', x, y, z, n * 6.28)
    else if (outside && !light && !(atVow(t) && !bare(p)) && noise(p * 13 + 1) > (ferns ? 0.5 : 0.8) && p !== t.objective && p !== t.exit)
      set.put(ferns ? 'prop.fern' : 'prop.rock', x + 0.3 * (noise(p) - 0.5), y, z + 0.34, n * 6, land.rock, land.rock, ferns ? { w: 0.6, h: 0.55, d: 0.6 } : { w: 0.22, h: 0.13, d: 0.2 })
    if (field.live.includes(p)) shine(p, 0xff6a1a, 1.6, 2.4)
    if (p === aim || spots.includes(p)) {
      shine(p, 0xffb63a, 1.5, 3)
      if (t.task?.kind === 'smash') {
        // Already there, as cover.
      } else if (t.task ? t.task.kind === 'gather' : t.extraction && deckPlan(t)?.fetch) {
        if (t.carrier < 0) set.put('prop.case', x, y, z, 0.3)
      } else if (atDock(t)) {
        // The board that runs the lights and the cell. It goes dead when they do.
        if (p === t.objective && t.units.some((u) => u.held)) set.put('prop.terminal', x, y, z, quarter, style.wall, style.trim, { glow: 1 })
      } else if (!t.extraction && (!outside || land.cover) && !atProw(t) && !atAsh(t) && !atVow(t) && !atBrig(t)) set.put('prop.terminal', x, y, z, quarter, style.wall, style.trim)
    }
    // The other relay's there from the start, waiting its turn. So's the one you've done.
    if (inYard(t) && p !== t.objective && relays(t).includes(p)) {
      const on = p !== t.recorder
      set.put('prop.terminal', x, y, z, quarter, style.wall, style.trim, { glow: on ? 1 : 0.1 })
      shine(p, 0xffb63a, on ? 2.2 : 0.35, on ? 4 : 2)
    }
    if (p === fuse) set.put('prop.fuse', x, y, z, 0, style.wall, style.trim)
  }
  if (!outside && open === undefined) for (let side = 0; side < 4; side++) {
    // The lip all the way round.
    const [dx, dz] = sides[side], count = dx ? fieldHeight : fieldWidth
    for (let i = 0; i < count; i++) {
      const x = dx ? dx * fieldWidth / 2 : i + 0.5 - count / 2, z = dz ? dz * fieldHeight / 2 : i + 0.5 - count / 2
      const p = Math.min(fieldHeight - 1, Math.max(0, Math.floor(z + fieldHeight / 2 - dz * 0.5))) * fieldWidth + Math.min(fieldWidth - 1, Math.max(0, Math.floor(x + fieldWidth / 2 - dx * 0.5)))
      if (field.shaft?.includes(p)) continue
      const y = heightAt(field, p)
      if (y > 0) set.put('loft.edge', x - dx * 0.5, y, z - dz * 0.5, Math.atan2(dx, dz), style.wall, style.trim, { h: y / 0.96 })
      set.put('rim', x, 0, z, Math.atan2(dx, dz), style.wall, style.trim)
    }
  }
  if (filming && outside && !atVow(t)) {
    landmarks(set, land, fieldWidth, fieldHeight, light, -0.03, false)
    // The same ground carries on past the board, so there's no line where it stops.
    const more = open === undefined ? 4 : 0
    for (let i = -more; i < fieldWidth + more; i++) for (let j = -more; j < fieldHeight + more; j++) {
      const off = Math.max(-i, i - fieldWidth + 1, -j, j - fieldHeight + 1), n = noise(i * 7 + j * 131 + 900)
      if (off > 0) set.put('floor.earth', i + 0.5 - fieldWidth / 2, -0.005 * off, j + 0.5 - fieldHeight / 2, Math.floor(n * 4) * Math.PI / 2, blendRock(land.ground, n), land.rock)
    }
  }
  if (filming && !outside && !ownSet(t)) hall(set, style, field.site === 'wreck', light, lamps)
  // Somebody left a light on in every room.
  const size = new Map<number, number[]>()
  for (const [p, r] of room) size.set(r, [...(size.get(r) ?? []), p])
  let hue = 0
  for (const cells of size.values()) {
    if (cells.length < 5 || outside && !post || cells === size.get(open ?? -1)) continue
    const lots = Math.ceil(cells.length / 26)
    const wide = [...cells].sort((a, b) => a % fieldWidth - b % fieldWidth)
    for (let k = 0; k < lots; k++) {
      const part = wide.slice(k * wide.length / lots, (k + 1) * wide.length / lots)
      const x = part.reduce((s, p) => s + tileX(p, field), 0) / part.length, z = part.reduce((s, p) => s + tileZ(p, field), 0) / part.length
      lamps.push({ x, z, color: [style.lamp, 0x9cc4e4, 0xffcf9a][hue++ % 3], power: 1.5, reach: 5.5 })
    }
  }
  for (const [x, z] of lampSpots(t)) lamps.push({ x, z, color: lampColour(t), power: filming ? (atMarket(t) ? 1 : 3) : atDock(t) ? 1.25 : 1.7, reach: 6 })
  // Light off the ship, along the near side of her.
  if (inYard(t)) for (let i = 0, lit = awake(t); i < 7; i++) {
    const x = -8 + i * 2.7
    if (lit > 1 || (lit && i < 4)) lamps.push({ x, z: -fieldHeight / 2 - 0.4, color: i === 3 ? 0xfff0c8 : 0xffb860, power: 3, reach: 6 })
  }
  // At the dock there's only what Kestrel 9 can spare, once the mains is off.
  if (atDock(t)) {
    if (outage(t)) lamps.forEach((l) => (l.power *= 0.16, l.color = 0xff4a30))
    for (let i = 0; i < 9; i++) lamps.push({ x: -14 + i * 3.4, z: -fieldHeight / 2 - 0.4, color: 0xffb860, power: 2.6, reach: 6 })
  }
  if (atMarket(t)) for (let i = 0; i < 9; i++) lamps.push({ x: -14 + i * 3.4, z: -fieldHeight / 2 - 0.4, color: 0xffb860, power: 2.4, reach: 6 })
  if (atVow(t)) for (const [x, y, power] of yardLamps) lamps.push({ x: x + 0.5 - fieldWidth / 2, z: y + 0.5 - fieldHeight / 2, color: 0xffa850, power: power * (filming ? 0.7 : 1), reach: power > 3 ? 6 : 4.4 })
  if (atBrig(t)) for (const [x, y, power] of tubes) lamps.push({ x: x + 0.5 - fieldWidth / 2, z: y + 0.5 - fieldHeight / 2, color: !t.sneak ? 0xff8a78 : 0xd4ecff, power: power * (filming ? 0.8 : 1), reach: 5.4 })
  if (atRidge(t)) {
    for (const l of lamps) {
      const p = Math.floor(l.z + fieldHeight / 2) * fieldWidth + Math.floor(l.x + fieldWidth / 2)
      if (black?.has(p)) l.power = 0
      else if (flicker.has(p)) l.power *= 0.55
    }
    for (const { x, z, on } of postLamps(t)) if (on) lamps.push({ x, z, color: lit, power: (filming ? 1.15 : 1.9) * on, reach: 6 })
  }
  if (t.exit >= 0 && t.extraction) shine(t.exit, 0x2dff9a, 1.6, 3)
  bakeGlow((p) => gone.has(p) ? 0 : wall.has(p) ? 1 : cover.has(p) ? 0.62 : 0, lamps)
  set.end()
  return style
}
// Beyond the playable tiles, and only on film: an apron, two storeys of machinery and whatever's parked there.
function hall(set: Dressing, style: Style, wreck: boolean, light: boolean, lamps: Lamp[]) {
  const reach = 3.5, w = fieldWidth + reach * 2, d = fieldHeight + reach * 2
  for (let side = 0; side < 4; side++) {
    const [dx, dz] = sides[side], span = dx ? d : w, deep = (dx ? w : d) / 2, turn = Math.atan2(-dx, -dz)
    const bays = Math.round(span / 2.4), size = span / bays / 2
    for (let i = 0; i < bays; i++) {
      const u = (i + 0.5) / bays * span - span / 2, x = dx ? dx * deep : u, z = dz ? dz * deep : u
      const lean = wreck && (i * 5 + side) % 7 === 0 ? 0.07 : 0, lit = !(wreck && i % 2) && (i + side) % 2 === 0
      for (const up of light ? [0] : [0, 1]) set.put('far.bay', x, -0.6 + up * 2.3, z, turn, scaled(style.wall, up ? 0.7 : 0.85), style.trim, { w: size, h: 1.55, d: 1.2, lean, glow: lit ? 1 : 0.05 })
      if (lit) lamps.push({ x: x - dx * 0.4, z: z - dz * 0.4, color: style.lamp, power: 2.2, reach: 4 })
      if (light) continue
      const k = noise(i * 7 + side * 31), at = deep - 1.15
      if (k > 0.45) set.put(k > 0.86 ? 'far.tank' : k > 0.72 ? 'far.rack' : k > 0.6 ? 'far.pipes' : style.props[Math.floor(k * 90) % style.props.length], dx ? dx * at : u, -0.57, dz ? dz * at : u, turn, style.wall, style.trim, k > 0.6 ? { w: 0.8, d: 0.8, h: k > 0.86 ? 0.95 : 0.8 } : { w: 1.15, h: 1.15, d: 1.15 })
    }
  }
}
const scaled = (c: number, k: number) => [16, 8, 0].reduce((s, b) => s | Math.min(255, Math.round(((c >> b) & 255) * k)) << b, 0)
const blendRock = (c: number, n: number) => scaled(c, 0.94 + 0.1 * n)
function rooms(wall: Set<number>, door: Set<number>) {
  const room = new Map<number, number>()
  let id = 0
  for (const start of fieldCells) {
    if (room.has(start) || wall.has(start) || door.has(start)) continue
    const queue = [start]
    room.set(start, ++id)
    for (const p of queue)
      for (const n of [p % fieldWidth ? p - 1 : -1, (p + 1) % fieldWidth ? p + 1 : -1, p - fieldWidth, p + fieldWidth])
        if (n >= 0 && n < fieldCells.length && !room.has(n) && !wall.has(n) && !door.has(n)) {
          room.set(n, id)
          queue.push(n)
        }
  }
  return room
}
