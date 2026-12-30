import { fieldCells, heightAt, passable } from './battlefield.ts'
import { distance, doorClosed, living, reactionShots, spotted, visible, type Tactical, type Unit } from './tactics.ts'
import { firstRecruit, recruits, teacher } from './recruits.ts'
import { taught } from './signature.ts'

// How each of them prefers to work. Everybody gets one choice of two, early on, and it's theirs alone:
// not better numbers, but a different way of spending a turn.
export type Way = [name: string, does: string]
export const ways: [Way, Way][] = [
  [['Boots first', 'The first door or piece of cover Brack goes through each round costs no actions'],
    ['Come on, then', 'Bracing costs Brack no actions, and anybody with a gun who can see Brack shoots at Brack first']],
  [['Patience', 'If Hask hasn’t moved this round, cover and smoke don’t help whoever Hask shoots at'],
    ['Shoot and scoot', 'The first time Hask moves after a shot each round, it costs no actions']],
  [['Quick hands', 'Patching somebody up costs Teller no actions'],
    ['On your feet', 'Whoever Teller patches up gets one more action this round']],
  [['Set the legs', 'Bracing also puts Grist on overwatch'],
    ['Demolition', 'Any crate or rock Grist fires at comes apart in one burst']],
  [['Nobody saw', 'Killing somebody hides Sira until next round, or until Sira attacks again'],
    ['Pointing them out', 'Once a round, stopping within 4 tiles of an enemy marks them. The next hit on them does 2 more damage']],
  [['Doorman', 'Overwatch costs AX-4 one action, not all of them'],
    ['Stay where you are', 'Anybody AX-4 hits on overwatch is pinned as well']],
  [['Short fuse', 'The first grenade Dutch throws each round costs no actions'],
    ['Ringing ears', 'Anybody who lives through one of Dutch’s grenades is pinned']],
  [['Dancing shoes', 'The first time Ossa moves after a strike each round, it costs no actions'],
    ['Manners', 'Anybody who lives through Ossa’s strike is pinned']],
  [['Moving wall', 'When Psalm stops moving, everybody beside Psalm is braced'],
    ['I saw that', 'Anybody who shoots at Psalm, or at somebody beside Psalm, is marked. The next hit on them does 2 more damage']],
  [['Go ahead', 'When Juno braces, the nearest Coyote within 4 tiles gets one more action'],
    ['Crossed wires', 'Enemies within 6 tiles of Juno can’t hear their leader: no orders, and nobody to steady them']],
  [['Sweep', 'Pinning somebody also pins everybody beside them'],
    ['Big mouth', 'The first time Moth pins somebody each round, it costs no actions']],
  [['Wide load', 'Enemies lose 20 aim against anybody beside Mule'],
    ['Spare boxes', 'Twice a job, stopping beside somebody with no grenade gives them one']],
  [['Not on my door', 'Once a round, Yale takes a shot meant for somebody beside Yale, at half damage'],
    ['Mind the step', 'Anybody who lives through Yale’s strike is shoved back a tile']],
  [['Itemised', 'Anybody Tally hits is marked. The next hit on them does 2 more damage'],
    ['Stocktake', 'Tally always knows where every enemy within 10 tiles is, whatever’s in the way']],
  [['Straight at them', 'Vohn’s first move each round costs no actions if it ends beside an enemy'],
    ['Loud about it', 'When Vohn kills somebody up close, every enemy within 5 tiles is shaken']],
]
for (const i of recruits.keys()) {
  const id = firstRecruit + i
  ways.push(ways[teacher(id)].map(([name, does]) => Object.defineProperty([name, ''], 1, { get: () => taught(id, does), enumerable: true })) as [Way, Way])
}
export const wayOf = (id: number, way: number): Way | undefined => ways[id]?.[way - 1]
export const has = (u: Unit, id: number, way: number) => !u.hostile && teacher(u.id) === id && u.way === way

export type Turn = { cmd: string; from: number; kills: number; struck: boolean; hp: Map<Unit, number> }
export const starting = (t: Tactical, u: Unit, cmd: string): Turn =>
  ({ cmd, from: u.pos, kills: u.kills, struck: u.struck, hp: new Map(t.units.map((v) => [v, v.hp])) })
const beside = (t: Tactical, u: Unit, v: Unit) => u !== v && distance(u.pos, v.pos, t.field) === 1

// What their way of working adds to the order they've just carried out. `v` is whoever it was aimed at.
export function afterwards(t: Tactical, u: Unit, was: Turn, v?: Unit) {
  if (!u.way || !t.field) return
  const { cmd } = was, notes: string[] = [], killed = u.kills > was.kills
  // Once a round each, for the ones that give an action back.
  const free = (when: boolean) => {
    if (!when || u.knack) return
    u.knack = true
    u.ap++
    notes.push('No actions spent')
  }
  const mates = living(t, false)
  if (has(u, 0, 1)) free(cmd === 'open' || cmd === 'break')
  if (has(u, 0, 2)) free(cmd === 'guard')
  if (has(u, 1, 2)) free(cmd === 'move' && was.struck)
  if (has(u, 7, 1)) free(cmd === 'move' && was.struck)
  if (has(u, 2, 1)) free(cmd === 'heal')
  if (has(u, 2, 2) && cmd === 'heal') {
    const up = mates.find((w) => w.hp > (was.hp.get(w) ?? w.hp))
    if (up) {
      up.ap++
      notes.push(up.name + ' gets another action')
    }
  }
  if (has(u, 3, 1) && cmd === 'guard') {
    u.watch = Math.max(u.watch, reactionShots(u))
    notes.push('On overwatch as well')
  }
  if (has(u, 4, 1) && killed && cmd !== 'grenade' && cmd !== 'break') {
    u.unseen = true
    notes.push('Nobody saw where it came from')
  }
  if (has(u, 4, 2) && cmd === 'move' && !u.knack) {
    const e = living(t, true).filter((e) => !e.marked && !e.yielded && spotted(t, e.pos) && visible(t, u.pos, e.pos) && distance(u.pos, e.pos, t.field) <= 4)
      .sort((a, b) => distance(u.pos, a.pos, t.field) - distance(u.pos, b.pos, t.field))[0]
    if (e) {
      u.knack = e.marked = true
      notes.push(e.name + ' marked')
    }
  }
  if (has(u, 6, 1)) free(cmd === 'grenade')
  if (has(u, 6, 2) && cmd === 'grenade') {
    const dazed = living(t, true).filter((e) => e.hp < (was.hp.get(e) ?? e.hp) && !e.yielded)
    for (const e of dazed) e.suppressed = true
    if (dazed.length) notes.push(dazed.length + ' pinned')
  }
  if (has(u, 7, 2) && cmd === 'melee' && v?.hp && !v.yielded) {
    v.suppressed = true
    notes.push(v.name + ' pinned')
  }
  if (has(u, 8, 1) && cmd === 'move') {
    const near = mates.filter((w) => beside(t, u, w) && !w.guard)
    for (const w of near) w.guard = true
    if (near.length) notes.push(near.map((w) => w.name).join(' and ') + ' braced')
  }
  if (has(u, 9, 1) && cmd === 'guard') {
    const w = mates.filter((w) => w !== u && distance(u.pos, w.pos, t.field) <= 4).sort((a, b) => distance(u.pos, a.pos, t.field) - distance(u.pos, b.pos, t.field))[0]
    if (w) {
      w.ap++
      notes.push(w.name + ' gets another action')
    }
  }
  if (has(u, 10, 1) && cmd === 'suppress' && v) {
    const near = living(t, true).filter((e) => beside(t, v, e) && !e.suppressed && !e.yielded && spotted(t, e.pos))
    for (const e of near) e.suppressed = true
    if (near.length) notes.push(near.map((e) => e.name).join(' and ') + ' pinned too')
  }
  if (has(u, 10, 2)) free(cmd === 'suppress')
  if (has(u, 11, 2) && cmd === 'move' && u.boxes) {
    const w = mates.find((w) => beside(t, u, w) && !w.grenade)
    if (w) {
      u.boxes--
      w.grenade = true
      notes.push(w.name + ' has a grenade again')
    }
  }
  if (has(u, 12, 2) && cmd === 'melee' && v?.hp && !v.yielded && v.body !== 'walker') {
    const to = v.pos + (v.pos - u.pos)
    // Not off the board, through a wall, or on top of somebody. Conduits are their problem.
    if (fieldCells.includes(to) && distance(v.pos, to, t.field) === 1 && passable(t.field, v.pos, to) && !doorClosed(t, to) &&
      !t.cover.includes(to) && !t.units.some((w) => w.hp && w.pos === to) && Math.abs(heightAt(t.field, to) - heightAt(t.field, v.pos)) < 0.6) {
      t.cues.push({ kind: 'step', actor: t.units.indexOf(v), from: v.pos, to })
      v.pos = to
      notes.push(v.name + ' shoved back')
    }
  }
  if (has(u, 13, 1) && cmd === 'shoot' && v?.hp && !v.yielded && v.hp < (was.hp.get(v) ?? 0)) {
    v.marked = true
    notes.push(v.name + ' marked')
  }
  if (has(u, 14, 1)) free(cmd === 'move' && living(t, true).some((e) => !e.yielded && beside(t, u, e)))
  if (has(u, 14, 2) && cmd === 'melee' && killed) {
    const near = living(t, true).filter((e) => !e.yielded && e.body !== 'drone' && e.body !== 'walker' && distance(u.pos, e.pos, t.field) <= 5)
    for (const e of near) e.shaken = true
    if (near.length) notes.push(near.length + ' shaken')
  }
  if (cmd === 'shoot' || cmd === 'melee') u.struck = true
  if (cmd === 'move') u.struck = false
  if (notes.length) t.log = t.log.replace(/\.$/, '') + ' · ' + notes.join(' · ') + '.'
}
// Nothing between Hask and them that Hask hasn't already thought about.
export const patient = (u: Unit) => has(u, 1, 1) && u.pos === u.began
// Everybody with a gun would rather it was Brack.
export const baited = (squad: Unit[], sees: (u: Unit) => boolean) => squad.find((u) => has(u, 0, 2) && sees(u))
// Orders that don't arrive.
export const jammed = (t: Tactical, e: Unit) => living(t, false).some((u) => has(u, 9, 2) && distance(u.pos, e.pos, t.field) <= 6)
// Whoever puts themselves in the way without being asked.
export const volunteer = (t: Tactical, v: Unit) => living(t, false).find((w) => has(w, 12, 1) && !w.knack && beside(t, w, v))
export const witness = (t: Tactical, v: Unit) => living(t, false).some((w) => has(w, 8, 2) && (w === v || beside(t, w, v)))
export const sheltering = (t: Tactical, v: Unit) => living(t, false).some((w) => has(w, 11, 1) && beside(t, w, v))
export const counted = (t: Tactical) => {
  const tally = living(t, false).find((u) => has(u, 13, 2))
  return tally ? t.units.filter((e) => e.hostile && e.hp && !e.inbound && distance(tally.pos, e.pos, t.field) <= 10) : []
}
