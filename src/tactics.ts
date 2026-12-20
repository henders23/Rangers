export const team = [
  { name: 'Vale', role: 'Assault', origin: 'Human', skill: 'Close shots deal 2 extra damage.', hp: 10 },
  { name: 'Kesh', role: 'Marksman', origin: 'Veyri', skill: 'Extended range and +15% accuracy.', hp: 8 },
  {
    name: 'IX-7',
    role: 'Medic',
    origin: 'Synthetic',
    skill: 'Repair 5 health on the weakest ally once per round.',
    hp: 9,
  },
]
export const width = 8,
  height = 6
export const cells = Array.from({ length: width * height }, (_, i) => i)
export const col = (p: number) => p % width
export const row = (p: number) => Math.floor(p / width)
export const distance = (a: number, b: number) => Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b))
const neighbors = (pos: number) => cells.filter((x) => distance(x, pos) === 1)
function unit(name: string, pos: number, hp: number, hostile = false) {
  return { name, pos, hp, max: hp, hostile, ap: 2, guard: false }
}
export type Unit = ReturnType<typeof unit>
export function deploy(rescue: boolean, kits: boolean) {
  return {
    round: 1,
    selected: 0,
    medkit: true,
    cover: rescue ? [3, 10, 14, 20, 25, 29, 35, 44] : [4, 10, 13, 19, 28, 33, 37, 42],
    units: [
      ...team.map((t, i) => unit(t.name, [8, 24, 40][i], t.hp + (kits ? 2 : 0))),
      ...[7, 23, 46].map((p, i) => unit('Drone ' + (i + 1), p, rescue ? 7 : 8, true)),
    ],
    log: 'Move to a marked tile or select a drone to shoot.',
    traces: [] as [number, number][],
  }
}
export type Tactical = ReturnType<typeof deploy>
export const result = (t: Tactical) =>
  !t.units.some((u) => u.hp && u.hostile) ? 'won' : !t.units.some((u) => u.hp && !u.hostile) ? 'lost' : ''
export const active = (t: Tactical) => t.units[t.selected]
export const living = (t: Tactical, hostile: boolean) => t.units.filter((u) => u.hp && u.hostile === hostile)
export function moves(t: Tactical, u: Unit) {
  const blocked = new Set([...t.cover, ...t.units.filter((x) => x.hp).map((x) => x.pos)])
  let frontier = [u.pos]
  const reached: number[] = []
  for (let i = 0; i < 3; i++) {
    frontier = frontier.flatMap(neighbors).filter((p) => {
      if (blocked.has(p)) return false
      blocked.add(p)
      reached.push(p)
      return true
    })
  }
  return reached
}
export const covered = (t: Tactical, pos: number) => neighbors(pos).some((c) => t.cover.includes(c))
export function chance(t: Tactical, u: Unit, v: Unit) {
  const d = distance(u.pos, v.pos)
  const scope = u.name === 'Kesh'
  if (d > (scope ? 9 : 6)) return 0
  const base = (u.hostile ? 89 : 105) + (scope ? 15 : 0) - d * 5
  return Math.min(100, Math.max(15, base - (d > 1 && covered(t, v.pos) ? 25 : 0) - (v.guard ? 25 : 0)))
}
function shoot(t: Tactical, u: Unit, v: Unit, random: () => number) {
  const hit = random() * 100 < chance(t, u, v)
  const dmg = u.hostile ? 3 : u.name === 'Vale' && distance(u.pos, v.pos) <= 3 ? 6 : 4
  if (hit) v.hp = Math.max(0, v.hp - dmg)
  t.traces.push([u.pos, v.pos])
  return hit ? u.name + ' → ' + v.name + ' −' + dmg : u.name + ' missed'
}
export function act(t: Tactical, cmd: 'move' | 'shoot' | 'guard' | 'heal', v = 0, random = Math.random) {
  const u = active(t)
  if (result(t) || !u?.hp || !u.ap) return
  if (cmd === 'move' && moves(t, u).includes(v)) {
    u.pos = v
    t.log = covered(t, v) ? u.name + ' in cover.' : u.name + ' moved.'
  } else if (cmd === 'shoot' && t.units[v]?.hostile && t.units[v].hp && chance(t, u, t.units[v])) {
    t.log = shoot(t, u, t.units[v], random) + '.'
  } else if (cmd === 'guard') {
    u.guard = true
    t.log = u.name + ' braced until next turn.'
  } else if (cmd === 'heal' && t.medkit && u.name === 'IX-7') {
    const weak = living(t, false).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]
    if (weak.hp === weak.max) return
    weak.hp = Math.min(weak.max, weak.hp + 5)
    t.medkit = false
    t.log = 'Field repair on ' + weak.name + '.'
  } else return
  u.ap--
  if (!u.ap) {
    const next = t.units.findIndex((x) => !x.hostile && x.hp && x.ap)
    if (next >= 0) t.selected = next
  }
}
export function endTurn(t: Tactical, random = Math.random) {
  if (result(t)) return
  const events: string[] = []
  for (const e of living(t, true)) {
    const target = living(t, false).sort((a, b) => distance(a.pos, e.pos) - distance(b.pos, e.pos))[0]
    if (!target) break
    const score = (p: number) => distance(p, target.pos) - (covered(t, p) ? 1.5 : 0)
    if (distance(e.pos, target.pos) > 2)
      e.pos = [e.pos, ...moves(t, e)].sort((a, b) => score(a) - score(b))[0]
    if (chance(t, e, target)) events.push(shoot(t, e, target, random))
  }
  t.log = events.join('  ·  ') || 'Drones advancing.'
  t.round++
  t.medkit = true
  for (const u of living(t, false)) {
    u.ap = 2
    u.guard = false
  }
  t.selected = Math.max(
    0,
    t.units.findIndex((u) => u.hp && !u.hostile),
  )
}
