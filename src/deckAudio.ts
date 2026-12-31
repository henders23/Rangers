// Both camera modes use the same resolved trigger and contact. Never roll combat again for sound.
import { bought, pitch, shots, reports, strikes, type Effect } from './audio.ts'
import type { Foley } from './foley.ts'
import { gunId, rigId } from './opposition.ts'
import type { Cue, Unit } from './tactics.ts'

type Fire = Extract<Cue, { kind: 'fire' }>
type Layer = { name: Effect | Foley; gain: number; rate: number; delay: number }
const layer = (name: Layer['name'], gain: number, rate = 1, delay = 0): Layer => ({ name, gain, rate, delay })

export const voiceId = (u: Unit) => u.hostile || u.id > 14 ? -1 : rigId(u)

function weapon(u: Unit) {
  return u.body === 'walker' ? 'railgun' : u.body === 'drone' ? 'pulse' : bought[gunId(u)]?.[0] ?? shots[rigId(u)] ?? 'rifle'
}

// What a bought gun sounds like when it isn't a recording of somebody else's.
const own: Record<number, Layer[]> = {
  15: [layer('shotgun', 0.95), layer(reports[0], 0.55, 0.62)],
  17: [layer('zap', 0.8), layer('pulse', 0.3, 1.35)],
  19: [layer('rivet', 0.95), layer('pierce', 0.22, 1.5, 0.015)],
  20: [layer('pipe', 0.95), layer(reports[1], 0.3, 0.8)],
  22: [layer('hook', 0.95), layer('blade-metal', 0.2, 0.8, 0.01)],
}

export function reloadSound(u: Unit): Effect {
  const gun = weapon(u)
  return gun === 'rifle' ? 'reload' : `reload-${gun}`
}

export function footfall(u: Unit, dirt: boolean): Layer {
  if (u.body === 'drone') return layer('hover', 0.4)
  if (u.body === 'walker') return layer(dirt ? 'step-heavy-dirt' : 'step-heavy', 0.8)
  const heavy = u.role === 'Loader' || u.path.includes('plate')
  return layer(dirt ? 'step-dirt' : 'step', heavy ? 0.65 : 0.5, heavy ? 0.84 : 1)
}

export function muzzle(u: Unit, shot: Fire, indoors: boolean, take: number): Layer[] {
  if (shot.attack === 'melee') return [layer('blade', 0.85)]
  const id = gunId(u)
  const name = weapon(u)
  const rate = bought[id]?.[1] ?? pitch[id] ?? 1
  const burst = shot.attack === 'suppress'
  if (own[id]) {
    // One pull or three. A gun that's quick already doesn't need the help.
    const again = burst ? id === 20 ? [0.42] : id === 17 ? [0.24, 0.48] : [0.17, 0.34] : []
    const cues = [...own[id], ...again.map((delay, i) => layer(own[id][0].name, 0.7 - 0.1 * i, 0.96, delay))]
    if (indoors && (id === 15 || id === 20)) cues.push(layer('casing', id === 15 ? 0.45 : 0.38, id === 15 ? 0.62 : 0.9, id === 15 ? 0.7 : 0.4))
    return cues
  }
  const cues = [layer(name, name === 'rifle' ? 0.64 : 0.86, rate)]
  if (id === 18) cues.push(layer('spin', 0.32))
  if (name === 'rifle' || name === 'rotary' || name === 'sniper') {
    const speed = rate * (name === 'sniper' ? 0.76 : name === 'rotary' ? 0.91 : 1)
    cues.push(layer(reports[take % 3], name === 'rotary' ? 0.5 : 0.67, speed))
    if (burst) {
      cues.push(layer(reports[(take + 1) % 3], 0.51, speed, 0.082))
      cues.push(layer(reports[(take + 2) % 3], 0.42, speed, 0.166))
    }
    if (indoors) cues.push(layer('casing', 0.38, rate, burst ? 0.46 : 0.32))
  }
  return cues
}

const ricochets = ['ricochet', 'ricochet-chip', 'ricochet-spark'] as const

export function contact(target: Unit, shot: Fire, take: number, indoors = false): Layer[] {
  if (!shot.hit) {
    if (shot.struck === 'cover' || shot.gone) {
      const debris = [layer('armor', 0.32, 0.64), layer('splinter', shot.gone ? 0.95 : 0.52, shot.gone ? 0.7 : 1)]
      if (shot.gone) debris.push(layer(indoors && shot.to % 3 === 0 ? 'glass' : 'collapse', 0.48, 1.2, 0.08))
      return debris
    }
    return shot.attack === 'melee' ? [] : [layer('passBy', shot.attack === 'suppress' ? 0.75 : 0.55)]
  }
  const machine = target.body === 'walker' || target.body === 'drone'
  const hit: Layer[] = []
  if (shot.attack === 'melee') {
    const plated = shot.struck === 'plate' || target.role === 'Loader' || target.path?.includes('plate')
    hit.push(layer(machine ? 'blade-machine' : plated ? 'blade-metal' : 'blade-body', 0.9))
  } else if (shot.struck === 'plate') {
    hit.push(layer('armor', 0.76, 1.2), layer(ricochets[take % ricochets.length], 0.32, 1.08, 0.025))
  } else if (machine) {
    hit.push(layer('pierce', 0.72, 0.92), layer('hull-spall', 0.34, 1.5, 0.04))
  } else {
    hit.push(layer(strikes[take % 3], shot.down ? 1 : 0.88))
  }
  if (shot.down) hit.push(machine ? layer('wreck', 0.46, 1.7, 0.16) : layer('collapse', 0.72, 1, 0.16))
  return hit
}
