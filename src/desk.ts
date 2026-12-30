import type { Campaign } from './campaign.ts'
import { decisions } from './missions.ts'
import type { Tale } from './tale.ts'
import { folk, lockers } from './mess.ts'
import { kit, medals, profiles, ranks, unset } from './roster.ts'
import { injuries, talentInfo, learnt } from './training.ts'
import { portrait } from './pages.ts'
import { activeStories, chosenPath, phase, stories } from './crewStories.ts'
import { isRecruit, recruit, trades } from './recruits.ts'
import { whereabouts } from './below.ts'
import { hands, handsOf, learned } from './hands.ts'

export const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const name = (id: number) => profiles[id].name
const note = (title: string, text: string) => `<article><h3>${title}</h3><p>${text}</p></article>`
export function crewReady(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (g.tale?.lost.includes(id)) return false
  return learnt(m.rank, m.xp) > m.path.length || unset(m)
}
export function decisionsMade(t: Tale) {
  const lines = t.box ? [t.box === 'sold' ? 'You sold the black box unread.' : 'You opened the black box.'] : []
  for (const d of Object.values(decisions)) {
    const pick = d.options[t[d.field]]
    if (pick)
      lines.push(
        d.field === 'choice' && t.choice === 'stayed' && t.watch
          ? `You stayed at Redline-9 and rescued ${t.watch.rescued}.`
          : pick.log,
      )
  }
  return lines
}
export const status = (g: Campaign, id: number) =>
  ({ taken: 'Captured', lent: 'On loan', lost: 'Lost', mess: 'In the mess', post: 'At their post', bunks: 'Off watch', sickbay: 'Recovering' })[whereabouts(g)[id]]
// All anybody knows about somebody you hired is what they said when you did.
function signedOn(id: number) {
  const r = recruit(id)!, trade = trades[r.trade].name.toLowerCase()
  return `${r.from} ${trade}, signed on as ${r.name}. “${r.says}”`
}
export const past = (id: number) =>
  lockers[id]?.past ??
  (isRecruit(id) ? signedOn(id) : undefined) ??
  (id === 4
    ? 'Pilots Kestrel 9. When a heavy salvo is coming in, Sira is the one who has to get the ship out of its way.'
    : 'Runs signals aboard Kestrel 9. Juno listens for distress calls and jams enemy systems.')
export const partners = (g: Campaign, id: number) =>
  g.tale!.watch?.bonds.flatMap((key) => {
    const pair = key.split(':').map(Number)
    return pair.includes(id) ? pair.filter((i) => i !== id).map(name) : []
  }) ?? []
export function memories(g: Campaign, id: number) {
  const t = g.tale!, l = lockers[id]
  const lived = stories
    .filter((a) => a.who === id && t.done.includes(a.job))
    .map((a) => {
      const path = chosenPath(g, a)
      return path ? path.reply + (phase(g, a) === 'kept' ? ' ' + path.later : '') : a.title
    })
  return [...lived, activeStories(g).find((a) => a.who === id)?.ask, t.keepsakes.includes(id) && l?.keep[2]].filter((x): x is string => !!x)
}
export function service(g: Campaign, id: number) {
  const m = g.roster.members[id]
  return `${ranks[m.rank].name} · ${m.missions} sorties · ${m.kills} kills · ${m.xp} XP · ${m.wounds} wounds${m.injury ? ' · ' + injuries[m.injury].join(' ') : ''}${medals(m)
    .map(([title, why]) => '<br>★ ' + title + ' · ' + why)
    .join('')}`
}
// Everything on record about one of the crew. A portrait anywhere outside the ship's own screen opens it.
export function personnelFile(g: Campaign, id: number, art: (key: string) => string) {
  const t = g.tale!, p = profiles[id], m = g.roster.members[id], links = partners(g, id)
  const post = hands.findIndex((h) => h.face === id)
  return `<div class="dispatch"><header><h1>${name(id)}</h1><button data-act="dismiss-file">Back</button></header><div class="sheets">
    <div class="person"><img src="${art(portrait(id)!)}" alt=""><div>${note(folk[p.origin] + ' · ' + p.role + ' · ' + status(g, id), past(id))}</div></div>
    ${post < 0 || !t.watch ? '' : note('Bridge service', [
      hands[post].job + ' · ' + handsOf(g)[post].xp + ' XP',
      ...learned(post, handsOf(g)[post]).map(([, title, detail]) => title + ' · ' + detail),
    ].join('<br>'))}
    ${note('Combat', [p.skill, ...m.path.map((skill) => talentInfo(id, skill).join(' · ')), [m.gun, m.weapon, m.nade].reduce((all, n) => all + (n ? ' · ' + kit[n].name : ''), kit[m.gear].name)].join('<br>'))}
    ${note('Personal story', memories(g, id).join('<br>') || 'No outstanding requests.')}
    ${note('Relationships', links.length ? 'Trusted partners · ' + links.join(', ') : 'No recorded bonds yet.')}
    ${note('Service record', service(g, id))}</div></div>`
}
