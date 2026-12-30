import { goal } from './aims.ts'
import type { Battle } from './battle.ts'
import { maxHull, type Campaign } from './campaign.ts'
import { onClock, stations } from './duel/combat.ts'
import { deckPlan } from './operations.ts'
import { handCard, hands, handsOf, waiting } from './hands.ts'
import { profiles, recovery, unset, type settleSquad } from './roster.ts'
import type { Tactical } from './tactics.ts'
import { stages } from './outline.ts'
import { choices, grades, learnt, steps, talentInfo } from './training.ts'
import { ways } from './ways.ts'

// How it went, in numbers, before anybody says anything about it. Written down when the fight ends and
// kept in the save, so closing the window doesn't lose it.
type Hand = { id: number; gain: number; kills: number; support: number; wound: number; out: boolean; hp: number; max: number; named?: string }
type Foe = { name: string; look: string; end: 'down' | 'left' | 'taken' | 'ran'; hull: number }
export type Report = {
  kind: 'squad' | 'ship'
  title: string
  won: boolean
  goal: string
  time: number
  pay: number
  wages: number
  crew: Hand[]
  foes: Foe[]
  friends: { name: string; hull: number }[]
  ship?: { from: number; to: number; max: number; parts: string[] }
  // The three who stay aboard. Not there on reports from before they were counted.
  bridge?: { gain: number; deeds: number }[]
}
export function squadReport(g: Campaign, title: string, won: boolean, t: Tactical, lines: ReturnType<typeof settleSquad>): Report {
  const steps = stages(t)
  return {
    kind: 'squad', title, won, time: t.round, pay: 0, wages: 0, friends: [],
    goal: t.task?.goal ?? deckPlan(t)?.goal ?? steps[0]?.text.replace(/ \d\/\d$/, '') ?? '',
    crew: lines.map((l) => { const u = t.units.find((x) => !x.hostile && x.id === l.id)!; return { id: l.id, gain: l.xp, kills: u.kills, support: u.support, wound: l.wound, out: false, hp: u.hp, max: u.max } }),
    foes: t.units.filter((u) => u.hostile && !u.inbound && !u.cold).map((u) => ({ name: u.name, look: '', end: !u.hp ? 'down' : u.bound && !(u.freed && t.order) ? 'taken' : 'left', hull: 0 })),
  }
}
export function shipReport(g: Campaign, title: string, won: boolean, b: Battle, bridge: Report['bridge']): Report {
  return {
    kind: 'ship', title, won, bridge, time: Math.round(onClock(b.elapsed)), pay: 0, wages: 0, crew: [], goal: goal(b, onClock),
    foes: b.enemies.map((e) => ({ name: e.name, look: e.look ?? e.model, end: e.captured ? 'taken' : e.hp <= 0 ? 'down' : won && b.aim && b.aim.kind !== 'through' ? 'ran' : 'left', hull: Math.max(0, Math.round((100 * e.hp) / e.max)) })),
    friends: b.wing.map((a) => ({ name: a.name, hull: Math.max(0, Math.round((100 * a.d.us.hull) / a.d.us.max)) }))
      .concat(b.aim?.kind === 'guard' ? [{ name: b.aim.name, hull: Math.round((100 * b.aim.hp) / b.aim.max) }] : []),
    ship: { from: b.began.hull, to: g.hull, max: maxHull(g), parts: b.deck.damage.map((d) => d.kind) },
  }
}
export function paid(g: Campaign, r: Report, { pay, wages }: { pay: number; wages: number }) {
  r.pay = pay
  r.wages = wages
  for (const c of r.crew) c.out = recovery(g, c.id) > 0
}
const count = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0
export const validReport = (r: Report | undefined) => r === undefined || (!!r && ['squad', 'ship'].includes(r.kind) && typeof r.title === 'string' && typeof r.won === 'boolean' && typeof r.goal === 'string' &&
  [r.time, r.pay, r.wages].every(count) &&
  Array.isArray(r.crew) && r.crew.every((c) => !!profiles[c.id] && [c.gain, c.kills, c.support, c.hp, c.max].every(count) && [0, 1, 2].includes(c.wound) && typeof c.out === 'boolean' && (c.named === undefined || typeof c.named === 'string')) &&
  Array.isArray(r.foes) && r.foes.every((f) => typeof f.name === 'string' && typeof f.look === 'string' && ['down', 'left', 'taken', 'ran'].includes(f.end) && count(f.hull)) &&
  Array.isArray(r.friends) && r.friends.every((f) => typeof f.name === 'string' && count(f.hull)) &&
  (r.bridge === undefined || (Array.isArray(r.bridge) && r.bridge.length <= hands.length && r.bridge.every((h) => [h?.gain, h?.deeds].every(count)))) &&
  (r.kind === 'squad') === (r.ship === undefined) &&
  (!r.ship || ([r.ship.from, r.ship.to, r.ship.max].every(count) && Array.isArray(r.ship.parts) && r.ship.parts.length === 4 && r.ship.parts.every((p) => ['', 'Fire', 'Breach'].includes(p)))))

type Tools = { btn: (action: string, label: string, cls?: string, disabled?: boolean) => string; face: (id: number | string) => string }
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const plain = (s: string) => s.replace('maximum HP', 'health').replaceAll('HP', 'health').replace('AP', 'actions')
// How far along they are towards the next thing they can learn.
export function progress(xp: number) {
  const at = steps.findIndex((n) => xp < n), from = at > 0 ? steps[at - 1] : at < 0 ? steps.at(-1)! : 0, to = at < 0 ? from : steps[at]
  return { grade: grades[at < 0 ? steps.length : at], from, to, part: xp < to ? xp / to : 1 }
}
const harm = (c: Hand) => c.wound === 2 ? ['bad', c.hp ? 'Seriously hurt' : 'Down', c.out ? 'Misses the next job' : '10 less aim on the next job'] : c.wound === 1 ? ['sore', 'Hurt', 'Moves one tile less on the next job'] :
  c.hp < c.max ? ['', 'Scratched', 'Nothing a plaster won’t fix'] : ['good', 'Not a mark on them', '']

function hand(g: Campaign, c: Hand, r: Report, { btn, face }: Tools) {
  const m = g.roster.members[c.id], { grade, from, to, part } = progress(m.xp), was = Math.max(0, m.xp - c.gain), gone = g.tale!.lost.includes(c.id), taken = g.tale!.watch?.prisoner === c.id
  const [tone, hurt, what] = gone ? ['bad', 'Didn’t come home', ''] : taken ? ['bad', 'Captured', 'They took them. We’ll go and ask for them back'] : harm(c)
  const before = progress(was), open = !gone && learnt(m.rank, m.xp) > m.path.length, own = !gone && !open && unset(m), up = before.grade !== grade
  const start = up ? from / Math.max(1, to) : before.part
  return `<article class="hand${open || own ? ' open' : ''}"><div class="who">${face(c.id)}<div><h2>${c.id ? profiles[c.id].name : 'Captain Brack'}</h2><small>${grade} · ${profiles[c.id].role}</small></div></div>
    <p class="harm ${tone}"><b>${hurt}</b>${what ? `<span>${what}</span>` : ''}</p>
    <div class="xp"><b>+${c.gain} XP</b><small>${part < 1 ? m.xp + ' of ' + to : m.xp + ' in all'}</small><i style="--from:${start.toFixed(3)};--to:${part.toFixed(3)}"></i></div>
    <p class="tally">${c.kills} ${c.kills === 1 ? 'kill' : 'kills'} · ${c.support} ${c.support === 1 ? 'assist' : 'assists'}</p>${c.named ? `<p class="nick">${safe(c.named)}</p>` : ''}
    ${open ? `<div class="learn"><h3>${up ? 'Promoted. ' : ''}Pick an upgrade</h3>${choices(m.path, m.path.length).map((k, i) => { const [name, does] = talentInfo(c.id, k); return btn('t-learn:' + c.id + '-' + i, `<b>${name}</b><small>${plain(does)}</small>`, 'pick') }).join('')}</div>` : ''}
    ${own ? `<div class="learn own"><h3>How ${c.id ? profiles[c.id].name : 'Brack'} works</h3>${ways[c.id].map(([name, does], i) => btn('t-way:' + c.id + '-' + (i + 1), `<b>${name}</b><small>${does}</small>`, 'pick')).join('')}</div>` : ''}</article>`
}
const names = (list: Foe[]) => { const n = list.length; return n ? String(n) : 'None' }
export function reportPage(g: Campaign, r: Report, tools: Tools) {
  const { btn } = tools, end = (e: Foe['end']) => r.foes.filter((f) => f.end === e)
  const head = `<header class="opener ${r.won ? 'won' : 'lost'}"><h1>${r.won ? r.kind === 'ship' ? 'Fight won' : 'Job done' : r.kind === 'ship' ? 'Fight lost' : 'Job failed'}</h1><p>${safe(r.title)}</p></header>`
  const cr = (n: number) => n.toLocaleString('en-GB') + ' CR'
  const money = r.pay ? `<span>Paid <b>${cr(r.pay)}</b>${r.wages ? ', less ' + cr(r.wages) + ' wages' : ''}</span>` : ''
  const waits = r.crew.some((c) => { const m = g.roster.members[c.id]; return !g.tale!.lost.includes(c.id) && (learnt(m.rank, m.xp) > m.path.length || unset(m)) })
  const aboard = r.bridge && handsOf(g).some(waiting)
  const foot = `<div class="answers">${waits || aboard ? '<p>Anything you don’t pick now will wait. Tap their portrait when you want it.</p>' : ''}${btn('t-report', 'Carry on', 'go')}</div>`
  if (r.kind === 'squad') return head + `<section class="sheeted sums"><span class="aim ${r.won ? 'good' : 'bad'}"><b>${r.won ? '✓' : '✗'}</b>${safe(r.goal)}</span><span>Rounds <b>${r.time}</b></span><span>Enemies down <b>${names(end('down'))}</b></span>${end('taken').length ? `<span>Prisoners <b>${end('taken').length}</b></span>` : ''}${money}</section>
    <section class="hands n${r.crew.length}">${r.crew.map((c) => hand(g, c, r, tools)).join('')}</section>` + foot
  const s = r.ship!, lost = s.from - s.to
  return head + `<section class="sheeted sums"><span class="aim ${r.won ? 'good' : 'bad'}"><b>${r.won ? '✓' : '✗'}</b>${safe(r.goal)}</span><span>Time <b>${Math.floor(r.time / 60)}:${String(r.time % 60).padStart(2, '0')}</b></span>${money}</section>
    <section class="sheeted ours"><h2>Kestrel 9</h2><div class="plate ours"><span data-ship=""></span></div>
      <div class="hull"><b>Hull ${s.to} of ${s.max}</b><small class="${lost > 0 ? 'bad' : 'good'}">${lost > 0 ? '−' + lost + ' this fight' : 'Not a scratch'}</small><i class="${s.to < s.max / 3 ? 'low' : ''}" style="--now:${(s.to / s.max).toFixed(3)};--was:${(Math.min(s.max, s.from) / s.max).toFixed(3)}"></i></div>
      <ul class="parts">${s.parts.map((p, i) => `<li class="${p ? 'bad' : 'good'}"><b>${stations[i]}</b>${p === 'Fire' ? 'Was on fire' : p === 'Breach' ? 'Holed' : 'Working'}</li>`).join('')}</ul>
      <p>${s.parts.some(Boolean) ? 'Munoz has it all working again. The hull he’ll want paying for.' : lost > 0 ? 'Everything works. The hull wants patching in the workshop.' : 'Munoz has looked twice. He doesn’t believe it either.'}</p></section>
    <section class="sheeted theirs"><h2>${r.friends.length ? 'Everybody else' : 'Them'}</h2><ul class="fleet">${r.foes.map((f) => `<li class="${f.end}"><span data-ship="${f.look}"></span><b>${safe(f.name)}</b><small>${f.end === 'down' ? 'Destroyed' : f.end === 'taken' ? 'Captured' : f.end === 'ran' ? 'Ran for it · ' + f.hull + '% hull left' : f.hull + '% hull left'}</small></li>`).join('')}
      ${r.friends.map((f) => `<li class="friend${f.hull ? '' : ' down'}"><b>${safe(f.name)}</b><small>Yours · ${f.hull ? f.hull + '% hull left' : 'Knocked out'}</small></li>`).join('')}</ul></section>` + (r.bridge?.length ? `<section class="hands bridge">${r.bridge.map((after, i) => handCard(g, i, tools, after)).join('')}</section>` : '') + foot
}