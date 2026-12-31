import type { Battle } from './battle.ts'
import type { Campaign } from './campaign.ts'
import type { Line } from './mess.ts'
import { hasEngineer, type Tale } from './tale.ts'
import { ink } from './watch.ts'

// Kestrel 9 starts as scrap that flies. She stays that way until Munoz gets to the bottom of the knocking, after Mission 3.
// The only thing saved is that it's been heard, or rather that it hasn't.
const fixed = 'ship.quiet', by = 3
export const rusty = (t: Tale) => !!t.founding || (t.mission <= by && !t.heard.includes(fixed))

// Munoz has something to show you. If you never go and look, it's still mended by the next mission.
export const mendDue = (g: Campaign) => {
  const t = g.tale!
  return !!t.watch && !t.founding && t.step === 'home' && t.mission === by && !t.trip && !t.news && rusty(t) && hasEngineer(t)
}
export const mending = {
  title: 'Listen', picture: 'engine-lamp', ask: 'The knocking’s stopped',
  said: [['Munoz', 'Listen.'], [0, 'I can’t hear anything.'], ['Munoz', 'No. Nor can I.']] as Line[],
  tips: ['The leaks are plugged and the lights stay on. The railgun won’t jam any more.'],
  go: 'Let’s see her',
}
export function mendShip(g: Campaign) {
  if (!mendDue(g)) return false
  g.tale!.heard.push(fixed)
  ink(g, mending.picture, 'Munoz', 'Munoz found the knocking. It was three things, and one of them was Munoz’s own spanner. She’s quiet now.')
  return true
}

// In a fight, the railgun's feed sticks once, when a big one's on its way. It clears itself, or you can kick it.
// Fight seconds. A real one's half as long.
export const clears = 3, kicked = 0.6
// `wait` is how many big ones to go, and `soon` how long after that. The crew need a moment to shout about one thing at a time.
export type Rust = { jam: number; wait: number; soon: number }
// The first fight's a lesson, and in front of the pulsar there's enough going on.
const smooth = ['founding-1', 'founding-12', 'tale-chase']
export function wearOut(t: Tale, b: Battle, id: string) {
  if (!rusty(t)) return
  // Mission 1 teaches you to dodge the first big one, so there it waits for the second.
  b.rust = { jam: 0, soon: 0, wait: smooth.includes(id) || b.firstFlight ? Infinity : id === 'tale-ambush' ? 2 : 1 }
}
// What the Ship tab says about it.
export const jamsOn = (t: Tale) => rusty(t) ? '<p class="o-warn">The railgun jams once a fight. Press Fire to kick it.</p>' : ''
export const jammed = (b: Battle) => !!b.rust?.jam
// Somebody's started loading a big one.
export function strain(b: Battle) {
  if (b.rust && --b.rust.wait === 0) b.rust.soon = 2
}
export function kick(b: Battle) {
  if (jammed(b)) b.rust!.jam = Math.min(b.rust!.jam, kicked)
}
export function unjam(b: Battle, dt: number) {
  const r = b.rust
  if (!r) return false
  if (r.soon && !(r.soon = Math.max(0, r.soon - dt))) r.jam = clears + dt
  r.jam = Math.max(0, r.jam - dt)
  return jammed(b)
}
