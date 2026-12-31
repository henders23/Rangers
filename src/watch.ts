import { fixTime, muster } from './engineering.ts'
import { faction, moves } from './factions.ts'
import { validMoonlet, type Moonlet } from './wagons.ts'
import { validAnswered } from './silence.ts'
import { validSix, type Six } from './air.ts'
import { validSettled, type Settled } from './order.ts'
import { validCells, type Cells } from './brig.ts'
import { validBerth, type Berth } from './berth.ts'
import { validDovi, type Dovi } from './dovi.ts'
import { validElsie, type Elsie } from './elsie.ts'
import type { Battle } from './battle.ts'
import type { Tactical } from './tactics.ts'
import type { Campaign } from './campaign.ts'
import { profiles } from './roster.ts'
import { mountOf } from './refit.ts'

export const modes = ['Story', 'Captain', 'Coyote'] as const
export type Mode = (typeof modes)[number]
export type Frame = { act: number; picture: string; title: string; text: string }
export const manifest = (seed: number, mode: Mode) => ({
  mode,
  seed: seed >>> 0,
  pages: [] as Frame[],
  goods: [0],
  rig: 0,
  // What's on each of her four gun mounts. Nought's the gun she came with.
  guns: [0, 0, 0, 0],
  upgrades: [] as number[],
  rescued: 0,
  assistance: 0,
  sorties: Array<number>(profiles.length).fill(0),
})
export type Patch = { mission: number; hull: number; job: string }
export type Manifest = ReturnType<typeof manifest> & {
  inheritance?: 'ship' | 'line'
  patches?: Patch[]
  // Whether Dovi got through to Sira, and whether anybody stayed on the line to Post Forty.
  dovi?: Dovi
  elsie?: Elsie
  berth?: Berth
  // How many of the six came off Level Four.
  six?: Six
  // What became of Orrun, and of the piece of paper.
  order?: Settled
  cells?: Cells
  moonlet?: Moonlet
  // Whoever got an answer on the way to the middle of the Harvester.
  answered?: string[]
}
// What used to be kept about the crew's friendships, the people who rang, and Crane. Older saves still carry it.
const past = ['bonds', 'promises', 'quarrels', 'seen', 'boats', 'prisoner', 'rescues', 'visits', 'pending', 'rival', 'clashes', 'hands', 'crane', 'parley', 'hails', 'truce', 'favour', 'casualties', 'rescuedBy', 'marks', 'pledge', 'rescuer', 'reconciled', 'finale', 'hollis', 'strangers', 'pairs']
export function upgradeManifest(m: Manifest) {
  for (const key of past) delete (m as Record<string, unknown>)[key]
  // What was in the shops for her has gone, and she's got the guns she came with.
  Object.assign(m, { rig: 0, guns: [0, 0, 0, 0], goods: [0], upgrades: [] })
  // Or one from before there was anybody for hire.
  while (m.sorties?.length < profiles.length) m.sorties.push(0)
}
export function validManifest(m: Manifest) {
  const int = (x: number) => Number.isSafeInteger(x) && x >= 0
  const list = (a: number[], limit: number) => Array.isArray(a) && a.every((x) => int(x) && x < limit)
  return (
    !!m &&
    modes.includes(m.mode) &&
    (m.inheritance === undefined || m.inheritance === 'ship' || m.inheritance === 'line') &&
    [m.seed, m.rescued, m.assistance].every(int) &&
    list(m.goods, rigs.length) &&
    m.goods.includes(m.rig) && !Object.hasOwn(mountOf, m.rig) &&
    list(m.guns, rigs.length) && m.guns.length === 4 && m.guns.every((n, i) => !n || (mountOf[n] === i && m.goods.includes(n))) &&
    list(m.upgrades, 4) &&
    list(m.sorties, 1e9) &&
    m.sorties.length === profiles.length &&
    m.rescued <= 9 &&
    (m.patches === undefined || (Array.isArray(m.patches) && m.patches.length <= 12 &&
      m.patches.every((p) => p && int(p.mission) && p.mission > 0 && p.mission <= 12 && int(p.hull) && p.hull > 0 && p.hull <= 190 && typeof p.job === 'string'))) &&
    validDovi(m.dovi) && validElsie(m.elsie) &&
    validBerth(m.berth) && validSix(m.six) && validSettled(m.order) && validCells(m.cells) &&
    validMoonlet(m.moonlet) && validAnswered(m.answered) &&
    Array.isArray(m.pages) &&
    m.pages.every(
      (p) =>
        p &&
        int(p.act) &&
        typeof p.picture === 'string' &&
        /^[\w-]+$/.test(p.picture) &&
        typeof p.text === 'string' &&
        typeof p.title === 'string',
    )
  )
}
export function ink(g: Campaign, picture: string, title: string, text: string) {
  const t = g.tale!,
    m = t.watch
  if (!m) return
  if (m.pages.length >= 120) m.pages.splice(1, 1)
  m.pages.push({ act: t.mission, picture, title, text })
}
export const parts = ['Weapons', 'Shields', 'Reactor', 'Bridge']
// These indices are part of the save format. Append new rigs at the end.
export const rigs = [
  ['Stock battery', 'Standard charge and two emergency orders.'],
  ['Needle rail', 'Double damage to whatever system’s exposed. 30% slower to charge.'],
  ['Ghost drive', 'Slip the first special attack. Start one shield down.'],
  ['Salvage drones', 'Patch two hull blocks on every successful interrupt. One order per fight.'],
  ['Gravity boots', 'Squad ignores drift aim penalties. One extra tile of movement in zero gravity.'],
  ['Relay beacon', 'One free squad rally per mission. Everyone standing gains 1 AP.'],
  ['Siege cannon', 'Double hull damage. 80% longer to charge.'],
  ['Breaker torpedo', 'Double hull damage. One fewer round a fight.'],
  ['Autocannon', '20 hull damage instead of 10. Strips 2 shields instead of 4, and slower.'],
  ['Swarm rack', 'Two more rounds a fight. 5 less hull damage.'],
  ['Leech coil', 'Takes one of their shields and gives it to you. Jams for 4 seconds less.'],
]
export function dispatchWatch(m: Manifest, mission: number, id: string) {
  return {
    mode: m.mode,
    mission,
    id,
    heat: [0, 0, 0, 0],
    rig: m.rig,
    guns: m.guns.slice(),
    charges: m.rig === 3 ? 1 : 2,
    pulse: 0,
    remaining: mission === 1 ? 17 : 13,
    blocked: false,
    target: -1,
    contact: -1,
    cool: 0,
    boost: 0,
    silent: 0,
    saves: 0,
    report: '',
    signal: 0,
    help: m.assistance > 0,
  }
}
export type Watch = ReturnType<typeof dispatchWatch>
// The worst any of them can do to you in one go.
export const harmOf = (w: { mode: Mode; mission: number }) => (w.mode !== 'Coyote' ? 5 : w.mission < 6 ? 6 : 7)
// What this ship's going to try next. Every side has two of these, and takes them in turn.
export const pattern = (b: Battle) => moves[faction(b.enemies[b.index])][b.watchPlan!.pulse % 2]
export function threatText(b: Battle) {
  const w = b.watchPlan!
  if (w.signal > 0 && !(w.target >= 0 && !w.blocked)) return w.report
  if (w.target >= 0)
    return w.blocked
      ? 'Stopped it. Double damage on ' + parts[w.target] + '.'
      : pattern(b).name + '! Hit their ' + parts[w.target] + ' in ' + Math.ceil(w.remaining * 2) + 's.'
  const hot = parts.filter((_, i) => armoured(w, i))
  return hot.length
    ? 'They’ve armoured ' + hot.join(' and ') + '. Switch aim, or wait ' + Math.ceil(w.cool * 2) + 's.'
    : ''
}
export const armoured = (w: Watch, i: number) =>
  w.mode !== 'Story' && w.heat[i] >= (w.mode === 'Coyote' ? 3 : 4)
function report(w: Watch, text: string) {
  w.report = text
  w.signal = 2
}
export function intercept(b: Battle, at: number, index: number) {
  const w = b.watchPlan
  if (!w) return false
  if (w.target !== at || index !== w.contact) return false
  if (!w.blocked) {
    w.blocked = true
    w.saves++
    b.deeds[1]++
    if (w.rig === 3) b.hp = Math.min(b.full, b.hp + 2)
    report(w, 'Stopped it. Hit ' + parts[at] + ' again.')
  }
  return true
}
export function bridgeTick(b: Battle, dt: number) {
  const w = b.watchPlan!
  w.cool -= dt
  if (w.cool <= 0) {
    w.heat.fill(0)
    w.cool = w.mission === 1 ? 9 : 13
  }
  w.boost = Math.max(0, w.boost - dt)
  w.silent = Math.max(0, w.silent - dt)
  w.signal = Math.max(0, w.signal - dt)
  if (w.help && b.hp <= b.full / 3) {
    w.help = false
    b.hp = Math.min(b.full, b.hp + 5)
    report(w, 'A tug’s patched 5 hull.')
  }
  // The black ship beside the star has only the one trick, and it's a good one.
  if (w.mode === 'Story' || b.star) return
  if (w.contact !== b.index) {
    w.contact = b.index
    w.heat.fill(0)
    w.target = -1
    w.blocked = false
    w.remaining = Math.max(w.remaining, 10)
  }
  w.remaining -= dt
  if (w.target < 0 && w.remaining <= 6) {
    w.target = (w.pulse * 3 + w.mission + b.index + 1) % 4
    w.signal = 0
  }
  if (w.remaining > 0) return
  if (!w.blocked) {
    const k = pattern(b)
    k.run(b, b.enemies[b.index], harmOf(w))
    report(w, k.name + '. ' + effect(b))
  }
  // On Coyote there's less time between them, once your crew have learned enough to keep up.
  w.remaining = w.mode !== 'Coyote' ? 14 : w.mission < 6 ? 13 : 10
  w.target = -1
  w.blocked = false
  w.pulse++
}
export const effect = (b: Battle) => pattern(b).text(harmOf(b.watchPlan!))
// The buttons and the command handler share the same engineering limits.
export function readyOrder(b: Battle, order: string) {
  const w = b.watchPlan, d = b.battery?.d
  if (!w?.charges || !d || (b.star && b.star.state !== 'hunted') || b.hp <= 0 || b.deploying || b.boarding || b.intrusion !== 'clear') return false
  switch (order) {
    case 'boost': return !w.boost && b.hp > 2
    case 'patch': return b.hp < b.full
    default: return false
  }
}
export function captain(b: Battle, order: string) {
  const w = b.watchPlan,
    d = b.battery?.d
  if (!w || !d || b.deploying || b.hp <= 0) return
  if (order === 'switch') {
    if (!d.started) {
      d.started = true
      d.paused = b.paused = false
    }
    const at = w.target >= 0 && !w.blocked ? w.target : parts.indexOf(d.target)
    d.target = parts[at] as typeof d.target
    d.locks.forEach((_, i) => {
      d.locks[i] = i === 2 && !b.ammo ? null : d.target
      b.battery!.hosts[i] = b.index
    })
    return
  }
  if (!readyOrder(b, order)) return
  if (order === 'boost') {
    b.hp -= 2
    w.boost = 6
    w.silent = 0
  } else if (order === 'patch') {
    b.hp = Math.min(b.full, b.hp + 5)
    w.silent = Math.max(w.silent, 3)
  }
  w.charges--
}

export function detail(m: Manifest, id: string, mission: number) {
  return {
    mode: m.mode,
    id,
    mission,
    used: [] as string[],
    mark: -1,
    attacker: -1,
    boots: m.rig === 4,
    heatUntil: 3,
    veteran: false,
    barrage: id === 'tale-heart' || id === 'tale-stand',
    support: helped(m),
    volley: 0,
    spent: 0,
    round: 0,
    reserve: 0,
  }
}
// Enough people off Redline-9, and there's a third gun.
export const helped = (m: Manifest) => m.rescued >= 6
export type Detail = ReturnType<typeof detail>
export function record(g: Campaign, won: boolean, t?: Tactical) {
  const m = g.tale!.watch!
  if (t?.detail) {
    for (const u of t.units) if (!u.hostile) m.sorties[u.id]++
    if (t.detail.barrage) g.hull = Math.max(1, g.hull - t.detail.spent * 5)
  }
  // Getting towed home isn't free.
  if (!won && m.mode !== 'Story') g.credits -= Math.min(g.credits, m.mode === 'Captain' ? 50 : 120)
  // The tug only comes once.
  if (won) m.assistance = 0
  else if (m.mode !== 'Coyote') m.assistance = 1
}
