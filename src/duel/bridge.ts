import { arrivalTime, installation, prime, quietAt } from './cinema.ts'
import { counters, readout } from './doctrine.ts'
import { threat } from './telemetry.ts'
import { arrange, critical, evacuation, list, moved } from './battlefield.ts'
import { atRest, inertia, impactClock, splitAt, wreckDuration } from './weight.ts'
import './fonts.css'
import styles from './comic.css?inline'
import fight from './fight.css?inline'
import markup from './bridge.html?raw'
import * as mixer from '../audio.ts'
import { impact, tracer as drawShot } from './ordnance.ts'
import { mark, type Scar } from './hull.ts'
import { ending } from '../aims.ts'
import { jammed } from '../rust.ts'
import { block, gunOf, gunSpec, railPower, railSeconds, mendingOurs, outcome, type Battle } from '../battle.ts'
import { afloat, kestrel } from '../wing.ts'
import { backdrop } from './backdrop.ts'
import { starStage, underStar } from './starlight.ts'
import { hidden, lit } from '../star.ts'
import { damageLayer } from './damage.ts'
import { explosions } from './explosions.ts'
import { profile } from './models.ts'
import { drawing } from './art.ts'
import { pictures, type Look } from './pictures.ts'
import {
  advance,
  arsenal,
  boost,
  boostText,
  detail,
  fire,
  flightTime,
  onClock,
  pace,
  gunPower,
  power,
  toggleLock,
  newDuel,
  online,
  ready,
  reserve,
  systems,
  stations,
  type System,
  type Duel,
  type Event,
} from './combat.ts'

type CampaignBridge = {
  b: Battle
  command: (id: string) => void
  plates: Scar[]
  light: boolean
  still: boolean
  cinematic: boolean
  sound: () => boolean
  play: typeof mixer.ordnance
  name: (index: number) => string
  orders: () => string
  info: () => string
  leave: string
  complete: () => void
}
export function mountBridge(host: HTMLElement, control?: CampaignBridge, look?: Look) {
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<style>' + styles + (control ? fight : '') + '</style>' + markup
  const b = control?.b
  const grit = host.classList.contains('grit'), points = grit ? block : 1
  const foe = look ? pictures[look].name : 'Harrower'
  const el = (id: string) => root.getElementById(id)!
  const button = (id: string) => el(id) as HTMLButtonElement
  const game = el('battle')
  const overlays = el('overlay')
  // Beside the pulsar the whole page is drawn another way.
  const stage = b?.star && starStage(el('hulls') as HTMLCanvasElement, b.star)
  const page = stage ?? backdrop(el('hulls') as HTMLCanvasElement)
  const still = control?.still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const cinematic = !still && (control?.cinematic ?? true)
  const clock = impactClock()
  const motion = inertia()
  const seen = new Set<number>()
  let entry = -1
  let rescue = false
  let cue = 0
  function combatDelta(seconds: number) {
    return clock.advance(seconds, b?.paused ?? duel.paused)
  }
  let shifts = atRest()
  let angles = [0, 0]
  let sockets: (typeof shifts)[] = [[], []]
  const evacuate = evacuation()
  function animate(finish = 0) {
    const ages = still ? [] : [
      evacuate(duel.us, duel.us, duel.time),
      evacuate(b?.enemies[current] ?? duel.them, duel.them, duel.time),
    ]
    damage?.animate(duel, shifts, angles, sockets, ages, still, finish)
  }
  function position(side: number, x: number, y: number) {
    return moved(side, x, y, shifts[side], angles[side])
  }
  const scars = el('scars') as HTMLCanvasElement
  // Scars are composited with their hull so the plate and the wound recoil together.
  scars.hidden = true
  function moveShips() {
    if (still) return
    const next = motion.sample(duel.time + finishTime * pace)
    if (next.every(([x,y], i) => x === shifts[i][0] && y === shifts[i][1])) return
    shifts = next
    redrawPins()
    compose()
  }
  function compose() {
    const lost = game.classList.contains('ending') ? Number(game.dataset.lost) : -1
    stage?.aim(b!.enemies[0].timer, b!.hp)
    const dim = still ? 0 : Math.min(5, Math.floor(finishTime / splitAt * 6)) * 0.08
    page.draw([duel.us.shields, duel.them.shields], shifts, angles, still ? 0 : duel.time, scars, lost, game.classList.contains('shattered'), dim, entry)
  }
  const tracer = (el('tracer') as HTMLCanvasElement).getContext('2d')!
  // Which of your ships you're looking at. Kestrel 9, unless you've swung round to see how a friend's doing.
  let watching = kestrel
  let duel = b?.battery?.d ?? newDuel(),
    help = false,
    loaded = false,
    sound = true

  let finishTime = 0
  let blasts: ReturnType<typeof explosions> | undefined
  let damage: ReturnType<typeof damageLayer> | undefined
  const icons: Record<string, string> = {
    play: 'M6 4L19 12 6 20Z',
    pause: 'M8 4V20M16 4V20',
    sound: 'M4 9H8L14 4V20L8 15H4ZM17 8Q22 12 17 16M20 4Q27 12 20 20',
    mute: 'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M16 15L22 9',
    shield: 'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z',
    lock: 'M6 10V8a6 6 0 0 1 12 0v2M4 10H20V22H4ZM12 14V18',
    aim: 'M12 0V7M12 17V24M0 12H7M17 12H24M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0',
    bolt: 'M13 1L4 14H11L10 23L20 10H13Z',
  }
  const icon = (k: string) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[k] + '"/></svg>'
  const hint = (title: string, text: string) => '<strong>' + title + '</strong>' + text
  let current = -1,
    closing = false,
    disposed = false,
    dirty = true
  const enemyScars = b?.enemies.map((): Scar[] => [])
  if (control) {
    game.classList.add('campaign')
    // How she's doing goes next to her, and leaving goes in the menu.
    game.append(root.querySelector('.gauges')!)
    el('help').textContent = 'Menu'
    el('help').setAttribute('aria-label', 'Menu')
    el('pause').insertAdjacentHTML('beforebegin', '<div id="orders"></div>')
    el('orders').onclick = (e) => {
      const node = (e.target as Element).closest<HTMLButtonElement>('[data-act]')
      if (node && !node.disabled && !closing) control.command(node.dataset.act!)
    }
  }
  let scale = 1
  function fit() {
    scale = Math.min((host.clientWidth || innerWidth) / 1280, (host.clientHeight || innerHeight) / 720)
    if (loaded) compose()
    game.style.transform = 'translate(-50%,-50%) scale(' + scale + ')'
  }
  fit()
  window.addEventListener('resize', fit)

  // Fixed label rails with projected subsystem hardpoints.
  const tags = [
    [
      [342, 146],
      [503, 304],
      [125, 402],
      // High enough that what's written under it clears the bar above the guns.
      [289, 460],
    ],
    [
      [882, 54],
      [1140, 248],
      [700, 222],
      [843, 395],
    ],
  ]
  // The same rails for two ships head on.
  const headOnTags = [
    [
      [192, 216],
      [318, 172],
      [66, 330],
      [372, 500],
    ],
    [
      [858, 96],
      [668, 286],
      [1204, 372],
      [1052, 470],
    ],
  ]
  function setRails(headOn: boolean) {
    pins.forEach((labels, side) => labels.forEach((pin, i) => {
      ;[pin.x, pin.y] = (headOn ? headOnTags : tags)[side][i]
      pin.node.style.left = pin.x + 'px'
      pin.node.style.top = pin.y + 'px'
    }))
  }
  const pins = tags.map((labels, side) =>
    labels.map(([x, y], index) => {
      const k = systems[index]
      const key = side + '-' + k
      el('pins').insertAdjacentHTML(
        'beforeend',
        '<button class="pin" id="pin' +
          key +
          '" data-side="' +
          side +
          '" style="left:' +
          x +
          'px;top:' +
          y +
          'px">' +
          k +
          '<span class="hp"></span><small></small></button>',
      )
      el('lines').insertAdjacentHTML('beforeend', '<g id="line' + key + '"><path/><circle r="4"/><path class="cross"/></g>')
      const node = button('pin' + key)
      node.setAttribute('aria-label', (side ? 'Target enemy ' : 'Assign reserve and repairs to ') + k)
      node.onclick = () => {
        if (watching !== kestrel) return
        if (control) return control.command((side ? 'hitRoom:' : 'room:') + stations.indexOf(k))
        if (side) duel.target = k
        else duel.priority = duel.priority === k ? null : k
        paint()
        clearTimeout(timer)
        el('tip').hidden = true
        click()
      }
      return { node, line: el('line' + key), x, y, point: [x, y] }
    }),
  )
  function redrawPins() {
    pins.forEach((labels, side) => labels.forEach(({ point }, i) => place(side, systems[i], point[0], point[1])))
  }
  function place(side: number, k: System, x: number, y: number) {
    const pin = pins[side][systems.indexOf(k)]
    pin.point = [x, y]
    ;[x,y] = position(side, x, y)
    // Leave the torn plate visible instead of covering its centre with the pin.
    const setback = damage?.hasScar(side, k) ? 16 : 0
    const length = Math.max(1, Math.hypot(x - pin.x, y - pin.y))
    x += ((pin.x - x) * setback) / length
    y += ((pin.y - y) * setback) / length
    const a = pin.line.children
    a[0].setAttribute('d', 'M' + pin.x + ' ' + pin.y + 'L' + x + ' ' + y)
    a[1].setAttribute('cx', String(x))
    a[1].setAttribute('cy', String(y))
    a[2].setAttribute('transform', 'translate(' + x + ' ' + y + ')')
    a[2].setAttribute('d', 'M-6 -14H-14V-6 M6 -14H14V-6 M14 6V14H6 M-6 14H-14V6')
  }
  const loadout = (b?.firstFlight ? arsenal.slice(0, 1) : arsenal).map((w, i) => {
    if (!b) return { ...w, seconds: Math.round(10 * onClock(w.seconds)) / 10 }
    const speed = (b.speed * b.power[0]) / 2
    const gun = gunSpec(b, i), { name } = gun
    const seconds = i === 0 ? railSeconds(b) : i === 2 ? b.kit.reload : gun.seconds
    const tip =
      i === 0
        ? name + ' · ' + railPower(b) * points + ' hull or 2 shield cells.'
        : i === 2
          ? 'Bypasses shields. ' + b.kit.torpedo * points + (gun.damage > 2 ? ' hull, and one hit knocks out the system.' : ' hull and 2 system damage.') + ' Ammunition is limited.'
          : i === 1
            ? 'Strips up to ' + gun.shield + ' shield cells or deals ' + gun.hull * points + ' hull damage.'
            : 'Disables the target for ' + onClock(5 + gun.jam) + ' seconds through shields. ' + (gunOf(b, 3) === 14 ? 'Drains 2 cells and gives you one.' : 'Drains 2 cells.')
    return { ...w, name, tip, seconds: Math.round((10 * onClock(seconds)) / speed) / 10 }
  })
  const weapons = loadout.map((w, i) => {
    const node = document.createElement('article')
    node.className = 'weapon'
    node.innerHTML = `<header><em>${i + 1}</em><strong>${w.name}</strong><small></small></header>
    <div class="display">${drawing(i, b?.fittings.mounts[i])}<div class="supply"><output></output><span class="pips"></span></div></div>
    <div class="charge"><i></i></div>
    <footer><button class="fire">Fire</button><button class="auto">${icon('lock')}<span>Lock fire</span></button></footer>`
    const manual = node.querySelector<HTMLButtonElement>('.fire')!
    const auto = node.querySelector<HTMLButtonElement>('.auto')!
    manual.setAttribute('aria-label', 'Fire ' + w.name)
    auto.setAttribute('aria-label', 'Lock fire ' + w.name)
    manual.onclick = () => shoot(i)
    auto.onclick = () => {
      if (!loaded || help || duel.result) return
      if (control) return control.command('lockGun:' + i)
      toggleLock(duel, i)
      click()
      paint()
    }
    node.querySelector('header')!.dataset.tip = hint(w.name + ' · ' + w.seconds + 's', w.tip)
    el('guns').append(node)
    return { node, manual, auto }
  })
  const guide = b?.firstFlight ? document.createElement('aside') : null
  if (guide) {
    guide.className = 'flightGuide'
    guide.setAttribute('aria-live', 'polite')
    el('guns').append(guide)
    for (const side of [0, 1]) {
      button('pin' + side + '-Shields').hidden = true
      el('line' + side + '-Shields').style.display = 'none'
    }
  }
  function teachFlight(d: Duel) {
    if (!guide) return
    const lock = d.locks[0]
    const damaged = !online(d.us, 'Weapons')
    const aim = !damaged && !lock && !d.fired && d.target !== 'Reactor'
    const fire = !lock && !aim && ready(d, 0)
    button('pin1-Reactor').classList.toggle('coached', aim)
    weapons[0].manual.classList.toggle('coached', fire)
    button('pin0-Weapons').classList.toggle('coached', damaged && d.priority !== 'Weapons')
    weapons[0].auto.classList.toggle('coached', !damaged && !lock && !aim && !fire)
    const tip = damaged ? 'Our gun is offline. Select <b>Weapons</b> on Kestrel 9 to prioritise repairs.'
      : aim ? 'Click the highlighted <b>Reactor</b> on the raider. One hit lets us fly past faster.'
      : lock ? 'The railgun fires at <b>' + lock + '</b> whenever it charges. Click the lock again to stop.'
      : fire ? 'Click <b>Fire</b> to shoot at ' + d.target + '. Neither ship has shields, so every hit damages the hull.'
      : 'The bar shows our railgun charging. Click <b>Lock fire</b> to keep firing at ' + d.target + '.'
    const clock = d.paused && d.started ? 'Click Resume when you’re ready.' : 'Pause any time to give orders.'
    set(guide, '<strong>Flight school · Reach the station or destroy the raider</strong><span>' + tip + '</span><small>' + clock + ' Select our Weapons to charge faster.</small>')
  }
  function set(node: Element, html: string) {
    if (node.getAttribute('data-last') === html) return
    node.innerHTML = html
    node.setAttribute('data-last', html)
  }
  const cells = (n: number, filled: number, accent = '') =>
    Array.from(
      { length: n },
      (_, i) => '<i class="' + (i < filled ? 'on ' + (i >= 12 && accent === 'power' ? 'over' : accent) : '') + '"></i>',
    ).join('')
  function bar(id: string, current: number, max: number, n: number, accent = '') {
    set(el(id), cells(n, max ? Math.ceil((n * current) / max) : 0, accent))
    el(id).setAttribute('aria-label', current + ' of ' + max)
    const unit = id.includes('Hull') ? points : 1
    el(id).dataset.tip = hint(id.includes('Hull') ? 'Hull integrity' : 'Shield strength', current * unit + ' / ' + max * unit)
  }
  function hintFor(side: number, k: System) {
    const s = side ? duel.them : duel.us
    const p = s.parts[k]
    if (b && watching !== kestrel) return hint(k + ' · ' + p.hp + '/3', detail[k])
    if (b) {
      const i = stations.indexOf(k)
      const enemy = b.enemies[current]
      const r = enemy.rooms[i]
      const top = (side ? 'Target ' : 'Manage ') + k
      if (side)
        return hint(
          top + ' · ' + r.hp + '/' + r.max,
          [
            enemy.braced
              ? 'Armoured for ' + Math.ceil(onClock(enemy.braced)) + 's. Target another system.'
              : 'Knock out weapons to cancel a heavy salvo.',
            'Disable the generator to collapse the field and stop regeneration.',
            'A breached reactor burns through the hull and slows enemy fire.',
            'Disable the bridge to slow reloads and repairs.',
          ][i] + '<br>Click to aim. Existing locks stay on target.',
        )
      const damaged = b.deck.damage[i].kind
      const repair = !damaged ? '' : b.deck.teams.includes(i) ? ' · Repairing' : ' · Click to send a crew'
      return hint(
        top + repair,
        [
          detail.Weapons,
          detail.Shields,
          'Controls power and thrusters. Damage impairs evasion.',
          'Controls targeting and the hangar. Damage stops missile loading.',
        ][i] +
          '<br>' +
          (k === 'Bridge' ? 'Improves evasion against ordinary rounds' : boostText[k]) +
          '.',
      )
    }
    return hint(
      (side ? 'Target ' : 'Manage ') + k + ' · ' + p.hp + '/3',
      detail[k] +
        '<br>' +
        (side
          ? 'Click to lock this system.'
          : (duel.priority === k ? 'Click to release priority.' : 'Click to direct repairs and reserve power.') +
            '<br>' +
            boostText[k] +
            '.'),
    )
  }
  const ours = () => (watching === kestrel ? 'Kestrel 9' : b!.wing[watching].name)
  let shown = ''
  let messageUntil = 0
  function paint() {
    const d = duel
    teachFlight(d)
    if (!still) {
      const next = [d.us,d.them].map((ship,side) => list(ship, side, d.time))
      if (next.some((r,i) => r !== angles[i])) {
        angles = next
        if (loaded) redrawPins()
      }
    }
    compose()
    game.classList.toggle('running', !d.paused && !d.result && !help)
    game.classList.toggle('critical', critical(d.us))
    el('alert').hidden = !critical(d.us)
    bar('ourHull', d.us.hull, d.us.max, 10, critical(d.us) ? 'bad' : d.us.hull * 2 <= d.us.max ? 'warn' : '')
    // A friend's duel has nothing to do with the state of Kestrel 9.
    const own = watching === kestrel ? b : undefined
    bar('ourShield', d.us.shields, own?.cap ?? 4, own?.cap ?? 4)
    bar('enemyHull', d.them.hull, d.them.max, 10)
    const capacity = own?.enemies[current]?.cap ?? 4
    bar('enemyShield', d.them.shields, capacity, capacity)
    const next = threat(d, own)
    const heavy = !!next?.heavy
    const plan = own?.enemies[current]?.plan ?? d.plan
    const badge = el('doctrine')
    badge.hidden = !plan || !!stage
    if (plan && !stage) {
      const state = readout(plan, d.them.hull/d.them.max, online(d.them,'Bridge'), online(d.them,'Reactor'), heavy)
      set(badge, '<b>' + plan.role + '</b><span>' + state + '</span>')
      badge.dataset.tip = hint(plan.role, counters[plan.role])
    }
    const charge = next?.charge ?? 0
    const status = next?.evading ? 'Evading' : next?.source ? 'Heavy (offscreen)' : heavy ? 'Heavy salvo' : 'Charging'
    const label = next ? status + ' → ' + next.target : 'Weapons offline'
    if (el('salvo').textContent !== label) el('salvo').textContent = label
    const eta = next ? heavy ? (Math.ceil(next.seconds * 10)/10).toFixed(1) + 's' : Math.floor(charge*100) + '%' : ''
    if (el('eta').textContent !== eta) el('eta').textContent = eta
    game.classList.toggle('heavy', heavy)
    el('warning').style.setProperty('--charge', String(charge))
    el('threat').dataset.tip = next ? hint(next.source || 'Enemy weapons', label + ' · Impact in ' + Math.ceil(next.seconds) + 's.') : 'Weapons offline'
    const watts = power(d)
    // The workshop counts the hull in points, so the new campaign does too.
    set(el('hullValue'), d.us.hull * points + '/' + d.us.max * points)
    set(el('shieldValue'), own?.cap === 0 ? 'Offline' : d.us.shields + '/' + (own?.cap ?? 4))
    set(el('watts'), watts + '/16')
    set(el('meter'), cells(16, watts, 'power'))
    el('meter').dataset.tip = hint(
      'Reactor · ' + watts + '/16',
      !reserve(d)
        ? 'Repair the reactor to recover reserve power.'
        : d.priority
          ? 'Reserve routed to ' + d.priority + '.'
          : 'Select a friendly system to route 4 reserve power and prioritise repairs.',
    )
    set(el('lock'), grit ? ours() : icon('aim') + 'Target <strong>Enemy ' + d.target + '</strong>')
    set(el('message'), shown)
    if (b?.star) paintDark(b.star)
    if (control && b) {
      sound = control.sound()
      if (!root.querySelector('#orders button:active')) {
        const orderFocus = (root.activeElement as HTMLElement | null)?.dataset.act
        set(el('orders'), control.orders())
        if (orderFocus)
          el('orders')
            .querySelector<HTMLElement>('[data-act="' + CSS.escape(orderFocus) + '"]')
            ?.focus({ preventScroll: true })
      }
      el('orders').classList.toggle('held', d.paused)
    }
    for (const side of [0, 1]) {
      const s = side ? d.them : d.us
      pins[side].forEach(({ node, line }, i) => {
        const k = systems[i],
          p = s.parts[k]
        const focus = side ? d.target === k : d.priority === k
        const down = !online(s, k)
        const danger = !side && next?.direct && (heavy || charge > 0.64) && next.target === k
        const nextClass =
          'pin' +
          (node.classList.contains('coached') ? ' coached' : '') +
          (focus ? (side ? ' locked' : ' boosted') : '') +
          (down ? ' down' : '') +
          (danger ? ' incoming' : '')
        if (node.className !== nextClass) node.className = nextClass
        if (node.getAttribute('aria-pressed') !== String(focus)) node.setAttribute('aria-pressed', String(focus))
        set(node.querySelector('.hp')!, cells(3, p.hp))
        const mend = !side && own ? mendingOurs(own, k) : ''
        set(
          node.querySelector('small')!,
          down && mend ? 'Offline · ' + mend : mend ? mend
          : p.jam > 0
            ? 'Ion ' + Math.ceil(onClock(p.jam)) + 's'
            : down
              ? 'Offline'
              : danger
                ? 'Incoming'
                : !side && focus
                  ? boost(d, k)
                    ? '+4 PWR'
                    : 'Repair'
                  : p.hp < 3
                    ? 'Repair ' + Math.floor((p.repair / 9) * 100) + '%'
                    : '',
        )
        line.style.setProperty('--pin', danger ? '#ff705c' : focus ? (side ? '#ffc057' : '#95eeff') : '#f8f2dd')
        const visible = focus || danger ? 'visible' : 'hidden'
        if (line.children[2].getAttribute('visibility') !== visible) line.children[2].setAttribute('visibility', visible)
        node.dataset.tip = hintFor(side, k)
      })
    }
    weapons.forEach(({ node, manual, auto }, i) => {
      const w = loadout[i],
        pct = Math.floor(d.charges[i] * 100),
        empty = i === 2 && !d.ammo
      const live = ready(d, i),
        lock = d.locks[i]
      // The feed's stuck. The same button gives it a kick.
      const stuck = i === 0 && !!own && jammed(own)
      node.classList.toggle('jammed', stuck)
      set(manual, stuck ? 'Kick it' : 'Fire')
      node.classList.toggle('loaded', live && !stuck)
      node.classList.toggle('locked', !!lock)
      node.querySelector<HTMLElement>('.charge i')!.style.transform = 'scaleX(' + (empty ? 0 : d.charges[i]) + ')'
      set(
        node.querySelector('small')!,
        stuck
          ? 'Jammed'
          : empty
          ? 'Empty'
          : !online(d.us, 'Weapons')
            ? own && mendingOurs(own, 'Weapons').startsWith('Fixing') ? 'Fixing' : 'Offline'
            : (live ? 'Ready' : pct + '%') + (i === 2 ? ' ×' + d.ammo : ''),
      )
      const supply = node.querySelector<HTMLElement>('.supply')!
      set(supply.querySelector('output')!, icon('bolt') + 'Power')
      set(supply.querySelector('.pips')!, cells(4, gunPower(d)))
      // Three's normal. It's only worth a look when it's more or less than that.
      node.classList.toggle('odd', ![0, 3].includes(gunPower(d)))
      supply.dataset.tip = hint(
        'Gun power · ' + gunPower(d) + '/4',
        'Select Weapons to charge faster. The long bar shows charge.',
      )
      manual.disabled = !(live || stuck) || !loaded
      manual.dataset.tip = stuck ? hint('Kick it · ' + (i + 1), 'The feed’s jammed. A kick clears it faster. Munoz will get to it if you don’t.') : hint('Fire · ' + (i + 1), (stage ? 'Only hits while the star’s flashing.' : w.tip) + '<br>Single shot at enemy ' + d.target.toLowerCase() + '.')
      auto.disabled = empty || !loaded || !!d.result
      auto.setAttribute('aria-pressed', String(!!lock))
      const host = own?.battery?.hosts[i]
      set(
        auto.querySelector('span')!,
        lock ? (host !== undefined && host !== current ? host + 1 + ' · ' : '') + lock : 'Lock fire',
      )
      auto.dataset.tip = hint(
        'Lock fire · Shift + ' + (i + 1),
        lock
          ? 'Firing at ' + lock.toLowerCase() + '. Click to stop.'
          : 'Repeat fire at ' + d.target.toLowerCase() + ' whenever ready. Click again to stop.',
      )
    })
    set(el('pause'), icon(d.paused ? 'play' : 'pause') + (d.paused ? (d.started ? 'Resume' : 'Engage') : 'Pause'))
    // No tip: it would sit on top of the shields, and what's wrong with them.
    set(el('sound'), icon(sound ? 'sound' : 'mute'))
    el('sound').dataset.tip = hint('Sound effects', sound ? 'Mute audio.' : 'Enable audio.')
    el('help').dataset.tip = hint(
      control ? 'Menu · ?' : 'How to play · ?',
      control ? 'How to fight, and how to leave.' : 'Open the combat guide or restart.',
    )
    button('help').disabled = button('pause').disabled = !!d.result
    if (d.result) {
      set(el('threat'), d.result === 'Victory' ? 'Signal lost' : 'Engagement ended')
      set(el('message'), '')
    }
  }
  // Everything's off, so there's one thing to press and one thing to watch.
  const dark = stage && control ? document.createElement('div') : undefined
  if (dark) {
    dark.id = 'quiet'
    dark.innerHTML = '<button data-act="engines"></button><div><b>Noise</b><i><u></u></i><span></span></div>'
    const kettle = document.createElement('button')
    kettle.id = 'kettle'
    kettle.dataset.act = 'kettle'
    kettle.textContent = 'Kettle!'
    const beat = document.createElement('strong')
    beat.id = 'beat'
    game.append(dark, kettle, beat)
    for (const node of [dark, kettle]) node.onclick = (e) => {
      const id = (e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act
      if (id && !closing) control!.command(id)
    }
  }
  function paintDark(s: NonNullable<Battle['star']>) {
    const off = hidden(s) && !game.classList.contains('ending')
    game.classList.add('beside')
    game.classList.toggle('dark', off)
    root.host.closest('.encounter')?.classList.toggle('hiding', off)
    game.classList.toggle('lit', lit(s))
    if (!dark) return
    // The only clock that matters, next to the thing that's keeping it.
    const beat = el('beat'), [x, y] = underStar(s)
    beat.classList.toggle('now', lit(s))
    beat.style.left = x + 'px'
    beat.style.top = y + 'px'
    set(beat, s.state === 'away' || s.state === 'gone' ? '' : lit(s) ? off ? 'Make a noise!' : 'Fire!' : 'Flash in ' + Math.max(1, Math.ceil(onClock(s.next))) + 's')
    el('kettle').hidden = !off || s.kettle !== 'whistling'
    if (!off) return
    const node = dark.querySelector('button')!, found = s.state === 'found', over = s.state === 'away' || s.state === 'gone'
    set(node, over ? 'Engines running' : s.burn ? 'Stop engines' : 'Run engines')
    node.disabled = over
    node.setAttribute('aria-pressed', String(s.burn || over))
    node.classList.toggle('now', !s.burn && !over && (lit(s) || found))
    dark.classList.toggle('loud', s.noise > 0.6)
    dark.querySelector<HTMLElement>('u')!.style.transform = 'scaleX(' + s.noise + ')'
    set(dark.querySelector('span')!, s.state === 'gone' ? 'It’s gone' : over ? 'Here it comes' : found ? 'It’s found us' : lit(s) ? 'It can’t hear anything' : s.noise > 0.6 ? 'It’s turning round' : s.noise > 0.25 ? 'It’s listening' : 'It can’t hear us')
  }
  function click() {
    if (!sound || control) return
    mixer.unlock(mixer.shipEffects)
    mixer.play('click', { gain: 0.43 })
  }
  // Arrival plays under the planning UI. It never takes control away or
  // spends any simulation time. A new contact gets one entrance per battle.
  function stopEntry() {
    if (entry < 0) return
    cancelAnimationFrame(cue)
    window.removeEventListener('keydown', stopEntry, true)
    entry = -1
    game.classList.remove('arriving')
    compose()
    animate()
  }
  function enter() {
    if (!cinematic || seen.has(current) || watching !== kestrel || !duel.paused || duel.started) return
    seen.add(current)
    if (stage || installation(b?.enemies[current]?.look ?? look)) return
    let start = 0
    game.classList.add('arriving')
    window.addEventListener('keydown', stopEntry, { once: true, capture: true })
    if (sound) mixer.play('transit', { gain:0.34, rate:0.85, pan:0.46 })
    const vents = (el('vents') as HTMLCanvasElement).getContext('2d')!
    function opening(now: number) {
      if (disposed) return
      if (!start) start = now
      entry = Math.max(0,(now-start)/1000)
      if (entry >= arrivalTime || !duel.paused || help || closing) return stopEntry()
      compose()
      vents.clearRect(0,0,1280,720)
      for (const side of [0,1]) {
        const ship = side ? duel.them : duel.us
        const [x,y] = point(side,'Weapons')
        if (online(ship,'Weapons')) prime(vents,position(side,x,y),side,entry)
      }
      cue = requestAnimationFrame(opening)
    }
    entry = 0
    compose()
    cue = requestAnimationFrame(opening)
  }
  function destruction(side: number) {
    stopEntry()
    clock.reset()
    rescue = cinematic && (!side || !installation(b?.enemies[current]?.look ?? look))
    const [x,y] = point(side,'Reactor')
    game.dataset.wreck = (side ? control?.name(current) ?? foe : ours()) + ' destroyed'
    blasts?.destroy(side, duel.time, cinematic ? position(side,x,y) : undefined, rescue)
    const play = control?.play ?? mixer.ordnance
    play({
      type: 'impact',
      text: 'Destroyed',
      disabled: true,
      shot: { enemy: side === 0, slot: 2, target: 'Reactor', left: 0, miss: false },
    }, watching === kestrel ? 'kestrel' : 'wing')
  }
  type Hit = { side: number; slot: number; gun?: number; breach: boolean; x: number; y: number; born: number }
  let hits: Hit[] = []
  function point(side: number, k: System) {
    return pins[side][systems.indexOf(k)].point
  }
  function event(e: Event) {
    const { shot } = e,
      hit = e.type === 'impact'
    const contact = shot.contact
    const elsewhere = watching === kestrel && !shot.enemy && contact !== undefined && contact !== current
    if (control) control.play(e, watching !== kestrel ? 'wing' : elsewhere && hit ? 'distant' : 'kestrel')
    else mixer.ordnance(e)
    if (elsewhere) {
      if (e.breach && enemyScars) mark(enemyScars[contact], 1, shot.target, shot.slot)
      return
    }
    if (cinematic) clock.hit(e)
    const side = shot.enemy ? 0 : 1
    if (!still && !(shot.enemy && !hit && contact !== undefined && contact !== current)) motion.kick(e, duel.time)
    const [x, y] = e.breach ? damage!.aim(side, shot.target) : point(side, shot.target)
    if (e.breach) {
      damage!.impact(side, shot.target, shot.slot)
      page.invalidate()
      redrawPins()
    }
    if (e.disabled) blasts?.disable(...position(side,x,y), duel.time, shot.slot === 3)
    if (hit && !shot.miss) {
      hits.push({ side, slot: shot.slot, gun: shot.gun, breach: !!e.breach, x, y, born: duel.time })
    }

    shown =
      '<b style="color:' +
      (shot.enemy ? '#ff9587' : '#acdfff') +
      '">' +
      (shot.enemy ? ours() : (control?.name(current) ?? foe)) +
      ' / ' +
      (e.breach ? e.text.replace(/−(\d+)$/, (_, n) => '−' + Number(n) * points) : e.text) +
      '</b>'
    messageUntil = duel.time + 1.9
  }
  function effects() {
    moveShips()
    const c = tracer
    // Once the last shot lands the effects plane carries only debris and
    // fire. Keep hulls, armour marks, text and in-flight rounds at full size.
    const scale = closing || duel.result ? 0.75 : 1
    if (c.canvas.width !== 1280 * scale) {
      c.canvas.width = 1280 * scale
      c.canvas.height = 720 * scale
      c.scale(scale, scale)
    }
    c.clearRect(0, 0, 1280, 720)
    c.globalCompositeOperation = 'lighter'
    for (const shot of closing || duel.result ? [] : duel.shots) {
      if (shot.contact !== undefined && !shot.enemy && shot.contact !== current) continue
      const other = shot.enemy && shot.contact !== undefined && shot.contact !== current
      const [x, y] = shot.friend !== undefined ? [-10, 520 + shot.friend * 70] : other ? [1290, 60 + shot.contact! * 90] : point(shot.enemy ? 1 : 0, 'Weapons')
      const penetrates = shot.slot === 2 || (shot.slot !== 3 && !(shot.enemy ? duel.us : duel.them).shields)
      const [a, b] = penetrates ? damage!.aim(shot.enemy ? 0 : 1, shot.target) : point(shot.enemy ? 0 : 1, shot.target)
      const f = 1 - shot.left / flightTime
      const [sx, sy] = other || shot.friend !== undefined ? [x,y] : position(Number(shot.enemy),x,y)
      const [tx, ty] = position(Number(!shot.enemy), a, b)
      drawShot(c, shot, sx, sy, tx, ty + (shot.miss ? -120 : 0), f, still)
    }
    const now = duel.time + finishTime
    hits = hits.filter(h => now - h.born < 1.45)
    for (const h of hits) {
      const [x,y] = position(h.side,h.x,h.y)
      const age = now - h.born
      impact(c, x, y, h.slot, h.breach, age, still, h.gun)
      if (!still && h.breach && critical(h.side ? duel.them : duel.us) && age > 0.32) {
        c.save()
        c.translate(x,y)
        c.scale(0.45,0.45)
        impact(c, 28, 16, 2, true, age-0.32, false)
        impact(c, -40, -22, 2, true, age-0.61, false)
        c.restore()
      }
    }
    blasts?.draw(c, duel.time + finishTime)
    if (game.classList.contains('ending')) {
      if (cinematic) {
        const phase = finishTime < splitAt ? 'Reactor overload' : finishTime < quietAt ? game.dataset.wreck! : rescue ? 'Rescue signals detected' : 'Signal lost'
        if (game.dataset.phase !== phase) {
          game.dataset.phase = phase
          if (finishTime >= quietAt && rescue && sound) mixer.beacon()
        }
        const approach = Math.min(1, finishTime / splitAt)
        const retreat = Math.min(1, Math.max(0, (finishTime - splitAt) / 2.7))
        const zoom = Math.sin(approach * Math.PI / 2) ** 2 * Math.cos(retreat * Math.PI / 2) ** 2
        game.style.setProperty('--zoom', String(1 + 0.42 * zoom))
      }
      animate(finishTime)
      compose()
    }
  }
  function shoot(i: number) {
    if (!loaded || help || duel.result) return
    if (control) return control.command('fireGun:' + i)
    if (!duel.started) click()
    const e = fire(duel, i)
    if (e) event(e)
    paint()
  }
  function toggle() {
    if (!loaded || help || duel.result) return
    if (control) return control.command('pause')
    if (!duel.started) click()
    duel.started = true
    duel.paused = !duel.paused
    paint()
  }
  function showPanel(guide: boolean) {
    help = true
    stopEntry()
    game.classList.remove('running')
    for (const child of game.querySelectorAll<HTMLElement>(':scope > *:not(#overlay)')) child.inert = true
    overlays.hidden = false
    el('tip').hidden = true
    if (control) {
      overlays.innerHTML =
        '<section role="dialog" class="modal">' + control.info() + '<button id="close">Back to battle</button><button id="leave">' + (control.leave === 'tutorEnd' ? 'Exit drill' : 'Withdraw') + '</button></section>'
      button('leave').onclick = () => {
        closePanel()
        control.command(control.leave)
      }
      button('close').onclick = closePanel
      button('close').focus()
      return
    }
    const result = duel.result
    const report =
      result === 'Victory'
        ? foe + ' destroyed. Kestrel 9 holds the Dead Zone.'
        : 'Kestrel 9 lost. The Synth Collective controls the sector.'
    overlays.innerHTML =
      '<section role="dialog" aria-modal="true" class="modal"><h1>' +
      (guide ? 'Captain’s field guide' : result) +
      '</h1>' +
      (guide
        ? `<p><strong>1. Aim and fire.</strong> Click an enemy system. Fire shoots once when charged. Lock Fire repeats on that system until you click it again. Each gun can hold a different target.</p>
    <p><strong>2. Break their shields.</strong> Open with flak, then fire the railgun. Missiles bypass shields. Ion blasts jam systems. The long bars show charge and the four small bars show power.</p>
    <p><strong>3. Protect Kestrel 9.</strong> Click a friendly system for priority repairs and reserve power. Click again to release. A reactor hit can cut reserve power.</p>
    <p><strong>Space</strong> pauses time. <strong>1–4</strong> fire once and resume. <strong>Shift + 1–4</strong> toggle locks. You can change locks while paused.</p><button id="close">Back to duel</button>`
        : '<p>' +
          report +
          '</p><p>Time in combat · ' +
          Math.floor(duel.time) +
          's &nbsp; / &nbsp; Shots fired · ' +
          duel.fired +
          ' &nbsp; / &nbsp; Hull · ' +
          duel.us.hull +
          '</p>') +
      '<button id="reset">New duel</button>' +
      (damage?.count
        ? `<div class="refit"><span>Kestrel 9 · ${damage.count} scar${damage.count === 1 ? '' : 's'} retained${damage.persistent ? '' : ' this session'}</span><button id="refit">Refit &amp; restart</button></div>`
        : '') +
      '</section>'
    if (guide) button('close').onclick = closePanel
    function restart(refit: boolean) {
      blasts?.reset()
      finishTime = 0
      motion.reset()
      shifts = atRest()
      page.invalidate()
      damage?.reset(refit)
      if (loaded) redrawPins()
      duel = newDuel()
      shown = ''
      hits = []
      messageUntil = 0
      effects()
      closePanel()
      seen.clear()
      enter()
    }
    button('reset').onclick = () => restart(false)
    if (el('refit')) button('refit').onclick = () => restart(true)
    button(guide ? 'close' : 'reset').focus()
  }
  function closePanel() {
    help = false
    overlays.hidden = true
    for (const child of game.querySelectorAll<HTMLElement>(':scope > *:not(#overlay)')) child.inert = false
    paint()
  }
  function showTip(b: HTMLElement) {
    const tip = el('tip')
    if (!b.dataset.tip || help || duel.result) return
    tip.innerHTML = b.dataset.tip
    tip.hidden = false
    const r = b.getBoundingClientRect(),
      p = game.getBoundingClientRect()
    const x = (r.left + r.width / 2 - p.left) / scale,
      y = (r.top - p.top) / scale
    tip.style.left = Math.min(1258 - tip.offsetWidth, Math.max(22, x - tip.offsetWidth / 2)) + 'px'
    tip.style.top = (y > 315 ? y - tip.offsetHeight - 12 : y + r.height / scale + 12) + 'px'
  }
  let timer = 0
  game.onpointerover = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-tip]')
    clearTimeout(timer)
    el('tip').hidden = true
    if (b) timer = window.setTimeout(() => showTip(b), 480)
  }
  game.onpointerdown = () => {
    stopEntry()
    clearTimeout(timer)
    el('tip').hidden = true
  }
  game.onpointerout = () => {
    clearTimeout(timer)
    el('tip').hidden = true
  }
  button('pause').onclick = toggle
  button('help').onclick = () => showPanel(true)
  button('sound').onclick = () => {
    if (control) return control.command('toggleBridgeSound')
    sound = !sound
    mixer.configure({ sound, volume: 70, music: 0, ambience: 0 })
    click()
    paint()
  }
  if (!control)
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.repeat) {
        e.preventDefault()
        return
      }
      if (help) {
        if (e.key === 'Escape' && !duel.result) closePanel()
        return
      }
      if (duel.result || !loaded) return
      if (e.key === '?' || e.key === 'Escape') showPanel(true)
      else if (e.code === 'Space') toggle()
      else if (/^Digit[1-4]$/.test(e.code)) {
        const gun = weapons[Number(e.code.slice(-1)) - 1]
        if (e.shiftKey) gun.auto.click()
        else gun.manual.click()
      } else return
      e.preventDefault()
    })
  if (!control)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        duel.paused = true
        paint()
      }
    })
  let last = performance.now(),
    hud = 0
  function frame(now: number) {
    if (duel.result && !help && !document.hidden) {
      finishTime += Math.max(0, Math.min(0.25, (now - last) / 1000))
      effects()
      if (finishTime >= (cinematic ? wreckDuration : 3.45)) showPanel(false)
    } else if (!duel.paused && !duel.result && !help) {
      stopEntry()
      const events = advance(duel, combatDelta(Math.min(0.25, (now - last) / 1000)) * pace)
      for (const e of events) event(e)
      if (duel.result) {
        destruction(duel.result === 'Victory' ? 1 : 0)
        el('tip').hidden = true
      }
      if (duel.time > messageUntil) shown = ''
      if (now - hud > 80 || events.length) {
        paint()
        hud = now
      }
      if (duel.shots.length || hits.length || events.length || blasts?.active) effects()
      animate()
    }
    last = now
    requestAnimationFrame(frame)
  }
  function contact(index: number) {
    stopEntry()
    clock.reset()
    motion.reset()
    shifts = atRest()
    current = index
    const friend = watching === kestrel ? undefined : b!.wing[watching]
    duel = friend?.d ?? b?.battery?.d ?? duel
    const facing = duel
    loaded = false
    game.classList.toggle('watching', !!friend)
    el('load').hidden = false
    const enemy = b?.enemies[index]
    profile(enemy?.look ?? enemy?.model ?? look, control?.light, friend?.look, friend || !b ? undefined : { ...b.fittings, worn: !!b.rust, hull: b.hull })
      .then(({ canvas, mask, anchors, sockets: drives, facing: headOn }) => {
        if (disposed || current !== index || duel !== facing) return
        arrange(headOn)
        setRails(headOn)
        host.closest('.encounter')?.classList.toggle('headon', headOn)
        const hulls = el('hulls') as HTMLCanvasElement
        sockets = drives
        const eye = anchors.find(([side, k]) => side && k === 'Bridge')
        if (stage) stage.contact(canvas, eye && [eye[2], eye[3]])
        else page.contact(canvas)
        for (const anchor of anchors) place(...anchor)
        if (control && enemy) {
          const name = control.name(index)
          root.querySelector('h2')!.textContent = name
          root.querySelector('.theirs')!.textContent = 'Hostile ' + (index + 1)
          const label = document.createElement('b')
          label.textContent = name
          root.querySelector('.theirs')!.append(label)
          root.querySelector('.ours')!.textContent = ours()
          hulls.setAttribute('aria-label', ours() + ' and ' + name + ' in fixed isometric profile')
        }
        if (look && !control) {
          root.querySelector('h2')!.textContent = foe
          root.querySelector('.theirs')!.textContent = foe
          hulls.setAttribute('aria-label', 'Kestrel 9 and ' + foe + ' in fixed isometric profile')
        }
        const context = (id: string) => (el(id) as HTMLCanvasElement).getContext('2d')!
        blasts = explosions(game, mask, scars, !cinematic)
        damage = damageLayer(
          mask,
          context('scars'),
          context('vents'),
          point,
          control ? [friend?.scars ?? control.plates, enemyScars![index]] : undefined,
          [true, !!(enemy ? enemy.look : look)],
        )
        redrawPins()
        game.classList.remove('swinging')
        loaded = true
        el('load').hidden = true
        dirty = true
        paint()
        animate()
        enter()
        // Have the other pictures ready, so the view swings round without a wait.
        for (const a of b?.wing ?? []) if (a.foe >= 0 && afloat(a)) {
          const e = b!.enemies[a.foe]
          profile(e.look ?? e.model, control?.light, a.look).catch(() => {})
        }
      })
      .catch((err) => {
        console.error(err)
        el('load').textContent = '3D unavailable · Enable WebGL 2 and reload'
      })
  }
  // Swing the view round to another of your ships, and whoever she's fighting.
  function swing(ship: number) {
    watching = b!.watch = ship
    hits = []
    shown = ''
    tracer.clearRect(0, 0, 1280, 720)
    ;(el('vents') as HTMLCanvasElement).getContext('2d')!.clearRect(0, 0, 1280, 720)
    if (!control!.still) game.classList.add('swinging')
    const go = () => { if (!disposed) contact(ship === kestrel ? b!.index : b!.wing[ship].foe) }
    if (control!.still) go()
    else {
      loaded = false
      setTimeout(go, 230)
    }
  }
  mixer.prime(mixer.shipEffects)
  contact(b?.index ?? 0)
  paint()
  if (!control) requestAnimationFrame(frame)
  return {
    root,
    combatDelta,
    get busy() {
      return !loaded || closing || help
    },
    get help() {
      return help
    },
    closePanel,
    destroy() {
      disposed = true
      cancelAnimationFrame(cue)
      window.removeEventListener('keydown', stopEntry, true)
      window.removeEventListener('resize', fit)
      clearTimeout(timer)
      host.remove()
    },
    refresh() {
      dirty = true
      if (loaded && !closing) paint()
    },
    update(now: number) {
      if (!b || !control || !loaded || help) return
      if (!b.paused || b.battery!.events.length) stopEntry()
      const events = b.battery!.events.splice(0)
      if (watching === kestrel) for (const e of events) event(e)
      // You can still hear it, and the marks will be there when you look back.
      else for (const e of events) {
        if (e.shot.enemy && e.type === 'impact') control.play(e)
        if (e.breach) mark(e.shot.enemy ? control.plates : enemyScars![e.shot.contact!], e.shot.enemy ? 0 : 1, e.shot.target, e.shot.slot)
      }
      for (const [n, a] of b.wing.entries()) {
        const theirs = a.events.splice(0)
        if (n === watching && a.d === duel) for (const e of theirs) event(e)
        else for (const e of theirs) if (e.breach && a.foe >= 0) mark(e.shot.enemy ? a.scars : enemyScars![a.foe], e.shot.enemy ? 0 : 1, e.shot.target, e.shot.slot)
      }
      // Settled, and she's still out there, so nothing blows up.
      if (!closing && outcome(b) && b.hp > 0 && b.enemies[b.index].hp > 0 && (watching !== kestrel || b.enemies[current].hp > 0)) {
        closing = true
        const last = ending(b)
        shown = last
        paint()
        game.inert = true
        if (last) setTimeout(() => { if (!disposed) control.complete() }, 1700)
        else control.complete()
        return
      }
      const over = watching === kestrel ? '' : duel.result
      const lost = watching !== kestrel ? (over ? Number(over === 'Victory') : -1)
        : b.hp <= 0 ? 0 : !b.enemies[current].hp && !b.enemies[current].captured ? 1 : -1
      if (!closing && lost >= 0) {
        closing = true
        if (control) game.inert = true
        el('message').textContent = ''
        finishTime = 0
        destruction(lost)
        el('tip').hidden = true
        last = now
      }
      if (closing) {
        finishTime += Math.max(0, Math.min(0.25, (now - last) / 1000))
        last = now
        effects()
        if (finishTime >= (cinematic ? wreckDuration : 3.45)) {
          if (watching === kestrel && outcome(b)) {
            control.complete()
            return
          }
          blasts!.reset()
          closing = false
          game.inert = false
          finishTime = 0
          if (watching !== kestrel) {
            swing(kestrel)
            return
          }
          // Carry on down, so the next ship is brought in before this one is counted as lost again.
          b.paused = true
        } else return
      }
      // The whole thing's been settled somewhere you weren't looking.
      if (watching !== kestrel && (!b.hp || !b.enemies.some((e) => e.hp) || b.wing[watching].foe < 0 || !afloat(b.wing[watching]))) b.watch = kestrel
      if (b.watch !== watching) {
        swing(b.watch)
        return
      }
      if (watching === kestrel && b.index !== current) {
        hits = []
        shown = ''
        tracer.clearRect(0, 0, 1280, 720)
        ;(el('vents') as HTMLCanvasElement).getContext('2d')!.clearRect(0, 0, 1280, 720)
        contact(b.index)
        return
      }
      if (duel.time > messageUntil) shown = ''
      if (stage && !b.paused) compose()
      if (dirty || events.length || (!b.paused && now - hud >= 85)) {
        paint()
        hud = now
      }
      if (dirty || !b.paused || events.length) {
        if (duel.shots.length || hits.length || events.length || blasts?.active || dirty) effects()
        animate()
      }
      dirty = false
    },
  }
}
