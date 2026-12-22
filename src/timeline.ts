import { missions, story, type Campaign, type Mission } from './campaign.ts'
import { friends, reckonings } from './conduct.ts'
import { ports } from './frontier.ts'
import { actNumber, chapters, numerals, eligible, length, pending } from './story.ts'

// What each act came down to, in the player's own words.
const signed: [mission: string, pick: (g: Campaign) => string, words: Record<string, string>][] = [
  ['gate', (g) => (g.ending ? (/patrol/.test(g.ending) ? 'patrol' : 'open') : ''), { open: 'Left the gate open to everyone', patrol: 'Gave the gate to the Patrol' }],
  ['vault', (g) => (g.alliance < 0 ? '' : String(g.alliance)), { 0: 'Signed with the Human Patrol', 1: 'Signed with the Veyri Accord', 2: 'Signed with the Machine Choir' }],
  ['auction', (g) => g.conduct.deeds.tender ?? '', { refuse: 'Turned the Concession down', retain: 'Took the Concession’s retainer', wire: 'Took the retainer, and recorded it' }],
  ['ninth', (g) => g.conduct.deeds.comptroller ?? '', { court: 'Put Tolliver on trial', erase: 'Shot Tolliver, and burned the file', chair: 'Put Tolliver on shift', renew: 'Renewed the Concession’s contract' }],
  ['dawn', (g) => g.finale.replace(/\d+$/, ''), { charter: 'Gave every port a key', keeper: 'Left it to an ally', tolliver: 'Left it to Tolliver', shift: 'Put the twelve back on shift', volunteer: 'Let a Ranger take the chair' }],
]
export const verdictOf = (g: Campaign, id: string) => {
  const row = signed.find(([m]) => m === id)
  return row ? (row[2][row[1](g)] ?? '') : ''
}
// How far in you are. Skipped chapters count as behind you, so old captains aren't sent back.
export function progress(g: Campaign) {
  const done = missions.filter((m) => m.story && g.completed.includes(m.id)).map((m) => m.story)
  return Math.max(0, ...done)
}
function row(g: Campaign, m: Mission | undefined, n: number, current: boolean) {
  if (!m) return `<li class="ahead"><b>${n}</b><div><strong>Sealed</strong></div></li>`
  const done = g.completed.includes(m.id), deed = g.conduct.deeds[m.id]
  const choice = reckonings[m.id]?.options.find((o) => o.id === deed)
  return `<li class="${done ? 'done' : 'now'}"><b>${n}</b><div><strong>${m.title}</strong>
    <small>${ports[m.port]} · ${m.location}</small>
    ${done ? (choice ? '<em class="' + ((choice.dread ?? 0) > (choice.mercy ?? 0) ? 'red' : 'mint') + '">' + choice.label + '</em>' : '') : current ? `<button type="button" data-act="brief:${m.id}" class="secondary">Open briefing</button>` : ''}</div></li>`
}
export function timeline(g: Campaign) {
  const next = story(g), reached = progress(g), wait = pending(g)
  const here = next ? actNumber(next.story) : reached ? actNumber(Math.min(length, reached + Number(!wait && reached < length))) : 1
  const acts = chapters.map((name, i) => {
    const act = i + 1, open = act <= here
    const rows = [1, 2, 3].map((k) => {
      const n = i * 3 + k
      // Branches you didn't take stay off the page.
      const m = missions.find((x) => x.story === n && g.completed.includes(x.id)) ?? (next?.story === n ? next : undefined)
      if (!m && open && n < reached) {
        const passed = missions.find((x) => x.story === n && eligible(g, x))
        if (!passed) return `<li class="ahead"><b>${n}</b><div><strong>Before your time</strong></div></li>`
      }
      return row(g, m, n, m === next)
    })
    const verdict = verdictOf(g, ['gate', 'vault', 'auction', 'ninth', 'dawn'][i])
    return `<section class="act${open ? '' : ' shut'}${act === here && next ? ' here' : ''}">
      <header><small>Act</small><b>${numerals[i]}</b><h3>${open ? name : 'Not yet'}</h3></header>
      <ol>${rows.join('')}</ol>${verdict ? `<p class="verdict"><small>How it ended</small>${verdict}</p>` : ''}</section>`
  })
  const owed = friends(g)
  const sides = missions.filter((m) => !m.story && (m.id !== 'levy' || 'forty' in g.quarters.told))
  return `<div class="timeline">${acts.join('')}</div>
    <div class="ledgerRow"><section><h4>People who owe you</h4>${owed.length ? '<ul>' + owed.map((who) => '<li>' + who[0].toUpperCase() + who.slice(1) + '.</li>').join('') + '</ul>' : '<p>Nobody, so far. Mercy on the job is how you get some.</p>'}</section>
    <section><h4>Unfinished business</h4><ul>${sides.map((m) => `<li class="${g.completed.includes(m.id) ? 'done' : ''}">${g.completed.includes(m.id) ? m.title + ' · Done' : `<button type="button" data-act="brief:${m.id}">${m.title} · ${ports[m.port]}</button>`}</li>`).join('')}</ul></section></div>`
}
