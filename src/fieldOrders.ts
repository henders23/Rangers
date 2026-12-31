import { block } from './battle.ts'
import type { Battle } from './battle.ts'
import { deckOrder, furnace, living, spotted, type Tactical } from './tactics.ts'
import { airText, canTurn, choking, turnTip } from './air.ts'
import { canUsher, peopleText, stopped, usherTip } from './berth.ts'
import { brigText } from './brig.ts'
import { drumText } from './drum.ts'
import { freightText, inTheWay } from './freight.ts'
import { canMend, lightsText, mendTip, nextOut } from './lights.ts'
import { threat } from './manoeuvres.ts'
import { canClear, clearTip, marketText, onFoot } from './market.ts'
import { liftText } from './onward.ts'
import { orderText } from './order.ts'
import { canShore, failing, ruptureText, shoreTip } from './rupture.ts'
import { loud, shoutText, wobbly } from './shout.ts'
import { callText, doorText, wander } from './silence.ts'
import { pairText, pairThreat } from './spotting.ts'
import { aboard, canLeave } from './tasks.ts'
import { brakeTip, canBrake, onRails, wagonsText } from './wagons.ts'
import { effect, parts, readyOrder, threatText } from './watch.ts'

const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const button = (id: string, text: string, off = false, tip = '') =>
  `<button data-act="${id}" ${off ? 'disabled' : ''} title="${safe(tip)}">${text}</button>`

// What Brack's telling the gunners, in his own balloon, and his two special orders. They stay folded until they're wanted.
export function extraOrders(b: Battle, open: boolean, said = '') {
  const w = b.watchPlan
  if (!w) return ''
  const warn = w.target >= 0 && !w.blocked, target = b.battery!.d.target
  const news = warn ? threatText(b) : w.silent ? 'Guns charge again in ' + Math.ceil(w.silent * 2) + 's.' : w.mode === 'Story' && !w.signal ? '' : threatText(b)
  const order = (id: string, name: string, does: string) => button('cap:' + id, `<b>${name}</b><span>${does}</span>`, !readyOrder(b, id))
  return `${said && !warn ? `<div class="news" role="status">${safe(said)}</div>` : news ? `<div class="news${warn ? ' flare' : ''}">${news}${said ? `<span role="status">${safe(said)}</span>` : warn ? '<span>If it isn’t stopped: ' + effect(b) + '</span>' : ''}</div>` : ''}
    <button data-act="cap:switch" class="${warn ? 'alert' : ''}">${warn ? 'All guns at ' + parts[w.target] + '!' : 'Lock all on ' + target + '.'}</button>${
    w.charges ? `<button data-act="b-orders" class="more" aria-expanded="${open}">Special orders · ${w.charges}</button>${open ? `<div class="special"><div class="condition">Kestrel 9 · ${b.hp * block} hull</div>${
      order('boost', w.boost ? 'Overloading' : 'Overload', 'Guns charge twice as fast for 12 seconds. Costs 10 hull.') +
      order('patch', 'Patch', b.hp >= b.full ? 'The hull’s fine.' : 'Mends up to 25 hull. Charging pauses for 6 seconds.')}</div>` : ''}` : ''}`
}

// What this deck's doing to you, worst first. Only one of these is ever on screen at a time.
export type Note = { text: string; urgent: boolean }
export function deckNotes(t: Tactical): Note[] {
  const d = t.detail
  if (!d) return []
  const notes: Note[] = [], add = (text: string | undefined | false, urgent = false) => { if (text) notes.push({ text, urgent }) }
  const burn = furnace(t), trick = threat(t), a = t.units[d.attacker], v = t.units[d.mark]
  if (burn) {
    const danger = burn.exposed.filter((u) => !u.hostile).map((u) => u.name).join(', ')
    add(`${burn.bank} burns at turn end · −${burn.damage} HP on stripes · move or brace${danger ? ' · ' + danger : ''}`, true)
  } else if (d.id === 'tale-forge' && t.recorder >= 0) add('Cooling · first node restarts the furnace', true)
  if (t.rupture) add(ruptureText(t), !!failing(t))
  if (t.market) add(marketText(t), t.market.fire && onFoot(t).length > 0)
  if (t.air) add(airText(t), choking(t).length > 0)
  if (t.wagons) add(wagonsText(t), onRails(t).length > 0)
  if (t.freight) add(freightText(t), inTheWay(t).length > 0)
  if (t.shout) add(shoutText(t), loud(t) && wobbly(t).length > 0)
  if (t.lights) add(lightsText(t), !!nextOut(t))
  if (t.calls) {
    add(callText(t), !!wander(t))
    add(doorText(t))
  }
  if (trick) add(trick.text, !trick.stopped)
  if (t.pair) add(pairText(t), !pairThreat(t)!.stopped)
  if (a?.hp && !a.suppressed && !a.yielded && v?.hp && v.pos === d.volley && !v.guard) add(v.name + ' targeted · move, brace or pin ' + a.name, true)
  add(drumText(t), true)
  if (orderText(t)) add(orderText(t), t.order!.state === 'run')
  if (t.crossing && !(t.brig && t.brig.state !== 'all') && !((t.task?.clock || t.air) && !t.task?.got)) add(peopleText(t), stopped(t))
  if (t.slip) add(liftText(t))
  add(brigText(t))
  if (d.veteran && living(t, true).some((u) => u.leader && spotted(t, u.pos))) add('Old Iron · veteran Cantor' + (d.mode === 'Captain' ? ' · drop him to slow the hooks' : ' · +3 HP'))
  return notes
}
// The things this deck lets you do that no other one does.
export function fieldOrders(t: Tactical) {
  const d = t.detail
  if (!d) return ''
  const deck = deckOrder(t)
  const guns = d.barrage && d.reserve > 0 && d.round !== t.round && living(t, true).some((e) => !e.inbound && spotted(t, e.pos))
  const out = [
    guns && button('salvo', 'Kestrel ×' + d.reserve + ' · −5 hull', false, t.holding ? 'Pin visible Husks and prevent revival this turn. No AP cost.' : 'Once per round. Hit all visible enemies for ' + (d.support ? 3 : 2) + '. No AP cost.'),
    canBrake(t) && button('brake', 'Hold the train · 1 AP', false, brakeTip),
    canLeave(t) && button('leave', t.task!.sure === t.round ? 'Sure? ' + (9 - aboard(t)) + ' people die' : aboard(t) ? 'Cast off with ' + aboard(t) : 'Leave them · 1,000 CR', false, aboard(t) ? 'Goes now. Whoever isn’t aboard doesn’t make it.' : 'Take the slate and go now. None of the nine make it. Get anybody out and it’s 600 CR.'),
    canTurn(t) && button('turn', t.air!.to === 'tug' ? 'Send them to the ship · free' : 'Send them to the tug · free', false, turnTip(t)),
    canUsher(t) && button('usher', 'Call four across · 1 AP', false, usherTip(t)),
    canClear(t) && button('clear', 'Get four out · 1 AP', false, clearTip),
    canMend(t) && button('mend', 'Mend the fuse · 1 AP', false, mendTip),
    canShore(t) && button('hold', 'Shore up ' + t.rupture!.name.toLowerCase() + ' · 1 AP', false, shoreTip(t)),
    deck && !t.brig && button('deck', deck.name + ' · 1 AP', false, deck.tip),
  ].filter(Boolean).join('')
  return out && `<div class="fieldorders">${out}</div>`
}
