import type { Vessel } from './battle.ts'

// Where the rooms are, as a fraction of the ship's length from the left of the screen.
// Yours points right and theirs points left, so guns face guns.
export const ownRooms = [0.8, 0.335, 0.115, 0.565]
const theirs = { Guns: 0.13, Bridge: 0.375, Shields: 0.62, Engines: 0.865 }
const small = { Guns: 0.24, Bridge: 0.5, Shields: 0.5, Engines: 0.76 }
export const roomAt = (e: Vessel, i: number) => (e.rooms.length < 4 ? small : theirs)[e.rooms[i]?.name ?? 'Bridge']
