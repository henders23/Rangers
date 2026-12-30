import type { Campaign } from './campaign.ts'
import { cr, press, shell, shut, type Art } from './home.ts'
import { portrait } from './pages.ts'
import { firstRecruit, isRecruit, recruit, recruits, trades } from './recruits.ts'
import { eligible, profiles } from './roster.ts'
import { boarders, greenXp } from './tale.ts'
import { worlds } from './starmap.ts'
import { docks, port } from './voyage.ts'

// Soldiers for hire. Every port has a few, and they're different people each mission. Nobody's in two places at
// once, and nobody you've hired is ever for sale again, whatever happened to them.
export const bunks = 8, each = 3, off = 6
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
export function forHire(g: Campaign, at = g.tale!.at) {
  const t = g.tale!, i = docks.indexOf(at)
  if (t.founding || !port(t, at)) return []
  // The fleet's the last on the list, and it has whoever's left.
  return deal(g).slice(i * each, i * each + (i === docks.length - 1 ? off : each)).filter((id) => !t.hands?.includes(id))
}
export const hired = (g: Campaign) => boarders(g.tale!).filter(isRecruit)
// Nobody charges a crew that's nearly gone, or there'd be no way back from it.
export const few = 4
export const price = (g: Campaign, id: number) => boarders(g.tale!).length < few ? 0 : profiles[id].cost
export const canHire = (g: Campaign, id: number) => g.tale!.step === 'home' && !g.tale!.trip && forHire(g).includes(id) && hired(g).length < bunks && g.credits >= price(g, id)
export function hire(g: Campaign, id: number) {
  if (!canHire(g, id)) return false
  const t = g.tale!, m = g.roster.members[id]
  const fee = price(g, id)
  g.credits -= fee
  t.hands = [...(t.hands ?? []), id]
  m.hired = true
  m.xp = greenXp(g)
  m.rank = Math.min(3, eligible(m))
  g.log.unshift('Day ' + g.day + '  /  Hired ' + profiles[id].name + ' at ' + worlds[t.at].name + '. ' + (fee ? fee + ' CR.' : 'No fee.'))
  return true
}

export function hiringPage(g: Campaign, art: Art, head: string) {
  const t = g.tale!, here = forHire(g), mine = hired(g), full = mine.length >= bunks
  const cards = here.map((id) => {
    const r = recruit(id)!, trade = trades[r.trade]
    return `<article><img src="${art(portrait(id)!)}" alt=""><div><h3>${r.name}</h3><small>${r.from} ${trade.name.toLowerCase()}. ${trade.does}.</small><p>“${r.says}”</p>${press('t-hire:' + id, 'Hire · ' + (price(g, id) ? cr(price(g, id)) : 'no fee'), 'o-do', !canHire(g, id))}</div></article>`
  }).join('')
  const beds = Array.from({ length: bunks }, (_, i) => mine[i] === undefined ? '<figure class="empty"></figure>' : `<figure><img src="${art(portrait(mine[i])!)}" alt=""><figcaption>${profiles[mine[i]].name}</figcaption></figure>`).join('')
  return shell('hiring', head + `<section class="h-wall"><h1>For hire at ${worlds[t.at].name.replace(/^The /, 'the ')}</h1>${here.length ? `<div class="h-cards n${here.length}">${cards}</div>` : '<p>Nobody else is looking for work here. There’ll be new faces after the next mission.</p>'}</section>`,
    `<header class="o-purse"><b>${cr(g.credits)}</b>${press('settings', 'Menu', 'o-ghost')}</header><div class="o-title pad"><h2>Your bunks</h2>${shut}</div><div class="o-body"><div class="h-beds">${beds}</div>
    <p>${full ? 'Every bunk’s taken.' : boarders(t).length < few ? 'They’ve heard how few of you are left. They won’t take a fee.' : 'They’ll come on any squad job, and they can die on one.'} If one goes down, you’ve got three turns to reach them.</p></div>`)
}
