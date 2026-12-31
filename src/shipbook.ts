import { block } from './battle.ts'
import { chapters, decisions, decisionArt } from './missions.ts'
import { activeStories, benefit, chosenPath, phase, storyFor, stories } from './crewStories.ts'
import { jobAt, worlds } from './starmap.ts'
import { funeral, patients, visited } from './compartments.ts'
import { recovery } from './roster.ts'
import { draughts, messArt } from './houseRules.ts'
import { dockStory } from './eastDock.ts'
import { standBy } from './shipMemory.ts'
import { threat } from './manoeuvres.ts'
import { sceneAlt } from './sceneArt.ts'
import type { Campaign } from './campaign.ts'
import { portrait, type Line } from './pages.ts'
import { profiles } from './roster.ts'
import { company, complementOf, jobById } from './tale.ts'
import { parts, readyOrder, rigs, type Frame } from './watch.ts'
import { boats, doors, redline } from './crossings.ts'
import { affords, callerOf, calls } from './strangers.ts'
import { boatsOff } from './dovi.ts'
import { plea as marker } from './hollis.ts'
import { cr, dilemma, press, type Answer, type Dilemma } from './home.ts'
import { offWatch, promises, conversation } from './offwatch.ts'
import { chasing, coda, dossier, kitText, kitThreat, parley, pitch, price, pursuing, refuses, runLeft, runText } from './crane.ts'
import { asking, pairCodas } from './pairs.ts'
import { afterwards, argument, epitaph, plea, reunion } from './quarrel.ts'
import { call, calling, canRefuse, letter, price as cost } from './distress.ts'
import { drumText } from './drum.ts'
import { active, distance, chance, furnace, helper, deckOrder, pairOrder, promiseOrders, living, spotted, type Tactical } from './tactics.ts'
import { pairText, pairThreat } from './spotting.ts'
import { carried, codas, handovers, kept, lastWord, standText } from './finale.ts'
import { word } from './below.ts'
import { canClear, clearTip, marketText, onFoot } from './market.ts'
import { aboard, canLeave } from './tasks.ts'
import { orderText } from './order.ts'
import { brigText } from './brig.ts'
import { airText, canTurn, choking, turnTip } from './air.ts'
import { canUsher, peopleText, stopped, usherTip } from './berth.ts'
import { freightText, inTheWay } from './freight.ts'
import { brakeTip, canBrake, onRails, wagonsText } from './wagons.ts'
import { loud, shoutText, wobbly } from './shout.ts'
import { callText as voiceText, doorText, wander } from './silence.ts'
import { canMend, lightsText, mendTip, nextOut } from './lights.ts'
import { liftText } from './onward.ts'
import { shoreTip, canShore, failing, ruptureText } from './rupture.ts'
import { threatText, effect } from './watch.ts'
import type { Battle } from './battle.ts'
import { mendDue } from './rust.ts'

type Art = (id: string) => string
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const button = (id: string, text: string, off = false, tip = '') =>
  `<button data-act="${id}" ${off ? 'disabled' : ''} title="${safe(tip)}">${text}</button>`
// What Brack's telling the gunners, in his own balloon, and his special orders. What each one does is written on it, and they stay folded until they're wanted.
export function damageReport(b: Battle) {
  const rooms = b.deck.damage.flatMap((d, i) => d.kind
    ? [parts[i] + ' · ' + d.kind + (b.deck.teams.includes(i) ? ' (repairing)' : ' (unattended)')] : [])
  return rooms.join(' / ') || 'All stations operational'
}
export function extraOrders(b: Battle, open: boolean, said = '') {
  const w = b.watchPlan
  if (!w) return ''
  const warn = w.target >= 0 && !w.blocked, target = b.battery!.d.target
  const status = [
    b.doors ? 'Braced for ' + Math.ceil(b.doors * 2) + 's.' : '',
    w.silent ? 'Guns charge again in ' + Math.ceil(w.silent * 2) + 's.' : '',
  ].filter(Boolean).join(' ')
  const news = warn ? threatText(b) : status || (w.mode === 'Story' && !w.signal ? '' : threatText(b))
  const order = (id: string, name: string, does: string) => button('cap:' + id, `<b>${name}</b><span>${does}</span>`, !readyOrder(b, id))
  return `${said && !warn ? `<div class="news" role="status">${safe(said)}</div>` : news ? `<div class="news${warn ? ' flare' : ''}">${news}${said ? `<span role="status">${safe(said)}</span>` : warn ? '<span>If it isn’t stopped: ' + effect(b) + '</span>' : ''}</div>` : ''}
    <button data-act="cap:switch" class="${warn ? 'alert' : ''}">${warn ? 'All guns at ' + parts[w.target] + '!' : 'Lock all on ' + target + '.'}</button>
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
    (t.market ? (t.market.fire && onFoot(t).length ? alert(marketText(t)!) : `<div class="waveReadout">${marketText(t)}</div>`) : '') +
    (brigText(t) ? `<div class="waveReadout">${brigText(t)}</div>` : '') +
    (t.crossing && !(t.brig && t.brig.state !== 'all') && !((t.task?.clock || t.air) && !t.task?.got) ? (stopped(t) ? alert(peopleText(t)!) : `<div class="waveReadout">${peopleText(t)}</div>`) : '') +
    (t.air ? (choking(t).length ? alert(airText(t)!) : `<div class="waveReadout">${airText(t)}</div>`) : '') +
    (orderText(t) ? (t.order!.state === 'run' ? alert(orderText(t)!) : `<div class="waveReadout">${orderText(t)}</div>`) : '') +
    (t.wagons ? (onRails(t).length ? alert(wagonsText(t)!) : `<div class="waveReadout">${wagonsText(t)}</div>`) : '') +
    (t.shout ? (loud(t) && wobbly(t).length ? alert(shoutText(t)!) : `<div class="waveReadout">${shoutText(t)}</div>`) : '') +
    (t.calls ? (wander(t) ? alert(voiceText(t)!) : `<div class="waveReadout">${voiceText(t)}</div>`) + `<div class="waveReadout">${doorText(t)}</div>` : '') +
    (t.freight ? (inTheWay(t).length ? alert(freightText(t)!) : `<div class="waveReadout">${freightText(t)}</div>`) : '') +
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
    (drumText(t) ? alert(drumText(t)!) : '') +
    (a?.hp && !a.suppressed && !a.yielded && v?.hp && v.pos === d.volley && !v.guard
      ? alert(v.name + ' targeted · move, brace or pin ' + a.name)
      : '') +
    `<div class="fieldorders">${refusal(t)}${handovers(t, active(t), (a, b) => distance(a, b, t.field)).map(({ who, by }) => button('carry:' + who.id, 'Send ' + who.name + ' out · 1 AP', false, (by === 'forge' ? 'The stokers' : 'The recruits') + ' carry them. They’re out of the fight, and they come home.')).join('')}${guns ? button('salvo', 'Kestrel ×' + d.reserve + ' · −5 hull', false, t.holding ? 'Pin visible Husks and prevent revival this turn. No AP cost.' : 'Once per round. Hit all visible enemies for ' + (d.support ? 3 : 2) + '. No AP cost.') : ''}${canBrake(t) ? button('brake', 'Hold the train · 1 AP', false, brakeTip) : ''}${canLeave(t) ? button('leave', t.task!.sure === t.round ? 'Sure? ' + (9 - aboard(t)) + ' people die' : aboard(t) ? 'Cast off with ' + aboard(t) : 'Leave them · 1,000 CR', false, aboard(t) ? 'Goes now. Whoever isn’t aboard doesn’t make it.' : 'Take the slate and go now. None of the nine make it. Get anybody out and it’s 600 CR.') : ''}${canTurn(t) ? button('turn', t.air!.to === 'tug' ? 'Send them to the ship · free' : 'Send them to the tug · free', false, turnTip(t)) : ''}${canUsher(t) ? button('usher', 'Call four across · 1 AP', false, usherTip(t)) : ''}${canClear(t) ? button('clear', 'Get four out · 1 AP', false, clearTip) : ''}${canMend(t) ? button('mend', 'Mend the fuse · 1 AP', false, mendTip) : ''}${canShore(t) ? button('hold', 'Shore up ' + t.rupture!.name.toLowerCase() + ' · 1 AP', false, shoreTip(t)) : ''}${vows}${actions}${deck && !t.brig ? button('deck', deck.name + ' · 1 AP', false, deck.tip) : ''}${d.beacon ? button('relay', 'Rally · free', false, 'Grant everyone one action. Once per battle.') : ''}</div>`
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
  if (picture === 'post40' && ['Room for one more', 'Walking pace', 'Mind the ice', 'The ice trains'].includes(frame.title)) picture = 'wagon-run'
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
  const shell = (title: string, html: string) =>
    `<section class="shipbook"><header><h2>${title}</h2><span>${m.mode} &nbsp; / &nbsp; Hull ${g.hull} &nbsp; / &nbsp; Fuel ${t.fuel} &nbsp; / &nbsp; ${g.credits} CR</span>${button('sb:close', 'Back')}</header>${html}</section>`
  // Pages of writing, one paragraph each. A button with small print under it becomes an answer with its terms.
  const paras = (lines: string[]) => lines.join('</p><p>')
  const answer = (act: string, label: string): Answer => {
    const [words, small = ''] = label.replace('</small>', '').split('<small>')
    return { act, label: words, terms: small.split(/(?<=\.) /).filter(Boolean).map((x) => x.replace(/\.$/, '')) }
  }
  const later = (label = 'Not now') => press('sb:close', label, 'o-line')
  const unquoted = (line: string) => line.replace(/^“([^“”]*)”$/, '$1')
  const available = activeStories(g)
  const statuses = { job: 'Personal job', choice: 'Your call', reply: 'A word afterwards', wait: 'Next homecoming', kept: 'Remembered', away: 'Away' }
  const arc = storyFor(screen)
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
  const refit = screen === 'mend' && mendDue(g)
  if (refit) return dilemma(g, art, { title: refit.title, picture: refit.picture, said: refit.said(g), ask: refit.ask, tips: refit.tips, answers: [{ act: 'mend', label: refit.go }] })
  const two = asking(g).find((p) => screen === 'pair-' + p.id)
  if (two) return dilemma(g, art, { title: two.title, picture: two.picture, said: two.said, ask: two.ask,
    answers: (['yes', 'no'] as const).map((how) => ({ act: `tell:${two.id}-${how}`, label: two.answers[how].label, terms: two.answers[how].terms })), end: later() })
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
      end: chosen ? later('Back') : later(),
    })
  }
  const cross = argument(g), back = reunion(g)
  const held = m.prisoner
  if (screen === 'captive' && held >= 0)
    return dilemma(g, art, { title: name(held) + ' is captive', picture: 'room-brig', text: name(held) + ' is being held on a brig tender nearby.', ask: 'How do we get ' + name(held) + ' back?',
      tips: ['If you leave for the next mission first, ' + name(held) + ' will have to pay for a shuttle home. That costs you 250 CR.'],
      answers: [{ act: 'breakout', label: 'Board the tender', terms: ['A squad fight', 'Nothing to pay'] },
        { act: 'ransom', label: 'Pay 200 CR', terms: [name(held) + ' comes home now', ...(g.credits < 200 ? ['You’ve only got ' + cr(g.credits)] : [])], off: g.credits < 200 }],
      end: (cross ? press('sb:quarrel', name(cross.who) + ' wants a word', 'o-line') : '') + later() })
  const wake = funeral(g)
  if (screen === 'wake' && wake)
    return dilemma(g, art, { title: wake.title, picture: wake.picture, text: wake.text, ask: 'What do we say?', answers: wake.replies.map(([key, line]) => ({ act: 'aboard:' + key, label: line })), end: later() })
  const sick = patients(g).find((i) => screen === 'sick-' + i)
  if (sick !== undefined && !visited(g, sick))
    return dilemma(g, art, { title: name(sick) + ' is in the sickbay', picture: 'room-ward', ...(word(g, sick).length ? { said: word(g, sick) } : { text: 'You’ve brought tea.' }), ask: 'Back on day ' + (g.day + recovery(g, sick)), answers: [{ act: 'aboard:visit-' + sick, label: 'Sit with ' + name(sick) }], end: later() })
  // What the Adjuster's got on you, and the ways of stopping her that don't come to the airlock.
  if (screen === 'crane' && !g.rival.fate && !m.truce) {
    const hot = Math.max(...m.rival), after = pursuing(g)
    return dilemma(g, art, { title: 'Crane, the Adjuster', picture: 'face-crane', text: dossier(g) ?? 'She works for the people who insure the ships we’ve been shooting at.', ask: after ? 'She’s getting away' : 'Crane’s file on us',
      tips: [`${m.clashes} report${m.clashes === 1 ? '' : 's'} so far.`, ...(m.mode === 'Story' || !hot ? [] : ['From mission three she reinforces whichever system you hit most. That’s ' + parts[m.rival.indexOf(hot)].toLowerCase() + ' at the moment.'])],
      answers: after ? [{ act: 'terms:chase', label: 'Go after her', terms: ['One attempt, aboard her courier', '300 CR and her notes if you catch her', 'Your last chance before you leave for the next mission'] }]
        : refuses(g) ? [] : [{ act: 'deal', label: 'Settle for 450 CR', terms: ['She closes the file and stops reinforcing enemy ships', ...(m.clashes < 4 ? ['She’ll only settle after four reports'] : g.credits < 450 ? ['You’ve only got ' + cr(g.credits)] : [])], off: m.clashes < 4 || g.credits < 450 }],
      end: later() })
  }
  const talkedOver = (cast: number[], lines: string[]): Line[] => lines.map((line, n) => [cast[n], line])
  if (screen === 'quarrel' && cross)
    return dilemma(g, art, { title: name(cross.who) + ' is angry', picture: 'quarrel', said: talkedOver([cross.who, 0, cross.who], plea(cross)), ask: 'Will you go and get ' + name(cross.gone) + '?',
      tips: ['You can fetch ' + name(cross.gone) + ' any time until you leave for the next mission.', 'Neither answer commits you, but ' + name(cross.who) + ' will remember what you said and what you did.'],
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
  if (screen === 'marker')
    return dilemma(g, art, { title: marker.title, picture: marker.picture, said: marker.said, ask: marker.ask,
      answers: [{ act: 'marker:1', label: marker.go, terms: marker.terms }, { act: 'marker:0', label: marker.stay }] })
  if (screen === 'signal') {
    const c = calls[callerOf(g.tale!.watch!.pending)!]
    return dilemma(g, art, { title: c.title, picture: c.picture, said: c.said, ask: c.ask,
      answers: [{ act: 'answer:1', label: c.yes.label, terms: c.yes.terms, off: !affords(g, c) }, { act: 'answer:0', label: c.no.label, terms: c.no.terms }] })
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
      title: 'The last launches', picture: 'halfway-gone', text: 'Halfway is gone. ' + boatsOff(t) + ' boats got away. Three launches are still calling, and we’ve only got two clamps.',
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
      if (crane) frames.push({ act: 12, picture: g.rival.fate === 'cell' ? 'crane-cuffed' : g.rival.fate ? 'receipts' : 'face-crane', title: 'The Adjuster', text: crane })
      frames.push(...codas(g), ...pairCodas(t))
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
      'Flight ' + m.seed + ' · ' + frames.length + (frames.length === 1 ? ' panel' : ' panels'),
      `<div class="sbtools">${button('sb:print', 'Print / Save PDF')}${button('sb:export', 'Download illustrated HTML')}</div><div class="sbpages">${frames.map((f, i) => `<figure>${logPanel(f, art)}<b>${i + 1} / ${safe(f.title)}</b><figcaption>${safe(f.text)}</figcaption></figure>`).join('')}</div>`,
    )
  }
  // It's over, or it never applied. There's nothing to show.
  return ''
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
