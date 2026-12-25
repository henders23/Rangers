import { fieldWidth, heightAt, passable } from './battlefield.ts'
import { covered, distance, living, spotted, visible, type Tactical, type Unit } from './tactics.ts'

export type Manoeuvre = { kind: 'hook' | 'feint'; actor: number; target: number; from: number; to: number; mark: number }
const free = (t: Tactical, from: number, to: number) =>
  spotted(t, to) && distance(from, to, t.field) === 1 && passable(t.field, from, to) &&
  !t.cover.includes(to) && !t.units.some(u => (u.hp || u.inbound) && u.pos === to) &&
  !t.field!.live.includes(to) && !t.rupture?.cells.includes(to)

// Pick a visible destination now. Neither trick can retarget after the player has moved.
export function planMove(t: Tactical) {
  t.manoeuvre = undefined
  if (!t.field || t.husks || !t.detail || t.detail.mode === 'Story' || !['human', 'veyri'].includes(t.force)) return
  const hook = t.force === 'veyri'
  for (const e of living(t, true)) {
    if (e.inbound || e.role === 'Adjuster' || !spotted(t, e.pos)) continue
    for (const a of living(t, false)) {
      const d = distance(e.pos, a.pos, t.field)
      if (a.unseen || d > (hook ? 6 : e.range) || !visible(t, e.pos, a.pos)) continue
      const origin = hook ? a.pos : e.pos
      const options = [-1, 1, -fieldWidth, fieldWidth].map(n => origin + n)
        .filter(p => free(t, origin, p) && (hook ? distance(e.pos, p, t.field) < d : distance(a.pos, p, t.field) > d))
        .sort((p,q) => (Number(covered(t,q)) - Number(covered(t,p))) * (hook ? -1 : 1))
      if (!options.length) continue
      t.manoeuvre = { kind: hook ? 'hook' : 'feint', actor: t.units.indexOf(e), target: t.units.indexOf(a),
        from: e.pos, mark: a.pos, to: options[0] }
      return
    }
  }
}
export function threat(t: Tactical) {
  const m = t.manoeuvre
  if (!m) return
  const actor = t.units[m.actor], target = t.units[m.target], hook = m.kind === 'hook'
  const stopped = !actor.hp || actor.inbound || actor.suppressed || actor.yielded || actor.pos !== m.from ||
    !target.hp || target.guard || target.unseen || target.pos !== m.mark || !spotted(t, m.from) ||
    !visible(t, m.from, m.mark) || !free(t, hook ? m.mark : m.from, m.to)
  const name = hook ? 'Krell hook' : 'Fighting retreat'
  const text = stopped ? name + ' broken' : actor.name + (hook ? ' will drag ' : ' will shoot at ') + target.name +
    (hook ? ' onto stripes' : ' then retreat onto stripes · overwatch can catch them') + ' · move, brace, block or pin'
  return { ...m, actor, target, stopped, text }
}

// A brittle Husk can set off its neighbours. Preview only what the Rangers can see.
export function shards(t: Tactical, centre: Unit) {
  return t.units.filter(w => w.hp && !w.inbound && !w.guard && w !== centre &&
    distance(w.pos, centre.pos, t.field) === 1 && heightAt(t.field, w.pos) === heightAt(t.field, centre.pos))
}
export const shardPower = (u: Unit) => u.husk ? 3 : 1
export function chain(t: Tactical, first?: Unit) {
  const damage = new Map<Unit, number>()
  if (!first?.husk || !first.hp || !spotted(t, first.pos)) return damage
  const burst = new Set([first])
  for (const source of burst) for (const u of shards(t, source)) {
    if (burst.has(u) || !spotted(t, u.pos)) continue
    const total = (damage.get(u) ?? 0) + shardPower(u)
    damage.set(u, total)
    if (u.husk && total >= u.hp) burst.add(u)
  }
  return damage
}
