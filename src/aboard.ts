import { maxHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { about, folk, lockers, supper, supperEnd, supperReplies, talk, talkers } from './mess.ts'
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
  signature?: string
}
export const start = (): Place => ({ tab: '', talk: -1, beat: 0, said: -1 })
const cr = (n: number) => n.toLocaleString('en-GB') + ' CR'

export function aboard(g: Campaign, at: Place, picked: number, { btn, art, gear }: Tools) {
  const t = g.tale!
  const frame = (picture: string, inside: string, cls = '') =>
    `<section class="shot ${cls}"><img src="${picture.endsWith('.webp') ? picture : art(picture)}" alt="">${inside}</section>`
  const cap = (text: string, cls = '') => `<p class="note ${cls}">${text}</p>`
  const says = (text: string, cls = '') => `<p class="says ${cls}">${text}</p>`
  const name = (id: number) => `<span class="tagged">${id ? profiles[id].name : 'Captain Brack'}</span>`
  const face = (id: number, inside = '', cls = '') => frame('who' + id, inside + name(id), 'face ' + cls)
  const mug = (id: number) => `<img class="mug" src="${art('who' + id)}" alt="">`
  const home = { table: 'The table', breach: 'The wreck', offer: 'The box', home: 'The mess' }[t.step]
  const skills = boarders.some((i) => unpicked(g, i))
  const nav = () => `<nav class="runners" aria-label="Aboard"><strong>Kestrel 9</strong>${([['', home], ['jobs', 'Jobs'], ['lockers', 'Lockers'], ['workshop', 'Workshop']] as [Tab, string][])
    .filter(([tab]) => tab !== 'jobs' || t.step === 'home')
    .map(([tab, label]) => btn('t-tab:' + tab, label + ((tab === 'lockers' && skills) || (tab === 'jobs' && jobs(g).length) ? '<i></i>' : ''), at.tab === tab ? 'on' : '')).join('')}
    <span class="purse">Day ${g.day} <b>${cr(g.credits)}</b></span>${btn('settings', gear, 'cog')}</nav>`
  const page = (cls: string, body: string, bar = true) => `<main class="aboard ${cls}">${bar ? nav() : ''}<div class="leaf">${body}</div></main>`
  const crew = (job = '') => `<div class="crewed"><small>Going across</small>${party(g, job).map((i) => `<span>${mug(i)}<b>${profiles[i].name}</b></span>`).join('')}</div>`

  function table() {
    const [lead, ...rest] = ['cold', 'drum', 'plain']
    if (t.plan) {
      const p = plans[t.plan]
      return page('decided', frame('scene-convoy', `<h1 class="head">${p.title}</h1>${cap(p.after, 'low')}`, 'big') +
        `<div class="stack">${face(p.who, says(p.line))}<div class="sheeted"><small>What it does</small><p>${p.gain}.</p><small>What it costs</small><p>${p.cost}.</p>
        ${btn('t-go:tale-ambush', 'Take her in', 'go')}${btn('t-plan:', 'Back to the table', 'plain')}</div></div>`)
    }
    return page('table', frame('/council.webp', `<h1 class="head">The Shattered Reach</h1>
      ${cap('A dead convoy, and a flagship with her back broken. Somebody who won’t give a name will pay a thousand credits for her black box. They’ve paid for the fuel up front. Nobody pays for the fuel up front.')}`, 'big') +
      face(9, says('Two Synth scavengers got here first, Captain. They’ve stopped talking to their own side, and they’re cutting her up for parts.')) +
      [lead, ...rest].map((id) => {
        const p = plans[id]
        return `<article class="idea">${frame('who' + p.who, name(p.who), 'face')}<div class="sheeted"><h2>${p.title}</h2><p class="speech">“${p.line}”</p>
          <p><b class="good">${p.gain === 'Nothing' ? 'No help' : p.gain}.</b> <b class="bad">${p.cost === 'Nothing' ? 'No bill' : p.cost}.</b></p>
          <p class="minds">${mug(p.minds[0])}<span><small>${profiles[p.minds[0]].name}</small>“${p.minds[1]}”</span></p>
          ${btn('t-plan:' + id, id === 'plain' ? 'Do it your way' : 'Go with ' + profiles[p.who].name, 'go')}</div></article>`
      }).join(''))
  }
  function breach() {
    return page('breach', frame('scene-witness', `<h1 class="head">The flagship</h1>${cap('The scavengers are in bits. She isn’t much better. Something’s broken her in half, and the halves are hanging on by the wiring.', 'low')}`, 'big') +
      `<div class="stack">${face(0, says('Black box is in the front half, up the stairs. In, box, out. Don’t lick anything.'))}
      <div class="sheeted"><small>Mind the spin</small><p>Every second round the gravity goes. Everybody, theirs too, moves <b>2 tiles further</b> and loses <b>15 aim</b>. You get a round’s warning.</p>
      ${crew('tale-hull')}${btn('t-go:tale-hull', 'Take the squad across', 'go')}${btn('t-tab:lockers', 'Look at the lockers first', 'plain')}</div></div>`)
  }
  function box() {
    return page('offer', frame('scene-prisoners', `<h1 class="head">Unread, please</h1>
      ${cap('The vault was locked from the inside. The crew were in the corridor in front of it, and they’d been torn apart from outside the hull. No burns. No blast. No heat. Teller looked twice.')}
      ${cap('Now the broker’s on the line. There’s no picture. “I’ll take it unread, Captain. That’s rather the point of it.”', 'low')}`, 'big') +
      face(9, says('I can have it open in ten minutes. I’m only saying.')) +
      (['sold', 'opened'] as const).map((id) => `<article class="sheeted choice"><h2>${offer[id].label}</h2><p>${offer[id].detail}</p><ul>${offer[id].terms.map((x) => '<li>' + x + '</li>').join('')}</ul>${btn('t-box:' + id, id === 'sold' ? 'Send it over' : 'Give it to Juno', 'go')}</article>`).join(''), false)
  }
  // What happened, told as things that happened to people, with the sums in one corner.
  function news() {
    const n = t.news!, job = sideJob(n.job)
    const cost = `<div class="sheeted sums"><h2>What it came to</h2>
      <p><b>The ship.</b> Hull ${n.hull} of ${maxHull(g)}.${n.job === 'offer' && t.box === 'sold' ? ' Synth plate over the worst of it. It doesn’t match. Nothing does.' : ''}</p>
      ${n.hurt.map((i) => `<p><b>${profiles[i].name}</b> ${i ? 'took a bad one. Back after one job.' : 'took a bad one. Says he’s fine. He’s not fine, but he’s coming.'}</p>`).join('')}
      ${n.prisoners ? `<p><b>Prisoners.</b> ${n.prisoners}, handed in at Halfway. ${cr(n.prisoners * 60)}.</p>` : ''}
      ${n.won ? `<p><b>Paid.</b> ${cr(n.pay)}, less ${cr(n.wages)} in wages.</p>` : `<p><b>Paid.</b> Nothing.</p>`}
      ${btn('t-news', n.won || job ? 'Back to the mess' : 'Have another go', 'go')}</div>`
    if (n.job === 'offer')
      return page('after', t.box === 'sold'
        ? frame('scene-seal', `<h1 class="head">Paid in full</h1>${cap('A shuttle with no markings came for it. The man who signed had very clean gloves.', 'low')}`, 'big') +
          face(9, says('They paid us not to look. So I looked at the paperwork, Captain. There isn’t any.')) +
          frame('scene-convoy', cap('Holt had the plate on before the shuttle was out of sight. Good stuff. Synth. She didn’t ask, and she told you she hadn’t asked.')) +
          face(0, says('It’s a box. We’ve all got rent.')) + cost
        : frame('scene-relay', `<h1 class="head">Forty seconds</h1>${cap('The first thirty-eight are a man reading out cargo weights. Then he says, “That’s odd. It’s gone quiet.”', 'low')}`, 'big') +
          face(9, says('There’s a position on it. An empty sector. All three navies keep losing scouts there, and not one of them’s told the others.')) +
          frame('scene-bounty', cap('The broker rang back. Very polite. Said it was a shame, and that somebody would be round.')) +
          face(0, says('So that’s us not getting paid.')) + cost, false)
    if (!job) {
      const deck = n.job === 'tale-hull'
      return page('after lost', frame(deck ? 'scene-witness' : 'scene-gate', `<h1 class="head">That went badly</h1>${cap(deck
        ? 'You got back over the gap with everybody you went with, which is the only thing that went right. The box is still in there.'
        : 'You broke off and hid behind a dead freighter while Holt put the fires out. They haven’t left. Neither has the convoy.', 'low')}`, 'big') +
        face(2, says(deck ? 'They’ll walk. Give me an hour. Then you can go and be stupid again.' : 'Nobody’s dead. I checked twice, because it seemed unlikely.')) + cost, false)
    }
    return page('after' + (n.won ? '' : ' lost'), frame(job.art, `<h1 class="head">${n.won ? job.title : 'Not today'}</h1>${cap(n.won ? job.report : 'You came home without it. The job’s still on the wall if you want it.', 'low')}`, 'big') +
      face(job.who, says(n.won ? thanks[job.id] : 'It’ll keep. Probably.')) + cost, false)
  }
  function scene() {
    const lines = supper(t.box), done = at.said >= 0, i = Math.min(at.beat, lines.length - 1), beat = lines[i]
    const last = i === lines.length - 1, replies = supperReplies(t.box)
    const speaker = done ? 10 : beat.who
    return page('scene', frame('/council.webp', `<h1 class="head">Thirty-two of us</h1>${beat.note && !done ? cap(beat.note) : ''}${done ? cap(supperEnd(t.box)) : ''}
      <div class="heard">${lines.slice(Math.max(0, i - 2), done ? i + 1 : i).map((l) => `<p>${mug(l.who)}<span><small>${profiles[l.who].name}</small>${l.line}</span></p>`).join('')}</div>`, 'big') +
      `<div class="stack">${face(speaker, says(done ? replies[at.said].back : beat.line))}<div class="sheeted">${done
        ? btn('t-heard:supper', 'Go and see who’s about', 'go')
        : last ? '<small>Captain Brack</small>' + replies.map((r, n) => btn('t-say:' + n, '“' + r.say + '”', 'reply')).join('')
        : btn('t-next', 'Go on', 'go') + btn('t-heard:supper', 'Leave them to it', 'plain')}</div></div>`, false)
  }
  function chat(who: number) {
    const c = talk(who, t.box)!, said = c.replies[at.said]
    return page('scene', frame('/council.webp', `<h1 class="head">${profiles[who].name}</h1>${cap(said ? c.after : c.note)}`, 'big') +
      `<div class="stack">${face(who, said ? says(said.back) : c.lines.map((l) => says(l)).join(''))}<div class="sheeted">${said
        ? btn('t-heard:' + who, 'Leave it there', 'go')
        : '<small>Captain Brack</small>' + c.replies.map((r, n) => btn('t-say:' + n, '“' + r.say + '”', 'reply')).join('')}</div></div>`)
  }
  function mess() {
    if (!t.heard.includes('supper')) return scene()
    if (at.talk >= 0) return chat(at.talk)
    const line = about(t.box), wall = jobs(g)
    const first = talkers.find((i) => !t.heard.includes(String(i)))
    return page('mess', frame('/council.webp', `<h1 class="head">The mess</h1>${cap(t.box === 'sold'
      ? 'There’s money in the tin and a bottle on the table. Juno isn’t having any.'
      : 'There’s no money in the tin. There’s a recorder on the table, and everybody walks round it.')}`, 'big') +
      (first !== undefined ? face(first, says(first === 1 ? 'Captain. A word, when you are not pretending to read.' : first === 2 ? 'Have you got a minute? Sit down, then.' : 'I have a request, Captain. It is not urgent. It is nine years old.') + btn('t-talk:' + first, 'Sit down', 'go corner'))
        : face(0, says('That’s everybody. Go on, then. Work.') + btn('t-tab:jobs', 'See the wall', 'go corner'))) +
      Object.entries(line).map(([id, text]) => {
        const who = Number(id), wants = wall.some((j) => j.who === who), can = talkers.includes(who)
        const inner = frame('who' + id, `${wants ? '<span class="stamp">Has a job</span>' : ''}${cap(text, 'low')}`, 'face')
        return can ? btn('t-talk:' + id, inner, 'seat') : wants ? btn('t-tab:jobs', inner, 'seat') : `<div class="seat">${inner}</div>`
      }).join('') + next())
  }
  const next = () => `<div class="sheeted next"><small>Next story mission · 2 of 12</small><h2>Aftermath at Redline-9</h2>
    <p>Somebody’s calling on an old Directorate code. Brack knows the voice.</p><p class="sample">This is as far as the sample goes. Mission 2 isn’t built yet.</p></div>`
  function card(j: Job) {
    return `<article class="job ${j.personal ? 'personal' : j.id === 'tale-notice' ? 'because' : ''}">${frame(j.art, `<span class="kind">${j.kind}</span>`)}
      <div class="sheeted"><h2>${j.title}</h2><p class="asks">${mug(j.who)}<span><small>${profiles[j.who].name}</small><b>${cr(j.reward)}</b></span></p>
      <p class="speech">“${j.ask}”</p><p><small>The job · ${j.enemies.length ? 'Ship' : 'Squad'}</small>${j.briefing}</p><p><small>What’s in it</small>${j.gain}</p>
      <p class="minds">${mug(j.minds[0])}<span><small>${profiles[j.minds[0]].name} minds</small>“${j.minds[1]}”</span></p>
      ${btn('t-go:' + j.id, 'Take the job', 'go')}</div></article>`
  }
  function wall() {
    const list = jobs(g)
    return page('jobs n' + list.length, (list.length ? list.map(card).join('') : `<article class="sheeted choice"><h2>Nothing on the wall</h2><p>You’ve done the lot. Somebody’s pinned up a drawing of the kettle.</p></article>`) + next())
  }
  function locker() {
    const id = boarders.includes(picked) ? picked : 0
    const m = g.roster.members[id], p = profiles[id], data = stats(g.roster, id, false), going = party(g), story = lockers[id]
    const [, nextRank] = [0, ranks[Math.min(3, m.rank + 1)]]
    const away = id && recovery(g, id)
    const item = (n: number, slot: 'gear' | 'weapon') => {
      const k = kit[n], on = m[slot] === n, owned = m.owned.includes(n)
      return btn(slot + ':' + n, `<strong>${n ? k.name : slot === 'gear' ? 'Old suit' : 'As issued'}</strong><span>${n ? k.description : 'It’s what you came in with'}</span><small>${on ? 'Wearing it' : owned ? 'Put it on' : cr(k.cost)}</small>`, 'ware' + (on ? ' on' : ''), !on && !owned && k.cost > g.credits)
    }
    const tiers = [0, 1, 2].filter((n) => n <= m.path.length && n < 3).map((n) => {
      const open = m.path.length === n && m.rank > n
      if (!open && !m.path[n]) return `<p class="later">Next skill at ${ranks[n + 1].xp} experience. ${p.name} has ${m.xp}.</p>`
      return `<div class="pair">${choices(m.path, n).map((key, i) => {
        const [title, effect] = talentInfo(id, key)
        return btn(open ? 'train:' + i : 't-none', `<strong>${title}</strong><span>${effect}</span>${m.path[n] === key ? '<small>Learned</small>' : open ? '<small>Pick one</small>' : ''}`, 'ware' + (m.path[n] === key ? ' on' : ''), !open)
      }).join('')}</div>`
    }).join('')
    const keepsake = id === 3
      ? t.keepsakes.includes(3) ? '<h3>The ward book</h3><p>Four hundred and six names. Grist carries it inside the chest plate. <b>+3 health, and one more field dressing for the party.</b></p>'
        : '<h3>The ward book</h3><p>It isn’t here. It’s on Ward Nine, with everybody Grist ever patched up. Money won’t fetch it.</p>'
      : id === 0 ? '<h3>A distress flimsy</h3><p>Folded very small. He’ll tell you it’s a receipt.</p>'
      : id === 1 ? '<h3>Something in a flag</h3><p>It’s long, it’s heavy, and it’s none of your business yet.</p>'
      : id === 2 ? '<h3>A crossword</h3><p>Three clues left. She’s known the answers for a year.</p>'
      : id === 6 ? '<h3>A tin of pins</h3><p>One for every mine she’s cleared. It rattles when she laughs.</p>'
      : '<h3>Nothing yet</h3><p>He’s only had a locker for two days. He’s put a hat in it.</p>'
    return page('lockers', `<div class="people">${boarders.map((i) => btn('t-pick:' + i, `${mug(i)}<span><b>${profiles[i].name}</b><small>${going.includes(i) ? 'Going across' : i && recovery(g, i) ? 'In the sickbay' : 'Staying aboard'}</small></span>${unpicked(g, i) ? '<i></i>' : ''}`, i === id ? 'on' : '')).join('')}</div>` +
      face(id, `<h1 class="head">${id ? p.name : 'Captain Brack'}</h1>${cap(story.past, 'under')}<dl>${[['Health', data.hp + (id === 3 && t.keepsakes.includes(3) ? 3 : 0)], ['Move', data.speed + 1], ['Range', data.range], ['Damage', data.power], ['Aim', (data.accuracy < 0 ? '−' : '+') + Math.abs(data.accuracy)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`, 'tall') +
      `<div class="drawers"><section class="sheeted"><small>${folk[p.origin]} · ${p.role}</small><p>${p.skill}${m.rank > 1 ? ' Once a job: <b>' + signatures[id].name + '</b>. ' + signatures[id].detail + '.' : ''}</p>
        ${m.injury ? `<p class="bad">${injuries[m.injury].join('. ')} until the next job’s done.</p>` : ''}
        ${id === 0 ? '<p>He always goes.</p>' : away ? '<p>In the sickbay. Back after one job.</p>' : going.includes(id) ? '<p>Going across with you.</p>'
          : '<div class="swaps"><small>Send across instead of</small>' + [...g.roster.slots, t.fourth].filter(Boolean).map((i) => btn('t-team:' + i, profiles[i].name, 'plain')).join('') + '</div>'}</section>
      <section class="sheeted"><small>What you can buy</small><div class="wares">${equipment.gear.map((n) => item(n, 'gear')).join('')}</div><div class="wares">${equipment.weapon.map((n) => item(n, 'weapon')).join('')}</div><p class="speech">“${story.quip}”</p></section>
      <section class="sheeted"><small>What ${p.name} has learned${nextRank && m.rank ? ' · ' + m.xp + ' experience' : ''}</small>${tiers}${m.path.length ? btn('retrain', 'Unlearn it all. No charge', 'plain') : ''}</section>
      <section class="sheeted dark"><small>What you can’t buy</small>${keepsake}</section></div>`)
  }
  function workshop() {
    const need = maxHull(g) - g.hull, can = Math.min(need, Math.floor(g.credits / 3))
    return page('workshop', `<section class="shot window"><h1 class="head">The workshop</h1>${says(need ? 'Mind the floor. Some of it’s new. Some of it isn’t floor.' : 'She’s as good as she gets. Don’t look at it too hard.')}<span class="tagged">Holt, from the pipes</span></section>
      <div class="drawers"><section class="sheeted"><small>Hull ${g.hull} of ${maxHull(g)}</small><h2>Patch the holes</h2><p>3 CR a point, and you can stop when the money does.</p>${btn('t-fix', need ? can ? 'Patch ' + can + ' for ' + cr(can * 3) : 'Can’t afford a plate' : 'Nothing to patch', 'go', !can)}</section>
      ${(Object.keys(upgrades) as Upgrade[]).map((k) => {
        const max = g.level[k] >= top, price = refit(g, k)
        return `<section class="sheeted"><small>Fitted ${g.level[k]} of ${top} · Now ${effects[k](g)}</small><h2>${parts[k][0]}</h2><p>${parts[k][1]}</p>${btn('t-fit:' + k, max ? 'Nothing better aboard' : 'Fit it for ' + cr(price), 'go', max || price > g.credits)}</section>`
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
  guns: ['Faster loaders', 'Guns load 15% faster. Holt says don’t ask what was in the way before.'],
  shield: ['Another shield coil', '+1 shield. Hums a bit. You’ll stop noticing.'],
}
const thanks: Record<string, string> = {
  'tale-scrap': 'They used to make me go first through every door. I waved at them. Was that all right?',
  'tale-toll': 'My cousin says you’re family now. I’d keep that quiet, or he’ll want a loan.',
  'tale-notice': 'That’s two. I’ve told Halfway to keep the poster up, in case the broker’s got a third.',
  'tale-ward': 'Number four hundred and seven was a private with a broken wrist. She was discharged. I had only forgotten to write it down.',
  'tale-haul': 'It fizzes if you shake it. I’ve stopped shaking it.',
}
const unpicked = (g: Campaign, id: number) => Math.min(3, g.roster.members[id].rank) > g.roster.members[id].path.length
