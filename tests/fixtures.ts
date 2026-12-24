import { answering, advanceTarget, find, hit, mendRate, mendTime, outcome, type Battle, type Room, type Vessel } from '../src/battle.ts'
import type { Site } from '../src/battlefield.ts'
import type { Campaign, Mission } from '../src/campaign.ts'
import { classes, deployed, limit, type Prize } from '../src/fleet.ts'
import type { Force } from '../src/opposition.ts'
import type { Roster } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { sideJobs } from '../src/sidejobs.ts'
import { newTale } from '../src/tale.ts'
import { deploy } from '../src/tactics.ts'

// Plain fights and decks to try the rules on. None of them is in the game.
const job = (id: string, enemies: Mission['enemies'], more: Partial<Mission> = {}): Mission =>
  ({ id, title: id, location: 'The range', port: 0, story: 0, reward: 900, enemies, briefing: '', report: '', ...more })
export const missions = [
  job('echo', ['raider']),
  job('line', ['raider', 'machine']),
  job('gate', ['machine', 'alien']),
  job('prize', ['machine'], { capture: true }),
  job('auction', ['escort', 'raider', 'raider']),
  job('muster', ['machine', 'escort', 'raider']),
  job('dawn', ['machine', 'alien'], { story: 16 }),
  job('watch-1-0', ['raider']),
]
export const mission = (id: string) => missions.find((m) => m.id === id)!

// One certain hit, now. Shields don't stop it.
export function fire(b: Battle, at = 0) {
  if (!answering(b) || !b.ammo || b.cooldown > 0 || outcome(b)) return
  b.ammo--
  b.cooldown = b.kit.reload
  hit(b, b.kit.torpedo, 'p', b.enemies[b.index].rooms[at] ? at : 0, true)
}
// Seconds until that room's working again.
export const backIn = (e: Vessel, r: Room) =>
  ((r.max - r.hp) * mendTime - r.mend) / (mendRate(e) * (r === find(e, 'Guns') ? 1 + 0.3 * Math.max(0, e.silenced - 1) : 1))
// The boarding party's home, with or without her.
export function disembark(b: Battle, taken: boolean) {
  const e = b.enemies[b.index]
  b.boarding = false
  b.paused = true
  if (!taken) return
  b.captured = e.name
  Object.assign(e, { captured: true, hp: 0 })
  advanceTarget(b)
}
export function commission(g: Campaign, model: Prize) {
  g.fleet.push({ model, id: g.fleet.length + 1, hp: classes[model].max, active: deployed(g).length < limit, sorties: 0 })
}
// Put an officer in their chair, or a fitting in its slot.
export function appoint(g: Campaign, id: number) {
  g.command.service[id] = Math.max(0, g.command.service[id])
  g.command.heads[Math.floor(id / 2)] = id
}
export function fit(g: Campaign, slot: number, item: number) {
  if (!g.command.owned[slot].includes(item)) g.command.owned[slot].push(item)
  g.command.fitted[slot] = item
}
export const hire = (g: Campaign, id: number) => void (g.roster.members[id].hired = true)
export function assignRanger(g: Campaign, id: number, slot: number) {
  if (!g.roster.slots.includes(id)) g.roster.slots[slot] = id
}

export function extraction(kits: boolean, roster: Roster) {
  return Object.assign(deploy(true, kits, roster), { extraction: true, objective: 22, limit: 9 })
}
// Decks that aren't set pieces: a force, what's in the way, and somewhere to put them.
type Deck = { force: Force; site: Site; tier?: number; cover?: number[]; limit?: number }
const decks: Record<string, Deck> = {
  rescue: { force: 'security', site: 'lab' },
  relay: { force: 'machine', site: 'station', tier: 0.3 },
  voices: { force: 'machine', site: 'lab', tier: 1, cover: [2, 5, 12, 17, 21, 26, 30, 35, 38, 44] },
  witness: { force: 'human', site: 'wreck', tier: 1.6, cover: [3, 10, 14, 17, 19, 27, 30, 36, 42] },
  sanctuary: { force: 'veyri', site: 'outpost', tier: 2, cover: [4, 9, 13, 18, 21, 28, 33, 37, 43], limit: 10 },
  errand: { force: 'human', site: 'marigold', tier: 2.6, cover: [3, 10, 14, 17, 19, 27, 30, 36, 42], limit: 10 },
  ledger: { force: 'machine', site: 'counting', tier: 2.8, cover: [2, 9, 12, 17, 20, 27, 31, 35, 43] },
  signal: { force: 'machine', site: 'station', tier: 3, cover: [1, 4, 11, 14, 17, 12, 26, 29, 34, 38, 45], limit: 11 },
}
export const storySite = (id: string) => decks[id].site
export function storyDeck(id: string, kits: boolean, roster: Roster) {
  const { force, tier, cover, limit } = decks[id]
  const t = id === 'witness' || id === 'ledger' ? extraction(kits, roster) : deploy(id === 'rescue', kits, roster)
  Object.assign(t, { force, tier })
  if (Object.hasOwn(sideJobs, id)) t.chore = id
  if (limit) t.limit = limit
  if (cover) {
    t.cover = [...cover]
    t.walls = [cover[2], cover[5], cover[7]]
  }
  if (id === 'witness' || id === 'ledger' || id === 'errand') t.objective = 37
  if (id === 'ledger') Object.assign(t, { look: 'archive', casualty: 'Adair' })
  if (id === 'errand') Object.assign(t, { look: 'lodgings', green: 'Docker' })
  if (id === 'signal') Object.assign(t, { post: true, green: 'Operator', objective: 0, recorder: 0 })
  if (id === 'signal' || id === 'sanctuary') {
    t.stiff = true
    t.units.push({ ...structuredClone(t.units[5]), name: 'Drone 4', pos: 15 })
    t.units.slice(3).forEach((u) => (u.hp = u.max = 10))
  }
  return t
}

// Save it and load it back. Only the Coyotes' campaign has saves.
export const reload = (g: Campaign) => decodeCheckpoint(JSON.stringify({ ...g, tale: g.tale ?? newTale(1).tale }))
