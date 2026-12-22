import { callReady, calls, callsLeft, conn } from './conn.ts'
import { bonuses, hasBoarders, boardingCost, type DefenseResult } from './command.ts'
import { forces } from './war.ts'
import { support } from './frontier.ts'
import { allyHull, classes, deployed, callSign } from './fleet.ts'
import { rooms, engineering, maintain, strike } from './engineering.ts'
import { coverTime, patienceTime, plights, ramDamage } from './sidejobs.ts'
import { maxHull, maxShield, worn, type Campaign, type Mission, type Ship } from './campaign.ts'

// Two ships with their decks open. Every number is small enough to do in your head:
// a shield stops one point of damage, whatever's left comes off the hull and breaks
// the room it was aimed at.
export const orders = ['Attack', 'Screen', 'Hold'] as const
export type Order = (typeof orders)[number]
export const grid = ['Guns', 'Shields', 'Engines']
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
  mend: number
}
export type Vessel = {
  model: Ship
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
  // Times her guns have gone quiet. Crews get quicker at fixing them.
  silenced: number
  // Seconds her gun room is shored up for, after she gets it back.
  braced: number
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
  vanguard: 'Vanguard',
}
// What to know about each of them. One line, and it's true.
export const traits: Record<Ship, string> = {
  machine: 'Thick hull. Mends fast.',
  alien: 'Her heavy goes straight through shields.',
  raider: 'Quick guns. Hard to hit.',
  escort: 'Patrol frigate.',
  vanguard: '',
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
const room = (name: RoomName, max: number): Room => ({ name, hp: max, max, out: false, mend: 0 })
export const find = (e: Vessel, name: RoomName) => e.rooms.find((r) => r.name === name)
export const armed = (e: Vessel) => e.hp > 0 && !find(e, 'Guns')!.out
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
    kit,
    pod: hasBoarders(m),
    intrusion: 'clear' as 'clear' | 'alert' | 'defending',
    defense: undefined as DefenseResult | undefined,
    enemies: m.enemies.map((model, i) => {
      const e = target(model, armour * (m.side === undefined ? scale * (i ? 0.6 : 1) : i ? 0.55 : 0.9), !!i)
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
    event: 'Click a room on their ship. Then start the clock.',
    shots: [] as Shot[],
  }
}
export type Battle = ReturnType<typeof engage>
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
export function power(b: Battle, i: number, d: number) {
  if (b.power[i] + d < 0 || b.power[i] + d > 4 || (d > 0 && b.power.reduce((a, c) => a + c) + d > b.supply))
    return
  b.power[i] += d
}
export function outcome(b: Battle) {
  if (b.hp <= 0) return 'lost'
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
  for (const [i, w] of b.weapons.entries()) if (weapon < 0 || i === weapon) w.room = at
}
export function focus(b: Battle, index: number) {
  if (!b.enemies[index]?.hp || index === b.index || b.boarding) return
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
function advanceTarget(b: Battle) {
  // One down, one to go. The loaders have had time to find a spare.
  if (b.enemies.length > 1 && b.enemies.some((e) => e.hp > 0 && !e.captured)) b.ammo++
  b.index = Math.max(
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
export function disembark(b: Battle, taken: boolean) {
  if (!b.boarding) return
  b.boarding = false
  b.paused = true
  const e = b.enemies[b.index]
  if (taken) {
    b.captured = e.name
    b.capturedFraction = e.hp / e.max
    e.captured = true
    e.hp = 0
    advanceTarget(b)
    b.event = e.name + ' captured. Squad recovered.'
  } else {
    b.hp = Math.max(1, b.hp - 3)
    b.event = 'Squad thrown off. They followed the shuttle home with their guns. −3 hull.'
  }
}
const the = (r: Room) => ({ Guns: 'guns', Shields: 'shields', Engines: 'engines', Bridge: 'bridge' })[r.name]
// Shields first, one point each. What gets past comes off the hull and breaks the room.
function hit(b: Battle, damage: number, from: string, at: number, torpedo = false) {
  const e = b.enemies[b.index]
  if (!e || e.hp <= 0) return
  const stopped = torpedo ? 0 : Math.min(damage, e.shield)
  e.shield -= stopped
  const through = damage - stopped
  // Taking her alive means pulling the shot. She can't die of it.
  const hull = Math.min(e.hp - (b.disable ? 1 : 0), b.disable ? Math.min(1, through) : through)
  b.shots.push({ from, to: 'e' + b.index, shielded: stopped > 0 && !through, kind: torpedo ? 'torpedo' : 'beam', room: at, hull: through && hull, stopped })
  if (!through) {
    b.event = e.name + '’s shields stopped it.'
    return
  }
  e.hp -= hull
  let msg = e.name + ' hit. −' + hull + ' hull.'
  const r = e.rooms[at]
  if (r?.name === 'Guns' && e.braced > 0) msg += ' Her gun room’s braced. Pick another.'
  else if (r) {
    r.hp = Math.max(0, r.hp - through)
    r.mend = 0
    if (!r.hp && !r.out) {
      r.out = true
      msg = 'Her ' + the(r) + ' are knocked out.'
      if (r.name === 'Bridge') msg = 'Her bridge is knocked out. Everything over there runs at half speed.'
      if (r.name === 'Engines') msg = 'Her engine room’s on fire. She can’t dodge, and she’s burning.'
      if (r.name === 'Shields') e.shield = 0
      if (r.name === 'Guns') {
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
  offer(b)
}
// What she hits for. Ships that came with somebody hit lighter.
export const strength = (b: Battle, e: Vessel, big = e.big) => {
  const small = e.rooms.length < 4
  if (!big) return !small && b.act >= 3 ? 2 : 1
  return (small ? 4 : e.model === 'machine' ? 6 : 5) + Math.min(2, Math.ceil(b.act / 3))
}
// What it'll cost you if you do nothing about it, right now.
export function forecast(b: Battle, e: Vessel) {
  const force = b.doors ? Math.floor(strength(b, e) / 2) : strength(b, e)
  const stopped = e.big && e.model === 'alien' ? 0 : Math.min(force, b.shield)
  return { force, stopped, hull: force - stopped }
}
export const locking = (b: Battle) => b.enemies.findIndex((e) => e.big && armed(e))
// Orders can be given in a pause. They can’t be given before the fight has started, or with a boarding party in the way.
export const answering = (b: Battle) => !b.boarding && b.intrusion === 'clear' && (!b.paused || b.elapsed > 0)
export const canDodge = (b: Battle) =>
  answering(b) && !b.dodging && b.thrust <= 0 && b.deck.damage[2].kind !== 'Fire' && b.plight?.state !== 'covering' && b.enemies[locking(b)]?.to === 'p' && !outcome(b)
// Seconds for the thrusters to recharge. Power makes it quicker.
export const thrustTime = 26
export const refill = (b: Battle) => (b.deck.damage[2].kind === 'Fire' ? 0 : (0.5 + 0.5 * b.power[2]) * (b.deck.damage[2].kind ? 0.5 : 1))
export function evade(b: Battle) {
  if (!canDodge(b)) return
  b.dodging = true
  b.thrust = thrustTime
  b.event = 'Thrusters lit. That one’s going to miss.'
}
export const dodge = (b: Battle) => (b.deck.damage[2].kind || !b.power[2] ? 0 : 0.08 * b.power[2] + b.kit.evade)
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
  if (id === 5) for (let n = 0; n < 2 && !outcome(b); n++) hit(b, b.kit.torpedo, 'p', b.weapons[0].room, true)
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
export const canFire = (b: Battle) => answering(b) && b.ammo > 0 && b.cooldown <= 0 && !outcome(b)
// Torpedoes don't miss, and shields don't stop them.
export function fire(b: Battle, at = b.weapons[0].room) {
  if (!canFire(b)) return
  b.ammo--
  b.cooldown = b.kit.reload
  const extra = b.widow
  b.widow = 0
  hit(b, b.kit.torpedo + extra, 'p', b.enemies[b.index].rooms[at] ? at : 0, true)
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
  const slow = find(e, 'Bridge')?.out ? 2 : 1
  e.big = e.volleys >= e.next && locking(b) < 0
  // The last one left has nothing to save her guns for.
  const cornered = b.act > 0 && b.enemies.length > 1 && b.enemies.filter((x) => x.hp > 0).length === 1
  e.load = e.timer = ((e.big ? heavyTime : volleyTime * (e.model === 'raider' ? 0.8 : 1)) + (i && !e.big ? 2.5 : 0)) * slow * (cornered ? 0.8 : 1)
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
  e.room = [0, 1, 2, 3][Math.min(3, Math.floor(random() * 4))]
  if (e.big) {
    b.event = e.name + ' is loading a heavy salvo.'
    if (b.lesson || b.warn) {
      b.lesson = false
      b.paused = true
    }
  }
}
function land(b: Battle, i: number, random: () => number) {
  const e = b.enemies[i], big = e.big, from = 'e' + i
  e.volleys = big ? 0 : e.volleys + 1
  if (big) e.next = b.erratic && random() < 0.5 ? 1 : 2
  const force = strength(b, e)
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
    const miss = b.ghost > 0 || (big ? b.dodging : b.plight?.state !== 'covering' && random() < dodge(b))
    if (big && b.dodging) {
      b.dodging = false
      b.burn = 1.8
    }
    const { stopped, hull } = forecast(b, e)
    b.shots.push({ from, to: 'p', heavy: big, kind: miss ? 'miss' : 'beam', shielded: !miss && stopped > 0 && !hull, room: e.room, hull: miss ? 0 : hull, stopped: miss ? 0 : stopped })
    if (miss) {
      b.event = big ? 'Heavy salvo went wide. Good flying.' : 'Dodged it.'
      return
    }
    b.shield -= stopped
    b.hp = Math.max(0, b.hp - hull)
    b.event = !hull ? 'Shields stopped it.' : '−' + hull + ' hull. ' + strike(b.deck, e.room, hull > 1)
  }
}
// Her crew fix one thing at a time, and guns come first.
export const mending = (e: Vessel) => e.rooms.find((r) => r.out) ?? e.rooms.find((r) => r.hp < r.max)
export const mendRate = (e: Vessel) => (e.model === 'machine' ? 1.35 : 1) * (find(e, 'Bridge')?.out ? 0.5 : 1)
export const braceTime = 12
const quick = (e: Vessel, r: Room) => (r.name === 'Guns' ? 1 + 0.3 * Math.max(0, e.silenced - 1) : 1)
// Seconds until that room's working again.
export const backIn = (e: Vessel, r: Room) => ((r.max - r.hp) * mendTime - r.mend) / (mendRate(e) * quick(e, r))
function repairs(b: Battle, i: number, dt: number, random: () => number) {
  const e = b.enemies[i], r = mending(e)
  if (!r || (b.disable && b.offered && i === b.index)) return
  r.mend += dt * mendRate(e) * quick(e, r)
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
  ((b.rush ? 2 : 1) * (b.power[0] / 2) * b.speed * (b.deck.damage[0].kind === 'Fire' ? 0 : b.deck.damage[0].kind ? 0.5 : 1)) / w.time
export const shieldRate = (b: Battle) =>
  (b.power[1] * b.kit.recharge * (b.deck.damage[1].kind === 'Fire' ? 0 : b.deck.damage[1].kind ? 0.5 : 1)) / 15

// Advance in short substeps so weapon clocks survive slow rendering.
export function step(b: Battle, seconds: number, random = Math.random) {
  if (b.paused || b.boarding || b.intrusion !== 'clear') return
  while (seconds > 0 && !b.paused && !outcome(b)) {
    const dt = Math.min(0.05, seconds)
    seconds -= dt
    b.elapsed += dt
    if (!b.deck.damage[3].kind) b.cooldown = Math.max(0, b.cooldown - dt)
    b.burn = Math.max(0, b.burn - dt)
    b.thrust = Math.max(0, b.thrust - dt * refill(b))
    b.hp = Math.max(0, b.hp - maintain(b.deck, dt, b.kit.repairs))
    if (!b.hp) break
    b.doors = Math.max(0, b.doors - dt)
    b.ghost = Math.max(0, b.ghost - dt)
    b.rush = Math.max(0, b.rush - dt)
    for (const [n, w] of b.weapons.entries()) {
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
      if (e.hp <= 0 || b.hp <= 0) return
      // A wreck on fire finishes itself, unless you’re trying to keep it.
      // So does one with her engine room alight, until they put it out.
      const heat = (e.stage > 1 ? 1 / 9 : 0) + (find(e, 'Engines')?.out ? 1 / 3 : 0)
      if (heat && !(b.disable && i === b.index) && (e.burn += dt * heat) >= 1 - 1e-9) {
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
      if (e.shield < e.cap && !field?.out && (e.regen += dt * (field && field.hp < field.max ? 0.5 : 1)) >= regenTime) {
        e.regen = 0
        e.shield++
      }
      if (!armed(e)) return
      e.timer -= dt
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
