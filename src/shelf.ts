import type { Campaign } from './campaign.ts'
import type { Tactical } from './tactics.ts'
import type { Battle } from './battle.ts'
import { profiles } from './roster.ts'
import { scraped } from './moments.ts'
import type { Manifest } from './watch.ts'

// What's ended up on the shelf in the mess, and what's been scratched into the table under it.
type Shape = 'paper' | 'coin' | 'crate' | 'metal' | 'cloth' | 'cup' | 'tape' | 'bone'
export type Trophy = { job: string; name: string; line: string; shape: Shape }
const kept: Record<string, [name: string, shape: Shape, line: string]> = {
  'tale-scrap': ['A clamp bolt', 'metal', 'From the breaker’s dock. Moth’s old crew have asked for it back twice.'],
  'tale-toll': ['A cake tin', 'crate', 'Sira’s cousin wants the tin back. Nobody’s owned up to the cake.'],
  'tale-notice': ['A letter of apology', 'paper', 'From the second privateer. Very well written. Slightly burnt.'],
  'tale-ward': ['A ward bell', 'metal', 'Grist rings it when somebody’s discharged. Once each.'],
  'tale-letters': ['A postcard', 'paper', 'No address on it. It says the weather’s lovely.'],
  'tale-safe': ['A Krell coin', 'coin', 'It’s holding the galley door open. It’s the only thing that can.'],
  'tale-claim': ['The third share', 'crate', 'Still wrapped. Nobody’s come for it, and nobody’s opened it.'],
  'tale-vow': ['A Krell shoulder plate', 'metal', 'Hask put it there. It faces the wall. Leave it.'],
  'tale-ring': ['A strip of hand wrap', 'cloth', 'Ossa left this in the ring. The champion still wants it back.'],
  'tale-hush': ['A dead relay valve', 'tape', 'AX-4 dusts it on Tuesdays. Nobody’s asked.'],
  'tale-water': ['A tap', 'metal', 'The first one they turned back on. The children sent it.'],
  'tale-kit': ['An empty cold box', 'crate', 'Teller washed it out. There’s nothing in it now, and that’s the point.'],
  'tale-brig': ['Cobb’s handcuffs', 'metal', 'He arrested the kettle with them. We’ve lost the key.'],
  'tale-fine': ['A parking ticket', 'paper', 'A copy. Dovi’s got the real one in a frame.'],
  'tale-forty': ['A receipt', 'paper', 'Forty credits, paid in full. Moth’s had it laminated.'],
  'tale-chapel': ['A candle end', 'bone', 'Psalm lit it for the last service. A little wax remains.'],
  'tale-loader': ['A label, “87”', 'paper', 'Mule peeled it off and handed it to Tally. Tally handed it to the shelf.'],
  'tale-stock': ['A crate lid', 'crate', 'Black wood. Dutch uses it as a chopping board.'],
  'tale-repo': ['A returns slip', 'paper', 'Reason for return, “not for resale”. Signed by everybody.'],
  'tale-first': ['A hairpin', 'metal', 'Bent out of shape. Dutch says it’s retired.'],
  'tale-ash': ['Six cups', 'cup', 'One for each of them. They don’t get used for anything else.'],
  'tale-bread': ['Half a bag of flour', 'cloth', 'There’s a bullet in it. We’ve been baking round it.'],
  'tale-call': ['A microphone', 'tape', 'Nine days of calling wore the paint off. It still works.'],
  'tale-shift': ['A clocking-in card', 'paper', 'The last shift. Everybody clocked off at the same second.'],
  'tale-pilgrims': ['A hymn sheet', 'paper', 'Singed along the top. The tune’s not bad, annoyingly.'],
  'tale-form': ['A rubber stamp', 'crate', 'It says RECEIVED. Tally stamps the biscuits.'],
  'tale-lift': ['A very small sock', 'cloth', 'Born between floors. The mother sent one and kept one.'],
  'tale-lamps': ['A cracked lamp glass', 'cup', 'Off one of the guns. It makes the mess look green.'],
  'tale-mum': ['A set of keys', 'metal', 'Yale’s mum’s. “In case you’re passing.”'],
  'tale-fuel': ['The broker’s pen', 'metal', 'It leaks. We’d have been disappointed if it didn’t.'],
  'tale-strays': ['A Krell horn cup', 'bone', 'From a crew who can’t remember why they owe us.'],
  'tale-seal': ['Half a seal', 'coin', 'Vohn has the other half. He looks at this one more.'],
  'tale-nose': ['A spike', 'bone', 'Spare. She came with one more than the drawing says.'],
  'tale-cattle': ['A cowbell', 'metal', 'From Skarn’s boat. The goat wore it. Nobody’s explained.'],
  'tale-beer': ['A hotel tray', 'coin', 'The door went back. The tray didn’t.'],
}
export const trophies = (g: Campaign): Trophy[] => (g.tale?.done ?? []).filter((id) => Object.hasOwn(kept, id)).map((job) => {
  const [name, shape, line] = kept[job]
  return { job, name, shape, line }
})
export const missing = (ids: string[]) => ids.filter((id) => !kept[id])

// One scratch a fight, for the ones people still talk about.
export type Mark = { job: string; mission: number; kind: 'down' | 'boss' | 'close' | 'ship' | 'alone'; who: number; by: number }
export const mostMarks = 24
export function validMarks(m: Manifest) {
  const crew = (n: number) => Number.isInteger(n) && n >= -1 && n < profiles.length
  return m.marks === undefined || (Array.isArray(m.marks) && m.marks.length <= mostMarks && m.marks.every((x) => !!x && typeof x.job === 'string' && Number.isInteger(x.mission) && x.mission > 0 && x.mission <= 12 &&
    ['down', 'boss', 'close', 'ship', 'alone'].includes(x.kind) && crew(x.who) && crew(x.by)))
}
export function worthMarking(t: Tactical | undefined, b: Battle | undefined, won: boolean): Pick<Mark, 'kind' | 'who' | 'by'> | undefined {
  if (!won) return
  if (!t) return b && scraped(b.hp, b.full) ? { kind: 'ship', who: -1, by: -1 } : undefined
  const ours = t.units.filter((u) => !u.hostile), up = ours.filter((u) => u.hp > 0), down = ours.filter((u) => !u.hp && !u.gone)
  if (up.length === 1 && ours.length > 2) return { kind: 'alone', who: up[0].id, by: -1 }
  if (down.length) return { kind: 'down', who: down[0].id, by: [...up].sort((a, b) => b.kills - a.kills)[0]?.id ?? -1 }
  if (t.limit > 0 && t.round >= t.limit) return { kind: 'close', who: up[0]?.id ?? 0, by: -1 }
  const proud = up.filter((u) => u.trophy).sort((a, b) => b.kills - a.kills)[0]
  if (proud && proud.kills >= 4) return { kind: 'boss', who: proud.id, by: -1 }
}
export function scratch(g: Campaign, job: string, won: boolean, t?: Tactical, b?: Battle) {
  const m = g.tale?.watch, what = m && worthMarking(t, b, won)
  if (!m || !what) return
  const marks = (m.marks ??= [])
  marks.push({ job, mission: Math.max(1, g.tale!.mission), ...what })
  // The table's only so big. The oldest get worn away.
  while (marks.length > mostMarks) marks.shift()
}
const one = (id: number) => (id === 0 ? 'you' : profiles[id]?.name ?? 'somebody')
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export function told(m: Mark) {
  const who = one(m.who), pick = (...lines: string[]) => lines[(m.mission + Math.max(0, m.who)) % lines.length]
  switch (m.kind) {
    case 'ship': return pick('A very shallow line. That’s how much of her was left.', 'Somebody’s scratched “NEVER AGAIN”. Under it, “again”.', 'Munoz carved this one. It isn’t a word you’d say in front of Dutch.')
    case 'alone': return cap(who) + pick(' carried everybody else out. One trip each.', ' was the only one still standing. There’s a circle round it.')
    case 'down': return m.who === 0 ? 'You were carried home.' + (m.by > 0 ? ' ' + cap(one(m.by)) + ' won’t let you forget it.' : '')
      : who + pick(' came home on a stretcher.', ' went down here. The next line’s deeper.') + (m.by >= 0 ? ' ' + cap(one(m.by)) + pick(' held them off.', ' finished it.') : '')
    case 'close': return pick('Last round. Last second. There’s a tooth mark next to it.', 'Somebody’s drawn a clock with no time left on it.')
    case 'boss': return cap(who) + pick(' dropped four or more. There’s a notch for each.', ' had a very busy day. Nobody’s allowed to sand this one out.')
  }
}
const shapes: Record<Shape, string> = {
  paper: '<path d="M9 5h20l7 8v28H9z" fill="#efe0bd"/><path d="M14 18h16M14 25h16M14 32h10" stroke-width="2"/>',
  coin: '<circle cx="22" cy="23" r="17" fill="#c9973d"/><circle cx="22" cy="23" r="9" fill="#e2bd6a"/>',
  crate: '<path d="M4 13h36v26H4z" fill="#8a5a32"/><path d="M4 21h36M15 13v26M29 13v26" stroke-width="2"/>',
  metal: '<path d="M16 4h12v10l9 9-9 9v9H16v-9l-9-9 9-9z" fill="#98a3a5"/><circle cx="22" cy="23" r="5" fill="#2a2622"/>',
  cloth: '<path d="M6 9q8 6 16 0t16 0l-3 30q-7 5-13 0t-13 0z" fill="#a8452f"/><path d="M14 14l2 24M29 13l-2 25" stroke-width="2"/>',
  cup: '<path d="M7 8h24l-3 31H10z" fill="#d8d0ba"/><path d="M31 14q9 2 7 9t-9 6" fill="none"/>',
  tape: '<rect x="4" y="9" width="36" height="28" rx="4" fill="#4c5a5c"/><circle cx="14" cy="22" r="6" fill="#d8c8a4"/><circle cx="30" cy="22" r="6" fill="#d8c8a4"/>',
  bone: '<path d="M10 41Q8 18 32 4q8 18-8 37z" fill="#e6d9b8"/><path d="M15 33l10 3M17 25l10 3" stroke-width="2"/>',
}
const drawing = (shape: Shape) => `<svg viewBox="0 0 44 44" aria-hidden="true"><g stroke="#0c0907" stroke-width="3" stroke-linejoin="round">${shapes[shape]}</g></svg>`
// Along the bottom of the mess, newest last. It fills up.
export function shelf(g: Campaign) {
  const all = trophies(g), marks = g.tale?.watch?.marks ?? []
  if (!all.length && !marks.length) return ''
  return `<button type="button" class="shelf" data-act="sb:shelf" aria-label="The shelf. ${all.length} kept, ${marks.length} marks on the table">${all.slice(-9).map((x) => drawing(x.shape)).join('')}<b>${all.length ? 'The shelf' : 'The table'}</b></button>`
}
export function shelfPage(g: Campaign, title: (job: string) => string) {
  const all = trophies(g), marks = g.tale?.watch?.marks ?? []
  return `<div class="keptpage"><section aria-label="On the shelf"><h3>On the shelf</h3>${all.length ? '<ul>' + [...all].reverse().map((x) => `<li>${drawing(x.shape)}<p><b>${x.name}</b> ${x.line}</p></li>`).join('') + '</ul>' : '<p>Nothing yet. Side jobs usually end with somebody bringing something home.</p>'}</section>
    <section class="table" aria-label="Scratched into the table"><h3>Scratched into the table</h3>${marks.length ? '<ul>' + [...marks].reverse().map((x) => `<li><i>${x.mission}</i><p><b>${title(x.job)}</b> ${told(x)}</p></li>`).join('') + '</ul>' : '<p>Clean, for now.</p>'}</section></div>`
}
