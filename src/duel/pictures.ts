import type { System } from './combat.ts'

// Ships that are drawn, not modelled. Each is a cut-out in public/ships/art/,
// bow at the lower left, and is mirrored on screen to lie alongside Kestrel 9.
// `width` is her size on the 1280 × 720 page. `at` says where each system is on
// the cut-out as drawn, in hundredths of its width and height.
type Picture = { name: string; width: number; at: Record<System, [number, number]> }
export const pictures = {
  'krell-ironclad': { name: 'Ironclad', width: 480, at: { Bridge: [63, 20], Weapons: [34, 52], Reactor: [84, 27], Shields: [58, 56] } },
  'krell-blood-fang': { name: 'Blood Fang', width: 490, at: { Bridge: [60, 20], Weapons: [32, 52], Reactor: [84, 22], Shields: [56, 45] } },
  'krell-dread-fortress': { name: 'Dread Fortress', width: 530, at: { Bridge: [56, 25], Weapons: [38, 48], Reactor: [82, 24], Shields: [58, 54] } },
  'synth-hauler': { name: 'Capital Hauler', width: 490, at: { Bridge: [64, 22], Weapons: [30, 62], Reactor: [82, 28], Shields: [55, 48] } },
  'synth-salvager': { name: 'Salvage Dreadnought', width: 500, at: { Bridge: [62, 22], Weapons: [38, 50], Reactor: [85, 26], Shields: [60, 50] } },
  'synth-harrower': { name: 'Harrower', width: 520, at: { Bridge: [64, 20], Weapons: [46, 47], Reactor: [82, 22], Shields: [64, 48] } },
  'directorate-picket': { name: 'Picket Destroyer', width: 470, at: { Bridge: [60, 27], Weapons: [38, 52], Reactor: [84, 27], Shields: [60, 50] } },
  'directorate-cruiser': { name: 'Fleet Cruiser', width: 500, at: { Bridge: [57, 24], Weapons: [36, 50], Reactor: [83, 24], Shields: [57, 54] } },
  'defence-satellite': { name: 'Defence Satellite', width: 400, at: { Bridge: [51, 30], Weapons: [28, 60], Reactor: [76, 46], Shields: [52, 72] } },
  'architect-scout': { name: 'Obsidian Scout', width: 420, at: { Bridge: [42, 45], Weapons: [38, 68], Reactor: [66, 32], Shields: [63, 52] } },
  'architect-reaper': { name: 'Reaper Cruiser', width: 500, at: { Bridge: [66, 26], Weapons: [38, 58], Reactor: [80, 34], Shields: [62, 47] } },
  'harvester-pylon': { name: 'Shield Pylon', width: 210, at: { Bridge: [48, 22], Weapons: [58, 70], Reactor: [50, 50], Shields: [40, 60] } },
  'harvester-core': { name: 'Harvester Core', width: 450, at: { Bridge: [38, 30], Weapons: [30, 66], Reactor: [51, 42], Shields: [54, 68] } },
} satisfies Record<string, Picture>
export type Look = keyof typeof pictures
export const isLook = (id?: string | null): id is Look => !!id && Object.hasOwn(pictures, id)
export const picturePath = (id: Look) => '/ships/art/' + id + '.webp'
