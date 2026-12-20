export const sectors = ['Meridian', 'The Rift', 'Outer Veil']
export const factions = ['Human Patrol', 'Veyri Accord', 'Machine Choir']
export const stations = [
  { name: 'Haven Station', faction: 0, x: 14, y: 30, contact: 'Quartermaster Lin' },
  { name: 'Vela Anchorage', faction: 1, x: 20, y: 69, contact: 'Pilot Esha' },
  { name: 'Driftwatch', faction: 0, x: 45, y: 19, contact: 'Captain Okoye' },
  { name: 'Choir Spire', faction: 2, x: 51, y: 58, contact: 'Archivist N-6' },
  { name: 'Sable Reach', faction: 1, x: 80, y: 31, contact: 'Envoy Thael' },
  { name: 'Far Beacon', faction: 2, x: 84, y: 73, contact: 'Signal keeper V-2' },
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
