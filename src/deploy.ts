import './deploy.css'
import type { Battle } from './battle.ts'
import { portrait } from './duel/models.ts'
import { goal, mustTake, wanted } from './aims.ts'
import { onClock } from './duel/combat.ts'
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
export function deployScreen(b: Battle, picked: number, face: string, extra = '') {
  const ours = [kestrel, ...b.wing.keys()], queue = waiting(b)
  const row = (i: number, n: number) => ((i + 0.5) / n) * 100
  const bar = (part: number) => `<i class="bar" style="--n:${Math.max(6, Math.min(100, part * 100))}%"></i>`
  const biggest = Math.max(...b.enemies.map((e) => e.max))
  return `<div class="fight deploy"><h1>${b.wing.length ? 'Who fights who?' : 'Who’s first?'}${b.aim ? `<small>${safe(goal(b, onClock))}</small>` : ''}</h1>
    <div class="rank ours">${ours.map((s) => {
      const a = b.wing[s]
      return `<button data-act="d-ship:${s}" class="ship${picked === s ? ' picked' : ''}" aria-pressed="${picked === s}">
        <span data-ship="${a?.look ?? ''}"></span><b>${a ? safe(a.name) : 'Kestrel 9'}</b>${bar(a ? a.hull / 40 : b.hp / b.full)}
        ${a ? `<small>${a.foe < 0 ? 'Helping you' : verdict(odds(a, b.enemies[a.foe]))}</small>` : ''}</button>`
    }).join('')}</div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ours.map((s, n) => {
      const foe = foeOf(b, s)
      return foe < 0 ? '' : `<path class="${picked === s ? 'picked' : ''}" d="M0 ${row(n, ours.length)}L100 ${row(foe, b.enemies.length)}"/>`
    }).join('')}</svg>
    <div class="rank theirs">${b.enemies.map((e, i) =>
      `<button data-act="d-foe:${i}" class="ship${holder(b, i) === picked && !queue.includes(i) ? ' picked' : ''}">
        <span data-ship="${e.look ?? e.model}"></span><b>${safe(e.name)}</b>${bar(e.hp / biggest)}
        ${mustTake(b) === i ? '<small class="want">Take her. Nobody else is careful enough</small>' : wanted(b, i) ? '<small class="want">The one we want</small>' : queue.includes(i) ? `<small>${b.aim ? b.aim.kind === 'guard' ? 'Free to shoot at them' : 'Free to shoot at you' : 'Waiting'}</small>` : ''}</button>`).join('')}</div>
    <footer>${face}<p>“${safe(orders(b))}”</p><button data-act="d-go" class="go">Engage</button><button data-act="retreat" class="back">Withdraw</button></footer>
    ${extra}</div>`
}
// The ships are drawn once and dropped into whichever card wants them.
const plates = new Map<string, Promise<HTMLCanvasElement>>()
export function fillShips(root: HTMLElement, light: boolean) {
  for (const slot of root.querySelectorAll<HTMLElement>('[data-ship]')) {
    // The friends' side of the picture is the near side.
    const id = slot.dataset.ship!, near = !!slot.closest('.ours'), key = [id, near, light].join()
    if (!plates.has(key)) plates.set(key, portrait(id, light, near))
    plates.get(key)!.then((plate) => {
      const copy = document.createElement('canvas')
      copy.width = plate.width
      copy.height = plate.height
      copy.getContext('2d')!.drawImage(plate, 0, 0)
      slot.replaceChildren(copy)
    }).catch(() => plates.delete(key))
  }
}
