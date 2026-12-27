import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { asked, briefs } from './briefs.ts'
import { chapters, decisions } from './missions.ts'
import { boarders, berthCost, complementOf, expiring, jobs, payFor, sideJob, type Tale } from './tale.ts'
import { goal, jobPlace, lost, port } from './voyage.ts'
import { drawn, worlds } from './starmap.ts'
import { folk, lockers, waiting } from './mess.ts'
import { kit, medals, profiles, ranks, recovery, unset } from './roster.ts'
import { injuries, talentInfo, learnt } from './training.ts'
import { portrait } from './pages.ts'
import { activeStories, chosenPath, phase, stories } from './crewStories.ts'
import { whereabouts } from './below.ts'
import { dockStory } from './eastDock.ts'
import { funeral } from './compartments.ts'
import { offWatch } from './offwatch.ts'
import { reunion, argument } from './quarrel.ts'
import { parley, pursuing, dossier } from './crane.ts'
import { hands, handsOf, learned, waiting as ready } from './hands.ts'

const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const name = (id: number) => profiles[id].name
const button = (act: string, text: string, cls = '') => `<button class="${cls}" data-act="${act}">${text}</button>`
const note = (title: string, text: string, actions = '') => `<article><h3>${title}</h3><p>${text}</p>${actions}</article>`
export function tracked(g: Campaign) {
  const t = g.tale!
  return jobs(g).find((j) => j.id === t.tracked)
}
export function crewReady(g: Campaign, id: number) {
  const m = g.roster.members[id]
  if (g.tale?.lost.includes(id)) return false
  return learnt(m.rank, m.xp) > m.path.length || unset(m)
}
function decisionsMade(t: Tale) {
  const lines = t.box ? [t.box === 'sold' ? 'You sold the black box unread.' : 'You opened the black box.'] : []
  for (const d of Object.values(decisions)) {
    const pick = d.options[t[d.field]]
    if (pick)
      lines.push(
        d.field === 'choice' && t.choice === 'stayed' && t.watch
          ? `You stayed at Redline-9 and rescued ${t.watch.rescued}.`
          : pick.log,
      )
  }
  return lines
}
export function desk(g: Campaign, view: string, art: (key: string) => string, reading = false) {
  const t = g.tale!,
    w = t.watch,
    home = t.step === 'home',
    n = asked(t),
    brief = briefs[n]
  const chapter = chapters[n] ?? chapters[t.mission],
    target = goal(t)
  const crew = whereabouts(g),
    ids = Object.keys(crew).map(Number),
    available = jobs(g)
  const pending = home ? waiting(t) : [],
    arcs = activeStories(g)
  const face = (id: number) => `<img src="${art(portrait(id)!)}" alt="">`
  const link = (id: number) => 't-desk:file-' + id
  const talk = (id: number) => pending.includes(String(id)) && pending[0] !== 'supper'
  const next = home
    ? button('t-world:' + target, target === t.at ? 'Review departure' : 'Plot course', 'lead')
    : button(
        't-tab:',
        t.step === 'table' ? 'Ship’s council' : t.step === 'offer' ? 'Make the decision' : chapter.gap.name,
        'lead',
      )
  const task = home
    ? brief?.job
    : t.step === 'table'
      ? chapter.council
      : t.step === 'breach'
        ? chapter.gap.text
        : (chapter.hard?.text ?? 'Decide what to do with the black box.')
  const history = decisionsMade(t)
  const recent = w?.pages.at(-1)
  const previous = recent ? safe(recent.title + ' · ' + recent.text) : (history.at(-1) ?? safe(g.log[0] ?? ''))
  const section = (title: string, html: string, actions = '') =>
    `<div class="dispatch"><header><h1>${title}</h1>${actions}</header><div class="sheets">${html}</div></div>`
  const story = () =>
    note(
      (home ? 'Next' : 'Under way') + ' · ' + chapter.title,
      `<strong>${brief?.where} · ${brief?.pays}</strong><br>${brief?.who} — “${brief?.asks}”<br>${brief?.why}<br><b>${task}</b>`,
      (view === 'missions' && history.length ? '<p>Earlier · ' + history.at(-1) + '</p>' : '') +
        next +
        button('t-call', 'Replay transmission'),
    )
  const alerts: string[] = []
  if (w && w.prisoner >= 0) alerts.push(button('sb:6', '! ' + name(w.prisoner) + ' is captive'))
  if (pending[0] === 'supper') alerts.push(button('t-tab:', '● Supper in the mess'))
  for (const id of ids) if (talk(id)) alerts.push(button('t-talk:' + id, '● Sit with ' + name(id)))
  for (const a of arcs) {
    const state = phase(g, a)
    if (state === 'job' || state === 'choice' || state === 'reply')
      alerts.push(
        button(
          'sb:story-' + a.job,
          (state === 'job' ? '◆ Personal job' : state === 'choice' ? '! Your decision' : '● Follow-up') + ' · ' + name(a.who),
        ),
      )
  }
  for (const id of boarders(t)) if (crewReady(g, id)) alerts.push(button('t-lock:' + id, '★ Train ' + name(id)))
  if (w && handsOf(g).some(ready)) alerts.push(button('sb:hands', '★ Bridge training'))
  if (g.hull < maxHull(g)) {
    const destination = !home ? 't-tab:workshop' : port(t) ? 't-tab:planet' : 't-tab:map'
    alerts.push(
      button(destination, 'Hull · ' + g.hull + '/' + maxHull(g) + (home && !port(t) ? ' · Find a port' : ' · Repairs')),
    )
  }
  const closing = expiring(g)
  if (closing.length)
    alerts.push(
      button(
        't-desk:missions',
        '⚠ ' + closing.length + (closing.length === 1 ? ' job closes' : ' jobs close') + ' at departure',
      ),
    )
  if (w && home) {
    const dock = dockStory(g),
      signal = funeral(g),
      pair = offWatch(g),
      back = reunion(g),
      cross = argument(g)
    if (signal) alerts.push(button('sb:' + signal.room, '● ' + signal.title))
    if (dock) alerts.push(button('sb:eastDock', '● East Dock · ' + dock.title))
    if (back) alerts.push(button('sb:reunion', '● Reunion · ' + name(back.who)))
    if (pair) alerts.push(button('sb:bond', '● Off watch · ' + name(pair.a) + ' & ' + name(pair.b)))
    if (cross) alerts.push(button('sb:quarrel', '! ' + name(cross.who) + ' wants a word'))
    if (pursuing(g)) alerts.push(button('sb:5', '! Crane’s courier'))
    if (parley(g)) alerts.push(button('sb:parley', '● Crane at the airlock'))
  }
  const side = (j: (typeof available)[number]) =>
    note(
      j.title + (j.id === 'tale-haul' ? ' · Repeatable' : ' · Available until departure'),
      `${name(j.who)} · ${worlds[jobPlace(t, j.id)].name} · ${j.enemies.length ? 'Ship' : 'Squad'} · ${payFor(t, j)} CR${j.joins === undefined ? '' : ' · ' + name(j.joins) + (j.joins === 5 ? ' joins the squad' : ' · Recruit for ' + berthCost + ' CR')}<br>“${j.ask}”`,
      button('t-track:' + j.id, t.tracked === j.id ? 'Tracked · Map' : 'Track on map') +
        button('t-world:' + jobPlace(t, j.id), 'View destination'),
    )
  if (view === 'leave')
    return section(
      'Before you leave',
      note(
        'What you’ll leave behind',
        closing.map((j) => j.title + ' · ' + name(j.who)).join('<br>') +
          (parley(g) ? '<br>Crane will leave the airlock.' : '') +
          (w && w.prisoner >= 0 ? '<br>' + name(w.prisoner) + ' will need a shuttle · 250 CR' : ''),
        button('t-desk:missions', 'Review missions') + button('t-depart', 'Leave anyway', 'lead'),
      ),
    )
  if (view === 'missions') {
    const closed = (t.expired ?? []).map((id) => sideJob(id)).filter((j) => j && !t.done.includes(j.id))
    const group = (label: string, contents: string) => (contents ? '<h2>' + label + '</h2>' + contents : '')
    const done = Object.entries(chapters)
      .filter(([i]) => +i < t.mission || (+i === t.mission && home))
      .reverse()
    return section(
      'Missions',
      story() +
        button('t-track:story', 'Track story on map') +
        (pursuing(g)
          ? note('Final Demand', 'Crane’s courier leaves when you sail.', button('sb:5', 'Open Signals'))
          : parley(g)
            ? note('At the airlock', 'Crane will leave when you sail.', button('sb:parley', 'Talk to Crane'))
            : '') +
        group(
          'Personal missions',
          available
            .filter((j) => j.personal)
            .map(side)
            .join(''),
        ) +
        group(
          'Other contracts',
          available
            .filter((j) => !j.personal)
            .map(side)
            .join(''),
        ) +
        group('Expired', closed.map((j) => note(j!.title, name(j!.who) + ' · Left behind at departure')).join('')) +
        group(
          'Completed',
          done.map(([i, c]) => note(c.title, briefs[+i]?.job ?? c.gist)).join('') +
            t.done
              .map((id) => sideJob(id))
              .map((j) => (j ? note(j.title, j.report || j.ask) : ''))
              .join(''),
        ),
    )
  }
  const status = (i: number) =>
    ({ taken: 'Captured', lent: 'On loan', lost: 'Lost', mess: 'In the mess', bunks: 'Off watch', sickbay: 'Recovering' })[
      crew[i]
    ]
  if (view === 'crew')
    return section(
      'Crew · ' + complementOf(t) + ' signed on',
      '<div class="faces">' +
        button('sb:hands', '<img src="' + art('face-munoz') + '" alt=""><span><b>Sara Munoz</b>Engineer · Bridge<small>Ship training</small></span>') +
        ids
          .map((i) =>
            button(
              link(i),
              face(i) +
                `<span><b>${name(i)}</b>${profiles[i].role} · ${status(i)}<small>${talk(i) ? '● Talk ' : ''}${crewReady(g, i) ? '★ Train ' : ''}${arcs.some((a) => a.who === i) ? '◆ Story' : ''}</small></span>`,
            ),
          )
          .join('') +
        '</div>',
      button('sb:hands', 'Bridge officers') + button('sb:quarters', 'Visit quarters'),
    )
  const id = Number(view.slice(5))
  if (view.startsWith('file-') && ids.includes(id)) {
    const p = profiles[id],
      m = g.roster.members[id],
      l = lockers[id],
      arc = arcs.find((a) => a.who === id)
    const post = hands.findIndex(h => h.face === id)
    const bridge = post < 0 || !w ? '' : note('Bridge service', [
      hands[post].job + ' · ' + handsOf(g)[post].xp + ' XP',
      ...learned(post, handsOf(g)[post]).map(([, title, detail]) => title + ' · ' + detail),
    ].join('<br>'), reading ? '' : button('sb:hands', 'Bridge training'))
    const links =
      w?.bonds.flatMap((key) => {
        const pair = key.split(':').map(Number)
        return pair.includes(id) ? pair.filter((i) => i !== id).map(name) : []
      }) ?? []
    const memories = stories
      .filter((a) => a.who === id && t.done.includes(a.job))
      .map((a) => {
        const path = chosenPath(g, a)
        return path ? path.reply + (phase(g, a) === 'kept' ? ' ' + path.later : '') : a.title
      })
    return section(
      name(id),
      `<div class="person">${face(id)}<div>${note(
        folk[p.origin] + ' · ' + p.role + ' · ' + status(id),
        l?.past ?? (id === 4 ? 'Pilots Kestrel 9. When a heavy salvo is coming in, Sira is the one who has to get the ship out of its way.' : 'Runs signals aboard Kestrel 9. Juno listens for distress calls and jams enemy systems.'),
        reading ? '' : (talk(id) ? button('t-talk:' + id, 'Talk', 'lead') : '') +
          button('sb:quarters-' + id, 'Visit bunk') +
          (boarders(t).includes(id) ? button('t-lock:' + id, 'Equipment & training') : ''),
      )}</div></div>` +
        bridge + note(
          'Combat',
          [
            p.skill,
            ...m.path.map((skill) => talentInfo(id, skill).join(' · ')),
            kit[m.gear].name + (m.weapon ? ' · ' + kit[m.weapon].name : ''),
          ].join('<br>'),
        ) +
        note(
          'Personal story',
          [...memories, arc?.ask, t.keepsakes.includes(id) && l?.keep[2]].filter(Boolean).join('<br>') ||
            'No outstanding requests.',
          arc && !reading ? button('sb:story-' + arc.job, arc.title) : '',
        ) +
        note(
          'Relationships',
          links.length ? 'Trusted partners · ' + links.join(', ') : 'No recorded bonds yet.',
          reading ? '' : button('sb:4', 'Who trusts who'),
        ) +
        note(
          'Service record',
          `${ranks[m.rank].name} · ${m.missions} sorties · ${m.kills} kills · ${m.xp} XP · ${m.wounds} wounds · ${injuries[m.injury].join(' ')}${medals(
            m,
          )
            .map(([title, why]) => '<br>★ ' + title + ' · ' + why)
            .join('')}`,
        ),
      reading ? button('dismiss-file', 'Back') : button('t-desk:crew', 'All crew'),
    )
  }
  if (view === 'log' || view.startsWith('log-')) {
    const peoples = new Set(ids.map((i) => folk[profiles[i].origin]))
    const known = Object.entries(briefs).filter(([i]) => t.heard.includes('brief.' + i))
    const nav = [
      ['log', 'Our story'],
      ['log-intel', 'Intelligence'],
      ['log-decisions', 'Decisions'],
      ['log-people', 'People & factions'],
      ['log-places', 'Places'],
    ]
      .map(([key, title]) => button('t-desk:' + key, title, view === key ? 'lead' : ''))
      .join('')
    const report = w && dossier(g)
    if (view === 'log-intel') {
      const leads = known.reverse().map(([id, source]) => {
        const resolved = +id < t.mission || (+id === t.mission && home)
        return note(source.where + ' · ' + source.who,
          '“' + source.asks + '”<br><b>Why it mattered</b> · ' + source.why +
          '<br><b>' + (resolved ? 'Completed' : 'Current lead') + '</b> · ' + source.job,
          !resolved ? next : '')
      })
      return section('Intelligence', nav + '<h2>Confirmed decisions</h2>' +
        (history.map(line => note('On record', line)).join('') || '<p>No decisions recorded yet.</p>') +
        '<h2>Reports by source</h2>' + (leads.join('') || '<p>Incoming transmissions will appear here.</p>'))
    }
    const entries =
      view === 'log'
        ? note('Our story', previous, button('sb:book', 'Read illustrated log', 'lead')) +
          (w?.pages
            .slice(0, -1)
            .reverse()
            .map((p) => note(safe(p.title), safe(p.text)))
            .join('') ?? '')
        : view === 'log-decisions'
          ? (!history.length ? '<p>Your choices will appear here.</p>' : '') +
            [...history, ...stories.map((a) => chosenPath(g, a)?.reply).filter(Boolean)]
              .map((x) => note('On record', x!))
              .join('')
          : view === 'log-people'
            ? (report ? note('The Adjuster', report, button('sb:5', 'Signals')) : '') +
              [...peoples]
                .map((group) =>
                  note(
                    group,
                    ids
                      .filter((i) => folk[profiles[i].origin] === group)
                      .map(name)
                      .join(' · '),
                    button('t-desk:crew', 'Crew files'),
                  ),
                )
                .join('') +
              known.map(([, b]) => note(b.who, b.asks + ' ' + b.why)).join('')
            : drawn(t)
                .map((k) =>
                  note(
                    worlds[k].name,
                    lost(t, k)
                      ? 'The neutral port was destroyed. There’s nowhere to dock.'
                      : worlds[k].folk + ' · ' + worlds[k].about,
                    button('t-world:' + k, 'View destination'),
                  ),
                )
                .join('')
    return section('Flight log', entries, nav)
  }
  const pin = tracked(g)
  const recap = view === 'recap' || view === 'debrief'
  const updates = (t.lastChanges ?? []).map(safe)
  const summary = recap
    ? note(
        view === 'recap' ? 'Last time' : 'What changed',
        [safe(g.log[0] ?? ''), ...updates, previous, history.at(-1)]
          .filter((x, i, list) => x && list.indexOf(x) === i)
          .join('<br>'),
      )
    : ''
  return section(
    view === 'recap' ? 'Previously on Kestrel 9' : view === 'debrief' ? 'Back aboard' : 'Captain’s desk',
    `<div class="spreadDesk"><div><div class="hero" style="background-image:url('${art('starmap')}');background-size:cover"><img class="${home ? 'planetArt' : ''}" src="${art(home ? 'world-' + target : chapter.picture)}" alt=""><span>Day ${g.day}  /  ${worlds[t.at].name}${target !== t.at ? ' → ' + worlds[target].name : ''}</span></div>
    ${summary}${story()}${pin ? side(pin) : ''}</div><aside><h2>Waiting for you</h2>${alerts.join('') || '<p>All quiet on watch.</p>'}
    ${recap ? button('t-desk:log', 'Read the log') : note('Last entry', previous, button('t-desk:log', 'Open logbook'))}</aside></div>`,
    recap ? button('t-desk:desk', 'Continue', 'lead') : button('t-desk:missions', 'Mission journal'),
  )
}
