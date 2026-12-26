import type { Battle, Vessel } from './battle.ts'

// Everybody fights in their own way. What a side does out of habit is one line, and what it does
// when it's had time to think about it is two moves, taken in turn.
export type Faction = 'krell' | 'synth' | 'directorate' | 'gun' | 'raider' | 'glass' | 'harvester'
export function faction(e: Pick<Vessel, 'look' | 'model'>): Faction {
  const kind = e.look?.split('-')[0]
  return kind === 'krell' || kind === 'synth' || kind === 'directorate' || kind === 'harvester' ? kind
    : kind === 'architect' ? 'glass' : kind === 'defence' ? 'gun'
      : e.model === 'machine' ? 'synth' : e.model === 'alien' ? 'krell' : 'raider'
}
// One block of hull is five points of damage on the screen.
const pts = (n: number) => n * 5
type Move = {
  name: string
  // What it does if nobody stops it. `harm` is what this difficulty's biggest hit is worth.
  text: (harm: number) => string
  run: (b: Battle, e: Vessel, harm: number) => void
}
const hurt = (b: Battle, n: number) => { b.hp = Math.max(0, b.hp - Math.max(1, n)) }
const wreck = (b: Battle, kind: 'Fire' | 'Breach') => {
  // Something that still works, or it's a wasted shot.
  const at = b.deck.damage.findIndex((d) => !d.kind)
  if (at >= 0) b.deck.damage[at] = { kind, remaining: kind === 'Fire' ? 8 : 6 }
}
const hooks: Move = {
  name: 'Boarding hooks', text: (harm) => `lose a missile and ${pts(harm - 2)} hull`,
  run: (b, _, harm) => { b.ammo = Math.max(0, b.ammo - 1); hurt(b, harm - 2) },
}
const lance: Move = { name: 'Spinal lance', text: (harm) => `lose ${pts(harm)} hull, straight through shields`, run: (b, _, harm) => hurt(b, harm) }
const blackout: Move = { name: 'Blackout', text: () => 'guns stop charging for 10 seconds', run: (b) => { b.watchPlan!.silent = 5 } }
export const moves: Record<Faction, [Move, Move]> = {
  krell: [
    { name: 'Ramming run', text: (harm) => `lose ${pts(harm - 1)} hull. She loses 20 of hers`, run: (b, e, harm) => { hurt(b, harm - 1); e.hp = Math.max(1, e.hp - 4) } },
    hooks,
  ],
  synth: [
    { name: 'Repair swarm', text: () => 'she gets 35 hull back', run: (_, e) => { e.hp = Math.min(e.max, e.hp + 7) } },
    {
      name: 'Repossession', text: () => 'every gun loses its charge',
      run: (b) => { b.battery!.d.charges.fill(0); b.cooldown = b.kit.reload },
    },
  ],
  directorate: [
    lance,
    { name: 'Called shot', text: (harm) => `lose ${pts(harm - 3)} hull and hole one of your systems`, run: (b, _, harm) => { hurt(b, harm - 3); wreck(b, 'Breach') } },
  ],
  gun: [
    lance,
    { name: 'Overcharge', text: () => 'she fires now, and loads a heavy salvo', run: (_, e) => { e.timer = Math.min(e.timer, 0.8); e.volleys = e.next } },
  ],
  raider: [
    hooks,
    { name: 'Fire bomb', text: (harm) => `lose ${pts(harm - 4)} hull and set one of your systems on fire`, run: (b, _, harm) => { hurt(b, harm - 4); wreck(b, 'Fire') } },
  ],
  glass: [
    blackout,
    { name: 'Cold light', text: (harm) => `lose every shield and ${pts(harm - 3)} hull`, run: (b, _, harm) => { b.shield = 0; hurt(b, harm - 3) } },
  ],
  harvester: [
    { name: 'Drain', text: () => 'lose every shield. It gets 25 hull back', run: (b, e) => { b.shield = 0; e.hp = Math.min(e.max, e.hp + 5) } },
    blackout,
  ],
}
export const habits: Record<Faction, string> = {
  krell: 'Loads a fifth faster once she’s lost half her hull',
  synth: 'Mends broken systems a third faster than you’d like',
  directorate: 'Keeps shooting at the same system until it breaks',
  gun: 'Nobody aboard. Broken systems take twice as long to mend',
  raider: 'Fires a fifth faster than anybody else. Hits no harder',
  glass: 'Heavy salvo goes straight through shields',
  harvester: 'Mends broken systems a third faster than you’d like',
}
// How long the next shot takes her to load, against the usual.
export const temper = (e: Vessel) => (faction(e) === 'krell' && e.hp * 2 <= e.max ? 0.8 : 1)
// Nobody's at home to fix it.
export const upkeep = (e: Vessel) => (faction(e) === 'gun' ? 0.37 : 1)
// Gunners who've been told to finish what they started.
export const stubborn = (e: Vessel) => faction(e) === 'directorate'
