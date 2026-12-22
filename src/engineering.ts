// Two teams can be posted in advance or reassigned during a tactical pause.
export const rooms = [
  { name: 'Gunnery', effect: 'Battery charge rate halved' },
  { name: 'Deflectors', effect: 'Shield recharge halted' },
  { name: 'Engines', effect: 'Evasion offline' },
  { name: 'Hangar', effect: 'Squad enters through the aft hatch' },
]
export function engineering() {
  return {
    teams: [0, 1],
    damage: rooms.map(() => ({ kind: '' as '' | 'Fire' | 'Breach', remaining: 0 })),
    hits: 0,
    burn: 0,
  }
}
export type Engineering = ReturnType<typeof engineering>
export function assign(deck: Engineering, team: number, room: number) {
  if (!rooms[room] || !Number.isInteger(team) || team < 0 || team >= deck.teams.length) return
  const other = deck.teams.indexOf(room)
  if (other >= 0) deck.teams[other] = deck.teams[team]
  deck.teams[team] = room
}
export function strike(deck: Engineering) {
  const order = [3, 0, 1, 2]
  const index = order[deck.hits++ % order.length]
  const damage = deck.damage[index]
  damage.kind = index === 3 || index === 1 ? 'Breach' : 'Fire'
  damage.remaining = damage.kind === 'Breach' ? 6 : 4
  return rooms[index].name + (damage.kind === 'Fire' ? ' on fire.' : ' breached.')
}
export function maintain(deck: Engineering, dt: number, rate = 1) {
  let burnTime = 0
  deck.damage.forEach((d, i) => {
    if (!d.kind) return
    const repairing = deck.teams.includes(i)
    if (d.kind === 'Fire') burnTime += repairing ? Math.min(dt, d.remaining / rate) : dt
    if (!repairing) return
    d.remaining = Math.max(0, d.remaining - dt * rate)
    if (d.remaining < 1e-8) {
      d.kind = ''
      d.remaining = 0
    }
  })
  // Each active fire costs one hull every two seconds, including during repairs.
  deck.burn = burnTime ? deck.burn + burnTime / 2 : 0
  const loss = Math.floor(deck.burn + 1e-8)
  deck.burn = Math.max(0, deck.burn - loss)
  return loss
}
