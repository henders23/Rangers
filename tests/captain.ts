import { type Battle, evade, fire, locking, outcome, step } from '../src/battle.ts'

// A competent watch officer: strips the shields, saves the thrusters for heavy
// salvos and sends the crews where the damage is.
export function fight(b: Battle, random = () => 1, stop = (_: Battle) => false) {
  for (let i = 0; i < 1600 && !outcome(b) && !stop(b); i++) {
    b.paused = false
    b.pod = false
    b.system = b.enemies[b.index].generator ? 2 : 0
    const faults = b.deck.damage.flatMap((d, room) => (d.kind ? [room] : []))
    if (faults.length) b.deck.teams = [faults[0], faults[1] ?? (faults[0] + 1) % 4]
    fire(b)
    const lock = locking(b)
    if (lock >= 0 && b.enemies[lock].timer < 1) evade(b)
    step(b, 0.25, random)
  }
  return outcome(b)
}
// Open a hole for the shuttle without waiting for one.
export const crack = (b: Battle) => void (b.enemies[b.index].stage ||= 1)
