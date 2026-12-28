import { armed, impactTime, type Battle } from '../battle.ts'
import { enemyRate, flightTime, incoming, onClock, stations, type Duel } from './combat.ts'

// Campaign timers count down to impact. Independent duels charge first,
// then launch a projectile whose target stays fixed until it lands.
export function threat(d: Duel, b?: Battle) {
  if (b) {
    const other = b.paired ? -1 : b.enemies.findIndex(e => e.big && e.to === 'p' && !e.captured && armed(e))
    const index = other >= 0 ? other : b.index
    const e = b.enemies[index]
    if (!e || !armed(e) || e.captured) return
    const guarded = e.to === 'w' && b.aim?.kind === 'guard' ? b.aim : undefined
    const direct = e.to === 'p' || !!guarded?.cover
    const target = direct ? stations[e.room] : guarded?.name ?? 'Ally'
    return {
      target, direct, heavy: e.big, source: index !== b.index ? e.name : '',
      charge: Math.max(0, Math.min(1, 1 - e.timer/e.load)),
      seconds: onClock(impactTime(e)),
      evading: direct && e.big && b.dodging,
    }
  }
  const round = d.shots.find(s => s.enemy)
  const rate = enemyRate(d)
  if (!round && !rate) return
  const next = round ?? incoming(d)
  return {
    target: next.target, direct: true, heavy: next.slot === 2, source: '',
    charge: round ? 1 : d.enemyCharge, evading: !!round?.miss,
    seconds: onClock(round ? round.left : (1-d.enemyCharge)/rate + flightTime),
  }
}
