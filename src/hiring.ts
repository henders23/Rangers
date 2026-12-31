import type { Campaign } from './campaign.ts'
import { firstRecruit, isRecruit, recruits } from './recruits.ts'
import { eligible, profiles } from './roster.ts'
import { boarders, greenXp, named } from './tale.ts'

// Soldiers for hire, off the Roster. There are three new faces after every mission, and four people with a name for
// themselves who turn up as the story goes on. Nobody you've hired is ever for sale again, whatever happened to them.
export const bunks = 8, each = 3
const deal = (g: Campaign) => {
  const t = g.tale!, all = recruits.map((_, i) => firstRecruit + i)
  let n = ((t.watch?.seed ?? 1) ^ (t.mission * 2654435761)) >>> 0
  const roll = (of: number) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return Math.floor(n / 4294967296 * of)
  }
  for (let i = all.length - 1; i > 0; i--) {
    const j = roll(i + 1);
    [all[i], all[j]] = [all[j], all[i]]
  }
  return all
}
export function forHire(g: Campaign) {
  const t = g.tale!
  if (t.founding) return []
  const known = Object.keys(named).map(Number).filter((id) => t.mission > named[id] || (t.mission === named[id] && t.step === 'home'))
  return [...known, ...deal(g).slice(0, each)].filter((id) => !t.hands?.includes(id))
}
export const hired = (g: Campaign) => boarders(g.tale!).filter(isRecruit)
// Nobody charges a crew that's nearly gone, or there'd be no way back from it.
export const few = 4
export const price = (g: Campaign, id: number) => boarders(g.tale!).length < few ? 0 : isRecruit(id) ? profiles[id].cost : 300
export const canHire = (g: Campaign, id: number) => forHire(g).includes(id) && hired(g).length < bunks && g.credits >= price(g, id)
export function hire(g: Campaign, id: number) {
  if (!canHire(g, id)) return false
  const t = g.tale!, m = g.roster.members[id]
  const fee = price(g, id)
  g.credits -= fee
  t.hands = [...(t.hands ?? []), id]
  m.hired = true
  m.xp = greenXp(g)
  m.rank = Math.min(3, eligible(m))
  g.log.unshift('Day ' + g.day + '  /  Hired ' + profiles[id].name + '. ' + (fee ? fee + ' CR.' : 'No fee.'))
  return true
}
