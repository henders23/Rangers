import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import {
  createElement,
  Orbit,
  Crosshair,
  Users,
  Map as MapIcon,
  Wrench,
  Settings,
  Volume2,
  VolumeX,
  X,
  Shield,
  Hexagon,
  Zap,
  ArrowRight,
  CalendarDays,
  Coins,
  Mouse,
  Scan,
  Minus,
  Plus,
  Swords,
  Flag,
  Play,
  Pause,
  Radio,
  ScrollText,
  ChevronRight,
  Satellite,
  Navigation,
  HeartPulse,
  type IconNode,
} from 'lucide'
import {
  ports,
  missions,
  upgrades,
  newGame,
  maxHull,
  maxShield,
  available,
  story,
  repair,
  upgrade,
  record,
  jump,
  resolve,
  type Campaign,
  type Upgrade,
  type Mission,
} from './campaign.ts'
import { engage, step, grid, systems, outcome, power, fire, type Battle } from './battle.ts'
import {
  active,
  team,
  deploy,
  cells,
  act,
  endTurn,
  chance,
  result,
  covered,
  moves,
  type Tactical,
} from './tactics.ts'
import * as view from './view.ts'

const ui = document.querySelector<HTMLElement>('#ui')!
const key = 'rangers-meridian-v1'
function restore(): Campaign {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null')
    if (
      saved?.version === 1 &&
      saved.level &&
      [
        saved.day,
        saved.credits,
        saved.hull,
        saved.port,
        saved.level.armor,
        saved.level.shield,
        saved.level.guns,
      ].every(Number.isInteger) &&
      ports[saved.port] &&
      typeof saved.ending === 'string' &&
      Array.isArray(saved.completed) &&
      Array.isArray(saved.log) &&
      saved.log.every((entry: unknown) => typeof entry === 'string')
    )
      return saved
  } catch {
    /* Storage may be unavailable in private mode. */
  }
  return newGame()
}
let g = restore()
let panel = '',
  mission: Mission = missions[0],
  won = false,
  battle: Battle | undefined,
  tactical: Tactical | undefined
let saving = true,
  sound = false,
  audio: AudioContext | undefined
let feedbackTimer = 0
function feedback(msg: string) {
  const el = document.querySelector('#feedback')!
  el.textContent = msg
  clearTimeout(feedbackTimer)
  feedbackTimer = window.setTimeout(() => (el.textContent = ''), 3200)
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(g))
  } catch {
    saving = false
    feedback('Storage unavailable. Progress lasts for this session.')
  }
}
function tone(freq = 440, delay = 0.09) {
  if (!sound || !window.AudioContext) return
  audio ??= new AudioContext()
  const osc = audio.createOscillator(),
    vol = audio.createGain(),
    now = audio.currentTime
  osc.frequency.value = freq
  osc.frequency.exponentialRampToValueAtTime(freq * 0.56, now + delay)
  vol.gain.setValueAtTime(0.045, now)
  vol.gain.exponentialRampToValueAtTime(0.001, now + delay)
  osc.connect(vol).connect(audio.destination)
  osc.start()
  osc.stop(now + delay)
}
const iconCache = new Map<IconNode, string>()
function icon(data: IconNode) {
  if (!iconCache.has(data)) iconCache.set(data, createElement(data).outerHTML)
  return iconCache.get(data)!
}
function btn(action: string, label: string, cls = '', disabled = false, title = '') {
  return `<button class="${cls}" data-act="${action}" ${disabled ? 'disabled' : ''} ${title ? 'title="' + title + '" aria-label="' + title + '"' : ''}>${label}</button>`
}
function escapeText(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
const fmt = (n: number) => n.toLocaleString('en-US')
const day = () => String(g.day).padStart(2, '0')
const money = (n: number) => fmt(n) + ' CR'
const kind = (m: Mission) => (m.story ? 'Story mission' : m.id === 'line' ? 'Fleet action' : 'Side contract')
const combatType = (m: Mission) => (m.enemies.length ? 'Ship combat' : 'Squad tactics')
const bar = (n: number, max: number, cls = '') =>
  `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, (n / max) * 100))}%"></i></span>`
function header() {
  const tab = (id: string, label: string, i: IconNode) => btn(id, icon(i) + label, panel === id ? 'on' : '')
  return `<header><div class="brand"><img src="/ranger.svg" alt="">RANGERS</div>
    <nav>${tab('', 'Bridge', Orbit)}${tab('map', 'Sector map', MapIcon)}${tab('yard', 'Shipyard', Wrench)}${tab('crew', 'Squad', Users)}</nav>
    <div class="resources"><span>${icon(CalendarDays)} DAY ${day()}</span><span class="gold">${icon(Coins)} ${money(g.credits)}</span></div>
    <div class="tools">${btn('audio', icon(sound ? Volume2 : VolumeX), '', false, sound ? 'Mute' : 'Enable sound')}${btn('settings', icon(Settings), '', false, 'Settings')}</div></header>`
}
function status() {
  const row = (i: IconNode, label: string, n: number, max: number, c: string) =>
    `<div class="stat ${c}">${icon(i)} ${label} ${bar(n, max, 'segments')}<strong>${n}<em> / ${max}</em></strong></div>`
  return `<div class="status"><div class="overline">Ship status <i></i>${btn('log', icon(ScrollText) + ' Log', 'log', false, 'Captain’s log')}</div>
    ${row(Hexagon, 'Hull', g.hull, maxHull(g), 'mint')}${row(Shield, 'Shields', maxShield(g), maxShield(g), 'blue')}${row(Zap, 'Reactor', 6, 6, 'orange')}</div>`
}
function home() {
  const next = story(g)
  const objective = next
    ? next.port !== g.port
      ? 'Jump to ' + ports[next.port] + ' to follow the signal.'
      : next.id === 'echo'
        ? 'Investigate the distress signal in Echo Drift.'
        : next.id === 'relay'
          ? 'Board Relay Seven and recover its logs.'
          : 'Break the blockade at Meridian Gate.'
    : escapeText(g.ending)
  return `<div class="identity">
    <div class="overline gold"><b class="stripes"></b> Ranger-class dreadnought</div>
    <h1>RNS Vanguard</h1>
    ${btn('map', '<span class="dot"></span> Docked <span class="slash">/</span> ' + ports[g.port] + icon(ChevronRight), 'dock')}
    </div>
    <div class="hud">${status()}
    ${btn('resetView', icon(Mouse) + ' Drag to rotate ' + icon(Scan), 'rotate', false, 'Drag to rotate, scroll to zoom, click to reset')}
    <div class="mission">
      <div class="overline gold">${icon(Crosshair)} ${next ? 'Story mission  /  0' + next.story : 'Campaign complete'}</div>
      <h2>${next?.title || 'The Crossing'}</h2><p>${objective}</p>
      ${btn('board', icon(ScrollText) + ' Mission board ' + icon(ArrowRight), 'primary full')}
    </div></div>`
}
function title(text: string, tag: string) {
  return `<div class="panelHead"><div><div class="overline gold"><b class="stripes"></b>${tag}</div><h2>${text}</h2></div>${btn('', icon(X), 'close', false, 'Back to bridge')}</div>`
}
function board() {
  return (
    title('Mission board', ports[g.port]) +
    available(g)
      .sort((a, b) => b.story - a.story || Math.abs(a.port - g.port) - Math.abs(b.port - g.port))
      .map((m) =>
        btn(
          'brief:' + m.id,
          `<span class="badge">${icon(m.story ? Crosshair : m.id === 'line' ? Swords : Flag)}</span><span><small class="gold">${kind(m)} · ${combatType(m)}</small>
      <h3>${m.title}</h3><span class="sub">${ports[m.port]} · ${m.location}</span></span><span class="reward">${money(m.reward)}</span>${icon(ChevronRight)}`,
          'contract',
        ),
      )
      .join('') +
    (available(g).length
      ? ''
      : '<p>All five operations complete. Your log holds the record of this expedition.</p>') +
    btn('map', icon(MapIcon) + ' Sector map', 'secondary full')
  )
}
function brief(m: Mission) {
  const here = g.port === m.port,
    escort = m.id === 'gate' && g.completed.includes('line')
  const briefing =
    m.id === 'line' && g.completed.includes('gate')
      ? 'Two patrol frigates are pinned down at Palisade. Break the blockade to secure the new crossing.'
      : m.briefing
  return (
    title(m.title, kind(m)) +
    `<div class="line">${icon(Navigation)} ${ports[m.port]} / ${m.location}</div>
    <p>${briefing}</p>
    <div class="info"><div>Operation <strong>${combatType(m)}</strong></div>
    <div>${m.enemies.length ? 'Opposition' : 'Deployment'} <strong>${m.enemies.length ? m.enemies.length + ' hostile vessel' + (m.enemies.length > 1 ? 's' : '') : '3 Rangers'}</strong></div>
    ${escort ? '<div>Patrol support <strong>1 frigate</strong></div>' : ''}
    <div>Reward <strong class="gold">${money(m.reward)}</strong></div></div>
    ${g.hull < 60 && m.enemies.length ? btn('yard', 'Low hull · Visit shipyard', 'secondary full') : ''}
    <div class="actions">${btn('board', 'Back', 'secondary')}${btn(here ? 'launch' : 'jump:' + m.port, here ? 'Launch mission ' + icon(ArrowRight) : 'Jump to ' + ports[m.port] + ' · 1 day', 'primary')}</div>`
  )
}
function sector() {
  return (
    title('Sector map', 'Meridian frontier') +
    `<div class="chart">
    <svg class="routes" viewBox="0 0 600 210" preserveAspectRatio="none"><path d="M125 135 L465 70" stroke-dasharray="6 7" stroke="#7adfee" fill="none" /></svg>
    ${ports.map((name, i) => btn('port:' + i, icon(Satellite) + name, 'node n' + i + (i === g.port ? ' current' : ''))).join('')}
    </div>` +
    ports
      .map(
        (
          name,
          i,
        ) => `<div class="item"><div><small>${i === g.port ? 'Docked' : '1 day away'} · ${i ? 'Veyri' : 'Human'}</small><h3>${name}</h3>
    <span class="sub">${
      available(g)
        .filter((m) => m.port === i)
        .map((m) => m.title)
        .join(' · ') || 'No active contracts'
    }</span></div>
    ${btn('port:' + i, i === g.port ? 'Board' : 'Jump ' + icon(ArrowRight), i === g.port ? 'secondary' : 'primary')}</div>`,
      )
      .join('')
  )
}
function yard() {
  return (
    title('Shipyard', ports[g.port]) +
    `<div class="item"><div><small>${g.hull} / ${maxHull(g)} hull</small><h3>Repair hull</h3><span class="sub">3 CR per hull point</span></div>
  ${btn('repair', maxHull(g) === g.hull ? 'Full hull' : money(Math.min(maxHull(g) - g.hull, Math.floor(g.credits / 3)) * 3), 'secondary', g.hull === maxHull(g) || g.credits < 3)}</div>` +
    (Object.keys(upgrades) as Upgrade[])
      .map((k) => {
        const [name, desc, cost] = upgrades[k]
        return `<div class="item"><div><small>Level ${g.level[k]} / 2</small><h3>${name}</h3><span class="sub">${desc}</span></div>
    ${btn('buy:' + k, g.level[k] === 2 ? 'Max' : icon(Plus) + money(cost), 'secondary', g.level[k] === 2 || cost > g.credits)}</div>`
      })
      .join('')
  )
}
function crew() {
  return (
    title('Boarding squad', 'Deployment roster') +
    team
      .map(
        (u, i) => `<div class="item"><span class="badge">${icon([Swords, Crosshair, HeartPulse][i])}</span>
    <div><small>${u.origin} / ${u.role}</small><h3>${u.name}</h3><span class="sub">${u.skill}</span></div><strong>${u.hp + (g.completed.includes('rescue') ? 2 : 0)} HP</strong></div>`,
      )
      .join('') +
    '<p>All three deploy on squad operations. Station medics restore health between deployments.</p>'
  )
}
function settings() {
  return (
    title('Command menu', 'Ranger systems') +
    `<p>Drag the ship to rotate it. Scroll to zoom. Open the mission board for story leads and optional contracts. Space pauses ship combat. T fires a torpedo. During boarding, 1–3 select a Ranger and E ends the turn. Escape closes panels or pauses an encounter.</p>
    <p>${saving ? 'The campaign saves in this browser at stations. Reloading during combat restores your last station checkpoint.' : 'Storage unavailable. This session is temporary.'}</p>
    ${btn('audio', icon(sound ? Volume2 : VolumeX) + ' Sound ' + (sound ? 'on' : 'off'), 'secondary full')}
    ${btn('log', icon(ScrollText) + ' Captain’s log', 'secondary full')}${btn('confirm', 'New campaign', 'secondary full')}`
  )
}
function report() {
  const summary =
    mission.id === 'line' && g.completed.includes('gate')
      ? 'The shipping lane is clear. Patrol Command can protect civilian traffic again.'
      : mission.report
  return (
    title(won ? 'Mission complete' : 'Returned to port', mission.title) +
    (won
      ? `<p>${summary}</p><div class="line gold">${icon(Coins)} +${money(mission.reward)}</div>`
      : '<p>Recovery crews brought the team back to port. Emergency repairs guarantee at least 65% hull. The mission remains available.</p>') +
    (mission.id === 'gate' && won && !g.ending
      ? btn('open', 'Open the gate to all', 'primary full') +
        btn('patrol', 'Give the key to the patrol', 'secondary full')
      : btn('', won ? 'Return to bridge' : 'Regroup on the bridge', 'primary full'))
  )
}
function modal() {
  switch (panel) {
    case 'board':
      return board()
    case 'brief':
      return brief(mission)
    case 'map':
      return sector()
    case 'yard':
      return yard()
    case 'crew':
      return crew()
    case 'settings':
      return settings()
    case 'log':
      return (
        title('Captain’s log', 'RNS Vanguard') +
        g.log.map((l) => `<div class="entry">${escapeText(l)}</div>`).join('')
      )
    case 'report':
      return report()
    case 'confirm':
      return (
        title('Start over?', 'New campaign') +
        '<p>This replaces your current campaign in this browser.</p>' +
        btn('new', 'Replace save', 'primary full') +
        btn('settings', 'Cancel', 'secondary full')
      )
    default:
      return ''
  }
}
function render() {
  if (battle) {
    renderBattle(battle)
    return
  }
  if (tactical) {
    renderTactics(tactical)
    return
  }
  view.bridge()
  ui.innerHTML =
    header() + (panel ? `<div class="scrim"><section class="panel">${modal()}</section></div>` : home())
}
function combatHead(label: string) {
  return `<div class="combatHead"><div><small class="gold">${label}</small><h3>${mission.title}</h3></div>
  ${btn('retreat', 'Withdraw', 'secondary')}</div>`
}
let withdrawing = false
function withdrawBox() {
  return withdrawing
    ? `<div class="scrim"><section class="panel"><h2>Withdraw?</h2><p>Return to port without claiming the reward. One day will pass.</p><div class="actions">${btn('resume', 'Stay', 'secondary')}${btn('leave', 'Withdraw', 'primary')}</div></section></div>`
    : ''
}
function renderBattle(b: Battle) {
  const e = b.enemies[b.index],
    free = b.supply - b.power.reduce((a, c) => a + c, 0)
  ui.innerHTML = `<div class="fight">${combatHead('Ship combat  /  ' + mission.location)}
    <div class="readouts">
    <div><small class="mint">RNS Vanguard</small>
    <div class="meter">Hull ${bar(b.hp, maxHull(g))} ${b.hp}</div>
    <div class="meter">Shield ${bar(b.shield, b.cap, 'blue')} ${b.shield}</div>
    <small>${b.allies.map((hp, i) => 'Patrol ' + (i + 1) + ' · ' + hp + ' HP').join(' / ')}</small></div>
    <div class="enemy">${b.enemies.map((x, i) => btn('focus:' + i, `<strong>${x.name}</strong> ${x.hp} HP / ${x.shield} SH ${bar(x.hp, x.max, 'red')}`, 'contact ' + (b.index === i ? 'locked' : ''), !x.hp)).join('')}</div></div>
    <div class="console">
      <div class="message">${b.paused ? icon(Pause) + ' Tactical pause · ' + (b.elapsed ? 'Space to resume · T fires a torpedo' : 'Auto-fire on · T fires through shields · Space to engage') : icon(Radio) + b.event}</div>
      <div class="controls">
      <div><small>Reactor · ${free} free</small>
        ${grid
          .map(
            (
              name,
              i,
            ) => `<div class="power">${name} ${btn('minus:' + i, icon(Minus), '', !b.power[i], 'Reduce ' + name)}
        ${bar(b.power[i], 4, 'pips orange')}${btn('plus:' + i, icon(Plus), '', !free || b.power[i] >= 4, 'Increase ' + name)}</div>`,
          )
          .join('')}
      </div>
      <div><small>Target · ${e.name}</small>${systems.map((name, i) => btn('target:' + i, icon(Crosshair) + name + '<b>' + [e.hp, e.gun, e.generator][i] + '</b>', b.system === i ? 'selected system' : 'system')).join('')}</div>
      <div class="weapons"><small>Battery charge</small>${bar(b.charge, 1, 'orange')}
      ${btn('torpedo', 'Torpedo ×' + b.ammo + (b.cooldown ? ' · ' + Math.ceil(b.cooldown) + 's' : ''), 'secondary full', b.paused || !b.ammo || b.cooldown > 0)}
      ${btn('pause', b.paused ? icon(Play) + (b.elapsed ? ' Resume' : ' Engage') : icon(Pause) + ' Pause', 'primary full')}</div>
      </div>
    </div></div>${withdrawBox()}`
}
function renderTactics(t: Tactical) {
  const u = active(t),
    options = u.ap ? moves(t, u) : []
  const gridHTML = cells
    .map((p) => {
      const v = t.units.find((x) => x.hp && x.pos === p)
      const shot = v?.hostile && u.ap ? chance(t, u, v) : 0
      const label = v
        ? `${v.name} · ${v.hp} HP${shot ? ' · ' + shot + '%' : ''}`
        : t.cover.includes(p)
          ? 'Cargo'
          : options.includes(p)
            ? 'Move' + (covered(t, p) ? ' to cover' : '')
            : ''
      const action = v ? (v.hostile ? 'shoot:' : 'select:') + t.units.indexOf(v) : 'move:' + p
      return btn(
        action,
        v
          ? `<span>${v.hp} ${covered(t, p) || v.guard ? icon(Shield) : ''}${v.hostile && u.ap ? '<b>' + (shot ? shot + '%' : 'Far') + '</b>' : ''}</span>`
          : options.includes(p)
            ? covered(t, p)
              ? icon(Shield)
              : '·'
            : '',
        'tile ' + (v?.hostile ? 'foe' : '') + (v === u ? ' chosen' : ''),
        v ? (v.hostile ? !shot : !v.ap) : !options.includes(p),
        label,
      )
    })
    .join('')
  ui.innerHTML = `<div class="fight tactical">${combatHead('Boarding  /  Round ' + t.round)}
    <div class="board">${gridHTML}</div>
    <div class="orders"><small>Squad  /  Clear the deck</small>
    ${t.units
      .slice(0, 3)
      .map((v, i) =>
        btn(
          'select:' + i,
          '<strong>' + v.name + '</strong> ' + v.hp + ' HP <b>' + v.ap + ' AP</b>',
          v === u ? 'selected' : '',
          !v.ap || !v.hp,
        ),
      )
      .join('')}
    <p>Move on blue tiles. Click a red drone to fire. Each action costs 1 AP. A shield marks cover (−25% hit chance).</p>
    ${u.name === 'IX-7' ? btn('heal', 'Repair weakest', 'secondary full', !u.ap || !t.medkit || !t.units.some((x) => x.hp && !x.hostile && x.hp < x.max)) : ''}
    ${btn('guard', icon(Shield) + ' Brace · −25% hit', 'secondary full', !u.ap || u.guard)}
    ${btn('end', 'End turn [E] ' + icon(ArrowRight), 'primary full')}</div><div class="ticker">${t.log}</div></div>${withdrawBox()}`
  view.deck(t)
}
function finish(win: boolean) {
  resolve(g, mission, win, battle?.hp ?? g.hull)
  won = win
  withdrawing = false
  battle = undefined
  tactical = undefined
  panel = 'report'
  save()
  tone(win ? 820 : 120, 0.4)
  render()
}
function togglePause() {
  if (battle && !withdrawing) {
    battle.paused = !battle.paused
    render()
  }
}
function launch() {
  if (!available(g).includes(mission) || g.port !== mission.port) return
  panel = ''
  if (mission.enemies.length) {
    battle = engage(g, mission)
    view.encounter(battle)
  } else tactical = deploy(mission.id === 'rescue', g.completed.includes('rescue'))
}
function command(id: string) {
  const [cmd, arg] = id.split(':'),
    i = Number(arg)
  if (cmd === 'retreat') {
    withdrawing = true
    if (battle) battle.paused = true
    render()
    return
  }
  if (withdrawing) {
    if (cmd === 'leave') finish(false)
    if (cmd === 'resume') {
      withdrawing = false
      render()
    }
    return
  }
  if (battle) {
    if (cmd === 'pause') {
      togglePause()
      return
    }
    if (cmd === 'focus') battle.index = i
    if (cmd === 'target') battle.system = i
    if (cmd === 'torpedo') fire(battle)
    if (cmd === 'plus' || cmd === 'minus') power(battle, i, cmd === 'plus' ? 1 : -1)
    if (outcome(battle)) {
      finish(outcome(battle) === 'won')
      return
    }
    render()
    return
  }
  if (tactical) {
    if (cmd === 'select') tactical.selected = i
    if (cmd === 'end') endTurn(tactical)
    if (cmd === 'move' || cmd === 'shoot' || cmd === 'heal' || cmd === 'guard') act(tactical, cmd, i)
    if (result(tactical)) {
      finish(result(tactical) === 'won')
      return
    }
    render()
    return
  }
  if (panel === 'report' && won && mission.id === 'gate' && !g.ending && !['open', 'patrol'].includes(cmd)) {
    feedback('Choose who controls the gate to finish the story.')
    return
  }
  switch (cmd) {
    case 'resetView':
      view.recenter()
      return
    case 'audio':
      sound = !sound
      if (sound) tone(670)
      break
    case 'new':
      g = newGame()
      panel = ''
      view.recenter()
      break
    case 'brief':
      mission = missions.find((m) => m.id === arg)!
      panel = 'brief'
      break
    case 'port':
      jump(g, i)
      panel = 'board'
      break
    case 'jump':
      jump(g, i)
      break
    case 'launch':
      launch()
      break
    case 'repair':
      repair(g)
      break
    case 'buy':
      upgrade(g, arg as Upgrade)
      feedback(upgrades[arg as Upgrade][0] + ' installed.')
      break
    case 'open':
    case 'patrol':
      g.ending =
        cmd === 'open'
          ? 'The convoy is home. All fleets share the gate.'
          : 'The convoy is home. The patrol holds the gate.'
      record(g, g.ending)
      panel = ''
      break
    default:
      panel = cmd
  }
  save()
  render()
}
ui.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const button = el.closest<HTMLButtonElement>('[data-act]')
  if (button && !button.disabled) {
    tone(460)
    command(button.dataset.act!)
  } else if (el.classList.contains('scrim')) command(withdrawing ? 'resume' : '')
})
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (!e.repeat && !withdrawing) {
    if (battle && e.code === 'KeyT') command('torpedo')
    if (tactical && e.code === 'KeyE') {
      command('end')
      return
    }
    if (tactical && /^Digit[123]$/.test(e.code)) {
      const i = Number(e.key) - 1
      if (tactical.units[i]?.hp && tactical.units[i].ap) command('select:' + i)
    }
  }
  if (e.code === 'Space' && battle) {
    e.preventDefault()
    if (!e.repeat) togglePause()
  }
  if (e.key === 'Escape') {
    if (withdrawing) command('resume')
    else if (battle) {
      battle.paused = true
      render()
    } else if (tactical) command('retreat')
    else command(panel ? '' : 'settings')
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && battle) {
    battle.paused = true
    render()
  }
})
let last = performance.now(),
  paint = 0
function frame(now: number) {
  if (battle) {
    step(battle, Math.min(0.5, (now - last) / 1000))
    if (battle.shots.length) tone(190, 0.18)
    view.syncShips(battle)
    if (outcome(battle)) finish(outcome(battle) === 'won')
    else if (!battle.paused && now - paint > 150 && !ui.matches(':has(button:active)')) {
      renderBattle(battle)
      paint = now
    }
  }
  view.draw(now, !panel && !tactical && !battle?.paused)
  last = now
  requestAnimationFrame(frame)
}
if (g.completed.includes('gate') && !g.ending) {
  mission = missions.find((m) => m.id === 'gate')!
  won = true
  panel = 'report'
}
render()
requestAnimationFrame(frame)
