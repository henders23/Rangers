import type { Battle } from './battle.ts'
import type { Campaign } from './campaign.ts'
import { flightTime } from './duel/combat.ts'
import type { Tale } from './tale.ts'
import { ink } from './watch.ts'

// Kestrel 9 starts as scrap that flies, and she's better after every act. After Mission 3 Munoz gets to the bottom
// of the knocking. After Mission 6 she's wearing pieces of Vohn's fleet.
// The only thing saved is that you've seen it.
type Refit = { by: number; key: string; told: string; log: [title: string, text: string]; picture: string }
const refits: Refit[] = [
  { by: 3, key: 'ship.quiet', picture: 'engine-lamp', told: 'Munoz found the knocking. The leaks are plugged, the lights stay on, and the railgun won’t jam any more.',
    log: ['Munoz', 'Munoz found the knocking. It was three things, and one of them was Munoz’s own spanner. She’s quiet now.'] },
  { by: 6, key: 'ship.krell', picture: 'krell-plates', told: 'Munoz has bolted on plate and guns from forty dead Krell ships. There’s a name on the back of every plate, facing in.',
    log: ['Forty ships', 'Munoz bolted Krell plate on to her, from the ships that didn’t get away from Anchor-Point. There’s a name on the back of every plate, facing in.'] },
]
const past = (t: Tale, n: number) => !t.founding && (t.mission > refits[n].by || (t.mission === refits[n].by && t.step === 'home'))
export const rusty = (t: Tale) => !past(t, 0)
export const plated = (t: Tale) => past(t, 1)
// Which drawing of her it is. They're all on the same lines, so anything that fits one fits the lot.
const looks = ['-rust', '', '-krell']
const stage = (t: Tale) => plated(t) ? 2 : rusty(t) ? 0 : 1
export const look = (t: Tale) => looks[stage(t)]
// And how she looked before that, for the day it changes.
export const before = (t: Tale) => looks[Math.max(0, stage(t) - 1)]

// She's different, and you haven't looked at her since.
export const mended = (t: Tale) => t.watch && !t.founding && t.step === 'home' ? refits.find((r) => r.by === t.mission && !t.heard.includes(r.key)) : undefined
export function sawHer(g: Campaign) {
  const r = mended(g.tale!)
  if (!r) return
  g.tale!.heard.push(r.key)
  ink(g, r.picture, ...r.log)
}
// What Munoz did to her, on the page of the ship until the next mission.
export const latest = (t: Tale) => t.step === 'home' ? refits.find((r) => r.by === t.mission)?.told ?? '' : ''

// In a fight, the plate takes one heavy salvo that would have gone through her. Then the guns that came with it fire back at whoever that was.
export type Plate = { held: boolean; from: number; reply: number[] }
export function clad(t: Tale, b: Battle) {
  if (look(t)) b.hull = 'kestrel-hull' + look(t)
  if (plated(t)) b.plate = { held: false, from: -1, reply: [] }
}
export const holds = '<p>Once a fight, the Krell plate stops a heavy salvo and the Krell guns answer it.</p>'
export function takes(b: Battle, from: number) {
  const p = b.plate
  if (!p || p.held) return false
  Object.assign(p, { held: true, from, reply: [1.2, 1.5, 1.8] })
  return true
}
export function answer(b: Battle, dt: number) {
  const p = b.plate
  if (!p?.reply.length) return
  p.reply = p.reply.map((s) => s - dt)
  while (p.reply[0] <= 0) {
    p.reply.shift()
    if (!b.enemies[p.from]?.hp) continue
    const shot = { enemy: false, slot: 1, target: 'Weapons' as const, left: flightTime, miss: false, contact: p.from }
    b.battery!.d.shots.push(shot)
    b.battery!.events.push({ type: 'shot', shot, text: 'Krell guns answering' })
  }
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
