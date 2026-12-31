import { fixTime, muster } from './engineering.ts'
import { faction, moves } from './factions.ts'
import { validMarks, type Mark } from './shelf.ts'
import { grudge, validHistory, type Patch, type Pledge } from './shipMemory.ts'
import { validMoonlet, type Moonlet } from './wagons.ts'
import { validAnswered } from './silence.ts'
import { validSix, type Six } from './air.ts'
import { validSettled, type Settled } from './order.ts'
import { validCells, type Cells } from './brig.ts'
import { validBerth, type Berth } from './berth.ts'
import { isOut, validFinale, type Finale, type Stand } from './finale.ts'
import type { PromiseKind } from './offwatch.ts'
import { validHails, type Hails } from './distress.ts'
import { validHollis, type Hollis } from './hollis.ts'
import { validStrangers, type Strangers } from './strangers.ts'
import { validMemory, validParley, type Memory, type Parley } from './crane.ts'
import { openQuarrel, reminded, validQuarrels, type Quarrel } from './quarrel.ts'
import { validPairs, type Gift, type Pairs } from './pairs.ts'
import { greenHands, validHands, type Hand } from './hands.ts'
import type { Battle } from './battle.ts'
import type { Tactical, Unit } from './tactics.ts'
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
  bonds: [] as string[],
  promises: {} as Record<string, PromiseKind> | undefined,
  // Older flights don't have any.
  quarrels: [] as Quarrel[] | undefined,
  seen: [] as number[],
  goods: [0],
  rig: 0,
  // What's on each of her four gun mounts. Nought's the gun she came with.
  guns: [0, 0, 0, 0],
  upgrades: [] as number[],
  rescued: 0,
  boats: [] as number[],
  prisoner: -1,
  rescues: 0,
  visits: 0,
  pending: -1,
  rival: [0, 0, 0, 0],
  clashes: 0,
  hands: greenHands(),
  // What Crane last wrote down in person.
  crane: null as Memory | null | undefined,
  // What you said when she came to the airlock.
  parley: '' as Parley | undefined,
  // Who's called for help on a job, and what became of them.
  hails: {} as Hails | undefined,
  truce: false,
  favour: false,
  assistance: 0,
  casualties: 0,
  rescuedBy: [] as number[],
  sorties: Array<number>(profiles.length).fill(0),
})
// Who was carried out of the last room, and who kept their word in it. Only there once it's happened.
export type Manifest = ReturnType<typeof manifest> & {
  inheritance?: 'ship' | 'line'
  patches?: Patch[]
  marks?: Mark[]
  pledge?: Pledge
  rescuer?: Pledge
  reconciled?: number[]
  finale?: Finale
  // Whoever's at Marker Six, and what became of her.
  hollis?: Hollis
  // What you told the other people who rang.
  strangers?: Strangers
  berth?: Berth
  // How many of the six came off Level Four.
  six?: Six
  // What became of Orrun, and of the piece of paper.
  order?: Settled
  cells?: Cells
  moonlet?: Moonlet
  // Whoever got an answer on the way to the middle of the Harvester.
  answered?: string[]
  hands?: Hand[]
  // What's going on between three pairs of them.
  pairs?: Pairs
}
export function validManifest(m: Manifest) {
  const int = (x: number) => Number.isSafeInteger(x) && x >= 0
  const list = (a: number[], limit: number) => Array.isArray(a) && a.every((x) => int(x) && x < limit)
  return (
    !!m &&
    modes.includes(m.mode) &&
    (m.inheritance === undefined || m.inheritance === 'ship' || m.inheritance === 'line') &&
    [m.seed, m.clashes, m.visits, m.rescues, m.rescued, m.assistance, m.casualties].every(int) &&
    list(m.goods, rigs.length) &&
    m.goods.includes(m.rig) && !Object.hasOwn(mountOf, m.rig) &&
    list(m.guns, rigs.length) && m.guns.length === 4 && m.guns.every((n, i) => !n || (mountOf[n] === i && m.goods.includes(n))) &&
    list(m.upgrades, 4) &&
    list(m.boats, 3) &&
    list(m.seen, 64) &&
    list(m.rival, 1e9) &&
    m.rival.length === 4 &&
    list(m.sorties, 1e9) &&
    m.sorties.length === profiles.length &&
    m.rescued <= 9 &&
    list(m.rescuedBy, 3) &&
    [m.favour, m.truce].every((v) => typeof v === 'boolean') &&
    (m.prisoner === -1 || list([m.prisoner], profiles.length)) &&
    (m.pending === -1 || list([m.pending], 64)) &&
    validQuarrels(m.quarrels) &&
    validMemory(m.crane) &&
    validParley(m.parley) &&
    validHails(m.hails) &&
    validHollis(m.hollis) && validStrangers(m.strangers) &&
    validFinale(m.finale) &&
    validBerth(m.berth) && validSix(m.six) && validSettled(m.order) && validCells(m.cells) &&
    validMoonlet(m.moonlet) && validAnswered(m.answered) &&
    validHands(m.hands) &&
    validPairs(m.pairs) &&
    Array.isArray(m.bonds) &&
    m.bonds.every((x) => typeof x === 'string' && /^\d+:\d+$/.test(x) && list(x.split(':').map(Number), profiles.length)) &&
    validHistory(m) && validMarks(m) && (m.reconciled === undefined || list(m.reconciled, profiles.length)) &&
    (m.promises === undefined ||
      (!!m.promises &&
        typeof m.promises === 'object' &&
        !Array.isArray(m.promises) &&
        Object.entries(m.promises).every(([key, kind]) => m.bonds.includes(key) && (kind === 'pass' || kind === 'lift')))) &&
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
  ['Quick rail', 'Charges 40% faster. 10 less hull damage.'],
  ['Autocannon', '20 hull damage instead of 10. Strips 2 shields instead of 4, and slower.'],
  ['Scatter flak', 'Charges a third faster. Strips 3 shields. 5 hull damage.'],
  ['Swarm rack', 'Two more rounds a fight. 5 less hull damage.'],
  ['Ferret torpedo', 'One hit knocks out a whole system. 10 less hull damage.'],
  ['Stasis coil', 'Jams a system for 6 more seconds. A third slower to charge.'],
  ['Leech coil', 'Takes one of their shields and gives it to you. Jams for 4 seconds less.'],
  ['Shield capacitor', 'Shields come back a third faster.'],
  ['Vector jets', 'Ready to dodge again in two thirds of the time.'],
  ['Point-defence guns', 'Heavy salvos do 5 less damage.'],
]
const costs: Record<number, number> = { 8: 320, 9: 280, 10: 260, 11: 300, 12: 380, 13: 300, 14: 380, 16: 300, 17: 380 }
export const rigCost = (i: number) => costs[i] ?? 350
// Guns used to share the power slot.
export function upgradeGuns(m: Manifest) {
  if (m.guns) return
  m.guns = [0, 0, 0, 0]
  if (!Object.hasOwn(mountOf, m.rig)) return
  m.guns[mountOf[m.rig]] = m.rig
  m.rig = 0
  if (Array.isArray(m.goods) && !m.goods.includes(0)) m.goods.push(0)
}
export function dispatchWatch(m: Manifest, mission: number, id: string, resolved = false) {
  const counter = m.rival.indexOf(Math.max(...m.rival))
  const rival = m.mode !== 'Story' && !m.truce && !resolved && mission >= 3 && m.clashes > 0 && id !== 'tale-ram'
  return {
    mode: m.mode,
    mission,
    id,
    rival,
    armour: rival ? counter : -1,
    counts: [0, 0, 0, 0],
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
    veil: m.rig === 2,
    saves: 0,
    ack: '' as '' | 'vent' | 'divert',
    report: '',
    signal: 0,
    help: m.favour || m.assistance > 0,
    usedHelp: false,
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
    : w.rival
      ? 'Crane’s reinforced ' + parts[w.armour] + '.'
      : ''
}
export const armoured = (w: Watch, i: number) =>
  w.mode !== 'Story' && w.heat[i] >= (w.armour === i ? (w.mode === 'Coyote' ? 2 : 3) : w.mode === 'Coyote' ? 3 : 4)
function report(w: Watch, text: string, ack: Watch['ack'] = '') {
  w.ack = ack
  w.report = text
  w.signal = 2
}
export function intercept(b: Battle, at: number, index: number) {
  const w = b.watchPlan
  if (!w) return false
  w.counts[at]++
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
    w.usedHelp = true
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
    if (w.veil) {
      w.veil = false
      report(w, 'Missed us.')
    } else {
      k.run(b, b.enemies[b.index], harmOf(w))
      report(w, k.name + '. ' + effect(b))
    }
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
    case 'veil': return w.mode !== 'Story' && !w.veil
    case 'brace': return !b.doors
    case 'vent': return b.deck.damage.some(r => r.kind === 'Fire')
    case 'divert': return b.shield >= 2 && d.charges[0] < 1 && !w.silent && b.deck.damage[0].kind !== 'Fire' && b.deck.damage[2].kind !== 'Fire'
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
  if (order === 'brace') {
    b.doors = 6
    w.silent = Math.max(3, w.silent)
    report(w, 'Bulkheads sealed · incoming fire halved')
  } else if (order === 'vent') {
    for (const room of b.deck.damage) {
      if (room.kind === 'Fire') Object.assign(room, { kind: 'Breach', remaining: Math.min(room.remaining, fixTime.Breach) })
    }
    b.deck.burn = 0
    muster(b.deck)
    report(w, 'Fires out · crews sealing breaches', 'vent')
  } else if (order === 'divert') {
    b.shield -= 2
    d.charges[0] = 1
    report(w, 'Two cells spent · main gun charged', 'divert')
  } else if (order === 'boost') {
    b.hp -= 2
    w.boost = 6
    w.silent = 0
  } else if (order === 'patch') {
    b.hp = Math.min(b.full, b.hp + 5)
    w.silent = Math.max(w.silent, 3)
  } else if (order === 'veil') w.veil = true
  else return
  w.charges--
}

export const bondKey = (a: number, b: number) => [Math.min(a, b), Math.max(a, b)].join(':')
export function detail(m: Manifest, id: string, mission: number) {
  return {
    mode: m.mode,
    id,
    mission,
    pledge: m.pledge && { ...m.pledge },
    intervened: undefined as Pledge | undefined,
    estranged: profiles.flatMap((_, i) => grudge(m, i) ? [i] : []),
    bonds: m.bonds.filter(key => !key.startsWith('0:') || !grudge(m, Number(key.slice(2)))),
    promises: { ...m.promises },
    stand: undefined as Stand | undefined,
    quarrel: undefined as Quarrel | undefined,
    saved: undefined as { from: number; to: number; kind: PromiseKind } | undefined,
    // What two of them have worked out between them, and the last round Hask shot back.
    gifts: undefined as Gift[] | undefined,
    backed: 0,
    helped: [] as string[],
    used: [] as string[],
    mark: -1,
    attacker: -1,
    beacon: m.rig === 5,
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
// Enough people off Redline-9, or the signal boat, and there's a third gun.
export const helped = (m: Manifest) => m.rescued >= 6 || m.boats.includes(2)
export type Detail = ReturnType<typeof detail>
export function remember(t: Tactical, u: Unit, v: Unit) {
  const d = t.detail
  if (!d || u === v || u.hostile || v.hostile) return
  const key = bondKey(u.id, v.id)
  if (!d.helped.includes(key)) d.helped.push(key)
}
export function record(g: Campaign, id: string, title: string, won: boolean, b?: Battle, t?: Tactical) {
  const tale = g.tale!,
    m = tale.watch!
  const notes: string[] = []
  if (b?.watchPlan) {
    const w = b.watchPlan
    m.rival = m.rival.map((n, i) => Math.floor(n / 2) + w.counts[i])
    m.clashes++
    if (w.usedHelp) {
      if (m.assistance) m.assistance = 0
      else m.favour = false
      notes.push('A tug came back for us. Munoz says we owe them a mattress.')
    }
    if (w.rival) notes.push('The Adjuster plated ' + parts[w.armour] + '. We interrupted ' + w.saves + ' attacks.')
    notes.push('Hull remaining, ' + g.hull + '.')
  }
  if (t?.detail) {
    const team = t.units.filter((u) => !u.hostile),
      down = team.filter((u) => !u.hp && u.id)
    for (const u of team) m.sorties[u.id]++
    m.casualties += down.length
    reminded(g, t)
    if (t.detail.barrage) {
      g.hull = Math.max(1, g.hull - t.detail.spent * 5)
      notes.push('Kestrel fired ' + t.detail.spent + ' support volleys.')
    }
    const rescue = t.detail.intervened
    if (rescue) {
      m.rescuer = rescue
      delete m.pledge
      ink(g, 'pulled-out', profiles[rescue.from].name + ' covered ' + profiles[rescue.to].name,
        'Three stitches for one of them. A pulse for the other. “I’ll have that back when you’re done with it.”')
    }
    for (const i of t.detail.estranged) {
      if (t.detail.helped.includes(bondKey(0,i)) || (rescue?.from === 0 && rescue.to === i)) {
        ;(m.reconciled ??= []).push(i)
        ink(g, 'stitch', profiles[i].name + ' & Brack', '“Last time you said you’d come back.”  “I know.”  “This time you did.” Trust restored.')
      }
    }
    const action = t.detail.saved
    if (action) {
      const a = profiles[action.from].name,
        b = profiles[action.to].name
      ink(
        g,
        action.kind === 'lift' ? 'stitch' : 'scene-rangers',
        a + ' & ' + b,
        action.kind === 'lift'
          ? a + ' went back for ' + b + '. The handle held.'
          : a + ' tapped the radio twice. ' + b + ' took the opening.',
      )
    }
    for (const key of t.detail.helped) {
      if (!m.bonds.includes(key)) {
        m.bonds.push(key)
        const [a, b] = key.split(':').map(Number)
        const lines = [
          '“You could have left me.”   “I did consider it.”',
          '“How much do I owe you?”   “Next time you see me fall, come running.”',
          '“You used your last dressing.”   “I was saving it for somebody ugly.”',
          '“You came back.”   “You still have my lighter.”',
        ]
        ink(
          g,
          'stitch',
          profiles[a].name + ' & ' + profiles[b].name,
          lines[(a + b) % lines.length] + ' They cover each other from now on.',
        )
      }
    }
    for (const key of t.detail.bonds) {
      const [a, b] = key.split(':').map(Number)
      const fallen = down.find((u) => (u.id === a || u.id === b) && !isOut(t, u.id))
      const other = fallen && team.find((u) => u.hp && u.id === (fallen.id === a ? b : a))
      if (fallen && other) {
        const gone = id === 'tale-stand' && won
        ink(
          g,
          gone ? 'graves' : 'bleeding',
          other.name + ' & ' + fallen.name,
          gone ? '“I know the ship is clear. I’m waiting for somebody.”' : '“They’re still breathing. Somebody give me a hand.”',
        )
        break
      }
    }
    if (t.detail.used.some((key) => key.includes(':'))) {
      const names = t.detail.used
        .filter((key) => key.includes(':'))
        .map((key) =>
          key
            .split(':')
            .map((i) => profiles[Number(i)].name)
            .join(' and '),
        )
      notes.push('Working in pairs — ' + names.join(', ') + '.')
    }
    const best = team.toSorted((a, b) => b.kills - a.kills)[0]
    if (best?.kills) notes.push(best.name + ' took down ' + best.kills + '.')
    if (down.length) notes.push('Down at the bell — ' + down.map((u) => u.name).join(', ') + '.')
    // They don't take the dead.
    const held = down.find((u) => !u.dead)
    if (
      !won &&
      held &&
      m.mode !== 'Story' &&
      m.prisoner < 0 &&
      tale.mission < 11 &&
      id !== 'tale-haul' &&
      !(g.losses[id] ?? 0)
    ) {
      m.prisoner = held.id
      openQuarrel(g)
      notes.push(held.name + ' was captured. You can bring them back before you leave.')
    }
  }
  if (!won && m.mode !== 'Story') {
    const cost = Math.min(g.credits, m.mode === 'Captain' ? 50 : 120)
    g.credits -= cost
    notes.push('Tow and salvage cost ' + cost + ' CR.')
  }
  if (!won && m.mode !== 'Coyote') m.assistance = 1
  const image: Record<string, string> = {
    'tale-ambush': 'dead-convoy',
    'tale-hull': 'flagship',
    'tale-field': 'scene-frigate',
    'tale-prow': 'slate',
    'tale-post': 'underice',
    'tale-chase': 'scene-scout',
    'tale-docks': 'halfway',
    'tale-blockade': 'world-halfway',
    'tale-convoy': 'scene-prize',
    'tale-carrier': 'scene-ledger',
    'tale-lure': 'anchor',
    'tale-black': 'halfway-gone',
    'tale-siege': 'forgewindow',
    'tale-forge': 'controls',
    'tale-city': 'world-ring',
    'tale-grid': 'twoguns',
    'tale-escort': 'warchief',
    'tale-hall': 'drumstops',
    'tale-rear': 'world-heart',
    'tale-relay': 'scene-relay',
    'tale-shell': 'scene-echo',
    'tale-ram': 'rammed',
    'tale-heart': 'glass',
    'tale-stand': 'last-stand',
    breakout: 'cell',
    'tale-courier': 'scene-bounty',
  }
  ink(
    g,
    won ? (image[id] ?? (b ? 'bothsides' : 'scene-rangers')) : 'pulled-out',
    title + (won ? '' : ' · Pulled out'),
    notes.join(' ') || 'Everybody made it back.',
  )
}
