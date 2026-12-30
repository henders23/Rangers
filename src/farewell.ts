import { eulogy } from './eulogies.ts'
import { dilemma, type Art } from './home.ts'
import { portrait } from './pages.ts'
import { isRecruit, recruit } from './recruits.ts'
import { profiles } from './roster.ts'
import { absent, boarders, jobById, unread, type Tale } from './tale.ts'
import { keepIcon } from './below.ts'
import type { Campaign } from './campaign.ts'
import type { Line } from './mess.ts'
import { about } from './without.ts'

// Somebody hasn't come home. Before anything else happens aboard, one of the crew says something about them, and
// then the Captain does. It changes nothing, except what's read out at the end.
export const mourned = (t: Tale) => t.step !== 'home' || t.mission >= 12 || t.founding || t.news || t.report || t.trip || t.stop || unread(t)
  ? undefined : t.lost.find((id) => t.fallen?.[id] && t.fallen[id].said === undefined)
// The first of them who's here to say it, and isn't talking about somebody else who's gone.
export function mourner(t: Tale, id: number): Line {
  const here = boarders(t), away = absent(t), others = t.lost.filter((i) => i !== id), { by } = eulogy(id)
  return by.find(([who, line]) => here.includes(who) && !away.has(who) && !about(line, others)) ?? by.at(-1)!
}
const title = (id: number) => { const was = recruit(id)?.name, now = profiles[id].name; return was && was !== now ? `${was}, “${now}”` : now }
export function farewellPage(g: Campaign, id: number, art: Art) {
  const t = g.tale!, f = t.fallen![id], n = Math.max(1, g.roster.members[id].missions)
  const keep = isRecruit(id) ? '' : keepIcon(g, id, art)
  return dilemma(g, art, {
    cls: 'farewell', title: title(id), picture: 'room-glass',
    text: `${profiles[id].role}. ${n} ${n > 1 ? 'jobs' : 'job'} with us.<br>Killed on day ${f.day}. ${jobById(f.job).title}.`,
    photo: `<div class="o-photo"><img src="${art(portrait(id)!)}" alt="">${keep}</div>`,
    plea: mourner(t, id), ask: 'Say something, Captain.',
    answers: eulogy(id).words.map((label, i) => ({ act: 't-rest:' + i, label })),
  })
}
export function layToRest(g: Campaign, said: number) {
  const t = g.tale!, id = mourned(t)
  if (id === undefined || (said !== 0 && said !== 1)) return false
  t.fallen![id].said = said
  // Under the line that's in the logbook already.
  const page = t.watch?.pages.findLast((p) => p.title === 'In memory of ' + profiles[id].name)
  if (page) page.text += ' “' + eulogy(id).words[said] + '”'
  return true
}
