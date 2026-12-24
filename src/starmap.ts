import type { Campaign } from './campaign.ts'
import { chapters, teaser } from './missions.ts'
import { canSail, jobs, type Job, type Tale } from './tale.ts'

// The chart. Eight systems, the lanes between them, and what there is to do at each one.
// It's a way to find the work, not a place to wander about: the ship only moves for a job.
export type World = {
  name: string
  // Percentages across and down the chart, and how wide it's drawn on a 1280 page.
  x: number
  y: number
  size: number
  // What one of the crew has to say about the place.
  who: number
  line: string
}
const Brack = 0, Hask = 1, Sira = 4, AX4 = 5, Dutch = 6, Juno = 9
export const worlds: Record<string, World> = {
  reach: { name: 'The Shattered Reach', x: 14, y: 25, size: 158, who: Dutch, line: 'Somebody dropped it. It wasn’t me.' },
  virilon: { name: 'Virilon Beta', x: 43, y: 17, size: 132, who: Brack, line: 'It was on fire the last time, too.' },
  lane: { name: 'The Courier Lane', x: 74, y: 22, size: 140, who: AX4, line: 'I was made there. I did not enjoy it.' },
  halfway: { name: 'Halfway', x: 41, y: 51, size: 164, who: Sira, line: 'My cousin’s port. Don’t eat the cake.' },
  anchor: { name: 'Anchor-Point', x: 85, y: 53, size: 112, who: Juno, line: 'It’s a rock. Two navies want it.' },
  palisade: { name: 'Palisade', x: 17, y: 72, size: 176, who: Hask, line: 'I used to live there. Then I followed an order.' },
  redline: { name: 'Redline-9', x: 43, y: 83, size: 144, who: Dutch, line: 'Half the mines out there are mine.' },
  ridge: { name: 'The Ridge', x: 72, y: 81, size: 138, who: Sira, line: 'It’s cold, and nobody’s home.' },
}
// After Mission 6 there's nothing left there to dock at.
const gone: Pick<World, 'who' | 'line'> = { who: Sira, line: 'There were nine thousand people here.' }
export const routes: [string, string][] = [
  ['reach', 'virilon'], ['reach', 'halfway'], ['virilon', 'halfway'], ['virilon', 'lane'], ['lane', 'anchor'], ['lane', 'halfway'],
  ['halfway', 'redline'], ['palisade', 'redline'], ['palisade', 'halfway'], ['redline', 'ridge'], ['ridge', 'anchor'], ['ridge', 'halfway'],
]
// Where each story mission happens, and each side job. A new one needs a line here.
export const missionAt: Record<number, string> = { 1: 'reach', 2: 'redline', 3: 'ridge', 4: 'halfway', 5: 'lane', 6: 'anchor' }
export const jobAt: Record<string, string> = {
  'tale-scrap': 'reach', 'tale-ward': 'reach', 'tale-toll': 'halfway', 'tale-notice': 'halfway', 'tale-haul': 'halfway',
  'tale-letters': 'redline', 'tale-safe': 'redline', 'tale-claim': 'redline', 'tale-vow': 'palisade', 'tale-ring': 'palisade',
  'tale-hush': 'lane', 'tale-water': 'halfway', 'tale-kit': 'ridge',
  'tale-brig': 'virilon', 'tale-fine': 'halfway', 'tale-forty': 'reach', 'tale-chapel': 'halfway',
  'tale-stock': 'lane', 'tale-repo': 'lane', 'tale-first': 'virilon', 'tale-loader': 'lane',
  'tale-ash': 'halfway', 'tale-bread': 'halfway', 'tale-call': 'ridge',
}
// The next piece of the story, or the one you're in the middle of.
export const ahead = (t: Tale) => t.step === 'home' ? (canSail(t) ? t.mission + 1 : 0) : t.mission
// The shortest way there along the lanes, both ends included.
export function course(from: string, to: string) {
  const ways = new Map([[from, [from]]])
  for (const [here, way] of ways) {
    if (here === to) return way
    for (const pair of routes) {
      const next = pair[0] === here ? pair[1] : pair[1] === here ? pair[0] : ''
      if (next && !ways.has(next)) ways.set(next, [...way, next])
    }
  }
  return []
}

type Tools = {
  btn: (action: string, label: string, cls?: string, disabled?: boolean) => string
  image: (name: string, cls?: string) => string
  mug: (id: number) => string
  price: (n: number) => string
  gist: (j: Job) => string
  trick: (id: string) => string
  // What the first tab's called, for going back to the middle of a mission.
  home: string
}
export function starmap(g: Campaign, picked: string, { btn, image, mug, price, gist, trick, home }: Tools) {
  const t = g.tale!, here = missionAt[t.mission], next = ahead(t), goal = missionAt[next], work = jobs(g)
  const at = Object.hasOwn(worlds, picked) ? picked : goal ?? jobAt[work[0]?.id] ?? here
  const place = (id: string) => `left:${worlds[id].x}%;top:${worlds[id].y}%`
  const way = course(here, at)
  const lit = (a: string, b: string) => way.some((id, i) => (id === a && way[i + 1] === b) || (id === b && way[i + 1] === a))
  // Lanes stop short of the planets at each end. The chart's about 846 by 636 on a 1280 page.
  const edge = (a: string, b: string) => {
    const p = worlds[a], q = worlds[b], dx = q.x - p.x, dy = q.y - p.y, cut = (p.size / 2 + 8) / Math.hypot(dx * 8.46, dy * 6.36)
    return [p.x + dx * cut, p.y + dy * cut].map((n) => n.toFixed(2))
  }
  const lines = [...routes].sort((a, b) => Number(lit(...a)) - Number(lit(...b))).map(([a, b]) => {
    const [x1, y1] = edge(a, b), [x2, y2] = edge(b, a)
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${lit(a, b) ? ' class="lit"' : ''}/>`
  }).join('')
  const lost = (id: string) => id === 'halfway' && t.mission >= 6 && t.step === 'home'
  const chart = Object.entries(worlds).map(([id, w]) => {
    const asking = work.filter((j) => jobAt[j.id] === id)
    return `<button type="button" class="planet${id === at ? ' on' : ''}${lost(id) ? ' ruined' : ''}" data-act="t-item:${id}" aria-pressed="${id === at}" style="${place(id)};--w:${w.size}">
      ${image('world-' + id)}<b>${w.name}</b>
      ${id === goal || asking.length ? `<span class="calls">${id === goal ? '<i>Story</i>' : ''}${asking.map((j) => mug(j.who)).join('')}</span>` : ''}</button>`
  }).join('')

  const { name, who, line } = { ...worlds[at], ...(lost(at) ? gone : {}) }
  const entry = (title: string, text: string, press: string, cls = '') => `<div class="sheeted errand ${cls}"><h2>${title}</h2><p>${text}</p>${press}</div>`
  const story = at !== goal ? '' : entry(chapters[next].title, chapters[next].gist || 'You’re in the middle of this one.',
    t.step === 'home' ? (work.length ? '<p class="speech">“The other jobs won’t wait, Captain.”</p>' : '') + btn('t-sail', 'Set a course', 'go') : btn('t-tab:', home, 'go'), 'story')
  const rest = work.filter((j) => jobAt[j.id] === at).map((j) =>
    entry(j.title, trick(j.id) ? gist(j) + ' ' + trick(j.id) : gist(j), btn('t-go:' + j.id, 'Go · ' + price(j.reward), 'go'))).join('')
  const later = t.step === 'home' && !next ? `<p class="note">Next issue: ${teaser.title}</p>` : ''
  return `<h1 class="unseen">Map</h1><section class="chart">${image('starmap', 'space')}
    <div class="lanes"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${chart}
      <span class="kestrel" role="img" aria-label="Kestrel 9 is at ${worlds[here].name}" data-here="${here}" data-to="${at}" style="${place(here)};--w:${worlds[here].size}"><svg viewBox="-12 -12 24 24"><path d="M0-11 9 9 0 4-9 9Z"/></svg></span></div>
    <aside class="orbit" aria-live="polite"><div class="closeup${lost(at) ? ' ruined' : ''}">${image('world-' + at)}</div><h2 class="head">${name}</h2>
      <div class="hail">${mug(who)}<p class="says">${line}</p></div><div class="errands">${story}${rest}${later}</div></aside></section>`
}

// Fly the marker to where the work is, then get on with it.
export function voyage(ship: HTMLElement, done: () => void) {
  const way = course(ship.dataset.here!, ship.dataset.to!).map((id) => worlds[id])
  if (way.length < 2) return done()
  const { width, height } = ship.parentElement!.getBoundingClientRect()
  const spots = way.map(({ x, y }) => [x * width / 100, y * height / 100])
  const legs = spots.slice(1).map(([x, y], i) => Math.hypot(x - spots[i][0], y - spots[i][1])), whole = legs.reduce((a, b) => a + b)
  const frames: Keyframe[] = []
  let gone = 0
  legs.forEach((leg, i) => {
    const [[x, y], [u, v]] = [spots[i], spots[i + 1]], turn = `translate(-50%, -50%) rotate(${Math.atan2(v - y, u - x) * 180 / Math.PI + 90}deg)`
    frames.push({ left: x + 'px', top: y + 'px', transform: turn, offset: gone / whole })
    gone += leg
    frames.push({ left: u + 'px', top: v + 'px', transform: turn, offset: Math.min(1, gone / whole) })
  })
  const duration = Math.min(1600, 500 + whole * 1.3)
  ship.closest<HTMLElement>('.aboard')!.inert = true
  ship.classList.add('under-way')
  ship.animate(frames, { duration, fill: 'forwards', easing: 'ease-in-out' })
  setTimeout(done, duration + 150)
}
