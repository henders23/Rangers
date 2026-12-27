import { desk } from './desk.ts'
import { handsOf, waiting as ready } from './hands.ts'
import { pairing, stories, phase } from './crewStories.ts'
import { messArt } from './houseRules.ts'
import { dockStory } from './eastDock.ts'
import { outlinePage } from './outline.ts'
import { reportPage } from './report.ts'
import { deckPlan } from './operations.ts'
import { sceneAlt } from './sceneArt.ts'
import { promised } from './finale.ts'
import { hailTip } from './distress.ts'
import { maxHull, type Campaign } from './campaign.ts'
import { ransom } from './conduct.ts'
import { doing, folk, lockers, quip, scene, topic, waiting, type Line } from './mess.ts'
import { drawnFace, portrait, showing, view } from './pages.ts'
import { asked, asking, briefPage, briefs, picturesOf, ringing, wants } from './briefs.ts'
import { equipment, kit, profiles, ranks, recovery, stats, unset } from './roster.ts'
import { weapons } from './soldierMotion.ts'
import { aftermath, chapters, decisions, last, setbacks, type Told } from './missions.ts'
import { chaseNews, courier } from './crane.ts'
import { ambush, atRisk, berthCost, berthOffer, company, complementOf, available, boarders, boons, decks, jobs, offer, owner, party, payFor, plans, sideJob, stirs } from './tale.ts'
import { tricks } from './missions456.ts'
import { tricks as third } from './missions789.ts'
import { tricks as fourth } from './missions1012.ts'
import { choices, injuries, learnt, steps, talentInfo, wayAt } from './training.ts'
import { wayOf, ways } from './ways.ts'
import { signatures } from './signature.ts'
import { short, stops, terms } from './stops.ts'
import { drawn, gauge, planet, starmap, worlds } from './starmap.ts'
import { canRun, goal, jobPlace, port, priceOf, stock, toll, workAt, type Flight } from './voyage.ts'

// The new campaign's screens. Each one is a comic page, and the same nav runs across the top.
export type Tab = '' | 'map' | 'planet' | 'lockers' | 'workshop'
// Where you are, who you've sat down with, what you said to them, and what you're looking at: something in a locker, or a planet.
export type Place = { desk?: string; focusTrack?: boolean; tab: Tab; talk: number; said: number; item: string; mended?: boolean; below?: boolean; call?: boolean; asks?: boolean; muster?: Muster; flight?: Flight }
// The job you're about to go on, who's coming, and the page you came from.
export type Muster = { context?: boolean; job: string; team: number[]; from: Tab; plan?: boolean; way?: number }
type Tools = {
  btn: (action: string, label: string, cls?: string, disabled?: boolean) => string
  art: (name: string) => string
  gear: string
}
export const start = (): Place => ({ tab: '', talk: -1, said: -1, item: '' })
const plain = (text: string) => text.replace('maximum HP', 'health').replaceAll('HP', 'health')
const cr = (n: number) => n.toLocaleString('en-GB') + ' CR'
const Brack = 0, Teller = 2, Sira = 4, Juno = 9
const called = (id: number) => (id ? profiles[id].name : 'Captain Brack')

// One picture each, and never the same one twice on a page.
function facing(lines: Line[], away: string[] = []) {
  const used: string[] = []
  for (const [who, line] of lines) used.push(view(who, line, [...away, ...used]) ?? '')
  return used
}
// Pictures with somebody in the background who isn’t aboard: Grist, on loan, or anybody who’s died.
const lent = (g: Campaign) => showing([...g.tale!.lost, ...(!company(g.tale!).includes(5) ? [5] : []), ...(boarders(g.tale!).includes(3) ? [] : [3])])
// The pictures the next page wants, so they're in before you turn it.
export function coming(g: Campaign) {
  const t = g.tale!, c = chapters[t.mission]
  const faces =
    t.step === 'table'
      ? c.plans.flatMap((id) => [view(plans[id].who, plans[id].line), view(...plans[id].minds)])
      : waiting(t).flatMap((id) => [
          ...facing(scene(id, t)?.lines ?? [], lent(g)),
          id === 'supper' ? undefined : view(Number(id), doing[Number(id)] ?? ''),
        ]).concat(facing(wants(g).map((j) => [j.who, j.ask]), lent(g)))
  return [...new Set([...(ringing(t) || t.step === 'home' && briefs[asked(t)] ? picturesOf(briefs[asked(t)]) : []), c.picture, c.gap.picture, c.hard?.picture, messArt(g), 'bothsides', 'starmap', 'kestrel-above', worlds[t.at].art, ...faces])].filter((name): name is string => !!name)
}
export function aboard(g: Campaign, at: Place, picked: number, { btn, art, gear }: Tools) {
  const t = g.tale!
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="${sceneAlt(name)}">`
  const mug = (id: number | string) => image((typeof id === 'number' ? portrait(id) : drawnFace(id)) ?? '', typeof id === 'number' ? 'mug m' + id : 'mug')
  const cap = (text: string, cls = '') => `<p class="note ${cls}">${text}</p>`
  const says = (text: string) => `<p class="says">${text}</p>`
  const head = (text: string) => `<h1 class="head">${text}</h1>`
  const shot = (picture: string, inside: string, cls = '') => `<section class="shot ${cls}">${picture}${inside}</section>`
  // One frame: a face, a balloon and a name.
  const frame = ([who, line]: Line, tag = typeof who === 'number' ? called(who) : who, face = view(who, line, lent(g))) => shot(face ? image(face, face === 'who' + who ? 'm' + who : '') : '', `<div class="words">${says(line)}</div><span class="tagged">${tag}</span>`)
  const strip = (lines: Line[]) => `<div class="spread n${lines.length}">${facing(lines, lent(g)).map((face, i) => frame(lines[i], undefined, face)).join('')}</div>`
  // Whatever there is to press runs along the bottom of the page.
  const foot = (text: string, buttons: string) => `<div class="answers">${text ? `<p>${text}</p>` : ''}${buttons}</div>`

  const chapter = chapters[t.mission]
  const home = { table: 'The table', breach: chapter.gap.name, offer: chapter.hard?.name ?? 'The box', home: 'The mess' }[t.step]
  const nav = () => {
    const unreadStory = stories.some(a => ['choice', 'reply'].includes(phase(g, a) ?? ''))
    const news: Record<Tab, boolean> = {
      '': t.step === 'home' && waiting(t).length > 0,
      map: false,
      planet: t.step === 'home' && (goal(t) === t.at || workAt(g, t.at).length > 0),
      lockers: boarders(t).some((i) => unpicked(g, i)),
      workshop: false,
    }
    const tabs: [Tab, string][] = [['', home], ['map', 'Map'], ['planet', worlds[t.at].name], ['lockers', 'Lockers']]
    const on = (tab: Tab) => !at.desk && at.tab === tab && (tab !== 'planet' || !at.item || at.item === t.at)
    return `<nav class="runners" aria-label="Aboard">${[['desk','Desk'],['missions','Missions'],['crew','Crew'],['log','Logbook']].map(([id,label]) => btn('t-desk:' + id, label, at.desk?.split('-')[0] === id ? 'on' : '')).join('')}${btn('sb:plan',t.watch&&t.watch.prisoner>=0?'Ship !':'Ship plan' + (unreadStory ? '<span class="notice"> · Story</span>' : handsOf(g).some(ready) ? '<span class="notice"> · Train</span>' : ''),'ship-tab')}${tabs.filter(([tab]) => tab !== 'planet' || t.step === 'home')
      .map(([tab, label]) => btn('t-tab:' + tab, label + (news[tab] && !on(tab) ? '<span class="notice"> · ' + (tab === 'lockers' ? 'Train' : tab === 'planet' ? 'Jobs' : 'Talk') + '</span>' : ''), on(tab) ? 'on' : '')).join('')}
      <span class="dials"><span>Fuel ${gauge(t.fuel)}</span><span class="${g.hull < maxHull(g) / 3 ? 'low' : ''}">Hull <b>${g.hull}</b></span></span>
      <span class="purse"><b>${cr(g.credits)}</b></span>${btn('settings', gear + '<span class="unseen">Settings</span>', 'cog')}</nav>`
  }
  const page = (cls: string, body: string, bar = true) => `<main class="aboard ${cls}">${bar ? nav() : ''}${body}</main>`

  // The council. Two of them have an idea, and the Captain has his own. Whoever minds gets the last word.
  function table() {
    if (t.plan) {
      const p = plans[t.plan]
      return page('after n1', shot(image(chapter.picture), head(p.title), 'big') + frame(p.minds) +
        foot('', btn('t-plan:', 'Back to the table', 'plain') + btn('t-go:' + chapter.first, 'Take her in', 'go')))
    }
    return page('moot council', `<header class="opener"><h1>Ship’s council</h1><p>“${chapter.council}”</p>${briefs[t.mission] ? btn('t-call', 'The job again', 'plain') : ''}</header>` +
      `<section class="proposals" aria-label="Choose an approach">${chapter.plans.map((id) => {
        const p = plans[id], own = p.who === Brack
        const cost = own ? 'No bill' : p.cost + (stirs(g, id) ? '. The pylons hit harder too' : '')
        return `<article class="proposal">
          <div class="speaker">${mug(p.who)}<div><h2>${profiles[p.who].name}</h2><small>${own ? 'Captain' : profiles[p.who].role}</small></div></div>
          <p class="proposalLine">“${p.line}”</p>
          <div class="terms"><p><b>Gain</b>${own ? 'No help' : p.gain}</p><p><b>Cost</b>${cost}</p></div>
          ${btn('t-plan:' + id, p.title, own ? 'plain' : 'go')}
        </article>`
      }).join('')}</section>`)
  }
  // The crew's own side jobs. Whoever wants one says so to his face, and the map only marks where.
  function errands() {
    const all = wants(g), faces = facing(all.map((j) => [j.who, j.ask]), lent(g)), first = !at.asks
    return page('moot wants', `<header class="opener"><h1>${first ? 'Before we go, Captain' : 'Side missions'}</h1>${mug(Brack)}<p>“${first ? all.length > 1 ? 'One at a time.' : 'Go on.' : 'Who wanted what?'}”</p>${btn('t-asks', first ? 'I’ll think about it' : 'Back', 'plain')}</header>` +
      `<div class="spread n${all.length}">${all.map((j, i) => {
        const where = jobPlace(t, j.id)
        return `<article class="idea">${frame([j.who, j.ask], called(j.who), faces[i])}<div class="sheeted"><p><b>${j.title}.</b> ${j.enemies.length ? 'Ship fight' : 'Squad fight'}. ${worlds[where].name}. <b class="good">${cr(payFor(t, j))}.</b>${j.joins === undefined ? '' : ` ${called(j.joins)}${j.joins === 5 ? ' joins the squad' : ' · Recruit for ' + berthCost + ' CR'}.`}</p>${btn('t-asks:' + j.id, where === t.at ? 'Have a look' : 'Show me where', 'go')}</div></article>`
      }).join('')}</div>`, false)
  }
  function breach() {
    const { title, picture, text, go, tip = '', ship } = chapter.gap
    return page('decided', shot(image(picture), head(title) + cap(text, 'low'), 'big') +
      foot([tip, hailTip(g, chapter.second)].filter(Boolean).join(' '),
        btn(ship ? 't-tab:workshop' : 't-tab:lockers', ship ? 'Workshop' : 'Lockers', 'plain') + btn('t-go:' + chapter.second, go, 'go')))
  }
  // The other times there's something to decide.
  function hard() {
    const { title, picture, text, plea } = chapter.hard!, { options } = decisions[t.mission]
    return page('offer', shot(image(picture), head(title) + cap(text, 'low'), 'big') + frame(plea) +
      `<div class="ideas n${Object.keys(options).length}">${Object.keys(options).map((id) => `<article class="sheeted choice"><p>${id==='stayed'?'Pick a docking order. Up to 80 hull. 600 CR':[...options[id].terms, ...(id === 'line' ? promised(g) : [])].join('. ')}.</p>${btn('t-box:' + id, options[id].label, 'go')}</article>`).join('')}</div>`, false)
  }
  function box() {
    return page('offer', shot(image('scene-ledger'), head('Unread, please') + cap('The broker’s on the line. “I’ll take it unread, Captain. That’s rather the point of it.”', 'low'), 'big') + frame([Juno, 'I can have it open in ten minutes. I’m only saying.']) +
      `<div class="ideas">${(['sold', 'opened'] as const).map((id) => `<article class="sheeted choice"><p>${offer[id].terms.join('. ')}.</p>${btn('t-box:' + id, offer[id].label, 'go')}</article>`).join('')}</div>`, false)
  }

  // What happened: one picture, a word or two about it, and the sums along the bottom.
  function news() {
    const n = t.news!, job = sideJob(n.job), sold = t.box === 'sold'
    const candidate = berthOffer(t)
    const story = n.won && t.watch && stories.find(a => a.job === n.job)
    const sums = [
      `Hull <b>${n.hull} of ${maxHull(g)}</b>`,
      ...n.hurt.map((i) => `<b>${profiles[i].name}</b> ${!i ? 'took a bad one' : t.watch?.prisoner===i?'was captured':t.lost.includes(i) ? 'didn’t come home' : t.mission === last ? 'will mend' : 'is out for one job'}`),
      ...(n.job === 'offer' ? ['<b>AX-4</b> · Rescued from the flagship. Takes airlock watch for a berth.'] : []),
      ...(candidate !== undefined ? ['<b>' + called(candidate) + '</b> · ' + profiles[candidate].role] : n.won && job?.joins !== undefined ? [`<b>${profiles[job.joins].name}</b> joins the squad`] : []),
      ...(!n.won&&t.watch&&t.watch.mode!=='Story'&&n.job!==ambush?['Tow · up to '+(t.watch.mode==='Coyote'?120:50)+' CR']:[]),
      ...(!n.won&&t.watch?.mode!=='Coyote'&&(g.losses[n.job]??0)>=2&&n.job in decks?[g.losses[n.job]>=3?'Recon · extra health and aim, +1 opening AP, lighter incoming fire and later reinforcements':'Recon · extra health and aim on retry']:[]),
      ...(n.prisoners ? [`Prisoners <b>${cr(n.prisoners * ransom)}</b>`] : []),
      ...(n.won && n.pay ? [`Paid <b>${cr(n.pay)}</b>, less ${cr(n.wages)} wages`] : []),
    ].map((x) => `<span>${x}</span>`).join('')
    const told = (title: string, picture: string, text: string, lines: Line[]) =>
      page('after n' + lines.length + (lines.length === 2 && sceneAlt(picture) ? ' panoramic' : ''), shot(image(picture), head(title) + (text ? cap(text, 'low') : ''), 'big') + lines.map((l) => frame(l)).join('') + foot(sums, candidate !== undefined
        ? btn('t-news:pass', 'Passage only', 'plain') + btn('t-news:hire', 'Offer a bunk · ' + berthCost + ' CR', 'go', g.credits < berthCost)
        : (story ? btn('t-news:story', 'Crew story', 'plain') : '') + btn('t-news', n.job === ambush ? 'Fly on' : n.won && (t.step === 'breach' || t.mission === last) ? 'Go on' : n.won || job ? 'Captain’s desk' : 'Have another go', 'go')), false)
    const written: Told | undefined = (n.won ? aftermath : setbacks)[n.job + (n.won && n.job === 'tale-stand' && n.hurt.some(i => t.lost.includes(i)) ? '.lost' : '')]
    if (n.job === ambush) return n.won
      ? told('The lane’s clear', 'bothsides', '', [[Sira, 'They had a hundred and fifty credits in a tin. It says “toll” on it.']])
      : told('They took their toll', 'bothsides', '', [[Teller, 'Nobody’s dead. They’ve had their money, and they waved as they went.']])
    if (n.job === 'stayed' && t.watch?.rescued && t.watch.rescued < 9)
      return told('The count', 'scene-rescue', t.watch.rescued + ' made it. ' + (9 - t.watch.rescued) + ' didn’t.', [
        [Teller, 'I counted twice.'],
        [Brack, 'I know.'],
      ])
    if (!n.won && t.watch && t.watch.prisoner >= 0 && n.hurt.includes(t.watch.prisoner))
      return told('One short', 'cell', profiles[t.watch.prisoner].name + ' taken. Open Ship plan → Brig for a rescue or ransom.', [
        [Juno, 'They left the transponder on. I can find them.'],
      ])
    if (n.job === courier) {
      const { title, picture, text, lines } = chaseNews(g)
      return told(title, picture, text, lines)
    }
    if (written) return told(written.title, written.picture, written.text, written.lines)
    if (n.job === 'offer') return sold
      ? told('Paid in full', 'after-sold', 'A shuttle with no markings came for it. The man who signed had very clean gloves.',
          [[Juno, 'They paid us not to look. So I looked at the paperwork, Captain. There isn’t any.'], [Brack, 'It’s a box. We’ve all got rent.']])
      : told('Forty seconds', 'after-opened', 'The first thirty-eight are a man reading out cargo weights. Then he says, “That’s odd. It’s gone quiet.”',
          [[Juno, 'There’s a position on it. It’s empty space. The broker’s rung back to say somebody will be round.'], [Brack, 'Four hundred, and an enemy. I’ve had worse weeks.']])
    if (!job) return n.job === 'tale-hull'
      ? told('That went badly', 'flagship', 'Everybody came back over the gap. The box is still in there.', [[Teller, 'They’ll walk. Give me an hour. Then you can go and be stupid again.']])
      : told('That went badly', 'scene-gate', 'You hid behind a dead freighter while Munoz put the fires out. They haven’t left.', [[Teller, 'Nobody’s dead. I checked twice, because it seemed unlikely.']])
    return told(n.won ? job.title : 'Not today', story ? story.art : job.art, n.won && job.personal ? job.report : '',
      [[job.who, n.won ? job.thanks ?? thanks[job.id] : later[job.id] ?? 'It’ll keep. Probably.']])
  }

  // The mess: a few of them talking, then Brack. Only ever one conversation at a time.
  function mess() {
    const next = waiting(t)[0], who = next === 'supper' ? next : at.talk < 0 ? '' : String(at.talk)
    const chat = scene(who, t)
    // Between talks, the page is whoever's sat there next.
    const sat = next && next !== 'supper' ? Number(next) : -1, seat = view(sat, doing[sat] ?? '', lent(g))
    const dock = dockStory(g), job = briefs[asked(t)]
    if (!chat) return page('decided', shot(image(sat < 0 || !seat ? messArt(g) : seat, sat < 0 || !seat ? '' : seat.startsWith('who') ? 'sat close' : 'sat'), head('The mess') + cap(doing[sat] ?? 'Everybody’s said what they’ve got to say. There’s still washing up.', 'low'), 'big') +
      foot(job ? `${job.job}. ${job.where}.` : '', (dock ? btn('sb:eastDock', 'East Dock · ' + dock.title, 'plain') : '') + (job ? btn('t-call', 'The job again', 'plain') : '') + (wants(g).length ? btn('t-wants', 'Side missions', 'plain') : '') + (next ? btn('t-talk:' + next, 'Sit with ' + profiles[Number(next)].name, 'go') : btn('t-tab:map', 'See the map', 'go'))))
    const reply = chat.replies[at.said]
    if (reply) return page('scene', strip([[Brack, reply.say], ...reply.back]) + foot('', btn('t-heard:' + topic(who, t) + '-' + at.said, 'Leave it there', 'go')))
    return page('scene', strip(chat.lines) + foot('', chat.replies.map((r, n) => btn('t-say:' + n, '“' + r.say + '”', 'reply')).join('')))
  }

  // Somebody on the lane, and three ways of dealing with them.
  function trouble() {
    const way = (how: string, label: string, text: string, off = false) => `<article class="sheeted choice"><p>${text}</p>${btn('t-meet:' + how, label, 'go', off)}</article>`
    return page('offer', shot(image('bothsides'), head('Raiders on the lane'), 'big') + frame([Sira, t.mission < 4 ? 'There’s one of them, Captain. He says it’s a toll.' : 'Two of them, Captain. They say it’s a toll.']) +
      `<div class="ideas n3">${way('fight', 'Fight them', 'A ship fight. Keep what they’ve got.')}${way('pay', 'Pay · ' + cr(toll), 'They wave you through.', g.credits < toll)}${way('run', 'Run for it', canRun(t) ? 'One more fuel, and 15 off the hull.' : 'There’s no fuel to run on.', !canRun(t))}</div>`, false)
  }

  // Somebody on the way who isn't raiders.
  function stopped() {
    const s = stops[t.stop!], here = worlds[t.at].name, left = t.trip!.length - 1, going = worlds[t.trip!.at(-1)!].name
    const way = (act: string, label: string, text: string, off = false, cls = 'go') => `<article class="sheeted choice"><p>${text}</p>${btn(act, label, cls, off)}</article>`
    const ways = [
      ...s.deals.map((d, n) => way('t-stop:' + n, d.label, terms(d) + '.', short(g, d))),
      ...(s.held ? [] : [way('t-stop:on', 'Fly on', `${left} more ${left > 1 ? 'lanes' : 'lane'} to ${going}.`)]),
      way('t-stop:in', 'Put in here', `Stay at ${here}. Keep the rest of the fuel.`, false, 'plain'),
    ]
    return page('offer stopped', shot(image(s.picture), head(s.title), 'big') + `<section class="note tale"><p>${s.text.replaceAll('@', here)}</p><div class="dials"><span>Fuel ${gauge(t.fuel)}</span><span>Hull <b>${g.hull}</b></span><span>${cr(g.credits)}</span></div></section><div class="ideas n${ways.length}">${ways.join('')}</div>`, false)
  }

  // What somebody can do, in what they've got on or in something else.
  function sheet(id: number, gear = g.roster.members[id].gear, weapon = g.roster.members[id].weapon) {
    const members = g.roster.members.map((x, i) => (i === id ? { ...x, gear, weapon } : x)), d = stats({ ...g.roster, members }, id, false)
    const boon = t.keepsakes.includes(id) ? boons[id] ?? {} : {}
    return { Health: d.hp + (boon.health ?? 0), Move: d.speed + 1 + (boon.move ?? 0), Range: d.range + (boon.range ?? 0), Damage: d.power, Aim: d.accuracy + (boon.aim ?? 0) }
  }
  // What the planet you're at has for sale.
  const onSale = stock(t)
  const thing = (n: number) => image('item-' + n)
  // What an item would change, and the button that changes it.
  function trying(id: number, n: number) {
    const m = g.roster.members[id], suit = equipment.gear.includes(n), has = m.owned.includes(n), now = sheet(id), then = suit ? sheet(id, n) : sheet(id, m.gear, n)
    const changes = (Object.keys(now) as (keyof typeof now)[]).filter((x) => now[x] !== then[x]).map((x) => `<span class="${then[x] > now[x] ? 'good' : 'bad'}">${x} ${now[x]} <i>→</i> ${then[x]}</span>`).join('')
    const slot = suit ? 'gear' : 'weapon', on = m[slot] === n
    const act = on ? n ? btn(slot + ':0', 'Take it off', 'plain') : '' : btn(slot + ':' + n, has ? 'Fit it' : 'Buy for ' + cr(priceOf(t, n)), 'go', !has && priceOf(t, n) > g.credits)
    return { changes: changes && `<p class="changes">${changes}</p>`, act }
  }

  // Before that, what they're walking into.
  function outline({ job, team, from, way = 0 }: Muster) {
    if (at.muster?.context) {
      const j = sideJob(job), b = briefs[t.mission]
      const lead = j ? called(j.who) : b?.who
      const aim = j ? j.ask || j.briefing : b?.why ?? chapter.gist
      const situation = j ? j.gist || j.gain : t.step === 'breach' ? chapter.gap.text : chapter.council
      const advice = team.includes(2) ? 'Teller · Keep the medic standing to restore 5 HP each round.' :
        team.includes(1) ? 'Hask · Look for open sight lines.' : 'Brack · Close the distance before firing.'
      const teamTip = team.map(i => `<article><h3>${called(i)} · ${profiles[i].role}</h3><p>${profiles[i].skill}</p></article>`).join('')
      return page('station', `<section class="dispatch"><header><h1>${(j ?? chapter).title}</h1>${btn('t-context','Operation') + btn('t-squad','Pick the squad','lead')}</header>
        <div class="sheets"><article><h3>${lead}</h3><p>${aim}</p><p>${situation}</p><p>${j ? job === courier ? 'You have one chance to catch Crane.' : job === 'tale-haul' ? 'Salvage work follows you while credits are low.' : 'This contract closes when you depart for the next story mission.' : 'A withdrawal leaves this objective unfinished. Regroup aboard and try again.'}</p><p><strong>${advice}</strong></p></article><h2>What your squad brings</h2>${teamTip}</div></section>`, false)
    }
    return page('outline', outlinePage(g, job, team, way, (sideJob(job) ?? chapter).title, { btn }, sideJob(job)) +
      foot('', btn('t-tab:' + from, 'Back', 'plain') + btn('t-context','Story & stakes','plain') + btn('t-squad', 'Pick the squad', 'go')), false)
  }
  // Last thing before a squad job: everybody who's going at the airlock, and whoever else could come.
  function roster({ job, team, from, way = 0 }: Muster) {
    const split = deckPlan({ plan: decks[job] })?.ways?.[way].starts ? team.slice(3).map((i) => profiles[i].name) : []
    const id = team.includes(picked) ? picked : team[1], [slot, n = ''] = at.item.split('-')
    const stays = (i: number) => i === Brack || i === owner(job)
    const box = (i: number, kind: 'gear' | 'weapon') => {
      const worn = g.roster.members[i][kind], what = kind === 'gear' ? 'Suit' : 'Attachment'
      return `<button type="button" data-act="t-kit:${i}-${kind}" class="cell${i === id && slot === kind ? ' on' : ''}" aria-label="${called(i)}, ${what}: ${worn || kind === 'gear' ? kit[worn].name : 'none'}" title="${worn || kind === 'gear' ? kit[worn].name : what}">${worn || kind === 'gear' ? thing(worn) : '<b>+</b>'}</button>`
    }
    const pair = pairing(g, team)[0]
    const together = pair ? called(pair.a.who) + ' + ' + called(pair.path.friend) + ' · Both must survive a win to bond.' : ''
    const danger = team.filter(i => atRisk(t, job, i)).map(called)
    const cards = team.map((i) => `<article class="goer${i === id ? ' on' : ''}">${btn('t-pick:' + i, `<span class="unseen">${called(i)}</span>`, 'who')}${image(portrait(i), 'm' + i)}
      <div class="kits">${box(i, 'weapon')}${box(i, 'gear')}</div><span class="tagged">${called(i)}<small>${profiles[i].role}</small></span></article>`).join('')
    const bench = boarders(t).filter((i) => !team.includes(i)), can = available(g, job)
    const spare = () => `<h2>${stays(id) ? id === Brack ? 'The Captain always goes' : `It’s ${called(id)}’s job` : 'Swap ' + called(id) + ' for'}</h2><div class="bench">${bench.map((i) =>
      btn('t-swap:' + i, `${mug(i)}<span><b>${profiles[i].name}</b><small>${can.includes(i) ? profiles[i].role : i===t.watch?.prisoner?'Captured':'In the sickbay'}</small></span>`, '', stays(id) || !can.includes(i))).join('')}</div>`
    const shelf = () => {
      const m = g.roster.members[id], kind = slot as 'gear' | 'weapon', looking = n === '' ? m[kind] : Number(n), { changes, act } = trying(id, looking)
      const items = equipment[kind].filter((x) => (x || kind === 'gear') && (m.owned.includes(x) || onSale.includes(x)))
      return `<div class="cells">${items.map((x) => `<button type="button" data-act="t-item:${kind}-${x}" class="cell${m[kind] === x ? ' worn' : ''}${looking === x ? ' on' : ''}" aria-pressed="${looking === x}" aria-label="${kit[x].name}" title="${kit[x].name}">${thing(x)}${m[kind] === x ? '<span class="tag">Fitted</span>' : m.owned.includes(x) ? '' : `<span class="tag price">${cr(priceOf(t, x))}</span>`}</button>`).join('')}</div>
        <div class="trying" aria-live="polite">${looking || kind === 'gear' ? `<h2>${kit[looking].name}</h2>${changes || `<p>${looking ? plain(kit[looking].description) : 'It’s what everybody came in with'}</p>`}${act}` : `<h2>${called(id)}</h2><p class="speech">“${lockers[id].greeting}”</p>`}</div>${btn('t-pick:' + id, 'Done', 'plain')}`
    }
    return page('muster', `<header class="opener"><h1>Who’s going?</h1><p>${danger.length ? 'Down at victory means death · ' + danger.join(', ') : (sideJob(job) ?? chapter).title}</p><span class="purse"><b>${cr(g.credits)}</b></span></header>
      <div class="goers">${cards}</div><section class="drawer">${slot ? shelf() : spare()}</section>${foot(split.length ? split.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' go down the shaft.' : together, btn('t-outline', 'The plan', 'plain') + btn('t-go:' + job, 'Go', 'go'))}`, false)
  }

  // A locker: what they're wearing, what they own, and what's for sale.
  function locker() {
    const id = boarders(t).includes(picked) ? picked : Brack
    const m = g.roster.members[id], p = profiles[id], going = party(g), l = lockers[id], earned = t.keepsakes.includes(id)
    const gun = image('item-gun' + id), keep = image('item-keep' + id)
    const cell = (key: string, picture: string, label: string, cls = '', tag = '') =>
      `<button type="button" data-act="t-item:${key}" class="cell ${cls}${at.item === key ? ' on' : ''}" aria-pressed="${at.item === key}" aria-label="${label}" title="${label}">${picture}${tag}</button>`
    const slot = (name: string, inside: string) => `<div class="slot">${inside}<small>${name}</small></div>`
    const owned = kit.map((_, n) => n).filter((n) => m.owned.includes(n)), sale = onSale.filter((n) => !m.owned.includes(n))
    const worn = (n: number) => m.gear === n || (n > 0 && m.weapon === n)
    const shelf = (list: number[]) => list.map((n) => cell(String(n), thing(n), kit[n].name, worn(n) ? 'worn' : '',
      worn(n) ? '<span class="tag">Fitted</span>' : m.owned.includes(n) ? '<span class="tag yours">Yours</span>' : `<span class="tag price">${cr(priceOf(t, n))}</span>`)).join('')

    const n = /^\d$/.test(at.item) && (m.owned.includes(Number(at.item)) || onSale.includes(Number(at.item))) ? Number(at.item) : -1
    const facts = (picture: string, kind: string, title: string, text: string, rest = '') =>
      `<div class="sheeted facts">${picture ? `<span class="cell large">${picture}</span>` : ''}<div><small>${kind}</small><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}${rest}</div></div>`
    function detail() {
      if (at.item === 'gun') return facts(gun, 'Weapon · their own', weapons[id].name, p.skill)
      if (at.item === 'keep') return facts(keep, earned ? 'Personal · earned' : 'Personal · not for sale', l.keep[0], earned ? l.keep[2] : l.keep[1])
      if (n < 0) return facts('', folk[p.origin] + ' · ' + p.role, called(id), l.past, `<p class="speech">“${l.greeting}”</p>`)
      const k = kit[n], suit = equipment.gear.includes(n), { changes, act } = trying(id, n)
      return facts(thing(n), suit ? 'Suit' : 'Attachment', k.name, changes ? '' : n ? plain(k.description) : 'It’s what everybody came in with',
        changes + `<p class="speech">“${n ? quip(id, n) : l.greeting}”</p>${act}`)
    }

    const skill = (title: string, effect: string, foot: string, act = '') => act
      ? btn(act, `<b>${title}</b><span>${plain(effect)}</span><small>${foot}</small>`, 'skill pick') : `<div class="skill"><b>${title}</b><span>${plain(effect)}</span>${foot ? `<small>${foot}</small>` : ''}</div>`
    const tiers = m.path.map((key) => { const [title, effect] = talentInfo(id, key); return skill(title, effect, '') }).join('') +
      (m.path.length >= steps.length ? '' : learnt(m.rank, m.xp) > m.path.length
        ? choices(m.path, m.path.length).map((key, i) => { const [title, effect] = talentInfo(id, key); return skill(title, effect, 'Learn this one', 'train:' + i) }).join('')
        : `<div class="skill locked"><b>Next skill</b><span>${m.xp} of ${steps[m.path.length]} experience</span></div>`)
    const ace = m.rank > 1 ? skill(signatures[id].name, signatures[id].detail.replaceAll('Ranger', 'Coyote'), m.xp >= 260 ? 'Twice a job' : 'Once a job') : ''
    const chosen = wayOf(id, m.way), own = chosen ? skill(...chosen, 'How ' + profiles[id].name + ' works') : unset(m) ? ways[id].map(([title, does], i) => skill(title, does, 'Work like this', 'way:' + (i + 1))).join('')
      : `<div class="skill locked"><b>A way of working</b><span>${m.xp} of ${wayAt} experience</span></div>`
    const place = id === Brack ? 'Always goes across' : recovery(g, id) ? 'In the sickbay. Back after one job' : going.includes(id) ? 'Going across' : ''
    const swaps = place ? `<p>${place}.</p>` : `<p>Staying aboard. Send across instead of</p><div class="swaps">${[...g.roster.slots, t.fourth].filter((i) => i > 0).map((i) => btn('t-team:' + i, profiles[i].name, 'plain')).join('')}</div>`
    const aim = (v: number) => (v < 0 ? '−' : '+') + Math.abs(v)

    return page('lockers', `<div class="people">${boarders(t).map((i) => btn('t-pick:' + i, `${mug(i)}<b>${profiles[i].name}</b>${unpicked(g, i) ? '<i title="Can learn something"></i>' : ''}`, i === id ? 'on' : '')).join('')}</div>` +
      `<section class="doll">${shot(image(portrait(id), 'm' + id), head(called(id)))}
        <div class="slots">${slot('Weapon', cell('gun', gun, weapons[id].name))}${slot('Attachment', m.weapon ? cell(String(m.weapon), thing(m.weapon), kit[m.weapon].name) : '<span class="cell empty"></span>')}${slot('Suit', cell(String(m.gear), thing(m.gear), kit[m.gear].name))}${slot('Personal', cell('keep', keep, l.keep[0], earned ? '' : 'dim'))}</div>
        <div class="sheeted fitness"><dl>${Object.entries(sheet(id)).map(([k, v]) => `<div><dt>${k}</dt><dd>${k === 'Aim' ? aim(v) : v}</dd></div>`).join('')}</dl>${m.injury ? `<p class="bad">${injuries[m.injury].join('. ')} until the next job’s done.</p>` : ''}${swaps}</div></section>
      <section class="stash"><h2>${sale.length ? 'In the locker, and for sale here' : 'In the locker'}</h2><div class="cells">${shelf([...owned, ...sale])}</div>
        <div aria-live="polite">${detail()}</div>
        <h2>Skills${m.path.length || m.way ? btn('retrain', 'Unlearn them', 'plain') : ''}</h2><div class="skills">${own}${tiers}${ace}</div></section>`)
  }
  // Half way through a mission there's no port to go to, so Munoz does what she can.
  function workshop() {
    const need = maxHull(g) - g.hull, can = Math.min(need, Math.floor(g.credits / 3))
    return page('workshop', `<section class="shot window">${head('Workshop')}${says((at.mended ? 'That’s the holes shut. I want the mattress back.' : need > 40 ? 'She’s got holes in her, Captain. I’ve put a mattress in one. It isn’t a good mattress.' : need ? 'Mind the floor. Some of it’s new. Some of it isn’t floor.' : 'Nothing’s falling off. I don’t like it. It’s never nothing.') + '<em>Sara Munoz, from the pipe</em>')}</section>
      <div class="drawers"><section class="sheeted hull"><div><small>Hull</small><h2>${g.hull} of ${maxHull(g)}</h2><div class="gauge"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div><p>It’s 3 CR a point, and she stops when the money does.</p></div>${btn('t-fix', need ? can ? 'Patch ' + can + ' · ' + cr(can * 3) : 'Can’t afford a plate' : 'Nothing to patch', 'go', !can)}</section>
        ${btn('t-tab:', 'Back', 'plain')}</div>`)
  }
  // Everybody who was in it, and the way back to the start.
  function end() {
    const all = company(t)
    return page('fin', shot(image('the-end'), head('The end') + cap(`The Coyotes · ${complementOf(t)} came home. ${t.lost.length ? t.lost.length + ' lost in action.' : 'Every bunk accounted for.'}`, 'low'), 'big') +
      `<div class="cast"><figure>${image('face-munoz')}<figcaption>Munoz</figcaption></figure>${all.map((i) => `<figure class="${t.lost.includes(i) ? 'gone' : ''}">${mug(i)}<figcaption>${profiles[i].name}</figcaption></figure>`).join('')}</div>` +
      foot(t.watch?.inheritance ? 'Second watch' : 'New Game Plus unlocked on the title screen', btn('sb:book','Your comic','go') + btn('t-again', 'Read the ending again', 'plain') + btn('titleScreen', 'Back to the start', 'go')), false)
  }
  if (t.report) return page('report ' + t.report.kind, reportPage(g, t.report, { btn, face: mug }), false)
  if (t.news) return news()
  if (t.mission === last && t.step === 'home') return end()
  const job = briefs[asked(t)]
  if (job && (ringing(t) || at.call)) return briefPage(job, chapters[asked(t)].title, art, t.step === 'home'
    ? btn('t-brief', at.call ? 'Back' : 'Later', 'plain') + btn('t-brief:go', goal(t) === t.at ? 'Get ready' : 'Set a course', 'go')
    : btn('t-brief', at.call ? 'Back' : 'Take the job'))
  if (asking(g) || (at.asks && wants(g).length)) return errands()
  if (at.muster) return at.muster.plan ? outline(at.muster) : roster(at.muster)
  const chart = { btn, image, mug, price: cr, trick: (id: string) => trick[id] ?? '', home }
  if (at.flight) return page('starmap flying', starmap(g, at.flight, chart))
  if (t.stop) return stopped()
  if (t.trip) return trouble()
  if (at.desk) return page('station', desk(g, at.desk, art))
  if (at.tab === 'map') return page('starmap', starmap(g, undefined, chart))
  if (at.tab === 'planet') {
    const id = drawn(t).includes(at.item) ? at.item : t.at
    return page('planetside' + (port(t, id) ? '' : ' quiet'), planet(g, id, chart))
  }
  if (at.tab === 'lockers') return locker()
  if (at.tab === 'workshop') return workshop()
  if (t.step === 'table') return table()
  if (t.step === 'breach') return breach()
  if (t.step === 'offer') return chapter.hard ? hard() : box()
  return mess()
}

// Only for a job with a trick to it.
const trick: Record<string, string> = {
  ...tricks,
  ...third,
  ...fourth,
  'tale-scrap': 'Cut both gold clamps. Then last two rounds.',
  'tale-hush': 'Two relays, one on each deck. Then last two rounds.',
  'tale-vow': 'Orrun’s upstairs. His shuttle leaves after round eight.',
}
const later: Record<string, string> = {
  'tale-ward': 'They are still admitting. They will wait.',
}
const thanks: Record<string, string> = {
  'tale-scrap': 'They used to make me go first through every door. I waved at them. Was that all right?',
  'tale-toll': 'My cousin says you’re family now. I’d keep that quiet, or he’ll want a loan.',
  'tale-notice': 'That’s two. I’ve told Halfway to keep the poster up, in case the broker’s got a third.',
  'tale-ward': 'Number four hundred and seven was a private with a broken wrist. She was discharged. I had only forgotten to write it down.',
  'tale-haul': 'It fizzes if you shake it. I’ve stopped shaking it.',
}
const unpicked = (g: Campaign, id: number) => learnt(g.roster.members[id].rank, g.roster.members[id].xp) > g.roster.members[id].path.length || unset(g.roster.members[id])
