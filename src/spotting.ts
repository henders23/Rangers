import { distance, living, result, spotted, visible, type Tactical, type Unit } from './tactics.ts'

// The machine legion's trick: a Sentinel marks a Ranger, and something bigger shoots at the mark.
// The panel, the lines on the board and the shot itself all come from here.
export type Pair = { eye: number; gun: number; mark: number }
export const markRange = 9
const guns = ['Titan', 'Marksman']
const fit = (u?: Unit) => !!u?.hp && !u.yielded && !u.inbound
const sees = (t: Tactical, from: Unit, at: number, far: number) => distance(from.pos, at, t.field) <= far && visible(t, from.pos, at)

// What's stopping it, if anything is. `at` tries out somewhere the mark could move to.
export function pairStopped(t: Tactical, at?: number) {
  const p = t.pair
  if (!p) return
  const eye = t.units[p.eye], gun = t.units[p.gun], mark = t.units[p.mark], pos = at ?? mark.pos
  if (!mark.hp) return mark.name + ' is down'
  if (!fit(eye)) return 'Spotter down'
  if (eye.suppressed) return 'Spotter pinned'
  if (!sees(t, eye, pos, markRange)) return 'Spotter lost sight of ' + mark.name
  if (!fit(gun)) return 'Gun down'
  if (gun.suppressed) return 'Gun pinned'
  if (!sees(t, gun, pos, gun.range)) return 'No line for the ' + gun.name
}
export function pairThreat(t: Tactical) {
  const p = t.pair
  if (!p) return
  const mark = t.units[p.mark], full = t.detail?.mode === 'Coyote' ? 6 : 4
  return { eye: t.units[p.eye], gun: t.units[p.gun], mark, stopped: pairStopped(t), damage: mark.guard ? Math.ceil(full / 2) : full }
}
// Chosen as the turn starts, and only from machines the squad can see, so there's a whole turn to answer it.
export function pairUp(t: Tactical) {
  t.pair = undefined
  const d = t.detail
  if (!t.field || t.force !== 'machine' || !d || d.mode === 'Story' || result(t)) return
  // They need a round to line up another one. Not on Coyote.
  if (t.round - t.pairedAt < 2 && d.mode !== 'Coyote') return
  const seen = living(t, true).filter((u) => fit(u) && spotted(t, u.pos))
  for (const eye of seen.filter((u) => u.role === 'Sentinel'))
    for (const gun of seen.filter((u) => u !== eye && guns.includes(u.role))) {
      const mark = living(t, false)
        .filter((u) => sees(t, eye, u.pos, markRange) && sees(t, gun, u.pos, gun.range))
        .sort((a, b) => distance(a.pos, gun.pos, t.field) - distance(b.pos, gun.pos, t.field))[0]
      if (!mark) continue
      t.pair = { eye: t.units.indexOf(eye), gun: t.units.indexOf(gun), mark: t.units.indexOf(mark) }
      t.pairedAt = t.round
      return
    }
}
export function pairText(t: Tactical) {
  const p = pairThreat(t)
  if (!p) return
  return p.stopped ? p.stopped + ' · mark broken'
    : p.eye.name + ' marks ' + p.mark.name + ' for the ' + p.gun.name + ' · −' + p.damage + ' HP at turn end · pin or kill either one, or break its line'
}
