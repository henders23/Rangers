import { fieldWidth } from './battlefield.ts'
import { nextOut } from './lights.ts'
import { equipEnemy } from './opposition.ts'
import { deckPlan } from './operations.ts'
import { heightAt } from './battlefield.ts'
import type { Tactical, Unit } from './tactics.ts'

// Post Forty's own people, lying where they fell. They stay down while there's a light on them.
export type Dead = { at: [number, number]; slot: number; name: string; body: 'human' | 'veyri' }
export const coldOnes = (t: Tactical) => t.units.filter((u) => u.cold)
// Whoever's going to be on their feet at the end of this turn.
export const stirring = (t: Tactical) => {
  const cells = new Set(nextOut(t)?.cells)
  return coldOnes(t).filter((u) => cells.has(u.pos))
}
// Somebody's still going to get up, so nobody can call it a night.
export const restless = (t: Tactical) => t.lights?.state !== 'held' && coldOnes(t).length > 0

export function layOut(t: Tactical, dead: Dead[], health: number) {
  const like = t.units.find((u) => u.hostile)!, seen: Record<string, number> = {}
  for (const { at, slot, name, body } of dead) {
    const e: Unit = structuredClone(like), n = (seen[name] = (seen[name] ?? 0) + 1)
    equipEnemy(t, e, slot)
    Object.assign(e, {
      name: name + ['', ' II', ' III', ' IV', ' V', ' VI'][n - 1], body, pos: at[1] * fieldWidth + at[0], max: health, hp: 0, cold: true, husk: true,
      leader: false, alert: false, inbound: false, intel: 'Gets up when it’s dark. Black-glass Husk. Shatters on death, 3 damage to adjacent Husks, 1 to everyone else.',
    })
    t.units.push(e)
  }
}
export function wake(t: Tactical) {
  const up: Unit[] = []
  for (const u of coldOnes(t)) {
    if (!t.lights?.dark.has(u.pos)) continue
    const free = (p: number) => !t.cover.includes(p) && !t.units.some((v) => v !== u && v.hp && v.pos === p)
    // Somebody's standing on them. They get up beside.
    const at = free(u.pos) ? u.pos : [1, -1, fieldWidth, -fieldWidth].map((d) => u.pos + d).find((p) => heightAt(t.field, p) === heightAt(t.field, u.pos) && !t.walls.includes(p) && !t.field!.gone.includes(p) && !t.field!.steps.includes(p) && free(p))
    if (at === undefined) continue
    Object.assign(u, { pos: at, hp: u.max, cold: false, alert: true, arrived: t.round + 1 })
    up.push(u)
  }
  return up.length ? (up.length > 1 ? up.length + ' of the dead get up' : 'One of the dead gets up') : ''
}
// On their feet since the lights last went.
export const upAgain = (t: Tactical, u: Unit) => !!u.husk && !!u.hp && u.arrived >= t.round
export const deadOf = (t: Tactical) => deckPlan(t)?.dead ?? []
