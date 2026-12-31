import { asked, briefs } from './briefs.ts'
import { maxHull, upgrades as fittings, type Campaign, type Upgrade } from './campaign.ts'
import { conversationAt, fittings as details, funeral, mess, onDuty, patients, rooms, visited } from './compartments.ts'
import { damage, keepIcon, keepsake, posted, whereabouts, word } from './below.ts'
import { courier, dossier, parley, pursuing } from './crane.ts'
import { activeStories, chosenPath, pairing, phase, stories } from './crewStories.ts'
import { boats, upgrades } from './crossings.ts'
import { crewReady, decisionsMade, memories, past, safe, service, status } from './desk.ts'
import { hailTip } from './distress.ts'
import { dockStory } from './eastDock.ts'
import { facts } from './facts.ts'
import { favours } from './favours.ts'
import { hands, handsOf, learned, offered, waiting as ready } from './hands.ts'
import { speaking, rushed } from './hollis.ts'
import { draughts, messArt } from './houseRules.ts'
import { doing, lockers, quip, scene, topic, waiting, type Line } from './mess.ts'
import { chapters } from './missions.ts'
import { forHire, hiringPage } from './hiring.ts'
import { offWatch, promises } from './offwatch.ts'
import { deckPlan } from './operations.ts'
import { chart, dangers, opposition, scout, stages } from './outline.ts'
import { drawnFace, portrait, showing, view } from './pages.ts'
import { postAt, posts, type Post } from './posts.ts'
import { argument, reunion } from './quarrel.ts'
import { still } from './without.ts'
import { asking, between, chosen as pairsTold, refuses, together } from './pairs.ts'
import { equipment, item, kit, profiles, slots, type Slot, recovery, stats, unset } from './roster.ts'
import { sceneAlt } from './sceneArt.ts'
import { shelfPage } from './shelf.ts'
import { grudge, partners, repairNote } from './shipMemory.ts'
import { signatures } from './signature.ts'
import { drawn, gauge, passage, starmap, worlds } from './starmap.ts'
import { atRisk, available, berthCost, boarders, boons, company, complementOf, decks, expiring, jobById, jobs, owner, payFor, plans, sideJob, stirs, top, absent, gone, asker, onTheTable, canDo, leads, learns, mostPaid, wayPay } from './tale.ts'
import { isHurt, messRoom } from './table.ts'
import { choices, injuries, learnt, steps, talentInfo, wayAt } from './training.ts'
import { goal, jobPlace, lost, mendPrice, partPrice, port, priceOf, rigPrice, rigsHere, stock, tank, workAt, type Flight } from './voyage.ts'
import { drawing } from './duel/art.ts'
import { holds, jamsOn, mendDue, plated, rusty } from './rust.ts'
import { drawShip, doorways, pins } from './shipView.ts'
import { mountOf } from './refit.ts'
import { rigs } from './watch.ts'
import { wayOf, ways } from './ways.ts'

// Between missions there are three places: the crew, the ship and the map. The way to each is always in the
// same corner, and each keeps to its own business. A cross only ever shuts something you opened.
export type Row = '' | 'jobs' | 'ship' | 'log' | 'look'
export type Place = {
  // 'leave' is the last word before you go and leave things behind. 'desk' is the panel when something else would be open.
  desk?: '' | 'desk' | 'leave' | 'recap'
  tab: '' | 'map' | 'ship' | 'hire'
  open?: Row
  // What's unfolded inside that: a job, or a page of the log.
  job?: string
  sub?: string
  // Whose portrait you've tapped: a crew number, or 100 and up for the three who never leave the ship.
  who?: number
  fold?: string
  part?: Part
  // Which of somebody's four slots is open, and which of her four guns.
  slot?: Slot
  mount?: number
  // The room you're standing in. Whoever works there is who you're with.
  room?: number
  // The part you were looking at before this one, so her side can swing open or shut.
  was?: Part
  talk: string
  said: number
  // The place you've picked on the map.
  item: string
  focusTrack?: boolean
  call?: boolean
  // A ship fight you're about to take, or a squad job and who's coming.
  launch?: string
  // A small job, and which way you’re going to go about it.
  favour?: string
  muster?: Muster
  intel?: boolean
  flight?: Flight
  // Munoz has just mended her, and you've come to look.
  mended?: boolean
}
export type Muster = { job: string; team: number[]; way?: number; pick?: number }
export type Part = 'hull' | 'guns' | 'shields' | 'power' | 'fuel' | 'decks'
export const start = (): Place => ({ tab: '', talk: '', said: -1, item: '' })
// Whether there's something open that a press of Escape should shut.
export const opened = (at: Place) => !!(at.tab || at.open || at.talk || at.launch || at.favour || at.muster || at.who !== undefined || at.room !== undefined || at.desk === 'leave')
export type Art = (name: string) => string

export const cr = (n: number) => n.toLocaleString('en-GB') + ' CR'
const plain = (text: string) => text.replace('maximum HP', 'health').replaceAll('HP', 'health')
const called = (id: number) => (id ? profiles[id].name : 'Captain Brack')
const crewOnShip = 100
const Brack = 0
// What's in each slot when nothing's been bought for it.
const bare: Record<Slot, [name: string, does: string, picture: string]> = {
  gun: ['Service gun', 'The one they came with.', 'item-service'], weapon: ['Nothing yet', '', ''],
  gear: ['Service suit', 'It keeps the rain off.', 'item-0'], nade: ['Frag grenade', '4 damage in a 3 × 3 area.', 'item-frag'],
}
const pocket: Record<Slot, string> = { gun: 'Gun', weapon: 'Attachment', gear: 'Armour', nade: 'Grenade' }
const more: Record<Slot, string> = { gun: 'guns', weapon: 'attachments', gear: 'armour', nade: 'grenades' }
const mounts = ['Rail', 'Flak', 'Missile', 'Ion']
const plainGuns = [['Railgun', '25 hull damage, or strips 2 shields.'], ['Flak cannon', 'Strips 4 shields, or 10 hull damage.'], ['Missile', 'Goes through shields. 15 hull damage.'], ['Ion blast', 'Jams a system through shields. Strips 2.']]
const ghost = '<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="#0b1420" d="M0 0h44v44H0z"/><path fill="none" stroke="#8fe6ff" stroke-width="2" stroke-dasharray="4 3" d="M22 5l6 13 10 11-10-1-3 10h-6l-3-10-10 1 10-11z"/><path fill="#8fe6ff" opacity=".25" d="M22 5l6 13 10 11-10-1-3 10h-6l-3-10-10 1 10-11z"/></svg>'
// What goes in the power slot, where there's a picture of it.
const units: Record<number, string> = { 3: 'rig-3', 4: 'item-3', 5: 'rig-5', 15: 'rig-15', 16: 'rig-16', 17: 'rig-17' }

export const press = (act: string, html: string, cls = '', off = false, more = '') =>
  `<button type="button" class="${cls}" data-act="${act}"${off ? ' disabled' : ''}${more}>${html}</button>`
const sign = (open: boolean) => `<i aria-hidden="true">${open ? '–' : '+'}</i>`
export const row = (act: string, label: string, note: string, open: boolean, body: string) =>
  `<section class="o-row">${press(act, `<b>${label}</b><span>${note}</span>${sign(open)}`, '', false, ` aria-expanded="${open}"`)}${open ? `<div class="o-in">${body}</div>` : ''}</section>`
const fold = (act: string, label: string, open: boolean, body: string) =>
  `<section class="o-fold">${press(act, `<b>${label}</b>${sign(open)}`, '', false, ` aria-expanded="${open}"`)}${open ? `<div class="o-in">${body}</div>` : ''}</section>`
export const shut = press('t-shut', '✕', 'o-shut', false, ' aria-label="Close"')
// Something to buy or fit: what it is, what it does and one button.
export const ware = (picture: string, name: string, does: string, button: string) =>
  `<div class="o-ware">${picture}<p><b>${name}</b>${does}</p>${button}</div>`
export const shell = (cls: string, stage: string, panel: string) => `<main class="aboard one ${cls}"><div class="o-stage">${stage}</div><aside class="o-panel">${panel}</aside></main>`

// Who has something to say, and where pressing it goes. Supper always plays first.
type Chat = { title: string; act: string; face?: number; picture?: string; urgent?: boolean; post?: 'Munoz' }
export function chats(g: Campaign): Chat[] {
  const t = g.tale!, w = t.watch, list: Chat[] = []
  if (t.step !== 'home') return list
  const next = waiting(t)
  if (next[0] === 'supper') list.push({ title: 'Supper in the mess', act: 't-talk:supper', picture: messArt(g) })
  else for (const id of next) list.push({ title: profiles[Number(id)].name + ' wants a word', act: 't-talk:' + id, face: Number(id) })
  if (!w) return list
  if (mendDue(g)) list.push({ title: 'Munoz wants a word', act: 'sb:mend', post: 'Munoz', picture: 'face-munoz', urgent: true })
  const signal = funeral(g), dock = dockStory(g), pair = offWatch(g), back = reunion(g), cross = argument(g), board = draughts(g)
  if (cross) list.unshift({ title: profiles[cross.who].name + ' is angry with you', act: 'sb:quarrel', face: cross.who, urgent: true })
  if (pursuing(g)) list.unshift({ title: 'Crane is getting away', act: 'sb:crane', picture: 'face-crane', urgent: true })
  if (parley(g)) list.unshift({ title: 'Crane is at the airlock', act: 'sb:parley', picture: 'face-crane', urgent: true })
  for (const a of activeStories(g)) {
    const now = phase(g, a)
    if (now === 'job' || now === 'choice' || now === 'reply') list.push({ title: a.title, act: 'sb:story-' + a.job, face: a.who, urgent: now === 'choice' })
  }
  for (const p of asking(g)) list.push({ title: together(p), act: 'sb:pair-' + p.id, face: p.who[0], urgent: true })
  if (back) list.push({ title: `${profiles[back.who].name} and ${profiles[back.gone].name}`, act: 'sb:reunion', face: back.who })
  if (pair) list.push({ title: `${profiles[pair.a].name} and ${profiles[pair.b].name}`, act: 'sb:bond', face: pair.a })
  if (signal) list.push({ title: signal.title, act: 'sb:wake', face: 9 })
  if (dock) list.push({ title: dock.title, act: 'sb:eastDock', face: dock.who })
  if (board) list.push({ title: board.title, act: 'sb:draughts', picture: 'mess-game' })
  for (const id of patients(g).filter((id) => !visited(g, id))) list.push({ title: `Sit with ${profiles[id].name}`, act: 'sb:sick-' + id, face: id })
  return list
}
// The ones to have at somebody's post. Everything else happens in the mess.
const atPost = (g: Campaign, c: Chat) => !!c.post || (c.face !== undefined && posted(g.tale!, c.face))
const caller = (calls: Chat[]) => calls.find((c) => c.urgent) ?? calls[0]
// Everybody with a skill waiting, out of the ones asked about.
const pickers = (g: Campaign, ids: number[]) => ids.filter((id) => (id >= crewOnShip ? ready(handsOf(g)[id - crewOnShip]) : crewReady(g, id)))
const officers = (g: Campaign) => (handsOf(g).length ? posts(g).flatMap(({ hand }) => (hand === undefined ? [] : [crewOnShip + hand])).sort() : [])
export const isAboard = (g: Campaign, id: number) => boarders(g.tale!).includes(id) || officers(g).includes(id)
// What sailing now would cost you, in plain words.
export function leaving(g: Campaign) {
  const t = g.tale!, left = expiring(g).length, held = t.watch?.prisoner ?? -1
  return [
    left ? `You’ll leave ${left} side job${left > 1 ? 's' : ''} behind. ${left > 1 ? 'They' : 'It'} won’t wait.` : '',
    held >= 0 ? `${profiles[held].name} is still captive, and will have to pay for a shuttle home: 250 CR.` : '',
    parley(g) ? 'Crane will leave the airlock.' : pursuing(g) ? 'Crane will get away.' : '',
  ].filter(Boolean)
}

// Which of the crew work the ship.
const roles = Object.fromEntries(hands.map((h) => [h.face, h.job]))
// Something only the Captain can settle. What each answer costs is all there before you give it.
export type Answer = { act: string; label: string; terms?: string[]; title?: string; note?: string; done?: string; off?: boolean; face?: number }
export type Dilemma = {
  title: string; picture: string; text?: string; ask: string; photo?: string; cls?: string; tips?: string[]; answers: Answer[]; end?: string
  // What somebody says to you about it, along the bottom. A conversation can have its own three pictures instead.
  plea?: Line; said?: Line[]; strip?: { art: string; alt: string }[]
}
export function dilemma(g: Campaign, art: Art, { title, picture, text = '', plea, said = plea ? [plea] : [], strip, photo = '', cls = '', ask, tips = [], answers, end = '' }: Dilemma, menu = true) {
  const mug = (who: Line[0]) => (typeof who === 'number' ? portrait(who) : drawnFace(who)) ?? ''
  const speech = ([who, line]: Line, face = true) => `${face && mug(who) ? `<img class="o-face" src="${art(mug(who))}" alt="">` : ''}<p class="o-says"><b>${typeof who === 'number' ? called(who) : who}</b>${line}</p>`
  const stage = `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header>${strip
    ? `<div class="o-strip">${strip.map((x, i) => `<div><img src="${art(x.art)}" alt="${x.alt}">${speech(said[i], false)}</div>`).join('')}</div>`
    : `<img class="o-full" src="${art(picture)}" alt="${sceneAlt(picture)}">`}<div class="o-shade"></div><div class="o-words">${photo}<h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>${
    said.length && !strip ? `<div class="o-said">${said.map((x) => `<div>${speech(x)}</div>`).join('')}</div>` : ''}`
  const cards = answers.map((a) => `<article class="o-card o-answer${a.title ? ' named' : ''}${a.done ? ' done' : ''}">${a.title ? `<h3>${a.face === undefined ? '' : `<img class="o-face" src="${art(portrait(a.face)!)}" alt="">`}<b>${a.title}</b>${a.note ? `<span>${a.note}</span>` : ''}</h3>` : ''}${a.done || !a.terms?.length ? '' : `<ul>${a.terms.map((x) => `<li>${x}</li>`).join('')}</ul>`}${a.done ? `<p>${a.done}</p>` : press(a.act, a.label, 'o-do', a.off)}</article>`).join('')
  return shell('dilemma' + (cls && ' ' + cls) + (strip ? ' stripped' : ''), stage, `<header class="o-purse"><b>${cr(g.credits)}</b><span>Hull ${g.hull} of ${maxHull(g)}</span>${menu ? press('settings', 'Menu', 'o-ghost') : ''}</header><div class="o-body"><h2>${ask}</h2>${tips.map((x) => `<p>${x}</p>`).join('')}${cards}${end}</div>`)
}

export type Outcome = { title: string; picture: string; text: string; lines: Line[]; sums: string; buttons: string; hire?: number }

// The days before Mission 1 are the same three places, with less in them. founding.ts says what.
export type Early = {
  // What's next, and what the map tab says about it.
  next: string
  note: string
  parts: Partial<Record<Part, { note: string; body: string }>>
  map: { chart: string; panel: string }
  log: string
}

export function one(g: Campaign, at: Place, art: Art, outcome?: Outcome, early?: Early) {
  const t = g.tale!, w = t.watch, home = t.step === 'home', chapter = chapters[t.mission]
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="${sceneAlt(name)}">`
  const pictureOf = (id: number | string) => (typeof id !== 'number' ? drawnFace(id) : id >= crewOnShip ? pictureOfHand(id) : portrait(id)) ?? ''
  const pictureOfHand = (id: number) => { const { face } = hands[id - crewOnShip]; return typeof face === 'number' ? portrait(face) : drawnFace(face) }
  const face = (id: number | string) => `<img class="o-face" src="${art(pictureOf(id))}" alt="">`
  const nameOf = (id: number) => (id >= crewOnShip ? hands[id - crewOnShip].who : profiles[id].name)
  const day = `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header>`
  // The three places, and a word on each about what's waiting there.
  function tabs(here = true) {
    const all = chats(g), talks = all.filter((c) => !atPost(g, c)), calls = all.filter((c) => atPost(g, c)), work = jobs(g).filter((j) => j.id !== courier).length, low = home && t.fuel < 5, hit = g.hull < maxHull(g)
    const on = at.tab === 'hire' ? 'crew' : at.tab || 'crew', captive = (w?.prisoner ?? -1) >= 0
    const list: [string, string, string, boolean][] = [
      ['crew', 'Crew', captive ? profiles[w!.prisoner].name + ' is captive' : talks.length ? talks.length + ' to talk to' : 'Party of ' + boarders(t).length, captive || talks.some((c) => c.urgent)],
      ['ship', 'Ship', low ? `Fuel ${t.fuel} of ${tank}` : (hit && !caller(calls)?.urgent) || !calls.length ? `Hull ${g.hull} of ${maxHull(g)}` : caller(calls).post ? caller(calls).post + ' wants you' : profiles[caller(calls).face!].name + ' wants a word', low || hit],
      ['map', 'Map', early ? early.note : work ? work + (work > 1 ? ' side jobs' : ' side job') : 'At ' + worlds[t.at].name.replace(/^The /, 'the '), false]]
    return `<div class="o-tabs" role="navigation" aria-label="Aboard">${list.map(([id, name, note, bad]) => press('t-tab:' + id, `<b>${name}</b><span>${note}</span>${id === 'ship' && calls.length ? '<i aria-hidden="true">…</i>' : ''}`, (here && on === id ? 'on' : '') + (bad ? ' bad' : ''), false, here && on === id ? ' aria-current="page"' : '')).join('')}</div>`
  }
  const purse = () => `<header class="o-purse"><b>${cr(g.credits)}</b><span>Day ${g.day}</span>${press('settings', 'Menu', 'o-ghost')}</header>`
  const party = boarders(t), crew = [...party, ...officers(g)]
  const air = () => { const h = speaking(t); return h ? `<div class="o-air" aria-live="polite"><img class="o-face" src="${art(h.picture)}" alt=""><p class="o-says"><b>${h.who}</b>${h.line}</p></div>` : '' }
  // Before a ship fight it's the ship's crew who matter. The rest of the time it's whoever you can take with you.
  const strip = (who = at.launch ? officers(g) : party) => `<section class="o-crew" aria-label="${who === party ? 'Boarding party' : 'Ship’s crew'}">${home ? air() : ''}<p><b>${who === party ? 'Boarding party' : 'Ship’s crew'}</b>${pickers(g, who).length ? '+ means a skill to pick.' : 'Tap somebody for skills and kit.'}</p><div>${who.map((id) => {
    const learns = pickers(g, [id]).length > 0, held = id === w?.prisoner, hurt = id < crewOnShip && isHurt(g, id)
    return press((id >= crewOnShip ? 't-mate:' + (id - crewOnShip) : 't-lock:' + id), `<img src="${art(pictureOf(id))}" alt="">${learns ? '<i aria-hidden="true">+</i>' : ''}${hurt ? '<u aria-hidden="true"></u>' : ''}`, (at.who === id ? 'on' : '') + (held ? ' held' : ''), false, ` aria-label="${nameOf(id)}${learns ? ', has a skill to pick' : ''}${held ? ', captured' : hurt ? ', hurt' : ''}" title="${nameOf(id)}"`)
  }).join('')}</div></section>`

  // The world she's bound for, and what the job is when she gets there.
  function next() {
    const n = asked(t), b = briefs[n], c = chapters[n] ?? chapter, bound = goal(t)
    const lead = `<div class="o-words"><h1>${home ? c.title : chapter.title}</h1>${b ? `<p>${b.job}. ${b.where}.</p>` : ''}</div>`
    return image('world-' + bound, 'o-globe') + '<div class="o-shade"></div>' + lead
  }
  const full = (picture: string) => image(picture, 'o-full') + '<div class="o-shade"></div>'
  // Half way through a mission, the picture is whatever's in front of you.
  function gap() {
    const { title, picture, text, go, tip = '' } = chapter.gap
    const tips = [tip, hailTip(g, chapter.second)].filter(Boolean).join(' ')
    return full(picture) + `<div class="o-words"><h1>${title}</h1><p>${text}</p>${tips ? `<p class="o-tip">${tips}</p>` : ''}<div class="o-go">${press('t-go:' + chapter.second, go, 'o-do big')}</div></div>`
  }
  const ground = () => tabs() + (t.step === 'breach' ? gap() : table())
  // Home's the mess, with whoever's in it round the table. Press anybody to talk, or to look in their locker.
  function table() {
    const list = chats(g), first = list.find((c) => c.act === 't-talk:supper')
    const chat = (id: number) => list.find((c) => c.act === 't-talk:' + id || c.act === 'sb:sick-' + id) ?? list.find((c) => c.act.startsWith('sb:') && c.face === id) ?? first
    const picture = messArt(g)
    return messRoom(g, { art, picture, alt: sceneAlt(picture), on: at.who, quiet: at.who !== undefined || !!speaking(t),
      act: (id) => (at.who === undefined && chat(id)?.act) || 't-lock:' + id, wants: (id) => !!chat(id) && chat(id) !== first })
  }
  // The next mission. It's in the same place whether you're with the crew or looking at the ship.
  function ahead() {
    if (early) return early.next
    const n = home ? asked(t) : t.mission, b = briefs[n], bound = goal(t), far = home && bound !== t.at
    return t.step === 'breach' || !b ? '' : `<section class="o-next">${image('world-' + bound)}<div><h2>${chapters[n].title}</h2><p>${b.job}. <span>${b.where}.</span></p><div class="o-go">${press(!home ? 't-tab:' : far ? 't-world:' + bound : 't-sail', far ? 'Set course' : 'Get ready', 'o-do')}<b>${b.pays === 'Nothing' ? 'No pay' : b.pays}</b></div></div></section>`
  }

  // What she needs, only when she needs it.
  const captive = () => (w && w.prisoner >= 0 ? `<div class="o-need hot"><b>${profiles[w.prisoner].name} is captive</b>${press('sb:captive', 'Bring them back', 'o-dark')}</div>` : '')
  function needs() {
    const need = maxHull(g) - g.hull, each = mendPrice(t), patch = each ? Math.min(need, Math.floor(g.credits / each)) : 0
    const pump = home ? port(t) : undefined, fill = pump ? Math.min(tank - t.fuel, Math.floor(g.credits / pump.fuel)) : 0
    return captive() +
      (need ? `<div class="o-need hot"><b>Hull ${g.hull} of ${maxHull(g)}</b>${patch ? press('t-fix', 'Patch · ' + cr(patch * each), 'o-dark') : each ? '' : '<span>Repairs at a port</span>'}</div>` : '') +
      (home && t.fuel < 5 ? `<div class="o-need"><b>Fuel ${t.fuel} of ${tank}</b>${fill ? press('t-fuel:' + fill, 'Fill · ' + cr(fill * pump!.fuel), 'o-dark') : pump ? '' : '<span>None for sale here</span>'}</div>` : '')
  }
  const jobText = (id: string) => {
    const j = sideJob(id)!, joins = j.joins
    return facts[id] + (joins === undefined ? '' : joins === 5 ? ' AX-4 joins the squad afterwards.' : ` You can hire ${profiles[joins].name} afterwards for ${berthCost} CR.`)
  }
  // The side jobs at one place on the map. If there's only one, there's nothing to fold.
  function errands(place: string) {
    const list = workAt(g, place).filter((j) => j.id !== courier)
    return list.map((j) => {
      const open = list.length < 2 || at.job === j.id
      return `<article class="o-card">${press('t-job:' + j.id, `${face(asker(t, j))}<b>${j.title}</b><span>${favours[j.id] ? 'Up to ' : ''}${cr(mostPaid(t, j))}</span>`, '', false, ` aria-expanded="${open}"`)}${open
        ? `<div class="o-in"><p>${jobText(j.id)}</p><div class="o-split"><span>${j.enemies.length ? 'Ship fight' : favours[j.id] ? 'Small job' : 'Squad mission'}<br>Asked by ${profiles[asker(t, j)].name}</span>${place === t.at ? press('t-ready:' + j.id, 'Get ready', 'o-do') : ''}</div></div>` : ''}</article>`
    }).join('')
  }
  function log() {
    const page = (key: string, label: string, body: string) => `<article class="o-card">${press('t-sub:' + key, `<b>${label}</b>${sign(at.sub === key)}`, 'thin', false, ` aria-expanded="${at.sub === key}"`)}${at.sub === key ? `<div class="o-in">${body}</div>` : ''}</article>`
    const lately = (w?.pages ?? []).slice(-4).reverse().map((p) => `<p><b>${safe(p.title)}.</b> ${safe(p.text)}</p>`).join('') || `<p>${safe(g.log[0] ?? 'Nothing to write down yet.')}</p>`
    const chose = [...decisionsMade(t), ...stories.map((a) => chosenPath(g, a)?.reply), ...pairsTold(t)].filter(Boolean).map((x) => `<p>${x}</p>`).join('') || '<p>Nothing yet.</p>'
    const behind = Object.entries(chapters).filter(([n]) => +n < t.mission || (+n === t.mission && home)).map(([, c]) => c.title)
    const list = (label: string, ids: string[]) => { const names = ids.map((id) => sideJob(id)?.title).filter(Boolean); return names.length ? `<p><b>${label}.</b> ${names.join(', ')}.</p>` : '' }
    const known = Object.entries(briefs).filter(([n]) => t.heard.includes('brief.' + n)).map(([, b]) => `<p><b>${b.who}.</b> “${b.asks}”</p>`).join('')
    const report = w && dossier(g)
    return page('story', 'Our story', lately + press('sb:book', 'Read the comic', 'o-line')) +
      page('chose', 'What you chose', chose) +
      page('done', 'Missions so far', (behind.length ? `<p><b>Missions.</b> ${behind.join(', ')}.</p>` : '') + list('Side jobs', t.done) + list('Left behind', (t.expired ?? []).filter((id) => !t.done.includes(id))) || '<p>Nothing yet.</p>') +
      (w ? page('kept', 'Kept aboard', shelfPage(g, (id) => jobById(id)?.title ?? 'Unknown contact')) : '') +
      page('people', 'Who’s been in touch', (known || '<p>Nobody yet.</p>') + (report ? `<p><b>Crane.</b> ${report}</p>` : '') + (w?.clashes && !w.truce && !g.rival.fate ? press('sb:crane', 'Crane’s file on us', 'o-line') : '') + (briefs[asked(t)] ? press('t-call', 'Play the last call', 'o-line') : ''))
  }
  // With the crew: what's next, who wants a word, and who's for hire if there's anybody.
  function panel() {
    const talks = chats(g).filter((c) => !atPost(g, c)), wanted = home ? forHire(g).length : 0
    const recap = at.desk === 'recap' ? (t.lastChanges?.length ? t.lastChanges.slice(-3).map(safe) : [safe(g.log[0] ?? ''), decisionsMade(t).at(-1)]).filter(Boolean).map((x) => `<p>${x}</p>`).join('') : ''
    return purse() + ahead() + captive() +
      (recap ? `<section class="o-recap"><b>Previously on Kestrel 9</b>${recap}</section>` : '') +
      (talks.length ? `<section class="o-row o-talks"><h2>Chat to crew</h2>${talks.map((c) => press(c.act, `${c.picture ? `<img class="o-face wide" src="${art(c.picture)}" alt="">` : face(c.face!)}<b>${c.title.replace(/ wants a word$/, '')}</b>${c.urgent ? '<i>!</i>' : ''}`, 'o-card o-chat')).join('')}</section>` : '') +
      (wanted ? `<section class="o-row">${press('t-tab:hire', `<b>Soldiers for hire</b><span>${wanted}</span><i aria-hidden="true">›</i>`)}</section>` : '') +
      (w && !early ? row('t-open:look', 'Look round the mess', '', at.open === 'look', around(mess)) : '') +
      row('t-open:log', 'Log', '', at.open === 'log', early ? early.log : log())
  }

  const pick = (act: string, [title, does]: readonly string[]) => press(act, `<b>${title}</b>${plain(does)}`, 'o-pick')
  const ask = (label: string, options: string) => `<div class="o-ask"><b>${label}</b><div>${options}</div></div>`
  // Somebody who works the ship: a skill to pick if there is one, and what they do.
  function work({ who, hand, does }: Post): [choice: string, body: string] {
    const h = hand === undefined ? undefined : handsOf(g)[hand], open = h && offered(hand!, h), known = h ? learned(hand!, h) : []
    return [open ? ask('Pick one skill', open.map(([, title, does], n) => pick(`t-hand:${hand}-${n}`, [title, does])).join('')) : '',
      fold('t-fold:nums', 'What they do', at.fold === 'nums', `<p>${does}</p>` + known.map(([, title, does]) => `<p><b>${title}.</b> ${does}</p>`).join('') + (known.length ? press('t-unhand:' + hand, 'Forget these skills', 'o-line') : '')) +
      (typeof who === 'number' ? fold('t-fold:file', 'Their story', at.fold === 'file', story(who)) : '')]
  }
  // One of the crew: what they can learn, what they're wearing, and everything else about them folded away.
  function person(id: number) {
    const post = id - crewOnShip, onShip = post >= 0, crewId = onShip ? hands[post].face : id
    const num = typeof crewId === 'number' ? crewId : -1, busy = !!(at.muster || at.launch || (t.step === 'table' && at.desk !== 'desk') || at.desk === 'leave')
    const talk = num >= 0 && chats(g).find((c) => c.act === 't-talk:' + num || c.act === 'sb:sick-' + num), job = num >= 0 && jobs(g).find((j) => j.who === num && j.id !== 'tale-haul' && j.id !== courier)
    let choice = '', body = ''
    if (onShip) {
      ;[choice, body] = work(posts(g).find((p) => p.hand === post)!)
    } else {
      const m = g.roster.members[id]
      if (learnt(m.rank, m.xp) > m.path.length) choice = ask('Pick one skill', choices(m.path, m.path.length).map((key, n) => pick(`t-learn:${id}-${n}`, talentInfo(id, key))).join(''))
      else if (unset(m)) choice = ask(`Pick how ${profiles[id].name} works`, ways[id].map((way, n) => pick(`t-way:${id}-${n + 1}`, way)).join(''))
      body = fold('t-fold:kit', 'Kit', at.fold === 'kit', gear(id)) + fold('t-fold:nums', 'Numbers', at.fold === 'nums', numbers(id)) + (w && !early ? fold('t-fold:pals', 'Trusts', at.fold === 'pals', friends(id)) : '') + fold('t-fold:file', 'Their story', at.fold === 'file', story(id))
    }
    const others = busy ? pickers(g, team()).filter((i) => i !== id) : []
    const where = onShip ? hands[post].job : profiles[id].role, state = onShip ? '' : id === w?.prisoner ? 'Captured' : recovery(g, id) ? 'Hurt. Back after one job' : ''
    return `<header class="o-who p${onShip ? hands[post].who : id}"><img src="${art(pictureOf(id))}" alt="">${shut}<p><b>${nameOf(id)}</b> ${where}</p></header><div class="o-body">${state ? `<p class="o-warn">${state}.</p>` : ''}${
      talk || job ? `<div class="o-pair">${talk ? press(talk.act, talk.act.startsWith('sb') ? 'Visit' : 'Chat', 'o-do') : ''}${job ? press('t-side:' + job.id, 'Side job', 'o-line') : ''}</div>` : ''}${choice}${
      busy && !choice ? press(others.length ? openFor(others[0]) : 't-shut', others.length ? 'Next: ' + nameOf(others[0]) : 'Back to the job', 'o-dark') : ''}${body}</div>`
  }
  const openFor = (id: number) => (id >= crewOnShip ? 't-mate:' + (id - crewOnShip) : 't-lock:' + id)
  function sheet(id: number, change: Partial<Record<Slot, number>> = {}) {
    const members = g.roster.members.map((x, i) => (i === id ? { ...x, ...change } : x)), d = stats({ ...g.roster, members }, id, false)
    const boon = t.keepsakes.includes(id) ? boons[id] ?? {} : {}
    return { Health: d.hp + (boon.health ?? 0), Move: d.speed + 1 + (boon.move ?? 0), Range: d.range + (boon.range ?? 0), Damage: d.power, Aim: d.accuracy + (boon.aim ?? 0) }
  }
  // What they'd be like with it on: the numbers that change, and whatever isn't a number.
  function difference(id: number, slot: Slot, n: number) {
    const now = sheet(id), then = sheet(id, { [slot]: n })
    const extra = kit[n].description.split(' · ').filter((x) => !/^[+−]\d+ (maximum HP|aim|tile|weapon range|damage)/.test(x)).map(plain)
    return [...(Object.keys(now) as (keyof typeof now)[]).filter((k) => now[k] !== then[k]).map((k) => `${k} ${now[k]} → ${then[k]}`), ...extra].join(', ') || plain(kit[n].description)
  }
  function goods(id: number, slot: Slot, sale: number[]) {
    const m = g.roster.members[id], [name, does, picture] = bare[slot]
    // Somebody who's already got a shield doesn't want another.
    const shelf = equipment[slot].filter((n) => n && (m.owned.includes(n) || (sale.includes(n) && !(n === item.shield && profiles[id].role === 'Shield')))).sort((a, b) => Number(m.owned.includes(b)) - Number(m.owned.includes(a)))
    return (picture && !early ? ware(image(picture), name, does, press(slot + ':0', m[slot] ? 'Fit' : 'Fitted', 'o-buy' + (m[slot] ? '' : ' on'), !m[slot])) : '') + shelf.map((n) => {
      const on = m[slot] === n, has = m.owned.includes(n)
      return ware(image('item-' + n), kit[n].name, on ? plain(kit[n].description) + '. ' + `<em>“${quip(id, n)}”</em>` : difference(id, slot, n),
        press(slot + ':' + (on ? 0 : n), on ? 'Fitted' : has ? 'Fit' : cr(priceOf(t, n)), 'o-buy' + (on ? ' on' : ''), !on && !has && priceOf(t, n) > g.credits, on ? ` title="Take it off" aria-label="${kit[n].name}, fitted. Take it off"` : ''))
    }).join('')
  }
  function gear(id: number) {
    const m = g.roster.members[id], sale = home || early ? stock(t) : []
    // There's hardly anything to fit before the first job, so it's all in one list.
    if (early) return slots.map((s) => goods(id, s, sale)).join('') || '<p class="o-hint">Nothing to fit yet.</p>'
    const slot = at.slot ?? 'gun'
    const pockets = slots.map((s) => {
      const n = m[s], picture = n ? 'item-' + n : bare[s][2]
      return press('t-slot:' + s, `<small>${pocket[s]}</small>${picture ? image(picture) : '<i></i>'}<b>${n ? kit[n].name : bare[s][0]}</b>`, 'o-slot' + (s === slot ? ' on' : ''), false, ` aria-pressed="${s === slot}"`)
    }).join('')
    const range = (p: string) => port(t, p)?.items.filter((n) => equipment[slot].includes(n)).length ?? 0
    const best = drawn(t).filter((p) => p !== t.at && range(p) > (home ? range(t.at) : 0)).sort((a, b) => range(b) - range(a) || (port(t, a)?.cut ?? 1) - (port(t, b)?.cut ?? 1))[0]
    return `<div class="o-slots">${pockets}</div>${goods(id, slot, sale)}` + (best ? `<p class="o-hint">${sale.length ? 'More' : 'No shop here. Plenty of'} ${more[slot]} at ${worlds[best].name.replace(/^The /, 'the ')}.</p>` : '')
  }
  function numbers(id: number) {
    const m = g.roster.members[id], way = wayOf(id, m.way), aim = (v: number) => (v < 0 ? '−' : '+') + Math.abs(v)
    const learntRows = [...m.path.map((key) => talentInfo(id, key)), ...(way ? [way] : []), ...(m.rank > 1 ? [[signatures[id].name, signatures[id].detail.replaceAll('Ranger', 'Coyote') + (m.xp >= 260 ? ' Twice a job.' : ' Once a job.')]] : [])]
    const next = m.path.length < steps.length ? steps[m.path.length] : 0
    return `<p>${profiles[id].skill}</p>${learntRows.map(([title, does]) => `<p><b>${title}.</b> ${plain(does)}</p>`).join('')}<dl>${Object.entries(sheet(id)).map(([k, v]) => `<div><dd>${k === 'Aim' ? aim(v) : v}</dd><dt>${k}</dt></div>`).join('')}</dl>` +
      (m.injury ? `<p class="o-warn">${injuries[m.injury].join('. ')} until the next job’s done.</p>` : '') +
      (next > m.xp && learnt(m.rank, m.xp) <= m.path.length ? `<p class="o-hint">Next skill at ${next} experience. ${m.xp} so far.</p>` : '') +
      (!way && !unset(m) ? `<p class="o-hint">A way of working at ${wayAt} experience.</p>` : '') +
      (m.path.length || m.way ? press('retrain', 'Forget these skills', 'o-line') : '')
  }
  function story(id: number) {
    const keep = keepsake(g, id), lived = memories(g, id).filter((x) => x !== lockers[id]?.keep[2])
    const chat = ['mess', 'post', 'bunks', 'sickbay'].includes(whereabouts(g)[id]) ? word(g, id) : []
    return `<p>${past(id)}</p>${lived.map((x) => `<p>${x}</p>`).join('')}${ware(keepIcon(g, id, art), keep.name, keep.text, '')}${
      chat.length ? `<div class="o-talk">${chat.map(([who, line]) => `<p><b>${who === id ? nameOf(id) : 'You'}.</b> “${line}”</p>`).join('')}</div>` : ''}<p class="o-hint">${status(g, id)}.${id in roles ? '' : ' ' + service(g, id)}</p>${
      id === Brack ? press('origins', 'Read how the Coyotes started', 'o-line') : ''}`
  }
  // Who they'd take a hit for, what they've promised each other, and the order that has one of them cover the other.
  function friends(id: number) {
    const m = w!, can = partners(g, id), saved = m.rescuer
    const links = m.bonds.flatMap((key, i) => { const pair = key.split(':').map(Number); return pair.includes(id) ? [{ key, i, other: pair.find((n) => n !== id)! }] : [] })
    const pairs = links.map(({ key, i, other }) => {
      const vow = m.promises?.[key], on = m.pledge?.from === id && m.pledge.to === other, who = profiles[other].name
      return `<p><b>${who}.</b> ${vow ? `Once a fight: ${promises[vow].effect[0].toLowerCase() + plain(promises[vow].effect.slice(1))}` : 'Both get +10 aim within three tiles of each other.'}</p>` +
        (can.includes(other) ? press('pledge:' + other, on ? `Stop covering ${who}` : `Cover ${who}`, 'o-line') : '') + (vow ? press('sb:memory-' + i, 'What they promised', 'o-line') : '')
    }).join('')
    const story = between(g, id)
    return story.map((x) => `<p>${x}</p>`).join('') + (grudge(m, id) ? '<p class="o-warn">You broke your word. −5 aim within three tiles of you until one of you helps the other.</p>' : '') +
      (saved && [saved.from, saved.to].includes(id) ? `<p>${profiles[saved.from].name} took a hit for ${profiles[saved.to].name}.</p>` : '') +
      (pairs ? pairs + (can.length ? `<p class="o-hint">Covering: within 2 tiles and in sight, ${nameOf(id)} spends 3 health to save them once. One order at a time.</p>` : '')
        : `<p>${story.length ? '' : 'Nobody yet. '}Two people start to trust each other when one heals the other on a mission. Then both get +10 aim within three tiles of each other.</p>`)
  }

  // The Captain sits down with somebody. The picture's them, and what's said runs along the bottom.
  function talking() {
    const chat = scene(at.talk, t)!, id = Number(at.talk), seat = Number.isNaN(id) ? messArt(g) : view(id, doing[id] ?? '', showing([...t.lost, ...(!company(t).includes(5) ? [5] : []), ...(boarders(t).includes(3) ? [] : [3])])) ?? pictureOf(id)
    const reply = chat.replies[at.said], lines: Line[] = reply ? [[Brack, reply.say], ...reply.back] : chat.lines
    const eating = [...new Set([...chat.lines, ...chat.replies.flatMap((r) => r.back)].map(([who]) => who))].filter((who): who is number => typeof who === 'number' && !!who && !t.lost.includes(who))
    const room = Number.isNaN(id) ? messRoom(g, { art, picture: seat, alt: sceneAlt(seat), quiet: true, guests: eating, act: () => '', wants: () => false }) + '<div class="o-shade"></div>' : full(seat)
    const stage = day + room + `<div class="o-said" aria-live="polite">${lines.map(([who, line]) => `<div>${face(who)}<p class="o-says"><b>${typeof who === 'number' ? called(who) : who}</b>${line}</p></div>`).join('')}</div>`
    return shell('talk', stage, `<div class="o-body"><div class="o-title"><h2>${Number.isNaN(id) ? 'Supper in the mess' : profiles[id].name}</h2>${reply ? '' : shut}</div>${reply
      ? press('t-heard:' + topic(at.talk, t) + '-' + at.said, 'Leave them to it', 'o-do')
      : chat.replies.map((r, n) => press('t-say:' + n, '“' + r.say + '”', 'o-reply')).join('')}</div>`)
  }

  // Kestrel 9, and the six places on her there's anything to do.
  function ship() {
    const m = w ?? undefined, need = maxHull(g) - g.hull, parts = home && !!port(t)
    const part: Part = at.part ?? (need ? 'hull' : home && t.fuel < 5 ? 'fuel' : 'decks')
    const added = (n: number) => (n ? n + ' fitted' : 'Nothing added'), level = (k: Upgrade) => Math.min(g.level[k], top), has = (i: number) => Number(!!m?.upgrades.includes(i))
    const spots = ([
      ['hull', 'Hull', `${g.hull} of ${maxHull(g)}`], ['guns', 'Guns', added(level('guns') + has(0) + (m?.guns.filter(Boolean).length ?? 0))], ['shields', 'Shields', added(level('shield'))],
      ['power', 'Power', rigs[m?.rig ?? 0][0]], ['fuel', 'Fuel', `${t.fuel} of ${tank}`], ['decks', 'Rooms', 'Look round']] as [Part, string, string][])
      .flatMap(([id, name, note]): [Part, string, string][] => !early || id === 'decks' ? [[id, name, note]] : early.parts[id] ? [[id, name, early.parts[id].note]] : [])
    const talks = chats(g).filter((c) => atPost(g, c)), staff = posts(g)
    // Early on, the only rooms worth going in are the ones with somebody in them.
    const open = early ? rooms.filter(([id]) => id === mess || (id !== 8 && inRoom(id).trim())) : rooms
    const stage = tabs() + drawShip(g, art, { mended: at.mended, part, was: at.was ?? 'hull', parts: spots.map(([id]) => id), labels: spots.map(([id, name, note]) => press('t-part:' + id, `<b>${name}</b><span>${note}</span>`, `label s-${id}${part === id ? ' on' : (id === 'hull' && need) || (id === 'fuel' && home && t.fuel < 5) ? ' bad' : ''}`, false, ` aria-pressed="${part === id}"`)).join('') +
      (part === 'decks' && m ? doorways(open.filter(([id]) => !staff.some((p) => p.room === id))) : '') +
      (m ? pins(staff.map(({ room, who, name, hand }) => ({ room, name, place: rooms.find(([id]) => id === room)![1], face: art(pictureOf(who)), wants: talks.some((c) => (c.post ?? c.face) === who), learns: hand !== undefined && pickers(g, [crewOnShip + hand]).length > 0 }))) : '') })
    const fitting = (k: Upgrade, name: string, does: string) => {
      const full = g.level[k] >= top, price = partPrice(g, k)
      return ware('', name, `${does}. ${full ? 'Both fitted' : level(k) ? 'One of two fitted' : 'Fits twice'}.`, press('t-fit:' + k, full ? 'Fitted' : cr(price), 'o-buy' + (full ? ' on' : ''), full || !parts || price > g.credits))
    }
    const extra = (i: number) => ware('', upgrades[i][0], upgrades[i][1], press('build:' + i, has(i) ? 'Fitted' : cr(250), 'o-buy' + (has(i) ? ' on' : ''), !!has(i) || !parts || g.credits < 250))
    const cheap = drawn(t).filter((id) => id !== t.at && port(t, id) && partPrice(g, 'armor', id) < (parts ? partPrice(g, 'armor') : Infinity)).sort((a, b) => partPrice(g, 'armor', a) - partPrice(g, 'armor', b))[0]
    const away = () => !cheap ? '' : `<p class="o-hint">${parts ? 'Parts are cheaper' : 'No shop here. Parts are cheapest'} at ${worlds[cheap].name.replace(/^The /, 'the ')}.</p>${home ? press('t-world:' + cheap, 'Show me on the map', 'o-line') : ''}`
    const each = mendPrice(t), patch = each ? Math.min(need, Math.floor(g.credits / each)) : 0, pump = home ? port(t) : undefined, space = tank - t.fuel, fill = pump ? Math.min(space, Math.floor(g.credits / pump.fuel)) : 0
    const forSale = home ? rigsHere(t) : [], slot = at.mount ?? 0
    const rig = (i: number, picture: string) => {
      const [name, does] = rigs[i], fitted = m!.rig === i || m!.guns.includes(i), owned = m!.goods.includes(i), price = rigPrice(t, i)
      return ware(picture, name, does, press('rig:' + i, fitted ? 'Fitted' : owned ? 'Fit' : cr(price), 'o-buy' + (fitted ? ' on' : ''), fitted || (!owned && g.credits < price)))
    }
    const shelf = (fits: (i: number) => boolean) => rigs.flatMap((_, i) => (i && fits(i) && (m!.goods.includes(i) || forSale.includes(i)) ? [i] : [])).sort((a, b) => Number(m!.goods.includes(b)) - Number(m!.goods.includes(a)))
    const gun = (i: number, n: number) => `<span class="o-gun">${drawing(i, n)}</span>`
    // Four mounts, and a gun for each of them.
    const battery = () => !m ? '' : `<div class="o-slots">${m.guns.map((n, i) => press('t-mount:' + i, `<small>${mounts[i]}</small>${gun(i, n)}<b>${n ? rigs[n][0] : plainGuns[i][0]}</b>`, 'o-slot' + (i === slot ? ' on' : ''), false, ` aria-pressed="${i === slot}"`)).join('')}</div>` +
      ware(gun(slot, 0), plainGuns[slot][0], plainGuns[slot][1], press('stock:' + slot, m.guns[slot] ? 'Fit' : 'Fitted', 'o-buy' + (m.guns[slot] ? '' : ' on'), !m.guns[slot])) +
      shelf((i) => mountOf[i] === slot).map((i) => rig(i, gun(slot, i))).join('')
    const body: Record<Part, () => string> = {
      hull: () => `<div class="o-meter"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div>${!need ? rusty(t) ? '<p>Nothing’s broken that wasn’t already.</p>' : '<p>Good as new.</p>' : each ? press('t-fix', patch ? `Patch ${patch} · ${cr(patch * each)}` : 'Can’t afford it', 'o-do', !patch) : '<p>Repairs need a port. Anywhere that sells fuel will do it.</p>'}${plated(t) ? holds : ''}${fitting('armor', 'Hull plating', '+30 hull')}${away()}${m?.patches?.length ? fold('t-fold:hits', 'Old damage', at.fold === 'hits', m.patches.map((x) => `<p><b>${jobById(x.job)?.title ?? 'Unknown contact'}.</b> Lost ${x.hull} hull. Munoz: “${repairNote(x)}”</p>`).join('')) : ''}`,
      guns: () => jamsOn(t) + battery() + '<hr>' + fitting('guns', 'Rail accelerator', 'Guns charge 15% faster') + (m ? extra(0) : '') + (m && m.mode !== 'Story' ? '<p class="o-hint">Hitting the same system over and over makes its armour tougher for a while. Spread your shots.</p>' : '') + away(),
      shields: () => fitting('shield', 'Shield matrix', '+1 shield') + away(),
      power: () => !m ? '' : '<p class="o-hint">One fitted at a time. Swap any you own for free.</p>' + (m.rig ? rig(0, '<i></i>') : '') + shelf((i) => mountOf[i] === undefined).map((i) => rig(i, units[i] ? image(units[i]) : ghost)).join('') + away(),
      fuel: () => `<div class="o-dial">${gauge(t.fuel)}</div>${!space ? '<p>The tank’s full.</p>' : pump ? `<div class="o-pair">${press('t-fuel:' + fill, fill ? `${fill < space ? 'Buy ' + fill : 'Fill up'} · ${cr(fill * pump.fuel)}` : 'Can’t afford it', 'o-do', !fill)}${fill > 1 ? press('t-fuel:1', 'Just one', 'o-line') : ''}</div>` : '<p>No fuel for sale here.</p>'}${m ? extra(2) : ''}`,
      decks: () => (m ? `<div class="o-rooms">${open.map(([id, name]) => press(id === mess ? 't-tab:crew' : 't-room:' + id, `<b>${name}</b><span>${inRoom(id)}</span>`, 'o-line')).join('')}</div>` + (early ? '' : extra(1) + extra(3)) + m.boats.map((i) => `<p><b>${boats[i][0]}.</b> ${boats[i][1]}</p>`).join('') : ''),
    }
    return shell('ship', stage, purse() + ahead() + `<div class="o-title pad"><h2>${spots.find(([id]) => id === part)![1]}</h2></div>` + `<div class="o-body">${early && part !== 'decks' ? early.parts[part]?.body ?? '' : body[part]()}</div>`)
  }
  // Who you'd find in there.
  function inRoom(id: number) {
    const sick = id === 2 ? patients(g) : []
    return id === mess ? 'Boarding party' : id === 8 ? 'You' : postAt(g, id)?.name ?? (sick.length ? sick.map(called).join(', ') : ' ')
  }
  // One of her rooms, and whoever works in it. You can ask them one thing, and they'll have an answer.
  function inside([id, name, picture]: (typeof rooms)[number]) {
    const post = postAt(g, id), on = onDuty(g, id), chat = on && conversationAt(g, id, on.id), asked = at.said === 0
    const place = `<div class="o-title"><h2>${name}</h2>${shut}</div>`
    if (!post) {
      const lines: Line[] = on ? [[on.id, on.line], ...(chat ? [[Brack, chat[0]], [on.id, chat[1]]] as Line[] : [])] : []
      return shell('ship room', tabs() + full(picture) + (lines.length ? `<div class="o-said">${lines.map(([who, line]) => `<div>${face(who)}<p class="o-says"><b>${typeof who === 'number' ? called(who) : who}</b>${line}</p></div>`).join('')}</div>` : ''),
        purse() + `<div class="o-body">${place}${around(id)}</div>`)
    }
    const talks = chats(g).filter((c) => atPost(g, c) && (c.post ?? c.face) === post.who), job = jobs(g).find((j) => j.who === post.who && j.id !== courier), [choice, body] = work(post)
    const stage = tabs() + image(picture, 'o-full') + `<img class="o-post" src="${art(post.figure)}" alt="${post.name}, ${name.toLowerCase()}">` + (on ? `<p class="r-says o-hail" aria-live="polite"><b>${post.name}</b>${asked && chat ? chat[1] : on.line}</p>` : '')
    return shell('ship room', stage, purse() + `<div class="o-body"><div class="o-title"><h2>${post.name}<small>${post.job}</small></h2>${shut}</div>${
      talks.map((c) => press(c.act, `<b>${c.title.replace(/^.* wants a word$/, 'You wanted a word?')}</b><i>…</i>`, 'o-card o-chat')).join('')}${
      chat && !asked ? press('t-ask', '“' + chat[0] + '”', 'o-reply') : ''}${job ? press('t-side:' + job.id, 'Side job · ' + job.title, 'o-line') : ''}${choice}${body}${
      early ? '' : fold('t-fold:look', 'Look round', at.fold === 'look', around(id))}</div>`)
  }
  function around(id: number) {
    // Half of what there is to look at belongs to people who aren't here yet.
    if (early) return ''
    return (id === mess ? `<p>${damage(g).text}</p>` : '') + details(g, id).map(([label, line]) => `<p><b>${label}.</b> ${line}</p>`).join('') +
      (id === 6 && !t.heard.includes('cutting') ? press('aboard:plant', 'Take a cutting for the mess', 'o-line') : '')
  }

  // The chart, with the places worth going to down the side.
  function map() {
    if (early) return shell('charted early', tabs() + early.map.chart, purse() + early.map.panel)
    const tools = { btn: (act: string, label: string, cls = '', off = false) => press(act, label, cls === 'go' ? 'o-do' : cls === 'plain' && act.startsWith('t-fly') ? 'o-line' : cls, off), image }
    const known = drawn(t), bound = goal(t), here = known.includes(at.item) ? at.item : ''
    const work = known.filter((id) => workAt(g, id).length), shops = known.filter((id) => port(t, id))
    const list = [...new Set([t.at, bound, ...work, ...(here ? [here] : []), ...shops])].filter((id) => known.includes(id))
    const tag = (id: string) => (id === t.at ? 'You’re here' : id === bound ? home ? 'Next mission' : 'This mission' : workAt(g, id).length ? 'Side job' : port(t, id)?.sells ?? '')
    // Tied up at a port, everything it sells is a press away.
    const ashore = (id: string) => {
      const p = home ? port(t, id) : undefined, need = maxHull(g) - g.hull, each = mendPrice(t), n = home ? forHire(g, id).length : 0
      if (!p) return ''
      const patch = each ? Math.min(need, Math.floor(g.credits / each)) : 0, fill = Math.min(tank - t.fuel, Math.floor(g.credits / p.fuel))
      const ways = [fill > 0 ? press('t-fuel:' + fill, `Fuel · ${cr(fill * p.fuel)}`, 'o-line') : '', patch > 0 ? press('t-fix', `Repairs · ${cr(patch * each)}`, 'o-line') : '',
        press('t-tab:crew', 'Kit for the crew', 'o-line'), press('t-tab:ship', 'Guns and parts for the ship', 'o-line'), n ? press('t-tab:hire', `Soldiers for hire · ${n}`, 'o-line') : ''].join('')
      return ways && `<div class="o-shops">${ways}</div>`
    }
    const wanting = (id: string) => { const n = home ? forHire(g, id).length : 0; return n ? `<p>${n} ${n > 1 ? 'soldiers' : 'soldier'} for hire.</p>` : '' }
    const about = (id: string) => {
      const p = port(t, id), here = id === t.at, story = id === bound && home && briefs[asked(t)]
      const count = (n: number, one: string, many = one + 's') => (n ? `${n} ${n > 1 ? many : one}` : '')
      const goods = p && [...slots.map((s) => count(p.items.filter((n) => equipment[s].includes(n)).length, { gun: 'gun', weapon: 'attachment', gear: 'suit', nade: 'grenade' }[s])),
        count(p.rigs.filter((i) => mountOf[i] !== undefined).length, 'ship gun'), count(p.rigs.filter((i) => mountOf[i] === undefined).length, 'ship unit')].filter(Boolean)
      return `<p>${lost(t, id) ? 'It was the neutral port. There’s nothing left to dock at.' : worlds[id].about}</p>${story ? `<p><b>${chapters[asked(t)].title}.</b> ${story.job}.</p>` : ''}${here && story ? press('t-sail', 'Get ready', 'o-do') : ''}${errands(id)}${here ? ashore(id) : ''}${goods && !here ? `<p class="o-hint">For sale: ${goods.join(', ')}. ${p!.cut || p!.parts ? 'Cheaper than most. ' : ''}Fuel ${p!.fuel} CR, repairs ${mendPrice(t, id)} CR a point.</p>` : ''}${here ? '' : wanting(id)}<div class="o-ways">${passage(t, g, id, tools.btn)}</div>`
    }
    return shell('charted' + (at.flight ? ' flying' : ''), (at.flight ? day : tabs()) + starmap(g, at.flight, tools) + (at.flight ? '' : air()), at.flight
      ? `<div class="o-body"><h2>Under way</h2><p>To ${worlds[[...at.flight.way, ...at.flight.rest].at(-1)!].name.replace(/^The /, 'the ')}.</p><div class="dials o-dial">${gauge(t.fuel)}</div></div>`
      : purse() + `<div class="o-title pad"><h2>Where to?</h2></div><div class="o-places">${list.map((id) => `<article class="o-card${here === id ? ' on' : ''}${id === bound ? ' tale' : ''}">${press('t-spot:' + id, `<b>${worlds[id].name}</b><span>${tag(id)}</span>`, 'thin', false, ` aria-expanded="${here === id}"`)}${here === id ? `<div class="o-in">${about(id)}</div>` : ''}</article>`).join('')}</div>`)
  }

  // Everybody this job needs, whether they're going across or staying at the controls.
  function team() {
    if (at.muster) return at.muster.team
    const deck = !at.launch && (t.step === 'table' ? chapter.first : '') in decks
    return deck ? [] : officers(g)
  }
  const pending = () => { const who = pickers(g, team()); return who.length ? press(openFor(who[0]), 'Skills to pick · ' + who.length, 'o-line') : '' }
  const warn = (lines: string[]) => lines.map((x) => `<p class="o-warn">${x}</p>`).join('')
  const setOff = (act: string, label = 'Set off') => press(act, label, 'o-do big')
  function council() {
    const cards = onTheTable(t).map((id) => {
      const p = plans[id], own = p.who === Brack, on = t.plan === id
      return press('t-plan:' + (on ? '' : id), `<span class="o-line1">${face(p.who)}<b>${p.title}</b></span>${on ? `<span class="o-more"><q>${p.line}</q><span><b>Gain:</b> ${own ? 'No help' : p.gain}</span><span><b>Cost:</b> ${own ? 'No bill' : p.cost + (stirs(g, id) ? '. The pylons hit harder too' : '')}</span>${absent(t).has(p.minds[0] as number) ? '' : `<span><b>${typeof p.minds[0] === 'number' ? profiles[p.minds[0]].name : p.minds[0]}:</b> “${p.minds[1]}”</span>`}</span>` : ''}`, 'o-plan' + (on ? ' on' : ''), !own && rushed(t), ` aria-pressed="${on}"`)
    }).join('')
    const words = `<div class="o-words"><h1>${chapter.title}</h1><p>“${chapter.council}”</p></div>`
    return shell('launch', tabs(false) + image('world-' + goal(t), 'o-globe') + '<div class="o-shade"></div>' + words, `<div class="o-body"><div class="o-title"><h2>What’s the plan?</h2></div><div class="o-plans">${cards}</div>${rushed(t) ? '<p class="o-hint">We went for Hollis. There’s no time for the other two.</p>' : ''}${pending()}${t.plan ? setOff('t-go:' + chapter.first, chapter.first in decks ? 'Pick the squad' : 'Set off') : ''}</div>`)
  }
  function goodbye() {
    const n = asked(t)
    return shell('launch', day + next() + strip(), `<div class="o-body"><div class="o-title"><h2>${chapters[n].title}</h2>${shut}</div><p>${briefs[n]?.job ?? ''}.</p>${warn(leaving(g))}${pending()}${setOff('t-depart')}</div>`)
  }
  function sortie(id: string) {
    const j = sideJob(id)!
    return shell('launch', day + `${drawShip(g, art)}`, `<div class="o-body"><div class="o-title"><h2>${j.title}</h2>${shut}</div><p>${jobText(id)}</p><p class="o-hint">Ship fight · ${cr(payFor(t, j))}</p>${g.hull < maxHull(g) ? warn([`Hull ${g.hull} of ${maxHull(g)}.`]) : ''}${pending()}${setOff('t-go:' + id)}</div>`)
  }
  // One of the small jobs. Two of them have an idea, and you send one.
  function errand(id: string) {
    const { text, ways, art: picture } = favours[id], j = sideJob(id)!, who = leads(g, id), away = absent(t).has(j.who)
    return dilemma(g, art, {
      title: j.title, picture: still(picture ?? j.art, gone(t)), text, plea: away || !j.ask ? undefined : [j.who, j.ask], ask: 'Who do we send?',
      answers: ways.map((way, n) => ({
        act: `t-do:${id}/${n}`, title: way.how, face: who[n], label: `Send ${who[n] ? profiles[who[n]].name : 'nobody. Go yourself'}`, off: !canDo(g, id, n),
        terms: [
          wayPay(t, j, way) ? cr(wayPay(t, j, way)) : 'No pay',
          ...(way.hurt && who[n] ? [`${profiles[who[n]].name} misses the next job`] : []),
          ...(way.hull ? [way.hull < 0 ? `${-way.hull} off the hull` : `Up to ${way.hull} hull mended`] : []),
          ...(way.fuel ? [`Up to ${way.fuel} fuel`] : []),
          ...(way.also ? [way.also] : []),
          `${profiles[who[n]].name} gets +${learns(id)[0]} XP`,
        ],
      })),
      end: press('t-shut', 'Not now', 'o-line'),
    })
  }
  function muster({ job, team: going, way = 0, pick = -1 }: Muster) {
    const d = scout(g, job, going, way), plan = deckPlan({ plan: decks[job] })!, j = sideJob(job), fixed = (i: number) => i === Brack || i === owner(job)
    const steps = stages(d).map((s) => s.text.replace(' 1/2', ', twice').replace(/ 1\/(\d)/, ' ×$1')), can = available(g, job)
    const text = j ? jobText(job) : t.step === 'breach' ? chapter.gap.text : briefs[t.mission]?.job + '.'
    const danger = going.filter((i) => atRisk(t, i)).map(called), pair = pairing(g, going)[0], split = plan.ways?.[way].starts ? going.slice(3).map((i) => profiles[i].name) : []
    const cover = w?.pledge
    const bench = boarders(t).filter((i) => !going.includes(i)), staying = going.filter((i) => i !== pick), clash = (i: number) => refuses(t, i, staying)
    const wont = bench.filter((i) => can.includes(i) && refuses(t, i, going) >= 0).map((i) => `<p class="o-hint">${profiles[i].name} won’t go with ${profiles[refuses(t, i, going)].name}.</p>`).join('')
    const swap = pick < 0 ? '' : `<div class="o-swap"><b>${fixed(pick) ? pick === Brack ? 'The Captain always goes' : `This is ${profiles[pick].name}’s job` : 'Send instead of ' + profiles[pick].name}</b>${fixed(pick) ? '' : `<div>${bench.map((i) => press('t-swap:' + i, face(i), '', !can.includes(i) || clash(i) >= 0, ` aria-label="${profiles[i].name}${can.includes(i) ? clash(i) >= 0 ? ', won’t go with ' + profiles[clash(i)].name : '' : i === w?.prisoner ? ', captured' : ', in the sickbay'}" title="${profiles[i].name}"`)).join('')}</div>`}${press('t-lock:' + pick, profiles[pick].name + '’s skills and kit', 'o-line')}</div>`
    const deck = `${day}<section class="o-deck">${chart(d)}<ul class="legend">${([['us', 'You', true], ['goal', 'Target', !d.holding], ['exit', 'Way out', d.extraction || d.task?.kind === 'walk'], ['plea', 'Calling for help', d.side?.state === 'open'], ['up', 'Upstairs', !!d.field!.loft.size], ['door', 'Door', !!d.field!.doors.length]] as [string, string, boolean][]).filter(([, , on]) => on).map(([cls, label]) => `<li><i class="${cls}"></i>${label}</li>`).join('')}</ul></section>`
    return shell('launch', deck, `<div class="o-body"><div class="o-title"><h2>${j ? j.title : t.step === 'breach' ? chapter.gap.title : chapter.title}</h2>${shut}</div><p>${text}</p>${plan.ways ? `<div class="o-pair ways">${plan.ways.map((x, i) => press('t-way:' + i, `<b>${x.name}</b>${x.tip}`, 'o-pick' + (i === way ? ' on' : ''), false, ` aria-pressed="${i === way}"`)).join('')}</div>` : ''}
      <div class="o-squad n${going.length}">${going.map((i) => press('t-pick:' + i, `<img src="${art(portrait(i)!)}" alt=""><b>${profiles[i].name}</b>`, i === pick ? 'on' : '', false, ` aria-pressed="${i === pick}"`)).join('')}</div>${swap}${wont}${split.length ? `<p class="o-hint">${split.join(', ').replace(/, ([^,]*)$/, ' and $1')} go down the shaft.</p>` : ''}${cover ? `<p class="o-hint">${profiles[cover.from].name} is covering ${profiles[cover.to].name}.${going.includes(cover.from) && going.includes(cover.to) ? '' : ' That only works if they both go.'}</p>` : ''}${pair ? `<p class="o-hint">${called(pair.a.who)} and ${called(pair.path.friend)} will bond if both come home standing.</p>` : ''}${pending()}
      ${fold('t-intel', 'Who’s in there', !!at.intel, `<p>${opposition(d)}.</p>${steps.length > 1 ? `<ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol>` : ''}${dangers(d).map((x) => `<p>${x}</p>`).join('')}`)}
      ${warn(danger.length ? [job === 'tale-stand' ? `Anybody down at the end dies: ${danger.join(', ')}.` : 'Anybody but you can die. If one goes down, you’ve got three turns to reach them.'] : [])}${setOff('t-go:' + job)}</div>`)
  }

  if (outcome) {
    const { title: head, picture, text, lines, sums, buttons, hire } = outcome
    const stage = day + full(picture) + `<div class="o-words"><h1>${head}</h1>${text ? `<p>${text}</p>` : ''}${lines.map(([who, line]) => `<blockquote class="o-says">“${line}”<cite>${typeof who === 'number' ? called(who) : who}</cite></blockquote>`).join('')}<div class="o-go">${hire === undefined ? buttons : ''}</div><p class="o-sums">${sums}</p></div>`
    const recruit = hire === undefined ? '' : `<header class="o-who p${hire}"><img src="${art(portrait(hire)!)}" alt=""><p><b>${profiles[hire].name}</b> ${profiles[hire].role}</p></header><div class="o-body"><p>${profiles[hire].name} would like to join. ${past(hire)}</p><p>${profiles[hire].skill}</p>${buttons}</div>`
    return shell('result quiet', stage, hire !== undefined ? recruit : `<header class="o-purse"><b>${cr(g.credits)}</b></header>${needs()}`)
  }
  if (at.flight) return map()
  if (at.who !== undefined && crew.includes(at.who)) return shell('person', (at.muster || at.launch || at.desk === 'leave' ? day + next() : ground()) + strip(), person(at.who))
  if (at.muster) return muster(at.muster)
  if (at.launch) return sortie(at.launch)
  if (at.favour && favours[at.favour]) return errand(at.favour)
  if (at.tab === 'map') return map()
  const room = w && at.tab === 'ship' ? rooms.find(([id]) => id === at.room && id !== mess) : undefined
  if (room) return inside(room)
  if (at.tab === 'ship') return ship()
  if (at.tab === 'hire') return hiringPage(g, art, tabs())
  if (at.talk && home && scene(at.talk, t)) return talking()
  if (at.desk === 'leave') return goodbye()
  if (!early && t.step === 'table' && at.desk !== 'desk' && at.desk !== 'recap') return council()
  return shell('', ground() + strip(), panel())
}
