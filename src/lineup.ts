import type { Battle } from './battle.ts'
import { mustTake, wanted } from './aims.ts'
import { foeOf, holder, kestrel, odds, waiting } from './wing.ts'

// Before the shooting starts: your ships down one side, theirs down the other, and the Captain says who's got who.
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
export const verdict = (left: number) => (left > 0.45 ? 'Good odds' : left > 0 ? 'Close' : 'Outgunned')
// What the Captain says over the radio, which is also the plan.
export function orders(b: Battle) {
  const mine = b.enemies[b.index].name, next = waiting(b)
  if (!b.wing.length) return mine + ' first.' + (next.length ? ' ' + b.enemies[next[0]].name + ' can wait.' : '')
  return b.wing.map((a) => a.name + (a.foe < 0 ? ', stay with us.' : ', take ' + b.enemies[a.foe].name + '.')).join(' ') + ' ' + mine + ' is ours.'
}
// Both sides, with a line to whoever's fighting who. Until they've been sent, you can change it.
export function lineUp(b: Battle, picked: number) {
  const ours = [kestrel, ...b.wing.keys()], queue = waiting(b), choosing = b.deploying && b.enemies.length > 1
  const row = (i: number, n: number) => ((i + 0.5) / n) * 100
  const ship = (act: string, on: boolean, inside: string) =>
    choosing ? `<button data-act="${act}" class="ship${on ? ' picked' : ''}" aria-pressed="${on}">${inside}</button>` : `<div class="ship">${inside}</div>`
  return `<div class="o-line-up"><div class="rank ours">${ours.map((s) => {
      const a = b.wing[s]
      return ship('d-ship:' + s, choosing && picked === s, `<span data-ship="${a?.look ?? ''}"></span><b>${a ? safe(a.name) : 'Kestrel 9'}</b>${
        a ? `<em>${safe(a.why)}</em><small>${a.foe < 0 ? 'Helping you' : verdict(odds(a, b.enemies[a.foe]))}</small>` : ''}`)
    }).join('')}</div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ours.map((s, n) => {
      const foe = foeOf(b, s)
      return foe < 0 ? '' : `<path class="${choosing && picked === s ? 'picked' : ''}" d="M0 ${row(n, ours.length)}L100 ${row(foe, b.enemies.length)}"/>`
    }).join('')}</svg>
    <div class="rank theirs">${b.enemies.map((e, i) => {
      const note = mustTake(b) === i ? ['want', 'The one we want. Has to be us'] : wanted(b, i) ? ['want', 'The one we want'] : queue.includes(i) ? ['', b.aim ? 'Free to shoot at ' + (b.aim.kind === 'guard' ? 'them' : 'you') : 'Waiting'] : undefined
      return ship('d-foe:' + i, choosing && holder(b, i) === picked && !queue.includes(i), `<span data-ship="${e.look ?? e.model}"></span><b>${safe(e.name)}</b>${note ? `<small class="${note[0]}">${note[1]}</small>` : ''}`)
    }).join('')}</div></div>`
}
