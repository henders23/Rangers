import { fewer } from './air.ts'
import { settledLine } from './order.ts'
import { cellsLine } from './brig.ts'
import { raiderHail } from './standing.ts'
import { asked, briefPage, briefs, picturesOf, ringing } from './briefs.ts'
import { maxHull, type Campaign } from './campaign.ts'
import { rooms } from './compartments.ts'
import { ransom } from './conduct.ts'
import { chaseNews, courier } from './crane.ts'
import { phase, stories } from './crewStories.ts'
import { promised } from './finale.ts'
import { cr, dilemma, one, press, type Place } from './home.ts'
import { favours, named } from './favours.ts'
import { silent } from './hollis.ts'
import { messArt } from './houseRules.ts'
import { doing, scene, waiting, type Line } from './mess.ts'
import { aftermath, chapters, decisions, last, setbacks, type Told } from './missions.ts'
import { drawnFace, portrait, showing, view } from './pages.ts'
import { posts } from './posts.ts'
import { reportPage } from './report.ts'
import { profiles } from './roster.ts'
import { sceneAlt } from './sceneArt.ts'
import { cast } from './table.ts'
import { gauge, worlds } from './starmap.ts'
import { short, stops, terms } from './stops.ts'
import { ambush, asker, berthCost, berthOffer, boarders, company, complementOf, decks, gone, offer, onTheTable, plans, sideJob } from './tale.ts'
import { spoken, still } from './without.ts'
import { canRun, goal, toll } from './voyage.ts'

// The screens aboard. Between missions there's only one, in home.ts. What's left here interrupts it: a call,
// somebody on the lane, a decision, a report, and the end.
type Tools = {
  btn: (action: string, label: string, cls?: string, disabled?: boolean) => string
  art: (name: string) => string
}
const Brack = 0, Teller = 2, Grist = 3, Sira = 4, Juno = 9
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
      ? onTheTable(t).flatMap((id) => [view(plans[id].who, plans[id].line), view(...plans[id].minds)])
      : waiting(t).flatMap((id) => [
          ...facing(scene(id, t)?.lines ?? [], lent(g)),
          id === 'supper' ? undefined : view(Number(id), doing[Number(id)] ?? ''),
        ])
  return [...new Set([...(ringing(t) || t.step === 'home' && briefs[asked(t)] ? picturesOf(briefs[asked(t)], gone(t)) : []), c.picture, c.gap.picture, c.hard && still(c.hard.picture, gone(t)), messArt(g), ...(t.step === 'home' ? ['top-' + messArt(g), ...cast(g), ...(t.watch ? posts(g).flatMap((p) => [p.figure, rooms.find(([id]) => id === p.room)![2]]) : [])] : []), 'bothsides', 'starmap', 'world-' + goal(t), 'kestrel-hull', 'kestrel-cutaway', ...faces])].filter((name): name is string => !!name)
}
export function aboard(g: Campaign, at: Place, { btn, art }: Tools) {
  const t = g.tale!
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="${sceneAlt(name)}">`
  const mug = (id: number | string) => image((typeof id === 'number' ? portrait(id) : drawnFace(id)) ?? '', typeof id === 'number' ? 'mug m' + id : 'mug')
  const cap = (text: string, cls = '') => `<p class="note ${cls}">${text}</p>`
  const says = (text: string) => `<p class="says">${text}</p>`
  const head = (text: string) => `<h1 class="head">${text}</h1>`
  const shot = (picture: string, inside: string, cls = '') => `<section class="shot ${cls}">${picture}${inside}</section>`
  // One frame: a face, a balloon and a name.
  const frame = ([who, line]: Line, tag = typeof who === 'number' ? called(who) : who, face = view(who, line, lent(g))) => shot(face ? image(face, face === 'who' + who ? 'm' + who : '') : '', `<div class="words">${says(line)}</div><span class="tagged">${tag}</span>`)
  // Whatever there is to press runs along the bottom of the page.
  const foot = (text: string, buttons: string) => `<div class="answers">${text ? `<p>${text}</p>` : ''}${buttons}</div>`

  const chapter = chapters[t.mission]
  const page = (cls: string, body: string) => `<main class="aboard ${cls}">${body}</main>`

  // The other times there's something to decide.
  function hard() {
    const { title, picture, text, plea } = chapter.hard!, { options } = decisions[t.mission]
    return dilemma(g, art, { title, picture: still(picture, gone(t)), text, said: spoken([plea], gone(t)), ask: 'What do we do?', answers: Object.entries(options).map(([id, option]) => ({ id, ...option, ...(id === 'lent' && t.lost.includes(Grist) ? { label: 'Lend them Grist’s book', terms: ['800 CR now', 'You get it back in Mission 9', 'Their ship fights better'] } : {}) })).map(({ id, label, terms }) => ({
      act: 't-box:' + id, label,
      // How many get out, and what it does to the hull, depends on what you do at the doors.
      terms: id === 'stayed' ? ['Up to nine people live', 'Up to 80 off the hull', '600 CR', 'You choose who to reach first'] : [...terms, ...(id === 'line' ? promised(g) : [])],
    })) })
  }
  function box() {
    return dilemma(g, art, {
      title: 'Unread, please', picture: 'scene-ledger', text: 'The broker’s on the line. “I’ll take it unread, Captain. That’s rather the point of it.”',
      plea: [Juno, 'I can have it open in ten minutes. I’m only saying.'], ask: 'What do we do with the black box?',
      answers: (['sold', 'opened'] as const).map((id) => ({ act: 't-box:' + id, label: offer[id].label, terms: offer[id].terms })),
    })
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
      ...(n.came ?? []).map((i) => `<b>${called(i)}</b> heard Juno’s call, and came`),
      ...(!n.won&&t.watch&&t.watch.mode!=='Story'&&n.job!==ambush?['Tow · up to '+(t.watch.mode==='Coyote'?120:50)+' CR']:[]),
      ...(!n.won&&t.watch?.mode!=='Coyote'&&(g.losses[n.job]??0)>=2&&n.job in decks?[g.losses[n.job]>=3?'Recon · extra health and aim, +1 opening AP, lighter incoming fire and later reinforcements':'Recon · extra health and aim on retry']:[]),
      ...(n.prisoners ? [`Prisoners <b>${cr(n.prisoners * ransom)}</b>`] : []),
      ...(n.won && n.pay ? [`Paid <b>${cr(n.pay)}</b> less ${cr(n.wages)} wages`] : []),
    ].map((x) => `<span>${x}</span>`).join('')
    const told = (title: string, picture: string, text: string, lines: Line[]) =>
      one(g, at, art, { title, picture: still(picture, gone(t)), text, lines: spoken(lines, gone(t)), sums, hire: candidate, buttons: candidate !== undefined
        ? press('t-news:hire', 'Offer a bunk · ' + cr(berthCost), 'o-do big', g.credits < berthCost) + press('t-news:pass', 'Passage only', 'o-line')
        : press('t-news', n.job === ambush ? 'Fly on' : n.won || job ? 'Carry on' : 'Have another go', 'o-do big') + (story ? press('t-news:story', 'Crew story', 'o-line') : '') })
    const written: Told | undefined = (n.won ? aftermath : setbacks)[n.job + (n.won && n.job === 'tale-stand' && n.hurt.some(i => t.lost.includes(i)) ? '.lost' : '')]
    if (n.job === ambush) return n.won
      ? told('The lane’s clear', 'bothsides', '', [[Sira, 'They had a hundred and fifty credits in a tin. It says “toll” on it.']])
      : told('They took their toll', 'bothsides', '', [[gone(t).has(Teller) ? Sira : Teller, 'Nobody’s dead. They’ve had their money, and they waved as they went.']])
    if (n.job === 'stayed' && t.watch?.rescued && t.watch.rescued < 9)
      return told('The count', 'scene-rescue', t.watch.rescued + ' made it. ' + (9 - t.watch.rescued) + ' didn’t.', [
        [gone(t).has(Teller) ? Juno : Teller, 'I counted twice.'],
        [Brack, 'I know.'],
      ])
    if (!n.won && t.watch && t.watch.prisoner >= 0 && n.hurt.includes(t.watch.prisoner))
      return told('One short', 'cell', profiles[t.watch.prisoner].name + ' was captured. You can rescue them, or pay the ransom.', [
        [Juno, 'They left the transponder on. I can find them.'],
      ])
    // A small job. It went the way you chose, and somebody has a word to say about it.
    const way = n.way === undefined ? undefined : favours[n.job]?.ways[n.way]
    if (way && job && n.job !== courier) return told(job.title, story ? story.art : favours[n.job].art ?? job.art, named(way.after, called(n.led!)), [way.line ?? [job.who, job.thanks ?? thanks[job.id]]])
    if (n.job === courier) {
      const { title, picture, text, lines } = chaseNews(g)
      return told(title, picture, text, lines)
    }
    // Nobody says that nobody's dead.
    const fell = n.hurt.filter((i) => t.lost.includes(i)).map(called)
    if (!n.won && fell.length) return told('That went badly', written?.picture ?? job?.art ?? (n.job === 'tale-hull' ? 'flagship' : 'scene-gate'), fell.join(' and ') + (fell.length > 1 ? ' aren’t' : ' isn’t') + ' coming back.', [[Juno, 'Whenever you’re ready, Captain. It’ll still be there.']])
    if (written) return told(written.title, written.picture, written.text, written.lines)
    if (n.job === 'offer') return sold
      ? told('Paid in full', 'after-sold', 'A shuttle with no markings came for it. The man who signed had very clean gloves.',
          [[Juno, 'They paid us not to look. So I looked at the paperwork, Captain. There isn’t any.'], [Brack, 'It’s a box. We’ve all got rent.']])
      : told('Forty seconds', 'after-opened', 'The first thirty-eight are a man reading out cargo weights. Then he says, “That’s odd. It’s gone quiet.”',
          [[Juno, 'There’s a position on it. It’s empty space. The broker’s rung back to say somebody will be round.'], [Brack, 'Four hundred, and an enemy. I’ve had worse weeks.']])
    if (!job) return n.job === 'tale-hull'
      ? told('That went badly', 'flagship', 'Everybody came back over the gap. The box is still in there.', [[gone(t).has(Teller) ? Juno : Teller, 'They’ll walk. Give me an hour. Then you can go and be stupid again.']])
      : told('That went badly', 'scene-gate', 'You hid behind a dead freighter while Munoz put the fires out. They haven’t left.', [[gone(t).has(Teller) ? Juno : Teller, 'Nobody’s dead. I checked twice, because it seemed unlikely.']])
    return told(n.won ? job.title : 'Not today', story ? story.art : job.art, n.won && job.personal ? job.report : '',
      n.won ? [[job.who, job.id === 'tale-ash' && fewer(t) || job.id === 'tale-vow' && settledLine(t) || job.id === 'tale-brig' && cellsLine(t) || (job.thanks ?? thanks[job.id])]] : [[asker(t, job), later[job.id] ?? 'It’ll keep. Probably.']])
  }

  // Somebody on the lane, and three ways of dealing with them.
  function trouble() {
    const way = (how: string, label: string, text: string, off = false) => `<article class="sheeted choice"><p>${text}</p>${btn('t-meet:' + how, label, 'go', off)}</article>`
    const hail = raiderHail(t)
    return page('offer', shot(image('bothsides'), head('Raiders on the lane'), 'big') + frame(hail ? ['Raider captain', hail] : silent(t) ? [Juno, 'Nobody told us there was anybody here. They say it’s a toll.'] : [Sira, t.mission < 4 ? 'There’s one of them, Captain. He says it’s a toll.' : 'Two of them, Captain. They say it’s a toll.']) +
      `<div class="ideas n3">${way('fight', 'Fight them', 'A ship fight. Keep what they’ve got.')}${hail ? way('pass', 'Fly on', 'They’ve waived the toll this once.') : way('pay', 'Pay · ' + cr(toll), 'They wave you through.', g.credits < toll)}${way('run', 'Run for it', canRun(t) ? 'One more fuel, and 15 off the hull.' : 'There’s no fuel to run on.', !canRun(t))}</div>`)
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
    return page('offer stopped', shot(image(s.picture), head(s.title), 'big') + `<section class="note tale"><p>${s.text.replaceAll('@', here)}</p><div class="dials"><span>Fuel ${gauge(t.fuel)}</span><span>Hull <b>${g.hull}</b></span><span>${cr(g.credits)}</span></div></section><div class="ideas n${ways.length}">${ways.join('')}</div>`)
  }

  // Everybody who was in it, and the way back to the start.
  function end() {
    const all = company(t)
    return page('fin', shot(image('the-end'), head('The end') + cap(`The Coyotes · ${complementOf(t)} came home. ${t.lost.length ? t.lost.length + ' lost in action.' : 'Every bunk accounted for.'}`, 'low'), 'big') +
      `<div class="cast"><figure>${image('face-munoz')}<figcaption>Munoz</figcaption></figure>${all.map((i) => `<figure class="${t.lost.includes(i) ? 'gone' : ''}">${mug(i)}<figcaption>${profiles[i].name}</figcaption></figure>`).join('')}</div>` +
      foot(t.watch?.inheritance ? 'Second watch' : 'New Game Plus unlocked on the title screen', btn('sb:book','Your comic','go') + btn('t-again', 'Read the ending again', 'plain') + btn('titleScreen', 'Back to the start', 'go')))
  }
  if (t.report) return page('report ' + t.report.kind, reportPage(g, t.report, { btn, face: mug }))
  if (t.news) return news()
  if (t.mission === last && t.step === 'home') return end()
  const job = briefs[asked(t)]
  if (job && (ringing(t) || at.call)) return briefPage(job, chapters[asked(t)].title, art, gone(t), at.call
    ? btn('t-brief', 'Back', 'plain')
    : btn('t-brief', t.step === 'home' ? 'Carry on' : 'Take the job', t.step === 'home' ? 'go' : ''))
  if (at.flight) return one(g, at, art)
  if (t.stop) return stopped()
  if (t.trip) return trouble()
  if (t.step === 'offer') return chapter.hard ? hard() : box()
  return one(g, at, art)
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

