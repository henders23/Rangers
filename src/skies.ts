import { worlds } from './starmap.ts'

// Where everything hangs in the galaxy, and what each world's made of. The flat chart's still the plan:
// left and right are the same, up the page is further away, and each one floats at its own height.
export type Spot = [x: number, y: number, z: number]
export const hash = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997
const per = 62 / 1480
export const flat = (x: number, y: number): [number, number] => [(x - 1480) * per, (y - 880) * per]
export const unflat = (x: number, z: number): [number, number] => [x / per + 1480, z / per + 880]
export const spotOf = (id: string): Spot => {
  const [x, z] = flat(worlds[id].x, worlds[id].y)
  return [x, 3 + hash(id) * 6, z]
}
export const radiusOf = (id: string) => (worlds[id].size / 160) * 1.55
// Where she's parked: up and to the left, so she clears the world whichever way she leaves.
export function berthOf(id: string): Spot {
  const [x, y, z] = spotOf(id), r = radiusOf(id)
  return [x - r * 1.15, y + r * 1.33, z + r * 0.76]
}
// The middle of a lane's higher than its ends.
export function along(a: Spot, b: Spot, f: number): Spot {
  const lift = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 0.07, rise = 4 * f * (1 - f) * lift * 0.5
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + rise, a[2] + (b[2] - a[2]) * f]
}

// How far off you can go, and how steeply you look down from there. Close in, the galaxy's a floor. Far out, it's a wheel.
export const nearest = 9
export const farthest = (aspect: number) => Math.max(94, 166 / aspect)
export function tiltAt(distance: number) {
  const k = Math.max(0, Math.min(1, Math.log(distance / 12) / Math.log(100 / 12)))
  return 0.3 + 0.52 * k * k * (3 - 2 * k)
}
// You can't lose the map off the side of the screen, and the further out you are the more it centres itself.
export function kept(x: number, z: number, distance: number, far: number): [number, number] {
  const slack = Math.max(0, Math.min(1, 1.25 * (1 - distance / far)))
  return [Math.max(-58 * slack, Math.min(58 * slack, x)), Math.max(-34 * slack, Math.min(34 * slack, z)) + 3 * (1 - slack)]
}
// Something's eating the stars out by the rim. It starts small.
export const blight = (mission: number) => [0, 0, 0, 0, 0, 0, 0, 5, 8, 12, 20, 27, 34][mission] ?? 0

export type Make = 'rock' | 'gas' | 'sea' | 'lava' | 'ice' | 'black'
type Skin = { make: Make; dark: number; main: number; pale: number; hot?: number; ring?: number; clouds?: number; craters?: number; stretch?: number }
// Colours are taken off the painted ones, so a world's the same wherever you see it.
export const skins: Record<string, Skin> = {
  reach: { make: 'lava', dark: 0x391e13, main: 0x9b6c41, pale: 0xd8b080, hot: 0xff6a18, craters: 0.6 },
  emberley: { make: 'rock', dark: 0x592d1c, main: 0xa2502c, pale: 0xc87848, craters: 0.6 },
  virilon: { make: 'lava', dark: 0x21160f, main: 0x51342c, pale: 0x6e4638, hot: 0xff8c28 },
  foxglove: { make: 'gas', dark: 0x7a3868, main: 0xc873a2, pale: 0xf2a6ca },
  lane: { make: 'gas', dark: 0x573e20, main: 0xb0864a, pale: 0xefc680 },
  tollgate: { make: 'gas', dark: 0x8f6a20, main: 0xe8c45c, pale: 0xfefad0 },
  forge: { make: 'lava', dark: 0x4a140a, main: 0x8a2c18, pale: 0xb04020, hot: 0xffb038 },
  ring: { make: 'rock', dark: 0x685b3b, main: 0xaa9764, pale: 0xd2be84, ring: 0xc8b880, craters: 0.5 },
  tannery: { make: 'rock', dark: 0x453020, main: 0x815d3f, pale: 0xb0845d, craters: 1 },
  lowtide: { make: 'sea', dark: 0x0d3a78, main: 0xa08c50, pale: 0xd8c890, clouds: 0.75 },
  halfway: { make: 'sea', dark: 0x0c4450, main: 0x4c7040, pale: 0x9a9458, clouds: 1 },
  verdigris: { make: 'rock', dark: 0x1f5a50, main: 0x3f9c8a, pale: 0x7cd4c0, craters: 0.8 },
  anchor: { make: 'rock', dark: 0x5a5854, main: 0x8e8b85, pale: 0xc0bcb4, craters: 1.3 },
  greave: { make: 'rock', dark: 0x333b46, main: 0x64707b, pale: 0x96a4b2, craters: 1.2 },
  stagnes: { make: 'gas', dark: 0x9a8a68, main: 0xded0ae, pale: 0xfdfae2 },
  palisade: { make: 'gas', dark: 0x2a0c34, main: 0x4c348a, pale: 0xb05ac0, ring: 0xb890d8, stretch: 0.7 },
  redline: { make: 'rock', dark: 0x5f1c12, main: 0xac3e28, pale: 0xdc7450, craters: 1.4 },
  ochre: { make: 'rock', dark: 0x7f5218, main: 0xc08030, pale: 0xeeb458, craters: 0.6 },
  ridge: { make: 'ice', dark: 0x7894a4, main: 0xc4dce8, pale: 0xffffff },
  marrow: { make: 'ice', dark: 0x8a6a60, main: 0xcaa494, pale: 0xf4d8c8 },
  drift: { make: 'gas', dark: 0x1a2650, main: 0x405a9c, pale: 0x86a4e0 },
  mudlark: { make: 'rock', dark: 0x40381c, main: 0x6c7238, pale: 0x94905c, clouds: 0.6 },
  sump: { make: 'gas', dark: 0x2c4010, main: 0x64842a, pale: 0xd4e880, stretch: 0.6 },
  dunmore: { make: 'rock', dark: 0x3a5028, main: 0x70904e, pale: 0xa0bc74, craters: 1 },
  coldharbour: { make: 'ice', dark: 0x4088b4, main: 0xbcdcec, pale: 0xffffff },
  heart: { make: 'black', dark: 0x060507, main: 0x141014, pale: 0x3a2c2c, hot: 0xff1820 },
}
