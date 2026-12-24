import { maxHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { ransom } from './conduct.ts'
import { doing, folk, lockers, quip, suppered, supper, supperReplies, talk, talkers, type Line, type Reply } from './mess.ts'
import { equipment, kit, profiles, ranks, recovery, stats } from './roster.ts'
import { boarders, effects, jobs, offer, party, plans, refit, sideJob, top, type Job } from './tale.ts'
import { choices, injuries, talentInfo } from './training.ts'
import { signatures } from './signature.ts'

// The new campaign's screens. Each one is a comic page, and the same nav runs across the top.
export type Tab = '' | 'jobs' | 'lockers' | 'workshop'
export type Place = { tab: Tab; talk: number; beat: number; said: number }
type Tools = {
  btn: (action: string, label: string, cls?: string, disabled?: boolean) => string
  art: (name: string) => string
  gear: string
}
// One frame of a page. The balloon belongs to whoever's face is in it.
type Shot = { art?: string; who?: number; says?: string; note?: string; cls?: string }
export const start = (): Place => ({ tab: '', talk: -1, beat: 0, said: -1 })
const cr = (n: number) => n.toLocaleString('en-GB') + ' CR'
const Brack = 0, Teller = 2, Grist = 3, Sira = 4, Juno = 9
const called = (id: number) => (id ? profiles[id].name : 'Captain Brack')
// How many frames of a scene go on a page before it's turned.
const spread = 3

export function aboard(g: Campaign, at: Place, picked: number, { btn, art, gear }: Tools) {
  const t = g.tale!
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="">`
  const mug = (id: number) => image('who' + id, 'mug m' + id)
  const cap = (text: string, cls = '') => `<p class="note ${cls}">${text}</p>`
  const says = (text: string, cls = '') => `<p class="says ${cls}">${text}</p>`
  const head = (text: string) => `<h1 class="head">${text}</h1>`
  const shot = (picture: string, inside: string, cls = '') => `<section class="shot ${cls}">${picture}${inside}</section>`
  const scenery = (name: string, inside: string, cls = '') => shot(image(name), inside, 'big ' + cls)
  const panel = (s: Shot) => shot(s.art ? image(s.art) : image('who' + s.who, 'm' + s.who),
    `<div class="words">${s.says ? says(s.says) : ''}${s.note ? cap(s.note) : ''}</div>${s.who === undefined ? '' : `<span class="tagged">${called(s.who)}</span>`}`, s.cls)

  const spoken = (id: number) => t.heard.some((h) => h.split('-')[0] === String(id))
  const home = { table: 'The table', breach: 'The wreck', offer: 'The box', home: 'The mess' }[t.step]
  const nav = () => {
    const news: Record<Tab, boolean> = {
      '': t.step === 'home' && talkers.some((i) => !spoken(i)),
      jobs: jobs(g).some((j) => j.id !== 'tale-haul'),
      lockers: boarders.some((i) => unpicked(g, i)),
      workshop: g.hull < maxHull(g),
    }
    const tabs: [Tab, string][] = [['', home], ['jobs', 'Jobs'], ['lockers', 'Lockers'], ['workshop', 'Workshop']]
    return `<nav class="runners" aria-label="Aboard"><strong>Kestrel 9</strong>${tabs.filter(([tab]) => tab !== 'jobs' || t.step === 'home')
      .map(([tab, label]) => btn('t-tab:' + tab, label + (news[tab] && at.tab !== tab ? '<i title="Something new"></i>' : ''), at.tab === tab ? 'on' : '')).join('')}
      <span class="purse">Day ${g.day} <b>${cr(g.credits)}</b></span>${btn('settings', gear + '<span class="unseen">Settings</span>', 'cog')}</nav>`
  }
  const page = (cls: string, body: string, bar = true) => `<main class="aboard ${cls}">${bar ? nav() : ''}${body}</main>`
  const minds = ([who, line]: [number, string]) => `<p class="minds">${mug(who)}<span><small>${profiles[who].name} minds</small>“${line}”</span></p>`

  // The council: who's round the table, and two ways of doing it. Three, if you count his.
  function table() {
    if (t.plan) {
      const p = plans[t.plan]
      return page('decided', scenery('scene-convoy', head(p.title) + cap(p.after, 'low')) + panel({ who: p.who, says: p.line }) +
        `<section class="sheeted"><small>What it does</small><p>${p.gain}.</p><small>What it costs</small><p>${p.cost}.</p>
        ${btn('t-go:tale-ambush', 'Take her in', 'go')}${btn('t-plan:', 'Back to the table', 'plain')}</section>`)
    }
    return page('moot', scenery('mess', head('Ship’s council') +
      cap('There’s a dead convoy in the Shattered Reach, and a flagship with her back broken. Somebody who won’t give a name will pay a thousand credits for her black box. They’ve paid for the fuel up front. Nobody pays for the fuel up front.', 'under')) +
      panel({ who: Juno, says: 'Two Synth scavengers got here first, Captain. They’re cutting her up for parts.' }) +
      `<div class="ideas">${['cold', 'drum', 'plain'].map((id) => {
        const p = plans[id], own = id === 'plain'
        return `<article class="sheeted idea"><p class="poster">${mug(p.who)}<span><small>${called(p.who)}</small><b>${p.title}</b></span></p><p class="speech">“${p.line}”</p>
          <p><b class="good">${own ? 'No help' : p.gain}.</b> <b class="bad">${own ? 'No bill' : p.cost}.</b></p>${minds(p.minds)}
          ${btn('t-plan:' + id, own ? 'Do it your way' : 'Go with ' + profiles[p.who].name, own ? 'plain' : 'go')}</article>`
      }).join('')}</div>`)
  }
  function breach() {
    return page('decided', scenery('scene-witness', head('The flagship') + cap('The scavengers are in bits. She isn’t much better. Something’s broken her in half, and the halves are hanging on by the wiring.', 'low')) +
      panel({ who: Brack, says: 'The black box is in the front half, up the stairs. In, box, out. Don’t lick anything.' }) +
      `<section class="sheeted"><small>Mind the spin</small><p>The gravity goes every second round. Everybody moves <b>2 tiles further</b> and loses <b>15 aim</b>, and that includes them. You get a round’s warning.</p>
      <small>Going across</small><div class="crewed">${party(g, 'tale-hull').map((i) => `<span>${mug(i)}<b>${profiles[i].name}</b></span>`).join('')}</div>
      ${btn('t-go:tale-hull', 'Take the squad across', 'go')}${btn('t-tab:lockers', 'Look at the lockers first', 'plain')}</section>`)
  }
  function box() {
    return page('offer', scenery('scene-prisoners', head('Unread, please') +
      cap('The vault was locked from the inside. The crew were in the corridor in front of it, and something had reached in through the hull for them. No burns. No blast. Teller looked twice.', 'under') +
      cap('Now the broker’s on the line. There’s no picture. “I’ll take it unread, Captain. That’s rather the point of it.”', 'low')) +
      panel({ who: Juno, says: 'I can have it open in ten minutes. I’m only saying.' }) +
      `<div class="ideas">${(['sold', 'opened'] as const).map((id) => `<article class="sheeted choice"><h2>${offer[id].label}</h2><p>${offer[id].detail}</p><ul>${offer[id].terms.map((x) => '<li>' + x + '</li>').join('')}</ul>${btn('t-box:' + id, id === 'sold' ? 'Send it over' : 'Give it to Juno', 'go')}</article>`).join('')}</div>`, false)
  }

  // What happened, told as things that happened to people, with the sums in one corner.
  function news() {
    const n = t.news!, job = sideJob(n.job), sold = t.box === 'sold'
    const sums = `<section class="sheeted sums"><h2>What it cost</h2>
      <p><b>The ship.</b> Hull ${n.hull} of ${maxHull(g)}. ${n.job === 'offer' && sold ? 'There’s Synth plate over the worst of it. It doesn’t match. Nothing does.' : n.hull < maxHull(g) ? 'Munoz’s got a list. It’s on the back of another list.' : 'Not a scratch. Munoz’s gone to look for one.'}</p>
      ${n.hurt.map((i) => `<p><b>${profiles[i].name}</b> took a bad one. ${i ? 'Back after one job.' : 'Says he’s fine. He’s not fine, but he’s coming.'}</p>`).join('')}
      ${n.prisoners ? `<p><b>Prisoners.</b> ${n.prisoners}, handed in at Halfway for ${cr(n.prisoners * ransom)}.</p>` : ''}
      <p><b>Paid.</b> ${n.won ? `${cr(n.pay)}, less ${cr(n.wages)} in wages.` : 'Nothing.'}</p>
      ${btn('t-news', n.won || job ? 'Back to the mess' : 'Have another go', 'go')}</section>`
    const told = (title: string, picture: string, text: string, shots: Shot[]) =>
      page('after n' + shots.length, scenery(picture, head(title) + cap(text, 'low')) + shots.map(panel).join('') + sums, false)
    if (n.job === 'offer') return sold
      ? told('Paid in full', 'scene-seal', 'A shuttle with no markings came for it. The man who signed had very clean gloves.', [
          { who: Juno, says: 'They paid us not to look. So I looked at the paperwork, Captain. There isn’t any.' },
          { art: 'scene-auction', note: 'Munoz had the plate on before the shuttle was out of sight. She didn’t ask where it came from, and she told you that she hadn’t asked.' },
          { who: Brack, says: 'It’s a box. We’ve all got rent.' },
        ])
      : told('Forty seconds', 'scene-relay', 'The first thirty-eight are a man reading out cargo weights. Then he says, “That’s odd. It’s gone quiet.”', [
          { who: Juno, says: 'There’s a position on it. It’s empty space. All three navies keep losing scouts there, and not one of them’s told the others.' },
          { art: 'scene-bounty', note: 'The broker rang back. He was very polite. He said it was a shame, and that somebody would be round.' },
          { who: Brack, says: 'So that’s us not getting paid.' },
        ])
    if (!job) return n.job === 'tale-hull'
      ? told('That went badly', 'scene-witness', 'You got back over the gap with everybody you went with, which is the only thing that went right. The box is still in there.',
          [{ who: Teller, says: 'They’ll walk. Give me an hour. Then you can go and be stupid again.' }])
      : told('That went badly', 'scene-gate', 'You broke off and hid behind a dead freighter while Munoz put the fires out. They haven’t left. Neither has the convoy.',
          [{ who: Teller, says: 'Nobody’s dead. I checked twice, because it seemed unlikely.' }])
    return told(n.won ? job.title : 'Not today', job.art, n.won ? job.report : 'You came home without it. The job’s still on the wall if you want it.',
      [{ who: job.who, says: n.won ? thanks[job.id] : 'It’ll keep. Probably.' }])
  }

  // A scene is inked a frame at a time, three to a page. Then Brack gets to say something.
  function strip(lines: Line[], replies: Reply[], done: string) {
    const reply = replies[at.said], beat = Math.min(at.beat, lines.length - 1), last = beat === lines.length - 1
    const from = beat - (beat % spread)
    const shots: Shot[] = reply
      ? [{ who: Brack, says: reply.say }, ...reply.back]
      : lines.slice(from, from + spread).map((l, i, all) => ({ ...l, who: l.art ? undefined : l.who, cls: i % 2 && all[i - 1].who === l.who ? 'near' : '' }))
    const shown = reply ? shots.length : beat - from + 1
    const close = (label: string, cls: string) => btn('t-heard:' + done + (reply ? '-' + at.said : ''), label, cls)
    return page('scene', `<div class="spread n${shots.length}${shots[0].art ? ' wide' : ''}">${shots.map((s, i) =>
      i < shown ? panel({ ...s, cls: (s.cls ?? '') + (i === shown - 1 && !reply ? ' fresh' : '') }) : '<section class="shot uninked"></section>').join('')}</div>
      <div class="answers" aria-live="polite">${reply ? close('Leave it there', 'go')
        : last ? '<small>Captain Brack</small>' + replies.map((r, n) => btn('t-say:' + n, '“' + r.say + '”', 'reply')).join('')
        : btn('t-next', 'Next', 'go') + (done === 'supper' ? close('Skip', 'plain') : '')}</div>`, false)
  }
  function mess() {
    if (!suppered(t.heard)) return strip(supper(t.box), supperReplies(t.box), 'supper')
    const chat = talk(at.talk, t.box)
    if (chat) return strip(chat.lines, chat.replies, String(at.talk))
    const sold = t.box === 'sold', wall = jobs(g)
    return page('mess', scenery('mess', head('Two days out of the Reach') +
      cap(sold ? 'There’s money in the tin and a bottle on the table. Juno isn’t having any.' : 'There’s no money in the tin. There’s a recorder on the table, and everybody walks round it.', 'under') +
      says((sold ? 'I’m buying! Well, the Captain’s buying. I’m carrying it.' : 'There are two ships behind us. They’re trying to look like they’re going somewhere else.') + `<em>${profiles[Sira].name}</em>`)) +
      `<div class="seats">${doing(t).map(([who, text]) => {
        const wants = talkers.includes(who) && !spoken(who), job = wall.some((j) => j.who === who)
        const inner = shot(image('who' + who, 'm' + who), `${wants ? '<span class="stamp">Talk</span>' : job ? '<span class="stamp task">Has a job</span>' : ''}${cap(`<b>${profiles[who].name}.</b> ${text}`, 'low')}`)
        return wants ? btn('t-talk:' + who, inner, 'seat') : job ? btn('t-tab:jobs', inner, 'seat') : `<div class="seat">${inner}</div>`
      }).join('')}</div>` + next())
  }
  const next = () => `<section class="sheeted next"><small>Next story mission · 2 of 12</small><h2>Aftermath at Redline-9</h2>
    <p>Somebody’s calling on an old Directorate code. It’ll keep until you’re ready. The jobs won’t.</p><p class="sample">The sample stops here. Mission 2 isn’t built yet.</p></section>`

  function card(j: Job) {
    return `<article class="sheeted task ${j.personal ? 'personal' : j.id === 'tale-notice' ? 'because' : ''}">${shot(image(j.art), `<span class="kind">${j.kind}</span>`)}
      <p class="poster">${mug(j.who)}<span><small>${profiles[j.who].name} · ${j.enemies.length ? 'Ship fight' : 'Squad job'}</small><b>${j.title}</b></span><strong>${cr(j.reward)}</strong></p>
      <p class="speech">“${j.ask}”</p><p><small>The job</small>${j.briefing}</p><p><small>What’s in it</small>${j.gain}</p>${minds(j.minds)}
      ${btn('t-go:' + j.id, 'Take the job', 'go')}</article>`
  }
  function wall() {
    const list = jobs(g)
    return page('wall', `<h1 class="unseen">Jobs</h1><div class="cards">${list.map(card).join('') || '<article class="sheeted none"><h2>Nothing on the wall</h2><p>You’ve done the lot. Somebody’s pinned up a drawing of the kettle.</p></article>'}</div>` + next())
  }

  function locker() {
    const id = boarders.includes(picked) ? picked : Brack
    const m = g.roster.members[id], p = profiles[id], data = stats(g.roster, id, false), going = party(g), l = lockers[id]
    const earned = t.keepsakes.includes(id)
    const item = (n: number, slot: 'gear' | 'weapon') => {
      const k = kit[n], on = m[slot] === n, owned = m.owned.includes(n)
      return btn(slot + ':' + n, `<strong>${n ? k.name : slot === 'gear' ? 'Old suit' : 'As issued'}</strong><span>${n ? k.description : 'It’s what you came in with'}</span><small>${on ? 'Fitted' : owned ? 'Fit it' : cr(k.cost)}</small>`,
        'ware' + (on ? ' on' : ''), !on && !owned && k.cost > g.credits)
    }
    const tiers = [0, 1, 2].filter((n) => n <= m.path.length).map((n) => {
      const open = m.path.length === n && m.rank > n, chosen = m.path[n]
      if (chosen) {
        const [title, effect] = talentInfo(id, chosen)
        return `<div class="ware on"><strong>${title}</strong><span>${effect}</span><small>Learned</small></div>`
      }
      if (!open) return `<p class="later">${m.xp} experience. The next one comes at ${ranks[n + 1].xp}.</p>`
      return choices(m.path, n).map((key, i) => {
        const [title, effect] = talentInfo(id, key)
        return btn('train:' + i, `<strong>${title}</strong><span>${effect}</span><small>Learn this one</small>`, 'ware pick')
      }).join('')
    }).join('')
    const signature = signatures[id]
    // Whatever they were bought last, if they're still wearing it.
    const latest = m.owned.at(-1)!, remark = latest && (m.gear === latest || m.weapon === latest) ? quip(id, latest) : l.greeting
    const sheet = [['Health', data.hp + (id === Grist && earned ? 3 : 0)], ['Move', data.speed + 1], ['Range', data.range], ['Damage', data.power], ['Aim', (data.accuracy < 0 ? '−' : '+') + Math.abs(data.accuracy)]]
    return page('lockers', `<div class="people">${boarders.map((i) => btn('t-pick:' + i, `${mug(i)}<span><b>${profiles[i].name}</b><small>${going.includes(i) ? 'Going across' : i && recovery(g, i) ? 'In the sickbay' : 'Staying aboard'}</small></span>${unpicked(g, i) ? '<i title="Can learn something"></i>' : ''}`, i === id ? 'on' : '')).join('')}</div>` +
      shot(image('who' + id, 'm' + id), head(called(id)) + cap(`<b>${folk[p.origin]}. ${p.role}.</b> ${l.past}`, 'under') +
        `<div class="sheeted fitness"><dl>${sheet.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${m.injury ? `<p class="bad">${injuries[m.injury].join('. ')} until the next job’s done.</p>` : ''}
        ${id === Brack ? '<p>Always goes across. You’ve tried telling him.</p>' : recovery(g, id) ? '<p class="bad">In the sickbay. Back after one job.</p>' : going.includes(id) ? '<p>Going across with you.</p>'
          : '<div class="swaps"><small>Send across instead of</small>' + [...g.roster.slots, t.fourth].filter((i) => i > 0).map((i) => btn('t-team:' + i, profiles[i].name, 'plain')).join('') + '</div>'}</div>`, 'tall') +
      `<div class="drawers"><div class="remark" aria-live="polite">${says(remark)}</div>
      <section class="sheeted"><small>Gear · costs money</small><div class="racks">${equipment.gear.map((n) => item(n, 'gear')).join('')}${equipment.weapon.map((n) => item(n, 'weapon')).join('')}</div></section>
      <section class="sheeted"><small>Skills · come from experience</small><div class="racks">${tiers}</div>
        <p>${p.skill}${m.rank > 1 ? ` Once a job, <b>${signature.name}</b>. ${signature.detail.replaceAll('Ranger', 'Coyote')}.` : ''} ${m.path.length ? btn('retrain', 'Unlearn it all', 'plain') : ''}</p></section>
      <section class="sheeted dark${earned ? ' earned' : ''}"><small>${earned ? 'Earned' : 'Not for sale'}</small><h2>${l.keep[0]}</h2><p>${earned ? l.keep[2] : l.keep[1]}</p></section></div>`)
  }
  function workshop() {
    const need = maxHull(g) - g.hull, can = Math.min(need, Math.floor(g.credits / 3))
    return page('workshop', `<section class="shot window">${head('Workshop')}${says((need > 40 ? 'She’s got holes in her, Captain. I’ve put a mattress in one. It isn’t a good mattress.' : need ? 'Mind the floor. Some of it’s new. Some of it isn’t floor.' : 'Nothing’s falling off. I don’t like it. It’s never nothing.') + '<em>Sara Munoz, from the pipe</em>')}</section>
      <div class="drawers"><section class="sheeted hull"><div><small>Hull</small><h2>${g.hull} of ${maxHull(g)}</h2><div class="gauge"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div><p>It’s 3 CR a point, and she stops when the money does.</p></div>${btn('t-fix', need ? can ? 'Patch ' + can + ' · ' + cr(can * 3) : 'Can’t afford a plate' : 'Nothing to patch', 'go', !can)}</section>
      ${(Object.keys(upgrades) as Upgrade[]).map((k) => {
        const max = g.level[k] >= top, price = refit(g, k)
        return `<section class="sheeted"><div><small>Now ${effects[k](g)}</small><h2>${parts[k][0]}</h2><p>${parts[k][1]}</p><span class="studs" role="img" aria-label="${g.level[k]} of ${top} fitted">${Array.from({ length: top }, (_, i) => `<i class="${i < g.level[k] ? 'on' : ''}"></i>`).join('')}</span></div>${btn('t-fit:' + k, max ? 'That’s all she’ll take' : cr(price), 'go', max || price > g.credits)}</section>`
      }).join('')}</div>`)
  }
  if (t.news) return news()
  if (at.tab === 'lockers') return locker()
  if (at.tab === 'workshop') return workshop()
  if (t.step === 'table') return table()
  if (t.step === 'breach') return breach()
  if (t.step === 'offer') return box()
  return at.tab === 'jobs' ? wall() : mess()
}
const parts: Record<Upgrade, [string, string]> = {
  armor: ['More plate', '+30 hull. It’s off three different navies and a hotel.'],
  guns: ['Faster loaders', 'Guns load 15% faster. Munoz says don’t ask what was in the way before.'],
  shield: ['Another shield coil', '+1 shield. It runs off the kettle’s circuit. You can’t have both.'],
}
const thanks: Record<string, string> = {
  'tale-scrap': 'They used to make me go first through every door. I waved at them. Was that all right?',
  'tale-toll': 'My cousin says you’re family now. I’d keep that quiet, or he’ll want a loan.',
  'tale-notice': 'That’s two. I’ve told Halfway to keep the poster up, in case the broker’s got a third.',
  'tale-ward': 'Number four hundred and seven was a private with a broken wrist. She was discharged. I had only forgotten to write it down.',
  'tale-haul': 'It fizzes if you shake it. I’ve stopped shaking it.',
}
const unpicked = (g: Campaign, id: number) => Math.min(3, g.roster.members[id].rank) > g.roster.members[id].path.length
