import type { Campaign } from './campaign.ts'
import { summon, type Tactical } from './tactics.ts'
import { briefed, expected, opener } from './rival.ts'
import { onWatch } from './quarters.ts'
import { profiles } from './roster.ts'

// The charter has two pages that matter. Page one is search and rescue. Page
// nine lets a captain settle with whoever made the rescue necessary. Every
// hard call is written down on one side or the other, and the squad reads it.
export type Effect = {
  mercy?: number
  dread?: number
  credits?: number
  hull?: number
  morale?: number
  standing?: [faction: number, change: number]
  trust?: [ranger: number, change: number][]
}

export const newConduct = () => ({
  mercy: 0,
  dread: 0,
  prisoners: 0,
  executions: 0,
  open: '',
  // Kneeling enemies still waiting for an answer.
  captives: 0,
  // What you promised when you had nothing. It comes out of the next job.
  debt: 0,
  deeds: {} as Record<string, string>,
  trust: Array.from({ length: 12 }, () => 0),
  // What Mrs Thrale has sold you. The first two get used up.
  locker: { red: 0, rota: 0, burners: 0, widow: 0, hush: 0 },
  // Leave the ampoules and the rota aboard for this one.
  stow: false,
})
export type Conduct = ReturnType<typeof newConduct>
export const limit = 3
export const notorious = 6
export function validConduct(c: Conduct) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
  return (
    !!c && [c.mercy, c.dread, c.prisoners, c.executions, c.captives, c.debt].every(nat) &&
    c.open === '' &&
    !!c.deeds && typeof c.deeds === 'object' && !Array.isArray(c.deeds) &&
    Object.values(c.deeds).every((v) => typeof v === 'string') &&
    Array.isArray(c.trust) && c.trust.length === 12 &&
    c.trust.every((n) => Number.isInteger(n) && Math.abs(n) <= limit) &&
    typeof c.stow === 'boolean' && !!c.locker && ['red', 'rota', 'burners', 'widow', 'hush'].every((k) => nat(c.locker[k as 'red']) && c.locker[k as 'red'] <= 9)
  )
}

// A name travels faster than the ship. Which one do they know you by?
export function name(c: Conduct) {
  if (Math.max(c.mercy, c.dread) < notorious) return 'unproven'
  if (Math.abs(c.mercy - c.dread) < 2) return 'grey'
  return c.mercy > c.dread ? 'rescuer' : 'reaper'
}
export const dismay = (c: Conduct) => ({ unproven: 0, rescuer: 0, reaper: 10, grey: 5 })[name(c)]
// The share of health at which a cut-off enemy throws down their weapon.
export const nerve = (c: Conduct) => ({ unproven: 0.45, rescuer: 0.75, reaper: 0.25, grey: 0.45 })[name(c)]
export const steadiness = (n: number) => n * 3

export function brace(g: Campaign, t: Tactical, mission = '') {
  t.dismay = dismay(g.conduct) + 6 * (g.losses[mission] ?? 0)
  // Somebody was listening while everyone else slept.
  const ear = onWatch(g)
  if (ear) {
    if (t.extraction && !t.raid) t.grace = 1
    else if (t.wave) t.wave++
  }
  t.nerve = nerve(g.conduct)
  // Word of how you treated Ishael reached the renegades before you did.
  if (mission === 'sanctuary') t.nerve = g.conduct.deeds.rescue === 'home' ? 0.85 : g.conduct.deeds.rescue === 'rook' ? 0 : t.nerve
  // Nobody on the Marigold signed up for this.
  if (mission === 'errand') t.nerve = Math.max(0.75, t.nerve)
  // Relay Seven comes second in the story. On hard it was killing people like it came eighth.
  if (g.hard && mission === 'relay') {
    const last = t.units.findLastIndex((u) => u.inbound)
    if (last >= 0) t.units.splice(last, 1)
  }
  // What you did to them last time stays done.
  if (g.conduct.deeds['side-' + mission] === 'bad') t.side = undefined
  if (t.side) t.side.by += Number(g.orders.includes('nobody'))
  // The late decks don't wait for ever, and on hard they wait less.
  // Every time you come back, somebody has bought you a bit longer.
  if (t.chore && t.limit) t.limit += (g.hard ? ({ ninth: 0, ledger: 0, toll: 0, signal: -1 } as Record<string, number>)[t.chore] ?? -2 : 0) + (g.losses[mission] ?? 0)
  t.lockdown += g.losses[mission] ?? 0
  const locker = g.conduct.locker
  if (!t.drill && !t.defending) {
    if (locker.red && !g.conduct.stow) {
      locker.red--
      t.rush = true
    }
    if (locker.rota && !g.conduct.stow && t.units.some((u) => u.inbound)) {
      locker.rota--
      if (t.extraction && !t.raid) t.grace += 2
      else if (t.wave) t.wave += 2
    }
  }
  t.burners = locker.burners ? 3 : 0
  if (!t.drill && !t.defending) {
    // Nobody's had time to replace the ones you shot last time.
    for (let n = 1; n < (g.losses[mission] ?? 0); n++) {
      const at = t.units.findLastIndex((u) => u.inbound && !u.leader)
      if (at >= 0) t.units.splice(at, 1)
    }
    if (expected(g, mission)) {
      t.elusive = !g.rival.met
      summon(t, g.rival.level, opener(mission, g.rival.met))
    }
    t.wise = briefed(g, t.chore)
  }
  const second = t.units.find((u) => u.lead)
  if (second?.lead === 'plan') {
    if (t.extraction && !t.raid) t.grace++
    else if (t.wave) t.wave++
  }
  for (const u of t.units)
    if (u.hostile) {
      if (!g.hard) continue
      // Veterans on the other side. Reserves still wait at zero until they arrive.
      u.max += 2
      if (u.hp) u.hp += 2
      u.accuracy += 12
      u.power++
    } else {
      if (second && second !== u) {
        if (second.lead === 'care') u.hp = u.max += 2
        if (second.lead === 'stores') u.spare++
      }
      if (g.orders.includes('carry')) u.hp = u.max += 3
      if (g.orders.includes('warning')) u.speed++
      if (t.rush) u.ap = 3
      const trust = g.conduct.trust[u.id] ?? 0
      u.accuracy += steadiness(trust) + (ear === 2 ? 5 : 0)
      u.devoted ||= trust === limit
      // They still come. They take their time about it.
      if (trust === -limit) u.ap = 1
      u.scruple = trust === -limit && (u.id === V || u.id === X)
    }
}

const V = 0, X = 3

// Everything a choice costs and pays, in the words the rest of the game uses.
export const terms = (e: Effect) => [
  e.credits ? (e.credits > 0 ? '+' : '−') + Math.abs(e.credits).toLocaleString('en-GB') + ' CR' : '',
  e.mercy ? 'Page one +' + e.mercy : '',
  e.dread ? 'Page nine +' + e.dread : '',
  e.morale ? (e.morale > 0 ? '+' : '−') + Math.abs(e.morale) + ' morale' : '',
  ...(e.trust ?? []).map(([id, n]) => profiles[id].name + ' ' + (n > 0 ? '+' : '−') + Math.abs(n) + ' trust'),
].filter(Boolean).join(' · ')
export const plightStakes = {
  saved: { mercy: 1, morale: 8 } as Effect,
  rammed: { dread: 2, morale: -6, trust: [[X, -1]] } as Effect,
  lost: { morale: -6 } as Effect,
}
export const ransom = 60

// Who turns up when Teller rings round. Each of them is somebody you could have left.
const debts: [deed: string, choice: string, who: string, ship: string, hail: string][] = [
  ['echo', 'pull', 'Dace Morrow, in a lifeboat with a gun on it',
    'The Dace Morrow', 'Morrow here. I’ve been told which end the shells come out of.'],
  ['side-echo', 'saved', 'the Kittiwake. It’s two brothers, and they’ve brought soup',
    'Kittiwake', 'Kittiwake here! We heard a distress call. Is it a real one this time?'],
  ['line', 'shield', 'the Palisade ferries, crewed by people you wouldn’t let the Patrol shoot',
    'Palisade Ferry No. 6', 'This is the six o’clock from Palisade. We’re running late.'],
  ['rescue', 'home', 'Commander Ishael, who says she’s only driving',
    'Ishael’s Shuttle', 'Commander Ishael. I’m only driving. Tell him that.'],
  ['relay', 'carry', 'the voice from Relay Seven, flying a tug',
    'Relay Seven', 'You carried me out of there. It’s my turn. Mind your heads.'],
  ['witness', 'meet', 'Oona Brandt’s great-grandson and nine raiders who owe him money',
    'Nine Lives', 'Nine of us, and we all owe him money. So don’t let him die.'],
  ['convoy', 'yours', 'a Driftwatch transport. There’s a boy on the radio',
    'Driftwatch Four', 'Is that them? Is that Kestrel 9? Mum, it’s them.'],
  ['sanctuary', 'turn', 'eighteen Veyri who used to be on the other side',
    'The Eighteen', 'Last time we met you, you let us walk away. We walked here.'],
  ['heir', 'spare', 'a lighthouse. It’s brought the lighthouse',
    'The Lighthouse', 'I have never been anywhere before. It is very big. Where shall I shine it?'],
  ['auction', 'refund', 'lot nine, all forty of them, in a mining barge',
    'Lot Nine', 'Lot nine, reporting. All forty of us. Nobody’s for sale.'],
  ['bounty', 'dead', 'Marl Quill, who’s heard there’s a body to collect',
    'Finders Keepers', 'Marl Quill. I heard there was a body. I’m glad it’s not yours yet.'],
  ['errand', 'hold', 'Mrs Achterberg and the Marigold’s last two tugs',
    'Marigold Tug', 'Mrs Achterberg speaking. I’ve brought both tugs and a flask.'],
  ['comptroller', 'court', 'a court bailiff in a cutter, with paperwork',
    'Writ of Haven', 'This is an officer of the court. You’re all being served.'],
]
export const friends = (g: Campaign) => debts.filter(([deed, choice]) => g.conduct.deeds[deed] === choice).map(([, , who]) => who)

