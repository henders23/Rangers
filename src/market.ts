import { apply, limit, sway, type Effect } from './conduct.ts'
import type { Campaign } from './campaign.ts'

// Page nine money is hard to spend in a shop. Mrs Thrale sells off the back of a hospital ship,
// and she only knows people who've done things. She doesn't do refunds.
export const introduction = 4
export const welcome = (g: Campaign) => (g.conduct.dread >= introduction && g.conduct.dread > g.conduct.mercy) || owned(g)
const owned = (g: Campaign) => Object.values(g.conduct.locker).some((n) => n > 0)
export type Ware = keyof Campaign['conduct']['locker']
export const wares: Record<Ware, { name: string; cost: number; most: number; once?: boolean; detail: string; line: string; effect?: Effect }> = {
  red: {
    name: 'Red ampoules', cost: 450, most: 2,
    detail: 'Your next squad job: every Ranger gets 3 AP in rounds 1 and 2, and 1 AP in round 4 when it wears off. One box is used a job.',
    line: '“Off a trauma ward. They won’t miss them. Well, they will.”',
  },
  rota: {
    name: 'The other side’s rota', cost: 600, most: 2,
    detail: 'Your next squad job: their reinforcements come two rounds late. One is used a job.',
    line: '“A nice lad in their payroll office. Three children. Don’t ask me how I got him to do it.”',
  },
  burners: {
    name: 'Burners', cost: 1300, most: 1, once: true, effect: { dread: 1, trust: [[2, -1]] },
    detail: 'For good: every grenade does +3 damage. Page nine +1. IX-7 has treated what these do.',
    line: '“They’re banned in nine systems, love. This is the tenth.”',
  },
  widow: {
    name: 'The widowmaker', cost: 1600, most: 1, once: true, effect: { dread: 1 },
    detail: 'For good: your first torpedo in every battle does +45 damage. Page nine +1.',
    line: '“It was meant for a city. I’ve filed the number off.”',
  },
  hush: {
    name: 'Danger money', cost: 500, most: 9,
    detail: 'Everyone aboard who’s gone off you comes one step back. It won’t buy better than “Follows orders”, and the price goes up 250 CR each time.',
    line: '“You can’t buy respect. You can buy Tuesday to Friday.”',
  },
}
export const stock = (g: Campaign, ware: Ware) => g.conduct.locker[ware]
export const asking = (g: Campaign, ware: Ware) => wares[ware].cost + (ware === 'hush' ? 250 * stock(g, ware) : 0)
export const sour = (g: Campaign) => g.conduct.trust.map((n, id) => (n < 0 && n >= -limit && (id < 3 || g.roster.members[id].hired) ? id : -1)).filter((id) => id >= 0)
export function sells(g: Campaign, ware: Ware) {
  return welcome(g) && stock(g, ware) < wares[ware].most && g.credits >= asking(g, ware) && (ware !== 'hush' || sour(g).length > 0)
}
export function purchase(g: Campaign, ware: Ware) {
  if (!Object.hasOwn(wares, ware) || !sells(g, ware)) return
  const item = wares[ware], people = sour(g)
  g.credits -= asking(g, ware)
  g.conduct.locker[ware]++
  if (item.effect) apply(g, item.effect)
  if (ware === 'hush') for (const id of people) sway(g.conduct, id, 1)
  g.log.unshift('Day ' + g.day + '  /  Mrs Thrale. ' + item.name + '. No receipt.')
}
