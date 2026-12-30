import { posted } from './below.ts'
import type { Campaign } from './campaign.ts'
import { hands } from './hands.ts'
import { company, hasEngineer } from './tale.ts'

// The ship's crew. They never go on a mission, except AX-4, who guards the airlock until it signs on.
// Each works in one room, and that's where you talk to them. `hand` is their place in src/hands.ts.
export type Post = { room: number; who: number | 'Munoz'; name: string; job: string; does: string; hand?: number; figure: string }
const post = (hand: number, room: number, figure: string, job: string, does: string): Post => {
  const { who, face } = hands[hand]
  return { room, who: face as Post['who'], name: who, job, does, hand, figure }
}
const all: Post[] = [
  post(0, 0, 'post-sira', 'Pilot', 'Flies the ship and dodges heavy salvos.'),
  post(1, 5, 'post-juno', 'Signals', 'Runs signals, and jams enemy ships in a fight.'),
  post(2, 1, 'post-munoz', 'Engineer', 'Fixes whatever breaks in a ship fight.'),
  { room: 3, who: 5, name: 'AX-4', job: 'Airlock watch', does: 'Guards the airlock. It hasn’t joined the boarding party.', figure: 'post-ax4' },
]
// They come aboard one at a time in the days before Mission 1, so a room can still be waiting for somebody.
export const posts = (g: Campaign) => all.filter(({ who }) => {
  const t = g.tale!
  return typeof who === 'string' ? hasEngineer(t) : posted(t, who) && company(t).includes(who) && !t.lost.includes(who)
})
export const postAt = (g: Campaign, room: number) => posts(g).find((p) => p.room === room)
