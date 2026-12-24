import type { Campaign } from './campaign.ts'

// Between jobs the ship is mostly people waiting. Give them something to do,
// and when one of them wants a word, have the word.
export type Duty = '' | 'drill' | 'sickbay' | 'workshop' | 'watch' | 'leave'
export const duties: Record<Exclude<Duty, ''>, { name: string; detail: string; room: number; best: number[]; bonus: string }> = {
  drill: { name: 'Drill deck', detail: '+6 XP a day, up to 100. After that it has to be real.', room: 2, best: [0, 3, 7], bonus: '+3 XP for everyone on the deck' },
  sickbay: { name: 'Sickbay', detail: 'The wounded come back twice as fast.', room: 1, best: [2, 8], bonus: 'Injuries heal without treatment' },
  workshop: { name: 'Workshop', detail: 'Strips salvage for 30 CR a day, until the hold’s empty. New job, new scrap.', room: 1, best: [5, 6, 11], bonus: '50 CR a day' },
  watch: { name: 'Listening watch', detail: 'Enemy reinforcements arrive a round late.', room: 1, best: [1, 4, 9, 10], bonus: '+5 aim for the squad' },
  leave: { name: 'Stood down', detail: 'Three days off mends some trust, up to “Listens”.', room: 2, best: [], bonus: '' },
}
export const newQuarters = () => ({
  open: '',
  // How many jobs the open conversation has been put off for.
  waited: 0,
  told: {} as Record<string, string>,
  // What the reserves have earned since the last job.
  tally: {} as Record<string, number>,
})
export type Quarters = ReturnType<typeof newQuarters>
export function validQuarters(q: Quarters) {
  const nat = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0
  const plain = (o: unknown) => !!o && typeof o === 'object' && !Array.isArray(o)
  return !!q && q.open === '' && nat(q.waited) && plain(q.told) && plain(q.tally) &&
    Object.values(q.told).every((v) => typeof v === 'string') && Object.values(q.tally).every(nat)
}

export const fit = (g: Campaign, id: number) => {
  const m = g.roster.members[id]
  return m.hired && m.returns <= g.day && !g.roster.slots.includes(id)
}
export const posted = (g: Campaign, duty: Duty) =>
  g.roster.members.flatMap((m, id) => (m.duty === duty && fit(g, id) ? [id] : [])).slice(0, duty ? duties[duty].room : undefined)
// 0 nobody, 1 somebody, 2 somebody who is good at it.
export function onWatch(g: Campaign) {
  const on = posted(g, 'watch')
  return on.length ? (on.some((id) => duties.watch.best.includes(id)) ? 2 : 1) : 0
}

