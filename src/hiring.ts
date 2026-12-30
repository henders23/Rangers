import { shot } from './cinematics.ts'
import { thirdRecon, warhall } from './act3.ts'
import { dead } from './bleeding.ts'
import type { Campaign } from './campaign.ts'
import { cr, press, type Art } from './home.ts'
import { portrait, type Beat } from './pages.ts'
import { enlist, firstRecruit, isRecruit, nickname, recruit, recruits, trades } from './recruits.ts'
import { eligible, profiles } from './roster.ts'
import { land, newTale, signOn } from './tale.ts'
import type { Tactical } from './tactics.ts'

// A trial, on its own at ?recruits: hire a squad, take it to the Star-Forge, and see who's left at the War-Hall.
// Nothing here touches a save, and nothing in the campaign comes through here.
const Brack = 0, Hask = 1, Teller = 2
export const forge = 'tale-forge', squadOf = 6
const wage = 500
type Fate = { id: number; how: string; died: boolean; was: string; named?: { name: string; why: string } }
export type Hiring = {
  g: Campaign
  page: 'hire' | 'after' | 'end'
  credits: number
  // Everybody who's with you, dead or not, and who's on the wall in the port today.
  crew: number[]
  offers: number[]
  // Hired since you landed, so you can still change your mind.
  fresh: number[]
  lost: number[]
  names: Record<number, string>
  trips: Record<number, number>
  fates: Fate[]
  won: boolean
  random: () => number
}

export const alive = (h: Hiring) => h.crew.filter((id) => !h.lost.includes(id))
// Six go. Whoever's been with you longest goes first.
export const going = (h: Hiring) => alive(h).slice(0, squadOf)
export const known = (h: Hiring, id: number) => h.names[id] ?? profiles[id].name
const formal = (h: Hiring, id: number) => profiles[id].name + (h.names[id] ? ` “${h.names[id]}”` : '')

export function newHiring(random = Math.random): Hiring {
  enlist()
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { mission: 7, step: 'home', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared' })
  signOn(g)
  for (const m of g.roster.members) if (m.hired) {
    m.xp = 200
    m.rank = eligible(m)
  }
  const h: Hiring = { g, page: 'hire', credits: 700, crew: [Brack, Hask, Teller], offers: [], fresh: [], lost: [], names: {}, trips: {}, fates: [], won: false, random }
  dock(h)
  return h
}
// Eight on the wall. Always a medic, and never more than two of a trade.
export function dock(h: Hiring) {
  const free = recruits.map((_, i) => firstRecruit + i).filter((id) => !h.crew.includes(id))
  for (let i = free.length - 1; i > 0; i--) {
    const j = Math.floor(h.random() * (i + 1));
    [free[i], free[j]] = [free[j], free[i]]
  }
  const trade = (id: number) => recruit(id)!.trade
  const doctor = free.find((id) => trade(id) === 'medic'), wall = doctor === undefined ? [] : [doctor]
  for (const id of free) if (wall.length < 8 && !wall.includes(id) && wall.filter((o) => trade(o) === trade(id)).length < 2) wall.push(id)
  h.offers = wall.sort((a, b) => a - b)
  h.fresh = []
  h.page = 'hire'
}
export const price = (id: number) => trades[recruit(id)!.trade].cost
export const canHire = (h: Hiring, id: number) => h.offers.includes(id) && !h.crew.includes(id) && alive(h).length < squadOf && h.credits >= price(id)
export function hire(h: Hiring, id: number) {
  if (h.fresh.includes(id)) {
    h.fresh = h.fresh.filter((i) => i !== id)
    h.crew = h.crew.filter((i) => i !== id)
    h.credits += price(id)
  } else if (canHire(h, id)) {
    h.fresh.push(id)
    h.crew.push(id)
    h.credits -= price(id)
  }
}

export function board(h: Hiring): Tactical {
  const { g } = h
  g.tale!.lost = h.lost.slice()
  for (const id of h.crew) {
    const m = g.roster.members[id]
    m.hired = true
    // One fight and they've got a stripe. Two, and they've got a move of their own.
    if (isRecruit(id)) {
      m.xp = Math.max(m.xp, [30, 75, 140][Math.min(2, h.trips[id] ?? 0)])
      m.rank = eligible(m)
    }
  }
  const t = land(g, forge, going(h))
  t.bleeds = true
  for (const u of t.units) if (!u.hostile) u.name = known(h, u.id)
  return t
}

// Who came home, how close it was, and what the others call them now.
export function comeBack(h: Hiring, t: Tactical, won: boolean) {
  const gone = dead(t)
  h.won = won
  h.fates = t.units.filter((u) => !u.hostile).map((u) => {
    const died = gone.includes(u), was = formal(h, u.id)
    h.trips[u.id] = (h.trips[u.id] ?? 0) + 1
    const fate: Fate = { id: u.id, died, was, how: died ? u.dead ? 'Nobody got there in time.' : won ? 'Still on the deck when the lift went.' : 'Nobody was left to carry them.'
      : u.fell ? u.id === Brack ? 'Went down. The stokers dragged him out.' : 'Went down, and lived.' : u.saves ? 'Went back for somebody.' : u.kills ? `Dropped ${u.kills}.` : 'Walked out.' }
    if (died) h.lost.push(u.id)
    else if (isRecruit(u.id) && !h.names[u.id]) {
      const named = nickname({ fell: u.fell, saved: u.saves, kills: u.kills, hurt: u.hp < u.max }, Object.values(h.names))
      if (named) {
        h.names[u.id] = named.name
        fate.named = named
      }
    }
    return fate
  })
  h.credits += won ? wage : 200
  h.page = 'after'
}

// The door of the War-Hall. The Third have come for Hask either way.
export function warHall(h: Hiring, hask = !h.lost.includes(Hask)): Beat[] {
  if (hask) return [...thirdRecon(h.g.tale!), ...(h.lost.includes(Teller) ? [] : warhall)]
  return [
    shot('hall-salute', { seconds: 5, score: '', cue: ['step-heavy', 0.25, 0.85] }, '“Third Recon. We’ve come for the officer.”', '“Hask. Is he aboard?”'),
    shot('counted-twice-2', { seconds: 7, score: '' }, '“Hask died at the Star-Forge.”', '“Was he on his own?”', '“No. I was there.”'),
    shot('hall-cloak', { seconds: 7, score: '' }, '“The elders tore up his warrant. He could have come home.”', '“I was going to tell him today.”'),
    shot('hall-two', { seconds: 7, score: '' }, '“That drum gets inside a Krell’s head. He’d have known what to do about it.”', '“Then stay close to me.”'),
  ]
}

const words = ['Nobody', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
const list = (all: string[]) => all.length > 1 ? all.slice(0, -1).join(', ') + ' and ' + all.at(-1) : all[0]
export function hiringPage(h: Hiring, art: Art) {
  const mug = (id: number) => `<img src="${art(portrait(id)!)}" alt=""${isRecruit(id) ? '' : ' style="--at:60%"'}>`
  const what = (id: number) => { const r = recruit(id); return r ? r.from + ' ' + trades[r.trade].name.toLowerCase() : profiles[id].role }
  if (h.page === 'hire') {
    const team = going(h), short = squadOf - team.length
    const cards = h.offers.map((id) => {
      const on = h.crew.includes(id), r = recruit(id)!
      return `<article class="${on ? 'on' : ''}">${mug(id)}<div><h3>${r.name}</h3><small>${what(id)}. ${trades[r.trade].does}.</small><p>“${r.says}”</p>${press('h-hire:' + id, on ? 'Hired · Change your mind' : 'Hire · ' + cr(price(id)), on ? 'o-line' : 'o-dark', !on && !canHire(h, id))}</div></article>`
    }).join('')
    const seats = Array.from({ length: squadOf }, (_, i) => team[i] === undefined ? '<figure class="empty"><figcaption>Empty</figcaption></figure>'
      : `<figure>${mug(team[i])}<figcaption>${known(h, team[i])}</figcaption></figure>`).join('')
    return `<main class="aboard one hiring"><section class="h-wall"><h1>For hire</h1><div class="h-cards">${cards}</div></section>
      <aside class="o-panel"><header class="o-purse"><b>${cr(h.credits)}</b></header><div class="o-body"><h2>The Star-Forge takes six</h2><div class="h-six">${seats}</div>
      <p>Anybody but Brack can die in there. If somebody goes down, you’ve got three turns to reach them.</p>
      ${press('h-go', short ? `Go with ${words[team.length].toLowerCase()}` : 'Go across', 'o-do big')}</div></aside></main>`
  }
  if (h.page === 'after') {
    const died = h.fates.filter((f) => f.died), home = h.fates.length - died.length
    const people = h.fates.map((f) => `<article class="${f.died ? 'gone' : ''}">${mug(f.id)}<div><h3>${f.died ? f.was : formal(h, f.id)}</h3><p>${f.died ? 'Dead. ' : ''}${f.how}</p>${f.named ? `<p class="h-nick">They call them <b>${f.named.name}</b> now. ${f.named.why}</p>` : ''}</div></article>`).join('')
    return `<main class="aboard one hiring after"><section class="h-wall"><h1>${words[h.fates.length]} went. ${home === h.fates.length ? 'All of them' : words[home]} came home.</h1><div class="h-cards">${people}</div></section>
      <aside class="o-panel"><header class="o-purse"><b>${cr(h.credits)}</b></header><div class="o-body"><h2>${h.won ? 'The Forge is cold' : 'The Forge is still burning'}</h2><p>${died.length ? `${list(died.map((f) => f.was))} won’t be in the rest of the story.` : 'You got everybody out.'}</p>
      <p>${h.lost.includes(Hask) ? 'Hask’s old regiment is waiting at the War-Hall. They don’t know yet.' : 'Hask’s old regiment is waiting at the War-Hall.'}</p>${press('h-hall', 'On to the War-Hall', 'o-do big')}</div></aside></main>`
  }
  const here = !h.lost.includes(Hask)
  return `<main class="aboard one hiring after"><section class="h-wall"><h1>${h.lost.length ? 'In memory of' : 'Nobody lost yet'}</h1><div class="h-cards">${h.lost.map((id) => `<article class="gone">${mug(id)}<div><h3>${formal(h, id)}</h3><p>${what(id)}. ${!isRecruit(id) ? 'With us from the start' : (words[h.trips[id]] ?? h.trips[id]) + (h.trips[id] > 1 ? ' trips' : ' trip') + ' with us'}.</p></div></article>`).join('')}</div></section>
    <aside class="o-panel"><header class="o-purse"><b>${cr(h.credits)}</b></header><div class="o-body"><h2>That’s the end of the trial</h2><p>The scene you just saw changes with who’s alive. You can see the other one too.</p>
    ${press('h-other', here ? 'The War-Hall without Hask' : 'The War-Hall with Hask', 'o-line')}${press('h-again', 'Hire more and go again', 'o-do big')}${press('h-new', 'Start over', 'o-line')}</div></aside></main>`
}
