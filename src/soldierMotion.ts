// Presentation only. Each weapon cycle animates a single resolved fire event.
export const weapons = [
  { name: 'Assault carbine', length: 0.165, recoil: 0.053, climb: 0.14, recover: 0.21, color: 0xffbd68 },
  { name: 'Precision rifle', length: 0.292, recoil: 0.096, climb: 0.21, recover: 0.49, color: 0x87efff },
  { name: 'Pulse rifle', length: 0.139, recoil: 0.035, climb: 0.07, recover: 0.28, color: 0x55ffbc },
  { name: 'Rotary cannon', length: 0.218, recoil: 0.072, climb: 0.11, recover: 0.35, color: 0xff9740 },
  { name: 'Scout carbine', length: 0.119, recoil: 0.041, climb: 0.10, recover: 0.17, color: 0xef96ff },
  { name: 'Twin railgun', length: 0.237, recoil: 0.082, climb: 0.16, recover: 0.39, color: 0xffdb78 },
]

export function smooth(x: number) {
  const v = Math.max(0, Math.min(1, x))
  return v * v * (3 - 2 * v)
}

export function firingCycle(id: number, time: number) {
  if (time < 0 || !weapons[id]) return { aim: 0, kick: 0, bolt: 0, charge: 0 }
  const weapon = weapons[id]
  const aim = smooth(time / 0.24) * (1 - smooth((time - 0.76) / 0.24))
  const since = time - 0.29
  const kick = smooth(since / 0.055) * (1 - smooth((since - 0.055) / weapon.recover))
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
