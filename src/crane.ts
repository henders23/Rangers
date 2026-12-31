import type { Campaign } from './campaign.ts'
import { fieldCells, fieldWidth } from './battlefield.ts'
import { setPieces } from './operations.ts'
import { profiles } from './roster.ts'
import { habits, quits, role } from './rival.ts'
import { approach, distance, living, spotted, summon, visible, type Tactical, type Unit } from './tactics.ts'
import { ink } from './watch.ts'

// Crane comes to look at the damage in person, twice. The first time she takes notes and nobody can catch her.
// The second time she's read them. Whatever last hurt her decides what she brings, and she always
// gives a full turn's notice before she uses it.
export type How = 'untouched' | 'shot' | 'grenade' | 'melee'
export type Memory = { how: How; who: number }
export type Kit = 'smoke' | 'grenade' | 'coat'
export type Visit = {
  kit?: Kit
  who: number
  state: 'waiting' | 'ready' | 'done'
  // Where her grenade's going. It doesn't follow anybody.
  cells: number[]
  // The last round the smoke's still up.
  smoke: number
  hurt?: Memory
  // Where she's running to, when it's her ship and you're the one who's come aboard.
  launch?: number
}
// How it was left between you, once she'd come to the airlock and asked.
// She's been paid, you've said you're coming after her, that's over with, or you sailed without answering.
export type Parley = '' | 'paid' | 'chase' | 'over' | 'lapsed'
export const validParley = (p: Parley | undefined) => p === undefined || ['', 'paid', 'chase', 'over', 'lapsed'].includes(p)
export const courier = 'tale-courier'
export const visits = ['tale-docks', 'tale-city']
const kits: Record<How, Kit> = { untouched: 'smoke', shot: 'smoke', grenade: 'grenade', melee: 'coat' }
export const kitNames: Record<Kit, string> = { smoke: 'Smoke', grenade: 'Grenade', coat: 'Wired coat' }
const coats: Record<Kit, number> = { smoke: 0x6f8494, grenade: 0x9a7428, coat: 0x3a78a8 }

export const validMemory = (m: Memory | null | undefined) =>
  m === undefined || m === null || (!!m && Object.hasOwn(kits, m.how) && Number.isInteger(m.who) && m.who >= 0 && m.who < profiles.length)
export const settled = (g: Campaign) => !!g.rival.fate || !!g.tale?.watch?.truce
// She has what she came for after one look, so she isn't there when you try the same deck again.
export const coming = (g: Campaign, id: string) => !!g.tale?.watch && visits.includes(id) && !settled(g) && !g.losses[id]

function opening(memory?: Memory | null) {
  if (!memory) return '“Don’t get up. I’m only here for the figures.”'
  const name = profiles[memory.who].name
  return {
    untouched: '“Nobody laid a finger on me last time. I was almost insulted. I’ve brought smoke anyway.”',
    shot: '“' + name + ' shot me. It’s in the file, under expenses. So is the smoke.”',
    grenade: '“' + name + ' threw a grenade at me. I kept the pin. I’d like to return the rest.”',
    melee: '“' + name + ' got very close last time. I’ve had the coat wired.”',
  }[memory.how]
}
// What everybody who carries her kit is told about it.
function pack(t: Tactical, e: Unit, memory?: Memory | null) {
  const kit = memory ? kits[memory.how] : undefined
  t.crane = { kit, who: memory?.who ?? -1, state: 'waiting', cells: [], smoke: 0 }
  if (!kit) return
  e.coat = coats[kit]
  e.intel += ' ' + { smoke: 'Carrying smoke. Get within 3 tiles to see through it.', grenade: 'Carrying a grenade.', coat: 'The coat’s wired. Don’t end a turn next to her once it’s live.' }[kit]
}
// Her own ship. She's in the officer's place to begin with, and she's leaving.
function pursue(g: Campaign, t: Tactical) {
  const e = t.units.find((u) => u.leader), memory = g.tale!.watch!.crane
  if (!e) return
  const hp = 14 + 4 * g.rival.level
  Object.assign(e, { name: 'Crane', role, leader: false, hp, max: hp, speed: 4, alert: true, intel: 'She’s running for her launch. Pin her and she stays where she is. Hurt her badly, then pin her or cut her off, and she’ll give up.' })
  t.elusive = false
  // Her own run is the clock.
  t.limit = 0
  t.stop = '“You’re boarding me? I’ll have to find a form for that.”'
  pack(t, e, memory)
  t.crane!.launch = setPieces.courier.rows.join('').indexOf('*')
}
export const chasing = (t: Tactical) => t.crane?.launch !== undefined
export function chaseResult(t: Tactical) {
  const e = t.units.find((u) => u.role === role)
  return !e || e.gone ? 'lost' : !e.hp || e.yielded ? 'won' : ''
}
// How many turns she's got left to run, if nobody stops her.
export function runLeft(t: Tactical) {
  const e = her(t)
  if (!e || !chasing(t)) return 0
  return Math.max(1, Math.ceil((approach(t, t.crane!.launch!, true).get(e.pos) ?? 99) / e.speed))
}
export function runText(t: Tactical) {
  const e = her(t)
  if (!e || !chasing(t)) return
  const left = runLeft(t)
  if (e.suppressed) return quits(e) ? 'Crane’s pinned and hurt · End the turn and she gives up. Another shot could kill her' : 'Crane’s pinned · She can’t run this turn. Get her to ' + Math.floor(e.max * 0.4) + ' HP and she’ll give up'
  return (left === 1 ? 'Crane reaches her launch at turn end' : 'Crane reaches her launch in ' + left + ' turns') + (quits(e) ? ' · Pin her or cut her off and she’ll give up' : ' · Pin her, or stand in her way')
}
export function board(g: Campaign, t: Tactical, id: string) {
  if (id === courier) return pursue(g, t)
  if (!coming(g, id)) return
  const memory = g.tale!.watch!.crane
  t.elusive = !memory
  // At Halfway she's extra. At the Ring-City she's taken somebody's seat, so it's the same number of people.
  const seat = id === 'tale-docks' ? -1 : t.units.findLastIndex((u) => u.hostile && u.inbound && !u.leader)
  if (seat >= 0) t.units.splice(seat, 1)
  summon(t, g.rival.level, opening(memory))
  const e = t.units.find((u) => u.role === role)
  if (!e) return
  if (!memory) e.intel += ' She won’t shoot. Hurt her and she’ll leave.'
  pack(t, e, memory)
}
const her = (t: Tactical) => t.units.find((u) => u.role === role && u.hp && !u.inbound && !u.yielded)

export function kitStopped(t: Tactical) {
  const e = her(t), v = t.crane
  if (!e) return 'Crane’s out of it'
  if (e.suppressed) return 'Crane pinned'
  if (v?.kit === 'grenade' && !visible(t, e.pos, v.cells[0])) return 'Crane’s lost her throw'
}
// What's coming at the end of this turn. The panel, the tiles and the thing itself all use this.
export function kitThreat(t: Tactical) {
  const v = t.crane, e = her(t)
  if (!v?.kit || v.state !== 'ready') return
  const mode = t.detail?.mode
  const cells = v.kit === 'grenade' ? v.cells : v.kit === 'coat' && e ? fieldCells.filter((p) => distance(p, e.pos, t.field) === 1) : []
  return { kit: v.kit, cells, damage: mode === 'Story' ? 1 : mode === 'Coyote' ? 4 : 3, stopped: kitStopped(t) }
}
// With smoke to hide in she'll stay past the point where it starts to hurt.
// On her own ship she isn't going anywhere except the launch.
export const staying = (t: Tactical) => chasing(t) || t.crane?.kit === 'smoke' && (t.crane.state === 'ready' || t.crane.smoke > t.round)
// The first time she's only counting. She never fires, and she won't stay to be fired at.
export const counting = (t: Tactical, e: Unit) => !!t.crane && t.elusive && e.role === role
export const smokeAim = (t: Tactical) => (t.detail?.mode === 'Story' ? 20 : 40)
// It spoils her aim as well.
export const smoked = (t: Tactical, u: Unit, v: Unit) =>
  (v.role === role || u.role === role) && !!t.crane && t.crane.smoke >= t.round && distance(u.pos, v.pos, t.field) > 3
// Called as the squad's turn starts, and only once they can see her.
export function readyKit(t: Tactical) {
  const v = t.crane, e = her(t)
  if (!v?.kit || v.state !== 'waiting' || !e || !spotted(t, e.pos)) return
  if (v.kit === 'grenade') {
    const near = living(t, false).filter((u) => distance(u.pos, e.pos, t.field) <= 8 && visible(t, e.pos, u.pos))
      .sort((a, b) => Number(b.id === v.who) - Number(a.id === v.who) || distance(a.pos, e.pos, t.field) - distance(b.pos, e.pos, t.field))[0]
    if (!near) return
    // The middle one first. Same floor only.
    v.cells = [near.pos, ...fieldCells.filter((p) => p !== near.pos && !t.walls.includes(p) && Math.abs(p % fieldWidth - near.pos % fieldWidth) <= 1 &&
      Math.abs(Math.floor(p / fieldWidth) - Math.floor(near.pos / fieldWidth)) <= 1 && visible(t, near.pos, p))]
  }
  v.state = 'ready'
}
export function kitText(t: Tactical) {
  const k = kitThreat(t)
  if (!k) return t.crane && t.crane.smoke >= t.round && her(t) ? 'Crane’s in smoke · −' + smokeAim(t) + ' aim past 3 tiles' : undefined
  if (k.stopped) return k.stopped + ' · ' + kitNames[k.kit] + ' stopped'
  return {
    smoke: 'Crane’s smoke goes up at turn end · −' + smokeAim(t) + ' aim past 3 tiles · Pin her to stop it',
    grenade: 'Crane’s throwing one back at turn end · −' + k.damage + ' HP on the striped tiles · Move, or pin her',
    coat: 'Crane’s coat goes live at turn end · −' + k.damage + ' HP next to her · Step away, or pin her',
  }[k.kit]
}

// After the job: caught, killed, or away with something new to write down.
export function fileReport(g: Campaign, t: Tactical, won: boolean) {
  const e = t.units.find((u) => u.role === role), m = g.tale?.watch
  if (m && t.crane && chasing(t)) m.parley = 'over'
  if (!m || !t.crane || !e || e.inbound || g.rival.fate) return
  g.rival.met++
  if (!e.gone && !e.hp) {
    g.rival.fate = e.yielded ? 'shot' : 'dead'
    ink(g, 'invoices', 'File closed', 'Crane didn’t get up. Somebody picked the folder up and put it straight down again.')
  } else if (e.yielded && won) {
    g.rival.fate = 'cell'
    if (chasing(t)) burn(g)
    ink(g, 'crane-cuffed', 'One for the brig', (chasing(t) ? 'We got to the folder before the bailiffs did. ' : '') + '“I’ll need a receipt,” Crane said, and held her wrists out. There’ll be no more plate over anything.')
  } else {
    g.rival.level = Math.min(3, g.rival.level + 1)
    m.crane = t.crane.hurt ?? { how: 'untouched', who: 0 }
    const name = profiles[m.crane.who].name
    ink(g, 'crane-away', 'Crane got away', {
      untouched: 'She walked round the whole deck and nobody stopped her. She wrote that down too.',
      shot: name + ' hit her on the way out. She stopped to write down who.',
      grenade: name + '’s grenade caught her. She went back for the pin.',
      melee: name + ' got close enough to read the folder. It had ' + name + '’s name on it.',
    }[m.crane.how])
  }
}
// The same thing, once going after her stopped being a fight.
export function settleChase(g: Campaign, caught: boolean) {
  g.tale!.watch!.parley = 'over'
  g.rival.met++
  burn(g)
  if (caught) {
    g.rival.fate = 'cell'
    ink(g, 'crane-cuffed', 'One for the brig', '“I’ll need a receipt,” Crane said, and held her wrists out. There’ll be no more plate over anything.')
  } else ink(g, 'crane-away', 'Crane got away', 'She left the folder. It took Brack most of the evening to burn it.')
}
// What's said about her aboard. She doesn't speak once she can't.
export function dossier(g: Campaign) {
  const m = g.tale!.watch!, { fate } = g.rival
  if (fate === 'cell') return 'Crane’s in a cell. She’s asked for a better pen. Nobody’s plating anything.'
  if (fate) return 'There haven’t been any more reports. Her last invoice is still in the tray.'
  if (parley(g)) return 'Crane’s in our airlock with her coat buttoned. She’s come by herself, and she’d like a word.'
  if (m.parley === 'chase') return 'Crane’s courier is still in range. It won’t be once we sail.'
  if (m.parley === 'over') return 'Crane got to her launch. The reports still come, and she’s stopped signing them.'
  if (m.truce) return '“Your file is closed. Try to keep it that way.”'
  if (m.crane && g.tale!.mission <= 8 && g.rival.met < 2 && coming(g, 'tale-city')) return 'Crane’s booked passage to the Ring-City. She’ll have ' +
    { smoke: 'smoke with her', grenade: 'a grenade with her', coat: 'her coat wired' }[kits[m.crane.how]] + '. Hurt her, then pin her before she leaves, and she won’t get away twice.'
}
// Nobody's read up on the squad until somebody writes it all down again.
const burn = (g: Campaign) => { for (const k of habits) g.rival.file[k] = 0 }

// She's had two looks at you and she's still at large. So she comes and asks.
const quiet = (g: Campaign) => {
  const t = g.tale
  return !!t?.watch && t.step === 'home' && !t.news && !t.trip
}
export const parley = (g: Campaign) =>
  quiet(g) && g.tale!.mission >= 8 && g.tale!.mission <= 10 && g.rival.met > 0 && !settled(g) && !g.tale!.watch!.parley
export const pursuing = (g: Campaign) => quiet(g) && !settled(g) && g.tale!.watch!.parley === 'chase'
export const price = (g: Campaign) => (g.tale!.watch!.mode === 'Story' ? 200 : 400)
export function pitch(g: Campaign) {
  const memory = g.tale!.watch!.crane ?? { how: 'untouched', who: 0 }, name = profiles[memory.who].name
  return [
    'Crane’s in the airlock by herself, with her coat buttoned and no folder. ' + {
      untouched: '“Nobody’s laid a finger on me. It’s been very hard to write up.”',
      shot: '“' + name + ' shot me. I’m not here about that. I’ve put it under wear and tear.”',
      grenade: '“' + name + '’s grenade took my hat. I’m not here about the hat.”',
      melee: '“' + name + ' has a good arm. I’m told the feeling comes back.”',
    }[memory.how],
    '“The Concession wants you closed. So do I. They mean the ship, and I only mean the file. ' + price(g) + ' credits, and I never saw you.”',
  ]
}
export function answerCrane(g: Campaign, reply: string) {
  if (!parley(g)) return false
  const m = g.tale!.watch!
  if (reply === 'pay') {
    if (g.credits < price(g)) return false
    g.credits -= price(g)
    m.truce = true
    m.parley = 'paid'
    burn(g)
    ink(g, 'receipts', 'Paid in full', 'She counted it twice, burned her notes in our galley sink and asked for a receipt. Brack wrote her one.')
    return true
  }
  if (reply !== 'chase') return false
  m.parley = 'chase'
  ink(g, 'scene-bounty', 'No sale', '“Then I’d better get on,” Crane said. Brack gave her a head start. It seemed only fair.')
  return true
}
// You sailed, and she'd been waiting.
export function lapse(g: Campaign) {
  const m = g.tale?.watch
  if (!m || (!parley(g) && !pursuing(g))) return
  ink(g, 'receipts', 'No answer', m.parley === 'chase' ? 'Her courier was gone by the time we looked. She’d left the docking fee.' : 'Crane waited an hour in the airlock. She left a card with nothing written on it.')
  m.parley = 'lapsed'
}
// She doesn't take money from anybody who's come after her with guns.
export const refuses = (g: Campaign) => !!g.rival.fate || ['chase', 'over'].includes(g.tale!.watch!.parley ?? '')

// What there is to say about the chase, back in the mess.
export function chaseNews(g: Campaign): { title: string; picture: string; text: string; lines: [who: number, text: string][] } {
  const { fate } = g.rival
  if (fate === 'cell') return { title: 'Final demand', picture: 'crane-cuffed', text: 'Crane asked who was in charge of the cuffs. Then she asked whether they were insured.', lines: [[9, 'I’ve got her notes, Captain. You’re on page one. You’re on most of them.'], [0, 'Burn it.']] }
  if (fate) return { title: 'Final demand', picture: 'receipts', text: 'Nobody said much on the way back. Somebody had picked up her pen.', lines: [[2, 'There wasn’t anything I could do.'], [0, 'I know.']] }
  return { title: 'She got away', picture: 'crane-away', text: 'The launch went out of the far side with its lights off. She’d left the kettle on.', lines: [[9, 'She’s changed frequency. We won’t get that close again.'], [0, 'No. She’ll see to that.']] }
}

export function coda(g: Campaign) {
  const { fate, met } = g.rival, m = g.tale?.watch
  if (!m) return
  if (fate === 'cell') return 'Crane served six months. She invoiced them for it.'
  if (fate) return 'Nobody came for the folder. Juno keeps it on the shelf with the names.'
  if (m.truce) return 'Crane sends a card every year. It has an itemised total.'
  if (met) return 'Crane’s report on Kestrel 9 ran to four hundred pages. The last one says “No further action.”'
}
