import { block } from './battle.ts'
import { handCard, hands, handsOf, waiting } from './hands.ts'
import { shelfPage } from './shelf.ts'
import { chapters, decisions, decisionArt } from './missions.ts'
import { activeStories, benefit, chosenPath, phase, storyFor, stories } from './crewStories.ts'
import { jobAt, worlds } from './starmap.ts'
import { rooms, door, roomOf, fittings, points, funeral, conversationAt, onDuty, patients, visited, bedside } from './compartments.ts'
import { recovery } from './roster.ts'
import { details, draughts, messArt } from './houseRules.ts'
import { dockStory } from './eastDock.ts'
import { repairNote, standBy } from './shipMemory.ts'
import { threat } from './manoeuvres.ts'
import { sceneAlt } from './sceneArt.ts'
import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { drawnFace, portrait, type Line } from './pages.ts'
import { profiles } from './roster.ts'
import { boarders, company, complementOf, jobById } from './tale.ts'
import { parts, readyOrder, rigs, type Frame } from './watch.ts'
import { boats, doors, redline, transmission, upgrades } from './crossings.ts'
import { cr, dilemma, press, type Answer, type Dilemma } from './home.ts'
import { offWatch, promises, conversation } from './offwatch.ts'
import { chasing, coda, dossier, kitText, kitThreat, parley, pitch, price, pursuing, refuses, runLeft, runText } from './crane.ts'
import { afterwards, argument, epitaph, plea, reunion } from './quarrel.ts'
import { call, calling, canRefuse, letter, price as cost } from './distress.ts'
import { active, beat, distance, drumming, chance, furnace, helper, deckOrder, pairOrder, promiseOrders, living, spotted, type Tactical } from './tactics.ts'
import { pairText, pairThreat } from './spotting.ts'
import { carried, codas, handovers, kept, lastWord, standText } from './finale.ts'
import { quarters } from './below.ts'
import { canUsher, peopleText, stopped, usherTip } from './berth.ts'
import { brakeTip, canBrake, caught, wagonsText } from './wagons.ts'
import { canMend, lightsText, mendTip, nextOut } from './lights.ts'
import { liftText } from './onward.ts'
import { shoreTip, canShore, failing, ruptureText } from './rupture.ts'
import { threatText, effect } from './watch.ts'
import type { Battle } from './battle.ts'

type Art = (id: string) => string
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const button = (id: string, text: string, off = false, tip = '') =>
  `<button data-act="${id}" ${off ? 'disabled' : ''} title="${safe(tip)}">${text}</button>`
// The Captain's special orders. What each one does is written on it, and they stay folded until they're wanted.
export function damageReport(b: Battle) {
  const rooms = b.deck.damage.flatMap((d, i) => d.kind
    ? [parts[i] + ' · ' + d.kind + (b.deck.teams.includes(i) ? ' (repairing)' : ' (unattended)')] : [])
  return rooms.join(' / ') || 'All stations operational'
}
export function extraOrders(b: Battle, open: boolean) {
  const w = b.watchPlan
  if (!w) return ''
  const warn = w.target >= 0 && !w.blocked, target = b.battery!.d.target
  const status = [
    b.doors ? 'Braced · ' + Math.ceil(b.doors * 2) + 's' : '',
    w.silent ? 'Charging in ' + Math.ceil(w.silent * 2) + 's' : '',
  ].filter(Boolean).join(' / ')
  const news = warn ? threatText(b) : status || (w.mode === 'Story' && !w.signal ? '' : threatText(b))
  const order = (id: string, name: string, does: string) => button('cap:' + id, `<b>${name}</b><span>${does}</span>`, !readyOrder(b, id))
  return `${news ? `<div class="news${warn ? ' flare' : ''}">${news}${warn ? '<span>If it isn’t stopped: ' + effect(b) + '</span>' : ''}</div>` : ''}
    <button data-act="cap:switch" class="${warn ? 'alert' : ''}">${warn ? 'All guns at ' + parts[w.target] : 'Lock all on ' + target}</button>
    <button data-act="b-orders" class="more" aria-expanded="${open}">${w.charges ? 'Special orders · ' + w.charges : 'No special orders left · Report'}</button>${
    open ? `<div class="special"><div class="condition">Kestrel 9 · ${b.hp * block} hull · ${damageReport(b)}</div>${
      !w.charges ? '' : order('boost', w.boost ? 'Overloading' : 'Overload', 'Guns charge twice as fast for 12 seconds. Costs 10 hull.') +
      order('patch', 'Patch', b.hp >= b.full ? 'The hull’s fine.' : 'Mends up to 25 hull. Charging pauses for 6 seconds.') +
      order('brace', 'Brace for impact', 'Halve incoming gunfire for 12 seconds. Charging pauses for 6 seconds.') +
      order('vent', 'Vent fires', 'Put out all fires. Crews still need to seal the breaches.') +
      order('divert', 'Divert shields', 'Spend two shield cells to charge the main gun immediately.') +
      (w.mode === 'Story' ? '' : order('veil', w.veil ? 'Veiled' : 'Veil', 'Their next special attack misses.'))}</div>` : ''}`
}
// How long they've got, who could get there, and the other thing you can say to them.
function callText(t: Tactical) {
  const s = calling(t)
  if (!s) return ''
  const c = call(t)!, who = helper(t)
  const reach = who && who.round <= s.by ? who.u.name + ' could have it open in round ' + who.round : 'Nobody can get there in time'
  return `<div class="waveReadout${s.by - t.round < 2 || !who || who.round >= s.by ? ' mortar' : ''}" title="${safe(c.plea)}">${c.name} · ${c.clock} the end of round ${s.by}<br>${reach}${cost(t)}</div>`
}
function refusal(t: Tactical) {
  if (!canRefuse(t)) return ''
  const s = t.side!, c = call(t)!
  return button('refuse', c.bad.label + ' · free', false, c.bad.detail + '. After round ' + (s.by - c.notice) + ' there won’t be time.')
}
export function fieldOrders(t: Tactical) {
  const d = t.detail
  if (!d) return ''
  const a = t.units[d.attacker],
    v = t.units[d.mark],
    deck = deckOrder(t)
  const actions = living(t, false)
    .map((ally) => {
      const p = pairOrder(t, ally.id)
      if (!p) return ''
      return button('pair:' + (ally.id + 1), p.name + ' + ' + ally.name + (p.free ? ' · free' : ' · 1 AP'), false, p.tip)
    })
    .join('')
  const bestShot = (partner: Tactical['units'][number]) => {
    const best = Math.max(
      0,
      ...living(t, true)
        .filter((v) => !v.inbound && spotted(t, v.pos))
        .map((v) => chance(t, partner, v)),
    )
    return best ? ' · ' + best + '% shot' : ' · no shot'
  }
  const vows = promiseOrders(t)
    .map(({ partner, kind }) =>
      button(
        'promise:' + partner.id,
        (kind === 'lift' ? 'Lift ' : 'Give 2 AP to ') + partner.name + (kind === 'pass' ? bestShot(partner) : '') + ' · 1 AP',
        false,
        lastWord(t) ? (kind === 'lift' ? 'Cross the room and get them up at 3 HP. Both of you brace. No dressing needed.' : 'Two more actions, from anywhere in the room.') + ' Once.' : promises[kind].effect + ' Once per squad per job.',
      ),
    )
    .join('')
  const alert = (s: string) => `<div class="waveReadout mortar">${s}</div>`
  const burn = furnace(t)
  const danger = burn?.exposed
    .filter((v) => !v.hostile)
    .map((v) => v.name)
    .join(', ')
  const cover = standBy(t)
  const trick = threat(t)
  const guns = d.barrage && d.reserve > 0 && d.round !== t.round && living(t, true).some((e) => !e.inbound && spotted(t, e.pos))
  return (
    (burn
      ? alert(
          burn.bank +
            ' burns at turn end · −' +
            burn.damage +
            ' HP on stripes · move or brace' +
            (danger ? ' · ' + danger : '') +
            (t.round === d.heatUntil ? ' · Cooling next' : ' · Next ' + furnace(t, 1)!.bank),
        )
      : d.id === 'tale-forge' && t.recorder >= 0
        ? alert('Cooling · first node restarts the furnace')
        : '') +
    (t.slip ? `<div class="waveReadout">${liftText(t)}</div>` : '') +
    (t.rupture ? (failing(t) ? alert(ruptureText(t)!) : `<div class="waveReadout">${ruptureText(t)}</div>`) : '') +
    (t.crossing ? (stopped(t) ? alert(peopleText(t)!) : `<div class="waveReadout">${peopleText(t)}</div>`) : '') +
    (t.wagons ? (caught(t).length ? alert(wagonsText(t)!) : `<div class="waveReadout">${wagonsText(t)}</div>`) : '') +
    (t.lights ? (nextOut(t) ? alert(lightsText(t)!) : `<div class="waveReadout">${lightsText(t)}</div>`) : '') +
    (chasing(t) && runText(t) ? (runLeft(t) < 3 && !t.units.some((u) => u.role === 'Adjuster' && u.suppressed) ? alert(runText(t)!) : `<div class="waveReadout">${runText(t)}</div>`) : '') +
    callText(t) +
    (standText(t) ? `<div class="waveReadout">${standText(t)}</div>` : '') +
    (kitText(t) ? (kitThreat(t) && !kitThreat(t)!.stopped ? alert(kitText(t)!) : `<div class="waveReadout">${kitText(t)}</div>`) : '') +
    (d.estranged.some(id => living(t,false).some(u => u.id === id)) ? '<div class="waveReadout">Broken word · −5 aim near Brack until one helps the other</div>' : '') +
    (cover ? '<div class="waveReadout">' + cover.text + '</div>' : '') +
    (d.intervened ? '<div class="waveReadout">' + profiles[d.intervened.from].name + ' took the hit for ' + profiles[d.intervened.to].name + ' · −3 HP</div>' : '') +
    (trick ? (trick.stopped ? '<div class="waveReadout">' + trick.text + '</div>' : alert(trick.text)) : '') +
    (t.pair ? (pairThreat(t)!.stopped ? `<div class="waveReadout">${pairText(t)}</div>` : alert(pairText(t)!)) : '') +
    (d.veteran && living(t,true).some(u => u.leader && spotted(t,u.pos)) ? alert('Old Iron · veteran Cantor' + (d.mode === 'Captain' ? ' · drop him to slow the hooks' : ' · +3 HP')) : '') +
    (drumming(t) ? alert(beat(t) === t.round ? 'Drum · brace or lose 2 HP' : beat(t) === t.round + 1 ? 'Drum next round' : 'Speakers out · Drum back round ' + beat(t)) : '') +
    (a?.hp && !a.suppressed && !a.yielded && v?.hp && v.pos === d.volley && !v.guard
      ? alert(v.name + ' targeted · move, brace or pin ' + a.name)
      : '') +
    `<div class="fieldorders">${refusal(t)}${handovers(t, active(t), (a, b) => distance(a, b, t.field)).map(({ who, by }) => button('carry:' + who.id, 'Send ' + who.name + ' out · 1 AP', false, (by === 'forge' ? 'The stokers' : 'The recruits') + ' carry them. They’re out of the fight, and they come home.')).join('')}${guns ? button('salvo', 'Kestrel ×' + d.reserve + ' · −5 hull', false, t.holding ? 'Pin visible Husks and prevent revival this turn. No AP cost.' : 'Once per round. Hit all visible enemies for ' + (d.support ? 3 : 2) + '. No AP cost.') : ''}${canBrake(t) ? button('brake', 'Hold the wagons · 1 AP', false, brakeTip) : ''}${canUsher(t) ? button('usher', 'Call four across · 1 AP', false, usherTip) : ''}${canMend(t) ? button('mend', 'Mend the fuse · 1 AP', false, mendTip) : ''}${canShore(t) ? button('hold', 'Shore up ' + t.rupture!.name.toLowerCase() + ' · 1 AP', false, shoreTip) : ''}${vows}${actions}${deck ? button('deck', deck.name + ' · 1 AP', false, deck.tip) : ''}${d.beacon ? button('relay', 'Rally · free', false, 'Grant everyone one action. Once per battle.') : ''}</div>`
  )
}
// Match old entries narrowly. Several unrelated scenes used the same placeholder.
function logPanel(frame: Frame, art: Art) {
  let picture = frame.picture
  const decision = decisions[frame.act]
  if (decision && chapters[frame.act]?.title === frame.title) {
    const id = Object.keys(decision.options).find(k => decision.options[k].log === frame.text)
    if (id) picture = decisionArt(id) ?? picture
  }
  if (picture === 'post40' && ['Room for one more', 'Walking pace', 'Out in the open', 'The ice wagons'].includes(frame.title)) picture = 'wagon-run'
  if (picture === 'juno' && frame.title === 'Berth nine') picture = 'berth-shut'
  if (picture === 'bleeding' && frame.title.endsWith(' · Pulled out')) picture = 'pulled-out'
  if (picture === 'scene-convoy' && frame.act === 1 && frame.title === 'The Dead-Zone Contract') picture = 'dead-convoy'
  if (picture === 'scene-witness' && frame.act === 1 && frame.title === 'The Dead-Zone Contract') picture = 'flagship'
  if (picture === 'scene-errand' && frame.act === 4 && /^(All twelve|[48] of the twelve)$/.test(frame.title)) picture = 'berth-run'
  if (picture === 'cell' && frame.title === 'One for the brig') picture = 'crane-cuffed'
  if (picture === 'invoices' && frame.title === 'Crane got away') picture = 'crane-away'
  if (picture === 'cell' && / (escaped|got out)$/.test(frame.title)) picture = 'broken-out'
  if (picture === 'scene-rescue' && frame.title === 'Ninety seconds' && frame.text.startsWith('9 of nine')) picture = 'nine-out'
  if (picture === 'debris' && frame.act === 11 && frame.title === 'Breaking the Outer Shell') picture = 'rammed'
  if (picture === 'scene-voices' && frame.act === 12 && frame.title === 'The Heart of the Silence') picture = 'last-stand'
  const alt = sceneAlt(picture)
  return `<img${(picture === 'face-crane' || picture === 'face-tamm') ? ' class="fullframe portrait"' : alt ? ' class="fullframe"' : ''} src="${art(picture)}" alt="${alt || ''}">`
}

export function shipbook(g: Campaign, screen: string, art: Art) {
  const t = g.tale!,
    m = t.watch!
  const name = (i: number) => profiles[i].name
  const shell = (title: string, html: string, back = 'close') =>
    `<section class="shipbook"><header><h2>${title}</h2><span>${m.mode} &nbsp; / &nbsp; Hull ${g.hull} &nbsp; / &nbsp; Fuel ${t.fuel} &nbsp; / &nbsp; ${g.credits} CR</span>${back ? button('sb:' + back, back === 'close' ? 'Back' : 'Ship plan') : ''}</header>${html}</section>`
  const cranePicture = g.rival.fate === 'cell' ? 'crane-cuffed' : g.rival.fate ? 'receipts' : 'face-crane'
  // Pages of writing, one paragraph each. A button with small print under it becomes an answer with its terms.
  const paras = (lines: string[]) => lines.join('</p><p>')
  const answer = (act: string, label: string): Answer => {
    const [words, small = ''] = label.replace('</small>', '').split('<small>')
    return { act, label: words, terms: small.split(/(?<=\.) /).filter(Boolean).map((x) => x.replace(/\.$/, '')) }
  }
  const later = (label = 'Not now', to = 'close') => press('sb:' + to, label, 'o-line')
  const unquoted = (line: string) => line.replace(/^“([^“”]*)”$/, '$1')
  const available = activeStories(g)
  const statuses = { job: 'Personal job', choice: 'Your call', reply: 'A word afterwards', wait: 'Next homecoming', kept: 'Remembered', away: 'Away' }
  const arc = screen === 'stories' ? available[0] : storyFor(screen)
  if (arc && available.includes(arc)) {
    const state = phase(g, arc)!, path = chosenPath(g, arc), job = jobById(arc.job)
    // Brack tells his own story. Everybody else's is told, except what they ask you for.
    const told = (line: string): Partial<Dilemma> => arc.who ? { text: line } : { plea: [0, unquoted(line)] }
    const page: Pick<Dilemma, 'ask' | 'answers'> & Partial<Dilemma> =
      state === 'job' ? { plea: [arc.who, unquoted(arc.ask)], ask: 'A personal job', answers: [{ act: 'storyMap', label: 'Show me on the map', terms: [job.title + ', at ' + worlds[jobAt[arc.job]].name, 'Gone once you leave for the next story mission'] }] } :
      state === 'choice' ? { ...told(arc.dilemma), ask: 'What do you tell ' + (arc.who ? name(arc.who) : 'the crew') + '?', answers: arc.paths.map((option, i) => ({ act: 'story:' + i, label: option.reply, terms: benefit(g, arc, option).split(' · ').map((x) => x[0].toUpperCase() + x.slice(1).replace(/\.$/, '')) })) } :
      path ? { ...(state === 'wait' ? {} : told(path.later)), ask: statuses[state], tips: ['You said: “' + path.reply + '”', state === 'wait' ? 'Come back after the next mission to hear how it went.' : state === 'kept' ? path.item : '', benefit(g, arc, path)].filter(Boolean),
        answers: state === 'reply' ? [{ act: 'story:read', label: 'Put it in the log' }] : [] } :
      { ask: statuses[state], tips: ['Waiting for the crew to come back aboard.'], answers: [] }
    const others = available.filter((a) => a !== arc)
    return dilemma(g, art, { title: arc.title, picture: arc.art, ...page,
      end: later() + (others.length ? `<p class="o-hint">Other crew stories</p>${others.map((a) => press('sb:story-' + a.job, name(a.who) + ' · ' + statuses[phase(g, a)!], 'o-line')).join('')}` : '') })
  }
  const quiet = /^quiet-([0-2])$/.exec(screen)
  if (quiet) {
    const pic = messArt(g), items = details(g), selected = Number(quiet[1])
    return shell('The mess · Off watch', `<div class="quietview"><img src="${art(pic)}" alt="${sceneAlt(pic)}">
      <div><p aria-live="polite">${safe(items[selected][1])}</p>
      <nav>${items.map(([label], i) => button('sb:quiet-' + i, label, i === selected)).join('')}${button('sb:quarters', 'Back to the crew')}</nav></div></div>`, '')
  }
  const game = draughts(g)
  if (screen === 'draughts' && game) return dilemma(g, art, {
    title: game.title, picture: 'mess-game', text: paras(game.text.split('\n')), ask: game.choices.length > 1 ? 'Which rule do they play by?' : 'Hask and Teller’s game',
    answers: game.choices.map(([key, label]) => ({ act: 'draughts:' + key, label })), end: later('Leave them to it') })
  const dock = dockStory(g)
  if (screen === 'eastDock' && dock) {
    return dilemma(g, art, { title: dock.title, picture: dock.art, plea: [dock.who, unquoted(dock.text)], ask: dock.next ? 'What happened at East Dock' : 'Who should hear the forty names?',
      answers: dock.next ? [{ act: 'dock:' + dock.id, label: dock.next }] : [{ act: 'dock:open', label: 'Broadcast them to all three fleets' }, { act: 'dock:private', label: 'Tell the families in private' }], end: later() })
  }
  const talk = offWatch(g)
  const remembered = /^memory-([0-9]+)$/.exec(screen)
  const past = remembered && m.bonds[Number(remembered[1])]
  const chosen = past ? m.promises?.[past] : undefined
  const reading = chosen && past ? conversation(past) : screen === 'bond' ? talk : undefined
  if (reading) {
    const { key, a, b, lines, strip } = reading
    const said: Line[] = [[a, lines[0]], [b, lines[1]], [a, lines[2]]]
    return dilemma(g, art, {
      title: strip?.title ?? name(a) + ' and ' + name(b), picture: messArt(g), said, strip: strip && [0, 1, 2].map((n) => ({ art: strip.art + '-' + n, alt: safe(strip.alt[n]) })),
      ask: chosen ? 'What you told them' : 'What do you tell them?',
      tips: chosen ? ['<b>' + promises[chosen].reply + '</b> ' + promises[chosen].after] : ['They’ll keep this promise on every job they do together. The squad can use one promise a fight.'],
      answers: chosen ? [] : (['lift', 'pass'] as const).map((kind) => ({ act: kind + ':' + m.bonds.indexOf(key), label: promises[kind].reply, terms: [promises[kind].effect.replace(/\.$/, '')] })),
      end: chosen ? later('Back to the bunks', '4') : later(),
    })
  }
  const cross = argument(g), back = reunion(g)
  const patch = m.patches?.find(p => screen === 'plate-' + p.mission)
  if (patch) return dilemma(g, art, { title: 'Plate ' + patch.mission, picture: 'plate-weld', plea: ['Munoz', repairNote(patch)], ask: 'We lost ' + patch.hull + ' hull here',
    tips: [jobById(patch.job)?.title ?? 'Contact'], answers: [], end: later('Back to the mess', 'quarters') })
  if (screen === 'shelf') return shell('The shelf and the table', shelfPage(g, (id) => jobById(id)?.title ?? 'Unknown contact') + `<div class="doors">${button('sb:quarters', 'Back to the mess')}</div>`, 'plan')
  if (screen === 'hands') return shell('Who runs the ship', `<div class="report bridgecrew"><p>They get better at it by fighting the ship. Three things each to learn, and one of two every time.</p>
    <section class="hands bridge">${handsOf(g).map((_, i) => handCard(g, i, { btn: (id, text, cls = '') => `<button class="${cls}" data-act="${id}">${text}</button>`, face: (who) => `<img class="mug" src="${art((typeof who === 'number' ? portrait(who) : drawnFace(who))!)}" alt="">` })).join('')}</section>
    <div class="doors">${handsOf(g).map((h, i) => h.picks.length ? button('t-unhand:' + i, 'Let ' + hands[i].who + ' choose again') : '').join('')}</div></div>`, 'plan')
  const below = /^quarters(?:-([0-9]+))?$/.exec(screen)
  // The same doors as the ship plan, along the bottom.
  if (below)
    return shell('Mess and bunks', quarters(g, below[1] ? Number(below[1]) : -1, art) +
      `<div class="doors">${rooms.map(([label], i) => button('sb:' + door(i), label + (i === 6 && m.prisoner >= 0 ? ' !' : ''), i === 4 && !below[1])).join('')}</div>`, 'plan')
      .replace('class="shipbook"', 'class="shipbook home"')
  const talkedOver = (cast: number[], lines: string[]): Line[] => lines.map((line, n) => [cast[n], line])
  if (screen === 'quarrel' && cross)
    return dilemma(g, art, { title: name(cross.who) + ' is angry', picture: 'quarrel', said: talkedOver([cross.who, 0, cross.who], plea(cross)), ask: 'Will you go and get ' + name(cross.gone) + '?',
      tips: ['You can fetch ' + name(cross.gone) + ' from the Brig until you leave for the next mission.', 'Neither answer commits you, but ' + name(cross.who) + ' will remember what you said and what you did.'],
      answers: [{ act: 'word:go', label: '“I’ll get them.”' }, { act: 'word:stay', label: '“Not this week.”' }], end: later() })
  if (screen === 'reunion' && back)
    return dilemma(g, art, { title: name(back.who) + ' and ' + name(back.gone), picture: 'cards', said: talkedOver([back.who, back.gone, back.who], afterwards(back)), ask: 'They’re talking again',
      answers: [{ act: 'heard', label: 'Leave them to it' }] })
  if (screen === 'parley' && parley(g))
    return dilemma(g, art, { title: 'Crane is at the airlock', picture: 'crane-offer', text: paras(pitch(g)), ask: 'What do we do about her?', tips: ['She’ll wait until you leave for the next mission.'],
      answers: [
        { act: 'terms:pay', label: 'Pay her ' + cr(price(g)), terms: ['She stops reinforcing enemy ships against you', 'She burns her notes on the squad', ...(g.credits < price(g) ? ['You’ve only got ' + cr(g.credits)] : [])], off: g.credits < price(g) },
        { act: 'terms:chase', label: 'Go after her', terms: ['One attempt, aboard her courier', '300 CR and her notes if you catch her', 'She won’t take your money afterwards'] },
      ], end: later('Let her wait') })
  const post = letter(g)
  if (screen === 'letter' && post)
    return dilemma(g, art, { title: post.title, picture: post.picture, text: paras(post.text), ask: 'Waiting for us at the dock', answers: [answer('letter', post.button)] })
  if (screen === 'signal') {
    const c = transmission(g)
    return dilemma(g, art, { title: c.title, picture: c.picture, text: c.story, ask: 'Do we help them?', tips: ['<b>Distress call.</b> ' + c.condition + '.'],
      answers: [{ act: 'answer:1', label: c.action, terms: [...c.reward.split(/(?<=\.) /).map((x) => x.replace(/\.$/, '')).map((x) => (x === rigs[c.rig][0] ? 'You get: ' + x : x)), ...(c.ready ? [] : ['We haven’t got it to give'])], off: !c.ready }, { act: 'answer:0', label: 'Keep flying', terms: ['Costs nothing. They’re on their own'] }] })
  }
  if (screen === 'rescue') {
    const left = 90 - 30 * m.rescuedBy.length
    return dilemma(g, art, {
      title: 'Redline-9', picture: 'scene-rescue', text: left ? `<b>${left} seconds left.</b> Each docking takes 30.` : 'You’re out of time.',
      ask: m.rescued ? m.rescued + ' of 9 aboard' : 'Who do we reach first?',
      tips: ['The blasts move down this list after every docking, then back to the top. Save six or more and they’ll help in later fights.'],
      answers: doors.map(([title, n], i) => {
        const { gone, exposed, cost } = redline(g, i)
        return {
          title, note: n + ' people', act: 'rescue:' + i, label: 'Dock here',
          terms: [`${cost} off the hull`, ...(exposed ? ['Blasts here now: 10 of that'] : []), ...(i === 2 && m.rescuedBy.length < 2 ? ['Breaks off after two dockings'] : [])],
          done: gone ? 'It broke off. The signal’s gone.' : m.rescuedBy.includes(i) ? 'They’re aboard.' : '',
        }
      }),
      end: m.rescued ? press('rescue:3', `Leave with ${m.rescued} · 600 CR`, 'o-dark') : press('sb:close', 'Go back', 'o-line'),
    }, false)
  }
  if (screen === 'boats')
    return dilemma(g, art, {
      title: 'The last launches', picture: 'halfway-gone', text: 'Halfway is gone. Three launches are still calling for help, and we’ve only got two clamps.',
      ask: m.boats.length ? 'Pick one more to tow' : 'Pick two to tow',
      answers: boats.map(([title, benefit], i) => ({ title, act: 'boat:' + i, label: 'Tow this one', terms: [benefit.replace(/\.$/, '')], done: m.boats.includes(i) ? 'On the clamp.' : '' })),
    }, false)
  if (screen === 'book') {
    const ending = t.mission === 12 && t.step === 'home'
    const frames: Frame[] = [
      {
        act: 1,
        picture: 'yard-cover',
        title: 'The Coyotes of Kestrel 9',
        text: 'Flight ' + m.seed + ' / ' + m.mode + ' difficulty / Captain Brack',
      },
      ...m.pages,
    ]
    if (ending) {
      frames.push({
        act: 12,
        picture: 'secondsun',
        title: t.heart === 'ship' ? 'One ship short' : 'Backwards and on fire',
        text:
          complementOf(t) +
          ' came home. ' +
          (t.lost.length ? 'Juno read the names. ' + t.lost.map(name).join(', ') : 'For once, Juno had no names to read.'),
      })
      const crane = coda(g)
      if (crane) frames.push({ act: 12, picture: cranePicture, title: 'The Adjuster', text: crane })
      frames.push(...codas(g))
      for (const a of stories) {
        const path = chosenPath(g, a)
        if (!path) continue
        const lost = [a.who, path.friend].filter(i => t.lost.includes(i))
        const survivor = [a.who, path.friend].find(i => !t.lost.includes(i))
        const remnant = !lost.length ? 'Among the things we brought home.' :
          survivor === undefined ? 'Two empty bunks. We packed their things together.' :
          name(survivor) + ' kept it for ' + name(lost[0]) + '.'
        frames.push({ act: 12, picture: a.art, title: a.title, text: path.item + ' ' + remnant })
      }
      for (const i of company(t).filter((i) => m.sorties[i] || t.lost.includes(i))) {
        const partner = m.bonds.flatMap((key) => {
          const pair = key.split(':').map(Number)
          return pair.includes(i) ? pair.filter((n) => n !== i) : []
        })
        frames.push({
          act: 12,
          picture: portrait(i)!,
          title: name(i) + ' · ' + m.sorties[i] + ' sorties',
          text: t.lost.includes(i)
            ? 'A place left set at the table.'
            : (carried(g, i) ?? kept(g, i))
              ? (carried(g, i) ?? kept(g, i))!
            : !partner.some((n) => t.lost.includes(n)) && epitaph(g, i)
              ? epitaph(g, i)!
            : partner.some((n) => t.lost.includes(n))
              ? 'Still sets a place for ' +
                partner
                  .filter((n) => t.lost.includes(n))
                  .map(name)
                  .join(' and ') +
                '.'
              : partner.length
                ? 'Still watching out for ' + partner.map(name).join(' and ') + '.'
                : t.keepsakes.includes(i)
                  ? 'Kept the one thing money couldn’t buy.'
                  : 'Signed on for the next small job.',
        })
      }
    }
    return shell(
      'Flight ' + m.seed + ' · ' + frames.length + ' panels',
      `<div class="sbtools">${button('sb:print', 'Print / Save PDF')}${button('sb:export', 'Download illustrated HTML')}</div><div class="sbpages">${frames.map((f, i) => `<figure>${logPanel(f, art)}<b>${i + 1} / ${safe(f.title)}</b><figcaption>${safe(f.text)}</figcaption></figure>`).join('')}</div>`,
      'plan',
    )
  }
  const room = screen === '4' ? 4 : roomOf(screen),
    crew = boarders(t).filter((i) => !t.lost.includes(i))
  const target = parts[m.rival.indexOf(Math.max(...m.rival))]
  const improvements = upgrades.map(([label, tip], i) =>
    button(
      'build:' + i,
      label + (m.upgrades.includes(i) ? ' · fitted' : ' · 250 CR') + '<small>' + tip + '</small>',
      m.upgrades.includes(i) || g.credits < 250,
    ),
  )
  const lastPatch = m.patches?.at(-1)
  const voices = [
    `<p>${m.mode === 'Story' ? 'No adaptive armour or special barrages.' : 'Spread your shots. Repeated hits raise temporary armour. Intercept a special attack by hitting the named system before time runs out.'}</p>${improvements[0]}`,
    (lastPatch ? button('sb:plate-' + lastPatch.mission, 'Inspect plate ' + lastPatch.mission + ' · ' + lastPatch.hull + ' hull lost') : '') +
    `<p>One experimental fitting. Swap owned gear freely.</p>` +
      rigs
        .map(([label, tip], i) =>
          button(
            'rig:' + i,
            label + ' · ' + (i === m.rig ? 'fitted' : m.goods.includes(i) ? 'fit' : '350 CR') + '<small>' + tip + '</small>',
            i === m.rig || (!m.goods.includes(i) && g.credits < 350),
          ),
        )
        .join(''),
    `<p>${
      patients(g)
        .map(name)
        .join(', ') || 'No patients.'
    }</p><p>${m.casualties} times somebody hit the deck. ${m.rescues} recovered from captivity.</p>${improvements[1]}`,
    `<p>Redline survivors aboard · ${m.rescued}<br>Launches · ${m.boats.map((i) => boats[i][0]).join(', ') || 'None'}<br>Signals logged · ${m.seen.length}</p>${improvements[2]}${improvements[3]}`,
    (back ? button('sb:reunion', 'After lights out · ' + name(back.who) + ' & ' + name(back.gone)) : '') +
      (talk ? button('sb:bond', 'After lights out · ' + name(talk.a) + ' & ' + name(talk.b)) : '') +
      m.bonds
        .map((key, index) =>
          m.promises?.[key]
            ? button(
                'sb:memory-' + index,
                'Replay · ' +
                  key
                    .split(':')
                    .map((n) => name(Number(n)))
                    .join(' & '),
              )
            : '',
        )
        .join('') +
      crew
        .map(
          (i) =>
            `<div class="sbbunk"><img src="${art(portrait(i)!)}" alt=""><span><b>${name(i)}</b> · ${m.sorties[i]} sorties<br>${
              i === m.prisoner
                ? 'Missing'
                : m.bonds
                    .flatMap((k) => {
                      const pair = k.split(':').map(Number)
                      return pair.includes(i)
                        ? pair
                            .filter((n) => n !== i)
                            .map(
                              (n) => name(n) + (m.promises?.[k] ? (m.promises[k] === 'lift' ? ' · Go back' : ' · Two taps') : ''),
                            )
                        : []
                    })
                    .join(', ') || 'No bonds yet'
            }</span></div>`,
        )
        .join('') +
      '<p>Heal a crewmate to earn trust. Within three tiles both gain 10 aim on later jobs.</p>',
    `<p>The Adjuster · ${m.clashes} reports</p><p>${dossier(g) ?? (m.clashes ? '“We have plated your favourite compartment, Captain. ' + target + '. I do read the paperwork.”' : '“We insure most of what you’ve been shooting at.”')}</p>${parley(g) ? button('sb:parley', 'Talk to Crane') : pursuing(g) ? button('terms:chase', 'Go after her') : ''}${g.rival.fate ? '' : '<p>From mission three she reinforces the system you hit most. Change your habits or buy a truce.</p>'}${button('deal', 'Settle after four reports · 450 CR', refuses(g) || m.clashes < 4 || m.truce || g.credits < 450)}`,
    m.prisoner < 0
      ? g.rival.fate === 'cell' ? '<p>Crane is in custody.</p>' : '<p>Empty. Somebody’s been growing tomatoes.</p>'
      : `<p>${name(m.prisoner)} is being held on a brig tender. Extract them or pay for their release. If you move on, they’ll have to steal a shuttle and settle a 250 CR bill.</p>${cross ? button('sb:quarrel', name(cross.who) + ' wants a word') : ''}${button('breakout', 'Board the tender')}${button('ransom', 'Buy release · 200 CR', g.credits < 200)}`,
  ]
  const wake = funeral(g)
  if (room >= 0 && room !== 4) {
    const [label, pic] = rooms[room], details = fittings(g, room), who = onDuty(g, room)
    const chat = who && conversationAt(g, room, who.id)
    const selected = Number(screen.split('-')[1] ?? 0)
    const detail = details[selected]
    const spots = details.map(([title], i) => {
      const [x, y] = points[room][i]
      return `<button style="left:${x}%;top:${y}%" data-act="sb:${room}-${i}" aria-label="${title}" aria-pressed="${selected === i}">${i + 1}</button>`
    }).join('')
    const invitation = available.find(a => a.room === room && ['job','choice','reply'].includes(phase(g,a)!))
    const visit = room !== 2 ? '' : patients(g).map(id => {
      const days = recovery(g, id)
      return visited(g, id) ? `<p><b>${name(id)} · Day ${g.day + days}</b><br>${bedside(g, id)}</p>` :
        button('aboard:visit-' + id, 'Sit with ' + name(id) + '<small>Back on day ' + (g.day + days) + '</small>')
    }).join('')
    const call = wake?.room === room ? `<div class="deckcall"><h3>${wake.title}</h3><p>${wake.text}</p>${wake.replies.map(([key,line]) => button('aboard:' + key,line)).join('')}</div>` : ''
    const activities = room === 8 ? button('origins', 'The first Coyotes · Read the comic') + button('sb:quarters-0', 'Your locker') + button('sb:book','Flight log') :
      room === 9 ? (back ? button('sb:reunion', 'After lights out · ' + name(back.who)) : '') + (talk ? button('sb:bond', name(talk.a) + ' & ' + name(talk.b)) : '') :
      room === 6 && !t.heard.includes('cutting') ? button('aboard:plant', messArt(g) === 'mess-home' ? 'Take another cutting for the mess' : 'Take a cutting for the mess') : ''
    const neighbour = (step: number) => (rooms.length + room + step) % rooms.length
    const walk = (step: number) => button('sb:' + door(neighbour(step)), (step < 0 ? '‹ ' : '') + rooms[neighbour(step)][0] + (step > 0 ? ' ›' : ''))
    return shell(label, `<div class="deckroom"><div class="deckleft">
      <div class="deckart"><img src="${art(pic)}" alt="${sceneAlt(pic)}">${spots}</div>
      <div class="deckline" aria-live="polite"><b>${selected + 1} · ${detail[0]}</b><p>${safe(detail[1])}</p></div>
      <nav>${walk(-1)}${button('sb:close','Return to duty')}${walk(1)}</nav></div>
      <article>${invitation ? button('sb:story-' + invitation.job, name(invitation.who) + ' · ' + invitation.title) : ''}${call}${who ? `<div class="deckvoice"><img src="${art(portrait(who.id)!)}" alt=""><div><b>${who.name}</b><p>“${who.line}”</p></div></div>` : ''}
      ${chat ? `<details class="deckchat"><summary>${safe(chat[0])}</summary><p>“${safe(chat[1])}”</p></details>` : ''}
      ${visit}${activities}${voices[room] ?? ''}</article></div>`, 'plan')
  }
  const duty = (i: number) => {
    const who = onDuty(g, i)
    const invite = available.find(a => a.room === i && phase(g,a) !== 'kept')
    return (who ? `<span class="duty"><img src="${art(portrait(who.id)!)}" alt="">${who.name}</span>` : '') +
      (invite ? `<small>◆ ${name(invite.who)} · Story</small>` : '')
  }
  const plan = `<div class="sbmap" style="background-image:linear-gradient(#0c0c0c22,#120c09aa),url('${art('kestrel-above')}')">${rooms.map(([label], i) => button('sb:' + door(i), '<small>' + String(i + 1).padStart(2,'0') + '</small>' + label + (i === 6 && m.prisoner >= 0 || i === wake?.room ? ' !' : '') + duty(i), room === i && i !== 4)).join('')}</div>`
  return shell(
    'Kestrel 9 · Ship plan',
    `<div class="sbgrid">${plan}<article>${screen === 'plan' ? button('sb:hands', 'Who runs the ship · Sira, Juno and Munoz' + (handsOf(g).some(waiting) ? '<small>Somebody’s got something to learn</small>' : '')) : ''}${available.length && screen === 'plan' ? button('sb:story-' + available[0].job, 'Crew stories · ' + name(available[0].who) + '<small>' + statuses[phase(g, available[0])!] + ' · ' + available[0].title + '</small>') : ''}${wake && screen === 'plan' ? button('sb:' + wake.room, rooms[wake.room][0] + ' · ' + wake.title) : ''}${dock && screen === 'plan' ? button('sb:eastDock', 'East Dock · ' + dock.title) : ''}${parley(g) && screen === 'plan' ? button('sb:parley', 'Crane’s at the airlock') : ''}${cross && screen === 'plan' ? button('sb:quarrel', name(cross.who) + ' wants a word') : ''}${back && screen === 'plan' ? button('sb:reunion', 'After lights out · ' + name(back.who) + ' & ' + name(back.gone)) : ''}${talk && screen === 'plan' ? button('sb:bond', 'After lights out · ' + name(talk.a) + ' & ' + name(talk.b)) : ''}${rooms[room] ? `<img class="sbstill" data-art="${messArt(g)}" src="${art(messArt(g))}" alt="${sceneAlt(messArt(g))}">` : `<button class="toquarters" data-act="sb:quarters"><img class="sbstill" src="${art(messArt(g))}" alt=""><span>${game ? 'Go below · ' + game.title : 'Go below'}</span></button>`}<h3>${room === 4 ? 'Who trusts who' : rooms[room]?.[0] || 'On watch'}</h3>${voices[room] ?? `<p>${m.pages.length ? safe(m.pages.at(-1)!.text) : 'Choose a compartment. The logbook keeps an illustrated record of your voyage.'}</p><p>Fitted · ${rigs[m.rig][0]}</p>${button('sb:book', 'Open the logbook')}`}</article></div>`,
  )
}

// A self-contained, script-free keepsake, including the artwork used in this particular run.
export async function exportBook(root: HTMLElement) {
  const pages = root.querySelector('.sbpages')!.cloneNode(true) as HTMLElement
  const cache = new Map<string, Promise<string>>()
  for (const image of pages.querySelectorAll('img')) {
    const src = image.src
    if (src.startsWith('data:')) continue
    if (!cache.has(src))
      cache.set(
        src,
        fetch(src)
          .then((r) => {
            if (!r.ok) throw Error(src)
            return r.blob()
          })
          .then(
            (blob) =>
              new Promise<string>((resolve, reject) => {
                const reader = new FileReader()
                reader.onload = () => resolve(String(reader.result))
                reader.onerror = reject
                reader.readAsDataURL(blob)
              }),
          ),
      )
    image.src = await cache.get(src)!
  }
  const page = `<!doctype html><meta charset="UTF-8"><title>The Coyotes of Kestrel 9</title><style>body{background:#191511;color:#ffe3ac;font:20px Georgia;margin:3%}.sbpages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:20px}figure{margin:0;background:#fff3da;color:#151211;break-inside:avoid}img{width:100%;height:300px;object-fit:cover;object-position:50% 30%}img.fullframe{height:auto}b,figcaption{display:block;padding:10px 18px}b{font:900 24px Impact,sans-serif;text-transform:uppercase}</style>${pages.outerHTML}`
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([page], { type: 'text/html' }))
  a.download = 'Kestrel-9-flight-log.html'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
