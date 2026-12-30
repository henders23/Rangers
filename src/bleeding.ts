import { heightAt } from './battlefield.ts'
import { active, distance, result, type Tactical, type Unit } from './tactics.ts'

// Going down isn't dying. There are three turns to get to them, and then it is.
// Only decks with `bleeds` set work this way, and only for whoever's `mortal`. Everybody else stays down, and gets
// brought home in a bad way.
export const turns = 3
const safe = -1
// Where somebody is when they're off the deck: on a stoker's back, or on one of the squad's.
export const away = -2

export const isDown = (t: Tactical, u: Unit) => t.bleeds && !u.hostile && !u.hp && !u.gone && !u.held && !u.dead
// Turns left to reach them, counting this one. Zero means they're not going anywhere.
export const left = (t: Tactical, u: Unit) => isDown(t, u) && u.until > 0 ? Math.max(1, Math.min(turns, u.until - t.round + 1)) : 0
export const wounded = (t: Tactical) => t.units.filter((u) => isDown(t, u))

// Nobody bleeds out in the last room. The ship goes up with whoever hasn't been carried off it.
const clocked = (t: Tactical, u: Unit) => u.mortal && !t.detail?.stand
// Whoever's just gone down starts the clock, and drops anybody they were carrying.
export function count(t: Tactical) {
  if (!t.bleeds) return
  for (const u of t.units) {
    if (u.hostile) continue
    if (u.hp) u.until = 0
    else if (isDown(t, u) && !u.until) {
      u.until = clocked(t, u) ? t.round + turns : safe
      u.fell = true
      const i = t.units.indexOf(u)
      for (const v of t.units) if (v.back === i) Object.assign(v, { back: -1, gone: false, pos: u.pos, until: clocked(t, v) ? t.round + turns : safe })
    }
  }
}
// The end of their last turn.
export function bleedOut(t: Tactical) {
  const died = wounded(t).filter((u) => u.until > 0 && t.round >= u.until)
  for (const u of died) u.dead = true
  return died.map((u) => u.name + ' is dead')
}

const Grist = 3
const medic = (u: Unit) => u.role === 'Medic'
const carrying = (t: Tactical, u: Unit) => t.units.some((v) => v.back === t.units.indexOf(u))
// What the selected soldier can do for somebody lying next to them.
export function aidFor(t: Tactical, v: Unit, u = active(t)): '' | 'raise' | 'carry' | 'staunch' {
  if (!u?.hp || !u.ap || u.hostile || !isDown(t, v) || result(t)) return ''
  if (distance(u.pos, v.pos, t.field) > 1 || heightAt(t.field, u.pos) !== heightAt(t.field, v.pos)) return ''
  if ((medic(u) || (u.id === Grist && t.detail?.gifts?.includes('hands'))) && !t.units.some((x) => x.hp && x.pos === v.pos)) return 'raise'
  // Nobody's coming back for them once the floor's going.
  if (t.slip) return carrying(t, u) ? v.until > 0 ? 'staunch' : '' : 'carry'
  return v.until > 0 ? 'staunch' : ''
}
export const aidable = (t: Tactical) => wounded(t).filter((v) => aidFor(t, v))
export function rescue(t: Tactical, v: Unit) {
  const u = active(t), how = aidFor(t, v)
  if (!how) return false
  if (how === 'raise') {
    Object.assign(v, { hp: Math.min(4, v.max), ap: 0, guard: true, until: 0 })
    t.log = u.name + ' got ' + v.name + ' back up.'
  } else if (how === 'carry') {
    Object.assign(v, { gone: true, back: t.units.indexOf(u), until: safe })
    t.log = u.name + ' has ' + v.name + ' over one shoulder. Get to the lift.'
  } else {
    v.until = safe
    t.log = u.name + ' stopped the bleeding. ' + v.name + ' will live, if we win this.'
  }
  t.cues.push({ kind: 'heal', actor: t.selected, target: t.units.indexOf(v) })
  u.support++
  u.saves++
  return true
}

// Off to the next deck. The stokers take anybody who's down back to the shuttle.
export const sentBack = (u: Unit) => !u.hostile && !u.hp && !u.dead && !u.gone
// Who never came home, once it's all over. 
export function dead(t: Tactical) {
  const won = result(t) === 'won'
  return t.units.filter((u) => {
    if (u.hostile || !u.mortal || u.hp || u.back === away) return false
    if (u.dead || !won) return true
    if (u.back >= 0) return !t.units[u.back].hp
    // Left on the slip when the lift went, or aboard when she blew.
    return !!t.slip || !!t.detail?.stand
  })
}
// Nobody left to fight, so there's time to pick everybody up.
export function gather(t: Tactical) {
  for (const u of wounded(t)) Object.assign(u, { gone: true, back: away })
}
