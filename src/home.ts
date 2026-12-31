import { asked, briefs } from './briefs.ts'
import { maxHull, type Campaign, type Upgrade } from './campaign.ts'
import { canHire, forHire, bunks, hired, price } from './hiring.ts'
import { chapters } from './missions.ts'
import { deckPlan } from './operations.ts'
import { chart, dangers, opposition, scout, stages } from './outline.ts'
import { drawnFace, portrait, type Line } from './pages.ts'
import { isRecruit, recruit, trades } from './recruits.ts'
import { equipment, item, kit, profiles, slots, type Slot, recovery, stats } from './roster.ts'
import { sceneAlt } from './sceneArt.ts'
import { drawn, starmap, worlds } from './starmap.ts'
import { act, atRisk, available, boarders, boons, decks, jobById, owner, sideJob, worth } from './tale.ts'
import { choices, injuries, learnt, steps, talentInfo } from './training.ts'
import { fresh, free, goal, lost, mendable, mendPrice, partPrice, partReady, priceOf, stock, top, workAt, type Flight } from './voyage.ts'
import { jamsOn, latest, plated, holds } from './rust.ts'
import { signatures } from './signature.ts'
import { drawShip } from './shipView.ts'
import { kept, lived } from './lives.ts'

// Between missions there are three screens: the ship, the roster and the map. The way to each is always in the
// same corner. Everything there is to buy is on the page of whoever or whatever it's for.
export type Part = 'hull' | 'guns' | 'shields'
export type Tab = 'ship' | 'roster' | 'map'
export type Muster = { job: string; team: number[]; way?: number; pick?: number }
export type Place = {
  // With nothing picked it's the ship, or whatever the mission's stopped to ask.
  tab: '' | Tab
  // The part of her you've pressed, and the one before it, so her side can swing open or shut.
  part?: Part
  was?: Part
  // Whose portrait you've pressed, which of their two slots is open, and what's unfolded.
  who?: number
  slot?: Slot
  fold?: string
  // The planet you've pressed.
  item: string
  // A squad job, and who's coming.
  muster?: Muster
  intel?: boolean
  flight?: Flight
  // Munoz has just finished with her, and you've come to look.
  mended?: boolean
  focusTrack?: boolean
}
export const start = (): Place => ({ tab: '', item: '' })
// Whether there's something open that a press of Escape should shut.
export const opened = (at: Place) => !!(at.muster || at.who !== undefined || at.item || (at.tab && at.tab !== 'ship'))
export type Art = (name: string) => string

export const cr = (n: number) => n.toLocaleString('en-GB') + ' CR'
const plain = (text: string) => text.replace('maximum HP', 'health').replaceAll('HP', 'health')
const called = (id: number | string) => typeof id === 'string' ? id : id ? profiles[id].name : 'Captain Brack'
const Brack = 0
// What's in each slot when nothing's been bought for it.
const bare: Record<Slot, [name: string, does: string, picture: string]> = {
  gun: ['Service gun', 'The one they came with.', 'item-service'], gear: ['Service suit', 'It keeps the rain off.', 'item-0'],
}
const pocket: Record<Slot, string> = { gun: 'Gun', gear: 'Armour' }

export const press = (act: string, html: string, cls = '', off = false, more = '') =>
  `<button type="button" class="${cls}" data-act="${act}"${off ? ' disabled' : ''}${more}>${html}</button>`
const fold = (act: string, label: string, open: boolean, body: string) =>
  `<section class="o-fold">${press(act, `<b>${label}</b><i aria-hidden="true">${open ? '–' : '+'}</i>`, '', false, ` aria-expanded="${open}"`)}${open ? `<div class="o-in">${body}</div>` : ''}</section>`
export const shut = press('t-shut', '✕', 'o-shut', false, ' aria-label="Close"')
// Something to buy or fit: what it is, what it does and one button.
export const ware = (picture: string, name: string, does: string, button: string) =>
  `<div class="o-ware">${picture}<p><b>${name}</b>${does}</p>${button}</div>`
export const shell = (cls: string, stage: string, panel: string) => `<main class="aboard one ${cls}"><div class="o-stage">${stage}</div><aside class="o-panel">${panel}</aside></main>`

export const isAboard = (g: Campaign, id: number) => boarders(g.tale!).includes(id)
export const crewReady = (g: Campaign, id: number) => {
  const m = g.roster.members[id]
  return isAboard(g, id) && learnt(m.rank) > m.path.length
}
const waiting = (g: Campaign) => boarders(g.tale!).filter((id) => crewReady(g, id))

// The three screens, and a word on each about what's there.
export function tabs(g: Campaign, on: '' | Tab = '') {
  const t = g.tale!, hit = g.hull < maxHull(g), n = waiting(g).length, work = Object.keys(worlds).filter((id) => workAt(g, id).length).length
  const list: [Tab, string, string, boolean][] = [
    ['ship', 'Ship', `Hull ${g.hull} of ${maxHull(g)}`, hit],
    ['roster', 'Roster', n ? n + (n > 1 ? ' skills to pick' : ' skill to pick') : boarders(t).length + ' aboard', false],
    ['map', 'Map', work ? work + (work > 1 ? ' side jobs' : ' side job') : 'At ' + worlds[t.at].name.replace(/^The /, 'the '), false],
  ]
  return `<nav class="o-tabs" aria-label="Kestrel 9">${list.map(([id, name, note, bad]) => press('t-tab:' + id, `<b>${name}</b><span>${note}</span>`, (on === id ? 'on' : '') + (bad ? ' bad' : ''), false, on === id ? ' aria-current="page"' : '')).join('')}</nav>`
}
const purse = (g: Campaign) => `<header class="o-purse"><b>${cr(g.credits)}</b><span>Day ${g.day}</span>${press('settings', 'Menu', 'o-ghost')}</header>`

// Something only the Captain can settle. What each answer costs is all there before you give it.
export type Answer = { act: string; label: string; terms?: string[]; title?: string; note?: string; off?: boolean; face?: number }
export type Dilemma = { title: string; picture: string; text?: string; ask: string; photo?: string; cls?: string; tips?: string[]; answers: Answer[]; end?: string; plea?: Line; said?: Line[]; tabs?: boolean }
export function dilemma(g: Campaign, art: Art, { title, picture, text = '', plea, said = plea ? [plea] : [], photo = '', cls = '', ask, tips = [], answers, end = '', tabs: nav }: Dilemma) {
  const mug = (who: Line[0]) => (typeof who === 'number' ? portrait(who) : drawnFace(who)) ?? ''
  const stage = `${nav ? tabs(g) : `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header>`}<img class="o-full" src="${art(picture)}" alt="${sceneAlt(picture)}"><div class="o-shade"></div><div class="o-words">${photo}<h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>${
    said.length ? `<div class="o-said">${said.map(([who, line]) => `<div>${mug(who) ? `<img class="o-face" src="${art(mug(who))}" alt="">` : ''}<p class="o-says"><b>${called(who)}</b>${line}</p></div>`).join('')}</div>` : ''}`
  const cards = answers.map((a) => `<article class="o-card o-answer${a.title ? ' named' : ''}">${a.title ? `<h3>${a.face === undefined ? '' : `<img class="o-face" src="${art(portrait(a.face)!)}" alt="">`}<b>${a.title}</b>${a.note ? `<span>${a.note}</span>` : ''}</h3>` : ''}${a.terms?.length ? `<ul>${a.terms.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${press(a.act, a.label, 'o-do', a.off)}</article>`).join('')
  return shell('dilemma' + (cls && ' ' + cls), stage, `${purse(g)}<div class="o-body"><h2>${ask}</h2>${tips.map((x) => `<p>${x}</p>`).join('')}${cards}${end}</div>`)
}

// What happened: one picture, a few words about it, and the sums along the bottom.
export type Outcome = { title: string; picture: string; text: string; lines: Line[]; sums: string; buttons: string }
// Whatever the days before Mission 1 want in place of the next mission. founding.ts says what.
export type Early = { title: string; picture: string; text: string; where: string; body: string; go: string }

export function one(g: Campaign, at: Place, art: Art, outcome?: Outcome, early?: Early) {
  const t = g.tale!, home = t.step === 'home', chapter = chapters[t.mission], tab: '' | Tab = at.tab || (home && !early ? 'ship' : '')
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="${sceneAlt(name)}">`
  const face = (id: number) => `<img class="o-face" src="${art(portrait(id)!)}" alt="">`
  const day = `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header>`
  const full = (picture: string) => image(picture, 'o-full') + '<div class="o-shade"></div>'
  const warn = (lines: string[]) => lines.map((x) => `<p class="o-warn">${x}</p>`).join('')

  // The next mission, in the same place whichever screen you're on.
  function next() {
    const card = (world: string, title: string, text: string, where: string, button: string, note: string) =>
      `<section class="o-next">${image('world-' + world)}<div><h2>${title}</h2><p>${text}. <span>${where}.</span></p><div class="o-go">${button}<b>${note}</b></div></div></section>`
    if (early) return card(goal(t), early.title, 'Next job', early.where, press('t-tab:', 'Get ready', 'o-do'), early.go)
    const n = asked(t), b = briefs[n]
    if (!b) return ''
    const bound = goal(t), pay = worth(n)
    return card(bound, chapters[n].title, b.job, b.where, !home ? press('t-tab:', 'Back to it', 'o-do') : bound === t.at ? press('t-sail', 'Get ready', 'o-do') : press('t-world:' + bound, 'Show on map', 'o-do'), pay)
  }

  // Half way through a mission, the picture is whatever's in front of you.
  function gap() {
    const { title, picture, text, go, tip } = chapter.gap
    return shell('gap', tabs(g) + full(picture) + `<div class="o-words"><h1>${title}</h1><p>${text}</p></div>`, `${purse(g)}<div class="o-body"><h2>${chapter.title}</h2>${tip ? `<p>${tip}</p>` : ''}${press('t-go:' + chapter.second, go, 'o-do big')}</div>`)
  }
  // The first few days: what's happened, and what to do about it.
  function begin({ title, picture, text, body }: Early) {
    return shell('gap', tabs(g) + full(picture) + `<div class="o-words"><h1>${title}</h1><p>${text}</p></div>`, `${purse(g)}<div class="o-body"><h2>What to do</h2>${body}</div>`)
  }

  // Kestrel 9, and the three parts of her worth spending money on.
  function ship() {
    const need = maxHull(g) - g.hull, part = at.part ?? 'hull', patch = mendable(g)
    const systems: Record<Part, [key: Upgrade, name: string, does: string, each: string]> = {
      hull: ['armor', 'Hull', 'Thicker plating', '+30 hull'], guns: ['guns', 'Guns', 'Rail accelerator', 'Guns charge 15% faster'], shields: ['shield', 'Shields', 'Shield matrix', '+1 shield'],
    }
    const ids = Object.keys(systems) as Part[], level = (id: Part) => Math.min(top, g.level[systems[id][0]])
    const note = (id: Part) => id === 'hull' ? `${g.hull} of ${maxHull(g)}` : level(id) ? `Level ${level(id)}` : 'As she came'
    const stage = tabs(g, 'ship') + drawShip(g, art, { mended: at.mended, part, was: at.was ?? 'hull', labels: ids.map((id) => press('t-part:' + id, `<b>${systems[id][1]}</b><span>${note(id)}</span>`, `label s-${id}${part === id ? ' on' : id === 'hull' && need ? ' bad' : ''}`, false, ` aria-pressed="${part === id}"`)).join('') })
    const [key, name, does, each] = systems[part], n = level(part), more = partReady(g, key), cost = partPrice(g, key)
    const story = part === 'guns' ? jamsOn(t) : part === 'hull' && plated(t) ? holds : ''
    const upgrade = `<div class="o-ware"><p><b>${does}</b>${each}.<span class="o-pips" role="img" aria-label="Level ${n} of ${top}">${Array.from({ length: top }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span></p>${press('t-fit:' + key, n >= top ? 'Done' : more ? cr(cost) : 'Next act', 'o-buy' + (n >= top ? ' on' : ''), !more || cost > g.credits)}</div>`
    const repair = part !== 'hull' ? '' : `<div class="o-meter"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div>${need ? press('t-fix', patch ? `Repair ${patch} · ${cr(patch * mendPrice)}` : 'Can’t afford repairs', 'o-do', !patch) : ''}`
    return shell('ship', stage, purse(g) + next() + `<div class="o-title pad"><h2>${name}</h2></div><div class="o-body">${latest(t) ? `<p class="o-new">${latest(t)}</p>` : ''}${repair}${upgrade}${story}</div>`)
  }

  // Everybody there is, everybody there was, and whoever's looking for work.
  function roster() {
    const crew = boarders(t), wanted = early ? [] : forHire(g).filter((id) => !crew.includes(id)), who = at.who
    const card = (id: number, cls: string, note: string, extra = '') =>
      press('t-lock:' + id, `<img src="${art(portrait(id)!)}" alt="">${extra}<b>${profiles[id].name}</b><span>${note}</span>`, 'o-mate' + cls + (who === id ? ' on' : ''), false, ` aria-pressed="${who === id}"`)
    const alive = crew.map((id) => { const hurt = !!recovery(g, id), pick = crewReady(g, id)
      return card(id, hurt ? ' hurt' : '', hurt ? 'Hurt' : profiles[id].role, pick ? '<i aria-label="Has a skill to pick">+</i>' : '') }).join('')
    const dead = t.lost.map((id) => card(id, ' dead', t.fallen?.[id] ? 'Died day ' + t.fallen[id].day : 'Dead')).join('')
    const hire = wanted.map((id) => card(id, ' hire', price(g, id) ? cr(price(g, id)) : 'No fee')).join('')
    const stage = tabs(g, 'roster') + `<div class="o-roster"><div class="o-grid">${alive}${dead}</div>${hire ? `<h2>For hire</h2><div class="o-grid">${hire}</div>` : ''}</div>`
    const panel = who === undefined ? purse(g) + next() + `<div class="o-body"><p class="o-hint">${waiting(g).length ? 'A + means there’s a skill to pick. ' : ''}Press anybody to see what they carry${fresh(t).length && !early ? ', and what there is to buy for them' : ''}.</p></div>`
      : crew.includes(who) ? person(who) : t.lost.includes(who) ? grave(who) : wanted.includes(who) ? applicant(who) : purse(g)
    return shell('roster', stage, panel)
  }
  const head = (id: number, note: string) => `<header class="o-who p${id}"><img src="${art(portrait(id)!)}" alt=""><b class="o-cash">${cr(g.credits)}</b>${shut}<p><b>${profiles[id].name}</b> ${note}</p></header>`
  function applicant(id: number) {
    const full = hired(g).length >= bunks, r = recruit(id), short = price(g, id) > g.credits
    return head(id, profiles[id].role) + `<div class="o-body"><p>${r ? `${r.from} ${trades[r.trade].name.toLowerCase()}. “${r.says}”` : past(id)}</p><p>${profiles[id].skill}</p>${press('t-hire:' + id, full && isRecruit(id) ? 'No bunks left' : 'Hire · ' + (price(g, id) ? cr(price(g, id)) : 'no fee'), 'o-do', !canHire(g, id))}${short ? '<p class="o-hint">You can’t afford them yet.</p>' : ''}${table(id)}</div>`
  }
  function grave(id: number) {
    const f = t.fallen?.[id], m = g.roster.members[id]
    return head(id, profiles[id].role) + `<div class="o-body">${f ? `<p>Killed on day ${f.day}. ${jobById(f.job).title}.</p>` : ''}<p>${m.missions} ${m.missions === 1 ? 'job' : 'jobs'} with us.</p>${past(id) ? `<p>${past(id)}</p>` : ''}</div>`
  }
  const past = (id: number) => { const r = recruit(id); return r ? `${r.from} ${trades[r.trade].name.toLowerCase()}. “${r.says}”` : lived[id] ?? '' }
  // One of the crew: what they can learn, what they're carrying, and who they are.
  function person(id: number) {
    const m = g.roster.members[id], open = learnt(m.rank) > m.path.length
    const choice = open ? `<div class="o-ask"><b>Pick one skill</b><div>${choices(m.path, m.path.length).map((key, n) => { const [title, does] = talentInfo(id, key); return press(`t-learn:${id}-${n}`, `<b>${title}</b>${plain(does)}`, 'o-pick') }).join('')}</div></div>` : ''
    const others = at.muster && !open ? at.muster.team.filter((i) => i !== id && crewReady(g, i)) : []
    const back = at.muster && !open ? press(others.length ? 't-lock:' + others[0] : 't-shut', others.length ? 'Next: ' + profiles[others[0]].name : 'Back to the job', 'o-dark') : ''
    return head(id, profiles[id].role) + `<div class="o-body">${recovery(g, id) ? warn(['Hurt. Back after one job.']) : ''}${choice}${back}${gear(id)}${fold('t-fold:nums', 'Skills and numbers', at.fold === 'nums', numbers(id))}${fold('t-fold:file', 'Who they are', at.fold === 'file', `<p>${past(id)}</p>` + (kept[id] ? ware(image('item-keep' + id), kept[id][0], (t.keepsakes.includes(id) && kept[id][2]) || kept[id][1], '') : '') + (id === Brack ? press('origins', 'Read how the Coyotes started', 'o-line') : ''))}</div>`
  }
  function sheet(id: number, change: Partial<Record<Slot, number>> = {}) {
    const members = g.roster.members.map((x, i) => (i === id ? { ...x, ...change } : x)), d = stats({ ...g.roster, members }, id, false)
    const boon = t.keepsakes.includes(id) ? boons[id] ?? {} : {}
    return { Health: d.hp + (boon.health ?? 0), Move: d.speed + 1 + (boon.move ?? 0), Range: d.range + (boon.range ?? 0), Damage: d.power, Aim: d.accuracy + (boon.aim ?? 0) }
  }
  // What they'd be like with it on: the numbers that change, and whatever isn't a number.
  function difference(id: number, slot: Slot, n: number) {
    const now = sheet(id), then = sheet(id, { [slot]: n })
    const extra = kit[n].description.split(' · ').filter((x) => !/^[+−]\d+ ((maximum )?HP|aim|tile|weapon range|damage)/.test(x)).map(plain)
    return [...(Object.keys(now) as (keyof typeof now)[]).filter((k) => now[k] !== then[k]).map((k) => `${k} ${now[k]} → ${then[k]}`), ...extra].join(', ') || plain(kit[n].description)
  }
  function goods(id: number, slot: Slot) {
    const m = g.roster.members[id], [name, does, picture] = bare[slot], sale = stock(t)
    // Somebody who's already got a shield doesn't want another.
    const shelf = equipment[slot].filter((n) => n && (m.owned.includes(n) || (sale.includes(n) && !(n === item.shield && profiles[id].role === 'Shield')))).sort((a, b) => Number(m.owned.includes(b)) - Number(m.owned.includes(a)))
    return ware(image(picture), name, does, press(slot + ':0', m[slot] ? 'Fit' : 'Fitted', 'o-buy' + (m[slot] ? '' : ' on'), !m[slot])) + shelf.map((n) => {
      const on = m[slot] === n, has = m.owned.includes(n)
      return ware(image('item-' + n), kit[n].name + (!has && act(t) > 1 && fresh(t).includes(n) ? ' <em>New</em>' : ''), on ? plain(kit[n].description) + '.' : difference(id, slot, n),
        press(slot + ':' + (on ? 0 : n), on ? 'Fitted' : has ? 'Fit' : cr(priceOf(n)), 'o-buy' + (on ? ' on' : ''), !on && !has && priceOf(n) > g.credits, on ? ` title="Take it off" aria-label="${kit[n].name}, fitted. Take it off"` : ''))
    }).join('')
  }
  function gear(id: number) {
    const m = g.roster.members[id], slot = at.slot ?? 'gun'
    const pockets = slots.map((s) => {
      const n = m[s], picture = n ? 'item-' + n : bare[s][2]
      return press('t-slot:' + s, `<small>${pocket[s]}</small>${image(picture)}<b>${n ? kit[n].name : bare[s][0]}</b>`, 'o-slot' + (s === slot ? ' on' : ''), false, ` aria-pressed="${s === slot}"`)
    }).join('')
    return `<div class="o-slots two">${pockets}</div>${goods(id, slot)}`
  }
  const table = (id: number) => `<dl>${Object.entries(sheet(id)).map(([k, v]) => `<div><dd>${k === 'Aim' ? (v < 0 ? '−' : '+') + Math.abs(v) : v}</dd><dt>${k}</dt></div>`).join('')}</dl>`
  function numbers(id: number) {
    const m = g.roster.members[id]
    const known = [...m.path.map((key) => talentInfo(id, key)), ...(m.rank > 1 ? [[signatures[id].name, signatures[id].detail.replaceAll('Ranger', 'Coyote') + ' Once a job.']] : [])]
    const next = m.path.length < steps.length ? steps[m.path.length] : 0
    return `<p>${profiles[id].skill}</p>${known.map(([title, does]) => `<p><b>${title}.</b> ${plain(does)}</p>`).join('')}${table(id)}` +
      (m.injury ? warn([`${injuries[m.injury].join('. ')} until the next job’s done.`]) : '') +
      (next > m.xp && learnt(m.rank) <= m.path.length ? `<p class="o-hint">Next skill at ${next} experience. ${m.xp} so far.</p>` : '')
  }

  // The chart. Press a planet to see what it is, and what there is to do there.
  function map() {
    const tools = { btn: (act: string, label: string, cls = '', off = false) => press(act, label, cls, off), image }
    const known = drawn(t), bound = goal(t), here = known.includes(at.item) ? at.item : ''
    if (at.flight) return shell('charted flying', day + starmap(g, at.flight, tools), `<div class="o-body"><h2>Under way</h2><p>To ${worlds[at.flight.way[1]].name.replace(/^The /, 'the ')}.</p></div>`)
    const about = (id: string) => {
      const w = worlds[id], story = id === bound && !!(early || briefs[asked(t)]), side = workAt(g, id)[0], close = id === t.at, gone = lost(t, id)
      const n = asked(t), b = briefs[n], pay = worth(n)
      const facts = (rows: [string, string][]) => `<dl class="o-facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
      const mission = !story ? '' : early ? `<section class="o-job"><h3>${early.title}</h3>${facts([['Pays', early.go]])}</section>`
        : `<section class="o-job"><h3>${chapters[n].title}</h3><p>${b.job}. ${b.why}</p>${facts([['Pays', pay]])}</section>`
      const errand = !side ? '' : `<section class="o-job"><h3>Side job: ${side.title}</h3><p>${side.briefing}</p>${facts([['Pays', cr(side.reward)], ['For', profiles[side.who].name]])}${close ? press('t-ready:' + side.id, 'Pick the squad', 'o-do') : ''}</section>`
      const go = close ? (story ? press('t-sail', 'Get ready', 'o-do') : side ? '' : '<p class="o-hint">You’re here.</p>') : free(t) && (!early || story) ? press('t-fly:' + id, 'Fly there', 'o-do') : ''
      return `${image('world-' + id, 'o-planet')}<h2>${w.name}</h2><p>${gone ? 'It was the neutral port. There’s nothing left to dock at.' : w.about}</p>${facts([['Who’s there', gone ? 'Six people behind a door' : w.folk]])}${mission}${errand}${go}`
    }
    return shell('charted', tabs(g, 'map') + starmap(g, undefined, tools, here), purse(g) + (here ? `<div class="o-body o-about">${press('t-shut', '✕', 'o-shut', false, ' aria-label="Close"')}${about(here)}</div>` : next() + `<div class="o-body"><p class="o-hint">Press a planet to see what’s there. Drag to look about.</p></div>`))
  }

  function muster({ job, team: going, way = 0, pick = -1 }: Muster) {
    const d = scout(g, job, going, way), plan = deckPlan({ plan: decks[job] })!, j = sideJob(job), fixed = (i: number) => i === Brack || i === owner(job)
    const goals = stages(d).map((s) => s.text.replace(' 1/2', ', twice').replace(/ 1\/(\d)/, ' ×$1')), can = available(g, job)
    const text = j ? j.briefing : t.step === 'breach' ? chapter.gap.text : briefs[t.mission]?.job + '.'
    const danger = going.some((i) => atRisk(t, i)), split = plan.ways?.[way].starts ? going.slice(3).map((i) => profiles[i].name) : []
    const bench = boarders(t).filter((i) => !going.includes(i)), learn = going.filter((i) => crewReady(g, i))
    const swap = pick < 0 ? '' : `<div class="o-swap"><b>${fixed(pick) ? pick === Brack ? 'The Captain always goes' : `This is ${profiles[pick].name}’s job` : 'Send instead of ' + profiles[pick].name}</b>${fixed(pick) ? '' : `<div>${bench.map((i) => press('t-swap:' + i, face(i), '', !can.includes(i), ` aria-label="${profiles[i].name}${can.includes(i) ? '' : ', hurt'}" title="${profiles[i].name}"`)).join('')}</div>`}${press('t-lock:' + pick, profiles[pick].name + '’s skills and kit', 'o-line')}</div>`
    const deck = `${day}<section class="o-deck">${chart(d)}<ul class="legend">${([['us', 'You', true], ['goal', 'Target', !d.holding], ['exit', 'Way out', d.extraction || d.task?.kind === 'walk'], ['plea', 'Calling for help', d.side?.state === 'open'], ['up', 'Upstairs', !!d.field!.loft.size], ['door', 'Door', !!d.field!.doors.length]] as [string, string, boolean][]).filter(([, , on]) => on).map(([cls, label]) => `<li><i class="${cls}"></i>${label}</li>`).join('')}</ul></section>`
    return shell('launch', deck, `<div class="o-body"><div class="o-title"><h2>${j ? j.title : t.step === 'breach' ? chapter.gap.title : chapter.title}</h2>${shut}</div><p>${text}</p>${plan.ways ? `<div class="o-pair ways">${plan.ways.map((x, i) => press('t-way:' + i, `<b>${x.name}</b>${x.tip}`, 'o-pick' + (i === way ? ' on' : ''), false, ` aria-pressed="${i === way}"`)).join('')}</div>` : ''}
      <div class="o-squad n${going.length}">${going.map((i) => press('t-pick:' + i, `<img src="${art(portrait(i)!)}" alt=""><b>${profiles[i].name}</b>`, i === pick ? 'on' : '', false, ` aria-pressed="${i === pick}"`)).join('')}</div>${swap}${split.length ? `<p class="o-hint">${split.join(', ').replace(/, ([^,]*)$/, ' and $1')} go down the shaft.</p>` : ''}${learn.length ? press('t-lock:' + learn[0], 'Skills to pick · ' + learn.length, 'o-line') : ''}
      ${fold('t-intel', 'Who’s in there', !!at.intel, `<p>${opposition(d)}.</p>${goals.length > 1 ? `<ol>${goals.map((s) => `<li>${s}</li>`).join('')}</ol>` : ''}${dangers(d).map((x) => `<p>${x}</p>`).join('')}`)}
      ${warn(danger ? [job === 'tale-stand' ? 'Anybody but the Captain who’s down at the end dies.' : 'Anybody but the Captain can die. If one goes down, you’ve got three turns to reach them.'] : [])}${press('t-go:' + job, 'Set off', 'o-do big')}</div>`)
  }

  if (outcome) {
    const { title, picture, text, lines, sums, buttons } = outcome
    return shell('result quiet', day + full(picture) + `<div class="o-words"><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}${lines.map(([who, line]) => `<blockquote class="o-says">“${line}”<cite>${called(who)}</cite></blockquote>`).join('')}<div class="o-go">${buttons}</div><p class="o-sums">${sums}</p></div>`, '')
  }
  if (at.flight) return map()
  if (at.muster) return at.who !== undefined && isAboard(g, at.who) ? shell('person', day + image('world-' + goal(t), 'o-globe') + '<div class="o-shade"></div>', person(at.who)) : muster(at.muster)
  if (tab === 'map') return map()
  if (tab === 'roster') return roster()
  if (tab === 'ship') return ship()
  return early ? begin(early) : gap()
}
