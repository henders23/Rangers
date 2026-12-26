import { fieldCells, fieldHeight, fieldWidth, heightAt, uphill } from './battlefield.ts'
import { bakeGlow, setSight, siteUniforms, type Lamp } from './deckLight.ts'
import { lampColor, type Dressing } from './kit.ts'
import { fuseBox, nextOut } from './lights.ts'
import { deckPlan } from './operations.ts'
import { noise } from './particles.ts'
import { tileX, tileZ } from './playback.ts'
import { spotted, type Tactical } from './tactics.ts'
import { rolling } from './wagons.ts'

// Which pieces of the kit go where. Rules live elsewhere: this only reads the deck and dresses it.
export type Style = { floor: number; wall: number; trim: number; lamp: number; tiles: string[]; odd: string[]; walls: string[]; caps: string[]; props: string[] }
const industrial = ['floor.quad', 'floor.plate', 'floor.long']
const styles: Record<string, Style> = {
  hangar: { floor: 0x8b8f8c, wall: 0x8f9a98, trim: 0xb8652c, lamp: 0xffb65a, tiles: industrial, odd: ['floor.vent', 'floor.hatch', 'floor.grate', 'floor.tread'], walls: ['wall.panel', 'wall.locker', 'wall.pipes', 'wall.lamp', 'wall.vent'], caps: ['cap.plain', 'cap.duct', 'cap.pipes'], props: ['prop.crate', 'prop.stack', 'prop.drums', 'prop.cart', 'prop.barrier', 'prop.engine'] },
  lab: { floor: 0x9fb0ab, wall: 0xb4c4bf, trim: 0x3f8f86, lamp: 0x7fe3c8, tiles: ['floor.tile', 'floor.plate', 'floor.tile'], odd: ['floor.vent', 'floor.grate', 'floor.hatch'], walls: ['wall.screen', 'wall.panel', 'wall.lamp', 'wall.vent'], caps: ['cap.plain', 'cap.duct'], props: ['prop.pod', 'prop.bench', 'prop.console', 'prop.server', 'prop.pod'] },
  wreck: { floor: 0x8a7a70, wall: 0x97705a, trim: 0x8a3e22, lamp: 0xff6a38, tiles: ['floor.plate', 'floor.quad', 'floor.tread'], odd: ['floor.grate', 'floor.cable', 'floor.hatch'], walls: ['wall.sheet', 'wall.pipes', 'wall.panel', 'wall.vent'], caps: ['cap.pipes', 'cap.plain', 'cap.duct'], props: ['prop.scrap', 'prop.crate', 'prop.drums', 'prop.engine', 'prop.scrap'] },
  station: { floor: 0x8d8a82, wall: 0xa89a82, trim: 0xb3742f, lamp: 0xffb566, tiles: ['floor.long', 'floor.tread', 'floor.quad'], odd: ['floor.grate', 'floor.vent', 'floor.cable'], walls: ['wall.pipes', 'wall.panel', 'wall.vent', 'wall.lamp', 'wall.locker'], caps: ['cap.pipes', 'cap.duct', 'cap.plain'], props: ['prop.valve', 'prop.crate', 'prop.barrier', 'prop.stack', 'prop.cart', 'prop.drums'] },
  counting: { floor: 0x8b9a86, wall: 0x93a48c, trim: 0x6f7a4c, lamp: 0x9be08a, tiles: ['floor.tile', 'floor.tile', 'floor.quad'], odd: ['floor.vent', 'floor.hatch'], walls: ['wall.panel', 'wall.screen', 'wall.lamp', 'wall.locker'], caps: ['cap.plain', 'cap.duct'], props: ['prop.drawers', 'prop.drawers', 'prop.bench', 'prop.server'] },
  marigold: { floor: 0xa88460, wall: 0xb58a5c, trim: 0x8c4630, lamp: 0xffa648, tiles: ['floor.plank', 'floor.plank', 'floor.quad'], odd: ['floor.grate', 'floor.hatch', 'floor.cable'], walls: ['wall.sheet', 'wall.lamp', 'wall.pipes', 'wall.locker'], caps: ['cap.plain', 'cap.pipes'], props: ['prop.bedding', 'prop.stack', 'prop.sacks', 'prop.bedding', 'prop.drums'] },
  foundry: { floor: 0x6f6a80, wall: 0x7d7494, trim: 0x5a4a86, lamp: 0xb99cff, tiles: ['floor.tread', 'floor.grate', 'floor.long'], odd: ['floor.cable', 'floor.vent', 'floor.plate'], walls: ['wall.pipes', 'wall.vent', 'wall.screen', 'wall.lamp'], caps: ['cap.duct', 'cap.pipes'], props: ['prop.engine', 'prop.server', 'prop.valve', 'prop.drums'] },
  post: { floor: 0x808a86, wall: 0x8b9a94, trim: 0x54706a, lamp: 0x9fd0b8, tiles: ['floor.quad', 'floor.plate', 'floor.tile'], odd: ['floor.vent', 'floor.cable', 'floor.hatch'], walls: ['wall.screen', 'wall.panel', 'wall.locker', 'wall.lamp'], caps: ['cap.plain', 'cap.duct'], props: ['prop.server', 'prop.console', 'prop.crate', 'prop.drawers'] },
  customs: { floor: 0x92948e, wall: 0xb49a5a, trim: 0xc08a24, lamp: 0xffc93c, tiles: ['floor.quad', 'floor.tile', 'floor.long'], odd: ['floor.vent', 'floor.grate'], walls: ['wall.panel', 'wall.screen', 'wall.lamp', 'wall.vent'], caps: ['cap.plain', 'cap.duct'], props: ['prop.barrier', 'prop.barrier', 'prop.stack', 'prop.console', 'prop.crate'] },
  liner: { floor: 0x7a5644, wall: 0xd6c6a6, trim: 0x8a6a34, lamp: 0xffd9a0, tiles: ['floor.plank', 'floor.plank', 'floor.tile'], odd: ['floor.plank'], walls: ['wall.panel', 'wall.lamp', 'wall.panel', 'wall.screen'], caps: ['cap.plain'], props: ['prop.sofa', 'prop.sofa', 'prop.plinth'] },
  raider: { floor: 0x91796a, wall: 0xa0705a, trim: 0x9c4224, lamp: 0xff8a3c, tiles: ['floor.tread', 'floor.plate', 'floor.quad'], odd: ['floor.grate', 'floor.cable', 'floor.hatch'], walls: ['wall.sheet', 'wall.sheet', 'wall.pipes', 'wall.panel', 'wall.lamp'], caps: ['cap.plain', 'cap.pipes'], props: ['prop.scrap', 'prop.stack', 'prop.drums', 'prop.sacks', 'prop.crate', 'prop.cart'] },
  machine: { floor: 0x5f646c, wall: 0x6a717c, trim: 0x4c4670, lamp: 0xb08cff, tiles: ['floor.long', 'floor.grate', 'floor.plate'], odd: ['floor.cable', 'floor.vent'], walls: ['wall.pipes', 'wall.vent', 'wall.lamp', 'wall.screen'], caps: ['cap.duct', 'cap.pipes'], props: ['prop.server', 'prop.engine', 'prop.valve', 'prop.server'] },
  alien: { floor: 0x9d86c4, wall: 0xa48cc8, trim: 0x4c8a86, lamp: 0x4ff0d2, tiles: ['floor.scale'], odd: ['floor.scale'], walls: ['wall.ribs'], caps: ['cap.flesh'], props: ['prop.crystal', 'prop.pod', 'prop.crystal'] },
}
const country = [
  { ground: 0xb08a68, rock: 0xc09a78, lamp: 0xffc476 },
  { ground: 0xa8c0cc, rock: 0xb4cad4, lamp: 0xb4eaf0 },
  { ground: 0x6f8060, rock: 0x8a9680, lamp: 0xb7d68a },
]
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
// How tall the walls are left on the planning board, and how tall they really are.
export const sliced = 0.86
const sides = [[0, 1], [1, 0], [0, -1], [-1, 0]]
const pick = <V>(list: V[], n: number) => list[Math.min(list.length - 1, Math.floor(n * list.length))]

export type Shoot = { filming: boolean; light: boolean; owner?: string; look: string; sightlines?: Set<number> }
export function styleOf(t: Tactical, look: string, owner?: string): Style {
  if (t.raid === 'hostage' && !deckPlan(t)?.fetch) return { ...styles.alien, props: ['prop.crystal'] }
  return styles[look === 'archive' ? 'counting' : look === 'lodgings' ? 'marigold' : look] ?? styles[owner ?? ''] ?? styles[t.field!.site] ?? styles.station
}

export function dress(set: Dressing, t: Tactical, { filming, light, owner, look, sightlines }: Shoot, atOnce: boolean) {
  const field = t.field!, outside = field.site === 'outpost'
  const land = country[t.terrain] ?? country[0]
  const style = styleOf(t, look, owner)
  const black = t.lights?.dark, flicker = new Set(nextOut(t)?.cells)
  const ice = t.wagons ? rolling(t) : [], rails = new Set(t.wagons?.track), fuse = fuseBox(t)
  const wall = new Set(t.walls), door = new Set(field.doors), cover = new Set(t.cover), gone = new Set(field.gone)
  siteUniforms.siteOn.value = 1
  siteUniforms.siteFog.value = filming ? 0 : 1
  lampColor.value.setHex(outside ? land.lamp : style.lamp)
  const solid = (x: number, z: number) => x >= 0 && z >= 0 && x < fieldWidth && z < fieldHeight && wall.has(z * fieldWidth + x) && !door.has(z * fieldWidth + x)
  // A wall's as well known as the floor in front of it.
  setSight((p) => {
    const lit = black?.has(p) ? 0.3 : flicker.has(p) ? 0.72 : 1
    return filming ? 1 : spotted(t, p) ? lit : 0
  }, (p) => heightAt(field, p), atOnce || filming)
  const key = [fieldWidth, fieldHeight, field.site, look, owner, t.terrain, t.raid, t.plan, filming, light, t.walls, t.cover, field.gone, field.broken, field.live, field.doors, field.tanks, field.generator, ice, t.objective, t.exit, fuse, t.carrier, [...(sightlines ?? [])]].join('|')
  if (!set.begin(key, light)) return style
  const lamps: Lamp[] = []
  const shine = (p: number, color: number, power: number, reach?: number, dx = 0, dz = 0) => lamps.push({ x: tileX(p, field) + dx, z: tileZ(p, field) + dz, color, power, reach })
  // One floor to a room, and something different underfoot every so often.
  const room = rooms(wall, door)
  for (const p of fieldCells) {
    const col = p % fieldWidth, row = Math.floor(p / fieldWidth), x = tileX(p, field), z = tileZ(p, field), y = heightAt(field, p)
    const n = noise(p * 7 + 3), quarter = Math.floor(n * 4) * Math.PI / 2
    const tall = filming && !sightlines?.has(p)
    if (gone.has(p)) continue
    const step = field.steps.includes(p)
    if (step) {
      const up = uphill(field, p) < 0 ? Math.PI : 0
      set.put('stairs', x, y, z, up, style.wall, style.trim)
      continue
    }
    if (solid(col, row)) {
      if (outside) {
        const s = 1.04 + 0.16 * n
        set.put('prop.boulder', x, 0, z, n * 6.28, land.rock, land.rock, { w: s, h: (tall ? 2.1 : 0.94) * (0.9 + 0.2 * noise(p + 40)), d: s })
        continue
      }
      const high = tall ? 1 : sliced
      const along = solid(col - 1, row) || solid(col + 1, row) ? 0 : Math.PI / 2
      if (!tall) set.put(pick(style.caps, noise(Math.floor(p / 2) * 5 + 1)), x, high - 1, z, along, style.wall, style.trim)
      for (const [dx, dz] of sides) {
        const nx = col + dx, nz = row + dz
        if (solid(nx, nz) || nx < 0 || nz < 0 || nx >= fieldWidth || nz >= fieldHeight) continue
        // Bays run in pairs, so a wall reads as a wall and not a row of samples.
        const bay = noise(Math.floor((dx ? row : col) / 2) * 7 + (dx ? col : row) * 31 + dx + 2 * dz)
        const name = pick(style.walls, bay), turn = Math.atan2(dx, dz)
        set.put(name, x + dx * 0.45, 0, z + dz * 0.45, turn, style.wall, style.trim, { h: high })
        if (name === 'wall.lamp') shine(p, style.lamp, 2.6, 4.4, dx * 0.62, dz * 0.62)
        if (name === 'wall.screen') shine(p, 0x7fe6ff, 1.1, 2.8, dx * 0.62, dz * 0.62)
        if (tall) {
          const lit = noise(p * 3 + dx) > 0.55
          set.put(lit ? 'upper.lamp' : 'upper.pipes', x + dx * 0.45, 1, z + dz * 0.45, turn, style.wall, style.trim)
          if (lit) shine(p, style.lamp, 1.6, 4, dx * 0.62, dz * 0.62)
        }
      }
      // A post wherever two faces meet.
      for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
        if (!solid(col + dx, row) && !solid(col, row + dz) && !door.has(row * fieldWidth + col + dx) && !door.has((row + dz) * fieldWidth + col))
          set.put('wall.post', x + dx * 0.44, 0, z + dz * 0.44, 0, style.wall, style.trim, { h: tall ? 2 : high + 0.02 })
      continue
    }
    // ---- Floor. ----
    if (outside) set.put('floor.earth', x, y, z, quarter, blendRock(land.ground, n), land.rock)
    else {
      const kind = pick(style.tiles, noise((room.get(p) ?? 0) * 13 + 2)), odd = noise(p * 11 + 5) > 0.9 && !door.has(p)
      const name = door.has(p) ? 'floor.tread' : odd ? pick(style.odd, noise(p * 5 + 9)) : kind
      const lines = name === 'floor.long' || name === 'floor.plank' || name === 'floor.cable'
      const shade = 0.9 + 0.16 * noise(p * 17 + 4)
      set.put(name, x, y, z, lines ? 0 : quarter, scaled(style.floor, shade), style.trim)
    }
    if (y > 0) for (const [dx, dz] of sides) {
      const nx = col + dx, nz = row + dz, q = nz * fieldWidth + nx
      if (nx < 0 || nz < 0 || nx >= fieldWidth || nz >= fieldHeight || heightAt(field, q) >= y || field.steps.includes(q) || solid(nx, nz)) continue
      const turn = Math.atan2(dx, dz)
      if (outside) for (let k = -1; k <= 1; k++) set.put('prop.rock', x + dx * 0.44 + dz * k * 0.33, y - 0.3, z + dz * 0.44 + dx * k * 0.33, p + k * 2, land.rock, land.rock, { w: 0.5, h: y * 0.62, d: 0.5 })
      else set.put('loft.edge', x, y, z, turn, style.wall, style.trim, { h: y / 0.96 })
    }
    // ---- And whatever's standing on it. ----
    if (rails.has(p)) set.put('prop.track', x, y, z)
    if (door.has(p)) {
      const turn = wall.has(p + fieldWidth) || wall.has(p - fieldWidth) ? Math.PI / 2 : 0, shut = wall.has(p)
      set.put(shut ? 'door.shut' : 'door.open', x, 0, z, turn, style.wall, style.trim, { h: tall ? 1.25 : sliced + 0.05 })
      shine(p, shut ? 0xffa837 : 0x54e4be, 0.7, 2.2)
      continue
    }
    if (ice.includes(p)) {
      set.put('prop.wagon', x, y, z)
      shine(p, 0x9fdcf0, 0.5, 2)
    } else if (cover.has(p)) {
      if (p === field.generator) {
        set.put('prop.generator', x, y, z)
        shine(p, 0xff7a2a, 3, 4.2)
      } else if (field.tanks.includes(p)) {
        set.put('prop.tank', x, y, z, quarter)
        shine(p, 0xff6a24, 1.3, 2.6)
      } else if (outside) {
        set.put('prop.rock', x, y, z, n * 6.28, land.rock, land.rock, { w: 1.02, h: 1.05, d: 1.02 })
        if (t.terrain === 2) set.put('prop.fern', x + 0.2, y, z + 0.24, n * 9)
      } else {
        // The same sort of thing stands together.
        const name = pick(style.props, noise(Math.floor(col / 3) * 5 + Math.floor(row / 3) * 41 + (n > 0.7 ? 7 : 0)))
        set.put(name, x, y, z, name === 'prop.scrap' ? n * 6.28 : Math.floor(noise(p * 3 + 1) * 4) * Math.PI / 2 + (noise(p + 60) - 0.5) * 0.14, style.wall, style.trim)
        if (name === 'prop.console') shine(p, 0x9fdcf0, 0.8, 2.2)
        if (name === 'prop.pod') shine(p, 0x6dffb0, 0.9, 2.4)
        if (name === 'prop.crystal') shine(p, 0x9a7aff, 1.2, 2.8)
        if (name === 'prop.bedding') shine(p, 0xffb35c, 0.7, 2)
      }
    } else if (field.broken.includes(p)) set.put('prop.debris', x, y, z, n * 6.28)
    else if (outside && !light && noise(p * 13 + 1) > (t.terrain === 2 ? 0.5 : 0.8) && p !== t.objective && p !== t.exit)
      set.put(t.terrain === 2 ? 'prop.fern' : 'prop.rock', x + 0.3 * (noise(p) - 0.5), y, z + 0.34, n * 6, land.rock, land.rock, t.terrain === 2 ? { w: 0.6, h: 0.55, d: 0.6 } : { w: 0.22, h: 0.13, d: 0.2 })
    if (field.live.includes(p)) shine(p, 0xff6a1a, 1.6, 2.4)
    if (p === t.objective) {
      shine(p, 0xffb63a, 1.5, 3)
      if (t.extraction && deckPlan(t)?.fetch) {
        if (t.carrier < 0) set.put('prop.case', x, y, z, 0.3)
      } else if (!t.extraction && !outside) set.put('prop.terminal', x, y, z, quarter, style.wall, style.trim)
    }
    if (p === fuse) set.put('prop.fuse', x, y, z, 0, style.wall, style.trim)
  }
  if (!outside) for (let side = 0; side < 4; side++) {
    // The lip all the way round.
    const [dx, dz] = sides[side], count = dx ? fieldHeight : fieldWidth
    for (let i = 0; i < count; i++) {
      const x = dx ? dx * fieldWidth / 2 : i + 0.5 - count / 2, z = dz ? dz * fieldHeight / 2 : i + 0.5 - count / 2
      const p = Math.min(fieldHeight - 1, Math.max(0, Math.floor(z + fieldHeight / 2 - dz * 0.5))) * fieldWidth + Math.min(fieldWidth - 1, Math.max(0, Math.floor(x + fieldWidth / 2 - dx * 0.5)))
      const y = heightAt(field, p)
      if (y > 0) set.put('loft.edge', x - dx * 0.5, y, z - dz * 0.5, Math.atan2(dx, dz), style.wall, style.trim, { h: y / 0.96 })
      set.put('rim', x, 0, z, Math.atan2(dx, dz), style.wall, style.trim)
    }
  }
  if (filming && !outside) hall(set, style, field.site === 'wreck', light, lamps)
  // Somebody left a light on in every room.
  const size = new Map<number, number[]>()
  for (const [p, r] of room) size.set(r, [...(size.get(r) ?? []), p])
  let hue = 0
  for (const cells of size.values()) {
    if (cells.length < 5 || outside) continue
    const lots = Math.ceil(cells.length / 26)
    const wide = [...cells].sort((a, b) => a % fieldWidth - b % fieldWidth)
    for (let k = 0; k < lots; k++) {
      const part = wide.slice(k * wide.length / lots, (k + 1) * wide.length / lots)
      const x = part.reduce((s, p) => s + tileX(p, field), 0) / part.length, z = part.reduce((s, p) => s + tileZ(p, field), 0) / part.length
      lamps.push({ x, z, color: [style.lamp, 0x9cc4e4, 0xffcf9a][hue++ % 3], power: 1.5, reach: 5.5 })
    }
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
