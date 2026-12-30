import { intervene } from './shipMemory.ts'
import { canTask, doTask, followers, spare, tally, taskResult, wanted, work, wrapUp, type Task } from './tasks.ts'
import { planMove, threat, shards, shardPower, type Manoeuvre } from './manoeuvres.ts'
import { brake, dread as rails, flattened, roll, type Wagons } from './wagons.ts'
import { bellow, type Shout } from './shout.ts'
import { answer, answerable, moveDoors, pickCall, wander, type Call, type Calling, type Doorway } from './silence.ts'
import { crush, loath, trundle, type Freight } from './freight.ts'
import { amongst, caughtIn, clear, holdsFire, onFoot, openFire, scatter, wide, type Shoppers } from './market.ts'
import { crowds, patrol, startle, stopThem, usher, walkOn, type Crossing } from './berth.ts'
import { restless, wake } from './risen.ts'
import { gasp, soundless, thin, type Air } from './air.ts'
import { atHall, callable, callOut, comeRound, drumming, muffled, swing, overheard, shouts, unheard } from './drum.ts'
import { brigPress, brigResult, brigTurn, camera, cuff, cuffable, doBrig, found, holstered, locked, lookAhead, pan, rush, type Brig } from './brig.ts'
import { canSend, castOff, doOrder, orderPress, orderResult, orderTurn, running, sendOff, turnIn, type Order } from './order.ts'
import { ambush, blackout, cellDoor, cellOf, rounds, rouse, seenBy, type Sneak } from './sneak.ts'
import { dim, findable, footsteps, hush, mend, noise, quiet, startLights, unlit, type Lights } from './lights.ts'
import { handOver, handovers, lastWord, stock } from './finale.ts'
import { remember, bondKey, type Detail } from './watch.ts'
import { callFor, sideJobs } from './sidejobs.ts'
import { calling, canRefuse, soonest, wired } from './distress.ts'
import { like, signatures } from './signature.ts'
import { quits, role as adjuster, type Habit } from './rival.ts'
import { bleedOut, count, gather, rescue, wounded } from './bleeding.ts'
import { deckPlan, setPieces, shockDamage, strikeTeam, raidWave, waveRound, type Raid, type StoryPlan } from './operations.ts'
import { equipEnemy, staff, shipForce, type Body, type Force, type Faction } from './opposition.ts'
import { fieldCells, fieldWidth, heightAt, installField, passable, type Battlefield, type Site } from './battlefield.ts'
import { blastPlan, helps, nadeOf } from './blast.ts'
import { boardLift, canBoard, nextFall, pull, shutLift, type Slip } from './onward.ts'
import { goingText, shore, collapse, startRupture, tear, type Rupture } from './rupture.ts'
import { chaseResult, chasing, counting, kitThreat, readyKit, staying, smokeAim, smoked, type Visit } from './crane.ts'
import { landing, type Struck } from './impact.ts'
import { pairThreat, pairUp, type Pair } from './spotting.ts'
import type { Talent } from './training.ts'
import { afterwards, baited, counted, has, jammed, patient, sheltering, starting, volunteer, witness } from './ways.ts'
import type { Campaign, Ship } from './campaign.ts'
import { item, newRoster, profiles, stats, type Lead, type Roster } from './roster.ts'
export const width = 8,
  height = 6
export const cells = Array.from({ length: width * height }, (_, i) => i)
export const col = (p: number, field?: Battlefield) => p % (field ? fieldWidth : width)
export const row = (p: number, field?: Battlefield) => Math.floor(p / (field ? fieldWidth : width))
export const distance = (a: number, b: number, field?: Battlefield) =>
  Math.abs(col(a, field) - col(b, field)) + Math.abs(row(a, field) - row(b, field))
export const grid = (t: Tactical) => t.field ? fieldCells : cells
function neighbors(t: Tactical, pos: number) {
  const stride = t.field ? fieldWidth : width
  const adjacent = []
  if (pos >= stride) adjacent.push(pos - stride)
  if (pos % stride) adjacent.push(pos - 1)
  if (pos % stride < stride - 1) adjacent.push(pos + 1)
  if (pos + stride < grid(t).length) adjacent.push(pos + stride)
  return adjacent
}
export function unit(name: string, pos: number, hp: number, hostile = false) {
  return {
    name,
    pos,
    hp,
    max: hp,
    hostile,
    ap: 2,
    guard: false,
    suppressed: false,
    shaken: false,
    // Whether they've already run for it. Nobody does it twice.
    ran: false,
    steadied: false,
    inbound: false,
    arrived: 0,
    leader: false,
    yielded: false,
    devoted: false,
    bound: false,
    // An enemy that has met the squad keeps looking for it in the dark.
    alert: false,
    // Turns ended on the same tile. Staying put gets a mortar's attention.
    still: 0,
    stood: -1,
    wounds: 0,
    // Rounds a kneeling enemy has gone unwatched.
    loose: 0,
    // They were never the enemy, and now they know it.
    freed: false,
    // Waves arriving after the first one count down from here.
    late: 0,
    // Locked up until somebody gets to them. Not in the fight, and not hurt either.
    held: undefined as true | undefined,
    // Fetched by an alarm, so not waiting for anybody else.
    called: undefined as true | undefined,
    // A Ranger who has had enough of your orders will not shoot a captive.
    scruple: false,
    rank: 0,
    // The rank their record has earned, signed or not.
    seasoned: 0,
    lead: '' as Lead,
    // Hits a loader has shrugged off this round.
    soaked: 0,
    body: (hostile ? 'drone' : 'human') as Body,
    intel: '',
    grenade: !hostile,
    watch: 0,
    // The last round something put them flat on the ground.
    floored: -1,
    volleys: 0,
    kills: 0,
    // What colour somebody's wearing, when it means something.
    coat: 0,
    // Whether they've put down whoever was in charge, or three of anybody.
    trophy: false,
    support: 0,
    id: -1,
    gear: 0,
    weapon: 0,
    gun: 0,
    nade: 0,
    paint: 0,
    visor: 0,
    helmet: 0,
    path: [] as Talent[],
    refunded: false,
    // The way they've chosen to work, whether this round's free go has gone, and what it keeps track of.
    way: 0,
    knack: false,
    struck: false,
    boxes: 2,
    began: pos,
    // Grenades left after the one in hand.
    spare: 0,
    role: 'Drone',
    speed: 3,
    accuracy: 0,
    power: 3,
    range: 6,
    // Signature moves left, and what the last one's still doing.
    ace: 0,
    unseen: false,
    ward: false,
    loaded: 0,
    boxed: 0,
    // Crane doesn't die. She has another appointment.
    gone: false,
    // On a deck where people bleed: the last round to reach them, or -1 once it's stopped. Then whether nobody
    // did, whose back they're on, and what goes in the story afterwards.
    until: 0,
    // Whether it kills them.
    mortal: false,
    dead: false,
    back: -1,
    fell: false,
    saves: 0,
    filed: false,
    // Black-glass Husks shatter on death; Audit Trail marks a target for extra damage.
    husk: false,
    marked: false,
    // Lying there from the start, until the lights go (src/risen.ts).
    cold: false,
  }
}
export type Unit = ReturnType<typeof unit>
export type Cue =
  | {
      kind: 'blast'
      actor: number
      from: number
      to: number
      grenade: boolean
      // Which kind of grenade, by its number in the kit.
      nade?: number
      // What the camera calls it, when it isn't a grenade or a tank.
      label?: string
      victims: number[]
      down: number[]
    }
  | { kind: 'reload'; actor: number; from: number; to: number }
  | { kind: 'step'; actor: number; from: number; to: number }
  | {
      kind: 'fire'
      reaction?: boolean
      attack?: 'melee' | 'suppress'
      execution?: boolean
      actor: number
      from: number
      to: number
      target: number
      hit: boolean
      down: boolean
      // What it landed on, and what it took off them.
      struck?: Struck
      dealt?: number
      // The piece of cover that stopped it, and whether that was the last one it could.
      behind?: number
      gone?: boolean
      // The tiles they stepped out towards to get round a wall, at either end.
      out?: [number, number]
    }
  // With a label it isn't a bandage. It's somebody blowing a horn.
  | { kind: 'heal'; actor: number; target: number; label?: string }
export function deploy(rescue: boolean, kits: boolean, roster: Roster = newRoster()) {
  return {
    force: 'security' as Force,
    drill: false,
    // Set from the captain's reputation. Zero nerve means nobody gives up.
    nerve: 0,
    dismay: 0,
    taken: 0,
    executed: 0,
    raid: undefined as Raid | undefined,
    plan: undefined as StoryPlan | undefined,
    // What the cover is made of, where the place matters.
    look: '' as '' | 'archive' | 'lodgings' | 'customs' | 'liner',
    // Some of the other side have never done this before. What everyone calls them.
    green: '',
    weakened: false,
    field: undefined as Battlefield | undefined,
    terrain: -1,
    derelict: false,
    // Late story decks where the garrison is at full strength.
    stiff: false,
    // The listening post has two consoles and a human crew.
    post: false,
    detail:undefined as Detail | undefined,
    recorder: -1,
    landSeed: 0,
    // How good they are, on the jobs that know. Everywhere else they keep up with you.
    tier: undefined as number | undefined,
    settled: false,
    defending: false,
    extraction: false,
    carrier: -1,
    // Who the squad's come to fetch.
    casualty: 'the engineer',
    // Every second round the spin goes and nobody weighs anything.
    drift: false,
    // Other names for what the enemy sent, by role.
    crew: undefined as Record<string, string> | undefined,
    exit: 32,
    objective: -1,
    walls: rescue ? [20, 35] : [19, 28],
    secured: false,
    round: 1,
    selected: 0,
    medkit: true,
    meds: 2 + roster.slots.filter((id) => roster.members[id].gear === item.harness).length,
    // How many rounds each piece of cover has stopped.
    worn: {} as Record<number, number>,
    // A tile somebody is ranging a mortar on, and who is doing it.
    mortar: -1,
    shells: 0,
    // The last round one of theirs with a tube on their back put one up.
    lobbed: -9,
    spotter: -1,
    // Blackout Protocol: the round the overloaded line finally goes.
    fuse: 0,
    // Nothing to do but last. Whatever goes down on the other side gets up again.
    holding: false,
    // The last round Hask or Vohn talked somebody down.
    called: 0,
    // How many of them get up at once, and how many more bodies the caretaker's got to go to.
    rise: 3,
    hosts: 0,
    // The last round this can still be done in. Zero when nobody's counting.
    limit: 0,
    // Which story deck this is, and the other job that's going on there.
    chore: '',
    // What Crane says at the door, and whether this is the time she always gets away.
    stop: '',
    elusive: false,
    // A machine marking somebody, and the one that's going to shoot at the mark.
    pair: undefined as Pair | undefined,
    pairedAt: 0,
    roundabout: 0,
    manoeuvre: undefined as Manoeuvre | undefined,
    // Crane, when she's come to look at the damage herself.
    crane: undefined as Visit | undefined,
    // Part of the deck that's cracked, going or gone.
    rupture: undefined as Rupture | undefined,
    // A deck that's going from one end, and the lift at the other.
    slip: undefined as Slip | undefined,
    // Which way in they took.
    way: 0,
    // Lights that are going out, and who's been heard since.
    lights: undefined as Lights | undefined,
    sneak: undefined as Sneak | undefined,
    brig: undefined as Brig | undefined,
    // People on their way to the ship.
    crossing: undefined as Crossing | undefined,
    air: undefined as Air | undefined,
    // What Orrun's got, and what you've said to him about it.
    order: undefined as Order | undefined,
    // People who only came out for bread.
    market: undefined as Shoppers | undefined,
    // How much longer the second team takes, where nobody's sent for them yet.
    linger: 0,
    // Something to walk behind.
    wagons: undefined as Wagons | undefined,
    // Once somebody's touched the dish.
    shout: undefined as Shout | undefined,
    // Doors that go in twos, whoever's calling, and who they're calling this turn.
    doorways: undefined as Doorway[] | undefined,
    calls: undefined as Call[] | undefined,
    calling: undefined as Calling | undefined,
    // Something that moves on when you've finished with it, or before.
    freight: undefined as Freight | undefined,
    side: undefined as { id: string; pos: number; by: number; state: 'open' | 'good' | 'bad' | 'lost' } | undefined,
    // Something out of a box from Mrs Thrale.
    rush: false,
    // The job, where it isn't fetching or throwing switches.
    task: undefined as Task | undefined,
    // Rounds to get out once you've lifted what you came for.
    lockdown: 7,
    burners: 0,
    // What the squad keeps doing, and what the other side has been told about it.
    habits: { grenade: 0, watch: 0, melee: 0, long: 0 } as Record<Habit, number>,
    wise: undefined as Habit | undefined,
    // Vohn's battle-cry (+2 squad damage this turn) and Black-Glass Husk shatter decks.
    rally: false,
    husks: false,
    // Whether going down starts a clock instead of ending it.
    bleeds: false,
    // Reinforcements reach a deck on this round. Zero means none are coming.
    wave: 0,
    intel: false,
    // Rounds a talkative prisoner takes off a rescue's second team.
    grace: 0,
    cover: rescue ? [3, 10, 14, 20, 25, 29, 35, 44] : [4, 10, 13, 19, 28, 33, 37, 42],
    units: [
      ...roster.slots.map((id, i) => {
        const data = stats(roster, id, kits)
        return { ...unit(profiles[id].name, [8, 24, 40][i], data.hp), ...data,
          spare: Number(data.role === 'Sapper') + Number(data.gear === item.bandolier), guard: propped(data),
          devoted: data.path.includes('grit'), ap: data.path.includes('headstart') ? 3 : 2 }
      }),
      ...[7, 23, 46].map((p, i) => unit('Drone ' + (i + 1), p, rescue ? 7 : 8, true)),
    ],
    log: 'Move to a marked tile or select a hostile to shoot.',
    cues: [] as Cue[],
  }
}
// How much an execution costs everyone else on the deck.
export const horror = 10
export const earshot = 9
export type Tactical = ReturnType<typeof deploy>
// Bridge consoles are walkable. A Ranger can operate one from the tile or an adjacent tile.
const layouts = {
  raider: { objective: 23, cover: [2, 5, 11, 17, 21, 27, 33, 38, 44] },
  machine: { objective: 31, cover: [3, 10, 13, 20, 25, 29, 34, 39, 44] },
  alien: { objective: 15, cover: [5, 9, 12, 18, 23, 28, 33, 37, 43] },
}
export function boardShip(
  model: Ship,
  kits: boolean,
  breach: boolean,
  powered: boolean,
  roster: Roster = newRoster(),
) {
  const t = deploy(false, kits, roster)
  t.force = shipForce(model)
  t.weakened = !powered
  const layout = model === 'machine' || model === 'alien' ? layouts[model] : layouts.raider
  t.objective = layout.objective
  t.limit = 9
  t.cover = layout.cover.slice()
  t.walls = [layout.cover[2], layout.cover[5]]
  const landing = breach ? [0, 8, 16] : [8, 24, 41]
  const defenders = [6, 22, 46]
  t.units.forEach((u, i) => {
    u.pos = u.hostile ? defenders[i - 3] : landing[i]
    if (u.hostile && !powered) u.hp = u.max = 6
  })
  t.log =
    (breach ? 'Aft hatch insertion.' : 'Shuttle docked.') +
    (powered ? ' Security online.' : ' Reactor offline. Defenders weakened.')
  return t
}
export const defenseRounds = 4
export function defendVanguard(kits: boolean, roster: Roster) {
  const t = deploy(false, kits, roster)
  t.defending = true
  t.force = 'human'
  t.cover = [2, 6, 11, 13, 17, 28, 30, 34, 37, 43]
  t.walls = [11, 37]
  t.units.slice(3).forEach((u, i) => {
    u.pos = [5, 22, 45][i]
    u.name = 'Breacher ' + (i + 1)
    u.hp = u.max = 7
  })
  t.log = 'Boarding pod breached the hangar. Three breachers, and a fourth still in the pod. Kill all of them before they arm their charges.'
  return t
}
export function strike(g: Campaign, job: Raid | StoryPlan, way = 0, landSeed = 0) {
  const own = Object.hasOwn(setPieces, job) ? (job as StoryPlan) : undefined
  const plan = deckPlan(own ? { plan: own } : { raid: job as Raid })!
  const raid = own ? setPieces[own].mode : (job as Raid)
  const team = strikeTeam(g), held = plan.held
  // Whoever's being fetched goes last, so somebody free is always first.
  const t = deploy(false, g.completed.includes('rescue'), { ...g.roster, slots: held === undefined ? team : [...team.filter((i) => i !== held), held] })
  t.landSeed = landSeed
  t.raid = raid
  t.plan = own
  if (own) t.tier = plan.tier ?? tiers[own]
  if (plan.fetch) t.casualty = plan.fetch
  if (held !== undefined) {
    const who = t.units.find((u) => u.id === held)!
    t.casualty = who.name
    Object.assign(who, { held: true, hp: 0, ap: 0 })
  }
  t.drift = !!plan.drift
  t.way = way
  t.crew = plan.crew
  if (own) t.chore = own
  if (own === 'toll') t.limit = 10
  t.force = plan.force
  t.extraction = raid === 'hostage'
  if (raid === 'hunt' && (!plan.task || plan.leaves) && !plan.pairs) t.limit = 8
  if (raid !== 'hunt') t.objective = 0
  if (raid === 'sabotage') t.recorder = 0
  t.units.push(...[7, 6, 6].slice(0, plan.alone ? 1 : 3).map((hp) => unit('', 0, hp, true)))
  // Bring more people and there are more people. Go in with four and it's the same as it ever was.
  t.units.push(...['g', 'h'].slice(0, Math.max(0, team.length - 4)).filter((s) => plan.rows.some((r) => r.includes(s))).map(() => unit('', 0, 7, true)))
  expand(t, plan.site)
  for (const u of t.units) if (u.held) u.pos = cellOf(t) ?? t.objective
  t.log = (t.side ? sideJobs[t.side.id].plea + ' ' : '') + (plan.twice?.say?.[0] ?? (plan.cell || plan.beats ? 'Nobody’s seen you. Stay off the squares with an eye on them.' : undefined) ?? (t.field?.loft.size ? 'High ground grants +12 aim. Use the cyan stairs to reach the upper deck.' : 'It’s all on one level.' + (t.field?.doors.length ? ' Mind the doors.' : '')))
  return t
}

// Weightless rounds. Everybody goes further, and nobody shoots straight.
export const adrift = (t: Tactical, round = t.round) => t.drift && round % 2 === 0
export const glide = 2
export const sway = 15
export const expired = (t: Tactical) => t.limit > 0 && t.round > t.limit
export function result(t: Tactical) {
  if (t.slip) return t.slip.done || !living(t, false).length ? (t.slip.aboard.length ? 'won' : 'lost') : ''
  if (!living(t, false).length || expired(t)) return 'lost'
  if (chasing(t)) return chaseResult(t)
  if (t.order) return orderResult(t)
  if (t.brig) return brigResult(t)
  if (t.task) return taskResult(t)
  if (t.raid === 'hunt') return t.units.some((u) => u.leader && u.hp) ? '' : 'won'
  if (t.defending && t.round > defenseRounds && living(t, true).length) return 'lost'
  if (t.fuse) return t.round >= t.fuse || (!t.holding && !living(t, true).length) ? 'won' : ''
  if (t.objective >= 0) return t.secured ? 'won' : ''
  if (t.units.some((u) => u.inbound)) return ''
  return living(t, true).length ? '' : 'won'
}
export function canSecure(t: Tactical) {
  const u = active(t)
  if (answerable(t, u)) return true
  if (t.order) return !result(t) && !!orderPress(t)
  if (t.brig) return !result(t) && !!brigPress(t)
  if (t.terrain >= 0 && living(t, true).length) return false
  if ((t.objective < 0 && !t.task) || t.fuse || result(t) || !u.hp || !u.ap) return false
  if (t.slip) return canBoard(t, u)
  if (t.task) return canTask(t)
  if (t.extraction && t.carrier >= 0) return t.carrier === u.id && u.pos === t.exit
  return distance(u.pos, t.objective, t.field) <= 1 && (!t.raid || heightAt(t.field, u.pos) === heightAt(t.field, t.objective))
}
export const active = (t: Tactical) => t.units[t.selected]
export const living = (t: Tactical, hostile: boolean) => t.units.filter((u) => u.hp && u.hostile === hostile && !u.yielded)
// Record shortest paths so reaction fire can interrupt a move on any traversed tile.
// `blind` is for somebody who's going whether or not anybody can see the way.
export function paths(t: Tactical, u: Unit, actions = 1, blind = false) {
  const blocked = new Set([...t.cover, ...t.units.filter((x) => x.hp && !x.yielded).map((x) => x.pos)])
  const routes = new Map<number, number[]>([[u.pos, []]]), leap = canLeap(t, u)
  for (const [at, route] of routes) {
    if (route.length >= reach(t, u) * actions) continue
    for (const p of neighbors(t, at)) {
      if (!(passable(t.field, at, p) || leap && over(t, at, p)) || (!u.hostile && !blind && !spotted(t, p))) continue
      if (!blocked.has(p) && !routes.has(p)) routes.set(p, [...route, p])
    }
  }
  // Halfway across isn't somewhere to stop.
  if (leap) for (const p of t.field!.gone) routes.delete(p)
  // Step past a kneeling prisoner, but never stop on top of one.
  for (const v of t.units) if (v.yielded && v.hp) routes.delete(v.pos)
  for (const g of [...crowds(t), ...onFoot(t)]) if (g.pos !== u.pos) routes.delete(g.pos)
  // Nobody treads on somebody who's down, unless they're lying on the only way out.
  if (t.bleeds) for (const v of wounded(t)) if (v.pos !== u.pos && v.pos !== t.exit) routes.delete(v.pos)
  return routes
}
// With no weight on them they can push off from one side of a hole and land on the other. The drones hold on to things.
export const canLeap = (t: Tactical, u: Unit) => !u.hostile && !!t.field?.gone.length && !!adrift(t) && !!deckPlan(t)?.leap
const over = (t: Tactical, a: number, b: number) => [a, b].some((p) => t.field!.gone.includes(p)) && ![a, b].some((p) => t.field!.steps.includes(p) || t.walls.includes(p))
export function moves(t: Tactical, u: Unit) {
  return [...paths(t, u).keys()].slice(1)
}
// As far as one action goes.
export const reach = (t: Tactical, u: Unit) => !u.speed ? 0 : u.speed + (adrift(t) ? glide + Number(!u.hostile && !!t.detail?.boots) : 0)
// Everywhere a dash gets you: too far for one action, near enough for two.
export function dashes(t: Tactical, u: Unit) {
  return u.ap < 2 ? [] : [...paths(t, u, 2)].filter(([, route]) => route.length > reach(t, u)).map(([p]) => p)
}
export const routeTo = (t: Tactical, u: Unit, p: number) => {
  const route = paths(t, u, u.ap > 1 ? 2 : 1).get(p)
  return route?.length ? [u.pos, ...route] : undefined
}

// Intersect the shot with each high bulkhead. A line grazing a corner stays open.
// Somebody keeping quiet in the dark can't be seen from far off either.
export const visible = (t: Tactical, from: number, to: number) => !!lineOf(t, from, to) && !unlit(t, from, to)
// The same, without anybody leaning out for a better look.
export const plainly = (t: Tactical, from: number, to: number) => blockedBy(t, from, to) < 0 && !unlit(t, from, to)
// Where somebody up against a wall can step out to, for a shot past the end of it.
export function steps(t: Tactical, from: number, to: number) {
  if (!t.field) return []
  const stride = fieldWidth, dx = col(to, t.field) - col(from, t.field), dy = row(to, t.field) - row(from, t.field), out: number[] = []
  const near = neighbors(t, from)
  for (const wall of near) {
    const by = wall - from, sideways = Math.abs(by) === stride
    // Only a wall that's between them and what they're after.
    if (!t.walls.includes(wall) || Math.sign(by) * (sideways ? dy : dx) <= 0) continue
    for (const p of near) if ((Math.abs(p - from) === stride) !== sideways && !out.includes(p) && !t.cover.includes(p) && heightAt(t.field, p) === heightAt(t.field, from) && passable(t.field, from, p)) out.push(p)
  }
  return out
}
// The two ends of the shot: straight across, or round the end of a wall at one side of it.
// It works both ways. If they can lean out and hit you, you can hit them.
export function lineOf(t: Tactical, from: number, to: number): [number, number] | undefined {
  if (blockedBy(t, from, to) < 0) return [from, to]
  const near = (a: number, b: number) => distance(a, b, t.field)
  const out = steps(t, from, to).filter((p) => blockedBy(t, p, to) < 0).sort((a, b) => near(a, to) - near(b, to))[0]
  if (out !== undefined) return [out, to]
  const back = steps(t, to, from).filter((p) => blockedBy(t, from, p) < 0).sort((a, b) => near(a, from) - near(b, from))[0]
  return back === undefined ? undefined : [from, back]
}
// Whatever's in the way, or -1 if nothing is.
export function blockedBy(t: Tactical, from: number, to: number) {
  const dx = col(to, t.field) - col(from, t.field),
    dy = row(to, t.field) - row(from, t.field)
  for (const wall of t.walls) {
    if (wall === to && t.field) continue
    const x = col(wall, t.field) - col(from, t.field),
      y = row(wall, t.field) - row(from, t.field)
    if (Math.abs(x * 2 - dx) > Math.abs(dx) || Math.abs(y * 2 - dy) > Math.abs(dy)) continue
    if (2 * Math.abs(x * dy - y * dx) < Math.abs(dx) + Math.abs(dy)) return wall
  }
  return -1
}
const leaning = (t: Tactical, from: number, to: number): { out?: [number, number] } => {
  const out = lineOf(t, from, to)
  return out && (out[0] !== from || out[1] !== to) ? { out } : {}
}
export function updateSight(t: Tactical) {
  const field = t.field
  if (!field) return
  field.sight.clear()
  // You can see from one end of a hall to the other.
  const far = atHall(t) ? 16 : 9
  // You know the way in the dark. You don't know who's standing in it.
  const lurking = new Set(t.lights?.dark.size ? t.units.filter((e) => e.hostile && e.hp && !e.inbound).map((e) => e.pos) : [])
  for (const u of living(t, false))
    for (const p of fieldCells)
      if (distance(u.pos, p, field) <= Math.max(far, u.range) && (lurking.has(p) ? visible(t, u.pos, p) : blockedBy(t, u.pos, p) < 0 || steps(t, u.pos, p).some((s) => blockedBy(t, s, p) < 0))) field.sight.add(p)
  // Whoever can lean out at you, you can see.
  for (const e of t.units) if (e.hostile && e.hp && !e.inbound && !field.sight.has(e.pos) && living(t, false).some((u) => distance(u.pos, e.pos, field) <= Math.max(far, u.range) && visible(t, u.pos, e.pos))) field.sight.add(e.pos)
  for (const e of t.units) if (e.hostile && e.hp && e.marked) field.sight.add(e.pos)
  for (const e of t.units) if (e.hostile && e.hp && !t.sneak && field.sight.has(e.pos)) e.alert = true
  // Whoever's in the cell can see who's outside it.
  const cell = cellOf(t)
  if (cell !== undefined) for (const p of fieldCells) if (distance(cell, p, field) <= 5) field.sight.add(p)
  // Being counted isn't the same as being seen. They don't know.
  for (const e of counted(t)) field.sight.add(e.pos)
}

export function expand(t: Tactical, site: Site, breach = false) {
  const fresh = !t.field
  installField(t, site, breach)
  if (fresh && t.green) staff(t)
  if (fresh) reinforce(t)
  if (fresh && t.chore) placeSide(t)
  updateSight(t)
}
// Somewhere you'd have to go out of your way to get to, but not so far that nobody would.
function placeSide(t: Tactical) {
  const job = sideJobs[t.chore]
  if (!job) return
  const home = approach(t, t.exit, true)
  const goals = [t.objective, t.recorder].filter((p) => p >= 0).map((p) => approach(t, p, true))
  if (!goals.length) goals.push(approach(t, t.units.find((u) => u.leader)?.pos ?? t.exit, true))
  const taken = new Set(t.units.map((u) => u.pos))
  const detour = (p: number) => Math.min(...goals.map((m) => m.get(p) ?? 0))
  const spots = fieldCells.filter((p) => home.has(p) && home.get(p)! >= 8 && home.get(p)! <= 12 && detour(p) >= 4 && p !== t.exit && p !== t.lights?.box &&
    // Not on the other side of a wall you started next to.
    t.units.every((u) => u.hostile || distance(u.pos, p, t.field) > 4) &&
    !t.cover.includes(p) && !taken.has(p) && !t.field!.live.includes(p) && !t.field!.steps.includes(p))
  // Somebody's standing over it, if anybody can be.
  const guard = (p: number) => Number(t.units.some((u) => u.hostile && u.hp && distance(u.pos, p, t.field) <= 5))
  const pos = spots.sort((a, b) => guard(b) - guard(a) || Math.min(9, detour(b)) - Math.min(9, detour(a)) || home.get(b)! - home.get(a)! || a - b)[0]
  if (pos === undefined) return
  t.side = { id: t.chore, pos, by: job.by, state: 'open' }
  t.log = job.plea
}
// It takes a Ranger a whole turn, so get there first.
export const choreCost = 2
export const canAid = (t: Tactical) => nearAid(t) && active(t).ap >= choreCost
export function nearAid(t: Tactical) {
  const u = active(t), s = t.side
  return !!s && s.state === 'open' && !!u?.hp && !!u.ap && !result(t) && distance(u.pos, s.pos, t.field) <= 1 && heightAt(t.field, u.pos) === heightAt(t.field, s.pos)
}
function settleHere(t: Tactical, bad: boolean) {
  const s = t.side!, way = callFor(s.id)[bad ? 'bad' : 'good'], foes = living(t, true)
  s.state = bad ? 'bad' : 'good'
  active(t).support++
  // Every order costs one. This one costs what it says.
  active(t).ap -= choreCost - 1
  t.log = way.log
  if (!bad && wired(t)) alarm(t)
  // Everybody by that door has just seen something easier to chase.
  if (way.trick === 'draw')
    for (const v of foes.filter((v) => !v.leader).sort((a, b) => distance(a.pos, s.pos, t.field) - distance(b.pos, s.pos, t.field)).slice(0, 2)) v.suppressed = true
  if (way.trick === 'blast') for (const v of foes) injure(t, active(t), v, 4)
  if (way.trick === 'flinch') for (const v of t.units) if (v.hostile) v.accuracy -= 15
  // Someone's father, on every speaker on the ship.
  if (way.trick === 'yield') {
    const down = foes.filter((v) => !v.leader && spotted(t, v.pos) && v.pos !== t.exit)
    for (const v of down) {
      v.yielded = true
      v.loose = 0
    }
    if (down.length) t.log += '  ·  ' + down.map((v) => v.name).join(', ') + (down.length > 1 ? ' surrender' : ' surrenders')
  }
  if (way.trick === 'jam') {
    for (const v of t.units) if (v.hostile) v.accuracy -= 10
    for (const v of foes) v.suppressed = true
  }
  if (way.trick === 'wait' && t.limit) t.limit++
}
// More of the same, by the doors the second team uses, a while after it.
export function summonLike(t: Tactical, n: number, late: number) {
  const doors = t.units.filter((u) => u.hostile && u.inbound), like = doors[n % doors.length]
  if (like) t.units.push({ ...structuredClone(like), late })
}
// One more of them, in by whichever door the last lot used.
function alarm(t: Tactical) {
  // Not another gun for the machines to pair up. Just somebody big, in the way.
  const like = t.units.findLast((u) => u.hostile && u.role === 'Titan')
  const door = t.units.findLast((u) => u.hostile && (u.inbound || u.arrived))?.pos ?? like?.pos
  if (!like || door === undefined) return
  t.units.push({ ...structuredClone(like), pos: door, hp: 0, inbound: true, late: 0, yielded: false, bound: false, suppressed: false, gone: false, arrived: 0, name: like.role })
  const made = t.units.at(-1)!
  // It was asleep a minute ago.
  made.max = Math.ceil(made.max / 2)
  made.power -= 2
  made.name = (t.crew?.[like.role] ?? like.role) + ' on call'
  made.called = true
  t.log += '  ·  An alarm goes. Somebody’s coming to see.'
}
// Story jobs have their own idea of how hard they are, so getting better at this means something.
const tiers: Record<string, number> = { relay: 0.3, voices: 1, levy: 2.4, witness: 1.6, sanctuary: 2, toll: 2.4, errand: 2.6, ledger: 2.8, ninth: 3, signal: 3 }
// Every deck past the drills starts with a full fire team and has a second
// one on the way.
function reinforce(t: Tactical) {
  if (t.drill) return
  const rookie = t.extraction && t.force === 'security'
  const squad = t.units.filter((u) => !u.hostile)
  // What they've lived through, not what's on their sleeve. Signing a promotion never costs you.
  // Out in the open there's nowhere to put that many people.
  const level = t.tier ?? Math.min(t.terrain >= 0 ? 1.9 : 3, squad.reduce((sum, u) => sum + u.seasoned, 0) / squad.length)
  if (t.raid) t.wave = deckPlan(t)?.wave ?? raidWave(t.raid)
  if (!t.raid || t.plan) {
    const walk = approach(t, t.exit, true)
    const taken = () => new Set(t.units.map((u) => u.pos))
    const open = (from: number) => fieldCells
      .filter((p) => col(p, t.field) >= from && walk.has(p) && !t.cover.includes(p) && p !== t.objective && p !== t.recorder)
      .sort((a, b) => walk.get(b)! - walk.get(a)! || a - b)
    const add = (slot: number, inbound: boolean, late = 0) => {
      const used = taken()
      let far = open(inbound ? 14 : 9).filter((p) => !used.has(p) && [...used].every((q) => distance(p, q, t.field) > 2))
      // On a rescue the last team comes in behind you, between the casualty and the airlock.
      if (inbound && slot === 5 && t.extraction && !t.raid) {
        const door = [...walk.keys()].filter((p) => walk.get(p)! >= 5 && walk.get(p)! <= 8 && !t.cover.includes(p) && !used.has(p) && [...used].every((q) => distance(p, q, t.field) > 2))
        if (door.length) far = door.sort((a, b) => distance(a, t.objective, t.field) - distance(b, t.objective, t.field) || a - b)
      }
      const pos = far[slot === 5 && !(t.extraction && !t.raid) ? Math.floor(far.length / 2) : 0]
      if (pos === undefined) return
      const u = unit('', pos, t.weakened ? 6 : 8, true)
      t.units.push(u)
      // The legion sends light units after its first Titan.
      equipEnemy(t, u, slot < 4 ? slot : t.force === 'machine' ? 7 - slot : slot === 4 ? 0 : 2)
      u.name = u.role + (slot >= 4 ? ' III' : ' II')
      if (inbound) {
        u.inbound = true
        u.late = late
        u.hp = 0
      }
    }
    if (deckPlan(t)?.tier !== undefined) {
      // The Coyotes' decks are drawn with everyone already on them.
    } else if (t.plan) {
      // The Concession pays for the good ones, and the more it's heard of you the more it pays for.
      for (const slot of level >= 2 ? [2, 3, 0] : [2, 3]) add(slot, false)
      for (const u of t.units) if (u.hostile && u.hp) u.hp = u.max += u.leader ? 12 : 2
    } else {
    const crew = t.units.filter((u) => u.hostile).length
    const machines = t.force === 'machine'
    if ((crew < 4 || t.stiff) && !rookie && !machines && !t.defending) add(3, false)
    add(4, true)
    if (!rookie && !t.defending && !(machines && crew > 3)) add(5, true)
    // Experienced squads draw more people, and then more people.
    if (!rookie && !t.defending && level >= 2) add(3, false)
    // Machines never needed the numbers.
    if (!rookie && !t.defending && !machines && level >= 2) add(5, true, 2)
    t.wave = t.defending ? 2 : waveRound
    }
  }
  followers(t)
  const names = new Set<string>()
  for (const u of t.units) {
    if (!u.hostile) continue
    // No two of them answer to the same name.
    const role = t.crew?.[u.role] ?? u.name.replace(/ (I+|IV|V|VI)$/, '')
    if (t.crew) u.name = role
    for (let i = 1; names.has(u.name); i++) u.name = role + ' ' + ['II', 'III', 'IV', 'V', 'VI', 'VII'][i - 1]
    names.add(u.name)
    // One hit should not be enough to make a soldier think about kneeling.
    u.max += Math.round(level * 1.4) + Number(!t.weakened && (u.body === 'human' || u.body === 'veyri'))
    if (u.hp) u.hp = u.max
    u.accuracy += Math.round(level * 3)
    // Word gets round. They start loading the good ammunition.
    u.power += Number(level >= 2.8)
  }
}

export function simulation(force: Faction, kits: boolean, roster: Roster) {
  const t = deploy(false, kits, roster)
  t.force = force
  t.drill = true
  expand(t, 'hangar')
  return t
}

export const spotted = (t: Tactical, p: number) => !t.field || t.field.sight.has(p)
export const doorClosed = (t: Tactical, p: number) =>
  !!t.field?.doors.includes(p) && t.walls.includes(p)
export function canOpen(t: Tactical, p: number) {
  const u = active(t)
  // Bolted on the inside.
  if (p === t.order?.bolted && col(u.pos, t.field) < col(p, t.field)) return false
  return !!u?.hp && !!u.ap && doorClosed(t, p) && p !== cellDoor(t) && !locked(t, p) && atDoor(t, u.pos, p)
}
// Alongside it, or on the diagonal with room to reach round the frame.
function atDoor(t: Tactical, from: number, door: number) {
  if (distance(from, door, t.field) === 1) return true
  const dx = col(door, t.field) - col(from, t.field), dy = row(door, t.field) - row(from, t.field)
  return Math.abs(dx) === 1 && Math.abs(dy) === 1 && heightAt(t.field, from) === heightAt(t.field, door) &&
    [from + dx, from + dy * fieldWidth].some((p) => !t.walls.includes(p))
}
export function canBreak(t: Tactical, p: number) {
  const u = active(t)
  return (
    !!t.field && !!u?.hp && !!u.ap &&
    t.cover.includes(p) && !t.walls.includes(p) &&
    distance(u.pos, p, t.field) <= u.range && visible(t, u.pos, p)
  )
}
export const covered = (t: Tactical, pos: number) => neighbors(t, pos).some((c) => t.cover.includes(c))
// A side protects its half-plane. Diagonal fire can meet either of two sides.
export function flanked(t: Tactical, from: number, to: number) {
  if (!t.field || !covered(t, to)) return false
  const dx = col(from, t.field) - col(to, t.field)
  const dy = row(from, t.field) - row(to, t.field)
  return !neighbors(t, to).some((p) => t.cover.includes(p) &&
    (col(p, t.field) - col(to, t.field)) * dx + (row(p, t.field) - row(to, t.field)) * dy > 0)
}

// What's stopping the bullets. Of the two sides that might be, it's the one that's squarest on.
export function shield(t: Tactical, from: number, to: number) {
  const dx = col(from, t.field) - col(to, t.field), dy = row(from, t.field) - row(to, t.field)
  const facing = (p: number) => (col(p, t.field) - col(to, t.field)) * dx + (row(p, t.field) - row(to, t.field)) * dy
  return neighbors(t, to).filter((p) => t.cover.includes(p) && facing(p) > 0).sort((a, b) => facing(b) - facing(a))[0] ?? -1
}
// Walls, doors, tanks and anything you've come for stay where they are. The rest is furniture.
export const flimsy = (t: Tactical, p: number) => !!t.field && !t.drill && t.cover.includes(p) && !t.walls.includes(p) && !t.field.doors.includes(p) &&
  !t.field.tanks.includes(p) && p !== t.field.generator && p !== t.objective && p !== t.recorder && !t.task?.spots.includes(p)
// Where a round that missed ends up.
function stray(t: Tactical, from: number, to: number) {
  if (!t.field) return -1
  const x0 = col(to, t.field), y0 = row(to, t.field), dx = x0 - col(from, t.field), dy = y0 - row(from, t.field), far = Math.max(Math.abs(dx), Math.abs(dy))
  for (let n = 1; far && n <= 5; n++) {
    const x = Math.round(x0 + (dx * n) / far), p = Math.round(y0 + (dy * n) / far) * fieldWidth + x
    if (x < 0 || x >= fieldWidth || p < 0 || p >= fieldCells.length || t.walls.includes(p) || t.units.some((v) => v.hp && v.pos === p)) return -1
    if (t.cover.includes(p)) return p
  }
  return -1
}
// Whoever starts a round with something already held up in front of them.
export const propped = (u: { role: string; gear: number }) => u.role === 'Shield' || u.gear === item.shield
// Rocks take longer than crates, and so does anywhere you've been told to stay put.
export const sturdy = (t: Tactical) => (t.field?.site === 'outpost' ? 5 : 3) + (t.task?.kind === 'hold' || t.holding ? 3 : 0)
export const lasts = (t: Tactical, p: number) => sturdy(t) - (t.worn[p] ?? 0)
function wear(t: Tactical, p: number, by: number) {
  if (!flimsy(t, p)) return false
  t.worn[p] = (t.worn[p] ?? 0) + by
  if (lasts(t, p) > 0) return false
  t.cover = t.cover.filter((q) => q !== p)
  t.field!.broken.push(p)
  updateSight(t)
  return true
}

export function canThrow(t: Tactical, p: number) {
  const u = active(t)
  return !!t.field && !!u?.hp && !!u.ap && u.grenade && fieldCells.includes(p) &&
    !t.walls.includes(p) && distance(u.pos, p, t.field) <= nadeOf(u).reach && visible(t, u.pos, p)
}

export function canStrike(t: Tactical, enemy: Unit) {
  const u = active(t)
  return !!u?.hp && !!u.ap && enemy.hostile && !!enemy.hp && !enemy.yielded &&
    passable(t.field, u.pos, enemy.pos) && distance(u.pos, enemy.pos, t.field) === 1 && spotted(t, enemy.pos)
}

export function canSuppress(t: Tactical, enemy: Unit) {
  const u = active(t)
  return !!u?.hp && !!u.ap && enemy.hostile && !!enemy.hp && !enemy.yielded && !enemy.suppressed &&
    spotted(t, enemy.pos) && chance(t, u, enemy) > 0
}

const specialist = (u: Unit) => u.path.includes('specialist')
export const meleePower = (u: Unit) => u.hostile ? u.power : (u.role === 'Assault' ? (specialist(u) ? 9 : 7) :
  u.role === 'Duelist' ? (specialist(u) ? 10 : 8) : 5) + 3 * (Number(u.weapon === item.bayonet) + Number(u.gun === item.hook))
// Everything that has to be true before somebody shows off.
export function canAce(t: Tactical, v?: Unit) {
  const u = active(t)
  if (!u?.hp || u.hostile || !u.ap || !u.ace || !t.field || result(t)) return false
  const foes = living(t, true).filter((e) => spotted(t, e.pos)), who = like(u.id)
  if (signatures[u.id]?.aim) return (v ? [v] : foes).some((e) => e.hostile && !!e.hp && !e.yielded && spotted(t, e.pos) &&
    (who === 1 ? distance(u.pos, e.pos, t.field) <= 14 && visible(t, u.pos, e.pos) : !!charge(t, u, e)))
  if (v) return false
  if (who === 2) return t.units.some((w) => fallen(t, u, w)) || (t.units.every((w) => w.hostile || w.hp) && living(t, false).some((w) => w.hp < w.max))
  if (who === 3) return foes.some((e) => !e.suppressed && visible(t, u.pos, e.pos))
  if (who === 5) return living(t, true).length > 0
  if (who === 10) return foes.some((e) => talked(t, e))
  return true
}
// Hands up, and out of the doorway. Somebody has to get past.
export function surrender(t: Tactical, e: Unit) {
  e.yielded = true
  if (!t.field || e.pos !== t.exit) return
  const aside = [...approach(t, t.exit, true)].filter(([p]) => p !== t.exit && p !== t.objective && !t.field!.live.includes(p) && !t.field!.steps.includes(p) && !t.cover.includes(p) && !t.units.some((v) => v.hp && v.pos === p))
    .sort((a, b) => a[1] - b[1])[0]
  if (aside) e.pos = aside[0]
}
const flesh = (e: Unit) => e.body === 'human' || e.body === 'veyri'
const talked = (t: Tactical, e: Unit) => e.suppressed && (flesh(e) ? !t.executed && e.hp <= e.max * 0.75 && !e.leader && !(t.elusive && e.role === adjuster) : true)
const fallen = (t: Tactical, u: Unit, w: Unit) => !w.hostile && !w.hp && !w.gone && !w.held && !w.dead && distance(u.pos, w.pos, t.field) <= 2 && !t.units.some((x) => x.hp && x.pos === w.pos)
// The last tile Ossa stands on, and how she's getting there.
function charge(t: Tactical, u: Unit, e: Unit) {
  const beside = (p: number) => distance(p, e.pos, t.field) === 1 && passable(t.field, p, e.pos)
  if (beside(u.pos)) return []
  const routes = paths(t, { ...u, speed: u.speed + 2 })
  return [...routes].filter(([p]) => beside(p)).sort((a, b) => a[1].length - b[1].length)[0]?.[1]
}
function showOff(t: Tactical, u: Unit, v: Unit | undefined, random: () => number) {
  const sig = signatures[u.id], foes = living(t, true).filter((e) => spotted(t, e.pos)), squad = living(t, false), who = like(u.id)
  u.ace--
  let done = ''
  if (who === 0) u.ap += 2
  if (who === 1) done = shoot(t, u, v!, random, false, 'sure')
  if (who === 2) {
    const down = t.units.find((w) => fallen(t, u, w))
    if (down) {
      remember(t, u, down)
      down.hp = 5
      down.ap = 0
      done = down.name + ' is up. 5 HP'
    } else for (const w of squad) w.hp = Math.min(w.max, w.hp + 3)
    t.cues.push({ kind: 'heal', actor: t.selected, target: t.units.indexOf(down ?? squad.toSorted((a, b) => a.hp / a.max - b.hp / b.max)[0]) })
    u.support++
  }
  if (who === 3) {
    const hit = foes.filter((e) => visible(t, u.pos, e.pos))
    for (const e of hit) if (!e.suppressed) shoot(t, u, e, random, false, 'suppress')
    done = hit.length + ' pinned'
  }
  if (who === 4) {
    u.unseen = true
    u.ap++
  }
  if (who === 5) for (const w of squad) {
    w.watch++
    w.boxed++
  }
  if (who === 6) {
    if (u.grenade) u.spare++
    else u.grenade = true
    u.loaded += 4
  }
  if (who === 7) {
    for (const to of charge(t, u, v!)!) {
      t.cues.push({ kind: 'step', actor: t.selected, from: u.pos, to })
      u.pos = to
    }
    done = shoot(t, u, v!, random, false, 'melee')
    if (!v!.hp) u.ap++
  }
  if (who === 8) u.ward = true
  if (who === 9) {
    if (t.units.some((e) => e.inbound)) {
      if (t.extraction && !t.raid) t.grace += 2
      else if (t.wave) t.wave += 2
    }
    for (const e of t.units) if (e.hostile) e.accuracy -= 8
  }
  if (who === 10) {
    for (const e of foes.filter((e) => talked(t, e))) {
      if (flesh(e)) {
        surrender(t, e)
        e.loose = 0
      } else injure(t, u, e, 3)
      done += (done ? ', ' : '') + e.name
    }
  }
  if (who === 11) {
    for (const w of squad) {
      w.hp = Math.min(w.max, w.hp + 2)
      if (w.grenade) w.spare++
      else w.grenade = true
    }
  }
  if (who === 12) {
    u.ward = true
    const near = squad.filter((w) => distance(u.pos, w.pos, t.field) <= 3)
    for (const w of near) w.guard = true
    const anchored = covered(t, u.pos) || (!!t.field && neighbors(t, u.pos).some((p) => t.field!.doors.includes(p)))
    if (anchored) u.ap++
    done = near.length + ' braced' + (anchored ? ' · +1 AP' : '')
  }
  if (who === 13) {
    if (t.units.some((e) => e.inbound)) {
      if (t.extraction && !t.raid) t.grace += 2
      else if (t.wave) t.wave += 2
    }
    const all = living(t, true)
    for (const e of all) {
      e.marked = true
      t.field?.sight.add(e.pos)
    }
    done = all.length + ' marked'
  }
  if (who === 14) {
    t.rally = true
    const shook = foes.filter((e) => distance(u.pos, e.pos, t.field) <= 5)
    for (const e of shook) e.shaken = true
    done = '+2 damage this turn' + (shook.length ? ' · ' + shook.length + ' shaken' : '')
  }
  if (sig.free) u.ap++
  t.log = sig.line + (done ? ' ' + done + '.' : '')
}
export const pinPower = (u: Unit) => (u.role === 'Suppressor' ? (specialist(u) ? 4 : 2) : 0) + 2 * Number(u.gun === item.repeater)
const tough = (v: Unit) => v.role === 'Loader' || v.path.includes('plate') || v.gear === item.shell
export const soak = (v: Unit, damage: number) =>
  tough(v) && damage > 1 && v.soaked < 2
    ? Math.max(1, damage - (v.role === 'Loader' ? specialist(v) ? 2 : 1 : 0) - Number(v.path.includes('plate')) - Number(v.gear === item.shell)) : damage
// She comes in with the second team, or by herself if there isn't one.
export function summon(t: Tactical, level: number, line: string) {
  if (!t.field || t.drill || t.units.some((u) => u.role === adjuster)) return
  const doors = t.units.filter((u) => u.inbound)
  const walk = approach(t, t.exit, true), used = new Set(t.units.map((u) => u.pos))
  const free = [...walk.keys()].filter((p) => !used.has(p) && !t.cover.includes(p) && !t.field!.live.includes(p) && !t.field!.steps.includes(p) && p !== t.exit && p !== t.objective && p !== t.recorder && p !== t.side?.pos && walk.get(p)! > 6)
  const pos = free.sort((a, b) => (doors.length ? distance(a, doors[0].pos, t.field) - distance(b, doors[0].pos, t.field) : walk.get(b)! - walk.get(a)!) || a - b)[0]
  if (pos === undefined) return
  const u = unit('Crane', pos, 14 + 4 * level, true)
  Object.assign(u, { role: adjuster, body: 'human', speed: 4, range: 8, accuracy: 5 + 4 * level, power: 3 + Number(level > 1), hp: 0, inbound: true })
  u.intel = 'The loss adjuster. She leaves when it starts to hurt. ' + (t.elusive ? 'You won’t catch her tonight.' : 'Pin her or she gets away.')
  t.stop = line
  t.units.push(u)
  // Nobody comes until somebody's sent for.
  if (!t.wave && !t.sneak && !deckPlan(t)?.later && !(t.extraction && !t.raid)) t.wave = waveRound
}
// What the people around you are worth, in aim.
export function backing(t: Tactical, u: Unit) {
  if (u.hostile) return 0
  let bonus = 0
  for (const v of living(t, false)) {
    if (v === u) continue
    if (v.role === 'Signals' && distance(u.pos, v.pos, t.field) <= 4) bonus += specialist(v) ? 18 : 10
    // The Second doesn’t shout. They don’t have to.
    if (v.lead === 'front') bonus += 5
  }
  return bonus
}
// Two Coyotes sighting the same hostile from at least a right angle apart.
export function crossfired(t: Tactical, u: Unit, v: Unit) {
  if (u.hostile || !v.hostile || !t.field) return false
  const ux = col(u.pos, t.field) - col(v.pos, t.field), uy = row(u.pos, t.field) - row(v.pos, t.field)
  return living(t, false).some((w) => {
    if (w === u || distance(w.pos, v.pos, t.field) > w.range || !visible(t, w.pos, v.pos)) return false
    const wx = col(w.pos, t.field) - col(v.pos, t.field), wy = row(w.pos, t.field) - row(v.pos, t.field)
    return ux * wx + uy * wy <= 0
  })
}
export function shelter(t: Tactical, v: Unit) {
  if (v.hostile || !t.field) return 0
  const near = living(t, false).find((w) => w !== v && w.role === 'Shield' && distance(w.pos, v.pos, t.field) === 1)
  return Math.max(near ? (specialist(near) ? 20 : 10) : 0, sheltering(t, v) ? 20 : 0)
}
export const guardBonus = (u: Unit) => u.path.includes('fortify') ? 40 : 25
export const reactionShots = (u: Unit) =>
  (u.role === 'Sentry' ? (specialist(u) ? 3 : 2) : 1) + Number(u.path.includes('guardian')) + Number(u.weapon === item.grip)

// Only contacts active in the encounter can give or receive command effects.
export function linked(t: Tactical, u: Unit) {
  if (!u.hostile || u.leader || u.yielded || !u.hp || !spotted(t, u.pos)) return false
  return !jammed(t, u) && t.units.some((v) => v.leader && v.hp && !v.suppressed && spotted(t, v.pos) &&
    distance(u.pos, v.pos, t.field) <= 5 && visible(t, v.pos, u.pos))
}

// Walker armour, unless you've got round it, up against it or their head's down.
export const plated = (t: Tactical, u: Unit, v: Unit) =>
  v.role === 'Titan' && distance(u.pos, v.pos, t.field) > 1 && !flanked(t, u.pos, v.pos) && !v.suppressed

// A riot shield only faces one way, and it takes both hands.
export const shielded = (t: Tactical, u: Unit, v: Unit) =>
  !u.hostile && v.role === 'Bulwark' && !v.suppressed && distance(u.pos, v.pos, t.field) > 2 && !crossfired(t, u, v)
export const screened = (t: Tactical, u: Unit, v: Unit) =>
  !u.hostile && v.hostile && v.role !== 'Aegis' && living(t, true).some((e) => e.role === 'Aegis' && !e.suppressed && !e.inbound && distance(e.pos, v.pos, t.field) <= 2)
// The ones who shoot at whatever moves. One shot a round, and they can't take it with their head down.
const watching = (t: Tactical) => living(t, true).filter((e) => e.role === 'Warden' && e.watch && e.alert && !e.suppressed && !e.inbound)
export const lane = (t: Tactical, u: Unit, p: number) => t.sneak || u.unseen ? undefined : watching(t).find((e) => chance(t, e, { ...u, pos: p }) > 0)
// Everywhere they can't walk to without somebody shooting at them.
export function exposed(t: Tactical, u: Unit) {
  const out = new Map<number, Unit>()
  if (u.hostile || !watching(t).some((e) => spotted(t, e.pos))) return out
  const seen = new Map<number, Unit | undefined>()
  const by = (p: number) => { if (!seen.has(p)) seen.set(p, lane(t, u, p)); return seen.get(p) }
  for (const [p, route] of paths(t, u, Math.min(2, u.ap))) for (const q of route) {
    const e = by(q)
    if (e && spotted(t, e.pos)) { out.set(p, e); break }
  }
  return out
}
export function shotDamage(t: Tactical, u: Unit, v: Unit) {
  const d = distance(u.pos, v.pos, t.field)
  const flank = flanked(t, u.pos, v.pos)
  let power = u.power + Number(u.leader && t.executed > 0)
  if (u.role === 'Assault' && d <= 3) power += 2
  if (flank && (u.path.includes('crossfire') || u.role === 'Marauder')) power += 2
  if (!u.hostile && v.suppressed && d <= 3) power += 2
  if (crossfired(t, u, v)) power++
  if (!u.hostile && t.rally) power += 2
  if (!u.hostile && v.marked) power += 2
  if (u.role === 'Seeker' && !covered(t, v.pos)) power++
  if(!u.hostile && v.hostile && t.detail && t.detail.mode!=='Story' && t.detail.mission>1 && !flank && !v.suppressed && !v.marked && !crossfired(t,u,v) && d>1) power-=t.detail.mode==='Coyote'?2:1
  if (plated(t, u, v)) power -= 2
  // They're keeping time. They never see it coming.
  if (!u.hostile && (muffled(t) || soundless(t, u, v))) power *= 2
  // And once they've noticed you, they swing in time.
  power += swing(t, u)
  return Math.max(1, power)
}

// Everything that helps or spoils a shot, before it's rounded off.
export function factors(t: Tactical, u: Unit, v: Unit): [string, number][] {
  const d = distance(u.pos, v.pos, t.field)
  const flank = flanked(t, u.pos, v.pos)
  const command = t.force === 'human' && linked(t, u) ? 15 :
    t.force === 'veyri' && d > 3 && linked(t, v) ? -20 : 0
  return [
    ['Aim', (u.hostile ? (t.drill ? 89 : 100) - t.dismay : 105) + u.accuracy],
    ['Range', -d * 5],
    ['In cover', u.role !== 'Scout' && u.gun !== item.rivet && d > 1 && covered(t, v.pos) && !flank && !patient(u) ? -35 : 0],
    ['High ground', heightAt(t.field, u.pos) > heightAt(t.field, v.pos) ? 12 : 0],
    ['Caught out', !u.hostile && t.sneak ? ambush : 0],
    ['Braced', v.guard ? -guardBonus(v) : 0],
    ['Pinned', u.suppressed ? -35 : 0],
    ['Broken word', !u.hostile && t.detail?.estranged.includes(u.id) && living(t,false).some(a => !a.id && distance(a.pos,u.pos,t.field) <= 3) ? -5 : 0],
    ['Shaken', u.shaken ? -15 : 0],
    ['No gravity', adrift(t) && d > 1 && (u.hostile||!t.detail?.boots) ? -sway : 0],
    ['Trust', !u.hostile&&t.detail?.bonds.length&&living(t,false).some(a=>t.detail!.bonds.includes(bondKey(u.id,a.id))&&distance(a.pos,u.pos,t.field)<=3)?10:0],
    [u.hostile ? 'Under orders' : 'Leader near', command],
    ['Crossfire', crossfired(t, u, v) ? 10 : 0],
    ['Squad', backing(t, u)],
    ['Cloaked', v.gear === item.cloak ? -10 : 0],
    ['Shielded', -shelter(t, v)],
    ['Riot shield', shielded(t, u, v) ? -30 : 0],
    ['Screened', screened(t, u, v) ? -25 : 0],
    ['Smoke', smoked(t, u, v) && !patient(u) ? -smokeAim(t) : 0],
    ['Long shot', t.wise === 'long' && !u.hostile && d > 6 ? -15 : 0],
  ]
}
export function chance(t: Tactical, u: Unit, v: Unit) {
  const d = distance(u.pos, v.pos, t.field)
  if ((u.range === 1 && !passable(t.field, u.pos, v.pos)) || d > u.range || !visible(t, u.pos, v.pos) || (d > 1 && holdsFire(t, u, v))) return 0
  // Point blank is the only certainty.
  return Math.min(d > 1 ? 95 : 100, Math.max(15, factors(t, u, v).reduce((sum, [, n]) => sum + n, 0)))
}
// The caretaker isn't any one of them. Break the one it's in and it goes to whichever's furthest off, if there's one left.
function moveIn(t: Tactical, from: Unit) {
  const guards = t.units.filter((e) => e !== from && e.hostile && e.husk && !e.leader && !e.yielded)
  const next = guards.filter((e) => e.hp).sort((a, b) => distance(b.pos, from.pos, t.field) - distance(a.pos, from.pos, t.field) || a.pos - b.pos)[0] ?? guards.find((e) => e.inbound)
  if (!next) return
  t.hosts--
  const name = next.name
  Object.assign(next, { leader: true, alert: true, suppressed: false, name: from.name })
  next.max += 4
  if (next.hp) next.hp = Math.min(next.max, next.hp + 4)
  next.intel = 'The caretaker’s in this one now. ' + (t.hosts ? 'He can still move. Answer a voice and there’s one fewer to move to.' : 'He’s got nowhere else to go.')
  Object.assign(from, { leader: false, name })
  t.stop = t.calls ? 'He’s in another one. ' + (t.hosts ? 'He can do that ' + (t.hosts > 1 ? t.hosts + ' more times' : 'once more') : 'He’s got nowhere left to go') : 'That wasn’t all of it. It’s in another one'
}
// What one of those crawling charges does to whoever's beside it.
const burst = (w: Unit) => w.guard ? 2 : 4
function injure(t: Tactical, u: Unit, v: Unit, damage: number) {
  v.hp = Math.max(0, v.hp - soak(v, damage))
  v.wounds++
  // She always has a way out, unless you've pinned her down.
  spare(t, v)
  if (v.role === adjuster && (!v.suppressed || t.elusive) && !v.yielded) v.hp = Math.max(1, v.hp)
  // Someone who would walk into fire for you does, once a mission, and gets up again.
  if (!v.hp && v.devoted) {
    v.devoted = false
    v.hp = 1
  }
  if (!v.hp) intervene(t, v)
  if (v.hp) return
  // Whoever was giving the orders isn't any more, and everybody near enough to hear it stop knows.
  if (v.hostile && v.leader && t.field && !t.drill)
    for (const e of living(t, true)) if (e !== v && e.body !== 'drone' && e.body !== 'walker' && distance(e.pos, v.pos, t.field) <= 9) e.shaken = true
  // Being hurt already and watching it happen to whoever's next to you does much the same.
  if (v.hostile && !v.husk && t.field && !t.drill && !u.hostile)
    for (const e of living(t, true)) if (e !== v && !e.leader && (e.hp < e.max || losing(t) || distance(e.pos, v.pos, t.field) <= 2) && flesh(e) && !e.husk && distance(e.pos, v.pos, t.field) <= 6) e.shaken = true
  if (u.hostile !== v.hostile && !v.yielded) {
    u.kills++
    u.trophy ||= v.leader || u.kills >= 3
  }
  // Black-glass Husks shatter on death, slicing unbraced neighbours.
  if (v.husk && t.field) {
    v.husk = false
    const victims: number[] = []
    const cue = t.cues.length
    for (const w of shards(t, v)) {
      if (!w.hp) continue
      injure(t, v, w, shardPower(w))
      if (!w.hostile || spotted(t, w.pos)) victims.push(t.units.indexOf(w))
    }
    if (victims.length && spotted(t, v.pos)) {
      t.cues.splice(cue, 0, { kind: 'blast', actor: t.units.indexOf(v), from: v.pos, to: v.pos, grenade: false,
        label: 'Black glass', victims, down: victims.filter(i => !t.units[i].hp) })
    }
  }
  if (v.role === 'Burster' && t.field) {
    const cue = t.cues.length, victims: Unit[] = []
    for (const w of shards(t, v, true)) {
      if (!w.hp) continue
      injure(t, v, w, burst(w))
      if (!w.hostile || spotted(t, w.pos)) victims.push(w)
    }
    if (spotted(t, v.pos)) t.cues.splice(cue, 0, { kind: 'blast', actor: t.units.indexOf(v), from: v.pos, to: v.pos, grenade: false,
      label: t.crew?.Burster ?? 'Burster', victims: victims.map((w) => t.units.indexOf(w)), down: victims.filter((w) => !w.hp).map((w) => t.units.indexOf(w)) })
  }
  if (v.hostile && v.leader && t.hosts > 0) moveIn(t, v)
  if (v.yielded && !u.hostile) {
    // It works once. After that they know what kneeling gets them.
    if (!t.executed++) t.dismay += horror
    t.nerve = 0
    // Everyone who saw it gets their head down.
    for (const e of living(t, true)) if (spotted(t, e.pos)) e.suppressed = true
  }
  if (v.bound) t.taken--
  if (t.extraction && t.carrier >= 0 && t.carrier === v.id) {
    t.carrier = -1
    t.objective = v.pos
  }
}

function detonate(t: Tactical, center: number, grenade: boolean) {
  const u = active(t)
  const field = t.field!
  const { waves, damage } = blastPlan(t, center, grenade), kind = nadeOf(u)
  if (grenade) {
    u.grenade = u.spare > 0
    u.spare = Math.max(0, u.spare - 1)
  }
  // Smoke and gas don't break anything, and there's nothing to hear.
  if (grenade && kind.soft) {
    const mates = living(t, false).filter((v) => damage.has(v.pos))
    const helped = mates.map((v) => [v.name, helps(u, v)] as const).filter(([, what]) => what)
    for (const v of mates) {
      if (kind.heal) v.hp = Math.min(v.max, v.hp + kind.heal)
      else v.guard = true
    }
    if (kind.heal && helped.length) u.support++
    t.cues.push({ kind: 'blast', actor: t.selected, from: u.pos, to: center, grenade: true, nade: u.nade, victims: [], down: [] })
    t.log = [kind.name, ...helped.map(([name, what]) => name + ' ' + what)].join(' · ')
    return
  }
  if (grenade) {
    u.loaded = 0
    t.habits.grenade++
  }
  const hits = new Map<string, number>()
  for (const wave of waves) {
    const waveIndex = t.cues.length
    const victims: number[] = []
    const down: number[] = []
    t.units.forEach((v, i) => {
      if (!v.hp || !wave.cells.includes(v.pos)) return
      injure(t, u, v, wave.power)
      if (v.role === adjuster && t.crane && !u.hostile) t.crane.hurt = { how: grenade ? 'grenade' : 'shot', who: u.id }
      if (v.hostile && !spotted(t, v.pos)) return
      hits.set(v.name, (hits.get(v.name) ?? 0) + soak(v, wave.power))
      victims.push(i)
      if (!v.hp) down.push(i)
    })
    t.cues.splice(waveIndex, 0, {
      kind: 'blast', actor: t.selected, from: u.pos, to: wave.center,
      grenade: grenade && wave === waves[0], ...(grenade && wave === waves[0] && u.nade ? { nade: u.nade } : {}), victims, down,
    })
  }
  let caught = 0
  if (grenade && (kind.pin || kind.mark)) for (const v of living(t, true)) {
    if (!waves[0].cells.includes(v.pos) || v.yielded) continue
    if (kind.pin) v.suppressed = true
    else v.marked = true
    caught += Number(spotted(t, v.pos))
  }
  startle(t, damage.keys())
  const bystanders = caughtIn(t, damage.keys())
  // Nobody sleeps through that.
  for (const e of living(t, true)) if (distance(e.pos, center, field) <= earshot) e.alert = true
  if (damage.has(field.generator)) field.live = []
  field.broken.push(...t.cover.filter((p) => damage.has(p)))
  t.cover = t.cover.filter((p) => !damage.has(p))
  field.tanks = field.tanks.filter((p) => !damage.has(p))
  const label = grenade ? u.nade ? kind.name : 'Grenade' : 'Tank rupture'
  t.log = [label, ...Array.from(hits, ([name, amount]) => name + ' −' + amount), ...(caught ? [caught + (kind.pin ? ' pinned' : ' marked')] : []), ...bystanders].join(' · ')
}

// Hit Moth where Hask can see you, once they're square, and you get one back.
function shoot(t: Tactical, u: Unit, v: Unit, random: () => number, reaction = false, attack?: 'melee' | 'suppress' | 'sure') {
  const d = t.detail, moth = u.hostile && d?.gifts?.includes('cover') && d.backed !== t.round ? living(t, false).find((w) => w.id === 10) : undefined, before = moth?.hp
  const line = trade(t, u, v, random, reaction, attack)
  if (!moth || moth.hp >= before! || result(t)) return line
  const hask = living(t, false).find((w) => w.id === 1)
  if (!hask || !u.hp || u.yielded || !chance(t, hask, u)) return line
  d!.backed = t.round
  return line + ' · Hask shoots back · ' + trade(t, hask, u, random, true)
}
function trade(
  t: Tactical, u: Unit, v: Unit, random: () => number, reaction = false,
  attack?: 'melee' | 'suppress' | 'sure',
) {
  const guard = u.hostile && !v.hostile && attack !== 'melee' ? living(t, false).find((w) => w.ward && w !== v && distance(w.pos, v.pos, t.field) <= 3) ?? volunteer(t, v) : undefined
  const odds = chance(t, u, v) - (reaction && t.wise === 'watch' && !u.hostile ? 20 : 0)
  const meant = v
  if (guard) v = guard
  if (guard && !guard.ward) guard.knack = true
  if (u.hostile && witness(t, meant)) u.marked = true
  const pin = attack === 'suppress' ? pinPower(u) : 0
  const certain = attack === 'melee' || attack === 'sure' || !!pin
  const roll = certain || attack === 'suppress' ? 0 : random() * 100
  const hit = certain || (attack !== 'suppress' && roll < odds)
  const cover = -(factors(t, u, meant).find(([k]) => k === 'In cover')?.[1] ?? 0)
  const breach = attack === 'melee' && !u.hostile ? (meant.suppressed ? 2 : 0) + (t.rally ? 2 : 0) + (meant.marked ? 2 : 0) : 0
  const raw = attack === 'melee' ? meleePower(u) + swing(t, u) + breach : pin || shotDamage(t, u, meant) * (attack === 'sure' ? 2 : 1)
  const shotIndex = t.cues.length
  const before = v.hp
  const dmg = guard || (v.ward && u.hostile) ? Math.ceil(raw / 2) : raw
  const struck = landing(hit, attack !== 'melee' && ((v === meant && !pin && plated(t, u, v)) || soak(v, raw) < raw), roll, odds, cover)
  // It stopped that one. It won't stop them for ever.
  // Whatever's in the way takes some of it, and more if it takes all of it. If nothing is, a miss carries on until something is.
  const behind = attack === 'melee' ? -1 : cover ? shield(t, u.pos, v.pos) : hit && !pin ? -1 : stray(t, u.pos, v.pos)
  const gone = behind >= 0 && wear(t, behind, has(u, 3, 2) ? 9 : Number(struck === 'cover') + (u.body === 'walker' || (!u.hostile && [3, 5].includes(u.id)) ? 2 : 1))
  if (!u.hostile && attack !== 'suppress') u.unseen = false
  if (attack !== 'melee') noise(t, u)
  if (t.sneak && !u.hostile) {
    if (muffled(t) || soundless(t, u, meant)) unheard(t, meant)
    else t.sneak.sprung = true
  }
  if (!u.hostile && !attack && distance(u.pos, v.pos, t.field) > 6) t.habits.long++
  if (hit) {
    if (!u.hostile && meant.marked) meant.marked = false
    injure(t, u, v, dmg)
    if (tough(v)) v.soaked++
    if (v.role === adjuster && t.crane && !u.hostile && dmg) t.crane.hurt = { how: attack === 'melee' ? 'melee' : 'shot', who: u.id }
    // A duelist finishes the stroke with the blade up.
    if (attack === 'melee' && u.role === 'Duelist' && !v.hp) u.guard = true
    if (u.hostile && u.role === 'Gunner') v.shaken = true
    // Somebody told them about you, and somebody else sold them a knife.
    if (attack === 'melee' && !u.hostile && t.wise === 'melee' && v.hostile && v.body !== 'drone') u.hp = Math.max(1, u.hp - 2)
  }
  const dealt = before - v.hp
  // It went somewhere.
  const bystander = !hit && attack !== 'suppress' && struck !== 'cover' && amongst(t, v.pos) ? ' · ' + wide(t, v.pos) : ''
  if (attack === 'suppress' || (reaction && hit && v.hp && has(u, 5, 2))) v.suppressed = true
  // Everybody on a steel deck hears gunfire.
  if (t.field) for (const e of living(t, true)) if (distance(e.pos, u.pos, t.field) <= earshot) e.alert = true
  t.cues.splice(shotIndex, 0, {
    kind: 'fire',
    ...(attack === 'melee' ? {} : leaning(t, u.pos, v.pos)),
    attack: attack === 'sure' ? undefined : attack,
    reaction,
    actor: t.units.indexOf(u),
    from: u.pos,
    to: v.pos,
    target: t.units.indexOf(v),
    hit,
    down: !v.hp,
    struck,
    dealt,
    ...(behind >= 0 && { behind, gone }),
  })
  // A magazine change is a presentation event. The next order, damage
  // rolls and AP costs are independent of animation and camera settings.
  if (attack !== 'melee' && (u.body === 'human' || u.body === 'veyri')) {
    u.volleys++
    if (u.volleys % 3 === 0 && !result(t) && living(t, !u.hostile).length)
      t.cues.push({ kind: 'reload', actor: t.units.indexOf(u), from: u.pos, to: v.pos })
  }
  if (attack === 'suppress') return v.name + (v.hp ? ' pinned for one turn · −35 aim' : ' cut down') + (pin ? ' · −' + dealt + ' HP' : '')
  if (hit && !dealt) return v.name + ' held on · ' + v.hp + ' HP'
  if (attack === 'melee') return u.name + ' struck ' + v.name + ' −' + dealt
  if (struck === 'cover') return gone ? u.name + ' shot ' + v.name + '’s cover to bits' : u.name + ' hit cover · ' + v.name + ' unharmed'
  return (guard ? guard.name + ' stepped in · ' : '') + (hit ? u.name + ' → ' + v.name + ' −' + dealt : u.name + ' missed') + bystander
}
// Hurt soldiers who have lost touch with their leader throw down their weapons.
// Suppressing a leader breaks that link as surely as killing them.
function waver(t: Tactical) {
  // There's nobody left in there to give up.
  if (t.holding || drumming(t)) return
  const names: string[] = []
  for (const u of living(t, true)) {
    if ((u.body !== 'human' && u.body !== 'veyri') || u.leader || u.role === adjuster || u.loose || !spotted(t, u.pos)) continue
    const green = u.role === 'Operator' && t.nerve > 0
    // You may not be able to see who's shouting at them. They can hear it.
    const held = t.units.some((v) => v.leader && v.hp && !v.suppressed && distance(u.pos, v.pos, t.field) <= 7)
    // One hit is a bad day. Two is a conversation.
    if (!green && u.wounds < 2 && u.hp > u.max * 0.3) continue
    if (u.hp > u.max * (green ? Math.max(0.85, t.nerve) : t.nerve) || (!green && held) || u.pos === t.exit) continue
    u.yielded = true
    u.loose = 0
    names.push(u.name)
  }
  if (names.length) t.log += '  ·  ' + names.join(', ') + (names.length > 1 ? ' surrender' : ' surrenders')
}
export function canTake(t: Tactical, v: Unit) {
  const u = active(t)
  return !!u?.hp && !!u.ap && v.yielded && !v.bound && !!v.hp &&
    passable(t.field, u.pos, v.pos) && distance(u.pos, v.pos, t.field) === 1
}
export function canExecute(t: Tactical, v: Unit) {
  const u = active(t)
  return !!u?.hp && !!u.ap && !u.scruple && v.yielded && !v.bound && !!v.hp && !wanted(t, v) && spotted(t, v.pos) && chance(t, u, v) > 0
}

// With nobody left to fight and nobody on the way, skip the walk.
export const canFinish = (t: Tactical) =>
  !!t.field && !result(t) && !t.units.some((u) => u.held) && !(t.extraction && t.recorder >= 0) && (t.objective >= 0 || !!t.task) && !living(t, true).length && !t.units.some((u) => u.inbound) && !restless(t)
export function finish(t: Tactical) {
  if (!canFinish(t)) return
  if (t.side?.state === 'open') t.side.state = 'good'
  t.recorder = -1
  if (t.task) wrapUp(t)
  if (t.bleeds) gather(t)
  if (t.slip) for (const u of living(t, false)) boardLift(t, u)
  shutLift(t)
  t.secured = true
  t.log = 'Deck secure. The squad finishes the job.'
}

// They get up where they were, or beside it, and whoever was guarding them calls for help.
function free(t: Tactical, who: Unit) {
  const cell = cellOf(t), door = cellDoor(t)
  if (cell !== undefined) {
    if (door !== undefined) {
      t.cover = t.cover.filter((p) => p !== door)
      t.walls = t.walls.filter((p) => p !== door)
    }
    blackout(t, t.objective, door ?? cell)
    t.wave = t.round + 3
    // It's his go. He's a long way from anybody.
    t.selected = t.units.indexOf(who)
  }
  const open = (p: number) => !t.cover.includes(p) && !t.units.some((u) => u.hp && u.pos === p)
  who.pos = [cell ?? t.objective, ...neighbors(t, cell ?? t.objective)].find(open) ?? who.pos
  who.held = undefined
  who.hp = who.max
  who.ap = 2
  t.carrier = who.id
  if (cell === undefined) for (const u of t.units) if (u.inbound) u.called = true
}

export function act(
  t: Tactical,
  cmd: 'save' | 'brake' | 'usher' | 'clear' | 'mend' | 'carry' | 'refuse' | 'hold' | 'promise' | 'salvo' | 'pair' | 'relay' | 'deck' | 'ace' | 'aid' | 'exploit' | 'take' | 'execute' | 'grenade' | 'suppress' | 'melee' | 'open' | 'break' | 'move' | 'shoot' | 'guard' | 'heal' | 'secure' | 'watch',
  v = 0,
  random = Math.random,
) {
  const u = active(t)
  if (result(t) || !u?.hp || !u.ap) return
  // Nobody's got anything in their hand.
  if (holstered(t) && ['ace', 'pair', 'grenade', 'suppress', 'melee', 'break', 'shoot', 'watch'].includes(cmd)) return
  const killsBefore = u.kills, was = starting(t, u, cmd)
  let caught: Unit | undefined
  if(cmd==='promise'&&t.detail){
    const move=promiseOrders(t).find(p=>p.partner.id===v)
    if(!move)return
    const {partner,kind,beside}=move
    const last=lastWord(t)
    if(last)t.detail.stand!.kept={from:u.id,to:v,kind}
    else t.detail.saved={from:u.id,to:v,kind}
    if(kind==='lift'){
      if(!last)t.meds--
      if(beside!==undefined&&beside!==u.pos){
        for(const to of paths(t,u,12,true).get(beside)??[]){
          t.cues.push({kind:'step',actor:t.selected,from:u.pos,to})
          u.pos=to
        }
      }
      if(last)u.guard=true
      partner.hp=Math.min(3,partner.max)
      partner.ap=0
      partner.guard=true
      t.cues.push({kind:'heal',actor:t.selected,target:t.units.indexOf(partner)})
      t.log=u.name+' got '+partner.name+' up and braced.'
    }else{
      partner.ap+=2
      t.log=u.name+' gave '+partner.name+' two more actions.'
    }
    u.support++
  }else if(cmd==='carry'){
    const hand=handovers(t,u,(a,b)=>distance(a,b,t.field)).find(h=>h.who.id===v)
    if(!hand)return
    handOver(t,hand.who,hand.by)
    u.support++
  }else if(cmd==='salvo'&&t.detail?.barrage&&t.detail.reserve>0&&t.detail.round!==t.round){
    const d=t.detail
    const foes=living(t,true).filter(e=>!e.inbound&&spotted(t,e.pos))
    if(!foes.length)return
    d.reserve--;d.spent++;d.round=t.round
    for(const e of foes)if(e.hp){
      if(t.holding)e.suppressed=true
      else injure(t,u,e,d.support?3:2)
    }
    u.ap++
    t.log='Kestrel opened fire. Five off the hull.'
  } else if(cmd==='pair'){
    const pair=pairOrder(t,v>0?v-1:undefined)
    if(!pair)return
    t.detail!.used.push(pair.key)
    pair.fire()
    if(pair.free)u.ap++
    t.log=pair.name+' · '+pair.tip
  } else if(cmd==='relay'&&t.detail?.beacon){
    t.detail.beacon=false
    for(const a of living(t,false))a.ap++
    u.ap++
    t.log='Relay beacon · +1 AP apiece.'
  } else if(cmd==='deck'&&t.detail&&!t.detail.used.includes('deck')&&deckOrder(t)){
    const action=deckOrder(t)!
    action.fire()
    if (!atHall(t) && !t.order && !t.brig) t.detail.used.push('deck')
    if (!t.order && !t.brig) t.log=action.tip
  } else if (cmd === 'save') {
    if (!t.units[v] || !rescue(t, t.units[v])) return
  } else if (cmd === 'hold') {
    if (!shore(t)) return
    u.support++
    t.log = u.name + ' shored up the ' + t.rupture!.name.toLowerCase() + '. They’ll hold.'
  } else if (cmd === 'brake') {
    if (!brake(t)) return
    u.support++
    t.log = u.name + ' has put the brake on. That one’ll wait.'
  } else if (cmd === 'usher') {
    if (!usher(t)) return
    u.support++
    t.log = 'Four of them are out of the flour store, with their luggage.'
  } else if (cmd === 'clear') {
    if (!clear(t)) return
    u.support++
    t.log = u.name + ' got four people out of the market.'
  } else if (cmd === 'mend') {
    if (!mend(t)) return
    u.support++
    t.log = u.name + ' mended the fuse. What’s lit stays lit.'
  } else if (cmd === 'refuse') {
    if (!canRefuse(t)) return
    // It's a word on the radio, so it doesn't cost what being there would.
    settleHere(t, true)
    u.ap += choreCost
    u.support--
  } else if ((cmd === 'aid' || (cmd === 'exploit' && !calling(t))) && canAid(t)) {
    settleHere(t, cmd === 'exploit')
  } else if (cmd === 'ace' && canAce(t, signatures[u.id]?.aim ? t.units[v] : undefined) && (!signatures[u.id].aim || t.units[v])) {
    showOff(t, u, signatures[u.id].aim ? t.units[v] : undefined, random)
  } else if (cmd === 'take' && t.units[v] && canTake(t, t.units[v])) {
    t.units[v].bound = true
    t.taken++
    u.support++
    t.log = u.name + ' cuffed ' + t.units[v].name + '.'
    // The first prisoner to talk buys the squad a round.
    if (!t.intel && !atHall(t) && t.units.some((e) => e.inbound)) {
      t.intel = true
      if (t.extraction && !t.raid) {
        t.grace++
        t.log += ' They talk. The second team will be a round late.'
      } else {
        t.wave++
        t.log += ' They talk. Reinforcements delayed to round ' + t.wave + '.'
      }
    }
  } else if (cmd === 'execute' && t.units[v] && canExecute(t, t.units[v])) {
    const victim = t.units[v]
    injure(t, u, victim, victim.hp)
    t.cues.push({ kind: 'fire', execution: true, actor: t.selected, from: u.pos, to: victim.pos, target: v, hit: true, down: true })
    const witnesses = living(t, true).filter((e) => spotted(t, e.pos))
    t.log = u.name + ' shot ' + victim.name + ' on their knees.' + (witnesses.length ? ' ' + witnesses.length + ' pinned by fear.' : '') + ' Nobody else will surrender.'
  } else if (cmd === 'grenade' && canThrow(t, v)) {
    detonate(t, v, true)
  } else if (cmd === 'break' && canBreak(t, v) && t.field?.tanks.includes(v)) {
    detonate(t, v, false)
  } else if (cmd === 'melee' && t.units[v] && canStrike(t, t.units[v])) {
    t.habits.melee++
    t.log = shoot(t, u, t.units[v], random, false, cmd)
  } else if (cmd === 'suppress' && t.units[v] && canSuppress(t, t.units[v])) {
    t.log = shoot(t, u, t.units[v], random, false, cmd)
  } else if ((cmd === 'open' && canOpen(t, v)) || (cmd === 'break' && canBreak(t, v))) {
    t.cover = t.cover.filter((p) => p !== v)
    t.walls = t.walls.filter((p) => p !== v)
    if (cmd === 'break') t.field!.broken.push(v)
    if (v === t.field!.generator) {
      t.field!.live = []
      t.log = 'Generator destroyed. The conduits are safe.'
    } else t.log = cmd === 'open' ? u.name + ' opened the door.' : u.name + ' destroyed cover.'
  } else if (cmd === 'secure' && answerable(t, u)) {
    u.support++
    answer(t, u)
  } else if (cmd === 'secure' && t.brig) {
    if (!doBrig(t)) return
  } else if (cmd === 'secure' && t.order) {
    if (!doOrder(t)) return
  } else if (cmd === 'secure' && canSecure(t)) {
    if (t.task) doTask(t)
    else u.support++
    // Two volumes in, nobody's noticed yet (src/tasks.ts).
    if (t.task) t.task.got ||= t.freight ? 0 : t.round
    else if (t.slip) {
      boardLift(t, u)
      u.ap = 1
    } else if (t.recorder >= 0) {
      t.objective = t.recorder
      t.recorder = -1
      if (t.detail?.id === 'tale-forge') {
        t.detail.heatUntil = t.round + 2
        for (const ally of living(t, false)) {
          ally.guard = true
          ally.ap++
        }
        t.log = 'First node shattered! Squad braced, +1 AP each. Three burns at full power.'
      } else if (t.plan === 'docks') t.log = 'One clamp off. Cut the second at the new gold marker.'
      else t.log = deckPlan(t)?.twice?.say?.[1] ?? (t.extraction ? 'Feed cut. Recover the black box upstairs.' : t.post ? 'Jammer offline. The duty log is on the second console.' : t.raid ? 'Floor relay offline. Climb the stairs to the second relay.' : 'Access restored. Recover the recorder at the new gold marker.')
      // Nobody sleeps through that.
      if (deckPlan(t)?.later) {
        rouse(t)
        t.wave = t.round + 2 + t.linger
        openFire(t)
      }
    } else if (t.extraction && t.carrier < 0) {
      const held = t.units.find((x) => x.id === deckPlan(t)?.held)
      t.carrier = u.id
      const locked = cellOf(t) !== undefined
      if (held?.held) free(t, held)
      // They went down on the way. Pick them up.
      else if (held && held !== u) held.gone = true
      // Lifting Adair trips something. The building starts locking its doors.
      t.limit = t.chore === 'ledger' ? Math.max(t.limit, t.round + t.lockdown) : 0
      t.objective = t.exit
      t.log = locked && held ? 'The lights are out and the cell’s open. Get ' + held.name + ' to the ramp.' : held ? held.name + (held.hp ? ' is free. Get ' : ' is down. ' + u.name + ' is carrying ') + held.name + ' to the green airlock.' : u.name + (t.raid && !deckPlan(t)?.fetch ? ' has the hostage.' : ' has ' + t.casualty + '.') + (deckPlan(t)?.home ? ' Get back to ' + deckPlan(t)!.home + '.' : ' Return to the green airlock.')
      // And there goes the quiet.
      if (deckPlan(t)?.later && !held) {
        rouse(t)
        t.wave = t.round + 1 + t.linger
      }
      if (startRupture(t)) t.log += ' · ' + t.rupture!.name + goingText(t)
      if (startLights(t)) t.log += ' · The lights are going.'
    } else if (t.raid === 'sabotage') {
      // Cutting the line is the easy half.
      t.fuse = t.round + 2
      t.limit = 0
      for (const e of living(t, true)) e.alert = true
      t.log = t.detail?.id === 'tale-forge' ? 'Both nodes shattered. Furnace cold. Hold for two rounds.' : deckPlan(t)?.twice?.say?.[2] ?? 'Both relays down. The line’s going critical, and everything on this floor knows who did it. Hold for two rounds.'
    } else {
      t.secured = true
      t.log =
        t.terrain >= 0
          ? 'Sample collected.'
          : t.post ? 'The channel is open.' : t.derelict
            ? 'Recorder recovered.'
            : t.extraction
              ? t.casualty[0].toUpperCase() + t.casualty.slice(1) + ' recovered.'
              : t.green ? 'Notice served. The lights go out, one deck at a time.' : 'Bridge secured.'
    }
  } else if (cmd === 'watch' && living(t, true).length) {
    u.watch = reactionShots(u) + u.boxed
    t.habits.watch++
    if (!has(u, 5, 1)) u.ap = 1
    t.log = u.name + ' on overwatch. Will fire on enemy movement.'
  } else if (cmd === 'move') {
    const route = routeTo(t, u, v)?.slice(1)
    if (!route) return
    // Running further than one action goes takes the second one too.
    const far = route.length > reach(t, u), shotAt: string[] = []
    if (far) u.ap--
    for (const to of route) {
      t.cues.push({ kind: 'step', actor: t.selected, from: u.pos, to })
      u.pos = to
      const gun = t.field?.gone.includes(to) ? undefined : lane(t, u, to)
      if (gun) {
        gun.watch = 0
        gun.struck = true
        shotAt.push(shoot(t, gun, u, random, true))
        if (!u.hp) break
      }
      // They stop where they were seen, or as soon as there's something to stand on.
      caught ??= seenBy(t, to, u)
      if (caught && !t.field?.gone.includes(to)) break
    }
    footsteps(t, u, far)
    t.log = [...shotAt.map((s) => s + '.'), u.hp ? covered(t, u.pos) ? u.name + ' in cover.' : u.name + ' moved.' : ''].filter(Boolean).join(' ')
  } else if (
    cmd === 'shoot' &&
    t.units[v]?.hostile && t.units[v].hp && !t.units[v].yielded &&
    spotted(t, t.units[v].pos) && chance(t, u, t.units[v])
  ) {
    t.log = shoot(t, u, t.units[v], random) + '.'
  } else if (cmd === 'guard' && !u.guard) {
    u.guard = true
    t.log = u.name + ' braced until next turn.'
  } else if (cmd === 'heal' && canHeal(t, u)) {
    const reach = u.role === 'Medic'
    const pool = living(t, false).filter((x) => x.hp < x.max && (reach || distance(u.pos, x.pos, t.field) <= 1))
    const weak = pool.sort((a, b) => a.hp / a.max - b.hp / b.max)[0]
    if (!weak) return
    const mend = reach ? (specialist(u) ? 8 : 5) : 3
    remember(t, u, weak)
    weak.hp = Math.min(weak.max, weak.hp + mend)
    t.cues.push({ kind: 'heal', actor: t.selected, target: t.units.indexOf(weak) })
    t.medkit = false
    t.meds--
    u.support++
    t.log = (reach ? 'Field repair on ' : 'Field dressing on ') + weak.name + ' (+' + mend + ' HP).'
  } else return
  // Nobody misses that.
  if ((cmd === 'grenade' && !nadeOf(u).soft) || cmd === 'break' || cmd === 'execute') {
    u.unseen = false
    noise(t, u)
    if (t.sneak) t.sneak.sprung = true
  }
  const spy = caught ?? seenBy(t, u.pos, u)
  if (spy) {
    rouse(t)
    t.log = spy.name + ' has seen ' + u.name + '. They all know now.'
  }
  const told = overheard(t)
  if (told) {
    rouse(t)
    t.log = told
  }
  updateSight(t)
  tally(t, u)
  u.ap--
  waver(t)
  if (u.path.includes('momentum') && !u.refunded && u.kills > killsBefore && (cmd === 'shoot' || cmd === 'melee')) {
    u.ap++
    u.refunded = true
    t.log += ' · Momentum +1 AP'
  } else if (u.role === 'Duelist' && cmd === 'melee' && u.kills > killsBefore) {
    u.ap++
    t.log += ' · Still moving'
  }
  afterwards(t, u, was, t.units[v])
  if (!u.hp) u.ap = 0
  count(t)
  shutLift(t)
  if (!u.ap) {
    const next = t.units.findIndex((x) => !x.hostile && x.hp && x.ap)
    if (next >= 0) t.selected = next
  }
}
export function canHeal(t: Tactical, u = active(t)) {
  if (!u?.hp || u.hostile || !u.ap || !t.medkit || !t.meds || result(t)) return false
  return living(t, false).some((x) => x.hp < x.max && (u.role === 'Medic' || distance(u.pos, x.pos, t.field) <= 1))
}
// Two turns in the same spot is long enough for somebody to work out the angle.
export const patience = 2
// The first shell is a guess. They correct from there.
export const mortarPower = (t: Tactical) => 4 + Math.min(2, t.shells >> 1)
export const splash = (t: Tactical, center: number) => fieldCells.filter((p) => distance(p, center, t.field) <= 1)
// Only while there's still somebody aiming it.
export const ranged = (t: Tactical) => {
  const by = t.mortar >= 0 ? t.units[t.spotter] : undefined
  return !!by?.hp && !by.yielded && !by.suppressed
}
function range(t: Tactical) {
  const squad = living(t, false).filter((u) => !u.unseen && !quiet(t, u))
  for (const u of squad) {
    // Stepping one tile back and forth stays inside the bracket; relocate at least 2 tiles.
    u.still = u.stood >= 0 && distance(u.stood, u.pos, t.field) <= 1 ? u.still + 1 : 0
    u.stood = u.pos
  }
  if (t.mortar >= 0) return
  // Somebody with a tube on their back doesn't wait for you to stand still.
  if (t.round - t.lobbed > 1) for (const e of living(t, true)) {
    if (e.role !== 'Mortar' || !e.alert || e.suppressed) continue
    const close = (p: number, far: number) => squad.filter((v) => distance(v.pos, p, t.field) <= far).length
    const to = squad.filter((u) => u.pos !== t.exit && spotted(t, u.pos) && distance(u.pos, e.pos, t.field) <= 12 && distance(u.pos, e.pos, t.field) > 2)
      .sort((a, b) => close(b.pos, 1) - close(a.pos, 1) || b.still - a.still || distance(a.pos, e.pos, t.field) - distance(b.pos, e.pos, t.field))[0]
    if (!to) continue
    t.mortar = to.pos
    t.spotter = t.units.indexOf(e)
    t.lobbed = t.round
    t.log += '  ·  ' + e.name + ' has a shell up for ' + to.name + '. Move, or pin them.'
    return
  }
  const crew = living(t, true).filter((e) => e.alert && !e.suppressed && !e.leader)
  const near = (p: number, list: Unit[], reach: number) => list.filter((v) => distance(v.pos, p, t.field) <= reach)
  const mark = squad.filter((u) => u.still >= patience && u.pos !== t.exit && !near(u.pos, living(t, true), 1).length && near(u.pos, crew, 12).length)
    .sort((a, b) => near(b.pos, squad, 1).length - near(a.pos, squad, 1).length || b.still - a.still)[0]
  if (!mark) return
  const hand = near(mark.pos, crew, 12).sort((a, b) => distance(a.pos, mark.pos, t.field) - distance(b.pos, mark.pos, t.field))[0]
  t.mortar = mark.pos
  t.spotter = t.units.indexOf(hand)
  mark.still = 0
  t.log += '  ·  Mortar ranging on ' + mark.name + '. Move, or pin whoever’s aiming it.'
}
// Advancing one bank skips the current burn. Forecast, tiles and damage share this clock.
export function furnace(t: Tactical, ahead = 0) {
  const d = t.detail, field = t.field
  if (!field || d?.id !== 'tale-forge' || t.fuse || t.round > d.heatUntil) return
  const banks = ['Centre', 'Right', 'Left']
  const index = (t.round - 1 + Number(d.used.includes('deck')) + ahead) % banks.length
  const start = [6, 11, 2][index]
  const hot = new Set(fieldCells.filter(p => {
    const x = col(p, field)
    return x >= start && x < start + 3 && !t.walls.includes(p) && !field.doors.includes(p)
  }))
  const exposed = t.units.filter(u => u.hp && !u.inbound && !u.guard && !u.yielded && hot.has(u.pos))
  return { bank: banks[index], hot, exposed, damage: d.mode === 'Story' ? 1 : t.recorder < 0 ? 4 : 2 }
}

function vent(t: Tactical, events: string[]) {
  const burn = furnace(t), field = t.field
  if (!burn || !field) return
  const hits = []
  for (const v of burn.exposed) {
    if (!v.hp) continue
    const before = v.hp
    injure(t, v, v, burn.damage)
    if (!v.hostile || spotted(t, v.pos)) hits.push(v.name + ' −' + (before - v.hp))
  }
  const lost = t.cover.filter(p => burn.hot.has(p) && !field.tanks.includes(p) && p !== field.generator)
  field.broken.push(...lost)
  t.cover = t.cover.filter(p => !lost.includes(p))
  updateSight(t)
  if (lost.length) hits.push(lost.length + ' cover burnt away')
  if (hits.length) events.push(burn.bank + ' furnace · ' + hits.join(', '))
}

// Off first, then hurt, so nothing anybody drops ends up where it can't be reached.
function giveWay(t: Tactical, events: string[]) {
  const fall = collapse(t)
  if (!fall?.now) return
  const seen = fall.on.filter((v) => !v.hostile || spotted(t, v.pos))
  const moved = tear(t), hits: string[] = []
  for (const v of fall.hurt) {
    const before = v.hp
    injure(t, v, v, fall.damage)
    if (seen.includes(v)) hits.push(v.name + ' −' + (before - v.hp))
  }
  const at = fall.cells[Math.floor(fall.cells.length / 2)], ids = seen.filter((v) => fall.hurt.includes(v)).map((v) => t.units.indexOf(v))
  t.cues.push({ kind: 'blast', actor: Math.max(0, t.selected), from: at, to: at, grenade: false, label: fall.name, victims: ids, down: ids.filter((i) => !t.units[i].hp) })
  for (const { unit: v, from } of moved)
    if (v.hp && seen.includes(v)) t.cues.push({ kind: 'step', actor: t.units.indexOf(v), from, to: v.pos })
  updateSight(t)
  // You don't have to have been watching. You heard it.
  const heard = fall.heavy ? fall.hurt.filter((v) => v.hostile && !seen.includes(v)).length : 0
  events.push([fall.name + ' fell away', ...hits, ...(heard ? [heard + (hits.length ? ' more' : '') + ' of theirs with them'] : [])].join(', '))
}

// Everywhere the other side would rather not be standing when the turn ends.
const dread = (t: Tactical, p: number) => rails(t, p) + loath(t, p)
// The cargo goes first. Whoever's in front of it gets knocked out of the way, whichever side they're on.
function shunt(t: Tactical, events: string[]) {
  if (!t.freight && !t.wagons) return
  const seen = new Set(t.units.filter((u) => !u.hostile || spotted(t, u.pos))), what = t.wagons ? 'train' : 'container'
  const free = (u: Unit, p: number) => heightAt(t.field, p) === heightAt(t.field, u.pos) && !t.field!.steps.includes(p) && !t.cover.includes(p) && !t.units.some((x) => x !== u && x.pos === p && (x.hp || x.inbound || !x.hostile))
  const trains = roll(t, free), moved = trains?.struck ?? trundle(t, free)
  const hits: string[] = [], hurt = moved.filter(({ unit }) => unit.hp)
  for (const { unit: v } of hurt) {
    const before = v.hp
    injure(t, v, v, t.wagons ? flattened(t) : crush(t))
    if (seen.has(v)) hits.push(v.name + ' −' + (before - v.hp))
  }
  const ids = hurt.filter(({ unit }) => seen.has(unit)).map(({ unit }) => t.units.indexOf(unit))
  if (ids.length) t.cues.push({ kind: 'blast', actor: Math.max(0, t.selected), from: hurt[0].from, to: hurt[0].from, grenade: false, label: t.wagons ? 'Train' : 'Container', victims: ids, down: ids.filter((i) => !t.units[i].hp) })
  for (const { unit: v, from } of moved) if (v.hp && seen.has(v)) t.cues.push({ kind: 'step', actor: t.units.indexOf(v), from, to: v.pos })
  updateSight(t)
  if (hits.length) events.push('Hit by a ' + what + ' · ' + hits.join(', '))
}

// The doors first, and then whoever's listening to somebody they shouldn't.
function drift(t: Tactical, events: string[]) {
  if (!t.doorways) return
  const lost = wander(t), moved = moveDoors(t)
  if (moved) events.push(moved > 1 ? 'Doors have moved' : 'A door’s moved')
  if (lost) {
    for (const p of lost.route) {
      t.cues.push({ kind: 'step', actor: t.units.indexOf(lost.u), from: lost.u.pos, to: p })
      lost.u.pos = p
    }
    lost.u.watch = 0
    events.push(lost.u.name + ' went after ' + lost.call.who + '’s voice')
  }
  updateSight(t)
}

// The gun fires on the mark, and that's its turn. Returns whoever fired.
function fireOnMark(t: Tactical, events: string[]) {
  const p = pairThreat(t)
  t.pair = undefined
  if (!p) return
  if (p.stopped) {
    events.push(p.stopped + '. No shot')
    return
  }
  const before = p.mark.hp, plated = soak(p.mark, p.damage) < p.damage
  injure(t, p.gun, p.mark, p.damage)
  const dealt = before - p.mark.hp
  t.cues.push({ kind: 'fire', actor: t.units.indexOf(p.gun), from: p.gun.pos, to: p.mark.pos, target: t.units.indexOf(p.mark), hit: true, down: !p.mark.hp, ...leaning(t, p.gun.pos, p.mark.pos), struck: plated ? 'plate' : 'body', dealt })
  events.push(p.gun.name + ' fired on the mark · ' + p.mark.name + ' −' + dealt)
  return p.gun
}

// Crane uses whatever she's brought, exactly as announced, and only the once.
function useKit(t: Tactical, events: string[]) {
  const k = kitThreat(t), i = t.units.findIndex((u) => u.role === adjuster)
  if (!k) return
  t.crane!.state = 'done'
  if (k.stopped) {
    events.push(k.stopped)
    return
  }
  if (k.kit === 'smoke') {
    t.crane!.smoke = t.round + 2
    events.push('Crane’s smoke goes up')
    return
  }
  const victims: number[] = [], down: number[] = [], hurt: string[] = []
  t.units.forEach((v, n) => {
    if (!v.hp || n === i || !k.cells.includes(v.pos) || (k.kit === 'coat' && v.hostile)) return
    const harm = v.guard ? Math.ceil(k.damage / 2) : k.damage
    injure(t, t.units[i], v, harm)
    victims.push(n)
    if (!v.hp) down.push(n)
    hurt.push(v.name + ' −' + harm)
  })
  const label = k.kit === 'coat' ? 'Wired coat' : 'Returned grenade'
  if (k.kit === 'grenade' || victims.length)
    t.cues.push({ kind: 'blast', actor: i, from: t.units[i].pos, to: k.kit === 'coat' ? t.units[i].pos : k.cells[0], grenade: false, label, victims, down })
  events.push(label + ' · ' + (hurt.join(' · ') || 'Nobody there'))
}

function bombard(t: Tactical, events: string[]) {
  if (t.mortar < 0) return
  const at = t.mortar, by = t.units[t.spotter]
  t.mortar = t.spotter = -1
  if (!by?.hp || by.yielded || by.suppressed) {
    events.push('The mortar never fires')
    return
  }
  const cells = splash(t, at)
  const victims = t.units.filter((v) => v.hp && cells.includes(v.pos) && heightAt(t.field, v.pos) === heightAt(t.field, at))
  const power = mortarPower(t)
  t.shells++
  const taken = (v: Unit) => (v.guard ? Math.ceil(power / 2) : power)
  for (const v of victims) injure(t, by, v, taken(v))
  const bystanders = caughtIn(t, cells)
  if (t.field) {
    const hit = new Set(cells.filter((p) => !t.walls.includes(p) && !t.field!.doors.includes(p)))
    t.field.broken.push(...t.cover.filter((p) => hit.has(p)))
    t.cover = t.cover.filter((p) => !hit.has(p))
  }
  const ids = victims.map((v) => t.units.indexOf(v))
  t.cues.push({ kind: 'blast', actor: t.units.indexOf(by), from: by.pos, to: at, grenade: true, victims: ids, down: ids.filter((i) => !t.units[i].hp) })
  events.push(victims.length ? 'Mortar · ' + victims.map((v) => v.name + ' −' + soak(v, taken(v))).join(', ') : 'The mortar hits an empty floor', ...bystanders)
}
// Measure melee routes around the riser instead of chasing a Ranger
// straight into the side of an elevated platform.
// Who could get to a call for help first, and in which round, if nobody's in the way.
export function helper(t: Tactical) {
  const s = calling(t)
  if (!s) return
  const cost = approach(t, s.pos, true)
  return living(t, false)
    .filter((u) => cost.has(u.pos))
    .map((u) => {
      let doors = 0
      for (let p = u.pos; cost.get(p); ) {
        p = neighbors(t, p).find((q) => cost.get(q) === cost.get(p)! - 1 && passable(t.field, p, q))!
        doors += Number(doorClosed(t, p))
      }
      return { u, round: soonest(t, u, cost.get(u.pos)!, reach(t, u), doors) }
    })
    .sort((a, b) => a.round - b.round)[0]
}
export function approach(t: Tactical, goal: number, doors = false) {
  const cost = new Map([[goal, 0]])
  for (const [p, d] of cost) {
    for (const q of neighbors(t, p)) {
      if (cost.has(q) || (t.cover.includes(q) && !(doors && doorClosed(t, q))) || !passable(t.field, p, q)) continue
      cost.set(q, d + 1)
    }
  }
  return cost
}

function march(t: Tactical, e: Unit, route: number[], random: () => number, events: string[]) {
  for (const p of route) {
    // Nobody sees footsteps in the dark.
    if (spotted(t, e.pos) || spotted(t, p)) t.cues.push({ kind: 'step', actor: t.units.indexOf(e), from: e.pos, to: p })
    e.pos = p
    for (const watcher of living(t, false)) {
      if (!e.hp) return
      if (!watcher.watch || !spotted(t, p) || !chance(t, watcher, e)) continue
      watcher.watch--
      events.push('Overwatch · ' + shoot(t, watcher, e, random, true))
    }
    if (!e.hp) return
  }
}
// Crane, going for her launch. She opens doors, and she can't get past somebody standing in one.
function bolt(t: Tactical, e: Unit, random: () => number, events: string[], goal = t.crane!.launch!) {
  const cost = approach(t, goal, true)
  const door = neighbors(t, e.pos).find((p) => doorClosed(t, p) && passable(t.field, e.pos, p) && cost.get(p)! < cost.get(e.pos)!)
  if (door !== undefined) {
    t.cover = t.cover.filter((p) => p !== door)
    t.walls = t.walls.filter((p) => p !== door)
  }
  const routes = paths(t, e), dest = [...routes.keys()].sort((a, b) => (cost.get(a) ?? 99) - (cost.get(b) ?? 99))[0]
  // Hurt, and with nowhere to go but through you.
  if (dest === e.pos && e.role === adjuster && quits(e)) {
    surrender(t, e)
    events.push('Crane’s cut off. She puts her hands up')
    return
  }
  march(t, e, routes.get(dest)!, random, events)
  updateSight(t)
  if (e.pos !== goal || !e.hp) return
  if (t.order) {
    const gone = castOff(t, e)
    if (gone) events.push(gone)
    return
  }
  e.gone = true
  e.hp = 0
  events.push('Crane’s launch is away, and she’s on it')
}
function goOff(t: Tactical, e: Unit, target: Unit) {
  const before = target.hp
  injure(t, e, e, 99)
  return e.name + ' went off · ' + target.name + ' −' + (before - target.hp)
}
const holding = 'They’ve seen your firing line. They’re waiting for the mortar'
// Out of contact, an alerted enemy closes on the nearest Ranger and opens doors to do it.
function stalk(t: Tactical, e: Unit, random: () => number, events: string[]) {
  const squad = living(t, false).filter((u) => !u.unseen && findable(t, e.pos, u))
  const prey = squad.sort((a, b) => distance(a.pos, e.pos, t.field) - distance(b.pos, e.pos, t.field))[0]
  // Nobody to go after, so they go and look where the last noise was.
  const goal = prey ? prey.pos : t.lights?.dark.size && living(t, false).some((u) => !u.unseen) ? t.lights.heard : -1
  if (goal < 0) return
  const cost = approach(t, goal, true)
  const door = neighbors(t, e.pos).find((p) => doorClosed(t, p) && passable(t.field, e.pos, p) && (cost.get(p) ?? 99) < (cost.get(e.pos) ?? 99))
  if (door !== undefined) {
    t.cover = t.cover.filter((p) => p !== door)
    t.walls = t.walls.filter((p) => p !== door)
    events.push('A door opens')
    updateSight(t)
  }
  const routes = paths(t, e)
  const dest = [...routes.keys()].sort((a, b) =>
    (cost.get(a) ?? 99) + (t.field!.live.includes(a) ? 6 : 0) + dread(t, a) - (cost.get(b) ?? 99) - (t.field!.live.includes(b) ? 6 : 0) - dread(t, b))[0]
  // Nobody walks round a corner into guns that have been pointing at it since last turn.
  const route = routes.get(dest)!
  const line = squad.filter((u) => u.watch && u.stood === u.pos)
  const seen = line.length > 1 && (t.shells || t.mortar >= 0) ? route.findIndex((p) => line.some((u) => visible(t, u.pos, p) && distance(u.pos, p, t.field) <= u.range)) : -1
  if (seen >= 0 && !spotted(t, e.pos)) {
    route.length = seen
    if (!events.includes(holding)) events.push(holding)
  }
  march(t, e, route, random, events)
  updateSight(t)
  const target = squad.find((u) => u.hp && chance(t, e, u))
  // Coming through the door costs them their aim.
  if (e.hp && target && door === undefined && !result(t)) events.push(e.role === 'Burster' ? goOff(t, e, target) : shoot(t, e, target, random, false, e.range === 1 ? 'melee' : undefined))
}

// Hurt, frightened, and nobody left to tell them to stay.
// Half of them gone is when people start doing sums.
const losing = (t: Tactical) => {
  const crew = t.units.filter((v) => v.hostile && !v.inbound)
  return crew.filter((v) => !v.hp || v.yielded).length * 2 >= crew.length
}
export const bolts = (t: Tactical, e: Unit) => !!t.field && !t.drill && !t.holding && !drumming(t) && e.shaken && !e.yielded && !e.ran && !e.leader && e.role !== adjuster && e.role !== 'Titan' &&
  !e.suppressed && e.range > 1 && (e.hp < e.max || losing(t) || !living(t, true).some((v) => v !== e && !v.yielded && distance(v.pos, e.pos, t.field) <= 4))
// Whoever's in charge can stop it, if they're near enough to be heard and nobody's keeping their head down.
export const steadier = (t: Tactical, e: Unit) => !t.field || t.drill || jammed(t, e) ? undefined
  : living(t, true).find((v) => v.leader && v !== e && !v.suppressed && !v.yielded && v.role !== adjuster && distance(v.pos, e.pos, t.field) <= 7)
function flee(t: Tactical, e: Unit, random: () => number, events: string[]) {
  e.ran = true
  const squad = living(t, false), routes = paths(t, e)
  const safe = (p: number) => Math.min(...squad.map((u) => distance(u.pos, p, t.field))) + (squad.some((u) => visible(t, u.pos, p)) ? 0 : 5) - (t.field!.live.includes(p) ? 20 : 0) - dread(t, p)
  const to = [...routes.keys()].sort((a, b) => safe(b) - safe(a))[0]
  if (to !== e.pos) events.push(e.name + ' breaks and runs')
  march(t, e, routes.get(to)!, random, events)
  updateSight(t)
}

// What a shot from here is worth: how likely it is, how much it does, and more if it puts somebody down.
function worth(t: Tactical, e: Unit, u: Unit) {
  const odds = chance(t, e, u) / 100, hurts = shotDamage(t, e, u)
  return odds * (Math.min(hurts, u.hp) + (hurts >= u.hp ? 4 : 0) + Number(u.id === t.carrier))
}
const bestMark = (t: Tactical, e: Unit) => baited(living(t, false), (u) => !u.unseen && worth(t, e, u) > 0) ?? living(t, false).filter((u) => !u.unseen).map((u) => [worth(t, e, u), u] as const)
  .filter(([value]) => value).sort((a, b) => b[0] - a[0])[0]?.[1]
// Somewhere with a good shot that can't be shot back at. Getting round your cover is how they find one.
function stance(t: Tactical, e: Unit, routes: Map<number, number[]>, nearest: Unit) {
  const squad = living(t, false).filter((u) => !u.unseen)
  const cost = approach(t, nearest.pos, true)
  // Heavies don't mind being shot at. Anybody badly hurt does.
  const nerve = (e.role === 'Titan' ? 0.35 : e.role === 'Marauder' ? 0.7 : 1) * (e.hp * 3 <= e.max ? 1.7 : 1)
  const score = (p: number) => {
    const there = { ...e, pos: p }
    const shot = Math.max(...squad.map((u) => worth(t, there, u)))
    const risk = squad.reduce((sum, u) => sum + chance(t, u, there) / 100, 0)
    const crowd = living(t, true).filter((v) => v !== e && distance(v.pos, p, t.field) === 1).length
    const kin = e.role === 'Aegis' ? living(t, true).filter((v) => v !== e && distance(v.pos, p, t.field) <= 2).length * 1.5 : 0
    return kin + shot * 1.6 - risk * nerve - crowd * 0.4 - (shot ? 0.05 : 0.3) * (cost.get(p) ?? 30) - (t.field!.live.includes(p) ? 6 : 0) - dread(t, p)
  }
  return [...routes.keys()].map((p) => [score(p), p] as const).sort((a, b) => b[0] - a[0])[0][1]
}

// Who somebody has in mind, if nobody moves. It's a guess, but it's the same guess they're making.
export function eyeing(t: Tactical, e: Unit) {
  if (!t.field || t.drill || !e.hostile || !e.hp || e.yielded || e.suppressed || e.role === adjuster || result(t)) return
  const squad = living(t, false).filter((u) => !u.unseen && visible(t, e.pos, u.pos)).sort((a, b) => distance(a.pos, e.pos, t.field) - distance(b.pos, e.pos, t.field))
  if (!squad.length) return
  if (e.leader || e.range === 1) return squad[0]
  const routes = paths(t, e)
  return bestMark(t, { ...e, pos: stance(t, e, routes, squad[0]) })
}

// How near you have to be for a war horn to go right through you.
export const earful = 4
export function endTurn(t: Tactical, random = Math.random) {
  if (result(t)) return
  const events: string[] = [], jumped = pull(t)
  if (jumped) {
    t.log = 'The lift went without ' + jumped + '.'
    if (result(t)) return
  }
  if (t.bleeds) events.push(...bleedOut(t))
  hush(t, true)
  events.push(...rush(t), ...walkOn(t))
  scatter(t)
  shunt(t, events)
  drift(t, events)
  const din = bellow(t)
  if (din) events.push(din)
  t.rally = false
  for (const ranger of living(t, false)) ranger.shaken = false
  // Whoever hasn't had to shoot at anybody moving has a shot in hand. It goes at the end of their turn.
  const spent = new Set(living(t, true).filter((e) => e.role === 'Warden' && e.struck))
  if (t.force === 'machine') {
    const damaged = living(t, true).filter((u) => u.hp < u.max && u.body !== 'human' && linked(t, u))
      .sort((a, b) => (b.max - b.hp) - (a.max - a.hp))[0]
    if (damaged) {
      const restored = Math.min(2, damaged.max - damaged.hp)
      damaged.hp += restored
      t.cues.push({ kind: 'heal', actor: t.units.findIndex((u) => u.leader), target: t.units.indexOf(damaged) })
      events.push('Conductor repaired ' + damaged.name + ' +' + restored)
    }
  }
  const d = t.detail
  if (d) {
    const shot = t.units[d.attacker],
      mark = t.units[d.mark]
    if (shot?.hp && !shot.suppressed && !shot.yielded && mark?.hp && mark.pos === d.volley && !mark.guard) {
      injure(t, shot, mark, d.mode === 'Coyote' ? 6 : 4)
      events.push(mark.name + ' caught in the crosshairs')
    }
  }
  const trick = threat(t)
  t.manoeuvre = undefined
  if (trick && !result(t)) {
    const { actor, target, to, kind } = trick
    if (trick.stopped) events.push(trick.text)
    else if (kind === 'hook') {
      t.cues.push({ kind: 'step', actor: t.units.indexOf(target), from: target.pos, to })
      target.pos = to
      target.watch = 0
      events.push(actor.name + ' dragged ' + target.name + ' out of position')
    } else if (kind === 'pincer') {
      // One keeps your head down. The other one takes the long way round.
      target.watch = 0
      target.shaken = true
      t.cues.push({ kind: 'fire', attack: 'suppress', reaction: false, actor: t.units.indexOf(trick.pin!), from: trick.pin!.pos, to: target.pos, target: t.units.indexOf(target), hit: false, down: false, ...leaning(t, trick.pin!.pos, target.pos), struck: 'wide', dealt: 0 })
      events.push(trick.pin!.name + ' keeps ' + target.name + '’s head down')
      march(t, actor, trick.route!, random, events)
      if (actor.hp && !result(t) && target.hp && chance(t, actor, target)) events.push(shoot(t, actor, target, random))
    } else {
      events.push('Fighting retreat · ' + shoot(t, actor, target, random))
      if (actor.hp && !result(t)) march(t, actor, [to], random, events)
    }
    updateSight(t)
  }
  const fired = fireOnMark(t, events)
  if (!result(t)) useKit(t, events)
  if (!result(t)) vent(t, events)
  // Something as big as a staircase waits for whoever's running up it.
  const later = !!t.rupture?.heavy
  if (!later && !result(t)) giveWay(t, events)
  if (!result(t)) bombard(t, events)
  // Nobody guards a corridor for ever with a war going on next door.
  // Not a shot fired, so it's all still a normal evening.
  const cry = shouts(t) || comeRound(t)
  // The rest of the hall, as soon as there's something to come for.
  if ((atHall(t) || (t.calls && !t.holding)) && !t.sneak && !t.wave) t.wave = t.round + 3 + t.linger
  if (cry) events.push(cry)
  const calm = !!t.sneak && !t.sneak.sprung
  if (t.sneak?.sprung) rouse(t)
  if (calm) for (const { e, to } of rounds(t)) {
    const cost = approach(t, to, true)
    // They've got the keys to everything but the cell.
    const door = neighbors(t, e.pos).find((p) => doorClosed(t, p) && p !== cellDoor(t) && !locked(t, p) && passable(t.field, e.pos, p) && cost.get(p)! < cost.get(e.pos)!)
    if (door !== undefined) {
      t.cover = t.cover.filter((p) => p !== door)
      t.walls = t.walls.filter((p) => p !== door)
    }
    const routes = paths(t, e)
    march(t, e, routes.get([...routes.keys()].filter((p) => p === e.pos || dread(t, p) < 5).sort((a, b) => (cost.get(a) ?? 99) - (cost.get(b) ?? 99))[0])!, random, events)
    // Whoever was waiting for them to come round the corner has just fired.
    if (t.sneak?.sprung) break
  }
  if (calm && t.brig) {
    lookAhead(t)
    pan(t)
  }
  updateSight(t)
  const spied = calm && living(t, false).map((u) => [seenBy(t, u.pos, u), u] as const).find(([e]) => e)
  if (spied) events.push(spied[0]!.name + ' has seen ' + spied[1].name + '. They all know now')
  if (spied || t.sneak?.sprung) rouse(t)
  else if (calm) {
    const told = overheard(t) || shouts(t) || found(t) || brigTurn(t)
    if (told) events.push(told)
    if (told) rouse(t)
  }
  if (t.field && !t.sneak && !t.drill && t.round >= (living(t, true).some((e) => spotted(t, e.pos)) ? 6 : 4)) for (const e of living(t, true)) e.alert = true
  // It costs them their own shot, and they can only shout at one person at once.
  const shouting = living(t, true).filter((e) => bolts(t, e)).map((e) => [steadier(t, e), e] as const).find(([v]) => v && v !== fired && v !== trick?.actor)
  if (shouting && !result(t)) {
    shouting[1].shaken = false
    shouting[1].steadied = true
    events.push(shouting[0]!.name + ' steadies ' + shouting[1].name)
  }
  for (const e of living(t, true)) {
    if (result(t) || calm) break
    if (e.floored === t.round) continue
    if (e === fired || e === trick?.actor || (trick?.kind === 'pincer' && !trick.stopped && e === trick.pin) || e === shouting?.[0]) continue
    if (e.role === 'Burster' && e.suppressed) {
      events.push(e.name + ' pinned')
      continue
    }
    // A sentry in an unobserved room holds its post until the squad makes contact.
    if (!e.alert && (!spotted(t, e.pos) || counted(t).includes(e))) continue
    if (counting(t, e) && e.hp === e.max) continue
    if (bolts(t, e)) {
      flee(t, e, random, events)
      continue
    }
    if (e.role === adjuster && (quits(e) || counting(t, e)) && (!staying(t) || (e.suppressed && !t.elusive))) {
      if (e.suppressed && !t.elusive) {
        surrender(t, e)
        e.loose = 0
        events.push('Crane puts the folder down and her hands up')
      } else {
        e.gone = true
        e.hp = 0
        events.push('Crane has seen enough. She’s gone, and so are her notes')
      }
      continue
    }
    if (running(t, e)) {
      if (e.suppressed) events.push('Orrun’s pinned down')
      else bolt(t, e, random, events, t.order!.boat)
      // Nothing to do on the slip but wait for it to warm up, and he's got a gun.
      const v = e.hp && !e.suppressed && e.pos === t.order!.boat ? bestMark(t, e) : undefined
      if (v) events.push(shoot(t, e, v, random))
      continue
    }
    if (e.role === adjuster && chasing(t)) {
      if (e.suppressed) events.push('Crane’s pinned down')
      else bolt(t, e, random, events)
      continue
    }
    const priority = (u: Unit) => distance(u.pos, e.pos, t.field) +
      (e.role === 'Seeker' && covered(t, u.pos) ? 3 : 0)
    const target = living(t, false)
      .filter((u) => !u.unseen && (!t.field || visible(t, e.pos, u.pos)))
      .sort((a, b) => priority(a) - priority(b))[0]
    if (!target) {
      // A commander with nobody left to command comes looking for you.
      const alone = e.leader && (t.round >= 8 || !living(t, true).some((v) => v !== e))
      if (t.field && e.alert && !e.suppressed && (!e.leader || alone)) stalk(t, e, random, events)
      continue
    }
    const hunter = e.range === 1
    // Anybody with a gun and no orders to stay put thinks about where to use it.
    if (t.field && !t.drill && !hunter && !e.leader && e.role !== adjuster) {
      const near = e.role === 'Howler' && !e.suppressed ? living(t, false).filter((u) => distance(u.pos, e.pos, t.field) <= earful && visible(t, e.pos, u.pos)) : []
      if (near.length) {
        for (const u of near) u.shaken = true
        t.cues.push({ kind: 'heal', actor: t.units.indexOf(e), target: t.units.indexOf(e), label: 'War horn' })
        events.push(e.name + '’s horn · ' + near.map((u) => u.name).join(', ') + ' shaken')
        continue
      }
      if (spent.has(e)) continue
      if (!e.suppressed) {
        const routes = paths(t, e)
        march(t, e, routes.get(stance(t, e, routes, target))!, random, events)
      }
      const mark = e.hp && !result(t) && bestMark(t, e)
      if (mark) events.push(shoot(t, e, mark, random))
      updateSight(t)
      continue
    }
    const sniper = e.role === 'Marksman' || e.role === 'Seeker' || e.role === adjuster
    const route = hunter && t.raid ? approach(t, target.pos) : undefined
    const score = (p: number) => {
      const d = distance(p, target.pos, t.field)
      if (hunter) return route?.get(p) ?? d
      const shelter = covered(t, p) && !flanked(t, target.pos, p)
      const flank = flanked(t, p, target.pos)
      const exposed = !visible(t, p, target.pos)
      if (e.leader) {
        const allies = living(t, true).filter((v) => v !== e && spotted(t, v.pos) &&
          distance(p, v.pos, t.field) <= 5 && visible(t, p, v.pos))
        return Math.abs(d - 5) - allies.length * 2 - Number(shelter) + (exposed ? 7 : 0)
      }
      if (sniper) return Math.abs(d - 7) + (exposed ? 9 : 0) - (shelter ? 2 : 0) + Math.max(0, d - e.range) * 6
      return d - (shelter ? 1.5 : 0) - (flank ? (e.role === 'Marauder' ? 4 : 1.5) : 0) + (exposed ? 3 : 0)
    }
    const gap = distance(e.pos, target.pos, t.field)
    if (!e.suppressed && (e.leader || sniper || (hunter && !passable(t.field, e.pos, target.pos)) || gap > (hunter ? 1 : 2) || !visible(t, e.pos, target.pos))) {
      const routes = paths(t, e)
      const post = t.plan === 'ninth' && e.leader && !living(t, false).some((u) => heightAt(t.field, u.pos) > 0.9)
      // The bodyguard stays with the man he’s paid to stand in front of, until you’re on the stairs.
      const choices = [...routes.keys()].filter((p) => !post || col(p, t.field) >= 12)
      const risk = (p: number) => score(p) + (t.field?.live.includes(p) ? 6 : 0) + dread(t, p)
      // If they’ve been run out of there, anywhere will do.
      const dest = (choices.length ? choices : [...routes.keys()]).sort((a, b) => risk(a) - risk(b))[0]
      march(t, e, routes.get(dest)!, random, events)
    }
    if (result(t)) break
    if (e.hp && chance(t, e, target)) {
      if (hunter && e.suppressed) events.push(e.name + ' pinned')
      else if (e.role === 'Burster') events.push(goOff(t, e, target))
      else events.push(shoot(t, e, target, random, false, hunter ? 'melee' : undefined))
    }
    updateSight(t)
  }
  if (later && !result(t)) giveWay(t, events)
  // Back on the sights, for whoever moves next.
  for (const e of living(t, true)) if (e.role === 'Warden') {
    e.watch = 1
    e.struck = false
  }
  if (t.field && !result(t)) {
    for (const v of t.units) {
      if (!v.hp || !t.field.live.includes(v.pos)) continue
      injure(t, v, v, shockDamage)
      if (!v.hostile || spotted(t, v.pos)) events.push(v.name + ' shocked −' + shockDamage)
    }
    updateSight(t)
    // On a rescue the second team arrives for the walk back.
    const due = t.extraction && !t.raid ? t.carrier >= 0 : t.wave > 0 && t.round + 1 >= t.wave
    if (due && t.grace) t.grace--
    // Anybody an alarm fetched comes straight away, whatever the rest of them are doing.
    else if (!result(t)) {
      for (const v of t.units.filter((u) => u.inbound && (due || u.called))) {
        if (v.late-- > 0) continue
        // Yours can hold an entry shut, and they come through one at a time. One of theirs with a good corner to shoot from can't.
        const there = t.units.find((u) => u.hp && u.pos === v.pos)
        if (there) {
          const beside = there.hostile && there.arrived !== t.round + 1 ? neighbors(t, v.pos).find((p) => passable(t.field, v.pos, p) && !t.cover.includes(p) && !t.walls.includes(p) && !t.units.some((u) => u.hp && u.pos === p)) : undefined
          if (beside === undefined) continue
          v.pos = beside
        }
        v.inbound = false
        v.alert = true
        v.arrived = t.round + 1
        v.hp = v.max
        events.unshift(v.role === adjuster ? 'A woman in a grey coat, with a folder' : 'Reinforcement · ' + v.role)
      }
    }
    if (t.holding && d?.round!==t.round) {
      const down = t.units.filter((v) => v.hostile && !v.hp && !v.inbound && !v.cold && !t.units.some((u) => u !== v && u.hp && u.pos === v.pos))
      for (const v of down.slice(0, t.rise ?? 3)) {
        v.hp = v.max
        v.alert = true
        v.arrived = t.round + 1
        events.unshift(v.name + ' gets up again')
      }
      updateSight(t)
    }
    if (t.raid && !events.length) events.push(t.sneak ? 'Nobody’s noticed a thing.' : 'Advance to the objective. Use the cyan stairs to change levels.')
  }
  t.log =
    [...new Set(events)].map((e) => e + (events.filter((x) => x === e).length > 1 ? ' ×' + events.filter((x) => x === e).length : '')).join('  ·  ') ||
    (living(t, true).length
      ? t.field ? living(t, true).some((e) => spotted(t, e.pos)) ? 'You can see them. They’re holding their fire.' : t.mortar >= 0 ? 'Somewhere out there, a mortar’s ranging. Get off the red tiles.' : 'No fire detected. Sweep the dark rooms for contacts.' : 'Drones advancing.'
      : t.extraction
        ? 'Deck clear. Return ' + t.casualty + ' to the airlock.'
        : t.terrain >= 0
          ? 'Landing zone clear. Collect the sample at the gold marker.'
          : t.derelict
            ? 'Sentries down. Access the gold terminal.'
            : 'Deck clear. Seize the bridge at the gold console.')
  // Kneeling is a habit that needs an audience.
  for (const v of t.units) {
    if (!t.field || !v.hp || !v.yielded || v.bound) continue
    const watched = !living(t, true).length || living(t, false).some((u) => distance(u.pos, v.pos, t.field) <= 4)
    v.loose = watched ? 0 : v.loose + 1
    if (v.loose < 2) continue
    v.yielded = false
    v.alert = true
    t.log += '  ·  Nobody was watching ' + v.name + '. The gun is back in their hands.'
  }
  tally(t)
  const word = [work(t), ...stopThem(t), ...gasp(t), thin(t), ...orderTurn(t), turnIn(t), patrol(t)].filter(Boolean)
  if (word.length && !result(t)) t.log += '  ·  ' + word.join('  ·  ')
  waver(t)
  // Repair drones don’t keep a mortar.
  if (t.field && !t.drill && !t.sneak && !t.brig && !t.defending && !(t.plan && t.force === 'security') && !(t.market && !t.market.fire) && !result(t)) range(t)
  for (const e of t.units) {
    e.suppressed = false
    if (e.hostile) e.shaken = false
  }
  if (t.side?.state === 'open' && t.round >= t.side.by) {
    t.side.state = 'lost'
    t.log += '  ·  ' + callFor(t.side.id).lost
  }
  nextFall(t)
  if (t.rupture && t.round >= t.rupture.by && !result(t) && startRupture(t)) t.log += '  ·  ' + t.rupture.name + goingText(t)
  const gone = dim(t)
  if (gone) t.log += '  ·  ' + gone
  const up = gone && wake(t)
  if (up) t.log += ' ' + up + '.'
  hush(t, false)
  if (t.lights) updateSight(t)
  count(t)
  t.round++
  if (t.calls) pickCall(t)
  stock(t)
  if (d) {
    d.attacker = d.mark = -1
    // The veteran can order a second hook in the usual recovery round.
    if (!t.sneak && d.veteran && d.mode === 'Captain' && t.round % 2 && living(t,true).some(u => u.leader && spotted(t,u.pos)) && !result(t)) planMove(t)
    // Machines have their own way of doing this.
    if (!t.sneak && t.force !== 'machine' && d.mode !== 'Story' && d.mission >= 2 && (t.round % 2 === 0 || d.mode === 'Coyote')) {
      if (!result(t)) planMove(t)
      const foe = !t.manoeuvre && living(t, true).find((e) => !e.inbound && spotted(t, e.pos) && !e.yielded)
      const target = living(t, false).find((a) => foe && visible(t, foe.pos, a.pos))
      if (foe && target) {
        d.attacker = t.units.indexOf(foe)
        d.mark = t.units.indexOf(target)
        d.volley = target.pos
      }
    }
  }
  pairUp(t)
  readyKit(t)
  if (t.drift && !result(t)) t.log += adrift(t) ? '  ·  The spin’s gone. Nobody weighs anything this round.' : '  ·  The spin’s back. Everybody lands on something.'
  t.medkit = true
  for (const u of living(t, false)) {
    // Up, up, and then down.
    u.ap = t.rush && t.round === 2 ? 3 : (t.rush && t.round === 4) || u.floored === t.round - 1 ? 1 : 2
    if (u.path.includes('repair')) u.hp = Math.min(u.max, u.hp + 1)
    u.guard = propped(u)
    u.knack = u.struck = false
    u.began = u.pos
    u.watch = 0
    u.soaked = 0
    u.unseen = u.ward = false
    u.boxed = 0
  }
  t.selected = Math.max(
    0,
    t.units.findIndex((u) => u.hp && !u.hostile),
  )
  shutLift(t)
}

export const daySeed = (id: string, day: number) => {
  let h = 2166136261 ^ day
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h ^ (h >>> 13)) >>> 0
}
// Once per pairing. The partners contribute their skills, the selected Ranger pays the AP.
export function pairOrder(t: Tactical, partner?:number): { key: string; name: string; tip: string; fire: () => void; free?: boolean } | undefined {
  const u = active(t),
    d = t.detail
  if (!d || !u?.hp || !u.ap || u.hostile) return
  const foes = living(t, true).filter((e) => !e.inbound && spotted(t, e.pos) && visible(t, u.pos, e.pos))
  for (const a of living(t, false)) {
    const key = bondKey(a.id, u.id)
    if ((partner!==undefined&&a.id!==partner)||a === u || d.used.includes(key) || distance(u.pos, a.pos, t.field) > 4) continue
    if (key === '1:3' && foes.length)
      return {
        key,
        free: true,
        name: 'Crosscut',
        tip: 'Pin visible foes and hit the weakest for 5',
        fire: () => {
          foes.forEach((e) => (e.suppressed = true))
          injure(t, u, foes.sort((x, y) => x.hp - y.hp)[0], 5)
        },
      }
    if (key === '0:2' && living(t, false).some((v) => v.hp < v.max))
      return {
        key,
        name: 'Lifeline',
        tip: 'Heal the most injured by 6 and brace them',
        fire: () => {
          const v = living(t, false).sort((x, y) => y.max - y.hp - (x.max - x.hp))[0]
          remember(t, v === a ? u : a, v)
          v.hp = Math.min(v.max, v.hp + 6)
          v.guard = true
        },
      }
    if (key === '6:10' && foes.length)
      return {
        key,
        name: 'Breach',
        tip: 'Pin and mark visible foes',
        fire: () =>
          foes.forEach((e) => {
            e.suppressed = e.marked = true
          }),
      }
    if (key === '3:12')
      return {
        key,
        name: 'Shield wall',
        tip: 'Squad braces and gains overwatch',
        fire: () =>
          living(t, false).forEach((v) => {
            v.guard = true
            v.watch++
          }),
      }
    if (key === '1:13' && foes.length)
      return { key, name: 'Fault line', tip: 'Hit visible enemies for 3', fire: () => foes.forEach((e) => injure(t, u, e, 3)) }
    if (d.bonds.includes(key))
      return {
        key,
        name: 'Watch my back',
        tip: 'Both brace and gain one AP',
        fire: () => {
          u.guard = a.guard = true
          u.ap++
          a.ap++
        },
      }
  }
}
export function deckOrder(t: Tactical) {
  const d = t.detail,
    u = active(t)
  if (!d || !u?.hp || !u.ap || d.used.includes('deck')) return
  const contact = living(t, true).some((e) => spotted(t, e.pos))
  const next = furnace(t, 1)
  if (next) {
    const crew = next.exposed.filter(v => !v.hostile).map(v => v.name)
    const foes = next.exposed.filter(v => v.hostile && spotted(t, v.pos))
    return {
      name: 'Divert → ' + next.bank + ' · ' + foes.length + ' foes' + (crew.length ? ' · Risk ' + crew.join(', ') : ''),
      tip: 'Skip this bank once. ' + next.bank + ' burns at turn end. Move or brace to avoid the heat.',
      fire: () => {}, // act records the deck use, advancing the furnace clock.
    }
  }
  if (d.id === 'tale-forge') return
  const guard = canSend(t, u)
  if (guard)
    return {
      name: 'Send ' + guard.name + ' to bed',
      tip: 'Once a turn. They think Hask’s an officer. They’ll be back if there’s any noise',
      fire: () => sendOff(t, u),
    }
  if (t.order) return
  const back = cuffable(t, u)
  if (back)
    return {
      name: 'Cuff ' + back.name,
      tip: 'Quiet. Leave them where a camera or a warder won’t look',
      fire: () => cuff(t, u),
    }
  if (t.brig) return
  const lost = callable(t, u)
  if (lost)
    return {
      name: 'Call ' + lost.name + ' round',
      tip: 'Once a round. ' + u.name + ' speaks Krell. ' + lost.name + ' puts the gun down',
      fire: () => callOut(t, u),
    }
  if (atHall(t)) return
  if (d.barrage && (contact || t.wave))
    return {
      name: 'Jam relay',
      tip: 'Pin every visible Husk and delay the wave',
      fire: () => {
        for (const e of living(t, true)) if (spotted(t, e.pos)) e.suppressed = true
        if (t.wave) t.wave += d.support ? 3 : 1
      },
    }
  if (t.drift)
    return {
      name: 'Lock spin',
      tip: 'Restore gravity for the rest of the fight',
      fire: () => {
        t.drift = false
      },
    }
  if (t.force === 'machine' && contact)
    return {
      name: 'Trip breaker',
      tip: 'Mark every visible machine for +2 damage',
      fire: () => {
        for (const e of living(t, true)) if (spotted(t, e.pos)) e.marked = true
      },
    }
}

// One promise per sortie, shared across the squad. A revive cannot stack two people on one tile.
export function promiseOrders(t:Tactical){
  const d=t.detail,u=active(t)
  const last=lastWord(t)
  if(!d||((d.saved||d.stand?.kept)&&!last)||!u?.hp||!u.ap||u.hostile||result(t))return []
  return t.units.flatMap<{partner:Unit;kind:'lift'|'pass';beside?:number}>(partner=>{
    if(partner.hostile||partner===u||partner.gone||partner.dead||(!last&&!visible(t,u.pos,partner.pos)))return []
    const kind=d.promises[bondKey(u.id,partner.id)]
    if(last){
      if(kind==='pass'&&partner.hp)return [{partner,kind}]
      // The rescuer ends up next to them, so there has to be somewhere to stand.
      if(kind!=='lift'||partner.hp||t.units.some(x=>x.hp&&x.pos===partner.pos))return []
      const ways=paths(t,u,12,true)
      const beside=distance(u.pos,partner.pos,t.field)<=2?u.pos:[1,-1,fieldWidth,-fieldWidth].map(n=>partner.pos+n)
        .filter(p=>ways.has(p)&&distance(p,partner.pos,t.field)===1).sort((a,b)=>ways.get(a)!.length-ways.get(b)!.length)[0]
      return beside===undefined?[]:[{partner,kind:'lift' as const,beside}]
    }
    if(kind==='lift'&&t.meds>0&&fallen(t,u,partner))return [{partner,kind}]
    if(kind==='pass'&&partner.hp&&distance(u.pos,partner.pos,t.field)<=4)return [{partner,kind}]
    return []
  })
}
