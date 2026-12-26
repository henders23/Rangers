// Two repair crews. They fix whatever room you send them to, and nothing else.
export const rooms = [
  { name: 'Guns', effect: 'Weapons charge at half speed', worse: 'Weapons stop charging' },
  { name: 'Shields', effect: 'Shields recharge at half speed', worse: 'Shields stop recharging' },
  { name: 'Engines', effect: 'No lucky dodges, and thrusters recharge at half speed', worse: 'No dodging at all' },
  { name: 'Hangar', effect: 'Torpedoes can’t be loaded. Squad boards by the aft hatch', worse: 'Torpedoes can’t be loaded. Squad boards by the aft hatch' },
]
export const fixTime = { Breach: 6, Fire: 8 }
export function engineering() {
  return {
    teams: [0, 1],
    // A breach is a room at half speed. A fire is a room that's stopped, and it eats the hull.
    damage: rooms.map(() => ({ kind: '' as '' | 'Fire' | 'Breach', remaining: 0 })),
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
// Whoever's free goes. If nobody is, whoever's on the smaller job.
export function send(deck: Engineering, room: number) {
  if (!rooms[room] || deck.teams.includes(room)) return
  const job = (team: number) => {
    const d = deck.damage[deck.teams[team]]
    return d.kind === 'Fire' ? 2 : d.kind ? 1 : 0
  }
  assign(deck, job(1) < job(0) ? 1 : 0, room)
}
// Both crews to wherever it's worst.
export function muster(deck: Engineering) {
  const worst = deck.damage.map((d, i) => [d.kind === 'Fire' ? 2 : d.kind ? 1 : 0, i]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, i]) => i)
  for (const room of worst) {
    if (deck.teams.includes(room)) continue
    assign(deck, deck.teams.findIndex((at) => !worst.includes(at)), room)
  }
  return worst.length
}
export function strike(deck: Engineering, room: number, fire: boolean) {
  const d = deck.damage[room]
  // A second hit on a broken room sets it going.
  d.kind = fire || d.kind ? 'Fire' : 'Breach'
  d.remaining = fixTime[d.kind]
  return rooms[room].name + (d.kind === 'Fire' ? ' on fire.' : ' damaged.')
}
// `slow` is how much of its usual bite a fire has. `mended` hears about every room that's put right.
export function maintain(deck: Engineering, dt: number, rate = 1, slow = 1, mended?: () => void) {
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
      mended?.()
    }
  })
  // Each fire costs a block of hull every six seconds, including while they're fighting it.
  deck.burn = burnTime ? deck.burn + (slow * burnTime) / 6 : 0
  const loss = Math.floor(deck.burn + 1e-8)
  deck.burn = Math.max(0, deck.burn - loss)
  return loss
}
