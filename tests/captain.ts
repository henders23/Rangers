import { aim, type Battle, canDodge, evade, find, locking, outcome, step } from '../src/battle.ts'
import { muster } from '../src/engineering.ts'
import { fire } from './fixtures.ts'

// A competent watch officer: shoots at the guns while something heavy's loading,
// takes the shields apart the rest of the time, dodges when there's a dodge to be
// had and sends the crews where the damage is.
export function fight(b: Battle, random = () => 1, stop = (_: Battle) => false) {
  for (let i = 0; i < 2400 && !outcome(b) && !stop(b); i++) {
    b.paused = false
    b.pod = false
    const e = b.enemies[b.index], field = find(e, 'Shields')
    aim(b, (e.big || !field || field.out) && !e.braced ? 0 : !field || field.out ? e.rooms.length - 1 : 1)
    muster(b.deck)
    fire(b)
    if (canDodge(b) && b.enemies[locking(b)].timer < 3) evade(b)
    step(b, 0.25, random)
  }
  return outcome(b)
}
// Open a hole for the shuttle without waiting for one.
export const crack = (b: Battle) => void (b.enemies[b.index].stage ||= 1)
