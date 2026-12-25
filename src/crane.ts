import type { Campaign } from './campaign.ts'
import { fieldCells, fieldWidth } from './battlefield.ts'
import { profiles } from './roster.ts'
import { role } from './rival.ts'
import { distance, living, spotted, summon, visible, type Tactical, type Unit } from './tactics.ts'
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
}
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
export function board(g: Campaign, t: Tactical, id: string) {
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
  const kit = memory ? kits[memory.how] : undefined
  t.crane = { kit, who: memory?.who ?? -1, state: 'waiting', cells: [], smoke: 0 }
  if (kit) {
    e.coat = coats[kit]
    e.intel += ' ' + { smoke: 'Carrying smoke. Get within 3 tiles to see through it.', grenade: 'Carrying a grenade.', coat: 'The coat’s wired. Don’t end a turn next to her once it’s live.' }[kit]
  }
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
export const staying = (t: Tactical) => t.crane?.kit === 'smoke' && (t.crane.state === 'ready' || t.crane.smoke > t.round)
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
  if (!m || !t.crane || !e || e.inbound || g.rival.fate) return
  g.rival.met++
  if (!e.gone && !e.hp) {
    g.rival.fate = e.yielded ? 'shot' : 'dead'
    ink(g, 'invoices', 'File closed', 'Crane didn’t get up. Somebody picked the folder up and put it straight down again.')
  } else if (e.yielded && won) {
    g.rival.fate = 'cell'
    ink(g, 'cell', 'One for the brig', '“I’ll need a receipt,” Crane said, and held her wrists out. There’ll be no more plate over anything.')
  } else {
    g.rival.level = Math.min(3, g.rival.level + 1)
    m.crane = t.crane.hurt ?? { how: 'untouched', who: 0 }
    const name = profiles[m.crane.who].name
    ink(g, 'invoices', 'Crane got away', {
      untouched: 'She walked round the whole deck and nobody stopped her. She wrote that down too.',
      shot: name + ' hit her on the way out. She stopped to write down who.',
      grenade: name + '’s grenade caught her. She went back for the pin.',
      melee: name + ' got close enough to read the folder. It had ' + name + '’s name on it.',
    }[m.crane.how])
  }
}
// What's said about her aboard. She doesn't speak once she can't.
export function dossier(g: Campaign) {
  const m = g.tale!.watch!, { fate } = g.rival
  if (fate === 'cell') return 'Crane’s in a cell. She’s asked for a better pen. Nobody’s plating anything.'
  if (fate) return 'There haven’t been any more reports. Her last invoice is still in the tray.'
  if (m.truce) return '“Your file is closed. Try to keep it that way.”'
  if (m.crane && g.tale!.mission <= 8 && g.rival.met < 2 && coming(g, 'tale-city')) return 'Crane’s booked passage to the Ring-City. She’ll have ' +
    { smoke: 'smoke with her', grenade: 'a grenade with her', coat: 'her coat wired' }[kits[m.crane.how]] + '. Hurt her, then pin her before she leaves, and she won’t get away twice.'
}
export function coda(g: Campaign) {
  const { fate, met } = g.rival, m = g.tale?.watch
  if (!m) return
  if (fate === 'cell') return 'Crane served six months. She invoiced them for it.'
  if (fate) return 'Nobody came for the folder. Juno keeps it on the shelf with the names.'
  if (m.truce) return 'Crane sends a card every year. It has an itemised total.'
  if (met) return 'Crane’s report on Kestrel 9 ran to four hundred pages. The last one says “No further action.”'
}
