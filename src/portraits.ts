import type { Campaign } from './campaign.ts'
import { personnelFile } from './desk.ts'
import { whereabouts } from './below.ts'
import { faces, portrait, views } from './pages.ts'
import { profiles } from './roster.ts'
import { briefs } from './briefs.ts'
import { hands, handsOf, learned } from './hands.ts'

type Subject = { name: string; picture: string; id?: number }

// Alternate expressions and radio call signs refer to the same personnel file.
export function portraitSubjects() {
  const people = new Map<string, Subject>()
  for (const [name, picture] of Object.entries(faces))
    if (!people.has(picture)) people.set(picture, { name: name.split(',')[0], picture })
  profiles.forEach(({ name }, id) => {
    const picture = portrait(id)!
    for (const key of [picture, ...(views[id] ?? [])]) people.set(key, { name, picture, id })
  })
  return people
}

const contacts: Record<string, string> = {
  Crane: 'The Adjuster. Keeps a file on Kestrel 9 and how the crew fights.',
  'Commander Vance': 'A name from Brack’s past. His signature is on the order to scrap Kestrel 9.',
  Sarro: 'A Krell far from home. Hask knows his people.',
  Dovi: 'Runs Free Delivery at Halfway.',
  Skarn: 'The Krell broker who finds work for Brack and the Coyotes.',
  'Major Pell': 'An officer with a particular interest in the slate.',
  'Captain Rusk': 'A fleet captain calling for the three navies to work together.',
  'Admiral Wray': 'A naval commander with a seat at the talks over Castigon Ring.',
  'Brother Clement': 'Speaks for the Clean Hands. Wants the Star-Forge scrubbed out of the sky.',
  'The Assessor': 'Speaks for the Collective at the Star-Forge. Commands a small army of clerks.',
}

export function readFile(g: Campaign, person: Subject, art: (key: string) => string) {
  const { id, name, picture } = person
  const t = g.tale
  if (t && id !== undefined && Object.hasOwn(whereabouts(g), id)) return personnelFile(g, id, art)
  // Before recruitment, show only the public introduction. Contacts get their known transmissions.
  const calls = Object.entries(briefs).filter(([n, b]) => t?.heard.includes('brief.' + n) && b.who.startsWith(name))
  const post = hands.findIndex((h) => h.face === name)
  const training =
    post >= 0 && t?.watch
      ? learned(post, handsOf(g)[post])
          .map(([, title, info]) => `<p>${title} · ${info}</p>`)
          .join('')
      : ''
  const bio =
    id !== undefined
      ? profiles[id].role + ' · ' + profiles[id].skill
      : post >= 0
        ? 'Chief engineer · Repairs Kestrel 9.'
        : contacts[name] ?? name
  return `<div class="dispatch"><header><h1>${name}</h1><button data-act="dismiss-file">Back</button></header>
    <div class="sheets"><div class="person"><img src="${art(picture)}" alt=""><div><article><h3>${id !== undefined || post >= 0 ? 'Personnel' : 'Contact record'}</h3><p>${bio}</p>${training}</article></div></div>
    ${calls.map(([, b]) => `<article><h3>${b.where}</h3><p>“${b.asks}”</p></article>`).join('')}</div></div>`
}

export function installPortraits(ui: HTMLElement, campaign: () => Campaign, art: (key: string) => string) {
  const people = portraitSubjects()
  const images = new Map([...people].map(([key, who]) => [art(key), who]))
  const dialog = document.createElement('dialog')
  dialog.className = 'personnel'
  const targets = new WeakMap<Element, Subject>()
  // Images come from both ordinary URLs and the embedded single-file build.
  function mark(el: HTMLElement) {
    // On the ship's own screen a portrait is a button already.
    if (el.closest('dialog,.dispatch .person,.one')) return
    const key = el.dataset.crew
    const who = key ? (people.get(key) ?? people.get(portrait(Number(key))!)) : images.get(el.getAttribute('src') ?? '')
    if (!who) return
    targets.set(el, who)
    el.dataset.file = ''
    el.title = 'View ' + who.name + '’s file'
    el.tabIndex = 0
    el.setAttribute('role', 'button')
    el.setAttribute('aria-haspopup', 'dialog')
    el.setAttribute('aria-label', el.title)
  }
  const selector = 'img,[data-crew]'
  new MutationObserver((records) => {
    // A tactical resize can replace the HUD, including the open dialog.
    if (dialog.open && !dialog.isConnected) dialog.close()
    for (const record of records)
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement) || node === dialog) continue
        if (node.matches(selector)) mark(node)
        node.querySelectorAll<HTMLElement>(selector).forEach(mark)
      }
  }).observe(document.body, { childList: true, subtree: true })

  function open(el: HTMLElement, who: Subject) {
    dialog.innerHTML = `<section class="aboard station">${readFile(campaign(), who, art)}</section>`
    dialog.setAttribute('aria-label', who.name + ' · File')
    ui.append(dialog)
    el.focus({ preventScroll: true })
    dialog.showModal()
  }
  dialog.addEventListener('close', () => { if (!dialog.open) dialog.remove() })
  dialog.addEventListener('click', (e) => {
    e.stopPropagation()
    if (e.target === dialog || (e.target as Element).closest('[data-act="dismiss-file"]')) dialog.close()
  })
  // Capture before squad selection, bunk conversations and other actions around a portrait.
  function inspect(e: Event) {
    const el = e.target
    if (!(el instanceof HTMLElement) || dialog.open) return
    const who = targets.get(el)
    if (!who) return
    e.stopImmediatePropagation()
    e.preventDefault()
    open(el, who)
  }
  addEventListener('click', inspect, true)
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || !(e.target instanceof HTMLElement) || !targets.has(e.target)) return
      e.stopImmediatePropagation()
      if (e.target.closest('button:disabled') || e.target.closest('.moment')) inspect(e)
    },
    true,
  )
  addEventListener(
    'keydown',
    (e) => {
      if (dialog.open) {
        e.stopImmediatePropagation()
        if (e.key === 'Escape') dialog.close()
      } else if (e.key === 'Enter' || e.key === ' ') inspect(e)
    },
    true,
  )
  return dialog
}
