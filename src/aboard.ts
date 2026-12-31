import { fewer } from './air.ts'
import { found, moment, opening } from './after.ts'
import { settledLine } from './order.ts'
import { cellsLine } from './brig.ts'
import { asked, briefs, caller } from './briefs.ts'
import { maxHull, type Campaign } from './campaign.ts'
import { ransom } from './conduct.ts'
import { cr, dilemma, one, press, type Place } from './home.ts'
import { aftermath, chapters, decisions, last, setbacks, type Told } from './missions.ts'
import { drawnFace, portrait, type Line } from './pages.ts'
import { reportPage } from './report.ts'
import { profiles } from './roster.ts'
import { sceneAlt } from './sceneArt.ts'
import { asker, company, complementOf, decks, gone, onTheTable, plans, sideJob, stirs } from './tale.ts'
import { spoken, still } from './without.ts'
import { goal } from './voyage.ts'

// The screens aboard. Between missions there are three, in home.ts. What's left here interrupts them: somebody asking,
// a decision, a report, what happened, and the end.
type Tools = {
  btn: (action: string, label: string, cls?: string, disabled?: boolean) => string
  art: (name: string) => string
}
const Brack = 0, Teller = 2, Grist = 3, Juno = 9
const called = (id: number | string) => typeof id === 'string' ? id : id ? profiles[id].name : 'Captain Brack'

// The pictures the next page wants, so they're in before you turn it.
export function coming(g: Campaign) {
  const t = g.tale!, c = chapters[t.mission], next = chapters[asked(t)]
  const pictures = [c.picture, next?.picture, c.gap.picture, c.hard && still(c.hard.picture, gone(t)), moment(t)?.picture, t.founding && opening[[0, 1, 8, 7][t.founding.leg]].picture,
    'starmap', 'world-' + goal(t), 'kestrel-hull', 'kestrel-cutaway', ...onTheTable(t).map((id) => portrait(plans[id].who))]
  return [...new Set(pictures)].filter((name): name is string => !!name)
}
export function aboard(g: Campaign, at: Place, { btn, art }: Tools) {
  const t = g.tale!, chapter = chapters[t.mission], away = gone(t)
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="${sceneAlt(name)}">`
  const mug = (id: number | string) => image((typeof id === 'number' ? portrait(id) : drawnFace(id)) ?? '', typeof id === 'number' ? 'mug m' + id : 'mug')
  const page = (cls: string, body: string) => `<main class="aboard ${cls}">${body}</main>`

  // Before a mission: who's asking, why we'd go, and two ideas about how. Picking one sets off.
  function exchange() {
    const b = briefs[t.mission], deck = chapter.first in decks
    return dilemma(g, art, {
      title: chapter.title, picture: still(chapter.picture, away), text: chapter.council, cls: 'exchange', tabs: true,
      said: spoken([[caller(b), b.asks], ...(b.back ? [[Brack, b.back] as Line] : [])], away), ask: 'Which plan?',
      answers: onTheTable(t).map((id) => {
        const p = plans[id], own = p.who === Brack
        return { act: 't-plan:' + id, title: p.title, face: p.who, note: '“' + p.line + '”', label: deck ? 'Do that. Pick the squad' : 'Do that',
          terms: own ? ['No help, and no cost'] : ['<b>Gain:</b> ' + p.gain, '<b>Cost:</b> ' + p.cost + (stirs(g, id) ? '. The pylons hit harder too' : '')] }
      }),
    })
  }
  // The times there's something only the Captain can decide.
  function hard() {
    const { title, picture, text, plea } = chapter.hard!, { options } = decisions[t.mission]
    return dilemma(g, art, { title, picture: still(picture, away), text, said: spoken([plea], away), ask: 'What do we do?', answers: Object.entries(options).map(([id, { label, terms }]) => {
      const book = id === 'lent' && t.lost.includes(Grist)
      return { act: 't-box:' + id, label: book ? 'Lend them Grist’s book' : label, terms: book ? ['800 CR now', 'You get it back in Mission 9', 'Their ship fights better'] : terms }
    }) })
  }

  // What happened: one picture, a word or two about it, and the sums along the bottom.
  function news() {
    const n = t.news!, job = sideJob(n.job), fell = n.hurt.filter((i) => t.lost.includes(i)).map(called), early = n.job.startsWith('opening.')
    const sums = [
      ...(early ? [] : [`Hull <b>${n.hull} of ${maxHull(g)}</b>`]),
      ...n.hurt.map((i) => `<b>${profiles[i].name}</b> ${!i ? 'took a bad one' : t.lost.includes(i) ? 'didn’t come home' : t.mission === last ? 'will mend' : 'is out for one job'}`),
      ...(n.came ?? []).map((i) => `<b>${called(i)}</b> heard Juno’s call, and came`),
      ...(!n.won && t.watch && t.watch.mode !== 'Story' ? ['Tow · up to ' + (t.watch.mode === 'Coyote' ? 120 : 50) + ' CR'] : []),
      ...(!n.won && t.watch?.mode !== 'Coyote' && (g.losses[n.job] ?? 0) >= 2 && n.job in decks ? [g.losses[n.job] >= 3 ? 'Next time you’ll have more health, aim and action points' : 'Next time you’ll have more health and aim'] : []),
      ...(n.prisoners ? [`Prisoners <b>${cr(n.prisoners * ransom)}</b>`] : []),
      ...(n.won && n.pay ? [`Paid <b>${cr(n.pay)}</b>`] : []),
    ].map((x) => `<span>${x}</span>`).join('')
    const told = ({ title, picture, text, lines }: Told) =>
      one(g, at, art, { title, picture: still(picture, away), text, lines: spoken(lines, away), sums, buttons: press('t-news', n.won || job ? 'Carry on' : 'Have another go', 'o-do big') })
    const nurse = away.has(Teller) ? Juno : Teller
    if (early) return told(opening[Number(n.job.slice(8))])
    // The mission's done. What we found out, and then the crew. Nobody makes a joke of it if somebody's died.
    if (n.won && !job && t.step === 'home') {
      const text = found[t.mission]?.(t) ?? '', scene = moment(t)
      if (fell.length || !scene) return told({ title: chapter.title, picture: chapter.picture, text, lines: [] })
      return told({ ...scene, text })
    }
    const written = (n.won ? aftermath : setbacks)[n.job]
    if (!n.won && fell.length) return told({ title: 'That went badly', picture: written?.picture ?? job?.art ?? 'scene-gate', text: fell.join(' and ') + (fell.length > 1 ? ' aren’t' : ' isn’t') + ' coming back.', lines: [[Juno, 'Whenever you’re ready, Captain. It’ll still be there.']] })
    if (written) return told(written)
    if (job) return told(n.won ? { title: job.title, picture: job.art, text: job.report, lines: fell.length ? [] : [[asker(t, job), job.id === 'tale-ash' && fewer(t) || job.id === 'tale-vow' && settledLine(t) || job.id === 'tale-brig' && cellsLine(t) || job.thanks || '']].filter(([, line]) => line) as Line[] }
      : { title: 'Not today', picture: job.art, text: '', lines: [[asker(t, job), 'It’ll keep. Probably.']] })
    return told(n.job === 'tale-hull'
      ? { title: 'That went badly', picture: 'flagship', text: 'Everybody came back over the gap. The box is still in there.', lines: [[nurse, 'They’ll walk. Give me an hour. Then you can go and be stupid again.']] }
      : { title: 'That went badly', picture: 'scene-gate', text: 'You hid behind a dead freighter while Munoz put the fires out. They haven’t left.', lines: [[nurse, 'Nobody’s dead. I checked twice, because it seemed unlikely.']] })
  }

  // Everybody who was in it, and the way back to the start.
  function end() {
    return page('fin', `<section class="shot big">${image('the-end')}<h1 class="head">The end</h1><p class="note low">The Coyotes · ${complementOf(t)} came home. ${t.lost.length ? t.lost.length + ' lost in action.' : 'Every bunk accounted for.'}</p></section>` +
      `<div class="cast"><figure>${image('face-munoz')}<figcaption>Munoz</figcaption></figure>${company(t).map((i) => `<figure class="${t.lost.includes(i) ? 'gone' : ''}">${mug(i)}<figcaption>${profiles[i].name}</figcaption></figure>`).join('')}</div>` +
      `<div class="answers">${btn('t-again', 'Read the ending again', 'plain')}${btn('titleScreen', 'Back to the start', 'go')}</div>`)
  }
  if (t.report) return page('report ' + t.report.kind, reportPage(g, t.report, { btn, face: mug }))
  if (t.news) return news()
  if (t.mission === last && t.step === 'home') return end()
  if (at.flight || at.tab || at.muster || at.who !== undefined) return one(g, at, art)
  if (t.step === 'offer') return hard()
  if (t.step === 'table') return exchange()
  return one(g, at, art)
}
