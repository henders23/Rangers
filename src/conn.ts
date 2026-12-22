import type { Battle } from './battle.ts'
import type { Campaign } from './campaign.ts'

// Whoever has the conn gets to give one order of their own. Commanders get to give two.
export type Call = { name: string; detail: string; line: string }
export const calls: Call[] = [
  { name: 'Tape and swearing', detail: 'Every damaged station fixed at once, and +20 hull', line: '“It’ll hold. Don’t lean on it.”' },
  { name: 'Borrow from the lights', detail: 'Shields back to full', line: '“You will not need the lights.”' },
  { name: 'Behind the doors', detail: 'Every hit does half damage for 10 seconds', line: '“Everybody who isn’t shooting, get behind something that is.”' },
  { name: 'Wake everybody up', detail: 'Batteries charge twice as fast for 10 seconds', line: '“It isn’t legal. It’s very good.”' },
  { name: 'One clean shot', detail: 'Your next volley does triple damage', line: '“Nobody breathe.”' },
  { name: 'Both tubes', detail: 'Two torpedoes, now, that don’t come out of your rack', line: '“These two are mine.”' },
  { name: 'The bad spot', detail: 'Your target loses its shields and 15 off its generator', line: '“There. Hear that?”' },
  { name: 'Somewhere else', detail: 'Nothing can hit you for 4 seconds, and the batteries keep charging', line: '“Hold on to something you like.”' },
  { name: 'Let me talk to them', detail: 'Every enemy holds fire for 5 more seconds', line: '“I was at the academy with one of those captains. I was a disappointment to him.”' },
  { name: 'A word in the right ear', detail: 'Every heavy salvo they’ve loaded is lost', line: '“Somebody over there owes me money. I’ve told him what it costs.”' },
]
export function conn(g: Campaign) {
  const { heads, conn } = g.command
  return heads.includes(conn) && conn >= 0 ? conn : heads.find((id) => id >= 0) ?? -1
}
export const callsLeft = (g: Campaign) => {
  const id = conn(g)
  return id < 0 ? 0 : g.command.rank[id] >= 3 ? 2 : 1
}
export const callReady = (b: Battle) => b.call.id >= 0 && b.call.left > 0 && !b.boarding && b.intrusion === 'clear' && (!b.paused || b.elapsed > 0)
