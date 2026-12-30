import { fieldWidth, heightAt, passable } from './battlefield.ts'
import { chance, covered, distance, flanked, living, paths, spotted, visible, type Tactical, type Unit } from './tactics.ts'

export type Manoeuvre = { kind: 'hook' | 'feint' | 'pincer'; pin?: number; route?: number[]; actor: number; target: number; from: number; to: number; mark: number }
const free = (t: Tactical, from: number, to: number) =>
  spotted(t, to) && distance(from, to, t.field) === 1 && passable(t.field, from, to) &&
  !t.cover.includes(to) && !t.units.some(u => (u.hp || u.inbound) && u.pos === to) &&
  !t.field!.live.includes(to) && !t.rupture?.cells.includes(to)

// Pick a visible destination now. Neither trick can retarget after the player has moved.
export function planMove(t: Tactical) {
  t.manoeuvre = undefined
  if (!t.field || t.husks || !t.detail || t.detail.mode === 'Story' || !['human', 'veyri'].includes(t.force)) return
  const hook = t.force === 'veyri'
  // Two of them on one of you beats either trick, if they've got the people and the way round. Not two rounds running.
  if (t.round - t.roundabout >= 2 && (t.manoeuvre = pincer(t))) {
    t.roundabout = t.round
    return
  }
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
// One shoots, so whoever it is can't look up. The other goes round the side of whatever they're behind.
function pincer(t: Tactical): Manoeuvre | undefined {
  const pair = living(t, true).filter((e) => !e.inbound && !e.leader && !e.suppressed && e.range > 1 && ['human', 'veyri'].includes(e.body) && !e.husk && spotted(t, e.pos))
  for (const a of living(t, false)) {
    if (a.unseen || !covered(t, a.pos)) continue
    for (const pin of pair) {
      if (!chance(t, pin, a)) continue
      for (const e of pair) {
        if (e === pin || flanked(t, e.pos, a.pos)) continue
        const way = [...paths(t, e)].filter(([p, r]) => r.length && spotted(t, p) && !t.field!.live.includes(p) && flanked(t, p, a.pos) && distance(p, a.pos, t.field) <= e.range && visible(t, p, a.pos))
          .sort((x, y) => Number(covered(t, y[0])) - Number(covered(t, x[0])) || x[1].length - y[1].length)[0]
        if (way) return { kind: 'pincer', pin: t.units.indexOf(pin), actor: t.units.indexOf(e), target: t.units.indexOf(a), from: e.pos, mark: a.pos, to: way[0], route: way[1] }
      }
    }
  }
}
export function threat(t: Tactical) {
  const m = t.manoeuvre
  if (!m) return
  const actor = t.units[m.actor], target = t.units[m.target], hook = m.kind === 'hook', pin = m.kind === 'pincer' ? t.units[m.pin!] : undefined
  if (pin) {
    const shut = m.route!.some((p) => t.units.some((u) => u !== actor && u.hp && !u.inbound && u.pos === p) || t.cover.includes(p))
    const why = !target.hp || target.pos !== m.mark ? target.name + ' isn’t there any more' : target.unseen ? 'They’ve lost ' + target.name
      : !pin.hp || pin.yielded || pin.suppressed || !visible(t, pin.pos, m.mark) ? pin.name + ' can’t keep ' + target.name + '’s head down'
      : !actor.hp || actor.yielded || actor.suppressed || actor.pos !== m.from ? actor.name + ' isn’t going anywhere' : shut ? 'The way round is blocked' : ''
    return { ...m, actor, target, pin, stopped: !!why, text: why ? why + ' · flanking move broken'
      : pin.name + ' will keep ' + target.name + '’s head down while ' + actor.name + ' goes round the side · pin or drop either one, move ' + target.name + ', or watch the way round' }
  }
  const stopped = !actor.hp || actor.inbound || actor.suppressed || actor.yielded || actor.pos !== m.from ||
    !target.hp || target.guard || target.unseen || target.pos !== m.mark || !spotted(t, m.from) ||
    !visible(t, m.from, m.mark) || !free(t, hook ? m.mark : m.from, m.to)
  const name = hook ? 'Krell hook' : 'Fighting retreat'
  const text = stopped ? name + ' broken' : actor.name + (hook ? ' will drag ' : ' will shoot at ') + target.name +
    (hook ? ' onto stripes' : ' then retreat onto stripes · overwatch can catch them') + ' · move, brace, block or pin'
  return { ...m, actor, target, pin, stopped, text }
}

// A brittle Husk can set off its neighbours. Preview only what the Rangers can see.
// Bracing keeps glass out. It only takes the edge off a charge.
export function shards(t: Tactical, centre: Unit, charge = false) {
  return t.units.filter(w => w.hp && !w.inbound && (charge || !w.guard) && w !== centre &&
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
