import { fieldCells, fieldWidth } from './battlefield.ts'
import { item, kit } from './roster.ts'
import type { Tactical, Unit } from './tactics.ts'

// What everybody can throw. `soft` ones hurt nobody and leave the furniture alone.
type Nade = { name: string; reach: number; power: number; does: string; pin?: true; mark?: true; heal?: number; soft?: true }
const nades: Record<number, Nade> = {
  0: { name: 'Frag grenade', reach: 5, power: 4, does: '' },
  [item.charge]: { name: kit[item.charge].name, reach: 3, power: 6, does: '' },
  [item.shock]: { name: kit[item.shock].name, reach: 5, power: 2, does: 'pins enemies', pin: true },
  [item.smoke]: { name: kit[item.smoke].name, reach: 5, power: 0, does: 'Braces your own people', soft: true },
  [item.gas]: { name: kit[item.gas].name, reach: 5, power: 0, does: 'Heals your own people 3', heal: 3, soft: true },
  [item.flare]: { name: kit[item.flare].name, reach: 5, power: 1, does: 'marks enemies: 2 more damage from the next hit', mark: true },
}
export const nadeOf = (u: { nade: number }) => nades[u.nade] ?? nades[0]
// What one of the soft ones does for somebody on your side.
export const helps = (u: Unit, v: Unit) => {
  const { heal } = nadeOf(u)
  return !heal ? v.guard ? '' : 'braced' : v.hp < v.max ? '+' + Math.min(heal, v.max - v.hp) : ''
}

export function fragPower(t: Tactical) {
  const u = t.units[t.selected], { role, path, loaded } = u, { power, soft } = nadeOf(u)
  return soft ? 0 : Math.max(1, power + t.burners + loaded - (t.wise === 'grenade' ? 2 : 0) + (path.includes('demolition') ? 2 : 0) + (role === 'Sapper' ? (path.includes('specialist') ? 3 : 1) : 0))
}

// Use one calculation for the targeting preview and the actual attack.
// A tank contributes once, even when several simultaneous blasts reach it.
export function blastPlan(t: Tactical, center: number, grenade: boolean) {
  const waves: { center: number; power: number; cells: number[] }[] = []
  const damage = new Map<number, number>()
  const tanks = new Set<number>(), soft = grenade && !!nadeOf(t.units[t.selected]).soft
  if (!t.field || !fieldCells.includes(center) || t.walls.includes(center)) return { waves, damage }
  if (grenade) waves.push({ center, power: fragPower(t), cells: [] })
  else if (t.field.tanks.includes(center)) {
    tanks.add(center)
    waves.push({ center, power: 5, cells: [] })
  }
  for (const wave of waves) {
    for (let y = -1; y <= 1; y++)
      for (let x = -1; x <= 1; x++) {
        const p = wave.center + x + y * fieldWidth
        if (!fieldCells.includes(p) || p % fieldWidth !== wave.center % fieldWidth + x) continue
        if (t.walls.includes(p)) continue
        // Do not propagate diagonally between two solid wall tiles.
        if (x && y && t.walls.includes(wave.center + x) && t.walls.includes(wave.center + y * fieldWidth)) continue
        wave.cells.push(p)
        damage.set(p, (damage.get(p) ?? 0) + wave.power)
        if (!soft && t.field.tanks.includes(p) && !tanks.has(p)) {
          tanks.add(p)
          waves.push({ center: p, power: 5, cells: [] })
        }
      }
  }
  return { waves, damage }
}
