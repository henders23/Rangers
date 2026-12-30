import type { Campaign } from './campaign.ts'
import { fieldWidth, heightAt, passable } from './battlefield.ts'
import type { Tale } from './tale.ts'
import { active, approach, distance, living, plainly, surrender, type Tactical, type Unit } from './tactics.ts'
import { ink } from './watch.ts'

// Orrun's yard. Hask was one of them, so he can walk in at the front and tell the young ones to go to bed.
// The two who were at Palisade with him would know his face. What Orrun says when he gets there is on this record
// as well, and so is whatever you say back.
type Spot = [number, number]
export type OrderPlan = {
  // Where Hask starts, where the guards sleep, what's burning in the study and where the boat is.
  gate: Spot
  bed: Spot
  fire: Spot
  boat: Spot
  // A door that only opens from the yard side.
  bolted: Spot
  // Where the old company turn up if they've something to cut off.
  ahead: Spot[]
}
export type Order = {
  // quiet: nobody's said anything. offer: he's waiting. deal: you took it. run: you didn't, or you never got to hear it.
  state: 'quiet' | 'offer' | 'deal' | 'run'
  paper: 'his' | 'fire' | 'ours' | 'ash'
  // The end of the round it's gone by.
  by: number
  // The end of the round the boat's warm enough to go.
  warm: number
  // Whoever's carrying it.
  with: number
  // The two who'd know him, and everybody from the old company. Then whoever's been sent to bed.
  old: number[]
  sent: number[]
  bed: number
  fire: number
  boat: number
  bolted: number
  ahead: number[]
  away?: true
  home?: true
}
export const Hask = 1
// How near one of the old company has to be to know him.
export const known = 3
const near = 2, burn = 3, stride = 4

export const atVow = (t: Pick<Tactical, 'plan'>) => t.plan === 'vow'
export const orrun = (t: Tactical) => t.units.find((u) => u.hostile && u.leader)!
export const isOld = (t: Tactical, e: Unit) => !!t.order?.old.includes(t.units.indexOf(e))
export const holder = (t: Tactical) => (t.order?.paper === 'ours' ? t.units.find((u) => !u.hostile && u.id === t.order!.with) : undefined)

export function setOrder(t: Tactical, plan: OrderPlan) {
  const at = ([x, y]: Spot) => y * fieldWidth + x, them = t.units.filter((u) => u.hostile)
  t.limit = 0
  t.order = { state: 'quiet', paper: 'his', by: 0, warm: 0, with: -1, old: them.filter((e) => e.role === 'Brute' || e.role === 'Howler' || e.name.startsWith('Third Recon')).map((e) => t.units.indexOf(e)), sent: [], bed: at(plan.bed), fire: at(plan.fire), boat: at(plan.boat), bolted: at(plan.bolted), ahead: plan.ahead.map(at) }
  // He's got somebody else's coat on, which used to be his.
  const hask = t.units.find((u) => !u.hostile && u.id === Hask)
  if (hask) hask.pos = at(plan.gate)
  orrun(t).speed = stride
}

const calm = (t: Tactical) => !!t.order && !!t.sneak && !t.sneak.sprung
// One of theirs, as far as anybody can tell.
export const passes = (t: Tactical, u: Unit | undefined) => calm(t) && !u?.hostile && u?.id === Hask
export const offDuty = (t: Tactical, e: Unit) => !!t.order?.sent.includes(t.units.indexOf(e)) || (t.order?.state === 'offer' && e.leader)
export const knows = (t: Tactical, e: Unit, p: number) => isOld(t, e) && distance(e.pos, p, t.field) <= known && plainly(t, e.pos, p)

// Once a round, and only the ones who've never met him.
export const canSend = (t: Tactical, u: Unit | undefined) =>
  u?.hp && u.ap && passes(t, u) && t.called !== t.round
    ? living(t, true).filter((e) => !e.inbound && !e.leader && !isOld(t, e) && !offDuty(t, e) && distance(e.pos, u.pos, t.field) <= near && plainly(t, e.pos, u.pos)).sort((a, b) => distance(a.pos, u.pos, t.field) - distance(b.pos, u.pos, t.field) || a.pos - b.pos)[0]
    : undefined
export function sendOff(t: Tactical, u: Unit) {
  const e = canSend(t, u)
  if (!e) return
  t.order!.sent.push(t.units.indexOf(e))
  t.called = t.round
  t.log = u.name + ' tells ' + e.name + ' to turn in. They salute him.'
}
// They're in, with their boots off. It'll take them a minute if there's any trouble.
export function turnIn(t: Tactical) {
  const o = t.order
  if (!o || !calm(t)) return ''
  const e = o.sent.map((i) => t.units[i]).find((v) => v.hp && !v.inbound && distance(v.pos, o.bed, t.field) <= 1)
  if (!e) return ''
  Object.assign(e, { hp: 0, inbound: true, late: 1, pos: o.bed })
  return e.name + ' has gone to bed'
}

const beside = (t: Tactical, u: Unit, p: number) => distance(u.pos, p, t.field) <= 1 && heightAt(t.field, u.pos) === heightAt(t.field, p)
// What the button does from here, if it does anything.
export function orderPress(t: Tactical, u = active(t)): string {
  const o = t.order
  if (!o || !u?.hp || !u.ap || u.hostile) return ''
  if (o.state === 'quiet') return t.sneak && !t.sneak.sprung && beside(t, u, orrun(t).pos) ? 'Talk to him' : ''
  if (o.paper === 'fire') return beside(t, u, o.fire) ? 'Save the order · −' + burn + ' HP' : ''
  const had = holder(t)
  if (o.state !== 'deal' || !had) return ''
  if (!had.hp) return u !== had && distance(u.pos, had.pos, t.field) <= 1 ? 'Take the order' : ''
  return u === had && u.pos === t.exit ? 'Get away with it' : ''
}
export function doOrder(t: Tactical) {
  const o = t.order!, u = active(t), press = orderPress(t, u)
  if (!press) return false
  u.support++
  if (o.state === 'quiet') {
    o.state = 'offer'
    o.with = u.id
    // His gun's on the hook by the door.
    orrun(t).freed = true
    t.log = 'Orrun hasn’t shouted. He’s holding out a piece of paper. He’ll wait until you end the turn.'
  } else if (o.paper === 'fire') {
    keep(t, u)
    // It hurts. It doesn't kill anybody.
    u.hp = Math.max(1, u.hp - burn)
    t.objective = -1
    t.log = u.name + ' has it out of the fire, and most of it’s still there.'
  } else if (press === 'Take the order') {
    keep(t, u)
    t.log = u.name + ' has the order. Get it to the boat.'
  } else {
    o.home = true
    t.log = 'You’re away, with Orrun’s name on a piece of paper.'
  }
  return true
}
function keep(t: Tactical, u: Unit) {
  t.order!.paper = 'ours'
  t.order!.with = u.id
  if (t.order!.state === 'deal') t.carrier = u.id
}

function stroll(t: Tactical, e: Unit, far: number) {
  const o = t.order!, cost = approach(t, o.boat, true)
  for (let n = 0; n < far && e.pos !== o.boat; n++) {
    const to = [e.pos - 1, e.pos + 1, e.pos - fieldWidth, e.pos + fieldWidth].filter((p) => (cost.get(p) ?? 99) < (cost.get(e.pos) ?? 99) && distance(p, e.pos, t.field) === 1 && passable(t.field, e.pos, p) && !t.units.some((u) => u.hp && !u.inbound && u.pos === p))[0]
    if (to === undefined) break
    t.cover = t.cover.filter((p) => p !== to)
    t.walls = t.walls.filter((p) => p !== to)
    t.cues.push({ kind: 'step', actor: t.units.indexOf(e), from: e.pos, to })
    e.pos = to
  }
}

export const answering = (t: Tactical) => t.order?.state === 'offer'
// He goes, and you get what he signed. The young ones stand aside, because he's told them to. The old ones have
// just remembered whose names are on the back of it.
export function takeIt(t: Tactical) {
  const o = t.order!, u = t.units.find((x) => x.id === o.with && !x.hostile)
  if (!answering(t) || !u) return false
  o.state = 'deal'
  keep(t, u.hp ? u : living(t, false)[0])
  t.extraction = true
  t.objective = t.exit
  for (const e of living(t, true)) if (!isOld(t, e) && !e.inbound) aside(t, e)
  // Whoever's in bed stays there.
  for (const i of o.sent) if (t.units[i].inbound) Object.assign(t.units[i], { inbound: false, gone: true })
  // They've gone round to wait by your boat.
  t.units.filter((e) => e.inbound).forEach((e, i) => (e.pos = o.ahead[i % o.ahead.length]))
  wakeUp(t)
  t.log = 'Orrun’s going. The old company’s names are on the back of that, and they want it.'
  return true
}
export function turnDown(t: Tactical) {
  if (!answering(t)) return false
  const e = orrun(t)
  startRun(t)
  // He's out of the chair before anybody's got a hand on him.
  stroll(t, e, 1)
  t.log = 'The order’s on the fire, and Orrun’s running for his boat.'
  return true
}
function aside(t: Tactical, e: Unit) {
  surrender(t, e)
  e.bound = e.freed = true
  e.guard = false
}
function wakeUp(t: Tactical) {
  t.sneak = undefined
  t.wave = t.round + 2
  for (const e of living(t, true)) if (!e.inbound) e.alert = true
}
export function startRun(t: Tactical) {
  const o = t.order
  if (!o || o.state === 'run' || o.state === 'deal') return
  // It goes up quickly. If nobody was there when he lit it there's a bit longer, for all the good it'll do.
  o.by = t.round + Number(o.state === 'quiet')
  // He'd told them to start it before he sat down to talk.
  o.warm = t.round + (o.state === 'quiet' ? 9 : 6)
  o.state = 'run'
  orrun(t).freed = false
  o.paper = 'fire'
  t.objective = o.fire
  wakeUp(t)
  // Only the ones who sleep in their boots. If it was their names on it they'd all have been up.
  for (const e of t.units.filter((v) => v.inbound && isOld(t, v)).slice(1)) Object.assign(e, { inbound: false, gone: true })
  for (const i of o.sent) if (t.units[i].inbound) t.units[i].called = true
  o.sent = []
}
export const running = (t: Tactical, e: Unit) => t.order?.state === 'run' && e.leader

// The end of the turn: the fire, and whoever's walking to a boat with his hands in his pockets.
export function orderTurn(t: Tactical) {
  const o = t.order, said: string[] = []
  if (!o) return said
  if (answering(t)) {
    turnDown(t)
    said.push('He’s stopped waiting. The order’s on the fire and he’s running')
  } else if (o.paper === 'fire' && t.round >= o.by) {
    o.paper = 'ash'
    if (t.objective === o.fire) t.objective = -1
    said.push('The order’s burnt')
  }
  const e = orrun(t)
  if (o.state === 'deal' && !o.away) {
    stroll(t, e, stride)
    if (e.pos === o.boat) {
      Object.assign(e, { gone: true, hp: 0 })
      o.away = true
      said.push('Orrun’s boat is away')
    }
  }
  return said
}
// He's on it, and it's going.
export function castOff(t: Tactical, e: Unit) {
  if (e.pos !== t.order?.boat || t.round < t.order.warm) return ''
  Object.assign(e, { gone: true, hp: 0 })
  t.order.away = true
  return 'Orrun’s boat is away, and he’s on it'
}
export function orderResult(t: Tactical): '' | 'won' | 'lost' {
  const o = t.order!, e = orrun(t)
  if (o.state === 'deal') return o.home || (!living(t, true).length && !t.units.some((u) => u.inbound)) ? 'won' : ''
  return e.hp ? '' : o.away ? 'lost' : 'won'
}
export const toBoat = (t: Tactical) => approach(t, t.order!.boat, true).get(orrun(t).pos) ?? 0
export const turnsToBoat = (t: Tactical) => Math.max(Math.ceil(toBoat(t) / orrun(t).speed), t.order!.warm - t.round + 1)

export function orderGoal(t: Tactical) {
  const o = t.order!
  if (o.state === 'quiet') return 'Get to Orrun'
  if (o.state === 'offer') return 'Answer Orrun'
  return o.state === 'deal' ? 'Get the order to the boat' : 'Stop Orrun'
}
export function orderHelp(t: Tactical) {
  const o = t.order!, hask = t.units.some((u) => u.id === Hask && !u.hostile && u.hp)
  if (o.state === 'quiet') return hask ? 'Hask can walk about in there. Keep him ' + (known + 1) + ' squares from the champion and the horn. Everybody else stays hidden.' : 'Nobody’s seen you. Get one of you upstairs, next to Orrun.'
  if (o.state === 'offer') return 'He’ll wait until you end the turn. Get everybody where you want them first.'
  if (o.state === 'deal') return holder(t)?.hp ? holder(t)!.name + ' has the order. Leave by the green square. Whoever’s kneeling won’t fight.' : 'The order’s on the ground. Stand next to ' + holder(t)?.name + ' to pick it up.'
  return 'Drop him before he gets to his boat. Pin him and he stays where he is.'
}
// One line for the panel.
export function orderText(t: Tactical) {
  const o = t.order
  if (!o) return
  if (o.state === 'quiet') {
    const e = canSend(t, active(t))
    return e ? 'Hask can send ' + e.name + ' to bed · once a turn' : passes(t, active(t)) ? 'They think Hask’s one of them' : undefined
  }
  if (o.state === 'deal') return
  if (o.state === 'offer') return '<span>Take it · He goes, and only the old company fights<br>Turn him down · He burns it, and the whole yard wakes</span>'
  const n = turnsToBoat(t)
  return '<span>Orrun’s boat goes ' + (n > 1 ? 'in ' + n + ' turns' : 'when you end the turn') + (o.paper === 'fire' ? '<br>The order’s burning upstairs · gone ' + (o.by > t.round ? 'next turn' : 'when you end the turn') : '') + '</span>'
}
export const dealTip = 'You get the order. He gets away, and only the old company comes after you.'
export const noTip = 'He burns it and runs for his boat. The whole yard wakes up. You might still get both.'

// What it came to, for whoever's asked about it later.
export type Settled = { end: 'gone' | 'dead'; paper: boolean }
export const validSettled = (s: Settled | undefined) => s === undefined || (!!s && ['gone', 'dead'].includes(s.end) && typeof s.paper === 'boolean')
export function settleOrder(g: Campaign, t: Tactical | undefined, won: boolean) {
  const m = g.tale!.watch
  if (!won || !t?.order || !m || m.order) return
  m.order = { end: t.order.state === 'deal' ? 'gone' : 'dead', paper: t.order.paper === 'ours' }
  ink(g, 'crew-hask', 'The Order at Palisade', m.order.end === 'gone' ? 'We let Orrun go. Hask has the order, with Orrun’s name on it, and he reads it most nights.' : m.order.paper ? 'Orrun’s dead. Hask got the order out of the fire. You can still read the name.' : 'Orrun’s dead, and the order went on the fire. There’s only Hask’s word for it now.')
}
export const settledLine = (t: Tale) => {
  const s = t.watch?.order
  return !s ? '' : s.end === 'gone' ? 'He is alive, and I have it in writing. I know which I needed.' : s.paper ? 'It says it was him. It does not say it was not me.' : 'He did not know my face. I would have liked it in writing.'
}
