import { maxHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { ransom } from './conduct.ts'
import { doing, folk, lockers, quip, scene, topic, waiting, type Line } from './mess.ts'
import { portrait, showing, view } from './pages.ts'
import { briefPage, briefs, picturesOf, ringing } from './briefs.ts'
import { equipment, kit, profiles, ranks, recovery, stats } from './roster.ts'
import { weapons } from './soldierMotion.ts'
import { aftermath, chapters, decisions, last, setbacks, type Told } from './missions.ts'
import { available, boarders, boons, canSail, effects, jobs, offer, owner, party, payFor, plans, refit, sideJob, top, type Job } from './tale.ts'
import { tricks } from './missions456.ts'
import { tricks as third } from './missions789.ts'
import { tricks as fourth } from './missions1012.ts'
import { choices, injuries, talentInfo } from './training.ts'
import { signatures } from './signature.ts'
import { starmap } from './starmap.ts'

// The new campaign's screens. Each one is a comic page, and the same nav runs across the top.
export type Tab = '' | 'map' | 'jobs' | 'lockers' | 'workshop'
// Where you are, who you've sat down with, what you said to them, and what you're looking at in a locker.
export type Place = { tab: Tab; talk: number; said: number; item: string; fitted?: Upgrade | 'hull'; call?: boolean; muster?: Muster }
// The job you're about to go on, who's coming, and the page you came from.
export type Muster = { job: string; team: number[]; from: Tab }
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
const lent = (g: Campaign) => showing([...g.tale!.lost, ...(boarders(g.tale!).includes(3) ? [] : [3])])
// The pictures the next page wants, so they're in before you turn it.
export function coming(g: Campaign) {
  const t = g.tale!, c = chapters[t.mission]
  const faces = t.step === 'table' ? c.plans.flatMap((id) => [view(plans[id].who, plans[id].line), view(...plans[id].minds)]) : waiting(t).flatMap((id) => [...facing(scene(id, t)?.lines ?? [], lent(g)), view(Number(id), doing[Number(id)] ?? '')])
  return [...new Set([...(ringing(t) ? picturesOf(briefs[t.mission]) : []), c.picture, c.gap.picture, c.hard?.picture, 'mess', ...faces])].filter((name): name is string => !!name)
}
export function aboard(g: Campaign, at: Place, picked: number, { btn, art, gear }: Tools) {
  const t = g.tale!
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="">`
  const mug = (id: number) => image(portrait(id), 'mug m' + id)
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
    const news: Record<Tab, boolean> = {
      '': t.step === 'home' && waiting(t).length > 0,
      map: false,
      jobs: jobs(g).some((j) => j.id !== 'tale-haul'),
      lockers: boarders(t).some((i) => unpicked(g, i)),
      workshop: g.hull < maxHull(g),
    }
    const tabs: [Tab, string][] = [['', home], ['map', 'Map'], ['jobs', 'Jobs'], ['lockers', 'Lockers'], ['workshop', 'Workshop']]
    return `<nav class="runners" aria-label="Aboard"><strong>Kestrel 9</strong>${tabs.filter(([tab]) => tab !== 'jobs' || t.step === 'home')
      .map(([tab, label]) => btn('t-tab:' + tab, label + (news[tab] && at.tab !== tab ? '<i title="Something new"></i>' : ''), at.tab === tab ? 'on' : '')).join('')}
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
    return page('moot', `<header class="opener"><h1>Ship’s council</h1>${mug(Brack)}<p>“${chapter.council}”</p>${briefs[t.mission] ? btn('t-call', 'The job again', 'plain') : ''}</header>` +
      `<div class="spread n3">${chapter.plans.map((id) => {
        const p = plans[id], own = p.who === Brack
        // The first council's also where you find out who they are.
        return `<article class="idea">${frame([p.who, p.line], called(p.who) + (t.mission === 1 ? ', ' + post[p.who] : ''))}<div class="sheeted"><p><b class="good">${own ? 'No help' : p.gain}.</b> <b class="bad">${own ? 'No bill' : p.cost}.</b></p>${btn('t-plan:' + id, p.title, own ? 'plain' : 'go')}</div></article>`
      }).join('')}</div>`)
  }
  function breach() {
    const { title, picture, text, go, tip = '', ship } = chapter.gap
    return page('decided', shot(image(picture), head(title) + cap(text, 'low'), 'big') +
      foot(tip,
        btn(ship ? 't-tab:workshop' : 't-tab:lockers', ship ? 'Workshop' : 'Lockers', 'plain') + btn('t-go:' + chapter.second, go, 'go')))
  }
  // The other times there's something to decide.
  function hard() {
    const { title, picture, text, plea } = chapter.hard!, { options } = decisions[t.mission]
    return page('offer', shot(image(picture), head(title) + cap(text, 'low'), 'big') + frame(plea) +
      `<div class="ideas n${Object.keys(options).length}">${Object.keys(options).map((id) => `<article class="sheeted choice"><p>${options[id].terms.join('. ')}.</p>${btn('t-box:' + id, options[id].label, 'go')}</article>`).join('')}</div>`, false)
  }
  function box() {
    return page('offer', shot(image('scene-ledger'), head('Unread, please') + cap('The broker’s on the line. “I’ll take it unread, Captain. That’s rather the point of it.”', 'low'), 'big') + frame([Juno, 'I can have it open in ten minutes. I’m only saying.']) +
      `<div class="ideas">${(['sold', 'opened'] as const).map((id) => `<article class="sheeted choice"><p>${offer[id].terms.join('. ')}.</p>${btn('t-box:' + id, offer[id].label, 'go')}</article>`).join('')}</div>`, false)
  }

  // What happened: one picture, a word or two about it, and the sums along the bottom.
  function news() {
    const n = t.news!, job = sideJob(n.job), sold = t.box === 'sold'
    const sums = [
      `Hull <b>${n.hull} of ${maxHull(g)}</b>`,
      ...n.hurt.map((i) => `<b>${profiles[i].name}</b> ${!i ? 'took a bad one' : t.lost.includes(i) ? 'didn’t come home' : t.mission === last ? 'will mend' : 'is out for one job'}`),
      ...(n.won && job?.joins !== undefined ? [`<b>${profiles[job.joins].name}</b> joins the squad`] : []),
      ...(n.prisoners ? [`Prisoners <b>${cr(n.prisoners * ransom)}</b>`] : []),
      ...(n.won && n.pay ? [`Paid <b>${cr(n.pay)}</b>, less ${cr(n.wages)} wages`] : []),
    ].map((x) => `<span>${x}</span>`).join('')
    const told = (title: string, picture: string, text: string, lines: Line[]) =>
      page('after n' + lines.length, shot(image(picture), head(title) + (text ? cap(text, 'low') : ''), 'big') + lines.map((l) => frame(l)).join('') + foot(sums, btn('t-news', n.won && (t.step === 'breach' || t.mission === last) ? 'Go on' : n.won || job ? 'Back to the mess' : 'Have another go', 'go')), false)
    const written: Told | undefined = (n.won ? aftermath : setbacks)[n.job + (n.won && t.lost.length ? '.lost' : '')]
    if (written) return told(written.title, written.picture, written.text, written.lines)
    if (n.job === 'offer') return sold
      ? told('Paid in full', 'after-sold', 'A shuttle with no markings came for it. The man who signed had very clean gloves.',
          [[Juno, 'They paid us not to look. So I looked at the paperwork, Captain. There isn’t any.'], [Brack, 'It’s a box. We’ve all got rent.']])
      : told('Forty seconds', 'after-opened', 'The first thirty-eight are a man reading out cargo weights. Then he says, “That’s odd. It’s gone quiet.”',
          [[Juno, 'There’s a position on it. It’s empty space. The broker’s rung back to say somebody will be round.'], [Brack, 'Four hundred, and an enemy. I’ve had worse weeks.']])
    if (!job) return n.job === 'tale-hull'
      ? told('That went badly', 'scene-witness', 'Everybody came back over the gap. The box is still in there.', [[Teller, 'They’ll walk. Give me an hour. Then you can go and be stupid again.']])
      : told('That went badly', 'scene-gate', 'You hid behind a dead freighter while Munoz put the fires out. They haven’t left.', [[Teller, 'Nobody’s dead. I checked twice, because it seemed unlikely.']])
    return told(n.won ? job.title : 'Not today', job.art, n.won && job.personal ? job.report : '',
      [[job.who, n.won ? job.thanks ?? thanks[job.id] : later[job.id] ?? 'It’ll keep. Probably.']])
  }

  // The mess: a few of them talking, then Brack. Only ever one conversation at a time.
  function mess() {
    const next = waiting(t)[0], who = next === 'supper' ? next : at.talk < 0 ? '' : String(at.talk)
    const chat = scene(who, t)
    // Between talks, the page is whoever's sat there next.
    const sat = next && next !== 'supper' ? Number(next) : -1, seat = view(sat, doing[sat] ?? '', lent(g))
    if (!chat) return page('decided', shot(image(sat < 0 || !seat ? 'mess' : seat, sat < 0 || !seat ? '' : seat.startsWith('who') ? 'sat close' : 'sat'), head('The mess') + cap(doing[sat] ?? 'Everybody’s said what they’ve got to say. There’s still washing up.', 'low'), 'big') +
      foot('', next ? btn('t-talk:' + next, 'Sit with ' + profiles[Number(next)].name, 'go') : btn('t-tab:jobs', 'See the jobs', 'go')))
    const reply = chat.replies[at.said]
    if (reply) return page('scene', strip([[Brack, reply.say], ...reply.back]) + foot('', btn('t-heard:' + topic(who, t) + '-' + at.said, 'Leave it there', 'go')))
    return page('scene', strip(chat.lines) + foot('', chat.replies.map((r, n) => btn('t-say:' + n, '“' + r.say + '”', 'reply')).join('')))
  }

  // The wall: a line for each job, and the rest of it if you ask.
  const row = (who: string, title: string, line: string, kind: string, pay: string, inside: string, picture: string, cls = '') =>
    `<details class="task ${cls}" name="job"><summary>${image(picture, 'slice')}${who}<span><b>${title}</b><em>${line}</em></span><small>${kind}</small><strong>${pay}</strong><i class="fold"></i></summary><div class="opened">${inside}</div></details>`
  function wall() {
    const list = jobs(g), next = chapters[t.mission + 1]
    const ahead = row(mug(Juno), next.title, next.gist, 'Story', '', `<div>${list.length ? '<p class="speech">“The other jobs won’t wait, Captain. They go when we do.”</p>' : ''}${btn('t-sail', 'Set a course', 'go')}</div>`, next.picture, 'story')
    return page('wall', `<h1 class="unseen">Jobs</h1><div class="list">${list.map((j) =>
      row(mug(j.who), j.title, j.gist ?? gist[j.id], j.enemies.length ? 'Ship fight' : 'Squad job', cr(payFor(t, j)), `${image(j.art)}<div><p class="speech">“${j.ask}”</p>${trick[j.id] ? `<p>${trick[j.id]}</p>` : ''}${j.joins === undefined ? '' : `<p>Do this and <b>${profiles[j.joins].name}</b> joins your squad.</p>`}${btn('t-go:' + j.id, 'Take the job', 'go')}</div>`, j.art)).join('') ||
      '<p class="none">Nothing on the wall. Somebody’s pinned up a drawing of the kettle.</p>'}
      ${ahead}</div>`)
  }

  // What somebody can do, in what they've got on or in something else.
  function sheet(id: number, gear = g.roster.members[id].gear, weapon = g.roster.members[id].weapon) {
    const members = g.roster.members.map((x, i) => (i === id ? { ...x, gear, weapon } : x)), d = stats({ ...g.roster, members }, id, false)
    const boon = t.keepsakes.includes(id) ? boons[id] ?? {} : {}
    return { Health: d.hp + (boon.health ?? 0), Move: d.speed + 1 + (boon.move ?? 0), Range: d.range + (boon.range ?? 0), Damage: d.power, Aim: d.accuracy + (boon.aim ?? 0) }
  }
  const thing = (n: number) => image('item-' + n)
  // What an item would change, and the button that changes it.
  function trying(id: number, n: number) {
    const m = g.roster.members[id], suit = equipment.gear.includes(n), has = m.owned.includes(n), now = sheet(id), then = suit ? sheet(id, n) : sheet(id, m.gear, n)
    const changes = (Object.keys(now) as (keyof typeof now)[]).filter((x) => now[x] !== then[x]).map((x) => `<span class="${then[x] > now[x] ? 'good' : 'bad'}">${x} ${now[x]} <i>→</i> ${then[x]}</span>`).join('')
    const slot = suit ? 'gear' : 'weapon', on = m[slot] === n
    const act = on ? n ? btn(slot + ':0', 'Take it off', 'plain') : '' : btn(slot + ':' + n, has ? 'Fit it' : 'Buy for ' + cr(kit[n].cost), 'go', !has && kit[n].cost > g.credits)
    return { changes: changes && `<p class="changes">${changes}</p>`, act }
  }

  // Last thing before a squad job: four of them at the airlock, and whoever else could come.
  function roster({ job, team, from }: Muster) {
    const id = team.includes(picked) ? picked : team[1], [slot, n = ''] = at.item.split('-')
    const stays = (i: number) => i === Brack || i === owner(job)
    const box = (i: number, kind: 'gear' | 'weapon') => {
      const worn = g.roster.members[i][kind], what = kind === 'gear' ? 'Suit' : 'Attachment'
      return `<button type="button" data-act="t-kit:${i}-${kind}" class="cell${i === id && slot === kind ? ' on' : ''}" aria-label="${called(i)}, ${what}: ${worn || kind === 'gear' ? kit[worn].name : 'none'}" title="${worn || kind === 'gear' ? kit[worn].name : what}">${worn || kind === 'gear' ? thing(worn) : '<b>+</b>'}</button>`
    }
    const cards = team.map((i) => `<article class="goer${i === id ? ' on' : ''}">${btn('t-pick:' + i, `<span class="unseen">${called(i)}</span>`, 'who')}${image(portrait(i), 'm' + i)}
      <div class="kits">${box(i, 'weapon')}${box(i, 'gear')}</div><span class="tagged">${called(i)}<small>${profiles[i].role}</small></span></article>`).join('')
    const bench = boarders(t).filter((i) => !team.includes(i)), can = available(g, job)
    const spare = () => `<h2>${stays(id) ? id === Brack ? 'The Captain always goes' : `It’s ${called(id)}’s job` : 'Swap ' + called(id) + ' for'}</h2><div class="bench">${bench.map((i) =>
      btn('t-swap:' + i, `${mug(i)}<span><b>${profiles[i].name}</b><small>${can.includes(i) ? profiles[i].role : 'In the sickbay'}</small></span>`, '', stays(id) || !can.includes(i))).join('')}</div>`
    const shelf = () => {
      const m = g.roster.members[id], kind = slot as 'gear' | 'weapon', looking = n === '' ? m[kind] : Number(n), { changes, act } = trying(id, looking)
      const items = equipment[kind].filter((x) => x || kind === 'gear')
      return `<div class="cells">${items.map((x) => `<button type="button" data-act="t-item:${kind}-${x}" class="cell${m[kind] === x ? ' worn' : ''}${looking === x ? ' on' : ''}" aria-pressed="${looking === x}" aria-label="${kit[x].name}" title="${kit[x].name}">${thing(x)}${m[kind] === x ? '<span class="tag">Fitted</span>' : m.owned.includes(x) ? '' : `<span class="tag price">${cr(kit[x].cost)}</span>`}</button>`).join('')}</div>
        <div class="trying" aria-live="polite">${looking || kind === 'gear' ? `<h2>${kit[looking].name}</h2>${changes || `<p>${looking ? plain(kit[looking].description) : 'It’s what everybody came in with'}</p>`}${act}` : `<h2>${called(id)}</h2><p class="speech">“${lockers[id].greeting}”</p>`}</div>${btn('t-pick:' + id, 'Done', 'plain')}`
    }
    return page('muster', `<header class="opener"><h1>Who’s going?</h1><p>${(sideJob(job) ?? chapter).title}</p><span class="purse"><b>${cr(g.credits)}</b></span></header>
      <div class="goers">${cards}</div><section class="drawer">${slot ? shelf() : spare()}</section>${foot('', btn('t-tab:' + from, 'Back', 'plain') + btn('t-go:' + job, 'Go', 'go'))}`, false)
  }

  // A locker: what they're wearing, what they own, and what's for sale.
  function locker() {
    const id = boarders(t).includes(picked) ? picked : Brack
    const m = g.roster.members[id], p = profiles[id], going = party(g), l = lockers[id], earned = t.keepsakes.includes(id)
    const gun = image('item-gun' + id), keep = image('item-keep' + id)
    const cell = (key: string, picture: string, label: string, cls = '', tag = '') =>
      `<button type="button" data-act="t-item:${key}" class="cell ${cls}${at.item === key ? ' on' : ''}" aria-pressed="${at.item === key}" aria-label="${label}" title="${label}">${picture}${tag}</button>`
    const slot = (name: string, inside: string) => `<div class="slot">${inside}<small>${name}</small></div>`
    const stock = kit.map((_, n) => n)
    const owned = stock.filter((n) => m.owned.includes(n)), sale = stock.filter((n) => !m.owned.includes(n))
    const worn = (n: number) => m.gear === n || (n > 0 && m.weapon === n)
    const shelf = (list: number[]) => list.map((n) => cell(String(n), thing(n), kit[n].name, worn(n) ? 'worn' : '',
      worn(n) ? '<span class="tag">Fitted</span>' : m.owned.includes(n) ? '<span class="tag yours">Yours</span>' : `<span class="tag price">${cr(kit[n].cost)}</span>`)).join('')

    const n = /^\d$/.test(at.item) && kit[Number(at.item)] ? Number(at.item) : -1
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
      ? btn(act, `<b>${title}</b><span>${plain(effect)}</span><small>${foot}</small>`, 'skill pick') : `<div class="skill"><b>${title}</b><span>${plain(effect)}</span><small>${foot}</small></div>`
    const tiers = m.path.map((key) => { const [title, effect] = talentInfo(id, key); return skill(title, effect, 'Learned') }).join('') +
      (m.path.length > 2 ? '' : unpicked(g, id)
        ? choices(m.path, m.path.length).map((key, i) => { const [title, effect] = talentInfo(id, key); return skill(title, effect, 'Learn this one', 'train:' + i) }).join('')
        : `<div class="skill locked"><b>Next skill</b><span>${m.xp} of ${ranks[m.path.length + 1].xp} experience</span></div>`)
    const ace = m.rank > 1 ? skill(signatures[id].name, signatures[id].detail.replaceAll('Ranger', 'Coyote'), m.xp >= 260 ? 'Twice a job' : 'Once a job') : ''
    const place = id === Brack ? 'Always goes across' : recovery(g, id) ? 'In the sickbay. Back after one job' : going.includes(id) ? 'Going across' : ''
    const swaps = place ? `<p>${place}.</p>` : `<p>Staying aboard. Send across instead of</p><div class="swaps">${[...g.roster.slots, t.fourth].filter((i) => i > 0).map((i) => btn('t-team:' + i, profiles[i].name, 'plain')).join('')}</div>`
    const aim = (v: number) => (v < 0 ? '−' : '+') + Math.abs(v)

    return page('lockers', `<div class="people">${boarders(t).map((i) => btn('t-pick:' + i, `${mug(i)}<b>${profiles[i].name}</b>${unpicked(g, i) ? '<i title="Can learn something"></i>' : ''}`, i === id ? 'on' : '')).join('')}</div>` +
      `<section class="doll">${shot(image(portrait(id), 'm' + id), head(called(id)))}
        <div class="slots">${slot('Weapon', cell('gun', gun, weapons[id].name))}${slot('Attachment', m.weapon ? cell(String(m.weapon), thing(m.weapon), kit[m.weapon].name) : '<span class="cell empty"></span>')}${slot('Suit', cell(String(m.gear), thing(m.gear), kit[m.gear].name))}${slot('Personal', cell('keep', keep, l.keep[0], earned ? '' : 'dim'))}</div>
        <div class="sheeted fitness"><dl>${Object.entries(sheet(id)).map(([k, v]) => `<div><dt>${k}</dt><dd>${k === 'Aim' ? aim(v) : v}</dd></div>`).join('')}</dl>${m.injury ? `<p class="bad">${injuries[m.injury].join('. ')} until the next job’s done.</p>` : ''}${swaps}</div></section>
      <section class="stash"><h2>In the locker, and for sale</h2><div class="cells">${shelf([...owned, ...sale])}</div>
        <div aria-live="polite">${detail()}</div>
        <h2>Skills${m.path.length ? btn('retrain', 'Unlearn them', 'plain') : ''}</h2><div class="skills">${tiers}${ace}</div></section>`)
  }
  function workshop() {
    const need = maxHull(g) - g.hull, can = Math.min(need, Math.floor(g.credits / 3))
    return page('workshop', `<section class="shot window">${head('Workshop')}${says((at.fitted ? fittedLine[at.fitted] : need > 40 ? 'She’s got holes in her, Captain. I’ve put a mattress in one. It isn’t a good mattress.' : need ? 'Mind the floor. Some of it’s new. Some of it isn’t floor.' : 'Nothing’s falling off. I don’t like it. It’s never nothing.') + '<em>Sara Munoz, from the pipe</em>')}</section>
      <div class="drawers"><section class="sheeted hull"><div><small>Hull</small><h2>${g.hull} of ${maxHull(g)}</h2><div class="gauge"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div><p>It’s 3 CR a point, and she stops when the money does.</p></div>${btn('t-fix', need ? can ? 'Patch ' + can + ' · ' + cr(can * 3) : 'Can’t afford a plate' : 'Nothing to patch', 'go', !can)}</section>
      ${(Object.keys(upgrades) as Upgrade[]).map((k) => {
        const max = g.level[k] >= top, price = refit(g, k)
        return `<section class="sheeted"><div><small>Now ${effects[k](g)}</small><h2>${parts[k][0]}</h2><p>${parts[k][1]}</p><span class="studs" role="img" aria-label="${g.level[k]} of ${top} fitted">${Array.from({ length: top }, (_, i) => `<i class="${i < g.level[k] ? 'on' : ''}"></i>`).join('')}</span></div>${btn('t-fit:' + k, max ? 'That’s all she’ll take' : cr(price), 'go', max || price > g.credits)}</section>`
      }).join('')}</div>`)
  }
  // Everybody who was in it, and the way back to the start.
  function end() {
    const all = boarders(t)
    return page('fin', shot(image('cover'), head('The end') + cap(`Thirty-five went in. ${t.lost.length ? ['', 'Thirty-four', 'Thirty-three', 'Thirty-two'][t.lost.length] : 'Thirty-five'} came out.`, 'low'), 'big') +
      `<div class="cast">${[...all, Sira, Juno].map((i) => `<figure class="${t.lost.includes(i) ? 'gone' : ''}">${mug(i)}<figcaption>${profiles[i].name}</figcaption></figure>`).join('')}</div>` +
      foot('', btn('t-again', 'Read the ending again', 'plain') + btn('titleScreen', 'Back to the start', 'go')), false)
  }
  if (t.news) return news()
  if (t.mission === last && t.step === 'home') return end()
  if (ringing(t) || (at.call && briefs[t.mission])) return briefPage(briefs[t.mission], chapter.title, art, btn('t-brief', at.call ? 'Back to the table' : 'Take the job'))
  if (at.muster) return roster(at.muster)
  if (at.tab === 'map') return page('starmap', starmap(g, at.item, { btn, image, mug, price: cr, gist: (j) => j.gist ?? gist[j.id], trick: (id) => [trick[id] ?? '', sideJob(id)?.joins === undefined ? '' : `<b>${profiles[sideJob(id)!.joins!].name}</b> joins your squad.`].join(' ').trim(), home }))
  if (at.tab === 'lockers') return locker()
  if (at.tab === 'workshop') return workshop()
  if (t.step === 'table') return table()
  if (t.step === 'breach') return breach()
  if (t.step === 'offer') return chapter.hard ? hard() : box()
  return at.tab === 'jobs' ? wall() : mess()
}
const parts: Record<Upgrade, [string, string]> = {
  armor: ['More plate', '+30 hull. It’s off three different navies and a hotel.'],
  guns: ['Faster loaders', 'Guns load 15% faster. Munoz says don’t ask what was in the way before.'],
  shield: ['Another shield coil', '+1 shield. It runs off the kettle’s circuit. You can’t have both.'],
}
// What Munoz says when you've just paid for something.
const fittedLine: Record<Upgrade | 'hull', string> = {
  hull: 'That’s the holes shut. I want the mattress back.',
  armor: 'Thicker now. One plate still says “Pool this way”.',
  guns: 'She loads quicker. Nobody stand behind her.',
  shield: 'Coil’s in. No more tea, Captain.',
}
// What each of them is for, said once, at the first council.
const post: Record<number, string> = { 0: 'you', 4: 'scout', 6: 'sapper' }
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
const gist: Record<string, string> = {
  'tale-scrap': 'Cut a stolen freighter loose from Moth’s old crew.',
  'tale-toll': 'Clear two raiders off the lane into Halfway.',
  'tale-notice': 'Two ships have come for the box. There’s a bounty on both.',
  'tale-ward': 'Fetch a book from a hospital that’s still open.',
  'tale-haul': 'Get a power cell out of an old hulk.',
}
const thanks: Record<string, string> = {
  'tale-scrap': 'They used to make me go first through every door. I waved at them. Was that all right?',
  'tale-toll': 'My cousin says you’re family now. I’d keep that quiet, or he’ll want a loan.',
  'tale-notice': 'That’s two. I’ve told Halfway to keep the poster up, in case the broker’s got a third.',
  'tale-ward': 'Number four hundred and seven was a private with a broken wrist. She was discharged. I had only forgotten to write it down.',
  'tale-haul': 'It fizzes if you shake it. I’ve stopped shaking it.',
}
const unpicked = (g: Campaign, id: number) => Math.min(3, g.roster.members[id].rank) > g.roster.members[id].path.length
