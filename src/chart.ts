export const sectors = ['Meridian', 'The Rift', 'Outer Veil']
export const factions = ['Human Patrol', 'Veyri Accord', 'Machine Choir']
export const stations = [
  { name: 'Haven Station', faction: 0, x: 14, y: 30, contact: 'Quartermaster Lin' },
  { name: 'Vela Anchorage', faction: 1, x: 20, y: 65, contact: 'Pilot Esha' },
  { name: 'Driftwatch', faction: 0, x: 45, y: 19, contact: 'Captain Okoye' },
  { name: 'Choir Spire', faction: 2, x: 51, y: 58, contact: 'Archivist N-6' },
  { name: 'Sable Reach', faction: 1, x: 80, y: 31, contact: 'Envoy Thael' },
  { name: 'Far Beacon', faction: 2, x: 84, y: 68, contact: 'Signal keeper V-2' },
]
export const ports = stations.map((s) => s.name)
export const lanes = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 5],
  [4, 5],
]
// Lanes bow a little, always the same way, whichever end you start from.
export function along(from: number, to: number, u: number) {
  const back = !lanes.some(([a, b]) => a === from && b === to)
  const p = stations[back ? to : from], q = stations[back ? from : to], k = back ? 1 - u : u
  const mx = (p.x + q.x) / 2 + (q.y - p.y) * 0.05, my = (p.y + q.y) / 2 - (q.x - p.x) * 0.05
  const mix = (a: number, m: number, b: number) => (1 - k) ** 2 * a + 2 * k * (1 - k) * m + k * k * b
  return { x: mix(p.x, mx, q.x), y: mix(p.y, my, q.y) }
}
export function route(from: number, to: number) {
  const routes = new Map<number, number[]>([[from, [from]]])
  for (const [p, path] of routes) {
    if (p === to) return path
    for (const pair of lanes) {
      if (!pair.includes(p)) continue
      const next = pair.find((n) => n !== p)!
      if (!routes.has(next)) routes.set(next, [...path, next])
    }
  }
  return []
}
