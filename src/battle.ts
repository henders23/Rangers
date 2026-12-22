import { callReady, calls, callsLeft, conn } from './conn.ts'
import { bonuses, hasBoarders, boardingCost, type DefenseResult } from './command.ts'
import { forces } from './war.ts'
import { support } from './frontier.ts'
import { allyHull, classes, deployed, callSign } from './fleet.ts'
import { rooms, engineering, maintain, strike } from './engineering.ts'
import { coverTime, patienceTime, plights, ramDamage } from './sidejobs.ts'
import { maxHull, maxShield, worn, type Campaign, type Mission, type Ship } from './campaign.ts'

export const orders = ['Attack', 'Screen', 'Hold'] as const
export type Order = (typeof orders)[number]
export const systems = ['Hull', 'Weapons', 'Shields']
export const grid = ['Batteries', 'Barriers', 'Engines']
export type Vessel = {
  model: Ship
  name: string
  hp: number
  max: number
  shield: number
  cap: number
  gun: number
  generator: number
  timer: number
  captured: boolean
  fired: boolean
  // Volleys fired, and seconds until a broken battery is back in action.
  volleys: number
  rearm: number
  // Times its guns have gone quiet. Crews get quicker at fixing them.
  silenced: number
  // Volleys until the next heavy one.
  next: number
  // Whether the next heavy salvo has another one right behind it.
  paired?: boolean
  rally: boolean
  // How much of her has come off. 0 whole, 1 armour gone, 2 broken-backed and burning.
  stage: number
  burn: number
}
export type Shot = { shielded?: boolean; heavy?: boolean; from: string; to: string; kind: 'beam' | 'torpedo' | 'miss' }
const enemyNames = {
  machine: 'Warden',
  alien: 'Veyri Lance',
  raider: 'Corsair',
  escort: 'Escort',
  vanguard: 'Vanguard',
}
// Whoever the Patrol could spare. They answer to these, not to a number.
export const escortName = (b: Battle, i: number) => b.callers?.[i] ?? patrolNames[i % patrolNames.length]
export const patrolNames = ['Second Shift', 'Cold Comfort', 'Long Memory', 'Fair Warning']
// Two torpedoes and a volley. One used to do it, and nobody ever tried anything else.
export const shieldFrame = 30
export const batteryFrame = 30
// These are half a mile long. They don't pop.
const bulk = 3.1
// Seconds between an enemy's volleys. Big guns, slow loaders.
export const volleyTime = 4.8
// How far a hull falls apart at each stage, and what that does to it.
export const stages = [2 / 3, 1 / 3]
export const helms = ['Open', 'Hold', 'Close'] as const
// What distance does to everybody's guns.
export const bite = (b: Battle) => 0.7 + 0.6 * b.range
function target(model: Ship, scale: number): Vessel {
  const hp = Math.round((model === 'machine' ? 85 : 70) * bulk * scale)
  return {
    model,
    name: enemyNames[model],
    hp,
    max: hp,
    shield: 24,
    cap: 24,
    gun: batteryFrame,
    generator: shieldFrame,
    // The first raider you fight has one more trick. Used once.
    rally: false,
    stage: 0,
    burn: 0,
    timer: 3.6,
    captured: false,
    fired: false,
    volleys: 0,
    rearm: 0,
    silenced: 0,
    next: 2,
  }
}
export { allyHull }
export function engage(g: Campaign, m: Mission) {
  const kit = bonuses(g.command)
  if (g.survey.tech[2]) kit.reload--
  const helpers = support(g, m)
  const escorts = helpers + Number(helpers > 0 && m.side === undefined && g.orders.includes('road'))
  const allyModel: Ship = m.side === undefined ? 'escort' : forces[m.side].model
  const scale = m.id === 'dawn' ? 1.9 : m.id === 'muster' ? 1.45 : m.id === 'auction' || m.id === 'bounty' ? 1.95 : m.story >= 6 ? 1.6 : m.id === 'seal' ? 1.25 : m.story ? 1 : m.side === undefined ? Math.min(1.6, 1 + 0.07 * g.completed.length) : 1.2
  const armour = (g.hard ? 1.25 : 1) * (1 - 0.08 * worn(g, m.id))
  return {
    kit,
    pod: hasBoarders(m),
    intrusion: 'clear' as 'clear' | 'alert' | 'defending',
    defense: undefined as DefenseResult | undefined,
    enemies: m.enemies.map((model, i) => ({
      ...target(model, armour * (m.side === undefined ? scale * ((m.id === 'muster' || m.id === 'auction') && i ? 0.6 : 1) : i ? 0.55 : 0.9)),
      shield: Math.max(0, 24 - kit.drain - (g.orders.includes('guns') ? 8 : 0)),
      timer: 3.6 + i * 2.4,
      // Two ships never load their heavy volleys together.
      volleys: i,
      next: 2,
    })),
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
    // Nought is long range, one is close enough to read her name. Helm is where you're steering: open, hold, close.
    range: m.id === 'bounty' ? 0.75 : 0.5,
    // Somebody who shouldn't be out here. Clock counts down while they ask, and while you cover them.
    plight: plights[m.id] ? { state: 'waiting' as 'waiting' | 'calling' | 'covering' | 'saved' | 'lost' | 'rammed', at: plights[m.id].at, clock: 0, cover: coverTime - (g.orders.includes('nobody') ? 4 : 0) } : undefined,
    call: { id: conn(g), left: callsLeft(g) },
    // Seconds left on whatever they ordered.
    doors: 0,
    ghost: 0,
    rush: 0,
    clean: false,
    widow: g.conduct.locker.widow ? 45 : 0,
    // How many missions past the middle of the story. They bring better guns.
    act: m.side === undefined ? Math.max(0, m.story - 5) : 0,
    helm: 1,
    // Ships that just lost a piece of themselves, for the camera.
    breaks: [] as string[],
    hp: g.hull,
    full: maxHull(g),
    // They were waiting behind the moon.
    shield: m.id === 'bounty' ? Math.round(maxShield(g) / 3) : maxShield(g),
    cap: maxShield(g),
    power: [3, 2, 1],
    supply: g.orders.includes('red') ? 7 : 6,
    broadside: false,
    index: 0,
    system: 0,
    paused: true,
    deck: engineering(),
    disable: !!m.capture,
    captureOnly: !!m.capture,
    deployed: false,
    captured: '',
    boarding: false,
    offered: false,
    elapsed: 0,
    charge: g.orders.includes('guns') ? 0.99 : 0,
    // Four units in the batteries run hot. Enough heat starts a fire in Gunnery.
    heat: 0,
    cool: false,
    // Later crews have read about you. Their heavy salvos stop keeping time.
    erratic: m.story >= 4 || m.side !== undefined,
    cooldown: 0,
    // Thrusters burn briefly and need time to recharge.
    burn: 0,
    thrust: 0,
    // New captains get one pause when the first heavy salvo starts charging.
    lesson: false,
    // Pause whenever a heavy salvo starts charging. A setting.
    warn: false,
    ammo: kit.ammo,
    bonus: g.level.guns * 3,
    regen: 0,
    allyTimer: 1.5,
    turn: 0,
    event: 'Route power, select a target and engage.',
    shots: [] as Shot[],
  }
}
export type Battle = ReturnType<typeof engage>
export function repel(b: Battle, action: 'deploy' | DefenseResult) {
  if (b.intrusion === 'alert' && action === 'deploy') {
    b.intrusion = 'defending'
    b.shots.length = 0
    return
  }
  if (action === 'deploy' || (action === 'sealed' ? b.intrusion !== 'alert' : b.intrusion !== 'defending'))
    return
  const cost = boardingCost(b.kit.shutters, action)
  b.hp = Math.max(0, b.hp - cost.hull)
  b.intrusion = 'clear'
  b.defense = action
  b.paused = true
  // They came aboard to break something, and they broke it.
  if (action === 'overrun') b.deck.damage[b.deck.damage[0].kind ? 1 : 0] = { kind: 'Fire', remaining: 10 }
  b.event =
    action === 'repelled'
      ? 'Hangar secure. Boarders repelled.'
      : (action === 'sealed' ? 'Bulkheads sealed.' : 'Hangar sabotaged. The charges took a system with them.') + ' −' + cost.hull + ' hull, up to ' + cost.lost + ' crew.'
}
export const broadsideBonus = 6
// Side on, she shows them her belt armour.
export const belt = 0.7
export const batteryDamage = (b: Battle) => b.kit.damage + Math.round(b.bonus / b.kit.speed) + (b.broadside ? broadsideBonus : 0)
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
// A live hull can be boarded once its guns and shield field are down and there’s a
// hole in the armour for the shuttle to cut into.
export function canBoard(b: Battle) {
  const e = b.enemies[b.index]
  return b.intrusion === 'clear' && !b.deployed && b.hp > 0 && e.hp > 0 && !e.gun && !e.shield && e.stage > 0
}
export function aim(b: Battle) {
  if (!b.disable) return b.system
  const target = b.enemies[b.index]
  if (b.system === 1 && target.gun) return 1
  return target.generator ? 2 : 1
}
export function focus(b: Battle, index: number) {
  if (!b.enemies[index]?.hp || index === b.index || b.boarding) return
  b.index = index
  b.offered = false
}
// Stop the entire volley, including friendly fire, while the player decides.
function offer(b: Battle) {
  if (!canBoard(b)) return
  if (!b.offered || b.disable) {
    b.paused = true
    b.offered = true
    b.event = b.enemies[b.index].name + ' vulnerable. Boarding window open.'
  }
}
// What the people who came will do for you. Everybody's good at something.
export const favourKinds = {
  screen: ['Take the next heavy', 'She’ll sit in front of you. The next heavy salvo hits her, and she might not live'],
  ram: ['Everything at my target', '−45 hull to the ship you’re shooting at, straight through the shields'],
  patch: ['Patch us up', '+30 hull, and her crew fix one broken system'],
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
  } else if (kind === 'patch') {
    const before = b.hp
    b.hp = Math.min(b.full, b.hp + 30)
    const broken = b.deck.damage.findIndex((d) => d.kind)
    if (broken >= 0) b.deck.damage[broken] = { kind: '', remaining: 0 }
    b.event = who + ' put a crew aboard. +' + (b.hp - before) + ' hull' + (broken >= 0 ? ', and ' + rooms[broken].name + ' is working again.' : '.')
  } else {
    const e = b.enemies[b.index]
    if (e.shield) e.shield = 0
    const mode = b.system
    b.system = 0
    hit(b, Math.round(45 / bite(b)), 'a' + i)
    b.system = mode
  }
}
function advanceTarget(b: Battle) {
  // One down, one to go. The loaders have had time to find the spares.
  if (b.enemies.length > 1 && b.enemies.some((e) => e.hp > 0 && !e.captured)) b.ammo += 2
  b.index = Math.max(
    0,
    b.enemies.findIndex((e) => e.hp > 0),
  )
  b.system = 0
  b.disable = false
  b.offered = false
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
    b.system = 0
    b.hp = Math.max(1, b.hp - 15)
    b.event = 'Squad thrown off. They followed the shuttle home with their guns. −15 hull.'
  }
}

function hit(b: Battle, damage: number, from: string, torpedo = false) {
  const e = b.enemies[b.index]
  if (!e || e.hp <= 0) return
  b.shots.push({
    from,
    to: 'e' + b.index,
    shielded: !torpedo && e.shield > 0,
    kind: torpedo ? 'torpedo' : 'beam',
  })
  if (!torpedo) damage = Math.round(damage * bite(b))
  // Nothing left on this side to stop it.
  if (e.stage && aim(b) === 0) damage = Math.round(damage * 1.2)
  const absorbed = torpedo ? 0 : Math.min(damage, e.shield)
  e.shield -= absorbed
  damage -= absorbed
  if (!damage) {
    b.event = e.name + ' shields absorbed ' + absorbed + '.'
    offer(b)
    return
  }
  let msg = e.name + ' hit for ' + damage + '.'
  if (aim(b) === 1 && e.gun > 0) {
    e.gun = Math.max(0, e.gun - damage)
    damage = Math.ceil(damage / 2)
    if (!e.gun) {
      e.rearm = rearmTime / (e.model === 'machine' ? 2 : 1) / (1 + 0.6 * e.silenced++)
      msg = e.name + (e.silenced > 1 ? ' batteries down again. They’re getting quicker at this.' : ' batteries down. Their crew is already on it.')
    }
  } else if (aim(b) === 2 && e.generator > 0) {
    e.generator = Math.max(0, e.generator - damage)
    damage = Math.ceil(damage / 2)
    if (!e.generator) {
      e.shield = 0
      msg = e.name + ' shields offline.'
      if (!e.gun && !e.stage) msg += ' Crack the armour and the squad can board.'
    }
  }
  e.hp = Math.max(0, e.hp - damage)
  if (e.rally && e.hp && e.hp * 2 <= e.max) {
    e.rally = false
    e.gun = batteryFrame
    e.rearm = 0
    e.generator = shieldFrame / 2
    e.shield = e.cap
    e.volleys = e.next
    msg = e.name + ' has thrown everything into the reactor. Shields up, guns up, and it’s loading heavy.'
  }
  while (e.hp && e.stage < stages.length && e.hp <= e.max * stages[e.stage]) {
    msg = e.name + (e.stage++ ? '’s back is broken. She’s burning, and she’s still shooting.' : '’s armour is coming off in sheets. Hull shots bite deeper now.')
    b.breaks.push('e' + b.index)
    // Nobody goes quietly.
    if (e.stage > 1 && e.gun) e.volleys = e.next
  }
  if (!e.hp) {
    msg = e.name + ' destroyed.'
    advanceTarget(b)
  }
  b.event = msg
  offer(b)
}
// Every third volley is a heavy one, and it announces itself.
export const lockTime = 1.7
export const heavyFactor = 2.6
const round = (b: Battle, e: Vessel) => (e.model === 'machine' ? 13 : 11) * (1 + 0.03 * b.act)
// What the next heavy one is going to do to whoever it hits, before shields.
export const salvo = (b: Battle, e: Vessel) => Math.round(round(b, e) * heavyFactor * Math.max(1, bite(b)))
export const rearmTime = 16
export const heatTime = 14
export const heavy = (e: Vessel) => e.hp > 0 && e.gun > 0 && e.volleys >= e.next
// The last one in the fight learns to follow one with another before your thrusters are back.
export const doubling = (b: Battle, e: Vessel) => b.enemies.length === 1 && !e.paired && (b.act > 0 || e.hp * 2 <= e.max)
export const locking = (b: Battle) => b.enemies.findIndex((e) => heavy(e) && e.timer <= lockTime)
// Orders can be given in a pause. They can’t be given before the fight has started, or with a boarding party in the way.
export const answering = (b: Battle) => !b.boarding && b.intrusion === 'clear' && (!b.paused || b.elapsed > 0)
export function evade(b: Battle) {
  if (!answering(b) || b.plight?.state === 'covering' || b.broadside || b.thrust > 0 || b.deck.damage[2].kind || outcome(b)) return
  b.burn = 1.8
  b.thrust = 9
  b.charge = 0
  b.event = 'Burning hard. Your batteries lost their lock.'
}
// Stand in front of them, or make use of them, or do neither and listen.
export function rescue(b: Battle, way: 'cover' | 'ram') {
  const p = b.plight
  if (p?.state !== 'calling' || outcome(b)) return
  if (way === 'cover') {
    p.state = 'covering'
    p.clock = p.cover
    b.burn = 0
    b.event = 'You’re between them and the guns. Every volley’s coming at you, and you can’t burn clear.'
    return
  }
  p.state = 'rammed'
  b.event = 'She goes in at full burn. −' + ramDamage + '.'
  // She isn't aiming at anything smaller than the ship.
  const { system, disable } = b
  b.system = 0
  b.disable = false
  hit(b, ramDamage, 'p', true)
  b.system = system
  b.disable = disable
}
// One order, from whoever you left in charge of the room.
export function callOut(b: Battle) {
  if (!callReady(b) || outcome(b)) return
  const { id } = b.call, e = b.enemies[b.index]
  b.call.left--
  if (id === 0) {
    for (const d of b.deck.damage) Object.assign(d, { kind: '', remaining: 0 })
    b.hp = Math.min(b.full, b.hp + 20)
  }
  if (id === 1) b.shield = Math.min(b.cap, b.shield + Math.round(b.cap * 0.6))
  if (id === 2) b.doors = 10
  if (id === 3) b.rush = 10
  if (id === 4) b.clean = true
  if (id === 6) {
    e.shield = 0
    e.generator = Math.max(0, e.generator - 15)
  }
  if (id === 7) b.ghost = 4
  if (id === 8) for (const x of b.enemies) x.timer += 5
  if (id === 9) for (const x of b.enemies) {
    x.timer += 3
    if (heavy(x)) x.next = x.volleys + 3
  }
  if (id === 5) for (let n = 0; n < 2 && !outcome(b); n++) hit(b, b.kit.torpedo, 'p', true)
  b.event = calls[id].line + ' ' + calls[id].name + '.'
}
// The torpedo tubes face forward. Turning breaks the current battery lock.
export function turnShip(b: Battle) {
  if (b.boarding || outcome(b) || b.deck.damage[2].kind) return
  b.broadside = !b.broadside
  b.charge = 0
  b.event = b.broadside
    ? 'Broadside · +' + broadsideBonus + ' battery damage, and the belt armour stops ordinary volleys. Heavy salvos go straight through. Torpedo tubes and evasion offline.'
    : 'Bow forward · Torpedoes and evasion online.'
}
export function steer(b: Battle, helm: number) {
  if (!helms[helm] || !b.deck || b.boarding || outcome(b)) return
  b.helm = helm
}
export function fire(b: Battle) {
  if (b.broadside || !answering(b) || b.ammo <= 0 || b.cooldown > 0 || outcome(b)) return
  b.ammo--
  b.cooldown = b.kit.reload
  const extra = b.widow
  b.widow = 0
  hit(b, b.kit.torpedo + extra, 'p', true)
}
export function order(b: Battle, i: number, cmd: Order) {
  const ship = b.flight[i]
  if (!ship?.hp || b.boarding || outcome(b) || !orders.includes(cmd)) return
  ship.order = cmd
}

function escortVolley(b: Battle, dt: number) {
  for (const [i, ship] of b.flight.entries()) {
    if (!ship.hp || ship.order === 'Hold') continue
    ship.timer -= dt
    if (ship.timer > 0) continue
    const spec = classes[ship.model]
    ship.timer = spec.interval
    hit(b, ship.order === 'Attack' ? spec.damage : Math.ceil(spec.damage / 2), 'f' + i)
    if (b.paused || outcome(b)) break
  }
}

// A screen intercepts before the patrol. Attack ships draw every third
// otherwise unprotected salvo. Hold ships stay outside firing range.
function intercept(b: Battle, turn: number, patrol: boolean) {
  const screens = b.flight.filter((s) => s.hp && s.order === 'Screen')
  const available = screens.length
    ? screens
    : !patrol && turn % 3 === 2
      ? b.flight.filter((s) => s.hp && s.order === 'Attack')
      : []
  return available.length ? available[turn % available.length] : undefined
}

// Advance in short substeps so weapon clocks survive slow rendering.
export function step(b: Battle, seconds: number, random = Math.random) {
  if (b.paused || b.boarding || b.intrusion !== 'clear') return
  while (seconds > 0 && !b.paused && !outcome(b)) {
    const dt = Math.min(0.05, seconds)
    seconds -= dt
    b.elapsed += dt
    b.cooldown = Math.max(0, b.cooldown - dt)
    b.burn = Math.max(0, b.burn - dt)
    b.thrust = Math.max(0, b.thrust - dt)
    // Engines decide who chooses the distance.
    if (b.helm !== 1 && !b.deck.damage[2].kind) b.range = Math.min(1, Math.max(0, b.range + (b.helm - 1) * dt * (0.02 + 0.02 * b.power[2])))
    b.hp = Math.max(0, b.hp - maintain(b.deck, dt, b.kit.repairs))
    if (!b.hp) break
    b.doors = Math.max(0, b.doors - dt)
    b.ghost = Math.max(0, b.ghost - dt)
    b.rush = Math.max(0, b.rush - dt)
    b.charge += ((b.rush ? 2 : 1) * dt * b.power[0] * b.kit.speed) / (b.deck.damage[0].kind ? 14 : 7)
    if (b.charge >= 1) {
      b.charge -= 1
      const clean = b.clean
      b.clean = false
      hit(b, batteryDamage(b) * (clean ? 3 : 1), 'p')
    }
    if (outcome(b) || b.paused) break
    b.heat = Math.max(0, b.heat + (b.power[0] < 4 || b.cool ? -2 * dt : b.deck.damage[0].kind ? 0 : dt) / heatTime)
    if (b.heat >= 1) {
      b.heat = 0
      b.deck.damage[0] = { kind: 'Fire', remaining: 4 }
      b.event = 'Batteries overheated. Fire in Gunnery.'
    }
    b.allyTimer -= dt
    if (b.allyTimer <= 0) {
      b.allyTimer = 4.5
      b.allies.forEach((hp, i) => {
        if (hp > 0 && !b.paused && !outcome(b)) hit(b, 6, 'a' + i)
      })
    }
    if (b.paused || outcome(b)) break
    escortVolley(b, dt)
    if (b.paused || outcome(b)) break
    b.regen += dt
    if (b.regen >= 1) {
      b.regen--
      if (!b.deck.damage[1].kind) b.shield = Math.min(b.cap, b.shield + b.power[1])
      b.enemies.forEach((e) => {
        if (e.generator && e.hp) e.shield = Math.min(e.cap, e.shield + 1)
      })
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
    const alone = p?.state === 'covering'
    b.enemies.forEach((e, i) => {
      if (e.hp <= 0 || b.hp <= 0) return
      // A wreck on fire finishes itself, unless you’re trying to keep it.
      if (e.stage > 1 && !b.captureOnly && !(b.disable && i === b.index) && (e.burn += dt) >= 1.5) {
        e.burn = 0
        if (!--e.hp) {
          b.event = e.name + ' burned out.'
          if (i === b.index) advanceTarget(b)
          return
        }
      }
      const before = e.timer
      e.timer -= dt
      if (!e.gun && e.rearm > 0 && !(b.offered && i === b.index && b.disable)) {
        e.rearm -= dt
        if (e.rearm <= 0) {
          // Each patch is thicker than the last.
          e.gun = Math.min(34, 10 + 8 * e.silenced)
          // They come back angry.
          e.volleys = e.next = 2
          b.event = e.name + ' has a battery back online, and it’s loading heavy.'
        }
      }
      if (heavy(e) && before > lockTime && e.timer <= lockTime) {
        b.event = e.name + (doubling(b, e) ? ' has loaded two heavy salvos, one behind the other.' : ' is charging a heavy salvo.')
        if (b.lesson || b.warn) {
          b.lesson = false
          b.paused = true
          return
        }
      }
      if (e.timer > 0) return
      // The last one left has nothing to save her guns for.
      const cornered = b.act > 0 && b.enemies.length > 1 && b.enemies.filter((x) => x.hp > 0).length === 1
      e.timer = (volleyTime + i * 1.6) * (cornered ? 0.72 : 1)
      const big = heavy(e)
      e.volleys++
      // Three volleys apart, or two. You can’t burn clear of every one, so choose.
      const twice = doubling(b, e)
      if (big) e.paired = twice
      if (big) e.next = e.volleys + (twice ? 0 : b.erratic && random() < 0.5 ? 1 : 2)
      const candidates = b.allies.map((hp, i) => (hp > 0 ? i : -1)).filter((i) => i >= 0)
      const turn = b.turn++
      // They take it in turns, unless one of them has offered to take the big one.
      const shield = big && b.allies[b.screen] > 0 ? b.screen : undefined
      if (shield !== undefined) b.screen = -1
      const ally = shield ?? (turn % 2 === 0 && !big && !alone ? candidates[(turn / 2) % candidates.length] : undefined)
      const escort = alone ? undefined : intercept(b, turn, ally !== undefined)
      // A disabled battery cannot strike the shuttle. Point defense can still hit Vanguard.
      const damage = e.gun ? (big ? salvo(b, e) : Math.round(round(b, e) * bite(b))) : 5
      // Belt armour stops the ordinary rounds. It was never going to stop the big ones.
      const braced = b.broadside && !big ? belt : 1
      const piercing = e.model === 'machine' && !e.fired && e.gun > 0
      e.fired = true
      if (escort) {
        // They’re small, and quick on their feet.
        const loss = Math.max(1, Math.round((damage - classes[escort.model].armor) * 0.6))
        escort.hp = Math.max(0, escort.hp - loss)
        b.shots.push({ from: 'e' + i, to: 'f' + b.flight.indexOf(escort), kind: 'beam' })
        b.event =
          callSign(escort) +
          (escort.hp ? ' intercepted a volley. −' + loss + ' hull.' : ' disabled. Recovery beacon active.')
        return
      }
      const miss =
        ally === undefined && (b.ghost > 0 || !alone &&
        (b.burn > 0 || (!b.broadside &&
        !b.deck.damage[2].kind &&
        random() < 0.13 * (1.2 - 0.4 * b.range) * b.power[2] + (b.power[2] ? b.kit.evade : 0))))
      b.shots.push({
        heavy: big,
        from: 'e' + i,
        to: ally === undefined ? 'p' : 'a' + ally,
        shielded: ally === undefined && !miss && b.shield > 0,
        kind: miss ? 'miss' : 'beam',
      })
      if (miss) b.event = big ? 'Heavy salvo went wide. Good flying.' : 'Incoming volley evaded.'
      else if (ally !== undefined) {
        b.allies[ally] = Math.max(0, b.allies[ally] - damage)
        b.event = (b.allyModel === 'escort' ? escortName(b, ally) : 'Ally ' + (ally + 1)) + ' took ' + damage + '.' + (b.allies[ally] ? '' : ' She’s gone.')
      } else {
        const force = Math.round(damage * braced * (b.doors ? 0.5 : 1))
        const absorbed = Math.min(big && e.model === 'alien' ? 0 : Math.max(0, force - (piercing ? 6 : 0)), b.shield)
        b.shield -= absorbed
        b.hp = Math.max(0, b.hp - force + absorbed)
        b.event = e.name + (e.gun ? (big ? ' landed a heavy salvo. −' : ' struck Vanguard for ') : ' point defense hit for ') + force + '.'
        if (absorbed < force && b.hp) b.event += ' ' + strike(b.deck)
      }
    })
    if (b.pod && b.elapsed >= 3 - 1e-8 && b.hp > 0) {
      b.pod = false
      b.paused = true
      b.intrusion = 'alert'
      b.event = 'Boarders in the hangar.'
    }
  }
}
