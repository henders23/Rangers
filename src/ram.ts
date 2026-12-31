import type { Battle } from './battle.ts'
import type { Look } from './duel/pictures.ts'

// The way into the Harvester. Nothing you've got will hurt it, and the door's shutting.
// Kestrel 9 only has to get there, so whatever's bolted to her can go in the furnace. A gun you've
// burned is speed for the rest of the run. One you've kept can stop its guns, or slow the door.
// Halfway in it takes the engines, and there's nothing left to burn. So for once you ask for help.
//   run    going at it
//   held   it's got you. Call, and see who comes. They push, and it shoots at whoever you let it
//   in     that's the door
//   shut   that's the door as well
export type Ram = {
  state: 'run' | 'held' | 'in' | 'shut' | 'over'
  // How far you've got, from nothing to one. It takes hold of you half way.
  gone: number
  // Seconds until it's shut, and how many there were to start with.
  door: number
  long: number
  burnt: number[]
  // Seconds left of the bang you get when one goes in.
  surge: number
  // Seconds since it took hold of you, or since the end.
  clock: number
  // Whoever hasn't been asked yet, in the order they'd come. Whoever's on their way, and when they get here.
  asleep: Helper[]
  coming?: Helper
  wait: number
  calls: number
  pushing: Helper[]
  // Knocked off. They'll come round again if you ask.
  thrown: Helper[]
}
export type Helper = { name: string; look: Look; who: string | number; line: string }
type Past = { choice?: string; late?: string }
// Cattle Class is first, because he's nearest, and because he's Skarn.
export function crowd({ choice, late }: Past): Helper[] {
  const cows: Helper = { name: 'Cattle Class', look: 'synth-hauler', who: 'Skarn, Cattle Class', line: 'It’s only us, Captain. Budge up. Mind the cows.' }
  const debt: Helper = { name: 'Salt Debt', look: 'krell-ironclad', who: 'Salt Debt', line: 'You went back for Sarro. We’re behind you.' }
  const bread: Helper = { name: 'Free Delivery', look: 'synth-hauler', who: 'Free Delivery', line: 'Free Delivery. Dovi would’ve charged you for this.' }
  const fleets: Record<string, Helper> = {
    synths: { name: 'Fair Share', look: 'synth-harrower', who: 'Fair Share', line: late === 'synths' ? 'WE ARE LATE. WE HAVE BROUGHT EVERYBODY.' : 'WE ARE PUSHING. THIS IS NOT IN THE MANUAL.' },
    humans: { name: 'Clean Slate', look: 'directorate-cruiser', who: 'Admiral Wray', line: late === 'humans' ? 'Sorry we’re late, Captain. We’ve brought all of them.' : 'Clean Slate, on your stern. I’ve been told I’m pushy.' },
    krell: { name: 'Grave Debt', look: 'krell-dread-fortress', who: 'Grave Debt', line: late === 'krell' ? 'VOHN! WE ARE LATE! WE ARE VERY ANGRY!' : 'VOHN! WE ARE PUSHING YOU! WE HAVE ALWAYS WANTED TO!' },
  }
  const last = late && Object.hasOwn(fleets, late) ? late : 'humans'
  return [cows, ...(choice === 'stayed' ? [debt] : []), ...Object.keys(fleets).filter((k) => k !== last).map((k) => fleets[k]), bread, fleets[last]]
}
// All of these are in the fight's own time, which runs at half speed.
export const half = 0.5
// The whole way with every gun still on her, and what each one's worth in the furnace.
export const far = 78, each = 0.3, bang = 0.7, surge = 2.5
// How long the first one takes to answer. It's a long time to listen to nothing. The rest have heard him.
export const silence = 5, answer = 2
// Seconds for one ship to push you the rest of the way on its own.
export const shove = 76
export const slowed = 0.5, spare = 18, finish = 1.6
// How long it takes to load once it's heard you, and how soon it'll do it anyway.
export const load = 4.2, patience = 4.5
export const doors = { Story: 56, Captain: 44, Coyote: 41 } as const
export const bites = { Story: -5, Captain: -4, Coyote: -3 } as const
export const newRam = (long: number, past: Past, start = 0): Ram =>
  ({ state: 'run', gone: start, door: long, long, burnt: [], surge: 0, clock: 0, asleep: crowd(past), wait: 0, calls: 0, pushing: [], thrown: [] })

export const stuck = (r?: Ram) => !!r && r.state !== 'run'
const broken = (b: Battle, i: number) => b.enemies[0].rooms[i].out || b.enemies[0].rooms[i].jam > 0
export const pace = (b: Battle) => {
  const r = b.ram!, fire = b.deck.damage[2].kind
  if (r.state === 'held') return r.pushing.length / shove
  return r.state === 'run' ? ((1 + each * r.burnt.length + (r.surge > 0 ? bang : 0)) * (fire === 'Fire' ? 0.6 : fire ? 0.8 : 1)) / far : 0
}
export const closing = (b: Battle) => (b.ram!.state === 'run' && broken(b, 2) ? slowed : 1)
// How long at this rate. The door's got a clock of its own, and the two of them are the whole fight.
export const arrives = (b: Battle) => (pace(b) ? (1 - b.ram!.gone) / pace(b) : Infinity)
export const shuts = (b: Battle) => b.ram!.door / closing(b)

export const canFeed = (b: Battle, slot: number) => b.ram?.state === 'run' && b.hp > 0 && !b.ram.surge && !b.ram.burnt.includes(slot)
export function feed(b: Battle, slot: number) {
  if (!canFeed(b, slot)) return false
  const r = b.ram!, { d } = b.battery!
  r.burnt.push(slot)
  r.surge = surge
  d.locks[slot] = null
  d.charges[slot] = 0
  return true
}
export const canCall = (b: Battle) => b.ram?.state === 'held' && b.hp > 0 && !b.ram.coming && b.ram.asleep.length + b.ram.thrown.length > 0
export function call(b: Battle) {
  if (!canCall(b)) return false
  const r = b.ram!, e = b.enemies[0]
  r.wait = r.calls++ ? (r.asleep.length ? answer : answer * 2) : silence
  r.coming = r.asleep.shift() ?? r.thrown.shift()
  // It's been listening to people call for help for a very long time.
  if (e.big) e.timer = Math.max(1.5, e.timer - 1)
  else if (r.calls > 1) e.timer = Math.min(e.timer, 0.5)
  return true
}
// Let whoever's at the back have it.
export const canDuck = (b: Battle) => b.ram?.state === 'held' && b.hp > 0 && b.enemies[0].big && !b.dodging && b.ram.pushing.length > 0
export function duck(b: Battle) {
  if (!canDuck(b)) return false
  b.dodging = true
  return true
}
function takeHold(b: Battle, r: Ram) {
  Object.assign(r, { state: 'held', gone: half, clock: 0, surge: 0, door: Math.max(spare, r.door) })
  const mode = b.watchPlan?.mode ?? 'Captain'
  Object.assign(b.enemies[0], { bite: bites[mode], big: false, incoming: false, to: 'p', timer: patience + silence, load: patience })
  b.dodging = false
  b.shield = b.regen = 0
  const { d } = b.battery!
  d.shots.length = 0
  d.locks.fill(null)
  b.event = 'It’s got hold of us.'
}
// `shot` lands what it's got on you, by the same rules as any other.
export function turnRam(b: Battle, dt: number, shot: () => void) {
  const r = b.ram!, e = b.enemies[0]
  r.clock += dt
  if (r.state === 'in' || r.state === 'shut') {
    if (r.clock >= finish) r.state = r.state === 'in' ? 'over' : r.state
    return
  }
  r.surge = Math.max(0, r.surge - dt)
  r.door = Math.max(0, r.door - dt * closing(b))
  r.gone = Math.min(r.state === 'run' ? half : 1, r.gone + dt * pace(b))
  if (r.gone >= 1) {
    Object.assign(r, { state: 'in', clock: 0 })
    e.big = b.dodging = false
    b.event = 'Brace!'
    return
  }
  if (!r.door) {
    Object.assign(r, { state: 'shut', clock: 0 })
    e.big = b.dodging = false
    b.event = 'It’s shut.'
    return
  }
  if (r.state === 'run') {
    if (r.gone >= half) takeHold(b, r)
    return
  }
  if (r.coming && (r.wait -= dt) <= 0) {
    r.pushing.push(r.coming)
    b.event = r.coming.name + ' is pushing.'
    r.coming = undefined
  }
  if ((e.timer -= dt) > 0) return
  if (!e.big) {
    // Nobody to hear, and nothing to shoot at.
    if (r.calls) Object.assign(e, { big: true, to: 'p', timer: load, load, room: (r.calls + r.thrown.length) % 4 })
    else e.timer = 1
    return
  }
  const ducked = b.dodging
  shot()
  e.big = b.dodging = false
  e.timer = e.load = patience
  const hurt = ducked ? r.pushing.shift() : undefined
  if (hurt) {
    r.thrown.push(hurt)
    b.event = hurt.name + ' took it. She’s off.'
  }
}
export const ramOutcome = (b: Battle) => (b.ram!.state === 'over' ? 'won' : b.ram!.state === 'shut' && b.ram!.clock >= finish ? 'lost' : '')
