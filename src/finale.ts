import type { Campaign } from './campaign.ts'
import type { Line } from './pages.ts'
import type { Tactical, Unit } from './tactics.ts'
import { profiles } from './roster.ts'
import { berthCoda } from './berth.ts'
import { doviCoda } from './dovi.ts'
import { elsieCoda } from './elsie.ts'
import { hollisCoda } from './hollis.ts'
import { strangerCodas } from './strangers.ts'
import { wagonsCoda } from './wagons.ts'
import { helped, ink, type Frame } from './watch.ts'
import type { PromiseKind } from './offwatch.ts'

// The last room, and who turns up for it. Nothing here is needed to hold it.
// Whoever you got out of a locked room comes back to get one of yours out.
export type Crew = 'forge' | 'hall'
export type Debt = '' | 'paid' | 'cell' | 'large'
export type Kept = { from: number; to: number; kind: PromiseKind }
export type Finale = { out: { who: number; by: Crew }[]; kept?: Kept }
export type Stand = Finale & { crews: Crew[]; debt: Debt }
export const room = 'tale-stand'
const Brack = 0, Mule = 11
const crews: Record<Crew, { name: string; from: string; says: string; coda: string }> = {
  forge: { name: 'The stokers', from: 'Dorrie Tamm', says: 'There’s a back way out of there, Captain. Shout if somebody can’t walk.', coda: 'the stokers' },
  hall: { name: 'The recruits', from: 'The nine recruits', says: 'We’re on the back stairs. All nine of us. We can carry somebody.', coda: 'nine recruits' },
}
const known = (id: unknown): id is Crew => typeof id === 'string' && Object.hasOwn(crews, id)
export function validFinale(f: Finale | undefined) {
  const crew = (n: unknown) => Number.isInteger(n) && !!profiles[n as number]
  return f === undefined || (!!f && Array.isArray(f.out) && f.out.length <= 2 && f.out.every((o) => !!o && crew(o.who) && o.who !== Brack && known(o.by)) &&
    (f.kept === undefined || (!!f.kept && crew(f.kept.from) && crew(f.kept.to) && ['lift', 'pass'].includes(f.kept.kind))))
}

export const owing = (g: Campaign) => (Object.keys(crews) as Crew[]).filter((id) => g.tale!.watch?.hails?.[id]?.how === 'safe')
// She insures most of what gets shot at. How it's left with her is what it costs to be shot for.
export function debt(g: Campaign): Debt {
  const { fate, met } = g.rival, m = g.tale!.watch!
  if (m.truce) return 'paid'
  if (fate) return fate === 'cell' ? 'cell' : ''
  // She can only have the third gun, the one somebody else gave you. The two that came with the ship stay.
  return met && helped(m) ? 'large' : ''
}
const terms: Record<Debt, string> = {
  '': '', paid: 'Crane’s paid for a volley in the last round', cell: 'Crane’s notes are useful. Glass guards aim 10 worse', large: 'Crane’s got a lien on one of your guns. One volley fewer',
}
// Said before you choose, so nobody finds out in the room.
export const promised = (g: Campaign) => [
  ...owing(g).map((id) => crews[id].name + ' can carry one of you out'),
  ...(terms[debt(g)] ? [terms[debt(g)]] : []),
]

export function prepare(g: Campaign, t: Tactical, id: string) {
  const d = t.detail
  if (id !== room || !d) return
  d.stand = { crews: owing(g), debt: debt(g), out: [] }
  if (d.stand.debt === 'large') d.reserve = Math.min(d.reserve, 2)
  if (d.stand.debt === 'cell') for (const u of t.units) if (u.hostile) u.accuracy -= 10
}

// Fired early, one more volley only means more of them getting up at once. So hers comes at the end.
export function stock(t: Tactical) {
  if (t.detail?.stand?.debt === 'paid' && t.round === t.fuse - 1 && !t.line) t.detail.reserve++
}
const left = (s: Stand) => s.crews.filter((id) => !s.out.some((o) => o.by === id))
// Who could be handed over from here. Brack always walks.
export function handovers(t: Tactical, u: Unit | undefined, near: (a: number, b: number) => number): { who: Unit; by: Crew }[] {
  const s = t.detail?.stand
  if (!s || !u?.hp || !u.ap || u.hostile) return []
  const by = left(s)[0]
  return by ? t.units.filter((v) => !v.hostile && !v.hp && !v.gone && v.id !== Brack && near(u.pos, v.pos) <= 2).map((who) => ({ who, by })) : []
}
export function handOver(t: Tactical, who: Unit, by: Crew) {
  t.detail!.stand!.out.push({ who: who.id, by })
  who.gone = true
  t.log = crews[by].name + ' have got ' + who.name + '. They’re out.'
}
export const isOut = (t: Tactical | undefined, id: number) => !!t?.detail?.stand?.out.some((o) => o.who === id)

// The fuse is the round after the last one. Two rounds from the end, one pair can keep their word from anywhere in the room.
export const lastWord = (t: Tactical) => !!t.detail?.stand && !t.detail.stand.kept && t.round >= t.fuse - 2
export const lastPair = (t: Tactical) => {
  const d = t.detail
  if (!d || !lastWord(t)) return
  const up = (i: number) => t.units.find((u) => !u.hostile && !u.gone && u.id === i)
  for (const [key, kind] of Object.entries(d.promises)) {
    const [a, b] = key.split(':').map((i) => up(Number(i)))
    // Nobody to go back for until one of them's down.
    if (a && b && (kind === 'lift' ? !a.hp !== !b.hp : a.hp && b.hp)) return { a, b, kind }
  }
}
export function standText(t: Tactical) {
  const s = t.detail?.stand
  if (!s) return ''
  const waiting = left(s), pair = lastPair(t)
  return [
    waiting.length ? 'Back way out · ' + waiting.map((id) => crews[id].name).join(', ') : s.crews.length ? 'Back way out · Nobody left to carry' : '',
    pair ? pair.a.name + ' & ' + pair.b.name + ' · ' + (pair.kind === 'lift' ? 'Go back, from anywhere' : 'Two taps, from anywhere') : '',
  ].filter(Boolean).join('<br>')
}
export function voices(t: Tactical): [string, Line[0], string][] {
  const s = t.detail?.stand
  if (!s) return []
  const pair = lastPair(t)
  return [
    ...s.crews.map((id): [string, Line[0], string] => ['back-' + id, crews[id].from, crews[id].says]),
    ...(t.round < 2 ? [] : s.debt === 'paid' ? t.round < t.fuse - 1 ? [] : [['crane-last', 'Crane', 'I’ve paid for one, Captain. Do keep the receipt.'] as [string, Line[0], string]]
      : s.debt === 'large' ? [['crane-last', 'Crane', 'One of those guns is mine until the paperwork’s in. So sorry.'] as [string, Line[0], string]] : []),
    ...(pair ? [['last-word', pair.a.hp ? pair.a.id : pair.b.id, pair.a.id === Mule || pair.b.id === Mule ? 'YOU SAID. THIS UNIT REMEMBERS.' : pair.kind === 'lift' ? 'You remember what we said?' : 'Two taps. You remember.'] as [string, Line[0], string]] : []),
  ]
}

export function settleFinale(g: Campaign, t: Tactical | undefined, id: string, won: boolean) {
  const s = t?.detail?.stand, m = g.tale!.watch
  if (id !== room || !s || !m || !won) return
  m.finale = { out: s.out.map((o) => ({ ...o })), ...(s.kept ? { kept: { ...s.kept } } : {}) }
  for (const { who, by } of s.out) ink(g, by === 'forge' ? 'scene-errand' : 'drumstops', profiles[who].name + ' and ' + crews[by].coda, 'They took ' + profiles[who].name + ' out the back way. Nobody had asked them to come.')
  if (s.kept) {
    const { from, to, kind } = s.kept, a = profiles[from].name, b = profiles[to].name
    ink(g, kind === 'lift' ? 'stitch' : 'scene-rangers', a + ' & ' + b, kind === 'lift' ? a + ' crossed the whole room for ' + b + '.' : 'Two taps, from the far wall. ' + b + ' didn’t look round to see who it was.')
  }
}

// What became of everybody else you met. One each, and only the ones you met.
export function codas(g: Campaign): Frame[] {
  const t = g.tale!, m = t.watch
  if (!m) return []
  const page = (picture: string, title: string, text: string): Frame => ({ act: 12, picture, title, text })
  const { forge, hall } = m.hails ?? {}
  const out: Frame[] = berthCoda(g)
  if (t.choice === 'stayed') out.push(page('scene-rescue', 'Redline-9', m.rescued && m.rescued < 9 ? m.rescued + ' of them meet up every year. They book a table for nine.' : 'All nine of them meet up every year. They still argue about the bill.'))
  if (t.choice === 'left') out.push(page('redline', 'Redline-9', 'There’s a stone at Halfway with nine names on it. Brack pays for the flowers.'))
  if (forge) out.push(forge.how === 'safe' ? page('scene-errand', 'Tamm, Wick and Fen', 'They’ve got a yard of their own now. The coolant room door’s been taken off.')
    : forge.how === 'warned' ? page('mug', 'Wick', 'Wick runs a yard called Dorrie’s. He tells people she’s out.') : page('listening', 'Forty minutes of tape', 'Juno won’t have it in with the others. It’s got a shelf to itself.'))
  out.push(...wagonsCoda(g), ...hollisCoda(t), ...strangerCodas(t), ...doviCoda(t))
  if (hall) out.push(hall.how === 'safe' ? page('drumstops', 'Nine recruits', 'The youngest took up the drums. She’s dreadful.')
    : hall.how === 'warned' ? page('drumstops', 'Three recruits', 'They went to see all six families. It took them a year.') : page('listening', 'The recording', 'Hask knows which of them was late. Hask hums it that way.'))
  out.push(...elsieCoda(t))
  return out
}
// For whoever was carried out, in place of whatever else there was to say.
export function carried(g: Campaign, i: number) {
  const o = g.tale!.watch?.finale?.out.find((o) => o.who === i)
  return o && (o.by === 'forge' ? 'Carried out by three stokers. Can’t pay for a drink in any shipyard.' : 'Carried out by nine recruits. Gets nine birthday cards.')
}
export function kept(g: Campaign, i: number) {
  const k = g.tale!.watch?.finale?.kept
  if (!k || (k.from !== i && k.to !== i) || g.tale!.lost.includes(k.from) || g.tale!.lost.includes(k.to)) return
  const other = profiles[k.from === i ? k.to : k.from].name
  return k.kind === 'pass' ? 'Taps twice on ' + other + '’s door. Never says what for.' : k.from === i ? 'Went back for ' + other + '. Says it was on the way.' : 'Asks ' + other + ' how far it was across that room. It gets further.'
}
