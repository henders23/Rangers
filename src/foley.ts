// Small sounds made from arithmetic, for the things nobody's recorded. Each one's worked out once.
// Everything here is a function from seconds to how far the speaker moves, before it's brought up to level.
type Make = { seconds: number; level: number; wave: (noise: () => number) => (t: number) => number }
const fall = (t: number, tau: number) => (t < 0 ? 0 : Math.exp(-t / tau))
const ring = (t: number, hz: number) => Math.sin(2 * Math.PI * hz * t)
// A note that starts at one pitch and settles on another.
const sweep = (t: number, from: number, to: number, tau: number) => t < 0 ? 0 : Math.sin(2 * Math.PI * (to * t + (from - to) * tau * (1 - Math.exp(-t / tau))))
// Hiss with the top or bottom taken off it.
function dull(noise: () => number, amount: number) {
  let was = 0
  return () => (was += (noise() - was) * amount)
}
export const makes = {
  // Picking somebody. Two small clicks, like a safety catch.
  pick: { seconds: 0.09, level: 0.4, wave: (noise) => (t) => (noise() * 0.5 + ring(t, 1900)) * fall(t, 0.004) + (noise() * 0.5 + ring(t, 1250)) * fall(t - 0.034, 0.007) },
  undo: { seconds: 0.16, level: 0.35, wave: (noise) => (t) => (ring(t, 900) + noise() * 0.2) * fall(t, 0.012) + (ring(t, 600) + noise() * 0.2) * fall(t - 0.07, 0.018) },
  // Two thumps. Yours.
  heart: { seconds: 0.62, level: 0.9, wave: () => (t) => {
    const thump = (u: number, hz: number) => u < 0 ? 0 : Math.sin(2 * Math.PI * (hz * u + 1.1 * (1 - Math.exp(-u / 0.03)))) * fall(u, 0.075) * Math.min(1, u / 0.004)
    return thump(t, 46) + 0.7 * thump(t - 0.2, 40)
  } },
  // Something loose in the pipes. Three, and then one it had forgotten about.
  knock: { seconds: 1.5, level: 0.7, wave: (noise) => {
    const low = dull(noise, 0.12)
    return (t) => [0, 0.21, 0.43, 0.98].reduce((s, at, i) => s + (ring(t - at, 142 + i * 5) + 0.6 * ring(t - at, 371) + 0.3 * ring(t - at, 913) + low() * 2) * fall(t - at, 0.05) * [1, 0.7, 0.85, 0.45][i], 0)
  } },
  // One drop, into a tin mug that's half full already.
  drip: { seconds: 0.4, level: 0.4, wave: () => (t) => Math.sin(2 * Math.PI * (880 * t + 2400 * t * t)) * fall(t, 0.028) + 0.4 * ring(t - 0.07, 2150) * fall(t - 0.07, 0.05) },
  // The gun sticking, and somebody's boot.
  jam: { seconds: 0.5, level: 0.8, wave: (noise) => {
    const low = dull(noise, 0.25)
    return (t) => [0, 0.09, 0.15].reduce((s, at, i) => s + (low() * 2.4 + 0.5 * ring(t - at, 263 - i * 30) + 0.4 * ring(t - at, 1210)) * fall(t - at, 0.03) * [1, 0.8, 0.9][i], 0)
  } },
  // Something very big hitting a very old Krell plate. It rings for a while.
  plate: { seconds: 2.2, level: 0.9, wave: (noise) => {
    const low = dull(noise, 0.06)
    return (t) => low() * 3 * fall(t, 0.09) + 0.8 * ring(t, 87) * fall(t, 0.7) + 0.5 * ring(t, 211) * fall(t, 0.45) + 0.3 * ring(t, 389) * fall(t, 0.3) + 0.16 * ring(t, 902) * fall(t, 0.12)
  } },
  boot: { seconds: 0.5, level: 0.9, wave: (noise) => {
    const low = dull(noise, 0.08)
    return (t) => (Math.sin(2 * Math.PI * (70 * t + 1.2 * (1 - Math.exp(-t / 0.02)))) + low() * 1.5) * fall(t, 0.06) + 0.5 * (ring(t - 0.1, 640) + ring(t - 0.1, 1630)) * fall(t - 0.1, 0.04)
  } },
  // For when something's just happened and nobody's said anything yet.
  boom: { seconds: 2.6, level: 0.9, wave: (noise) => {
    const low = dull(noise, 0.02)
    return (t) => Math.sin(2 * Math.PI * (34 * t + 2.4 * (1 - Math.exp(-t / 0.09)))) * fall(t, 0.6) * Math.min(1, t / 0.005) + low() * 2.5 * fall(t, 0.5)
  } },
  glass: { seconds: 0.9, level: 0.6, wave: (noise) => {
    const bits = Array.from({ length: 26 }, () => ({ at: Math.abs(noise()) ** 2 * 0.45, hz: 2400 + Math.abs(noise()) * 6200, tau: 0.02 + Math.abs(noise()) * 0.07, gain: 0.2 + Math.abs(noise()) * 0.4 }))
    return (t) => noise() * 0.9 * fall(t, 0.018) + bits.reduce((s, b) => s + ring(t - b.at, b.hz) * fall(t - b.at, b.tau) * b.gain, 0)
  } },
  // A crate giving up.
  splinter: { seconds: 0.6, level: 0.75, wave: (noise) => {
    const low = dull(noise, 0.2), cracks = Array.from({ length: 9 }, (_, i) => ({ at: i * 0.012 + Math.abs(noise()) ** 2 * 0.3, gain: 0.4 + Math.abs(noise()) * 0.6, tau: 0.004 + Math.abs(noise()) * 0.014 }))
    return (t) => cracks.reduce((s, c) => s + low() * c.gain * 2 * fall(t - c.at, c.tau), 0) + ring(t, 88) * fall(t, 0.05) * 0.7
  } },
  // A near miss has a fast Doppler sweep but no metal strike.
  passBy: { seconds: 0.22, level: 0.55, wave: (noise) => {
    const air = dull(noise, 0.32)
    return t => (air() + 0.25 * ring(t, 1570 - 2900 * t)) * Math.exp(-Math.abs(t - 0.053) / 0.024) * Math.min(1, t * 180)
  } },
  // Brass on a deck plate.
  casing: { seconds: 0.4, level: 0.25, wave: () => (t) => [0, 0.11, 0.18, 0.22].reduce((s, at, i) => s + (ring(t - at, 5200) + 0.6 * ring(t - at, 7430)) * fall(t - at, 0.016) * 0.7 ** i, 0) },
  // The guns you can buy. One wide bang, then the pump going back and forward.
  shotgun: { seconds: 0.95, level: 0.95, wave: (noise) => {
    const body = dull(noise, 0.3), rumble = dull(noise, 0.045), rack = dull(noise, 0.6)
    const clack = (t: number, hz: number) => (rack() * 0.9 + 0.5 * ring(t, hz) + 0.3 * ring(t, hz * 2.7)) * fall(t, 0.016)
    return (t) => body() * 1.7 * fall(t, 0.055) + rumble() * 5 * fall(t, 0.15) + sweep(t, 92, 38, 0.05) * fall(t, 0.09) * 1.1 + 0.7 * clack(t - 0.46, 720) + 0.85 * clack(t - 0.6, 980)
  } },
  // Compressed air and a steel bolt.
  rivet: { seconds: 0.6, level: 0.85, wave: (noise) => {
    const air = dull(noise, 0.5), knock = dull(noise, 0.12)
    return (t) => knock() * 3 * fall(t, 0.022) + sweep(t, 160, 62, 0.02) * fall(t, 0.05) + [1130, 1790, 2870, 4310].reduce((s, hz, i) => s + ring(t, hz) * fall(t, 0.07 / (1 + i * 0.5)) * 0.26, 0) + air() * 0.5 * fall(t - 0.05, 0.12) * Math.min(1, t * 12)
  } },
  // Welded out of plumbing: uneven, and every round rattles it.
  pipe: { seconds: 0.85, level: 0.9, wave: (noise) => {
    const body = dull(noise, 0.22), rounds = [0, 0.13, 0.245, 0.385, 0.5]
    return (t) => rounds.reduce((s, at, i) => s + (t < at ? 0 : body() * 2 * fall(t - at, 0.032) + sweep(t - at, 118 + i * 5, 55, 0.03) * fall(t - at, 0.055) + (ring(t - at, 410 + 23 * i) + 0.6 * ring(t - at, 963)) * fall(t - at, 0.045) * 0.28), 0)
  } },
  // Barrels coming up to speed and running down again.
  spin: { seconds: 1.3, level: 0.5, wave: (noise) => {
    const air = dull(noise, 0.25)
    let turn = 0, was = 0
    return (t) => {
      turn += (t - was) * (60 + 190 * Math.min(1, t / 0.22) * (t < 0.7 ? 1 : fall(t - 0.7, 0.4)))
      was = t
      return (Math.sin(2 * Math.PI * turn) + 0.5 * Math.sin(4 * Math.PI * turn) + 0.6 * air()) * Math.min(1, t / 0.06) * fall(Math.max(0, t - 0.6), 0.22)
    }
  } },
  // Three quick bolts of light.
  zap: { seconds: 0.55, level: 0.7, wave: (noise) => (t) => [0, 0.095, 0.19].reduce((s, at) => s + (t < at ? 0 : (sweep(t - at, 2100, 300, 0.035) + 0.5 * sweep(t - at, 3150, 460, 0.03) + 0.3 * noise() * fall(t - at, 0.008) + 0.7 * sweep(t - at, 190, 80, 0.03)) * fall(t - at, 0.045)), 0) },
  // A Krell spring letting go, the line running out, and the hook biting.
  hook: { seconds: 0.8, level: 0.85, wave: (noise) => {
    const line = dull(noise, 0.7), thump = dull(noise, 0.08)
    return (t) => thump() * 3.5 * fall(t, 0.03) + (sweep(t, 330, 128, 0.05) + 0.6 * sweep(t, 497, 190, 0.05)) * fall(t, 0.13) * (0.7 + 0.3 * ring(t, 31)) + line() * 0.5 * Math.min(1, t * 25) * fall(t - 0.1, 0.1) * (0.5 + 0.5 * Math.sign(ring(t, 74)))
  } },
  // Smoke and gas coming out of a tin.
  hiss: { seconds: 1.7, level: 0.42, wave: (noise) => {
    const low = dull(noise, 0.45), pop = dull(noise, 0.1)
    return (t) => pop() * 2.4 * fall(t, 0.025) + (noise() * 0.35 + low()) * Math.min(1, t / 0.07) * fall(Math.max(0, t - 0.25), 0.42)
  } },
  // Bare current. Also what a flare sounds like, slower.
  crackle: { seconds: 0.95, level: 0.7, wave: (noise) => {
    const snaps = Array.from({ length: 34 }, () => ({ at: Math.abs(noise()) ** 1.5 * 0.75, gain: 0.3 + Math.abs(noise()) * 0.7, tau: 0.002 + Math.abs(noise()) * 0.009 }))
    return (t) => snaps.reduce((s, c) => s + noise() * c.gain * fall(t - c.at, c.tau), 0) + 0.3 * Math.sign(ring(t, 100)) * (0.6 + 0.4 * ring(t, 13)) * fall(t, 0.22) + sweep(t, 140, 45, 0.04) * fall(t, 0.08)
  } },
  // The ship's guns. Five heavy shells, one after another.
  autocannon: { seconds: 1.25, level: 0.95, wave: (noise) => {
    const body = dull(noise, 0.16), low = dull(noise, 0.03), shells = [0, 0.15, 0.3, 0.45, 0.6]
    return (t) => shells.reduce((s, at, i) => s + (t < at ? 0 : body() * 4.2 * fall(t - at, 0.045) + sweep(t - at, 105 - i * 3, 34, 0.05) * 1.2 * fall(t - at, 0.1) + ring(t - at, 620) * 0.12 * fall(t - at, 0.05)), 0) + low() * 3 * fall(t, 0.5)
  } },
  // A lot of small charges, all at once and none of them together.
  scatter: { seconds: 1, level: 0.85, wave: (noise) => {
    const body = dull(noise, 0.35), pops = Array.from({ length: 22 }, () => ({ at: Math.abs(noise()) ** 1.3 * 0.5, gain: 0.35 + Math.abs(noise()) * 0.65, tau: 0.008 + Math.abs(noise()) * 0.02 }))
    return (t) => pops.reduce((s, c) => s + body() * c.gain * 1.6 * fall(t - c.at, c.tau), 0) + sweep(t, 120, 42, 0.05) * fall(t, 0.12)
  } },
  // A field closing: it drops, and it doesn't let go.
  stasis: { seconds: 1.7, level: 0.7, wave: () => (t) => (sweep(t, 420, 74, 0.32) + 0.7 * sweep(t, 427, 76, 0.32) + 0.4 * sweep(t, 846, 149, 0.32)) * (0.72 + 0.28 * ring(t, 9)) * Math.min(1, t / 0.03) * fall(Math.max(0, t - 0.45), 0.32) },
  // Theirs, on its way to being yours.
  leech: { seconds: 1.3, level: 0.65, wave: (noise) => {
    const air = dull(noise, 0.3)
    return (t) => (sweep(t, 96, 610, 0.42) + 0.5 * sweep(t, 145, 921, 0.42) + 0.7 * air()) * (0.55 + 0.45 * ring(t, 17 + 10 * t)) * Math.min(1, t / 0.5) ** 2 * (t > 0.86 ? fall(t - 0.86, 0.07) : 1)
  } },
  // Something with teeth, going in.
  drill: { seconds: 1.05, level: 0.8, wave: (noise) => {
    const grit = dull(noise, 0.55)
    return (t) => (Math.sign(ring(t, 88 + 70 * t)) * 0.4 + grit() * (0.6 + 0.4 * Math.sign(ring(t, 46))) + 0.35 * ring(t, 1340 + 500 * t)) * Math.min(1, t / 0.05) * fall(Math.max(0, t - 0.55), 0.12)
  } },
  // A dead star, going round.
  tick: { seconds: 0.12, level: 0.5, wave: (noise) => (t) => (ring(t, 1150) * 0.6 + noise() * 0.7) * fall(t, 0.006) + ring(t, 145) * fall(t, 0.022) },
  // The beam going over. All hiss, and then it's past.
  flare: { seconds: 5.2, level: 0.75, wave: (noise) => {
    const low = dull(noise, 0.04), mid = dull(noise, 0.35)
    return (t) => (low() * 3.2 + mid() * 0.75 + ring(t, 61) * 0.5) * Math.min(1, t / 0.35) ** 2 * (t < 3.6 ? 1 : fall(t - 3.6, 0.45))
  } },
  // Something feeling about for you.
  ping: { seconds: 2.6, level: 0.6, wave: () => (t) => (ring(t, 412) + 0.4 * ring(t, 619)) * Math.min(1, t / 0.02) * fall(t, 0.55) + ring(t, 52) * fall(t, 0.9) * 0.5 },
  // It's boiling.
  kettle: { seconds: 0.95, level: 0.45, wave: (noise) => {
    const steam = dull(noise, 0.7)
    return (t) => (ring(t, 2280) + 0.5 * ring(t, 2305) + 0.4 * ring(t, 2910) + steam() * 0.5) * Math.min(1, t / 0.05) * Math.min(1, (0.95 - t) / 0.1)
  } },
} satisfies Record<string, Make>
export type Foley = keyof typeof makes
export const isFoley = (name: string): name is Foley => name in makes

export function samples(name: Foley, rate: number) {
  const make = makes[name], out = new Float32Array(Math.ceil(make.seconds * rate))
  // The same one every time, so nobody has to wonder what they heard.
  let seed = name.length * 7919 + name.charCodeAt(0)
  const noise = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return (seed / 0x3fffffff) - 1
  }
  const wave = make.wave(noise)
  let peak = 0
  for (let i = 0; i < out.length; i++) {
    const end = Math.min(1, (out.length - i) / (0.01 * rate))
    out[i] = wave(i / rate) * end
    peak = Math.max(peak, Math.abs(out[i]))
  }
  for (let i = 0; i < out.length; i++) out[i] *= make.level / (peak || 1)
  return out
}
// What a room does with a bang.
export function room(rate: number, tail: number) {
  const out = new Float32Array(Math.max(1, Math.floor(rate * tail)))
  let seed = 99, was = 0, sum = 0
  for (let i = 0; i < out.length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const t = i / rate
    // Duller the longer it goes on.
    was += ((seed / 0x3fffffff - 1) - was) * (0.55 * Math.exp(-t / (tail * 0.5)) + 0.08)
    out[i] = was * Math.exp((-6.9 * t) / tail) * Math.min(1, t / 0.008)
    sum += out[i] ** 2
  }
  for (let i = 0; i < out.length; i++) out[i] /= Math.sqrt(sum) || 1
  return out
}
