import type { Battle } from './battle.ts'
import type { Campaign } from './campaign.ts'

// Whoever has the conn gets to give one order of their own. Commanders get to give two.
export type Call = { name: string; detail: string; line: string }
export const calls: Call[] = [
  { name: 'Tape and swearing', detail: 'Every broken room fixed at once, and +4 hull', line: '“It’ll hold. Don’t lean on it.”' },
  { name: 'Borrow from the lights', detail: 'All of your shields back', line: '“You will not need the lights.”' },
  { name: 'Behind the doors', detail: 'Every hit does half damage, rounded down, for 20 seconds', line: '“If you’re not shooting, get behind a door.”' },
  { name: 'Wake everybody up', detail: 'Guns charge twice as fast for 20 seconds', line: '“It isn’t legal. It’s very good.”' },
  { name: 'One clean shot', detail: 'Your main battery’s next shot does triple damage and can’t miss', line: '“Nobody breathe.”' },
  { name: 'Both tubes', detail: 'Two torpedoes, now, that don’t come out of your rack', line: '“These two are mine.”' },
  { name: 'The bad spot', detail: 'Your target’s shields are knocked out', line: '“There. Hear that?”' },
  { name: 'Somewhere else', detail: 'Nothing can hit you for 8 seconds, and the guns keep charging', line: '“Hold on to something you like.”' },
  { name: 'Let me talk to them', detail: 'Every enemy holds fire for 10 more seconds', line: '“I was at the academy with one of those captains. I was a disappointment to him.”' },
  { name: 'A word in the right ear', detail: 'Any heavy salvo they’re loading is lost, and they hold fire 6 more seconds', line: '“Somebody over there owes me money. He’s just paid.”' },
]
export function conn(g: Campaign) {
  const { heads, conn } = g.command
  return heads.includes(conn) && conn >= 0 ? conn : heads.find((id) => id >= 0) ?? -1
}
export const callsLeft = (g: Campaign) => {
  const id = conn(g)
  return id < 0 ? 0 : g.command.rank[id] >= 3 ? 2 : 1
}
// Would it do anything? You only get the one.
export function callUseful(b: Battle) {
  const e = b.enemies[b.index]
  return [
    b.hp < b.full || b.deck.damage.some((d) => d.kind), b.shield < b.cap, !b.doors, !b.rush, !b.clean,
    true, e?.shield > 0 || e?.rooms.some((r) => r.name === 'Shields' && !r.out), !b.ghost, true, true,
  ][b.call.id]
}
export const callReady = (b: Battle) => b.call.id >= 0 && b.call.left > 0 && !b.boarding && b.intrusion === 'clear' && (!b.paused || b.elapsed > 0) && callUseful(b)
