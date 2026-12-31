// Presentation only. Each weapon cycle animates a single resolved fire event.
// `fires` is what comes out of the end of it.
export type Fires = 'round' | 'burst' | 'stream' | 'pipe' | 'bolt' | 'rail' | 'shot' | 'rivet' | 'hook'
export const weapons: { name: string; length: number; recoil: number; climb: number; recover: number; color: number; fires: Fires }[] = [
  { name: 'Assault carbine', length: 0.165, recoil: 0.053, climb: 0.14, recover: 0.21, color: 0xffbd68, fires: 'burst' },
  { name: 'Precision rifle', length: 0.292, recoil: 0.096, climb: 0.21, recover: 0.49, color: 0x87efff, fires: 'round' },
  { name: 'Pulse rifle', length: 0.139, recoil: 0.035, climb: 0.07, recover: 0.28, color: 0x55ffbc, fires: 'bolt' },
  { name: 'Rotary cannon', length: 0.218, recoil: 0.072, climb: 0.11, recover: 0.35, color: 0xff9740, fires: 'stream' },
  { name: 'Scout carbine', length: 0.119, recoil: 0.041, climb: 0.10, recover: 0.17, color: 0xef96ff, fires: 'burst' },
  { name: 'Twin railgun', length: 0.237, recoil: 0.082, climb: 0.16, recover: 0.39, color: 0xffdb78, fires: 'rail' },
  { name: 'Breaching carbine', length: 0.165, recoil: 0.061, climb: 0.16, recover: 0.24, color: 0xffa860, fires: 'burst' },
  { name: 'Sidearm and blade', length: 0.139, recoil: 0.038, climb: 0.08, recover: 0.24, color: 0xffd9c0, fires: 'round' },
  { name: 'Escort railgun', length: 0.237, recoil: 0.078, climb: 0.14, recover: 0.38, color: 0xe8e2c0, fires: 'rail' },
  { name: 'Signals carbine', length: 0.119, recoil: 0.04, climb: 0.09, recover: 0.17, color: 0xffd080, fires: 'burst' },
  { name: 'Salvaged cannon', length: 0.218, recoil: 0.07, climb: 0.13, recover: 0.33, color: 0x9fffe0, fires: 'stream' },
  { name: 'Deck cannon', length: 0.218, recoil: 0.06, climb: 0.07, recover: 0.36, color: 0xffa040, fires: 'stream' },
  { name: 'Marine carbine', length: 0.165, recoil: 0.056, climb: 0.12, recover: 0.22, color: 0xffd080, fires: 'burst' },
  { name: 'Clerk’s sidearm', length: 0.119, recoil: 0.031, climb: 0.06, recover: 0.18, color: 0x9fdcff, fires: 'round' },
  { name: 'Fleet pistol and blade', length: 0.139, recoil: 0.043, climb: 0.1, recover: 0.25, color: 0xff9a9a, fires: 'round' },
  // What you can buy, in the order it's in the kit.
  { name: 'Breacher shotgun', length: 0.165, recoil: 0.094, climb: 0.2, recover: 0.42, color: 0xffa860, fires: 'shot' },
  { name: 'Long rifle', length: 0.292, recoil: 0.1, climb: 0.21, recover: 0.49, color: 0xffe0a0, fires: 'round' },
  { name: 'Pulse carbine', length: 0.139, recoil: 0.033, climb: 0.06, recover: 0.22, color: 0x7dff8a, fires: 'bolt' },
  { name: 'Rotary cannon', length: 0.218, recoil: 0.076, climb: 0.11, recover: 0.37, color: 0xff9740, fires: 'stream' },
  { name: 'Rivet gun', length: 0.237, recoil: 0.084, climb: 0.14, recover: 0.39, color: 0xffb430, fires: 'rivet' },
  { name: 'Pipe repeater', length: 0.218, recoil: 0.066, climb: 0.13, recover: 0.33, color: 0xffd080, fires: 'pipe' },
  { name: 'Marine rifle', length: 0.165, recoil: 0.058, climb: 0.13, recover: 0.23, color: 0xffd080, fires: 'burst' },
  { name: 'Krell hook gun', length: 0.139, recoil: 0.068, climb: 0.15, recover: 0.31, color: 0xff7ae0, fires: 'hook' },
]

// How many come out for one pull of the trigger, and how far apart.
export const volley: Record<Fires, [number, number]> = { round: [1, 0], burst: [3, 0.045], stream: [7, 0.034], pipe: [5, 0.05], bolt: [3, 0.045], rail: [1, 0], shot: [1, 0], rivet: [1, 0], hook: [1, 0] }

export function smooth(x: number) {
  const v = Math.max(0, Math.min(1, x))
  return v * v * (3 - 2 * v)
}

// Something with weight going after a target: it gathers speed, slows down and never overshoots.
export type Drift = { at: number; speed: number }
export function drift(d: Drift, to: number, lag: number, gap: number) {
  const w = 2 / lag, x = w * gap, fade = 1 / (1 + x + 0.48 * x * x + 0.235 * x ** 3), off = d.at - to
  const push = (d.speed + w * off) * gap
  d.speed = (d.speed - w * push) * fade
  d.at = to + (off + push) * fade
  return d.at
}

export function firingCycle(id: number, time: number) {
  if (time < 0 || !weapons[id]) return { aim: 0, kick: 0, bolt: 0, charge: 0 }
  const weapon = weapons[id]
  const aim = smooth(time / 0.24) * (1 - smooth((time - 0.76) / 0.24))
  const since = time - 0.29
  // Every round shoves the shoulder, not just the first.
  const [rounds, gap] = volley[weapon.fires], shove = rounds > 1 && since > 0 && since < rounds * gap ? 0.8 + 0.2 * Math.cos(2 * Math.PI * since / gap) : 1
  const kick = smooth(since / 0.055) * (1 - smooth((since - 0.055) / weapon.recover)) * shove
  const bolt = smooth(since / 0.09) * (1 - smooth((since - 0.09) / 0.15))
  const charge = smooth(time / 0.29) * (1 - smooth(since / 0.18))
  return { aim, kick, bolt, charge }
}

export const bone = 0.216
export const bodyScale = 0.94

// One stride per tile. Keep the supporting boot still in world space during
// contact. During the swing the foot clears the deck and overtakes the hips.
export function legPose(side: number, phase: number, run: number, crouch: number, hip: number) {
  const cycle = (phase + (side === 1 ? 0.5 : 0)) % 1
  const contact = 0.32
  const swing = Math.max(0, (cycle - contact) / (1 - contact))
  const stride = (contact / 2 - cycle + smooth(swing)) / bodyScale
  const reach = stride * run - side * (0.051 + 0.092 * crouch) * (1 - run)
  const lift = 0.138 * Math.sin(Math.PI * swing) ** 2 * run
  const height = hip - 0.061 - lift
  // Equal femur and shin lengths make the bend angle symmetric.
  const bend = Math.acos(Math.min(1, Math.hypot(height, reach) / (2 * bone)))
  const thigh = -Math.atan2(reach, height) - bend
  const knee = 2 * bend
  const pitch = run * 0.30 * Math.sin(2 * Math.PI * swing) * Math.sin(Math.PI * swing)
  return { thigh, knee, ankle: pitch - thigh - knee }
}

// Normalized choreography shared by the deck, cinematics and inspection rig.
export function reloadCycle(t: number) {
  const window = (a: number, b: number) => smooth((t - a) / (b - a))
  const lift = window(0, 0.22) * (1 - window(0.76, 1))
  const hold = window(0.1, 0.24) * (1 - window(0.73, 0.91))
  const withdraw = window(0.25, 0.39) * (1 - window(0.56, 0.7))
  const reach = window(0.37, 0.49) * (1 - window(0.49, 0.59))
  const seat = window(0.66, 0.71) * (1 - window(0.71, 0.8))
  return { lift, hold, withdraw, reach, seat }
}

export function strikeCycle(t: number) {
  const wind = smooth(t / 0.23)
  // A long wind-up, one hard blow, and a moment where neither of them moves.
  const drive = smooth((t - 0.33) / 0.12)
  const recover = smooth((t - 0.62) / 0.38)
  const lunge = drive * (1 - recover)
  return { wind: wind * (1 - drive), lunge, swing: (2 * drive - wind) * (1 - recover) }
}

// The initial impact is sharp. The slower follow-through transfers the
// weight onto bent knees before the torso rolls onto the deck.
export function impactCycle(t: number, sharp = 0.12) {
  return smooth(t / sharp) * (1 - smooth((t - 0.34) / 0.56))
}

export function collapse(fall: number) {
  const buckle = smooth(fall / 0.42)
  const roll = smooth((fall - 0.2) / 0.6)
  return { buckle, roll, drop: 0.213 * buckle + 0.075 * roll }
}
