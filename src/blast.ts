import { fieldCells, fieldWidth } from './battlefield.ts'
import type { Tactical } from './tactics.ts'

export function fragPower(t: Tactical) {
  const { role, path, loaded } = t.units[t.selected]
  return 4 + t.burners + loaded - (t.wise === 'grenade' ? 2 : 0) + (path.includes('demolition') ? 2 : 0) + (role === 'Sapper' ? (path.includes('specialist') ? 3 : 1) : 0)
}

// Use one calculation for the targeting preview and the actual attack.
// A tank contributes once, even when several simultaneous blasts reach it.
export function blastPlan(t: Tactical, center: number, grenade: boolean) {
  const waves: { center: number; power: number; cells: number[] }[] = []
  const damage = new Map<number, number>()
  const tanks = new Set<number>()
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
        if (t.field.tanks.includes(p) && !tanks.has(p)) {
          tanks.add(p)
          waves.push({ center: p, power: 5, cells: [] })
        }
      }
  }
  return { waves, damage }
}
