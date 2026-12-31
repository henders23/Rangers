import { aimRoom, doctrine, evadeRail, force, formation, interval, plating, type Doctrine } from './duel/doctrine.ts'
import { harm, tick, verdict, type Aim } from './aims.ts'
import { faction, stubborn, temper, upkeep } from './factions.ts'
import { hardware, breaker, capacitor, jets, pointDefence, siege } from './refit.ts'
const needle = 1, quickRail = 8, swarm = 11, ferret = 12, leech = 14
import { armoured, bridgeTick, intercept, rigs, type Watch } from './watch.ts'
import { pictures, type Look } from './duel/pictures.ts'
import { arsenal, newDuel, boost, launch, ready as charged, toggleLock, flightTime, stations, type System, type Event as GunEvent } from './duel/combat.ts'
import { callReady, calls, callsLeft, conn } from './conn.ts'
import { bonuses, hasBoarders, boardingCost, type DefenseResult } from './command.ts'
import { forces } from './war.ts'
import { support } from './frontier.ts'
import { allyHull, classes, deployed, callSign } from './fleet.ts'
import { rooms, engineering, fixTime, maintain, send, strike } from './engineering.ts'
import { hidden, lit, starOutcome, turnStar, type Star } from './star.ts'
import { coverTime, patienceTime, plights, ramDamage } from './sidejobs.ts'
import { answer, kick, jammed, strain, takes, unjam, type Plate, type Rust } from './rust.ts'
import { relieve, runWing, waiting, type Ally } from './wing.ts'
import { maxHull, maxShield, worn, type Campaign, type Mission, type Ship } from './campaign.ts'

// Campaign ship state, including escort orders, boarding and the cockpit battery.
export const orders = ['Attack', 'Screen', 'Hold'] as const
export type Order = (typeof orders)[number]
// One block of hull in a fight is this much on the repair bill.
export const block = 5
export type RoomName = 'Guns' | 'Shields' | 'Engines' | 'Bridge'
export type Room = {
  name: RoomName
  hp: number
  max: number
  // Knocked out until it's mended all the way.
  out: boolean
  // Seconds into mending the next pip.
  jam: number
  mend: number
}
export type Vessel = {
  plan?: Doctrine
  model: Ship
  // The drawn ship she appears as, if she isn't one of the modelled ones.
  look?: Look
  name: string
  hp: number
  max: number
  shield: number
  cap: number
  rooms: Room[]
  // Seconds until her next shot, and how long that shot takes to load.
  timer: number
  load: number
  // The big one. Only one of them loads at a time.
  big: boolean
  // Who it's for, and which room.
  to: string
  room: number
  // Shots since the last heavy, and how many before the next.
  volleys: number
  next: number
  regen: number
  // How much harder she hits than most of them.
  bite?: number
  // Times her guns have gone quiet. Crews get quicker at fixing them.
  silenced: number
  // Seconds her gun room is shored up for, after she gets it back.
  braced: number
  incoming?: boolean
  captured: boolean
  rally: boolean
  // How much of her has come off. 0 whole, 1 holed, 2 burning.
  stage: number
  burn: number
}
export type Shot = {
  from: string
  to: string
  kind: 'beam' | 'torpedo' | 'miss'
  shielded?: boolean
  heavy?: boolean
  // For the numbers that float off it.
  room?: number
  hull?: number
  stopped?: number
}
export type Weapon = { name: string; damage: number; time: number; charge: number; room: number }
export const enemyNames = {
  machine: 'Warden',
  alien: 'Veyri Lance',
  raider: 'Corsair',
  escort: 'Escort',
  vanguard: 'Kestrel 9',
}
// Whoever the Patrol could spare. They answer to these, not to a number.
export const escortName = (b: Battle, i: number) => b.callers?.[i] ?? patrolNames[i % patrolNames.length]
export const patrolNames = ['Second Shift', 'Cold Comfort', 'Long Memory', 'Fair Warning']
// Seconds to load an ordinary shot, and a heavy one. You see both coming.
export const volleyTime = 4.5
export const heavyTime = 7
export const stages = [2 / 3, 1 / 3]
export const mendTime = 3.5
const regenTime = 6
const room = (name: RoomName, max: number): Room => ({ name, hp: max, max, out: false, jam: 0, mend: 0 })
export const find = (e: Vessel, name: RoomName) => e.rooms.find((r) => r.name === name)
const offline = (r?: Room) => !!r && (r.out || r.jam > 0)
const salvoRate = (e: Vessel) => offline(find(e,'Engines')) ? 0.55 : 1
export const impactTime = (e: Vessel) => Math.max(0, e.timer) / salvoRate(e)
export const armed = (e: Vessel) => e.hp > 0 && !offline(find(e,'Guns'))
function target(model: Ship, scale: number, small: boolean): Vessel {
  const hp = Math.max(4, Math.round((model === 'machine' ? 28 : 24) * scale))
  const cap = small ? 1 : 2
  return {
    model,
    name: enemyNames[model],
    hp,
    max: hp,
    shield: cap,
    cap,
    // The ship you came for has four rooms. Anybody she brought has two.
    rooms: small ? [room('Guns', 2), room('Engines', 2)] : [room('Guns', 4), room('Shields', 4), room('Engines', 3), room('Bridge', 3)],
    timer: 5,
    load: 5,
    big: false,
    to: 'p',
    room: 0,
    // The first heavy comes early. Better to meet it while you've something to lose.
    volleys: small ? 0 : 1,
    next: 2,
    regen: 0,
    silenced: 0,
    braced: 0,
    captured: false,
    // The first raider you fight has one more trick. Used once.
    rally: false,
    stage: 0,
    burn: 0,
  }
}
export { allyHull }
export function engage(g: Campaign, m: Mission) {
  const kit = bonuses(g.command)
  if (g.survey.tech[2]) kit.reload--
  const helpers = support(g, m)
  const escorts = helpers + Number(helpers > 0 && m.side === undefined && g.orders.includes('road'))
  const allyModel: Ship = m.side === undefined ? 'escort' : forces[m.side].model
  const scale = m.id === 'dawn' ? 1.5 : m.id === 'muster' ? 1.1 : m.id === 'auction' ? 0.7 : m.id === 'bounty' ? 1.2 : m.story >= 6 ? 1.25 : m.id === 'seal' ? 1.6 : m.id === 'gate' ? 0.75 : m.story ? 1 : m.side === undefined ? Math.min(1.45, 1 + 0.05 * g.completed.length) : 1.2
  // Nobody's told the gunners what to hit yet, so they shoot at the biggest thing there: her engines.
  const lazy = 2
  const armour = (g.hard ? 1.25 : 1) * (1 - 0.08 * worn(g, m.id))
  const cap = maxShield(g)
  const hp = Math.max(1, Math.ceil(g.hull / block))
  return {
    fittings: hardware(g),
    firstFlight: m.id === 'founding-1',
    watchPlan:undefined as Watch | undefined,
    // Only while she's still a wreck. See rust.ts.
    rust: undefined as Rust | undefined,
    // Once she's wearing Krell plate.
    plate: undefined as Plate | undefined,
    // The name of a drawing of her for this fight, in public/comic. Empty for the usual one.
    hull: '',
    kit,
    battery: undefined as ReturnType<typeof batteryState> | undefined,
    pod: hasBoarders(m),
    intrusion: 'clear' as 'clear' | 'alert' | 'defending',
    defense: undefined as DefenseResult | undefined,
    enemies: m.enemies.map((model, i) => {
      const e = target(model, armour * (m.side === undefined ? scale * (i ? 0.6 : 1) : i ? 0.55 : 0.9), !!i)
      const look = m.looks?.[i]
      if (look) {
        e.look = look
        e.name = pictures[look].name
      }
      e.shield = Math.max(0, e.cap - kit.drain - Number(g.orders.includes('guns')))
      e.timer = e.load = 5 + i * 2.5
      e.room = i % 3
      return e
    }),
    flight: deployed(g).map((s) => ({
      ...s,
      order: 'Attack' as Order,
      timer: classes[s.model].interval / 2,
    })),
    capturedFraction: 0,
    allyModel,
    callers: undefined as string[] | undefined,
    allies: Array.from({ length: escorts }, () => allyHull),
    // Each of them will do one thing for you, once. Screen is whoever's standing in front for the next big one.
    called: [] as number[],
    screen: -1,
    // Somebody who shouldn't be out here. Clock counts down while they ask, and while you cover them.
    plight: plights[m.id] ? { state: 'waiting' as 'waiting' | 'calling' | 'covering' | 'saved' | 'lost' | 'rammed', at: plights[m.id].at, clock: 0, cover: coverTime - (g.orders.includes('nobody') ? 4 : 0) } : undefined,
    call: { id: conn(g), left: callsLeft(g) },
    // Seconds left on whatever they ordered.
    doors: 0,
    ghost: 0,
    rush: 0,
    clean: false,
    // Everybody fights one ship at a time. The rules for that are in wing.ts.
    paired: false,
    deploying: false,
    queue: [] as number[],
    wing: [] as Ally[],
    // Which of your ships is in the picture. The wing by number, or -1 for Kestrel 9.
    watch: -1,
    news: undefined as { kind: 'won' | 'lost'; who: string; foe: string } | undefined,
    widow: g.conduct.locker.widow ? 6 : 0,
    // How many missions past the middle of the story. They bring better guns.
    act: m.side === undefined ? Math.max(0, m.story - 5) : 0,
    // Ships that just lost a piece of themselves, for the camera.
    breaks: [] as string[],
    hp,
    // What she came in with, so the yard can work out what you did to her.
    began: { hp, hull: g.hull, max: maxHull(g) },
    full: Math.ceil(maxHull(g) / block),
    // They were waiting behind the moon.
    shield: m.id === 'bounty' ? 1 : cap,
    cap,
    power: [2, 2, 1],
    supply: g.orders.includes('red') ? 7 : 6,
    index: 0,
    weapons: [
      { ...kit.main, charge: g.orders.includes('guns') ? 0.99 : 0, room: lazy },
      { name: 'Deck guns', damage: 1, time: 6, charge: 0, room: lazy },
    ] as Weapon[],
    paused: true,
    deck: engineering(),
    // Taking her alive. The guns go for her rooms and leave the hull alone.
    disable: !!m.capture,
    captureOnly: !!m.capture,
    // Seconds to stay alive in front of a ship that nothing you've got will hurt. Zero in any other fight.
    flee: 0,
    // The one that happens beside a pulsar. See star.ts.
    star: undefined as Star | undefined,
    // What this one's for, if it isn't just beating everybody. See aims.ts.
    aim: undefined as Aim | undefined,
    deployed: false,
    captured: '',
    boarding: false,
    offered: false,
    elapsed: 0,
    // Later crews have read about you. Their heavy salvos stop keeping time.
    erratic: m.story >= 4 || m.side !== undefined,
    // Seconds until the tubes are loaded, and until the thrusters are.
    cooldown: 6,
    thrust: 0,
    // Told to get out of the way of the one that's coming.
    dodging: false,
    // Lined up on her after getting out of the way. The railgun's next shot hits twice as hard.
    nose: false,
    // Seconds left of actually doing it, for the camera.
    burn: 0,
    // New captains get one pause when the first heavy salvo starts loading.
    lesson: false,
    // Pause whenever a heavy salvo starts loading. A setting.
    warn: false,
    ammo: kit.ammo,
    speed: kit.speed * (1 + 0.15 * g.level.guns),
    regen: 0,
    allyTimer: 2,
    turn: 0,
    event: 'Pick a subsystem and fire. Flak strips shields.',
    shots: [] as Shot[],
    // What the three who stay aboard have learned, what they've used up this fight, and what each has done in it. See hands.ts.
    knacks: [] as string[],
    spent: [] as string[],
    deeds: [0, 0, 0],
  }
}
export type Battle = ReturnType<typeof engage>
export const knows = (b: Battle, key: string) => b.knacks.includes(key)
// For the ones that only work once a fight.
function once(b: Battle, key: string) {
  if (!knows(b, key) || b.spent.includes(key)) return false
  b.spent.push(key)
  return true
}
// How well something damaged still runs.
const holed = (b: Battle) => (knows(b, 'limp') ? 0.75 : 0.5)
// Back into the numbers the shipyard uses.
export const hullLeft = (b: Battle) => (b.hp <= 0 ? 0 : Math.max(1, Math.min(b.began.max, b.began.hull + (b.hp - b.began.hp) * block)))
export function repel(b: Battle, action: 'deploy' | DefenseResult) {
  if (b.intrusion === 'alert' && action === 'deploy') {
    b.intrusion = 'defending'
    b.shots.length = 0
    return
  }
  if (action === 'deploy' || (action === 'sealed' ? b.intrusion !== 'alert' : b.intrusion !== 'defending'))
    return
  const cost = boardingCost(b.kit.shutters, action)
  const hull = Math.round(cost.hull / block)
  b.hp = Math.max(0, b.hp - hull)
  b.intrusion = 'clear'
  b.defense = action
  b.paused = true
  // They came aboard to break something, and they broke it.
  if (action === 'overrun') b.deck.damage[b.deck.damage[0].kind ? 1 : 0] = { kind: 'Fire', remaining: 10 }
  b.event =
    action === 'repelled'
      ? 'Hangar secure. Boarders repelled.'
      : (action === 'sealed' ? 'Bulkheads sealed.' : 'Hangar sabotaged. The charges took a room with them.') + ' −' + hull + ' hull, up to ' + cost.lost + ' crew.'
}
export function outcome(b: Battle) {
  if (b.hp <= 0) return 'lost'
  if (b.star) return starOutcome(b)
  if (b.flee) return b.elapsed >= b.flee ? 'won' : ''
  if (b.aim) return verdict(b)
  if (b.enemies.some((e) => e.hp > 0)) return ''
  return b.captureOnly && !b.captured ? 'lost' : 'won'
}
// Guns out, shields out, and a hole for the shuttle to go in by.
export function canBoard(b: Battle) {
  const e = b.enemies[b.index]
  return b.intrusion === 'clear' && !b.deployed && b.hp > 0 && e.hp > 0 && !armed(e) && !e.shield && find(e, 'Shields')?.out !== false && e.stage > 0
}
// All your guns at once, or just the one you picked up.
export function aim(b: Battle, at: number, weapon = -1) {
  if (!b.enemies[b.index]?.rooms[at] || b.boarding) return
  if (b.battery && stations[at]) b.battery.d.target = stations[at]
  for (const [i, w] of b.weapons.entries()) if (weapon < 0 || i === weapon) w.room = at
}
export function focus(b: Battle, index: number) {
  if (!b.enemies[index]?.hp || index === b.index || b.boarding || b.paired) return
  b.index = index
  b.offered = false
  settle(b)
}
// A small ship doesn't have every room a big one does.
function settle(b: Battle) {
  const e = b.enemies[b.index]
  for (const w of b.weapons) if (!e?.rooms[w.room]) w.room = 0
}
// Stop the entire volley, including friendly fire, while the player decides.
function offer(b: Battle) {
  if (!canBoard(b) || b.offered) return
  b.paused = true
  b.offered = true
  b.event = b.enemies[b.index].name + ' can’t shoot and can’t hide. You can board her.'
}
// What the people who came will do for you. Everybody's good at something.
export const favourKinds = {
  screen: ['Take the heavy', 'She’ll sit in front of you. The next heavy salvo hits her, and she might not live'],
  ram: ['Hit my target', '−5 hull to the ship you’re shooting at, straight through the shields'],
  patch: ['Patch us up', '+5 hull, and her crew fix one broken room'],
} as const
export type Favour = keyof typeof favourKinds
const favours: Record<string, Favour> = {
  'The Dace Morrow': 'ram', Kittiwake: 'patch', 'Palisade Ferry No. 6': 'screen', 'Ishael’s Shuttle': 'patch', 'Relay Seven': 'patch', 'Nine Lives': 'ram',
  'Driftwatch Four': 'patch', 'The Eighteen': 'ram', 'The Lighthouse': 'screen', 'Lot Nine': 'screen', 'Finders Keepers': 'ram', 'Marigold Tug': 'patch', 'Writ of Haven': 'screen',
}
export const favour = (b: Battle, i: number): Favour => favours[escortName(b, i)] ?? (['screen', 'ram', 'patch'] as const)[i % 3]
export const canCall = (b: Battle, i: number) => b.allies[i] > 0 && !b.called.includes(i) && b.elapsed > 0 && !outcome(b) && !(favour(b, i) === 'screen' && b.screen >= 0)
export function callIn(b: Battle, i: number) {
  if (!canCall(b, i)) return
  b.called.push(i)
  const who = escortName(b, i), kind = favour(b, i)
  if (kind === 'screen') {
    b.screen = i
    b.event = who + ' is moving in front of you.'
    // Including one that's already on its way.
    const e = b.enemies[locking(b)]
    if (e?.to === 'p') e.to = 'a' + i
  } else if (kind === 'patch') {
    const before = b.hp
    b.hp = Math.min(b.full, b.hp + 5)
    const broken = b.deck.damage.findIndex((d) => d.kind)
    if (broken >= 0) b.deck.damage[broken] = { kind: '', remaining: 0 }
    b.event = who + ' put a crew aboard. +' + (b.hp - before) + ' hull' + (broken >= 0 ? ', and ' + rooms[broken].name + ' is working again.' : '.')
  } else hit(b, 5, 'a' + i, -1, true)
}
export function advanceTarget(b: Battle) {
  // One down, one to go. The loaders have had time to find a spare.
  if (b.enemies.length > 1 && b.enemies.some((e) => e.hp > 0 && !e.captured)) b.ammo++
  if (b.paired) relieve(b)
  else b.index = Math.max(
    0,
    b.enemies.findIndex((e) => e.hp > 0),
  )
  b.disable = b.captureOnly && !b.captured
  b.offered = false
  settle(b)
}
export function embark(b: Battle) {
  if (!canBoard(b)) return false
  b.paused = b.boarding = b.deployed = true
  b.disable = false
  b.shots.length = 0
  return true
}
const the = (r: Room) => ({ Guns: 'guns', Shields: 'shields', Engines: 'engines', Bridge: 'bridge' })[r.name]
// What's on each of her four mounts, and what's different about it from the gun she came with.
const tuned: Record<number, Partial<{ hull: number; shield: number; damage: number; seconds: number; jam: number }>> = {
  9: { hull: 4, shield: 2, seconds: 6 }, 10: { hull: 1, shield: 3, seconds: 3 }, 12: { damage: 4 },
  13: { jam: 3, seconds: 11 }, 14: { jam: -2 },
}
export const gunOf = (b: Battle, slot: number) => b.watchPlan?.guns?.[slot] ?? 0
export const gunSpec = (b: Battle, slot: number) => ({ ...arsenal[slot], jam: 0, ...tuned[gunOf(b, slot)], ...(gunOf(b, slot) ? { name: rigs[gunOf(b, slot)][0] } : {}) })
// Shields first, one point each. What gets past comes off the hull and breaks the room.
export function hit(b: Battle, damage: number, from: string, at: number, torpedo = false, slot = -1, offerBoarding = true) {
  const e = b.enemies[b.index]
  if (!e || e.hp <= 0) return
  const w = slot < 0 ? undefined : from === 'p' ? gunSpec(b, slot) : arsenal[slot]
  const stopped = torpedo ? 0 : Math.min(w ? w.shield : damage, e.shield)
  e.shield -= stopped
  const through = slot>=0 && stopped ? 0 : damage - stopped
  // Taking her alive means pulling the shot. She can't die of it.
  const hull = b.flee ? 0 : Math.min(e.hp - (b.disable ? 1 : 0), b.disable ? Math.min(1, through) : through)
  b.shots.push({ from, to: 'e' + b.index, shielded: stopped > 0 && !through, kind: torpedo ? 'torpedo' : 'beam', room: at, hull: through && hull, stopped })
  if (!through) {
    b.event = e.name + '’s shields stopped it.'
    return
  }
  e.hp -= hull
  let msg = b.flee ? (b.star ? 'Got it.' : 'It bounced off.') : e.name + ' hit. −' + hull + ' hull.'
  const r = e.rooms[at]
  if (r?.name === 'Guns' && e.braced > 0) msg += ' Her gun room’s braced. Pick another.'
  else if (r && (!b.flee || b.star)) {
    r.hp = Math.max(0, r.hp - (w ? w.damage : through))
    r.mend = 0
    if (!r.hp && !r.out) {
      r.out = true
      msg = 'Her ' + the(r) + ' are knocked out.'
      if (r.name === 'Bridge') msg = 'Her bridge is knocked out. Everything over there runs at half speed.'
      if (r.name === 'Engines') msg = b.star ? 'Its reactor’s out. We’re pulling away.' : 'Her engine room’s on fire. She can’t dodge, and she’s burning.'
      if (r.name === 'Shields') e.shield = 0
      if (r.name === 'Guns') {
        if (b.battery && e.big && e.to === 'p') b.dodging = false
        e.silenced++
        msg = e.big ? 'Her guns are knocked out, and the heavy salvo with them.' : 'Her guns are knocked out.'
        e.big = false
      }
    }
  }
  if (e.rally && e.hp > 0 && e.hp * 2 <= e.max) {
    e.rally = false
    for (const x of e.rooms) Object.assign(x, { hp: x.max, out: false, mend: 0 })
    e.shield = e.cap
    e.volleys = e.next
    if (!e.big) load(b, b.index, () => 0.5)
    msg = e.name + ' has thrown everything into the reactor. Every room’s back, and she’s loading heavy.'
  }
  while (e.hp > 0 && e.stage < stages.length && e.hp <= e.max * stages[e.stage]) {
    msg = e.name + (e.stage++ ? '’s back is broken. She’s burning.' : ' has a hole in her side.') + (e.big ? '' : ' ' + msg)
    b.breaks.push('e' + b.index)
  }
  if (!e.hp) {
    msg = e.name + ' destroyed.'
    advanceTarget(b)
  }
  b.event = msg
  if (offerBoarding) offer(b)
}
// What she hits for. Ships that came with somebody hit lighter.
export const strength = (b: Battle, e: Vessel, big = e.big) => {
  const small = (b.enemies.indexOf(e)>0 && !b.paired) || e.rooms.length < 4
  const extra = e.bite ?? 0
  const base = big ? (small ? 4 : e.model === 'machine' ? 6 : 5) + Math.min(2, Math.ceil(b.act / 3))
    : !small && (b.battery || b.act >= 3) ? 2 : 1
  return force(e.plan, !offline(find(e,'Bridge')), big, base + extra)
}
// The black ships' big one doesn't care about shields. Nor did the Krell's, in the old war.
export const pierces = (b: Battle, e: Vessel) => e.model === 'alien' && (!b.watchPlan || faction(e) === 'glass')
// What it'll cost you if you do nothing about it, right now.
export function forecast(b: Battle, e: Vessel) {
  const full = Math.max(1, strength(b, e) - Number(e.big && b.watchPlan?.rig === pointDefence))
  const force = b.doors ? Math.floor(full / 2) : full
  const stopped = e.big && pierces(b, e) ? 0 : Math.min(force, b.shield)
  return { force, stopped, hull: force - stopped }
}
export const locking = (b: Battle) => b.enemies.findIndex((e) => e.big && armed(e))
// Orders can be given in a pause. They can’t be given before the fight has started, or with a boarding party in the way.
export const answering = (b: Battle) => !b.boarding && b.intrusion === 'clear' && (!b.paused || b.elapsed > 0)
export const canDodge = (b: Battle) =>
  answering(b) && b.star?.state !== 'away' && !b.dodging && b.thrust <= 0 && (b.deck.damage[2].kind !== 'Fire' || knows(b, 'broken')) && b.plight?.state !== 'covering' && b.enemies[locking(b)]?.to === 'p' && !outcome(b)
// Seconds for the thrusters to recharge. Power makes it quicker.
export const thrustTime = 26
export const refill = (b: Battle) => {
  const { kind } = b.deck.damage[2]
  return (knows(b, 'burn') ? 1.5 : 1) * (b.watchPlan?.rig === jets ? 1.5 : 1) * (0.5 + 0.5 * b.power[2]) * (!kind || knows(b, 'broken') ? 1 : kind === 'Fire' ? 0 : holed(b))
}
export function evade(b: Battle) {
  if (!canDodge(b)) return
  b.dodging = true
  b.thrust = once(b, 'pocket') ? 0 : thrustTime
  b.event = 'Thrusters lit. That one’s going to miss.'
}
export const dodge = (b: Battle) => ((b.deck.damage[2].kind && !knows(b, 'broken')) || !b.power[2] ? 0 : 0.08 * b.power[2] + b.kit.evade) + (knows(b, 'jink') ? 0.1 : 0)
// Stand in front of them, or make use of them, or do neither and listen.
export function rescue(b: Battle, way: 'cover' | 'ram') {
  const p = b.plight
  if (p?.state !== 'calling' || outcome(b)) return
  if (way === 'cover') {
    p.state = 'covering'
    p.clock = p.cover
    b.dodging = false
    for (const e of b.enemies) e.to = 'p'
    b.event = 'You’re between them and the guns. Every shot’s coming at you, and you can’t dodge.'
    return
  }
  p.state = 'rammed'
  // She isn't aiming at anything smaller than the ship.
  const { disable } = b
  b.disable = false
  hit(b, ramDamage, 'p', -1, true)
  b.disable = disable && !outcome(b)
  b.event = 'She goes in at full burn. −' + ramDamage + ' hull.'
}
// One order, from whoever you left in charge of the room.
export function callOut(b: Battle) {
  if (!callReady(b) || outcome(b)) return
  const { id } = b.call, e = b.enemies[b.index]
  b.call.left--
  if (id === 0) {
    for (const d of b.deck.damage) Object.assign(d, { kind: '', remaining: 0 })
    b.hp = Math.min(b.full, b.hp + 4)
  }
  if (id === 1) b.shield = b.cap
  if (id === 2) b.doors = 10
  if (id === 3) b.rush = 10
  if (id === 4) b.clean = true
  if (id === 5) {
    // The officer's salvo comes from a separate magazine.
    if (b.battery) {
      for (let n=0;n<2;n++) {
        const shot={contact:b.index,enemy:false,slot:2,target:b.battery.d.target,left:flightTime+n*0.16,miss:false}
        b.battery.d.shots.push(shot)
        b.battery.events.push({type:'shot',shot,text:'Both tubes'})
      }
    } else for (let n=0;n<2&&!outcome(b);n++) hit(b,b.kit.torpedo,'p',b.weapons[0].room,true)
  }
  if (id === 6) {
    e.shield = 0
    const r = find(e, 'Shields')
    if (r) Object.assign(r, { hp: 0, out: true, mend: 0 })
  }
  if (id === 7) b.ghost = 4
  if (id === 8) for (const x of b.enemies) x.timer += 5
  if (id === 9) for (const x of b.enemies) {
    x.timer += 3
    if (x.big) x.big = false
    x.volleys = 0
  }
  b.event = calls[id].line + ' ' + calls[id].name + '.'
  offer(b)
}
export function order(b: Battle, i: number, cmd: Order) {
  const ship = b.flight[i]
  if (!ship?.hp || b.boarding || outcome(b) || !orders.includes(cmd)) return
  ship.order = cmd
}
function escortVolley(b: Battle, dt: number) {
  for (const [i, ship] of b.flight.entries()) {
    if (!ship.hp || ship.order !== 'Attack') continue
    ship.timer -= dt
    if (ship.timer > 0) continue
    ship.timer = classes[ship.model].interval
    hit(b, classes[ship.model].damage, 'f' + i, -1)
    if (b.paused || outcome(b)) break
  }
}
// Pick the next thing to throw, and who at. Everybody can see where it's going.
function load(b: Battle, i: number, random: () => number) {
  const e = b.enemies[i]
  e.incoming=false
  // The station raider has one slow gun and never loads a heavy salvo.
  if (b.firstFlight) {
    e.timer = e.load
    return
  }
  if (e.plan) e.plan.rounds++
  const slow = offline(find(e, 'Bridge')) ? 2 : 1
  e.big = e.volleys >= e.next && locking(b) < 0
  const off = e.big && once(b, 'false')
  if (off) {
    e.big = false
    e.volleys = 0
  }
  // The last one left has nothing to save her guns for.
  const cornered = b.act > 0 && b.enemies.length > 1 && b.enemies.filter((x) => x.hp > 0).length === 1
  const reload = e.big ? heavyTime + (knows(b, 'slow') ? 2 : 0) : volleyTime * (e.model === 'raider' ? 0.8 : 1)
  const delay = i && !e.big && !b.paired ? 2.5 : 0
  e.load = e.timer = (b.star ? 0.65 : b.paired ? 0.88 : 1) * (reload + delay) * slow * (cornered ? 0.8 : 1)
    * (b.watchPlan ? temper(e) : 1) * interval(e.plan, e.hp / e.max, slow === 1, e.big)
  const turn = b.turn++
  const alone = b.plight?.state === 'covering'
  const friends = b.allies.flatMap((hp, n) => (hp > 0 ? ['a' + n] : []))
  // A ship told to screen steps in front. Otherwise the others draw every second ordinary shot.
  const screens = b.flight.flatMap((s, n) => (s.hp && s.order === 'Screen' ? ['f' + n] : []))
  const wing = b.flight.flatMap((s, n) => (s.hp && s.order === 'Attack' ? ['f' + n] : []))
  const others = [...friends, ...wing]
  e.to = alone
    ? 'p'
    : e.big && b.allies[b.screen] > 0
      ? 'a' + b.screen
      : !e.big && screens.length
        ? screens[turn % screens.length]
        : !e.big && others.length && turn % 2 === 0
          ? others[(turn / 2) % others.length]
          : 'p'
  // They didn't come for you.
  if (b.aim?.kind === 'guard' && (!e.big || random() < 0.5)) e.to = 'w'
  const old = e.room, broken = b.deck.damage[old]?.kind === 'Fire'
  e.room = [0, 1, 2, 3][Math.min(3, Math.floor(random() * 4))]
  if (b.watchPlan && stubborn(e) && !broken) e.room = old
  const preferred = aimRoom(e.plan, e.hp/e.max, slow === 1, e.big)
  if (preferred !== undefined && b.deck.damage[preferred].kind !== 'Fire') e.room = preferred
  if (off) b.event = 'Juno told ' + e.name + ' to hold fire. No heavy salvo.'
  if (e.big) {
    b.event = e.name + ' is loading a heavy salvo.'
    strain(b)
    if (b.lesson || b.warn) {
      b.lesson = false
      b.paused = true
    }
  }
}
// There's always another mattress.
function patchUp(b: Battle) {
  if (b.hp <= 0 || b.hp * 3 >= b.full || !once(b, 'mattress')) return
  b.hp = Math.min(b.full, b.hp + 4)
  b.event = 'Munoz has found another mattress. +20 hull.'
}
function land(b: Battle, i: number, random: () => number) {
  const e = b.enemies[i], big = e.big, from = 'e' + i
  e.volleys = big ? 0 : e.volleys + 1
  if (big) e.next = b.star || (b.erratic && random() < 0.5) ? 1 : 2
  const force = strength(b, e)
  if (e.to === 'w' && b.aim?.kind === 'guard') {
    if (b.aim.cover <= 0) return harm(b, force, e.name)
    e.to = 'p'
  }
  if (e.to[0] === 'a') {
    const n = Number(e.to.slice(1))
    if (!b.allies[n]) return
    b.allies[n] = Math.max(0, b.allies[n] - force)
    if (n === b.screen && big) b.screen = -1
    b.shots.push({ from, to: e.to, kind: 'beam', heavy: big, hull: force })
    b.event = (b.allyModel === 'escort' ? escortName(b, n) : 'Ally ' + (n + 1)) + ' hit. −' + force + ' hull.' + (b.allies[n] ? '' : ' She’s gone.')
  } else if (e.to[0] === 'f') {
    const ship = b.flight[Number(e.to.slice(1))]
    if (!ship?.hp) return
    // Ten points on the repair bill to a block, less whatever her plating's good for.
    ship.hp = Math.max(0, ship.hp - Math.max(1, force * 10 - classes[ship.model].armor))
    b.shots.push({ from, to: e.to, kind: 'beam', heavy: big, hull: force })
    b.event = callSign(ship) + (ship.hp ? ' took it for you.' : ' is out of the fight. Recovery beacon active.')
  } else {
    // A heavy salvo doesn't miss by luck. You dodge it, or it hits.
    const miss = b.ghost > 0 || (!!b.star && lit(b.star)) || (big ? b.dodging : b.plight?.state !== 'covering' && random() < dodge(b) + (b.battery && boost(b.battery.d,'Bridge') ? 0.25 : 0))
    if (big && b.dodging) {
      b.dodging = false
      b.burn = 1.8
      b.deeds[0]++
      b.nose = knows(b, 'nose')
    }
    let { stopped, hull } = forecast(b, e)
    const held = big && !miss && hull > 0 && takes(b, i)
    if (held) hull = 0
    const graze = big && !miss && hull > 1 && once(b, 'graze')
    if (graze) hull = Math.floor(hull / 2)
    if (b.battery) {
      const shot={enemy:true,contact:i,slot:big?2:i%2?1:0,target:stations[e.room],left:0,miss}
      b.battery.events.push({type:'impact',shot,breach:!miss&&hull>0,
        shield: !miss && stopped > 0 ? stopped === b.shield ? 'drop' : 'hit' : undefined,
        disabled:!miss && !graze && hull>0 && b.deck.damage[e.room].kind!=='Fire' && (hull>1 || !!b.deck.damage[e.room].kind),
        text:miss?'Evaded':held?'The plate held':hull?shot.target+' hit · −'+hull:'Shield −'+stopped})
    }
    b.shots.push({ from, to: 'p', heavy: big, kind: miss ? 'miss' : 'beam', shielded: !miss && stopped > 0 && !hull, room: e.room, hull: miss ? 0 : hull, stopped: miss ? 0 : stopped })
    if (miss) {
      b.event = b.star && lit(b.star) && b.burn < 1.8 ? 'It can’t see. It missed.' : big ? 'Heavy salvo went wide. Good flying.' : 'Dodged it.'
      return
    }
    b.shield -= stopped
    b.hp = Math.max(0, b.hp - hull)
    if (graze) b.event = 'Sira turned her side on. −' + hull + ' hull.'
    else {
      const out = b.deck.damage[e.room].kind === 'Fire'
      b.event = held ? 'The Krell plate held.' : !hull ? 'Shields stopped it.' : '−' + hull + ' hull. ' + strike(b.deck, e.room, hull > 1)
      const d = b.deck.damage[e.room]
      if (hull && !out && d.kind === 'Fire' && once(b, 'spare')) {
        Object.assign(d, { kind: 'Breach', remaining: fixTime.Breach })
        b.event = '−' + hull + ' hull. Munoz had a spare. ' + rooms[e.room].name + ' only damaged.'
      }
    }
    patchUp(b)
    if (b.battery && hull) {
      b.event = b.event.replace(rooms[e.room].name, stations[e.room])
      if (b.deck.damage[1].kind === 'Fire') b.shield = 0
    }
  }
}
// Her crew fix one thing at a time, and guns come first.
export const mending = (e: Vessel) => e.rooms.find((r) => r.out) ?? e.rooms.find((r) => r.hp < r.max)
export const mendRate = (e: Vessel) => (e.model === 'machine' ? 1.35 : 1) * upkeep(e) * (find(e, 'Bridge')?.out ? 0.5 : 1)
export const braceTime = 12
// With you pulling every punch, they've time to be thorough.
const takeRate = 0.8
// The black ship grows back. What you break stays broken for about one turn of the star.
const glassRate = 2.6
const quick = (e: Vessel, r: Room) => (r.name === 'Guns' ? 1 + 0.3 * Math.max(0, e.silenced - 1) : 1)
function repairs(b: Battle, i: number, dt: number, random: () => number) {
  const e = b.enemies[i], r = mending(e)
  if (!r || (b.disable && b.aim?.kind !== 'take' && (b.offered || (b.battery && r.out)) && i === b.index)) return
  r.mend += dt * (knows(b, 'mole') ? 0.75 : 1) * mendRate(e) * quick(e, r) * (b.aim?.kind === 'take' ? takeRate : b.star ? glassRate : 1)
  if (r.mend < mendTime) return
  r.mend = 0
  if (++r.hp < r.max || !r.out) return
  r.out = false
  b.event = e.name + '’s ' + the(r) + (r.name === 'Bridge' ? ' is' : ' are') + ' working again.'
  if (r.name === 'Guns') {
    // They come back angry, and with the doors welded.
    e.braced = braceTime
    e.volleys = e.next
    load(b, i, random)
  }
}
export const chargeRate = (b: Battle, w: Weapon) =>
  ((b.rush ? 2 : 1) * (b.power[0] / 2) * b.speed * (b.deck.damage[0].kind === 'Fire' ? 0 : b.deck.damage[0].kind ? holed(b) : 1)) / w.time
export const shieldRate = (b: Battle) =>
  ((knows(b, 'wires') ? 4 / 3 : 1) * (b.watchPlan?.rig === capacitor ? 4 / 3 : 1) * (b.battery && boost(b.battery.d,'Shields') ? 2 : 1) * b.power[1] * b.kit.recharge * (b.deck.damage[1].kind === 'Fire' ? 0 : b.deck.damage[1].kind ? holed(b) : 1)) / 15

// Advance in short substeps so weapon clocks survive slow rendering.
export function step(b: Battle, seconds: number, random = Math.random) {
  if (b.paused || b.deploying || b.boarding || b.intrusion !== 'clear') return
  while (seconds > 0 && !b.paused && !outcome(b)) {
    const dt = Math.min(0.05, seconds)
    seconds -= dt
    b.elapsed += dt
    if (b.star) turnStar(b, dt, () => land(b, 0, random))
    if (outcome(b)) break
    if (b.watchPlan) bridgeTick(b, dt)
    if (!b.hp) break
    if (!b.battery && !b.deck.damage[3].kind) b.cooldown = Math.max(0, b.cooldown - dt)
    b.burn = Math.max(0, b.burn - dt)
    b.thrust = Math.max(0, b.thrust - dt * refill(b))
    b.hp = Math.max(0, b.hp - maintain(b.deck, dt, b.kit.repairs * (knows(b, 'quick') ? 4 / 3 : 1) * (b.battery && boost(b.battery.d,'Reactor') ? 1.6 : 1), knows(b, 'doors') ? 0 : 1, () => b.deeds[2]++))
    patchUp(b)
    if (!b.hp) break
    b.doors = Math.max(0, b.doors - dt)
    b.ghost = Math.max(0, b.ghost - dt)
    b.rush = Math.max(0, b.rush - dt)
    // Nobody's touching the guns.
    if (hidden(b.star)) { projectBattery(b); continue }
    if (b.battery) cycleBattery(b,dt)
    else for (const [n, w] of b.weapons.entries()) {
      w.charge += dt * chargeRate(b, w)
      if (w.charge < 1) continue
      w.charge = 0
      const e = b.enemies[b.index]
      const clean = n === 0 && b.clean
      if (n === 0) b.clean = false
      if (!clean && !find(e, 'Engines')!.out && random() < (e.model === 'raider' ? 0.16 : 0.08)) {
        b.shots.push({ from: 'p', to: 'e' + b.index, kind: 'miss', room: w.room })
        b.event = e.name + ' dodged it.'
      } else hit(b, w.damage * (clean ? 3 : 1), 'p', w.room)
      if (b.paused || outcome(b)) break
    }
    if (outcome(b) || b.paused) break
    b.allyTimer -= dt
    if (b.allyTimer <= 0) {
      b.allyTimer = 7
      b.allies.forEach((hp, i) => {
        if (hp > 0 && !b.paused && !outcome(b)) hit(b, 1, 'a' + i, -1)
      })
    }
    if (b.paused || outcome(b)) break
    if (b.paired) runWing(b, dt)
    if (b.aim) {
      tick(b, dt, waiting(b))
      if (outcome(b)) break
    }
    escortVolley(b, dt)
    if (b.paused || outcome(b)) break
    if (b.shield >= b.cap) b.regen = 0
    else if ((b.regen += dt * shieldRate(b)) >= 1) {
      b.regen = 0
      b.shield++
    }
    const p = b.plight
    if (p?.state === 'waiting' && b.elapsed >= p.at && locking(b) < 0) {
      p.state = 'calling'
      p.clock = patienceTime
      b.paused = true
      b.event = 'Distress call.'
      break
    }
    if ((p?.state === 'calling' || p?.state === 'covering') && (p.clock -= dt) <= 0) {
      p.state = p.state === 'covering' ? 'saved' : 'lost'
      b.event = p.state === 'saved' ? 'They’re clear. You can move again.' : 'Their channel’s gone quiet.'
    }
    b.enemies.forEach((e, i) => {
      if (e.hp <= 0 || b.hp <= 0 || (b.paired && i !== b.index)) return
      // A wreck on fire finishes itself, unless you’re trying to keep it.
      // So does one with her engine room alight, until they put it out.
      const heat = (e.stage > 1 ? 1 / 9 : 0) + (find(e, 'Engines')?.out ? 1 / 3 : 0)
      if (heat && !b.flee && !(b.disable && i === b.index) && (e.burn += dt * heat) >= 1 - 1e-9) {
        e.burn = 0
        if (!--e.hp) {
          b.event = e.name + ' burned out.'
          if (i === b.index) advanceTarget(b)
          return
        }
      }
      e.braced = Math.max(0, e.braced - dt)
      repairs(b, i, dt, random)
      const field = find(e, 'Shields')
      if (e.shield < e.cap && !offline(field) && (e.regen += dt * (field && field.hp < field.max ? 0.5 : 1)) >= regenTime) {
        e.regen = 0
        e.shield++
      }
      for(const r of e.rooms) r.jam=Math.max(0,r.jam-dt)
      if (!armed(e)) { e.incoming=false;return }
      e.timer -= dt * (b.battery ? salvoRate(e) : 1)
      if(b.battery && !e.incoming && e.timer<=flightTime && e.to==='p'){
        e.incoming=true
        const shot: GunEvent['shot'] = {
          contact: i, enemy: true, slot: e.big ? 2 : i % 2 ? 1 : 0,
          formation: formation(e.plan, e.hp / e.max, !offline(find(e, 'Bridge')), e.big),
          target: stations[e.room], left: flightTime, miss: b.dodging && e.big,
        }
        b.battery.d.shots.push(shot)
        b.battery.events.push({type:'shot',shot,text:e.big?'Heavy salvo':'Incoming fire'})
      }
      if (e.timer > 0) return
      land(b, i, random)
      if (b.hp > 0) load(b, i, random)
    })
    if (b.pod && b.elapsed >= 3 - 1e-8 && b.hp > 0) {
      b.pod = false
      b.paused = true
      b.intrusion = 'alert'
      b.event = 'Boarders in the hangar.'
    }
  }
}

// The campaign owns hull, outfitting, escorts, repairs and boarding. The
// gunnery console owns the four charge clocks and solutions in flight.
export { stations }
function batteryState() {
  return {d:newDuel(), hosts:[0,0,0,0], events:[] as GunEvent[]}
}
export function installBattery(b: Battle) {
  if (b.battery) return b.battery
  const battery = b.battery = batteryState()
  const tube = gunOf(b, 2)
  if (tube === breaker) {
    b.ammo = Math.max(1, b.ammo - 1)
    b.kit.torpedo *= 2
  }
  if (tube === swarm) b.ammo += 2
  if (tube === swarm || tube === ferret) b.kit.torpedo = Math.max(1, b.kit.torpedo - (tube === swarm ? 1 : 2))
  for (const e of b.enemies) {
    if (b.watchPlan && !b.firstFlight) {
      e.plan = doctrine(e.model, e.look)
      e.room = aimRoom(e.plan, e.hp/e.max, true, e.big) ?? e.room
      // Give frigates an opening pair before their first heavy salvo.
      if (e.plan?.role === 'Frigate') e.volleys = 0
    }
    if (e.rooms.length===2) e.rooms=[e.rooms[0],room('Shields',2),e.rooms[1],room('Bridge',2)]
  }
  if (b.firstFlight) {
    battery.d.charges = [1, 0, 0, 0]
    battery.d.slot = 0
  } else battery.d.charges[0]=Math.max(battery.d.charges[0],b.weapons[0].charge)
  b.cooldown=b.kit.reload*0.6
  aim(b,0)
  // Extra reactor capacity from standing orders and the ship’s council.
  b.speed *= 1 + 0.1 * (b.supply - 6)
  projectBattery(b)
  return battery
}
export function projectBattery(b: Battle) {
  const {d}=b.battery!
  const e=b.enemies[b.index]
  d.time=b.elapsed
  d.paused=b.paused
  d.started=d.started||b.elapsed>0||!b.paused
  d.ammo=b.ammo
  d.tired=!!b.rust
  if (!b.firstFlight) d.charges[2]=Math.max(0,1-b.cooldown/b.kit.reload)
  d.enemyCharge=Math.max(0,1-e.timer/e.load)
  Object.assign(d.us,{hull:b.hp,max:b.full,shields:b.shield})
  Object.assign(d.them,{hull:e.hp,max:e.max,shields:e.shield})
  stations.forEach((k,i)=>{
    const f=b.deck.damage[i], r=e.rooms[i]
    Object.assign(d.us.parts[k],{hp:f.kind==='Fire'?0:f.kind?1:3,repair:f.kind?9*(1-f.remaining/(f.kind==='Fire'?8:6)):0})
    Object.assign(d.them.parts[k],{hp:r.out?0:r.hp===r.max?3:Math.max(1,Math.floor(3*r.hp/r.max)),jam:r.jam,repair:9*r.mend/mendTime})
  })
  return d
}
export function gunOrder(b: Battle, slot:number, lock:boolean) {
  if(hidden(b.star) || (b.firstFlight && slot !== 0) || !b.battery || !arsenal[slot] || b.deploying || b.boarding || b.intrusion!=='clear' || outcome(b)) return
  const {hosts}=b.battery, d=projectBattery(b)
  if(lock){
    toggleLock(d,slot)
    hosts[slot]=b.index
    b.paused=d.paused
  } else if(slot===0 && jammed(b)) kick(b)
  else if(charged(d,slot)){
    b.paused=false
    dispatch(b,slot,b.index,d.target)
  }
}
// What our own crews are doing about a broken system. The deck counts its rooms in `stations` order.
export function mendingOurs(b: Battle, k: System) {
  const i = stations.indexOf(k), d = b.deck.damage[i]
  if (!d.kind) return ''
  return b.deck.teams.includes(i) ? 'Fixing ' + Math.floor(100 * (1 - d.remaining / fixTime[d.kind])) + '%' : 'Send crew'
}
export function priority(b: Battle, i:number){
  if (!b.battery || !stations[i]) return
  const d=b.battery.d
  d.priority=d.priority===stations[i]?null:stations[i]
  if(d.priority || b.deck.damage[i].kind) send(b.deck,i)
}
function dispatch(b:Battle,slot:number,contact:number,target:System) {
  const {d,events}=b.battery!
  const shot=launch(d,slot,target)
  shot.shot.contact=contact
  if (b.star && !lit(b.star)) shot.shot.miss = true
  const gun = gunOf(b, slot)
  if (gun === siege || gun === breaker) shot.shot.heavy = true
  if (gun) {
    shot.shot.gun = gun
    shot.text = rigs[gun][0] + ' away'
  }
  events.push(shot)
  if(slot===2){ b.ammo=d.ammo;b.cooldown=b.kit.reload }
}
export function railSeconds(b: Battle) {
  const gun = gunOf(b, 0)
  return b.weapons[0].time * 0.75 * (gun === siege ? 1.8 : gun === needle ? 1.3 : gun === quickRail ? 0.6 : 1)
}
export const railPower = (b: Battle) => Math.max(1, (b.kit.main.damage + 3) * (gunOf(b, 0) === siege ? 2 : 1) - 2 * Number(gunOf(b, 0) === quickRail))

function cycleBattery(b:Battle,dt:number){
  const {d,events,hosts}=b.battery!
  projectBattery(b)
  answer(b, dt)
  const reactor=d.us.parts.Reactor.hp
  const wPlan = b.watchPlan
  const rate =
    (wPlan?.silent ? 0 : wPlan?.boost ? 2 : 1) *
    chargeRate(b, b.weapons[0]) *
    b.weapons[0].time *
    (boost(d, 'Weapons') ? 1.4 : 1) *
    (0.45 + (reactor * 0.55) / 3)
  for (const slot of arsenal.keys()){
    if (b.firstFlight && slot !== 0) continue
    if (slot === 0 && unjam(b, dt)) continue
    const cooldown = slot === 0 ? railSeconds(b) : gunSpec(b, slot).seconds
    if(slot===2){
      if (!b.deck.damage[3].kind) b.cooldown=Math.max(0,b.cooldown-dt*rate)
      d.charges[slot]=1-b.cooldown/b.kit.reload
    } else d.charges[slot]=Math.min(1,d.charges[slot]+dt*rate/cooldown)
    // A locked gun moves on to the next ship when its target's gone.
    if(!b.enemies[hosts[slot]]?.hp) hosts[slot]=b.index
    const lock=d.locks[slot]
    // Beside the star a locked gun waits for the light.
    if(lock&&charged(d,slot)&&(!b.star||lit(b.star))) dispatch(b,slot,hosts[slot],lock)
  }
  for(const shot of d.shots){
    shot.left-=dt
    if(shot.left>1e-8 || shot.enemy) continue
    const index=shot.contact!,e=b.enemies[index]
    if(!e.hp) continue
    const at=stations.indexOf(shot.target),r=e.rooms[at],slot=shot.slot
    const before=e.hp, cells=e.shield, wasOut=r.out, wasJammed=offline(r)
    const open = !shot.miss && intercept(b, at, index)
    const evaded = !open && !shot.miss && !b.star && slot === 0 && evadeRail(e.plan, !offline(find(e,'Engines')))
    if (evaded) shot.miss = true
    const deflect = wPlan && !b.star && !open && !shot.miss && armoured(wPlan, at)
    if (wPlan && !b.star && !shot.miss) {
      for (let j = 0; j < 4; j++) wPlan.heat[j] = j === at ? Math.min(6, wPlan.heat[j] + 1) : Math.max(0, wPlan.heat[j] - 1)
    }
    if (deflect) {
      b.event = 'Armour deflected ' + shot.target
      events.push({ type: 'impact', shot, breach: false, disabled: false, text: b.event })
      continue
    }
    if(shot.miss) b.event=evaded ? 'Corvette evaded' : b.star ? 'Too dark. Missed' : 'Missed'
    else if(slot===3){
      // She shakes it off faster than anything you've met.
      r.jam=(b.star?3:b.flee?4:5)+(knows(b,'static')?2:0)+(shot.friend===undefined?gunSpec(b,3).jam:0)
      if (knows(b,'echo') && !e.incoming) e.timer=Math.min(e.load,e.timer+1.5)
      b.deeds[1]++
      e.shield=at===1?0:Math.max(0,e.shield-2)
      if (shot.friend===undefined && gunOf(b,3)===leech && cells) b.shield=Math.min(b.cap,b.shield+1)
      if(at===0) {if (e.big && e.to==='p') b.dodging=false;e.big=false;e.incoming=false}
      b.event=shot.target+' jammed'
    } else {
      const selected=b.index, holding=b.disable, offered=b.offered
      if (selected!==index) b.disable=false
      b.index=index
      const power=shot.friend!==undefined?arsenal[slot].hull:slot===2?b.kit.torpedo+b.widow:slot===0?railPower(b)*(b.clean?3:b.nose?2:1):gunSpec(b,slot).hull
      const armour = slot === 0 ? plating(e.plan, !offline(find(e, 'Engines'))) : 0
      if(slot===2) b.widow=0
      if(slot===0) b.clean=b.nose=false
      hit(
        b,
        power * (open ? (slot === 0 && shot.friend === undefined && gunOf(b, 0) === needle ? 4 : 2) : 1) - armour,
        shot.friend === undefined ? 'p' : 'w' + shot.friend,
        at,
        slot === 2,
        slot,
        selected === index,
      )
      if(selected!==index && b.enemies[selected].hp) {
        b.index=selected
        b.disable=holding
        b.offered=offered
      }
    }
    events.push({type:'impact',shot,shield:e.shield<cells?(e.shield?'hit':'drop'):undefined,breach:e.hp<before||(!!b.star&&slot!==3&&!shot.miss),disabled:slot===3?!wasJammed:!wasOut&&r.out,
      text:b.star && slot!==3 && !shot.miss ? shot.target+(r.out ? ' broken' : ' hit') : shot.miss || slot===3 ? b.event : e.hp<before?shot.target+' hit · −'+(before-e.hp):'Shield hit'})
    if(b.paused||outcome(b)) break
  }
  d.shots=d.shots.filter(s=>s.left>1e-8)
}
