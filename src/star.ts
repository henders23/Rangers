import type { Battle } from './battle.ts'
import { muster } from './engineering.ts'

// The pulsar. It turns like a lighthouse, and every so often the beam comes over you.
// While it does, the black ship can't see and you can. That's the only time you can hit it.
// Halfway there you've lost your guns and your lights on purpose. It hunts by ear, and the
// beam's the only thing louder than your engines.
//   hunted  it's behind you, and shooting
//   dark    everything's off. Run the engines while it can't hear them
//   found   it heard you. One heavy salvo, and then it's lost you again
//   away    one more flash, and it goes straight past
export type Star = {
  state: 'hunted' | 'dark' | 'found' | 'away' | 'gone'
  // Seconds until the beam comes round, and how much longer it's here for.
  next: number
  light: number
  // How far you've got, from nothing to one, in this half of it.
  gone: number
  // Seconds since the lights went out.
  clock: number
  burn: boolean
  noise: number
  // Somebody put it on before all this started.
  kettle: 'cold' | 'whistling' | 'off'
  // How many times it's found you.
  heard: number
}
// All of these are in the fight's own time, which runs at half speed.
export const every = 9, flash = 2.6, first = 5
// How long the first half takes if you never touch its reactor, and how much quicker it is with that broken.
export const chase = 34, lead = 2
// Seconds of engine to get round the far side.
export const haul = 13, drift = 0.1
export const boil = 10, whistle = 0.3
export const lock = 3, parting = 3.4
export const newStar = (): Star => ({ state: 'hunted', next: first, light: 0, gone: 0, clock: 0, burn: false, noise: 0, kettle: 'cold', heard: 0 })
export const lit = (s: Star) => s.light > 0
export const hidden = (s?: Star) => !!s && s.state !== 'hunted'
// How close it is, from nothing to one. It goes to and fro, and it isn't in step with the star.
export const near = (s: Star) => 0.5 - 0.5 * Math.cos((2 * Math.PI * (s.clock + 1)) / 12)
export const loudness = (s: Star) => 0.15 + 0.75 * near(s) ** 2

export const canBurn = (b: Battle) => !!b.star && (b.star.state === 'dark' || b.star.state === 'found') && b.hp > 0
export function engines(b: Battle) {
  if (canBurn(b)) b.star!.burn = !b.star!.burn
}
export function lift(b: Battle) {
  if (b.star?.kettle === 'whistling') b.star.kettle = 'off'
}
function goDark(b: Battle, s: Star) {
  Object.assign(s, { state: 'dark', gone: 0, light: 0, clock: 0, noise: 0, next: every * 0.75 })
  const e = b.enemies[0]
  Object.assign(e, { big: false, incoming: false, to: 'p' })
  b.dodging = false
  b.shield = b.regen = 0
  // Nobody's got anything else to do.
  muster(b.deck)
  const { d } = b.battery!
  d.shots.length = 0
  d.locks.fill(null)
  b.event = 'Everything’s off.'
}
// `shot` lands what it's got on you, by the same rules as any other.
export function turnStar(b: Battle, dt: number, shot: () => void) {
  const s = b.star!, e = b.enemies[0]
  if (lit(s)) {
    s.light = Math.max(0, s.light - dt)
    if (s.state === 'away' && !lit(s)) s.state = 'gone'
  }
  else if ((s.next -= dt) <= 0) {
    s.light = s.state === 'away' ? parting : flash
    s.next = every - flash
  }
  if (s.state === 'hunted') {
    s.gone += (dt / chase) * (e.rooms[2].out || e.rooms[2].jam > 0 ? lead : 1)
    // Don't cut a flash short. You've just fired everything into it.
    if (s.gone >= 1 && !lit(s)) goDark(b, s)
    s.gone = Math.min(1, s.gone)
    return
  }
  s.clock += dt
  if (s.state === 'away' || s.state === 'gone') return
  if (s.kettle === 'cold' && s.clock >= boil) s.kettle = 'whistling'
  s.gone += (dt / haul) * (s.burn ? 1 : drift)
  if (s.gone >= 1) {
    Object.assign(s, { state: 'away', gone: 1, burn: false, noise: 0, light: 0, next: 1.4, kettle: 'off' })
    e.big = false
    b.event = 'You’re round.'
    return
  }
  if (s.state === 'found') {
    if ((e.timer -= dt) > 0) return
    shot()
    s.state = 'dark'
    s.noise = 0.3
    e.big = false
    return
  }
  const loud = (s.burn ? loudness(s) : 0) + (s.kettle === 'whistling' ? whistle : 0)
  s.noise = Math.max(0, s.noise + dt * (lit(s) ? -0.2 : loud || -0.05))
  if (s.noise < 1) return
  Object.assign(s, { state: 'found', noise: 1, heard: s.heard + 1 })
  Object.assign(e, { big: true, to: 'p', timer: lock, load: lock, room: s.heard % 4 })
  b.event = 'It’s heard you.'
}
export const starOutcome = (b: Battle) => (b.star!.state === 'gone' ? 'won' : '')
