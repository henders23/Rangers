import { bonuses, hasBoarders, boardingCost, type DefenseResult } from './command.ts'
import { forces } from './war.ts'
import { support } from './frontier.ts'
import { classes, deployed, callSign } from './fleet.ts'
import { engineering, maintain, strike } from './engineering.ts'
import { maxHull, maxShield, type Campaign, type Mission, type Ship } from './campaign.ts'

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
export const patrolNames = ['Second Shift', 'Cold Comfort', 'Long Memory', 'Fair Warning']
function target(model: Ship, scale: number): Vessel {
  const hp = Math.round((model === 'machine' ? 85 : 70) * scale)
  return {
    model,
    name: enemyNames[model],
    hp,
    max: hp,
    shield: 24,
    cap: 24,
    gun: 20,
    generator: 16,
    timer: 3,
    captured: false,
    fired: false,
    volleys: 0,
    rearm: 0,
    silenced: 0,
    next: 2,
  }
}
export function engage(g: Campaign, m: Mission) {
  const kit = bonuses(g.command)
  if (g.survey.tech[2]) kit.reload--
  const escorts = support(g, m)
  const allyModel: Ship = m.side === undefined ? 'escort' : forces[m.side].model
  const scale = m.id === 'echo' ? 1.6 : m.id === 'dawn' ? 1.9 : m.story >= 6 ? 1.6 : m.id === 'seal' ? 1.25 : 1
  const armour = g.hard ? 1.25 : 1
  return {
    kit,
    pod: hasBoarders(m),
    intrusion: 'clear' as 'clear' | 'alert' | 'defending',
    defense: undefined as DefenseResult | undefined,
    enemies: m.enemies.map((model, i) => ({
      ...target(model, armour * (m.side === undefined ? scale : i ? 0.55 : 0.9)),
      shield: 24 - kit.drain,
      timer: 3 + i * 1.5,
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
    allies: Array.from({ length: escorts }, () => 42),
    hp: g.hull,
    full: maxHull(g),
    shield: maxShield(g),
    cap: maxShield(g),
    power: [3, 2, 1],
    supply: 6,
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
    charge: 0,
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
export const batteryDamage = (b: Battle) => b.kit.damage + b.bonus + (b.broadside ? 4 : 0)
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
// A live hull can be boarded as soon as its guns and shield field go down.
export function canBoard(b: Battle) {
  const e = b.enemies[b.index]
  return b.intrusion === 'clear' && !b.deployed && b.hp > 0 && e.hp > 0 && !e.gun && !e.shield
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
function advanceTarget(b: Battle) {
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
    }
  }
  e.hp = Math.max(0, e.hp - damage)
  if (!e.hp) {
    msg = e.name + ' destroyed.'
    advanceTarget(b)
  }
  b.event = msg
  offer(b)
}
// Every third volley is a heavy one, and it announces itself.
export const lockTime = 1.7
export const rearmTime = 11
export const heatTime = 14
export const heavy = (e: Vessel) => e.hp > 0 && e.gun > 0 && e.volleys >= e.next
export const locking = (b: Battle) => b.enemies.findIndex((e) => heavy(e) && e.timer <= lockTime)
export function evade(b: Battle) {
  if (b.paused || b.broadside || b.boarding || b.thrust > 0 || b.deck.damage[2].kind || outcome(b)) return
  b.burn = 1.8
  b.thrust = 9
  b.charge = 0
  b.event = 'Burning hard. Your batteries lost their lock.'
}
// The torpedo tubes face forward. Turning breaks the current battery lock.
export function turnShip(b: Battle) {
  if (b.boarding || outcome(b) || b.deck.damage[2].kind) return
  b.broadside = !b.broadside
  b.charge = 0
  b.event = b.broadside
    ? 'Broadside · +4 battery damage. Torpedo tubes and evasion offline.'
    : 'Bow forward · Torpedoes and evasion online.'
}
export function fire(b: Battle) {
  if (b.broadside || b.boarding || b.paused || b.ammo <= 0 || b.cooldown > 0 || outcome(b)) return
  b.ammo--
  b.cooldown = b.kit.reload
  hit(b, b.kit.torpedo, 'p', true)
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
    b.hp = Math.max(0, b.hp - maintain(b.deck, dt, b.kit.repairs))
    if (!b.hp) break
    b.charge += (dt * b.power[0] * b.kit.speed) / (b.deck.damage[0].kind ? 12 : 6)
    if (b.charge >= 1) {
      b.charge -= 1
      hit(b, batteryDamage(b), 'p')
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
      b.allyTimer = 3.5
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
    b.enemies.forEach((e, i) => {
      if (e.hp <= 0 || b.hp <= 0) return
      const before = e.timer
      e.timer -= dt
      if (!e.gun && e.rearm > 0 && !(b.offered && i === b.index && b.disable)) {
        e.rearm -= dt
        if (e.rearm <= 0) {
          // Each patch is thicker than the last.
          e.gun = Math.min(28, 8 + 7 * e.silenced)
          // They come back angry.
          e.volleys = e.next = 2
          b.event = e.name + ' has a battery back online, and it’s loading heavy.'
        }
      }
      if (heavy(e) && before > lockTime && e.timer <= lockTime) {
        b.event = e.name + ' is charging a heavy salvo.'
        if (b.lesson) {
          b.lesson = false
          b.paused = true
          return
        }
      }
      if (e.timer > 0) return
      e.timer = 3.3 + i * 0.3
      const big = heavy(e)
      e.volleys++
      // Three volleys apart, or two. You can’t burn clear of every one, so choose.
      if (big) e.next = e.volleys + (b.erratic && random() < 0.5 ? 1 : 2)
      const candidates = b.allies.map((hp, i) => (hp > 0 ? i : -1)).filter((i) => i >= 0)
      const turn = b.turn++
      const ally = turn % 2 === 0 && !big ? candidates[0] : undefined
      const escort = intercept(b, turn, ally !== undefined)
      // A disabled battery cannot strike the shuttle. Point defense can still hit Vanguard.
      const damage = e.gun ? Math.round((e.model === 'machine' ? 16 : 13) * (big ? 2 : 1)) : 5
      const piercing = e.model === 'machine' && !e.fired && e.gun > 0
      e.fired = true
      if (escort) {
        const loss = Math.max(1, damage - classes[escort.model].armor)
        escort.hp = Math.max(0, escort.hp - loss)
        b.shots.push({ from: 'e' + i, to: 'f' + b.flight.indexOf(escort), kind: 'beam' })
        b.event =
          callSign(escort) +
          (escort.hp ? ' intercepted a volley. −' + loss + ' hull.' : ' disabled. Recovery beacon active.')
        return
      }
      const miss =
        ally === undefined &&
        (b.burn > 0 || (!b.broadside &&
        !b.deck.damage[2].kind &&
        random() < 0.13 * b.power[2] + (b.power[2] ? b.kit.evade : 0)))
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
        b.event = 'Ally ' + (ally + 1) + ' took ' + damage + '.'
      } else {
        const absorbed = Math.min(big && e.model === 'alien' ? 0 : damage - (piercing ? 6 : 0), b.shield)
        b.shield -= absorbed
        b.hp = Math.max(0, b.hp - damage + absorbed)
        b.event = e.name + (e.gun ? (big ? ' landed a heavy salvo. −' : ' struck Vanguard for ') : ' point defense hit for ') + damage + '.'
        if (absorbed < damage && b.hp) b.event += ' ' + strike(b.deck)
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
