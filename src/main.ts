import { mountBridge } from './duel/bridge.ts'
import { onClock, pace } from './duel/combat.ts'
import { installBattery, gunOrder, projectBattery, priority, stations as stationNames } from './battle.ts'
import { tell } from './script.ts'
import { beats, interrupt, listen, newAirwaves } from './radio.ts'
import { deployScreen, fillShips } from './deploy.ts'
import { afloat, begin as openFire, foeOf, kestrel, send as sendShip, waiting } from './wing.ts'
import { deckNotice, recap, shipNotice } from './notices.ts'
import { known, signatures as showpieces } from './signature.ts'
import { advice as filed, asks, briefed, expected, quits, rivalReport, role as adjuster } from './rival.ts'
import { callReady, calls, conn } from './conn.ts'
import { contracts, deckPlan, quiet, raids, setPieces, raidWave, strikeTeam, shockDamage } from './operations.ts'
import { strike } from './tactics.ts'
import { formations, factions as opponents, missionForce, type Faction } from './opposition.ts'
import { daySeed, simulation, linked, shotDamage, storySite } from './tactics.ts'
import { drillMission, endings, evenOdds, keepAlive, lessons, permitted, shipDrill, squadDrill, steadyHand, type Drill } from './tutorial.ts'
import { ActionCamera } from './actionCamera.ts'
import {
  officers,
  slots,
  departments,
  grades,
  deeds,
  dueRank,
  offered,
  ownShip,
  promotionsDue,
  signOfficer,
  farewell,
  rankOf,
  seniority,
  captainRank,
  orderDue,
  standing,
  standOrder,
  record,
  thresholds,
  fittings,
  bonuses,
  redWatch,
  hasBoarders,
  boardingCost,
  postMedics,
  replacements,
  complement,
  leave,
  fit,
  muster,
  appoint,
} from './command.ts'
import type { Ship } from './campaign.ts'
import { affordable, agenda, chosen, costs, councilDue, councils, decide as settleOn, gains, goodwill, planShip, planSquad, type Proposal } from './council.ts'
import { answerContact, barred, chance as oddsOf, contactJob, contacts, inReach, page as contactPage, type Answer } from './contacts.ts'
import { sideJobs, plights, ramDamage } from './sidejobs.ts'
import { asking, purchase, sells, sour, stock, wares, welcome as trades, type Ware } from './market.ts'
import { rescue, aim, allyHull, enemyNames, armed, canDodge, evade, find, hullLeft, locking, favour, favourKinds, callIn, canCall, repel, callOut, step, order, focus, engage, embark, disembark, canBoard, outcome, orders, escortName, type Battle } from './battle.ts'
import { inspectRanger, inspectUnit } from './inspection.ts'
import { smooth, weapons } from './soldierMotion.ts'
import { choices, helmets, injuries, paints, surgeryCost, talentInfo, treatmentCost, visors } from './training.ts'
import { blastPlan, fragPower } from './blast.ts'
import { intent } from './fieldScene.ts'
import { plans, heightAt, fieldWidth } from './battlefield.ts'
import { defendVanguard, defenseRounds, distance } from './tactics.ts'
import {
  interventions,
  fleetAt,
  forces,
  mediate,
  canMediate,
  projectedWinner,
  sendAid,
  signPact,
  aidCost,
} from './war.ts'
import {
  labels,
  preferences,
  persist,
  rebind,
  bindings,
  actions,
  keyLabel,
  type Action,
} from './preferences.ts'
import { actLabel, counsel, curtain, decide, stakes, options, pending, lastWords, chapters, numerals, length as chapterCount } from './story.ts'
import { timeline } from './timeline.ts'
import {
  advance,
  dispatch,
  freighter,
  hail,
  hailWait,
  lanes,
  patrolPort,
  price,
  route,
  stations,
  sectors,
  factions,
  supplied,
  support,
} from './frontier.ts'
import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource/comic-neue/latin-700-italic.css'
import './style.css'
import './personnel.css'
import './title.css'
import './comic.css'
import './charts.css'
import './council.css'
import './sea.css'
import './print.css'
import './grit.css'
import './deck.css'
import './aboard.css'
import './starmap.css'
import './briefs.css'
import {
  createElement,
  Orbit,
  Film,
  SkipForward,
  RotateCcw,
  RotateCw,
  Radar,
  Waypoints,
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
  ArrowUpRight,
  CalendarDays,
  Coins,
  Mouse,
  Scan,
  Minus,
  Plus,
  Swords,
  Flag,
  Radio,
  ScrollText,
  ChevronLeft,
  ChevronRight,
  Navigation,
  Eye,
  HeartPulse,
  Package,
  BedDouble,
  ChevronsUp,
  DoorOpen,
  Flame,
  Cpu,
  Rocket,
  AlertTriangle,
  type IconNode,
  Star,
} from 'lucide'
import {
  ports,
  prizeBonus,
  missions,
  upgrades,
  newGame,
  maxHull,
  maxShield,
  available,
  story,
  repair,
  upgrade,
  tiers,
  refitCost,
  jump,
  resolve,
  type Campaign,
  type Upgrade,
  type Mission,
  worn,
} from './campaign.ts'
import { muster as musterCrews } from './engineering.ts'
import {
  active,
  boardShip,
  canSecure,
  canAid,
  canAce,
  choreCost,
  nearAid,
  visible,
  living,
  storyDeck,
  grid as tacticalCells,
  expand,
  canBreak,
  canStrike,
  canThrow,
  canSuppress,
  meleePower,
  guardBonus,
  reactionShots,
  flanked,
  canOpen,
  doorClosed,
  spotted,
  act,
  endTurn,
  chance,
  result,
  covered,
  dashes,
  factors,
  moves,
  reach,
  routeTo,
  type Unit,
  type Tactical,
} from './tactics.ts'
import { decodeCheckpoint } from './save.ts'
import { assignDuty, duties, fit as spareHand, hearOut, knock, onWatch, posted, scenes, type Duty, type Scene } from './quarters.ts'
import { duePromotion, eligible, leadership, leads, medals, met, overlooked, pasts, pay, promote, relieve, vacancies } from './roster.ts'
import { expired, mortarPower, ranged, pinPower, splash } from './tactics.ts'
import { account, plightReport, plightStakes, terms, sideReport, bond, endow, friends, callers, fundPrice, gifts, name as reputationName, names, raise, ransom, recall, aside, reckoning, reckonings, refuses, remark, settle as answer, steadiness, type Option, type Reckoning } from './conduct.ts'
import { canExecute, canFinish, canHeal, canTake, crossfired, finish as wrap } from './tactics.ts'
import {
  classes,
  callSign,
  deployed,
  limit,
  patrol,
  repairBill,
  repairEscort,
  toggleEscort,
  recover,
  type Escort,
} from './fleet.ts'
import {
  profiles,
  equipment,
  customize,
  train,
  retrain,
  treat,
  rebuild,
  stats,
  rank,
  ranks,
  kit,
  hire,
  assignRanger,
  ready,
  bedrest,
  rest,
  equip,
  settleSquad,
  recovery,
  lifeline,
} from './roster.ts'
import { views, magnifications } from './tacticalCamera.ts'
import {
  system,
  scan,
  investigate,
  research,
  expeditions,
  expedition,
  awayTeam,
  strangeDeck,
  surveyForce,
  freshSweep,
  fading,
  lapsed,
  promises,
  dataLeft,
  projects,
  cultures,
  anomalies,
  biomes,
  signatures,
  surveyKinds,
  rewards,
  tradePrices,
} from './survey.ts'
import { aboard, coming, start as ashore, type Tab } from './aboard.ts'
import { voyage } from './starmap.ts'
import { ringing, takeCall } from './briefs.ts'
import { assign, canGo, comeHome, decide as settleBox, decks, fight, fitShip, jobById, land, mood, newTale, party, pickTeam, plans as councilPlans, read as readComic, sail, signOn, swap, taleKey, unread } from './tale.ts'
import { talkers } from './mess.ts'
import { adrift, glide, sway } from './tactics.ts'
import * as view from './view.ts'
import * as audio from './audio.ts'
import { story as opening, type Scene as Scenery } from './cinema.ts'
import { boards, chapters as acts, comics, friends as wingmates, last as newest } from './missions.ts'
import { drawnFace, faces, framing, portrait as likeness, captionPage, speechPage, talkPage, thirtyTwo, wordsOf, type Beat, type Who } from './pages.ts'
import { sequence, tileX, tileZ, trail } from './playback.ts'
import { rigId } from './opposition.ts'
import type { Cue } from './tactics.ts'

const ui = document.querySelector<HTMLElement>('#ui')!
const key = 'rangers-meridian-v1'
const fresh = () => newGame(Math.floor(Math.random() * 4294967296))
// A save from the other campaign is somebody else's save.
function read(slot: string) {
  const saved = decodeCheckpoint(localStorage.getItem(slot))
  return saved && !!saved.tale === (slot === taleKey) ? saved : undefined
}
function restore(): Campaign {
  try {
    return read(key) ?? fresh()
  } catch {
    /* Storage may be unavailable in private mode. */
  }
  return fresh()
}
function stored() {
  try {
    return !!read(key)
  } catch {
    return false
  }
}
// The game opens on the title. The opening plays before a new campaign.
let stage: 'title' | 'intro' | 'reckoning' | 'card' | '' = 'title'
let underway = stored()
let chapter = 0,
  chapterTime = 0,
  replay = false
const prefs = preferences()
const keyName = (k: Action) => keyLabel(prefs.keys[k])
let incoming: Campaign | undefined, binding: Action | undefined
const trial = [...Object.keys(wingmates), ...Object.keys(decks)].find((id) => id === new URLSearchParams(location.search).get('fight')) ?? ''
const wanted = new URLSearchParams(location.search)
// ?after=2 to ?after=12 go to the mess after that mission.
const gap = Number(wanted.get('after')), after = gap >= 2 && gap <= newest ? gap : 0
const issue = Number(wanted.get('act')), skip = (issue >= 2 && issue <= 4) || !!after
let g = restore()
// The old campaign waits here while the new one's being played.
let shelved: Campaign | undefined
let place = ashore()
let lastLeaf = ''
const slot = () => (g.tale ? taleKey : key)
function savedTale() {
  try {
    return read(taleKey)
  } catch {}
}
function begin(saved?: Campaign) {
  shelved ??= g
  g = saved ?? newTale(Math.floor(Math.random() * 4294967296))
  // A save from before somebody could sign on may have already done what they asked.
  signOn(g)
  place = ashore()
  stage = ''
  panel = ''
  selectedRanger = 0
  let cut = false
  try {
    cut = !!localStorage.getItem(taleKey + '-out')
  } catch {}
  save()
  render()
  if (cut) feedback('The game closed with a job half done, so it never happened.')
}
// Orders given aboard, in the new campaign. Anything else on this list belongs to the old one.
const shared = ['', 'settings', 'controls', 'light', 'contrast', 'cinema', 'warn', 'still', 'audio', 'bind', 'defaults', 'export', 'titleScreen', 'gear', 'weapon', 'train', 'retrain']
let arrived = false
function orderAboard(id: string) {
  const [cmd, arg = ''] = id.split(':'), i = Number(arg), t = g.tale!
  if (!cmd.startsWith('t-')) return false
  // From the map, you see her get there first.
  if (place.tab === 'map' && !arrived && (cmd === 't-sail' || (cmd === 't-go' && canGo(g, arg)))) {
    const ship = ui.querySelector<HTMLElement>('.kestrel')
    if (ship && !prefs.still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const saved = g
      voyage(ship, () => {
        // Unless somebody's gone back to the title screen in the meantime.
        if (g !== saved || stage || battle || tactical || place.tab !== 'map') return
        arrived = true
        orderAboard(id)
        arrived = false
      })
      return true
    }
  }
  if (cmd === 't-tab') place = { ...ashore(), tab: arg as Tab }
  if (cmd === 't-call') place.call = true
  if (cmd === 't-brief') {
    takeCall(t)
    place.call = false
  }
  if (cmd === 't-plan' && t.step === 'table' && (!arg || Object.hasOwn(councilPlans, arg))) t.plan = arg
  if (cmd === 't-box') {
    settleBox(g, arg)
    audio.play('door', { gain: 0.4, rate: 0.5 })
  }
  if (cmd === 't-sail') {
    sail(g)
    place = ashore()
    audio.play('door', { gain: 0.6, rate: 0.7 })
  }
  if (cmd === 't-news') {
    delete t.news
    place = ashore()
  }
  if (cmd === 't-again') t.heard = t.heard.filter((id) => id !== 'end')
  if (cmd === 't-talk' && talkers.includes(i)) place = { ...ashore(), talk: i }
  if (cmd === 't-item') place.item = arg
  if (cmd === 't-say') place.said = i
  if (cmd === 't-heard') {
    if (!t.heard.includes(arg)) t.heard.push(arg)
    place = ashore()
  }
  if (cmd === 't-pick') {
    selectedRanger = i
    place.item = ''
  }
  if (cmd === 't-team') assign(g, selectedRanger, i)
  if (cmd === 't-fix') {
    const before = g.hull
    repair(g)
    if (g.hull > before) {
      if (g.hull === maxHull(g)) place.fitted = 'hull'
      audio.play('armor', { gain: 0.4, rate: 0.8 })
    }
  }
  if (cmd === 't-fit' && fitShip(g, arg as Upgrade)) {
    place.fitted = arg as Upgrade
    audio.play('heal', { gain: 0.35 })
  }
  if (cmd === 't-swap' && place.muster) {
    const { job, team } = place.muster
    place.muster.team = swap(g, job, team, selectedRanger, i)
    if (place.muster.team !== team) {
      selectedRanger = i
      audio.play('reload', { gain: 0.35 })
    }
  }
  if (cmd === 't-kit' && place.muster) {
    const [who, item] = arg.split('-')
    selectedRanger = Number(who)
    place.item = item
  }
  // A squad job stops at the airlock first, to see who's coming.
  if (cmd === 't-go' && canGo(g, arg) && decks[arg] && place.muster?.job !== arg) {
    const team = party(g, arg)
    place = { ...ashore(), muster: { job: arg, team, from: place.tab === 'lockers' || place.tab === 'workshop' ? '' : place.tab } }
    selectedRanger = team[1]
  } else if (cmd === 't-go' && canGo(g, arg)) {
    const muster = place.muster
    audio.play('door', { gain: 0.6, rate: 0.7 })
    mission = jobById(arg)
    withdrawing = turnedBack = false
    panel = ''
    place = ashore()
    if (mission.enemies.length) {
      battle = fight(g, arg)
      battle.warn = prefs.warn || t.step !== 'home'
      battle.lesson = arg === 'tale-ambush'
    } else {
      // Somebody who's only covering for the sickbay goes back to it afterwards.
      if (muster && muster.team.join() !== party(g, arg).join()) pickTeam(g, muster.team)
      tactical = land(g, arg, muster?.team)
    }
  }
  save()
  render()
  return true
}
// The outcome stays on screen after the campaign has recorded the choice.
let verdict: { matter: Reckoning; option: Option } | undefined
let captives = 0
let panel = '',
  mission: Mission = missions[0],
  won = false,
  battle: Battle | undefined,
  tactical: Tactical | undefined
let saving = true
let feedbackTimer = 0
function feedback(msg: string) {
  const el = document.querySelector('#feedback')!
  el.textContent = msg
  clearTimeout(feedbackTimer)
  feedbackTimer = window.setTimeout(() => (el.textContent = ''), 3200)
}
function save() {
  // Nothing that happens in a drill is written down.
  if (tutor || trial || skip) return
  // Browsing the title menu must not create or replace a campaign.
  if (stage === 'title' && !underway) return
  try {
    localStorage.setItem(slot(), JSON.stringify(g))
    // The save is from before you launched. This is how the next session knows.
    if (battle || (tactical && !tactical.drill && !tactical.settled)) localStorage.setItem(slot() + '-out', mission.title)
    else localStorage.removeItem(slot() + '-out')
  } catch {
    saving = false
    feedback('Storage unavailable. Progress lasts for this session.')
  }
}
// Follow a combat cue with the sounds of its weapon, impact and casualties.
// The progress marks match the animation in playback.ts.
const marks = { release: 0.29, contact: 0.47 }
function weaponSound(t: Tactical, cue: Extract<Cue, { kind: 'fire' }>) {
  const u = t.units[cue.actor]
  if (cue.attack === 'melee') return 'blade' as const
  return u.body === 'walker' ? ('railgun' as const) : u.body === 'drone' ? ('pulse' as const) : audio.shots[rigId(u)]
}
// Who speaks after a shot: the shooter over a kill, the target over a wound,
// and whoever is still standing over a fallen Ranger.
function chatter(t: Tactical, cue: Extract<Cue, { kind: 'fire' }>, delay: number) {
  const u = t.units[cue.actor], v = t.units[cue.target]
  if (!u || !v || !cue.hit || cue.attack === 'suppress') return
  if (!u.hostile) {
    if (cue.execution) audio.bark(rigId(u), 'execute', delay + 0.5)
    else if (cue.down) audio.bark(rigId(u), 'kill', delay + 0.5)
  } else if (cue.down) {
    const witness = t.units.find((x) => !x.hostile && x.hp && x !== v)
    if (witness) audio.bark(witness.id, 'down', delay + 0.4)
  } else audio.bark(v.id, 'hurt', delay + 0.25)
}
function impact(t: Tactical, cue: Extract<Cue, { kind: 'fire' }>, delay = 0) {
  chatter(t, cue, delay)
  if (!cue.hit) {
    if (cue.attack !== 'suppress') audio.play('ricochet', { gain: 0.5, delay })
    return
  }
  audio.play('armor', { gain: 0.8, delay })
  if (!cue.down) return
  // Only a ship gets to die like a ship.
  if (rigId(t.units[cue.target]) < 0) audio.play('wreck', { gain: 0.5, rate: 1.7, delay: delay + 0.16 })
  else audio.play('collapse', { gain: 0.8, delay: delay + 0.16 })
}
const weaponPitch = (t: Tactical, cue: Extract<Cue, { kind: 'fire' }>) => (cue.attack === 'melee' ? 1 : audio.pitch[rigId(t.units[cue.actor])] ?? 1)
function deckSounds(t: Tactical) {
  const wait = view.deckWait(t)
  for (const { cue, start, length } of sequence([...t.cues]).clips) {
    const at = (u: number) => (wait + start + length * u) / 1000
    if (cue.kind === 'step') audio.play('step', { gain: 0.55, delay: at(0.3), vary: 0.12 })
    if (cue.kind === 'heal') audio.play('heal', { delay: at(0) })
    if (cue.kind === 'reload') {
      audio.play('reload', { gain: 0.8, delay: at(0.1) })
      audio.bark(t.units[cue.actor].id, 'reload', at(0.1))
    }
    if (cue.kind === 'blast') audio.play('blast', { delay: at(cue.grenade ? 0.51 : 0.12) })
    if (cue.kind === 'fire') {
      audio.play(weaponSound(t, cue), { rate: weaponPitch(t, cue), delay: at(cue.attack === 'melee' ? 0.4 : marks.release) })
      impact(t, cue, at(marks.contact))
    }
  }
}
function fleetSounds(b: Battle) {
  if (b.breaks.length) audio.play('hull-buckle', { gain: 0.46, pan: 0.4, delay: 0.24, rate: 0.76 })
  // These off-screen events arrive at contact. Wing relief rounds already
  // have their own launch and impact in the gunnery console.
  for (const shot of b.shots) {
    if (shot.from.startsWith('w') || shot.kind === 'miss') continue
    const pan = shot.from.startsWith('e') ? -0.5 : 0.5
    const hit = shot.shielded ? 'hull-barrier' : shot.kind === 'torpedo' ? 'hull-torpedo' : shot.heavy ? 'hull-slug' : 'hull-salvo'
    audio.play(hit, { gain: shot.heavy ? 0.42 : 0.28, pan, rate: 0.86 })
  }
}
const iconCache = new Map<IconNode, string>()
function icon(data: IconNode) {
  if (!iconCache.has(data)) iconCache.set(data, createElement(data).outerHTML)
  return iconCache.get(data)!
}
function btn(action: string, label: string, cls = '', disabled = false, title = '', style = '') {
  // No keyboard, no shortcut hints.
  return `<button class="${cls}" ${style ? 'style="' + style + '"' : ''} data-act="${action}" ${disabled ? 'disabled' : ''} ${title ? 'title="' + title + '" aria-label="' + title + '"' : ''}>${label}</button>`
}
function escapeText(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
const fmt = (n: number) => n.toLocaleString('en-US')
const day = () => String(g.day).padStart(2, '0')
const money = (n: number) => fmt(n) + ' CR'
const kind = (m: Mission) =>
  m.id.startsWith('contact-') ? 'Unknown contact' : m.raid ? 'Strike contract' : m.side !== undefined
    ? 'Fleet clash'
    : m.id.startsWith('watch-') || m.id.startsWith('patrol-') || m.id.startsWith('lifeline-')
      ? 'Repeatable'
      : m.story
        ? 'Story mission'
        : m.id === 'line'
          ? 'Fleet action'
          : 'Side contract'
const combatType = (m: Mission) =>
  m.plan && m.enemies.length
    ? 'Ship combat + boarding'
    : hasBoarders(m)
    ? 'Ship + deck defense'
    : m.capture
      ? 'Ship capture'
      : m.enemies.length
        ? 'Ship combat'
        : 'Squad tactics'
const bar = (n: number, max: number, cls = '') =>
  `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, (n / max) * 100))}%"></i></span>`
function header() {
  const tab = (id: string, label: string, i: IconNode) =>
    btn(
      id,
      icon(i) + label,
      (panel === 'research' ? 'explore' : panel === 'loadout' ? 'command' : panel) === id ? 'on' : '',
    )
  return `<header><div class="brand" aria-label="The Coyotes of Kestrel 9"><span>The Coyotes<small>of Kestrel 9</small></span></div>
    <nav>${tab('', 'Bridge', Orbit)}${tab('command', 'Command' + (promotionsDue(g.command).length ? '<i class="dot"></i>' : ''), Shield)}${tab('map', 'Sector map', MapIcon)}${tab('explore', 'Explore', Radar)}${tab('fleet', 'Fleet', Waypoints)}${tab('yard', 'Shipyard', Wrench)}${tab('crew', 'Squad' + (g.roster.members.some((_, i) => duePromotion(g, i)) ? '<i class="dot"></i>' : ''), Users)}${tab('quarters', 'Quarters' + (g.quarters.open ? '<i class="dot"></i>' : ''), BedDouble)}</nav>
    <div class="resources"><span>${icon(CalendarDays)} DAY ${day()}</span><span class="gold">${icon(Coins)} ${money(g.credits)}</span></div>
    <div class="tools">${btn('audio', icon(prefs.sound ? Volume2 : VolumeX), '', false, prefs.sound ? 'Mute' : 'Enable sound')}${btn('settings', icon(Settings), '', false, 'Settings')}</div></header>`
}
function status() {
  const row = (i: IconNode, label: string, n: number, max: number, c: string) =>
    `<div class="stat ${c}">${icon(i)} ${label} ${bar(n, max, 'segments')}<strong>${n}<em> / ${max}</em></strong></div>`
  return `<div class="status"><div class="overline">Ship status <i></i>${btn('log', icon(ScrollText) + ' Log', 'log', false, 'Captain’s log')}</div>
    ${row(Hexagon, 'Hull', g.hull, maxHull(g), 'mint')}${row(Shield, 'Shields', maxShield(g), maxShield(g), 'blue')}${row(Zap, 'Reactor', 16, 16, 'orange')}</div>`
}
function home() {
  const clash = g.war.clash
  const next = story(g)
  const objective = next
    ? next.port !== g.port
      ? 'Jump to ' + ports[next.port] + ' to follow the signal.'
      : next.id === 'echo'
        ? 'Investigate the distress signal in Echo Drift.'
        : next.id === 'relay'
          ? 'Board Relay Seven and recover its logs.'
          : next.id === 'gate'
            ? 'Break the blockade at Meridian Gate.'
            : combatType(next) + ' at ' + next.location + '.'
    : 'The report’s filed. The frontier hasn’t read it. There’s still work on the board.'
  return `<div class="identity">
    <div class="overline gold"><b class="stripes"></b> Ranger-class dreadnought</div>
    <h1>Kestrel 9</h1>
    ${btn('map', '<span class="dot"></span> Docked <span class="slash">/</span> ' + ports[g.port] + icon(ChevronRight), 'dock')}
    ${clash ? btn('locate:' + clash.port, icon(Swords) + ' Fleet clash · ' + ports[clash.port] + ' · ' + (clash.deadline - g.day) + 'd left', 'clashLink') : ''}
    ${g.frontier.alarm >= 0 ? btn('plot:' + g.frontier.alarm, icon(Radio) + ' SOS · ' + ports[g.frontier.alarm] + ' falls in ' + (g.frontier.deadline - g.day) + 'd', 'clashLink sos', false, 'Raiders are at the port. Nobody answers, and it changes hands. −1 standing') : ''}
    ${g.contacts.open ? btn(inReach(g) ? 'contact' : 'plot:' + g.contacts.port, icon(Radar) + (inReach(g) ? ' Unknown contact alongside' : ' Unknown contact · ' + ports[g.contacts.port] + ' · ' + daysHere() + 'd'), 'clashLink odd', false, contacts[g.contacts.open].trace) : ''}
    </div>
    <div class="hud">${status()}
    <div class="mission">
      <div class="overline gold">${icon(Crosshair)} ${next ? actLabel(next.story).split(' / ')[0] + ' / Mission ' + next.story + ' of ' + chapterCount : 'Campaign complete'}</div>
      <h2>${next?.title || endingTitle()}</h2><p>${objective}</p>
      ${btn('board', icon(ScrollText) + ' Mission board ' + icon(ArrowRight), 'primary full')}
      ${btn('campaign', icon(Film) + 'The story so far', 'secondary full')}
      ${g.quarters.open ? btn('quarters', icon(BedDouble) + profiles[scenes[g.quarters.open].who[0]].name + ' wants a word', 'secondary full') : ''}
      ${next ? '' : btn('ending', icon(Film) + 'Watch the ending', 'secondary full')}
      ${!g.completed.length && !(prefs.ship && prefs.squad) ? btn('training', icon(Crosshair) + 'New to this? Run the drills', 'secondary full') : ''}
    </div></div>`
}
const endingTitle = () =>
  g.finale === 'shift' ? 'Back to Work' : g.finale.startsWith('volunteer') ? 'One Shift' : g.finale === 'tolliver' ? 'Continuity of Service' : g.finale === 'charter' ? 'Somebody Else’s Shift' : 'Under New Management'
function title(text: string, tag: string) {
  return `<div class="panelHead"><div><div class="overline gold"><b class="stripes"></b>${tag}</div><h2>${text}</h2></div>${btn('', icon(X), 'close', false, 'Back to bridge')}</div>`
}
function postings() {
  const jobs = available(g)
  if (g.fleet.length || !jobs.length) jobs.push(patrol(g))
  jobs.unshift(...interventions(g))
  const response = dispatch(g)
  if (response) jobs.unshift(response)
  const strange = inReach(g) && contactJob(g)
  if (strange) jobs.unshift(strange)
  jobs.push(redWatch(g), lifeline(g), ...contracts(g), ...expeditions(g))
  return jobs
}
// What the squad would tell you if you asked before launching.
function threat(m: Mission) {
  const score = m.enemies.length
    ? m.enemies.length + Number(m.side !== undefined) + Number(!!m.capture) + Number(m.enemies.includes('machine'))
    : m.raid ? { hunt: 1, hostage: 2, sabotage: 3 }[m.raid] : ({ sanctuary: 2, signal: 2, vault: 3, relay: 2, voices: 3, errand: 1, levy: 2, toll: 3, ledger: 3 } as Record<string, number>)[m.id] ?? (m.story && m.story < 5 ? 2 : m.story || m.site !== undefined ? 3 : m.id.startsWith('contact-') ? 2 : 1)
  return Math.max(1, Math.min(3, score))
}
// What the yard would fit before sending anybody into this, and whether it's fitted.
function refit(m: Mission): [string, boolean] | undefined {
  if (!m.enemies.length || !m.story || m.story < 3) return
  const want = m.id === 'dawn' ? 2 : 1
  const done = g.level.guns >= want && g.level.armor >= want && (want < 2 || g.level.shield >= want)
  return ['Guns ' + want + ' · Armour ' + want + (want > 1 ? ' · Shields ' + want : ''), done]
}
function board(strikes = false) {
  return (
    title(strikes ? 'Strike contracts' : 'Mission board', ports[g.port]) +
    (strikes ? '<p>Each strike deploys your active squad and the first fit recruit in reserve. Two more enemies arrive partway through.</p>' : '') +
    (strikes ? contracts(g) : postings())
      .sort((a, b) => b.story - a.story || Math.abs(a.port - g.port) - Math.abs(b.port - g.port))
      .map((m) =>
        btn(
          'brief:' + m.id,
          `<span class="badge">${icon(m.story ? Crosshair : m.id === 'line' ? Swords : Flag)}</span><span><small class="gold">${m.story ? 'Next in the story' : kind(m)} · ${combatType(m)}</small>
      <h3>${m.title}</h3><span class="sub">${ports[m.port]} · ${m.location} · ${m.port === g.port ? 'Here' : duration(m.port) + ' away'} · <b class="${threat(m) > 2 ? 'red' : threat(m) > 1 ? 'gold' : 'mint'}">${['Low', 'Moderate', 'High'][threat(m) - 1]} threat</b></span></span><span class="reward">${money(m.reward)}</span>${icon(ChevronRight)}`,
          'contract',
        ),
      )
      .join('') +
    (strikes ? quiet(g).map((raid) => `<p class="hint">${raids[raid].title} · Done. Quiet until day ${g.strikes[raid]}.</p>`).join('') : '') +
    btn('map', icon(MapIcon) + ' Sector map', 'secondary full')
  )
}
// A department head comments only when their advice applies to the current order.
function comms(department: number, lines: [string, string]) {
  const id = g.command.heads[department]
  if (id < 0) return ''
  return `<div class="transmission"><span style="${portraitPosition(id)}"></span>
    <div><small class="gold">${officers[id].name} / ${departments[department]}</small>
    <p>“${lines[id % 2]}”</p></div></div>`
}
function portraitPosition(id: number) {
  return '--px:' + (id < 8 ? id % 4 : 4) * 25 + '%;--py:' + (id < 4 || id === 8 ? 0 : 100) + '%'
}
function advice(m: Mission) {
  if (!m.enemies.length)
    return comms(1, [
      'Keep them behind cover. I’m out of the good stretchers.',
      'I’ve padded the suits. It turns a funeral into a limp.',
    ])
  if (hasBoarders(m))
    return comms(1, [
      'Get the deck crew behind the pressure doors. I’ll keep a trauma team here in case we have to seal them.',
      'Send the Rangers if they’re fit. I’ve reinforced their suits for close combat.',
    ])
  if (m.capture)
    return comms(2, [
      'Take her alive. My gunners can have her shields out before the shuttle goes in.',
      'Put a torpedo through their guns before they fire. I want that ship in one piece.',
    ])
  if (m.enemies.length > 1)
    return comms(3, [
      'Their shields drop a beat every nine seconds. Be rude about it.',
      'Keep power in the engines. I can slip between their shots, but not if you starve me.',
    ])
  return comms(0, [
    'Alpha has the guns. Bravo has the shields. Send one of them aft if the hangar opens up.',
    'I’ve stretched the shields as far as they go. Don’t park anything you like at the edges.',
  ])
}

const quote = ([id, line]: [number, string]) =>
  `<div class="transmission">${portrait(id)}<div><small class="gold">${profiles[id].name}</small><p>“${line}”</p></div></div>`
// He'll never raise his voice. That's how you know what he is.
const tolliver: Record<string, string> = {
  auction: 'You’ve been through my gates four hundred times, Captain, and you never once asked what held them open. Nobody does. I’m not cross. I’d just like you on this side of the desk.',
  ninth: 'Every child on this frontier gets their medicine by Tuesday, because somebody, somewhere, doesn’t get to go home. I’d like you to tell me which Tuesday you’d have given back.',
}
const villain = (line?: string) =>
  line ? `<div class="transmission"><span class="portrait tolliver"></span><div><small class="gold">Tolliver · Comptroller</small><p>“${line}”</p></div></div>` : ''
function squadRemark(m: Mission) {
  const memory = recall(g, m.id)
  const newer = aside(g, m.id)
  return (memory ? quote(memory) : '') + quote(remark(g, m.id)) + (newer && !memory ? quote(newer) : '')
}
// The Concession hires in. Nobody on its books would call themselves a raider.
const forceName = (m: Mission, force: keyof typeof formations) =>
  ({ toll: 'Contract guards', ninth: 'Contract guards', errand: 'Dockers with rifles', ledger: 'Audit machines', levy: 'Salvage crew' } as Record<string, string>)[m.id] ?? formations[force].name
// Break the Perpetuity's escort once and it stays broken.
const cleared = (m: Mission) => m.id === 'ninth' && !!g.conduct.deeds.escort
const stills = ['echo', 'line', 'relay', 'rescue', 'gate', 'prize', 'voices', 'seal', 'witness', 'vault', 'convoy', 'sanctuary', 'heir', 'signal', 'dawn']
const laterStills = ['toll', 'auction', 'bounty', 'errand', 'ledger', 'ninth', 'muster']
function still(m: Mission) {
  const late = laterStills.indexOf(m.id)
  if (late >= 0) return `<div class="still" role="presentation"><i class="late" style="background-position:${(late % 4) * 100 / 3}% ${Math.floor(late / 4) * 100}%"></i></div>`
  const i = stills.indexOf(m.id)
  if (i < 0 && m.enemies.length) return ''
  const n = i < 0 ? 15 : i
  return `<div class="still" role="presentation"><i style="background-position:${(n % 4) * 100 / 3}% ${Math.floor(n / 4) * 100 / 3}%"></i></div>`
}
// What the last order's still doing.
const orderLeft = (b: Battle) => (b.clean ? 'next volley' : b.doors || b.ghost || b.rush ? seconds(b.doors || b.ghost || b.rush) : '')
function rivalLine(t: Tactical) {
  const e = t.units.find((v) => v.role === adjuster && v.hp && !v.yielded)
  if (e && spotted(t, e.pos)) return '<div class="waveReadout crane">' + icon(Users) + (quits(e) ? t.elusive ? 'Crane leaves next turn' : e.suppressed ? 'Crane · Pinned. End the turn and she gives up' : 'Crane leaves next turn. Pin her' : 'Crane · Leaves at ' + Math.floor(e.max * 0.4) + ' HP' + (t.elusive ? '' : '. Pin her')) + '</div>'
  return t.wise ? '<div class="waveReadout crane" title="' + filed[t.wise].done + '">' + icon(Users) + (g.tale ? 'Caretaker adapted · ' : '') + { grenade: 'They get down · Grenades −2', watch: 'They know your angles · Overwatch −20', melee: 'They hit back · Melee costs you 2 HP', long: 'They keep moving · −15 aim past 6 tiles' }[t.wise] + '</div>' : ''
}
// Somebody's keeping notes.
function rivalBrief(m: Mission) {
  if (m.enemies.length && !m.plan) return ''
  const k = sideJobs[m.id] ? briefed(g, m.id) : undefined
  if (!k && !expected(g, m.id)) return ''
  const here = expected(g, m.id), effect = [k && filed[k].done + '.', here && g.rival.met ? 'She’ll be there herself. Hurt her and she leaves. If she’s pinned when she tries, she gives up.' : ''].filter(Boolean).join(' ')
  if (here && !g.rival.met) return '<p class="hint crane">A woman in a grey coat has been asking at the docks what you cost to run. She also wanted to know what day you left for the gate, and nobody could tell her.</p>'
  return '<div class="transmission"><span class="portrait crane"></span><div><small class="gold">Crane · Loss adjuster' + (k ? ' · From her notes' : '') + '</small><p>“' + (here && asks[m.id] ? asks[m.id] : k ? filed[k].seen + '.' : 'I’ll be along. Don’t tidy up.') + '”</p><p class="effect">' + effect + '</p></div></div>'
}
// Two clocks, and whatever's in the cold bag.
function sideBrief(m: Mission) {
  const job = m.enemies.length && !m.plan ? undefined : sideJobs[m.id], done = g.conduct.deeds['side-' + m.id] === 'bad'
  const { red, rota } = g.conduct.locker, squad = !m.enemies.length
  return (job ? '<p class="hint">Two clocks on this one. The job has a time limit' + (done ? '.' : ', and somebody else on the deck has a shorter one. They’re marked in violet. Helping them takes one Ranger a whole turn beside them.') + '</p>' : '') +
    (squad && (red || rota) ? '<p class="hint">From Mrs Thrale: ' + [red ? 'red ampoules (3 AP in rounds 1 and 2, 1 AP in round 4)' : '', rota ? 'their rota (reinforcements two rounds late, if there are any)' : ''].filter(Boolean).join(' and ') + '. ' + (g.conduct.stow ? 'You’re leaving them aboard.' : 'One of each is used when you launch, even if you withdraw.') + '</p>' + btn('stow', g.conduct.stow ? 'Take them with you' : 'Leave them aboard', 'secondary') : '')
}
function brief(m: Mission) {
  if (cleared(m)) m = { ...m, enemies: [], briefing: 'The escort’s gone. The Perpetuity’s drifting where you left it, with the lights on and dinner going cold. Four Rangers, one shuttle. Get upstairs and through the bodyguard with the gold star before the launch leaves.' }
  const squadRequired = !m.enemies.length || !!m.capture || !!m.plan
  const team = m.raid || m.plan ? strikeTeam(g) : g.roster.slots
  const force = m.raid ? raids[m.raid].force : m.id.startsWith('contact-') ? 'machine' : m.site === undefined ? missionForce(m.id, g.roster.rescues) : surveyForce(system(g.survey, m.port), m.site)
  const blocked = squadRequired && !ready(g)
  const here = g.port === m.port,
    escort = m.enemies.length && support(g, m)
  const unprepared = m.id === 'gate' && !escort && !deployed(g).length && !refit(m)?.[1]
  const briefing =
    m.id === 'line' && g.completed.includes('gate')
      ? 'Two patrol frigates are pinned down at Palisade. Break the blockade to secure the new crossing.'
      : tell(g, m.briefing)
  return (
    title(m.title, m.story ? actLabel(m.story) + ' · ' + m.story + ' / ' + chapterCount : kind(m)) +
    `<div class="missionBrief"><div><div class="line">${icon(Navigation)} ${m.side !== undefined ? m.location : ports[m.port] + ' / ' + m.location}</div>
    ${still(m)}${m.id === 'muster' ? musterRoll() : ''}<p>${briefing}</p>
    ${planLine(m)}
    ${squadRemark(m)}
    ${m.raid || (m.plan && !m.enemies.length) ? '<p class="hint">Two reinforcements arrive on round ' + raidWave(m.raid ?? setPieces[m.plan!].mode) + '. Live conduits deal 3 damage at round end. Use Break cover on the generator to shut them down.</p>' : advice(m)}
    ${worn(g, m.id) ? '<p class="hint">' + (m.enemies.length ? 'They haven’t had time to patch what you did to them. Every hull starts −' + 8 * worn(g, m.id) + '%' + (squadRequired ? ', and their aim’s off by ' + 6 * worn(g, m.id) : '') : 'They’ve had no sleep since the last time you came. Their aim −' + 6 * worn(g, m.id) + (worn(g, m.id) > 1 ? ', and ' + (worn(g, m.id) - 1) + ' fewer on the way' : '')) + '.</p>' : ''}
    ${squadRequired && onWatch(g) ? '<p class="hint">' + posted(g, 'watch').map((i) => profiles[i].name).join('') + ' has been listening in. Their reinforcements will be a round late' + (onWatch(g) > 1 ? ', and the squad gets 5 aim' : '') + '.</p>' : ''}
    ${hasBoarders(m) ? '<p class="warning">Hostile pod inbound. Defend the hangar in four rounds or seal the deck at a cost to hull and crew.</p>' : ''}
    </div><div><div class="info"><div>Operation <strong>${combatType(m)}</strong></div>
    <div>${m.enemies.length ? 'Opposition' : 'Deployment'} <strong>${m.enemies.length ? m.enemies.length + ' hostile vessel' + (m.enemies.length > 1 ? 's' : '') : team.length + ' Rangers'}</strong></div>
    ${!m.enemies.length ? '<div>Opposition <strong>' + forceName(m, force) + '</strong></div>' : ''}
    ${m.enemies.length && deployed(g).length ? '<div>Escort wing<strong>' + deployed(g).map(callSign).join(' · ') + '</strong></div>' : ''}
    ${escort ? '<div>Allied support <strong>' + escort + ' ship' + (escort === 1 ? '' : 's') + '</strong></div>' : ''}
    <div>Threat <strong class="${threat(m) > 2 ? 'red' : threat(m) > 1 ? 'gold' : 'mint'}">${['Low', 'Moderate', 'High'][threat(m) - 1]}</strong></div>
    ${refit(m) ? '<div>Advised refit <strong class="' + (refit(m)![1] ? 'mint' : 'red') + '">' + refit(m)![0] + '</strong></div>' : ''}
    <div>Reward <strong class="gold">${money(m.reward)}</strong></div>
    ${m.enemies.length && !m.plan ? '<div>Fleet prize + salvage <strong class="gold">+' + money(prizeBonus) + '</strong></div>' : ''}</div>
    ${m.enemies.length && m.plan ? '<p class="hint">Two fights, one after the other. The shuttle’s kept back for the yacht, so you can’t board the escort. If the squad doesn’t make it, the escort stays dead.</p>' : ''}
    ${m.enemies.length && !m.plan && !unprepared ? '<p class="hint">' + (m.capture ? 'You have to take this one alive.' : 'You can take this one alive. Press Take alive [' + keyName('boarding') + '] and your guns will spare the hull.') + ' Knock out her guns and her shields, hole her, then send the squad for the bridge. One shuttle per battle. Captured hulls join your fleet on victory.</p>' : ''}
    ${btn('manageSquad', icon(Users) + (ready(g) ? team.map((id) => profiles[id].name).join(' · ') : blocked ? 'Squad injured · Rest or replace' : 'Squad injured · Boarding unavailable') + icon(ChevronRight), 'secondary full')}
    ${sideBrief(m)}
    ${rivalBrief(m)}
    ${unprepared ? '<p class="warning">Refit first. You’ll have better odds with support. Bring a frigate from Hold the Line, or fit guns and armour, then knock out their shields before anything else.</p><div class="prefs">' + btn('brief:line', 'Hold the Line', 'secondary full') + btn('yard', 'Visit shipyard', 'secondary full') + '</div>' : ''}
    ${!unprepared && g.hull < 60 && m.enemies.length ? btn('yard', 'Low hull · Visit shipyard', 'secondary full') : ''}
    </div></div><div class="actions">${btn(m.site !== undefined ? 'explore' : m.id.startsWith('contact-') ? 'contact' : 'board', 'Back', 'secondary')}${btn(here ? 'launch' : 'jump:' + m.port, here ? (councilDue(g, m) ? 'Call the council ' : 'Launch mission ') + icon(ArrowRight) : 'Jump to ' + ports[m.port] + ' · ' + duration(m.port), 'primary', here && blocked)}</div>`
  )
}
// Who answered when Teller rang round.
function musterRoll() {
  const who = friends(g)
  return '<div class="roll"><small class="gold">Turned up</small>' + (who.length ? '<ul>' + who.map((x) => '<li>' + x + '</li>').join('') + '</ul>' : '<p>One Haven tug. Her skipper says she only came to see who else would.</p>') + '</div>'
}
let destination = g.port
function duration(i: number) {
  const d = route(g.port, i).length - 1
  return d + ' day' + (d === 1 ? '' : 's')
}
const banners = ['#74c9ff', '#63ebc4', '#c4a5ff']
const callsigns = ['Patrol', 'Accord', 'Choir']
const signs = [
  '<path d="M3 7l17 6 17-6-4 9-13 5-13-5zM10 21l10 4 10-4-10 13z"/>',
  '<path d="M20 2l5 14-5 10-5-10zM4 10l8 7 5 12-10-6zm32 0-8 7-5 12 10-6zM16 32l4-3 4 3-4 6z"/>',
  '<path fill-rule="evenodd" d="M20 1l16 9v20l-16 9-16-9V10zm0 6L9 13v14l11 6 11-6V13zm0 5 7 4v8l-7 4-7-4v-8z"/>',
]
const insignia = (i: number) =>
  `<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true" style="color:${banners[i]}">${signs[i]}</svg>`
const score = (i: number) => (g.frontier.standing[i] > 0 ? '+' : '') + g.frontier.standing[i]
function diplomacy() {
  const w = g.war
  return `<div class="atlas"><div class="mapFrame">
    <div class="rosterTitle"><div><small class="gold"><b class="stripes"></b>Frontier / Day ${day()}</small>
    <h2>Diplomacy</h2></div><div>${btn('chart', icon(MapIcon) + ' Sector map', 'secondary')}${btn('', icon(X), 'close', false, 'Back to bridge')}</div></div>
    <div class="delegations">${forces
      .map((force, i) => {
        const standing = g.frontier.standing[i],
          ally = w.pact === i
        const at = fleetAt(w, i),
          engaging = w.clash?.attacker === i
        return `<section style="--flag:${banners[i]}">
      <div class="insignia">${insignia(i)}</div>
      <h2>${factions[i]}</h2>
      <small>${ally ? 'Defense pact' : standing < 0 ? 'Hostile' : standing >= 2 ? 'Friendly' : 'Neutral'} · ${score(i)} standing</small>
      <div class="territory"><strong>${w.control.filter((f) => f === i).length} orbits</strong> · ${w.control.flatMap((f, n) => (f === i ? [ports[n]] : [])).join(' / ') || 'No holdings'}</div>
      <button class="locate" data-act="locate:${at}">${icon(Navigation)}<span><strong>${force.name} · ${ports[at]}</strong><br>${engaging ? 'Engaged until day ' + w.clash!.deadline : 'Next stop · ' + ports[fleetAt(w, i, 1)]}</span>${icon(ChevronRight)}</button>
      ${btn('aid:' + i, standing >= 5 ? 'Standing at maximum' : w.aidDay === g.day ? 'Aid sent today' : 'Send aid · +1 · ' + money(aidCost), 'secondary full', standing >= 5 || w.aidDay === g.day || g.credits < aidCost)}
      ${btn('pact:' + i, ally ? 'Pact active' : standing < 2 ? 'Pact requires +2' : w.pact >= 0 ? 'Replace existing pact' : 'Sign defense pact', !ally && standing >= 2 ? 'primary full' : 'secondary full', ally || standing < 2)}
      </section>`
      })
      .join('')}</div>
    <div class="treatyNotes"><p><strong>Defense pact</strong> · Your partner sends an extra ship when you take their side in a clash or fly patrol, defense and liberation missions in their territory. Fighting against them or falling below zero standing ends the pact. Your story alliance stays separate.</p>
    <p><strong>Relations</strong> · Send one aid shipment per day. At +2 standing, refits in that faction’s territory cost 20% less. Negative standing adds 20%. Earn +1 with both sides to negotiate at a clash.</p></div>
    </div></div>`
}
function clashInfo(to: number, days: number) {
  const w = g.war,
    c = w.clash
  if (!c || c.port !== to) return ''
  const defend = w.control[to],
    late = g.day + days >= c.deadline
  return `<div class="situation">
    <small class="gold">${icon(Swords)} Fleet clash · Day ${c.deadline} deadline</small>
    <p>${forces[c.attacker].name} attacks the ${factions[defend]}. ${late ? 'Arrival too late. ' : ''}Projected victor · ${factions[projectedWinner(g)]}</p>
    ${
      days
        ? ''
        : interventions(g)
            .map((job) =>
              btn('brief:' + job.id, insignia(job.side!) + job.title + icon(ChevronRight), 'secondary full'),
            )
            .join('') +
          btn(
            'mediate',
            canMediate(g) ? 'Negotiate truce · +1 each' : 'Truce needs +1 with both',
            'secondary full',
            !canMediate(g),
          )
    }
    </div>`
}

// One line of the board, small enough to sit beside the chart.
function jobRow(m: Mission) {
  return btn('brief:' + m.id, `<span class="badge">${icon(m.story ? Crosshair : m.enemies.length ? Swords : Users)}</span><span><strong>${m.title}</strong><small>${m.story ? 'Story' : kind(m)} · ${combatType(m)}</small></span><b class="${['mint', 'gold', 'red'][threat(m) - 1]}" title="Threat">${'▲'.repeat(threat(m))}</b>`, 'job' + (m.story ? ' lead' : ''))
}
function sector() {
  const w = g.war,
    c = w.clash
  const f = g.frontier,
    to = destination,
    local = g.port === to,
    dest = stations[to],
    path = route(g.port, to)
  const distress = dispatch(g, to),
    convoy = freighter(g.day),
    patrol = patrolPort(g.day)
  const lost = f.occupied.includes(to),
    days = path.length - 1,
    late = f.alarm === to && g.day + days >= f.deadline
  const next = story(g)
  const planet = (s: typeof dest, i: number) => {
    const alert = f.alarm === i,
      held = f.occupied.includes(i)
    const chip = (cls: string, picture: IconNode, text: string) => `<em class="${cls}">${icon(picture)}${text}</em>`
    const tags = [
      next?.port === i ? chip('gold', Crosshair, 'Story') : '',
      g.port === i ? chip('blue', Navigation, 'You’re here') : '',
      alert ? chip('red', Radio, 'SOS · ' + (f.deadline - g.day) + 'd') : held ? chip('red', AlertTriangle, 'Occupied') : '',
      c?.port === i ? chip('gold', Swords, 'Clash · ' + (c.deadline - g.day) + 'd') : '',
      convoy === i ? chip('', Coins, 'Trader') : '',
      patrol === i ? chip('', Shield, 'Patrol') : '',
      g.contacts.open && g.contacts.port === i ? chip('odd', Radar, 'Unknown · ' + daysHere() + 'd') : '',
    ].filter(Boolean)
    const owner = w.control[i]
    const ships = forces
      .map((force, n) => (fleetAt(w, n) === i ? '<b title="' + force.name + ' · ' + factions[n] + '">' + insignia(n) + '</b>' : ''))
      .join('')
    return `<button data-act="plot:${i}" style="left:${s.x}%;top:${s.y}%;--flag:${banners[owner]}" class="globe ${c?.port === i ? 'contested' : ''} ${i === to ? 'plotted' : ''} ${alert || held ? 'hostile' : ''}" aria-pressed="${to === i}"><i></i><span><strong>${s.name}</strong><small>${insignia(owner)}${callsigns[owner]}${ships ? '<u>' + ships + '</u>' : ''}</small>${tags.length ? '<div>' + tags.join('') + '</div>' : ''}</span></button>`
  }
  // Lanes bow a little, and each one is a day long.
  const lane = (a: number, b: number) => {
    const [p, q] = [stations[a], stations[b]]
    const mx = (p.x + q.x) / 2 + (q.y - p.y) * 0.05, my = (p.y + q.y) / 2 - (q.x - p.x) * 0.05
    return `M${p.x} ${p.y}Q${mx} ${my} ${q.x} ${q.y}`
  }
  const course = path.slice(1).map((b, i) => (lanes.some(([x, y]) => x === path[i] && y === b) ? lane(path[i], b) : lane(b, path[i])))
  const forward = (i: number) => lanes.some(([x, y]) => x === path[i] && y === path[i + 1])
  const demand = local && convoy === to && !lost && !hailWait(g)
  const jobs = [
    ...available(g).filter((m) => m.port === to),
    ...(local ? [redWatch(g), lifeline(g), ...contracts(g)] : []),
  ].sort((a, b) => b.story - a.story)
  const alerts = [
    next && next.port !== to ? btn('plot:' + next.port, icon(Crosshair) + '<span>Story · ' + ports[next.port] + '</span>', 'secondary gold') : '',
    c && c.port !== to ? btn('plot:' + c.port, icon(Swords) + '<span>Clash · ' + ports[c.port] + ' · ' + (c.deadline - g.day) + 'd</span>', 'secondary gold') : '',
    g.contacts.open && g.contacts.port !== to ? btn('plot:' + g.contacts.port, icon(Radar) + '<span>Unknown contact · ' + ports[g.contacts.port] + '</span>', 'secondary odd') : '',
    f.alarm >= 0 && f.alarm !== to ? btn('plot:' + f.alarm, icon(Radio) + '<span>SOS · ' + ports[f.alarm] + ' · ' + (f.deadline - g.day) + 'd left</span>', 'secondary distress') : '',
  ].join('')
  return `<main class="exploration sector">
 <div class="chartTitle"><small class="gold"><b class="stripes"></b> Navigation / Day ${day()}</small><h2>Frontier chart</h2></div>
 <div class="systemScene">
 <div class="zoneNames">${sectors.map((name, i) => '<small style="left:' + [30, 67, 83][i] + '%;top:' + [27, 82, 12][i] + '%">' + name + '</small>').join('')}</div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none">
 ${lanes.map(([a, b]) => '<path class="lane" d="' + lane(a, b) + '"/>').join('')}
 ${course.map((d, i) => '<path class="course' + (forward(i) ? '' : ' back') + '" d="' + d + '"/>').join('')}</svg>
 ${stations.map(planet).join('')}
 </div>
 <div class="chartFooter">
 ${btn('waitDay', icon(CalendarDays) + ' Wait 1 day', 'secondary')}${btn('diplomacy', icon(Flag) + ' Diplomacy', 'secondary')}${btn('log', icon(ScrollText) + ' Log', 'secondary')}
 <small>${local ? 'Pick a station to plot a course' : 'Arrive day ' + (g.day + days) + (days > 1 ? ' via ' + path.slice(1, -1).map((i) => ports[i]).join(', ') : '')}</small></div>
 <aside class="surveyPanel stationPane">
 <div class="harbour" data-port="${to}"><small>${sectors[Math.floor(to / 2)]} / ${local ? 'Docked' : duration(to) + ' away'}</small><h2>${dest.name}</h2></div>
 <p>${dest.contact} · ${factions[dest.faction]}</p>
 <strong style="color:${banners[w.control[to]]}">Orbit · ${factions[w.control[to]]} ${score(w.control[to])}${w.pact === w.control[to] ? ' · Pact' : ''}</strong>
 ${clashInfo(to, days)}
 <div class="dockStats"><strong class="${lost ? 'red' : 'mint'}">${lost ? 'Occupied' : '<span class="crates">' + [0, 1, 2].map((n) => '<i class="' + (n < f.stock[to] ? 'on' : '') + '"></i>').join('') + '</span>' + f.stock[to] + ' / 3 supply'}</strong><span>${!supplied(g, to) ? 'Upgrades offline' : 'Refits ' + price(g, 100, to) + '%'}</span></div>
 ${distress ? '<p class="red">' + (lost ? 'Liberate the docks to reopen the yard.' : late ? 'Raiders will take the docks before you arrive.' : 'Defend the station before day ' + f.deadline + '.') + '</p>' : ''}
 ${patrol === to ? '<p class="mint">Patrol on station · ' + (to >= 2 ? 'Frigate for local contracts' : 'Guarding the inner lanes') + '</p>' : ''}
 ${convoy === to ? '<p>Freighter Ansel · ' + (lost ? 'Bypassing blockade' : hailWait(g) ? 'Nothing new to trade for ' + hailWait(g) + ' day' + (hailWait(g) > 1 ? 's' : '') : 'Supply docks for +1 standing') + '</p>' : ''}
 ${demand ? '<div class="trade">' + btn('hail:0', 'Charts · +75 CR', 'secondary') + btn('hail:1', 'Supply · −100 CR', 'secondary', g.credits < 100) + '</div>' : ''}
 ${jobs.length ? '<div class="jobs"><small class="gold">Work here</small>' + jobs.slice(0, 4).map(jobRow).join('') + '</div>' : '<p class="hint">Nothing on the board that can’t wait. Contracts show once you’re docked.</p>'}
 ${g.contacts.open && g.contacts.port === to ? '<div class="trace"><strong>Unknown contact</strong><p>' + contacts[g.contacts.open].trace + ' ' + (days > g.contacts.until - g.day ? '<b class="red">It’ll be gone before you arrive.</b>' : 'Gone in ' + daysHere() + ' day' + (daysHere() > 1 ? 's' : '') + '.') + '</p>' + (local ? btn('contact', icon(Radar) + 'Take a closer look', 'secondary full') : '') + '</div>' : ''}
 ${local && distress ? btn('brief:' + distress.id, icon(Flag) + distress.title, 'primary full') : ''}
 ${btn('port:' + to, (local ? 'Mission board' + (jobs.length > 4 ? ' · ' + (jobs.length - 4) + ' more' : '') : 'Jump · ' + duration(to)) + icon(ArrowRight), local && distress ? 'secondary full' : 'primary full')}
 ${alerts ? '<div class="alerts"><small class="gold">Elsewhere</small>' + alerts + '</div>' : ''}
 </aside></main>`
}
let selectedShip = 0
const statusLabel = (s: Escort) => (!s.hp ? 'Disabled' : s.active ? 'Deployed' : 'Reserve')
function fleetScreen() {
  const ship = g.fleet[selectedShip]
  const model = ship?.model ?? 'machine'
  const spec = classes[model],
    count = deployed(g).length
  const cost = ship ? repairBill(g, ship) : 0
  const full = count === limit
  const example = missions.find((m) => m.capture)!
  const empty = !g.fleet.length
  // Anything that flies can be taken alive. These are the jobs that'll let you try.
  const prey = available(g).filter((m) => m.enemies.length && !(empty && m.id === example.id)).slice(0, 3)
  const listing = g.fleet
    .map((s, i) =>
      btn(
        'inspect:' + i,
        `
    <span class="badge">${icon(s.active ? Navigation : s.hp ? Hexagon : Wrench)}</span>
    <span class="shipLine"><strong>${callSign(s)}</strong><small class="${s.active ? 'mint' : s.hp ? '' : 'red'}">${statusLabel(s)}</small></span>
    <span class="shipHP">${s.hp} HP ${bar(s.hp, classes[s.model].max, s.hp ? 'mint' : 'red')}</span>`,
        i === selectedShip ? 'shipRow selected' : 'shipRow',
      ),
    )
    .join('')
  const needsRoom = ship && !ship.active && full
  const ready = ship?.hp === spec.max
  return `<div class="hangar">
    <aside>
      <div class="overline gold"><b class="stripes"></b> Ranger flotilla</div>
      <h2>Fleet command</h2>
      <div class="wingCount"><small>Active escorts</small><strong>${count} / ${limit}</strong></div>
      ${
        empty
          ? `<div class="unclaimed">
        <span class="badge">${icon(Crosshair)}</span>
        <h3>Capture your first ship</h3>
        <p>Disable a target, board it and seize the bridge. Win the battle to add its hull to your fleet.${prey.length || !g.completed.includes(example.id) ? '' : ' Nothing on the board flies right now. A frontier patrol will find you something that does.'}</p>
        ${!g.completed.includes(example.id) ? btn('brief:prize', 'Take It Intact ' + icon(ArrowRight), 'primary full') : ''}</div>`
          : '<div class="shipList">' + listing + '</div>'
      }
      ${prey.length && g.fleet.length < 4 ? '<div class="prey"><small>' + icon(Crosshair) + ' Could be yours</small>' + prey.map((m) => btn('brief:' + m.id, '<span><strong>' + [...new Set(m.enemies)].map((x) => enemyNames[x]).join(' or ') + '</strong><small>' + m.title + ' · ' + ports[m.port] + '</small></span>' + icon(ChevronRight), 'secondary full')).join('') + '</div>' : ''}
      <div class="patrolLink">
        <small>${icon(Radio)} Repeatable operation</small>
        ${btn('patrolJob', 'Frontier Patrol ' + icon(ArrowRight), 'secondary full')}
      </div>
    </aside>
    <section class="inspectHUD">
      <div class="inspectTitle">
        <div><small class="gold">${empty ? 'Capture target' : spec.role} / ${ship ? statusLabel(ship) : 'Machine'}</small>
        <h2>${ship ? callSign(ship) : spec.name}</h2></div>
        ${btn('', icon(X), 'close', false, 'Back to bridge')}
      </div>
      <div class="inspectBottom">
        <div class="turnHint">${icon(Mouse)} Drag to rotate</div>
        <div class="shipStats">
          <div><small>Hull</small><h3 class="mint">${ship?.hp ?? spec.max} / ${spec.max}</h3></div>
          <div><small>Volley</small><h3>${spec.damage} <em>DMG</em></h3></div>
          <div><small>Reload</small><h3>${spec.interval} <em>SEC</em></h3></div>
          <div><small>Armor</small><h3>${spec.armor} <em>HP</em></h3></div>
          <div><small>Sorties</small><h3>${ship?.sorties ?? '—'}</h3></div>
        </div>
        ${
          ship
            ? `<div class="manage">
          ${btn('fixShip', icon(Wrench) + (ready ? 'Hull intact' : cost ? 'Repair · ' + money(cost) : 'Need 3 CR'), 'secondary', !cost)}
          ${btn('assignShip', icon(Waypoints) + (ship.active ? 'To reserve' : !ship.hp ? 'Disabled' : full ? 'Wing full' : 'Deploy escort'), 'primary', !ship.hp || needsRoom)}
        </div>
        <p>${!ship.hp ? 'Repair this ship to return it to service.' : needsRoom ? 'Move a deployed ship to reserve to open a slot.' : 'Damage carries between missions. Repairs cost 3 CR per hull point.'}</p>`
            : '<p>Deploy two captured ships alongside Kestrel 9. Give each one orders in combat.</p>'
        }
      </div>
    </section>
  </div>`
}
const daysHere = () => Math.max(1, g.contacts.until - g.day + 1)
let candidates: number[] = []
let thanks = ''
function officersPage() {
  const c = g.command
  return `<div class="departments five">${departments
    .map((name, d) => {
      const id = candidates[d] ?? (c.heads[d] >= 0 ? c.heads[d] : c.posted.includes(d * 2) ? d * 2 + 1 : d * 2)
      const other = id ^ 1
      const o = officers[id], merit = c.service[id], rank = rankOf(c, id)
      const on = c.heads[d] === id, gone = c.posted.includes(id), reserve = merit >= 0 && !on
      const top = rank === grades.length - 1
      const next = top ? ownShip : thresholds[rank + 1]
      const ready = dueRank(c, id), leaving = offered(c, id)
      const state = (n: number) => c.posted.includes(n) ? 'Commands a ship' : c.heads[d] === n ? 'On duty' : c.service[n] >= 0 ? 'Reserve' : 'Other candidate'
      return `<section class="department${ready || leaving ? ' due' : ''}">
      <div class="deptTitle">${icon([Wrench, HeartPulse, Crosshair, Orbit, Flag][d])}${name}
      <small class="${c.heads[d] === -1 ? '' : 'mint'}">${c.heads[d] >= 0 && conn(g) === c.heads[d] ? '<b class="gold">' + icon(Star) + 'Conn</b> · ' : ''}${c.heads[d] === -1 ? 'Vacant' : on ? 'On duty' : officers[c.heads[d]].name}</small></div>
      <div class="officerPic" style="${portraitPosition(id)}">
        <div><small>${o.species} · ${merit < 0 ? 'Candidate' : grades[rank] + '<b class="pips">' + '<i></i>'.repeat(rank + 1) + '</b>'}</small>
        <h2>${o.name}</h2></div>
      </div>
      <div class="skill">
        <p>“${o.line}”</p>
        <strong>${o.skill(rank)}</strong>
        <div class="conn"><small>${icon(Star)}${calls[id].name}</small><em>${calls[id].detail}. ${rank >= 3 ? 'Twice' : 'Once'} a battle.</em>${!on ? '' : conn(g) === id ? '<b>Has the conn</b>' : btn('conn:' + id, 'Give them the conn', 'secondary')}</div>
        ${merit >= 0 && !gone ? `<div class="merit"><small>${top && (c.stayed.includes(id) || merit >= ownShip) ? 'Merit ' + merit : 'Merit ' + merit + ' / ' + next + ' · ' + (top ? 'a ship' : grades[rank + 1])}</small>${bar(merit, next, 'gold')}<em>${leaving ? 'Command’s offered them a ship. +10 morale if they go, and they’ll be back for the last battle.' : deeds[d]}</em></div>` : ''}
        ${gone ? '<p class="mint">Left to command a ship. Will come when it counts.</p>'
          : ready ? btn('signOfficer:' + id, icon(Flag) + 'Promote to ' + grades[rank + 1], 'primary full')
          : leaving ? btn('farewell:' + id, 'Let them go', 'primary full') + btn('askStay:' + id, 'Ask them to stay', 'secondary full')
          : on ? '<div class="onDuty">On duty</div>'
          : btn('appoint:' + id, reserve ? 'Assign to duty' : 'Recruit · ' + money(o.cost), 'primary full', !reserve && g.credits < o.cost)}
        ${btn('candidate:' + other, `<span style="${portraitPosition(other)}"></span><div><small>${state(other)}</small>${officers[other].name}</div>${icon(ChevronRight)}`, 'candidate')}
      </div></section>`
    })
    .join('')}</div>${thanks ? '<p class="thanks">' + thanks + '</p>' : ''}`
}
// Where you stand with the people who sign your orders.
function captaincy() {
  const n = captainRank(g), next = seniority[n + 1], due = orderDue(g)
  const mine = g.orders.map((id, k) => standing[k].find((o) => o.id === id)!)
  return `<div class="captaincy${due ? ' due' : ''}"><small>You</small><strong>${seniority[n].name}</strong><span>${seniority[n].perk}${next ? ' · Service ' + record(g) + ' / ' + next.needs + ' to ' + next.name : ''}</span>
    ${mine.map((o) => `<b title="${o.detail}">${o.name}</b>`).join('')}
    ${due ? `<div class="standing"><p><strong class="gold">Your ship, your rules</strong> Pick one standing order. It stays picked.</p>${due.map((o) => btn('standing:' + o.id, `<span>${o.name}<em>“${o.line}”</em><small>${o.detail}</small></span>`, 'secondary')).join('')}</div>` : ''}</div>`
}
function thrale() {
  const cold = sour(g)
  return `<div class="thrale">${title('Mrs Thrale', 'The back of the hospital ship')}
    <p>She’s got a cardigan, a card table and a cold room. She’s heard what you’ve done. She doesn’t mind, and that’s worse.</p>
    <div class="wares">${(Object.keys(wares) as Ware[]).map((k) => {
      const w = wares[k], have = stock(g, k), full = have >= w.most
      const short = !full && g.credits < asking(g, k)
      return `<article><div><h3>${w.name}${have && k !== 'hush' ? '<b class="mint">' + (w.once ? 'Fitted' : have + ' aboard') + '</b>' : ''}</h3><em>${w.line}</em><p>${w.detail}${k === 'hush' ? (cold.length ? ' Today that’s ' + cold.map((id) => profiles[id].name).join(', ') + '.' : ' Nobody aboard needs it.') : ''}</p></div>
        ${full ? '<span>' + (w.once ? 'Yours' : 'That’s all she’ll sell you') + '</span>' : btn('buy:' + k, money(asking(g, k)), sells(g, k) ? 'primary' : 'secondary', !sells(g, k), short ? 'Not enough credits' : '')}</article>`
    }).join('')}</div>
    <div class="actions">${btn('command', 'Leave by the side door', 'secondary')}</div></div>`
}
const face = (id: number) => `<span class="face" style="${portraitPosition(id)}"></span>`
const chips = (p: Proposal) => `<div class="terms">${gains(p).map((x) => '<b class="mint">' + x + '</b>').join('')}${goodwill(p).map((x) => '<b class="blue">' + x + '</b>').join('')}${costs(p).map((x) => '<b class="red">' + x + '</b>').join('')}</div>`
function planLine(m: Mission) {
  if (!Object.hasOwn(councils, m.id)) return ''
  const p = chosen(g, m)
  if (councilDue(g, m)) return '<p class="hint">Too big for one head. ' + (g.command.heads.some((n) => n >= 0) ? 'Your officers want to meet before you launch.' : 'You’ll want to talk it over first, and you haven’t got any officers. Brack’s put the kettle on.') + '</p>'
  return `<div class="planned"><small class="gold">The plan</small><strong>${p ? p.title : 'Yours. Straight in'}</strong>${p ? chips(p) : ''}</div>`
}
// The room before a big job. Everybody has a plan, and somebody always hates it.
let settled: { mission: Mission; plan?: Proposal } | undefined
function councilScreen() {
  const c = agenda(g, mission), heads = g.command.heads, chair = heads[4]
  if (settled) {
    const p = settled.plan, id = p ? heads[p.dept] : chair
    return `<main class="council decided"><section>
      <div class="overline gold"><b class="stripes"></b>${mission.title}</div>
      <h1>${p ? p.title : 'Your way'}</h1>
      <div class="chairs">${id >= 0 ? face(id) : ''}<p>${p ? p.after : 'You thank everybody. You tell them how it’s going to go. They write it down. On the way out Brack says it’s what he’d have done, and he says it kindly, which is worse.'}</p></div>
      ${p ? chips(p) : ''}
      <p class="hint">${p ? 'If it works, ' + officers[id].name + ' gets the credit. If it doesn’t, the table’s still here.' : 'No help, and no bill.'}</p>
      <div class="actions">${btn('brief:' + mission.id, 'Look it over', 'secondary')}${btn('launch', 'Launch mission ' + icon(ArrowRight), 'primary')}</div></section></main>`
  }
  return `<main class="council"><div class="agenda"><div><div class="overline gold"><b class="stripes"></b>Ship’s council / ${mission.title}</div>
    <h1>${c.heading}</h1><p>${c.text}</p></div>
    ${chair >= 0 ? `<div class="chairs">${face(chair)}<p><small class="gold">${officers[chair].name} · First officer</small>“${c.chair[chair % 2]}”</p></div>` : `<div class="chairs">${portrait(0)}<p><small class="gold">Brack · Minding the second chair</small>“You’ve no first officer, so you’ve got me. I’ll do the biscuits.”</p></div>`}</div>
    <div class="table">${c.plans.map((p, seat) => {
      const id = heads[p.dept]
      if (id < 0) return `<article class="empty"><small>${departments[p.dept]}</small><h3>Empty chair</h3><p>Nobody to speak for ${departments[p.dept] === 'First officer' ? 'the first officer’s side' : departments[p.dept].toLowerCase()}. Recruit a head and they’ll bring a plan.</p>${btn('command', 'Recruit', 'secondary full')}</article>`
      const foe = p.against && heads[p.against[0]] >= 0 ? heads[p.against[0]] : -1
      const can = affordable(g, p)
      return `<article>${face(id)}<small class="gold">${officers[id].name} · ${departments[p.dept]}</small><h3>${p.title}</h3>
        <p>“${p.lines[id % 2]}”</p>${chips(p)}
        ${foe >= 0 ? `<div class="against">${face(foe)}<p><small>${officers[foe].name}</small>“${p.against![1]}”</p></div>` : ''}
        ${btn('council:' + p.dept, '<kbd>' + (seat + 1) + '</kbd>' + (can ? 'Go with ' + officers[id].name : 'Can’t afford it'), 'primary full', !can)}</article>`
    }).join('')}</div>
    <footer>${btn('brief:' + mission.id, 'Leave the room', 'secondary')}<span>If the plan works, whoever thought of it earns 3 merit.</span>${btn('council:-1', heads.some((n) => n >= 0) ? 'Thank them, and do it your way' : 'Do it your way', 'secondary')}</footer></main>`
}
// Something nobody's got on a list.
let told: { name: string; kind: string; ship: Ship | 'vanguard'; answer: Answer } | undefined
function contactScreen() {
  const c = g.contacts
  if (told) {
    const { answer: a } = told, job = inReach(g) && contactJob(g)
    return `<main class="stranger"><section>
      <div class="overline gold"><b class="stripes"></b>${told.name}</div><h2>${a.choice.label}</h2>
      <p class="after">${a.outcome.text}</p>
      ${consequences({ ...a.outcome, id: '', label: '', detail: '', after: '' })}
      ${a.lines.length ? '<div class="debrief">' + a.lines.map((x) => '<div>' + x + '</div>').join('') + '</div>' : ''}
      ${job ? btn('brief:' + job.id, (job.enemies.length ? 'Battle stations ' : 'Pick the squad ') + icon(ArrowRight), 'primary') : btn('contactDone', 'Carry on ' + icon(ArrowRight), 'primary')}</section></main>`
  }
  const here = inReach(g) && contactPage(g)
  if (!here) return `<main class="stranger"><section><h2>Nothing there</h2><p>Whatever it was, it’s gone.</p>${btn('', 'Back to the bridge', 'primary')}</section></main>`
  const it = contacts[c.open], job = contactJob(g)
  const lead = here.line && g.command.heads[here.line[0]] >= 0 ? g.command.heads[here.line[0]] : -1
  return `<main class="stranger"><section>
    <div class="overline gold"><b class="stripes"></b>${it.kind} / Near ${ports[c.port]}</div><h2>${it.name}</h2>
    <p>${here.text}</p>
    ${lead >= 0 ? `<div class="chairs">${face(lead)}<p><small class="gold">${officers[lead].name} · ${departments[here.line![0]]}</small>“${here.line![1 + (lead % 2)]}”</p></div>`
      : here.line ? `<p class="hint">There’d be a second opinion, but nobody’s running ${departments[here.line[0]].toLowerCase()}.</p>` : ''}
    ${job ? `<p class="warning">${job.enemies.length ? 'They’re coming round, guns first.' : 'The airlock’s open. The squad’s waiting on you.'}</p>${btn('brief:' + job.id, (job.enemies.length ? 'Battle stations ' : 'Pick the squad ') + icon(ArrowRight), 'primary')}`
      : `<div class="verdicts">${here.choices.map((o, i) => {
        const lock = barred(g, o), odds = oddsOf(g, o), dept = o.dept ?? o.needs?.[0]
        const who = dept !== undefined && g.command.heads[dept] >= 0 ? officers[g.command.heads[dept]].name : ''
        const tag = lock !== '' ? '<small class="red">Needs a ' + (departments[lock] === 'First officer' ? 'first officer' : departments[lock].toLowerCase() + ' head') + (o.needs![1] > 1 ? ', ' + grades[o.needs![1] - 1] : '') + '</small>'
          : o.bad ? `<small class="${odds >= 75 ? 'mint' : odds >= 55 ? '' : 'red'}">${odds}%<br>${who || 'Nobody on it'}</small>` : who ? '<small class="mint">' + who + '</small>' : ''
        return btn('contactPick:' + o.id, `<kbd>${i + 1}</kbd><span><strong>${o.label}</strong><em>${o.detail}</em></span>${tag}`, '', lock !== '')
      }).join('')}</div>`}
    <div class="foot">${btn('', 'Back to the bridge', 'secondary')}<span>It’ll be here ${daysHere()} more day${daysHere() > 1 ? 's' : ''}.</span></div></section></main>`
}
function fittingPage() {
  const c = g.command,
    k = bonuses(c)
  const summary = [
    (k.main.damage + 3) + ' hull damage every ' + (onClock(k.main.time) * 0.75 / (k.speed * (1 + 0.15 * g.level.guns))).toFixed(1).replace('.0', '') + 's',
    k.ammo + ' missiles × ' + k.torpedo + ' damage · ' + (onClock(k.reload - Number(g.survey.tech[2])) / (k.speed * (1 + 0.15 * g.level.guns))).toFixed(1).replace('.0', '') + 's to load',
    Math.round(k.repairs * 100) + '% repairs · ' + (k.shutters ? 'Armored' : 'Standard') + ' doors',
  ]
  return `<div class="shipSlots">${slots
    .map(
      (name, i) => `<section class="department">
    <div class="deptTitle">${icon([Crosshair, Rocket, Cpu][i])}${name}</div>
    <div class="slotSummary"><small>Installed</small><h2>${fittings[i][c.fitted[i]].name}</h2>
    <strong class="mint">${summary[i]}</strong></div>
    ${fittings[i]
      .map((option, j) => {
        const current = c.fitted[i] === j,
          owned = c.owned[i].includes(j)
        return btn(
          'fit:' + i + ':' + j,
          `<div><strong>${option.name}</strong><small>${current ? 'Equipped' : owned ? 'Equip' : money(option.cost)}</small></div>
        <p>${option.detail}</p>`,
          current ? 'fitting equipped' : 'fitting',
          current || (!owned && g.credits < option.cost),
        )
      })
      .join('')}
  </section>`,
    )
    .join('')}</div>`
}
function commandCenter() {
  const c = g.command,
    count = replacements(g),
    arsenal = panel === 'loadout'
  return `<div class="barracks operations"><div class="rosterFrame">
    <div class="rosterTitle"><div><small class="gold"><b class="stripes"></b> Kestrel 9 / Command</small><h2>${arsenal ? 'Ship loadout' : 'Bridge officers'}</h2></div>
    <div>${btn(arsenal ? 'command' : 'loadout', arsenal ? icon(Users) + ' Officers' : icon(Cpu) + ' Ship loadout', 'secondary')}
    ${councilDue(g, mission) && g.port === mission.port ? btn('table', 'Back to the council ' + icon(ArrowRight), 'primary') : ''}
    ${btn('brief:' + redWatch(g).id, icon(Shield) + ' Red Watch ' + icon(ArrowRight), 'secondary')}
    ${btn('', icon(X), 'close', false, 'Back to bridge')}</div></div>
    ${arsenal ? '' : captaincy()}${arsenal ? fittingPage() : officersPage()}
    <div class="shipCompany">
      <div><small>Crew</small><h3>${c.crew} <em>/ ${complement}</em></h3></div>
      <div><small>Morale</small><h3 class="${c.morale < 40 ? 'red' : 'mint'}">${c.morale}%</h3></div>
      <div><small>Repair speed</small><h3>${Math.round(bonuses(c).repairs * 100)}%</h3></div>
      <div><small>Lost in service</small><h3>${c.casualties}</h3></div>
      ${btn('muster', icon(Users) + (c.crew === complement ? 'Full crew' : count ? 'Hire ' + count + ' · ' + money(count * 8) : 'Need 8 CR'), 'secondary', !count)}
      ${btn('leaveDay', icon(CalendarDays) + ' Shore leave · 1 day', 'secondary', c.morale >= 100)}
    </div>
    ${arsenal ? '' : `<div class="fund"><p><strong>The Fund</strong> Pensions for the families Command forgot. ${gifts(g.conduct) ? gifts(g.conduct) + ' of 3 paid. ' : ''}${fundPrice(g.conduct) ? 'Page one +1, and everyone aboard trusts you a step more. The last step can’t be bought.' : 'Nobody’s waiting on a letter.'}</p>
      ${fundPrice(g.conduct) ? btn('endow', 'Pay in · ' + money(fundPrice(g.conduct)), 'secondary', g.credits < fundPrice(g.conduct)) : '<strong class="mint">Paid in full</strong>'}</div>${trades(g) ? `<div class="fund back"><p><strong>Mrs Thrale</strong> Sells what nobody else will, to people nobody else would. She’s asked for you by name.</p>${btn('thrale', 'Go and see her', 'secondary')}</div>` : ''}`}
    <p class="companyHelp">${arsenal ? 'Buy once and switch at any station. Installed stats include officers and shipyard upgrades.' : 'Recruit one head per department. Swap officers for free. Everyone on duty earns 1 merit a win, and more for doing their own job well.'}
      Shore leave adds 20 morale. Repairs slow below 90 crew or 40% morale and speed up at 85% morale.</p>
  </div></div>`
}
// You've told them no. The timer stays up, and it's a button if you change your mind.
let unanswered: Battle | undefined
const pleading = (b: Battle) => b.plight?.state === 'calling' && b.paused && !withdrawing && unanswered !== b
// Somebody's in trouble in the middle of your battle. There's no good time for it.
function distress(b: Battle) {
  const p = plights[mission.id]
  return `<div class="mayday"><small class="gold">${icon(Radio)} Distress call</small><h3>${p.who}</h3><p>${p.plea}</p><div>
    ${btn('cover', '<kbd>1</kbd><span>Get in front of them<small>For ' + Math.round(onClock(b.plight!.cover)) + ' seconds every shot comes at you, and you can’t dodge. ' + terms(plightStakes.saved) + '</small></span>', 'secondary')}
    ${btn('ram', '<kbd>2</kbd><span>Use them<small>−' + ramDamage + ' hull to ' + b.enemies[b.index].name + ', straight through the shields. They won’t survive it. ' + terms(plightStakes.rammed) + '</small></span>', 'secondary danger')}
    ${btn('carryOn', '<kbd>3</kbd><span>Carry on fighting<small>They’ll last ' + Math.ceil(onClock(b.plight!.clock)) + ' seconds. Win before then and they’ll live. If not, ' + terms(plightStakes.lost) + '</small></span>', 'secondary')}</div></div>`
}
function boarderAlert(b: Battle) {
  const cost = (result: 'sealed' | 'overrun') => {
    const { hull, lost } = boardingCost(b.kit.shutters, result)
    return hull + ' hull and up to ' + lost + ' crew'
  }
  return `<div class="scrim"><section class="panel intrusion">
  <div class="overline red">${icon(AlertTriangle)} Kestrel 9 / Hangar breach</div>
  <h2>Boarders aboard</h2>
  <p>Three human raiders are planting charges. The fleet battle is paused. Destroy them within ${defenseRounds} rounds to save the hangar and gain 4 morale.</p>
  <p>Failure costs ${cost('overrun')}. Sealing the deck now costs ${cost('sealed')}. ${b.kit.shutters ? 'Blast shutters halve both penalties.' : ''}</p>
  ${btn('defend', icon(Users) + (ready(g) ? 'Deploy Rangers' : 'Squad injured'), 'primary full', !ready(g))}
  ${btn('sealDeck', icon(Shield) + ' Seal bulkheads', 'secondary full')}</section></div>`
}

function yard() {
  return (
    title('Shipyard', ports[g.port]) +
    btn('loadout', icon(Cpu) + ' Ship loadout · ' + fittings[0][g.command.fitted[0]].name, 'secondary full') +
    '<p>' +
    (supplied(g)
      ? g.frontier.stock[g.port] + ' supply left · Each upgrade uses 1. Local prices ' + price(g, 100) + '%.'
      : g.frontier.occupied.includes(g.port)
        ? 'Liberate this port to restore upgrades. Emergency repairs remain available.'
        : 'Out of stock. A freighter resupplies this port every six days. Try another station.') +
    '</p>' +
    `<div class="item"><div><small>${g.hull} / ${maxHull(g)} hull</small><h3>Repair hull</h3><span class="sub">3 CR per hull point</span></div>
  ${btn('repair', maxHull(g) === g.hull ? 'Full hull' : money(Math.min(maxHull(g) - g.hull, Math.floor(g.credits / 3)) * 3), 'secondary', g.hull === maxHull(g) || g.credits < 3)}</div>` +
    (Object.keys(upgrades) as Upgrade[])
      .map((k) => {
        const [name, desc] = upgrades[k]
        const cost = refitCost(g, k), top = tiers(g)
        return `<div class="item"><div><small>Level ${g.level[k]} / ${top}${top < 3 ? ' · Mark III after Act II' : ''}</small><h3>${name}</h3><span class="sub">${desc}</span></div>
    ${btn('buy:' + k, g.level[k] >= top ? 'Max' : icon(Plus) + money(cost), 'secondary', !supplied(g) || g.level[k] >= top || cost > g.credits)}</div>`
      })
      .join('')
  )
}
let selectedRanger = 0
let returnToBrief = false
let squadReport: string[] = []
let rangerReport: ReturnType<typeof settleSquad> = []
function portrait(id: number) {
  if (id > 11) return `<span class="portrait" style="background:url(${art(likeness(id)!)}) 50% 20% / cover"></span>`
  return `<span class="portrait${id > 5 ? ' late' : ''}" style="background-position:${(id % 3) * 50}% ${Math.floor(id % 6 / 3) * 100}%"></span>`
}
let personnelTab = 0
const personnelTabs = ['Armour', 'Weapon', 'Skills', 'Style']
function personalKit(id: number, slot: keyof typeof equipment) {
  const m = g.roster.members[id]
  const label = slot === 'gear' ? 'Protection' : weapons[id].name
  return `<small class="gold">${label} / ${slot === 'gear' ? 'Suit' : 'Attachment'}</small>` +
    equipment[slot].map((item) => {
      const k = kit[item]
      const base = slot === 'weapon' && !item
      const current = m[slot] === item
      const owned = m.owned.includes(item)
      return btn(
        slot + ':' + item,
        `<span><strong>${base ? 'Stock' : k.name}</strong><em>${base ? 'Factory configuration' : k.description}</em></span>
        <small>${current ? 'Equipped' : owned ? 'Equip' : money(k.cost)}</small>`,
        current ? 'gear selected' : 'gear',
        !m.hired || (!owned && g.credits < k.cost),
      )
    }).join('')
}
function skillTree(id: number) {
  const m = g.roster.members[id]
  const level = rank(m)
  function branch(index: number) {
    return choices([], 0).map((root) => {
      const labels = choices([root], index).map((key) => talentInfo(id, key))
      return `<div class="branch" title="${labels.map(([name, effect]) => name + ' · ' + effect).join(' / ')}">
        ${labels.map(([name]) => name).join(' <em>or</em> ')}
      </div>`
    }).join('')
  }
  const tiers = ranks.slice(1, 4).map((r, index) => {
    const options = choices(m.path, index)
    const open = m.hired && m.path.length === index && level > index
    const status = m.path[index] ? 'Learned' : open ? 'Choose one' : m.xp >= r.xp && m.hired ? 'On promotion' : r.xp + ' XP'
    const skills = options.map((key, i) => {
      const [name, effect] = talentInfo(id, key)
      return btn('train:' + i, `<strong>${name}</strong><em>${effect}</em>`,
        'talent' + (m.path[index] === key ? ' learned' : ''), !open)
    }).join('')
    return `<div class="tier ${open ? 'available' : ''}"><small>${r.name}<b>${status}</b></small>
      <div>${skills || branch(index)}</div></div>`
  }).join('')
  const sig = showpieces[id], left = m.hired && rank(m) > 1
  return `<div class="skillTree">${tiers}</div>
    <div class="tier sig ${left ? 'available' : ''}"><small>${sig.name}<b>${!left ? 'Sergeant · 100 XP' : m.xp >= known ? 'Twice a job' : 'Once a job · Twice at ' + known + ' XP'}</b></small><p>${sig.detail}.${sig.free ? ' Free.' : ' 1 AP.'}</p></div>` +
    (m.path.length ? btn('retrain', 'Reset choices · Free', 'retrain') : '')
}
function appearance(id: number) {
  const m = g.roster.members[id]
  const swatches = (part: 'paint' | 'visor', label: string) => {
    const items = part === 'paint' ? paints : visors
    return `<section><small>${label} <b>${items[m[part]][0]}</b></small><div class="swatches">` +
      items.map(([name, color], i) => btn(part + ':' + i, i === 0 ? icon(RotateCcw) : '',
        'swatch' + (m[part] === i ? ' equipped' : ''), !m.hired, label + ' · ' + name,
        '--swatch:#' + color.toString(16).padStart(6, '0'))).join('') + '</div></section>'
  }
  return `<div class="appearance">${swatches('paint', 'Suit colour')}${swatches('visor', 'Visor')}
    <section><small>Helmet</small><div class="swap">
    ${id === 3 || id === 11 ? '<p>Nothing in the locker fits.</p>' : helmets.map((name, i) => btn('helmet:' + i, name, i === m.helmet ? 'secondary selected' : 'secondary', !m.hired)).join('')}
    </div></section><p>Cosmetic changes are free and carry over to combat.</p></div>`
}
// Stripes are the captain’s to give. So is the look on everyone else’s face.
function promotion(id: number) {
  const { members } = g.roster, m = members[id], level = m.rank + 1
  const down = m.rank > 2 ? btn('relieve', 'Relieve of command', 'retrain', false, 'Back to sergeant, and they lose their third skill. They won’t forget it') : ''
  if (eligible(m) < level) return down
  const post = ranks[level].name
  if (vacancies(g.roster, level) < 1)
    return `<p class="post">Ready for ${post.toLowerCase()}. ${members.flatMap((o, i) => (o.rank === level ? [profiles[i].name] : [])).join(' and ')} ${level === 4 ? 'has the job' : 'have the posts'}.</p>` + down
  const passed = overlooked(g, id).map((i) => profiles[i].name)
  const lead = leadership[profiles[id].lead as 'front']
  const gain = level === 4 ? lead.name + ' · ' + lead.detail : '+1 HP · +4 aim · ' + (level === 3 ? '+1 damage · ' : '') + 'New skill'
  return `<div class="post due">${btn('promote', icon(ChevronsUp) + (level === 4 ? 'Make second in command' : 'Promote to ' + post.toLowerCase()) + (pay[level] ? ' · ' + money(pay[level]) : ''), 'primary full', g.credits < pay[level])}
    <small>${gain}${level > 2 ? ' · Trusts you more' : ''}</small>${passed.length ? `<small class="red">${passed.join(' and ')} ${passed.length > 1 ? 'are' : 'is'} up for this too, and will take it badly.</small>` : ''}</div>` + down
}
let handled: { scene: Scene; option: Option } | undefined
let chosenHand = -1
function quarters() {
  const { members } = g.roster, q = g.quarters
  const scene = handled?.scene ?? (q.open ? scenes[q.open] : undefined)
  const spare = members.map((_, i) => i).filter((i) => spareHand(g, i))
  if (!spare.includes(chosenHand)) chosenHand = spare.find((i) => !members[i].duty) ?? -1
  const hand = (i: number) => btn('hand:' + i, portrait(i) + `<span><strong>${profiles[i].name}</strong><small>${members[i].duty ? duties[members[i].duty as 'drill'].name : 'Idle'}</small></span>`, 'person' + (i === chosenHand ? ' selected' : ''))
  const talk = !scene
    ? `<div class="silence"><h3>Nobody’s knocking</h3><p>${Object.keys(q.told).length ? 'The ship’s quiet. Somebody’s humming two decks down.' : 'They’re still working out what sort of captain you are. Give it a job or two.'}</p></div>`
    : `<div class="talk"><div class="faces">${scene.who.map(portrait).join('')}</div>
      <div class="overline gold"><b class="stripes"></b>${scene.who.map((i) => profiles[i].name).join(' and ')}</div>` + (handled
      ? `<h2>${handled.option.label}</h2><p class="after">${handled.option.after}</p>${consequences(handled.option)}${btn('dismiss', 'Shut the door ' + icon(ArrowRight), 'primary')}</div>`
      : `<h2>${scene.heading}</h2><p>${scene.text}</p><p class="said">“${scene.line}”</p>
      <div class="verdicts">${scene.options.map((o) => btn('hear:' + o.id, `<span><strong>${o.label}</strong><em>${o.detail}</em></span>${o.credits ? '<small>' + signed(o.credits) + ' CR</small>' : ''}`, '', g.credits + (o.credits ?? 0) < 0)).join('')}</div>
      ${q.waited ? `<p class="hint">${q.waited > 1 ? 'They won’t ask again.' : 'This has waited once already.'}</p>` : ''}</div>`)
  const board = (Object.keys(duties) as Exclude<Duty, ''>[]).map((key) => {
    const d = duties[key], on = posted(g, key)
    const free = on.length < d.room && chosenHand >= 0 && members[chosenHand].duty !== key
    return `<div class="duty"><div><strong>${d.name}</strong><em>${d.detail}</em>
      ${d.best.length ? `<small class="${on.some((i) => d.best.includes(i)) ? 'mint' : ''}">${d.best.filter((i) => members[i].hired).map((i) => profiles[i].name).join(', ') || 'The right person'}: ${d.bonus}</small>` : ''}</div>
      <div class="berths">${on.map((i) => btn('off:' + i, portrait(i), '', false, 'Take ' + profiles[i].name + ' off ' + d.name.toLowerCase())).join('')}${on.length < d.room ? btn('duty:' + key, icon(Plus), 'berth', !free, free ? 'Post ' + profiles[chosenHand].name : 'Nobody free') : ''}</div></div>`
  }).join('')
  const earned = Object.entries(q.tally).map(([key, n]) => {
    const [kind, id] = key.split(':'), who = id ? profiles[Number(id)].name : ''
    return kind === 'xp' ? who + ' +' + n + ' XP' : kind === 'credits' ? 'Workshop +' + n + ' CR' : kind === 'beds' ? n + (n > 1 ? ' days' : ' day') + ' of leave saved' : kind === 'healed' ? n + (n > 1 ? ' injuries' : ' injury') + ' healed' : who + ' trusts you more'
  })
  return `<div class="barracks quarters"><div class="rosterFrame">
    <div class="rosterTitle"><div><small class="gold"><b class="stripes"></b> Kestrel 9 / Below decks</small><h2>Quarters</h2></div>
    <div>${btn('crew', icon(Users) + 'Squad', 'secondary')}${btn('', icon(X), 'close', false, 'Back to bridge')}</div></div>
    <div class="below"><section class="confide">${talk}</section>
    <section class="rota"><small class="gold">Spare hands</small>
      ${spare.length ? '<div class="hands">' + spare.map(hand).join('') + '</div>' : '<p>Everyone fit to work is on the team. Put more people on combat pay and the rest can earn their keep down here.</p>'}
      <small class="gold">Duties</small>${board}
      <p class="tally">${earned.length ? 'Since the last job · ' + earned.join(' · ') : 'Duties pay out as days pass. Anyone deployed or injured is excused.'}</p>
    </section></div></div></div>`
}
let simForce: Faction = 'human'
let simIndex = 1
let simResult = ''
function simulator() {
  const preview = simulation(simForce, g.completed.includes('rescue'), g.roster)
  const enemy = preview.units[3 + simIndex]
  const group = formations[simForce]
  const icons = [Users, Swords, Cpu]
  const roles = {
    human: ['Flanker', 'Commander', 'Fire support'],
    veyri: ['Melee', 'Commander', 'Hunter'],
    machine: ['Heavy walker', 'Commander', 'Sniper'],
  }
  ui.innerHTML = header() + `<div class="barracks simulator"><div class="rosterFrame">
    <div class="rosterTitle"><div><small class="gold"><b class="stripes"></b> Kestrel 9 / Training</small>
    <h2>Combat simulator</h2></div><div>
    ${btn('training', icon(ScrollText) + 'Guided drills', 'secondary')}
    ${btn('simBack', icon(Users) + 'Back to squad', 'secondary')}
    ${btn('', icon(X), 'close', false, 'Back to bridge')}</div></div>
    <div class="crewLayout"><aside><small>Opposing force</small>
    ${opponents.map((f, i) => btn('opponent:' + i, icon(icons[i]) + '<span><strong>' + formations[f].name +
      '</strong><em>' + formations[f].tactic + '</em></span>', 'simCard' + (simForce === f ? ' selected' : ''))).join('')}
    <section class="simIntel"><small class="gold">★ Command link</small>
    <p>Commanders support allies within 5 tiles and line of sight. Suppress the commander to break the link for one turn.</p></section>
    </aside><div class="dossier">
    <div class="turntable"><small>${icon(RotateCw)} Drag to rotate</small></div>
    <div class="profile"><small class="gold">${group.name} / ${roles[simForce][simIndex]}</small>
    <h2>${enemy.name}</h2><p>${enemy.intel}</p></div>
    <div class="attributes">${[['Health', enemy.hp], ['Move', enemy.speed], ['Range', enemy.range], ['Damage', enemy.power]]
      .map(([label, value]) => '<div><small>' + label + '</small><strong>' + value + '</strong></div>').join('')}</div>
    </div><section class="loadout"><small>Enemy formation</small>
    ${preview.units.slice(3).map((unit, i) => btn('inspectHostile:' + i,
      '<span><strong>' + unit.name + '</strong><em>' + roles[simForce][i] + '</em></span>' +
      (unit.leader ? '<b class="gold">★</b>' : '') + '<small>' + unit.hp + ' HP</small>',
      'simCard' + (i === simIndex ? ' selected' : ''))).join('')}
    <section class="simIntel">
    <small class="${simResult ? 'gold' : 'mint'}" role="status">${simResult || 'Hangar drill · 3 vs 3'}</small>
    <p>${g.roster.slots.map((id) => profiles[id].name).join(' · ')}<br>Use your current loadout. No time, injuries or rewards carry over.</p></section>
    ${btn('drill', 'Start drill ' + icon(ArrowRight), 'primary full')}</section></div></div></div>`
  inspectUnit(ui.querySelector<HTMLElement>('.turntable')!, preview, 3 + simIndex, prefs.light)
}

function crew() {
  const { slots, members } = g.roster
  const id = selectedRanger,
    p = profiles[id],
    m = members[id],
    level = rank(m),
    next = ranks[level + 1]
  const days = recovery(g, id)
  const injured = members.some((_, i) => recovery(g, i) > 0)
  const data = stats(g.roster, id, g.completed.includes('rescue'))
  const roleDetail = {
    1: 'Fire up to ' + data.range + ' tiles away with a precision rifle.',
    2: 'Restore ' + (m.path.includes('specialist') ? 8 : 5) + ' HP to the weakest standing ally once per round.',
    4: 'Move quickly and ignore cover penalties.',
    5: 'Take up to ' + (2 + Number(m.path.includes('specialist') || m.path.includes('guardian'))) + ' reaction shots on overwatch.',
  }[id] ?? p.skill
  const known = members.map((_, i) => i).filter((i) => met(g, i))
  const rumours = Object.keys(leads).map(Number).filter((i) => !met(g, i))
  const aimBonus = data.accuracy + steadiness(g.conduct.trust[id]) + (g.survey.tech[1] ? 8 : 0)
  const candidates = known.filter((i) => !slots.includes(i))
    .sort((a, b) => Number(members[b].hired) - Number(members[a].hired) || a - b)
  const row = (i: number) => {
    const u = members[i],
      r = profiles[i],
      medical = recovery(g, i)
    const tag = medical
      ? medical + 'd'
      : !u.hired
        ? money(r.cost)
        : slots.includes(i)
          ? '0' + (slots.indexOf(i) + 1)
          : u.duty
            ? duties[u.duty].name
            : 'Reserve'
    return btn(
      'ranger:' + i,
      portrait(i) +
        '<span><strong>' +
        r.name +
        '</strong><small>' +
        (slots.includes(i) || tag === 'Reserve' ? r.role : '<b class="' + (medical ? 'red' : u.hired ? 'mint' : 'gold') + '">' + (medical ? 'Back in ' : '') + tag + '</b>') + (duePromotion(g, i) ? ' <b class="gold">▲</b>' : u.hired && Math.min(3, rank(u)) > u.path.length ? ' <b class="gold">+</b>' : '') + (u.injury ? ' <b class="red">✚</b>' : '') +
        '</small></span><small class="' +
        (g.finale === 'volunteer' + i && medical ? 'gold' : medical ? 'red' : u.hired ? 'mint' : 'gold') +
        '">' +
        tag +
        '</small>',
      id === i ? 'person selected' : 'person',
    )
  }
  const assignment = !m.hired
    ? refuses(g.conduct, id)
      ? '<p class="red">Won’t carry a gun for you. Earn back some trust and ask again.</p>'
      : (leads[id] ? '<p class="sign">“' + leads[id].sign + '”</p>' : '') + btn('hire', icon(Users) + ' Combat pay · ' + money(p.cost), 'primary full', g.credits < p.cost)
    : days
      ? '<p class="red">Medical leave · ' +
        days +
        ' day' +
        (days === 1 ? '' : 's') +
        ' left. Rest or send a reserve.</p>'
      : slots.includes(id)
        ? '<p>Deployed in slot ' + (slots.indexOf(id) + 1) + '. Select a reserve to swap Rangers.</p>'
        : '<small>Deploy in place of</small><div class="swap">' +
          slots.map((who, i) => btn('swap:' + i, profiles[who].name, 'secondary')).join('') +
          '</div>'
  return `<div class="barracks"><div class="rosterFrame">
    <div class="rosterTitle"><div><small class="gold"><b class="stripes"></b> Kestrel 9 / Personnel</small><h2>Boarding squad</h2></div>
    <div>${injured ? btn('rest', icon(HeartPulse) + ' Rest 1 day', 'primary') + (bedrest(g) > 1 ? btn('restAll', bedrest(g) + ' days · All fit', 'secondary', false, g.frontier.alarm >= 0 && g.frontier.deadline <= g.day + bedrest(g) ? ports[g.frontier.alarm] + ' will fall to raiders while you wait' : 'Skip to the day the last of them gets up') : '') : ''}
    ${btn('strikes', icon(Swords) + 'Strikes', 'secondary')}
    ${btn('simulator', icon(Crosshair) + 'Simulator', 'secondary')}
    ${btn(returnToBrief ? 'backBrief' : 'lifeline', returnToBrief ? 'Mission briefing ' + icon(ArrowRight) : 'Lifeline · Rescue ' + icon(ArrowRight), returnToBrief ? 'primary' : 'secondary')}
    ${btn('', icon(X), 'close', false, 'Back to bridge')}</div></div>
    <div class="crewLayout"><aside><small>Active team · 03</small>${slots.map(row).join('')}
    ${candidates.length ? '<small>Reserves / Off combat pay</small><div class="reserves">' + candidates.map(row).join('') + '</div>' : ''}
    ${rumours.length ? '<small>Word on the docks</small>' + rumours.slice(0, 2).map((i) => '<p class="rumour">' + leads[i].rumour + '</p>').join('') : ''}</aside>
    <div class="dossier">
      <div class="turntable"></div>
      <div class="profile"><small class="gold">${p.origin} / ${p.role}</small>
        <h2>${p.name}</h2><p class="past">${pasts[id]}</p><p>${roleDetail}</p>
        <p class="bond ${g.conduct.trust[id] < 0 ? 'red' : g.conduct.trust[id] > 0 ? 'mint' : ''}"><small>Trust</small> ${bond(g.conduct.trust[id])}${g.conduct.trust[id] ? ' · ' + signed(steadiness(g.conduct.trust[id])) + ' aim' : ''}${g.conduct.trust[id] === 3 ? ' · Survives one fatal hit' : g.conduct.trust[id] === -3 ? ' · Starts with 1 AP' : ''}</p></div>
      <div class="attributes">${[
        ['Health', data.hp + bonuses(g.command).health],
        ['Move', data.speed + 1],
        ['Range', data.range],
        ['Damage', data.power],
        ['Aim', (aimBonus >= 0 ? '+' : '') + aimBonus],
      ].map(([name, value]) => '<div><small>' + name + '</small><strong>' + value + '</strong></div>').join('')}</div>
    </div>
    <section class="loadout">
      <div class="rankRow"><strong>${ranks[level].name}</strong><small class="gold">${m.xp} ${next ? '/ ' + next.xp : ''} XP</small></div>
      ${bar(m.xp, next?.xp ?? 300, 'orange')}
      ${level === 4 ? `<p class="post">${leadership[p.lead as 'front'].name}. ${leadership[p.lead as 'front'].detail}.</p>` : ''}
      ${m.hired ? promotion(id) : ''}
      <p class="history">${m.missions} sortie${m.missions === 1 ? '' : 's'} · ${m.kills} kill${m.kills === 1 ? '' : 's'} · ${m.wounds} wound${m.wounds === 1 ? '' : 's'}${m.scars ? ' · <span class="red">Permanent injuries −' + m.scars + ' HP</span>' : ''}</p>
      ${medals(m).length ? '<p class="ribbons">' + medals(m).map(([name, why]) => `<span title="${why}">${name}</span>`).join('') + '</p>' : ''}
      <div class="personnelTabs">${personnelTabs.map((name, i) =>
        btn('personnel:' + i, name + (i === 2 && Math.min(3, level) > m.path.length ? ' +' : ''), personnelTab === i ? 'current' : '')
      ).join('')}</div>
      <div class="personalChoices">${personnelTab === 0 ? personalKit(id, 'gear') : personnelTab === 1 ? personalKit(id, 'weapon') : personnelTab === 2 ? skillTree(id) : appearance(id)}</div>
      ${m.injury ? `<div class="medical"><strong>${injuries[m.injury][0]}</strong>
        <p>${injuries[m.injury][1]} until a win above half HP. Treatment keeps the same return date.</p>
        ${btn('treat', 'Treat · ' + money(treatmentCost), 'secondary', g.credits < treatmentCost)}</div>` : ''}
      ${m.scars ? `<div class="medical"><strong>Permanent injury · −${m.scars} HP</strong>
        <p>New joints give back 1 HP. Three days on the table. The Patrol won’t cover it.</p>
        ${btn('rebuild', 'Operate · ' + money(surgeryCost), 'secondary', g.credits < surgeryCost)}</div>` : ''}
      <div class="assignment">${assignment}</div>
    </section></div></div></div>`
}
function applyOptions() {
  document.body.classList.toggle('contrast', prefs.contrast)
  document.body.classList.toggle('still', prefs.still)
  view.configure(prefs.light, prefs.still)
  audio.configure(prefs)
  persist(prefs)
}
function settings() {
  const toggle = (id: string, label: string, value: string) =>
    btn(id, label + ' · ' + value, 'secondary full')
  return (
    title('Settings', 'Kestrel 9') +
    `<div class="prefs">
 ${toggle('light', 'Graphics', prefs.light ? 'Laptop' : 'High')}
 ${toggle('still', 'Motion', prefs.still ? 'Reduced' : 'System')}
 ${toggle('contrast', 'Contrast', prefs.contrast ? 'High' : 'Normal')}
 ${toggle('audio', 'Sound', prefs.sound ? 'On' : 'Off')}
 </div>
 <div class="prefs">${toggle('cinema', 'Action camera', prefs.cinema ? 'On' : 'Off')}
 ${toggle('warn', 'Pause on heavy salvos', prefs.warn ? 'On' : !g.tale && rookie() ? 'Off, after three fights' : 'Off')}</div>
 <label class="mix">Effects and voice <input data-mix="volume" type="range" min="0" max="100" step="5" value="${prefs.volume}"><output>${prefs.volume}%</output></label>
 <label class="mix">Music <input data-mix="music" type="range" min="0" max="100" step="5" value="${prefs.music}"><output>${prefs.music}%</output></label>
 ${btn('controls', 'Controls & shortcuts ' + icon(ChevronRight), 'secondary full')}
 ${g.tale ? '' : btn('log', icon(ScrollText) + ' Captain’s log', 'secondary full')}
 <p>${saving ? g.tale ? 'It saves itself between fights.' : 'The campaign saves at stations. Reloading in combat restores your last checkpoint.' : g.tale ? 'This browser won’t save. Keep the tab open.' : 'Storage unavailable. Export a backup before closing this tab.'}</p>
 ${g.tale ? '' : `<div class="prefs">${btn('export', 'Export save', 'primary full')}${btn('import', 'Import save', 'secondary full')}</div>`}
 ${stage ? '' : '<div class="prefs">' + btn('titleScreen', 'Title screen', 'secondary full') + (g.tale ? '' : btn('confirm', 'New campaign', 'secondary full')) + '</div>'}`
  )
}
function controls() {
  return (
    title('Controls', 'Kestrel 9') +
    (g.tale ? '<p>Click one, then press the key you want.</p>' : '<p>Click an action, then press a letter, number or Space. Assigning a key already in use swaps the two keys. Escape cancels.</p>') +
    '<div class="prefs">' +
    actions
      // Fleets, boarding and officers are the old campaign's.
      .filter((k) => !g.tale || !['fleet', 'boarding', 'call'].includes(k))
      .map((k) =>
        btn(
          'bind:' + k,
          (g.tale ? labels[k].replace('Ranger', 'Coyote') : labels[k]) + ' <kbd>' + (binding === k ? 'Press key' : keyName(k)) + '</kbd>',
          'shortcut ' + (binding === k ? 'selected' : ''),
        ),
      )
      .join('') +
    '</div>' +
    (g.tale ? '' : '<p>Escape closes panels or pauses combat. Walls and closed doors block fire. At half health or less Rangers need a day to recover, or two if downed.</p>') +
    btn('defaults', 'Reset shortcuts', 'secondary full') +
    btn('settings', 'Back', 'primary full')
  )
}
function exportSave() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(g, null, 2)], { type: 'application/json' }))
  link.download = 'coyotes-kestrel-9-day-' + day() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
function importSave() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json,application/json'
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    try {
      const next = decodeCheckpoint(await file.text())
      if (panel !== 'settings' || battle || tactical) return
      if (next && !next.tale) {
        incoming = next
        panel = 'importSave'
        render()
        return
      }
    } catch {
      /* retain current campaign */
    }
    feedback('Invalid save. Current campaign retained.')
  }
  input.click()
}
let captured = ''
// What the clock on a late deck is counting down to, and how it goes if it gets there.
const sealed: Record<string, [string, string]> = {
  sanctuary: ['The shutdown reaches the grove', 'The shutdown order got there before you did. The grove went quiet a row at a time. An Accord gardener’s holding the last four rows by hand, and says to hurry.'],
  toll: ['The order is resent', 'They got the order out again from the second transmitter. Two hundred thousand people went dark before Grist jammed it. It can jam it for about a day.'],
  errand: ['The bailiffs arrive', 'The Concession sent its own bailiffs, because you were taking too long. You brought the squad home past them. The notice still isn’t up.'],
  signal: ['The post burns its log', 'They’d started on the duty log with a blowtorch when you pulled out. The post has another copy. It always has another copy.'],
}
// Said on the way home when the clock beat the squad.
let tooLate = ''
let debrief: string[] = []
function report() {
  const choices = options(g)
  const docked = debrief.reduce((sum, line) => sum + (/^(Wages|Debt)/.test(line) ? Number(line.match(/−(\d+) CR/)?.[1] ?? 0) : 0), 0)
  const headline = (line: string) => line.startsWith('Crane') || line.includes(' fell to raiders')
  const accounts = (debrief.length
      ? '<div class="debrief">' + debrief.filter((line) => !headline(line)).map((line) => '<div>' + line + '</div>').join('') + '</div>'
      : '')
  const summary =
    mission.id === 'line' && g.completed.includes('gate')
      ? 'The lane’s open. The Patrol says it had it under control.'
      : mission.id === 'muster' && !friends(g).length
      ? tell(g, 'One tug came. The rest of the book let it ring. You held the roads yourselves, and it took all day. {amends}|There’s one line in Adair’s books that nobody could explain, seventy years of payments to a listening post for making noise. Grist has taken the noise away. There’s somebody underneath it.')
      : mission.id === 'auction' && ['lost', 'rammed'].includes(g.conduct.deeds['side-auction'])
      ? mission.report.replace('Lots one to eight are', 'Seven of the first eight lots are')
      : tell(g, mission.report)
  return (
    (choices.length
      ? '<div class="overline gold">' + mission.title + '</div><h2>Mission complete</h2>'
      : title(won ? 'Mission complete' : turnedBack ? 'You turned back' : 'Returned to port', mission.title)) +
    (won
      ? `<p>${summary.split('|').join('</p><p>')}</p><div class="line gold">${icon(Coins)} +${money(mission.reward)}${docked ? '<small>' + money(mission.reward - docked) + ' after wages' + (debrief.some((line) => line.startsWith('Debt')) ? ' and debts' : '') + '</small>' : ''}</div>${captured ? '<div class="line mint">' + icon(Flag) + ' ' + captured + ' captured · +' + money(prizeBonus) + '</div>' : ''}`
      : (mission.capture ? '<p>The Warden was not secured. Try the capture again.</p>' : '') +
        (tooLate ? '<p>' + tooLate + '</p>' : turnedBack && mission.enemies.length && !tactical
          ? '<p>You broke off and came home on your own engines. Nobody says anything about it, which takes them some effort. The job’s still on the board.</p>'
          : mission.enemies.length && !cleared(mission)
          ? '<p>You got towed home. The yard’s done enough to keep the air in, and nobody’s mentioned it, loudly. There’s still work on the board.</p>'
          : '<p>The shuttle came back without what it went for. Nobody talks in the lock. Somebody hoses the floor down, and the job’s still on the board.</p>')) +
    debrief.filter(headline).map((line) => '<p class="hint crane">' + line + '</p>').join('') +
    (rangerReport.length
      ? '<div class="rangerRows">' + rangerReport.map((r) => `<div class="${r.hurt ? 'hurt' : ''}">${portrait(r.id)}<strong>${profiles[r.id].name}</strong>
        <span>${r.kills ? r.kills + (r.kills > 1 ? ' kills' : ' kill') : 'No kills'}</span><span>${r.xp ? '+' + r.xp + ' XP' : ''}</span>
        <em>${r.rank ? '<b class="gold">Due for ' + r.rank.toLowerCase() + '</b>' + (r.medal || r.hurt ? ' · ' : '') : ''}${r.medal ? '<b class="gold">' + r.medal + '</b>' + (r.hurt ? ' · ' : '') : ''}${r.hurt || (r.rank || r.medal ? '' : 'Fit for duty')}</em></div>`).join('') + '</div>'
      : '') +
    (choices.length ? '' : accounts) +
    '<div class="ways">' +
    (mission.id.startsWith('contact-') && inReach(g) ? btn('contact', icon(Radar) + 'See what was in there', 'primary full') : '') +
    (rangerReport.length && !choices.length
      ? btn('crew', icon(Users) + (g.roster.members.some((_, i) => duePromotion(g, i)) ? 'Promotions due · Squad' : ready(g) ? 'Review squad' : 'Manage injuries'), 'secondary full')
      : '') +
    (g.quarters.open && !choices.length && !g.conduct.open ? btn('quarters', icon(BedDouble) + profiles[scenes[g.quarters.open].who[0]].name + ' wants a word', 'secondary full') : '') +
    (won && orderDue(g) && !choices.length ? btn('command', icon(Flag) + 'You’ve been promoted. Pick a standing order', 'secondary full') : '') +
    (promotionsDue(g.command).length && !choices.length ? btn('command', icon(Flag) + 'Officer promotion due · Command', 'secondary full') : '') +
    (mission.site !== undefined ? btn('explore', 'Return to survey', 'secondary full') : '') +
    (captured && !choices.length
      ? btn('fleet', icon(Waypoints) + ' Inspect new escort', 'secondary full')
      : '') +
    (choices.length
      ? '<div class="hearing">' + villain(tolliver[mission.id]) + quote(counsel(g)) + '</div><div class="signatures' + (choices.length > 3 ? ' even' : '') + '">' + choices.map(([id, label]) => btn(id, '<span>' + label + '<small>' + stakes(g, id) + '</small></span>' + icon(ArrowRight), 'secondary full told')).join('') + '</div>'
      : btn('', g.conduct.open ? 'Your call, Captain ' + icon(ArrowRight) : won ? 'Return to bridge' : 'Regroup on the bridge', mission.id.startsWith('contact-') && inReach(g) ? 'secondary full' : 'primary full')) +
    '</div>' + (choices.length ? accounts : '')
  )
}
// Three of the screens are printed pages, so nothing in 3D needs drawing behind them.
declare const RANGERS_ART: Record<string, string> | undefined
const art = (name: string) => {
  const path = '/comic/' + name + '.webp'
  return typeof RANGERS_ART === 'undefined' ? path : RANGERS_ART[path]
}
// Fetch pictures before the page that needs them, so nothing opens on an empty frame.
const warmed = new Set<string>()
function warm(names: string[]) {
  for (const name of names) if (!warmed.has(name)) {
    warmed.add(name)
    new Image().src = art(name)
  }
}
const printed = () => stage === 'title' || stage === 'reckoning' || (stage === 'intro' && onPaper())
// The logo makes its entrance once, not after every dialog.
let titled = false
setTimeout(() => (titled = true), 3500)
function titleScreen() {
  const tale = savedTale()
  return `<div class="sheet cover${tale ? ' saved' : ''}${titled ? ' seen' : ''}">
    <img src="${art('cover')}" alt="Brack leads Hask, Grist and Teller out of a burning wreck">
    <h1><span>The Coyotes</span> <b>of Kestrel <i>9</i></b></h1>
    <nav aria-label="Main menu">
    ${tale ? btn('coyotes', '<span>Continue<small>' + acts[tale.tale?.mission ?? 1].title + ' · Day ' + tale.day + '</small></span>', 'lead') : ''}
    ${tale ? btn('coyotesNew', 'Start new campaign') : btn('coyotes', '<span>Start new<br>campaign</span>', 'lead')}
    ${btn('training', '<span>Training' + (tale || (prefs.ship && prefs.squad) ? '' : '<small>Learn to fight, on foot and in the ship</small>') + '</span>')}
    ${btn('settings', 'Settings')}
    </nav>
    <footer>${btn('audio', icon(prefs.sound ? Volume2 : VolumeX) + (prefs.sound ? 'Sound on' : 'Sound off'))}</footer>
  </div>`
}
function setScene() {
  if (!printed()) {
    const scene = stage === 'intro' ? reel[chapter].scene : card!.scene
    view.stageScene(scene, scene === 'watchman' ? { ...g.roster, slots: [Number(g.finale.slice(9))] } : g.roster)
  }
}
// What it did to you, and who noticed.
function consequences(o: Option) {
  const mark = (n: number | undefined, label: string, unit = '', cls = n! > 0 ? 'mint' : 'red') => (n ? `<span class="${cls}">${label ? label + ' ' : ''}${signed(n)}${unit}</span>` : '')
  return `<div class="marks">${mark(o.mercy, 'Page one', '', 'mint')}${mark(o.dread, 'Page nine', '', 'red')}${mark(o.credits, '', ' CR', 'gold')}${mark(o.hull, 'Hull')}${mark(o.morale, 'Morale', '%')}${o.standing ? '<span>' + factions[o.standing[0]] + ' ' + signed(o.standing[1]) + '</span>' : ''}</div>
      <div class="feelings">${(o.trust ?? []).map(([id, n]) => `<div>${portrait(id)}<span><strong>${profiles[id].name}</strong><small class="${n > 0 ? 'mint' : 'red'}">${n > 1 ? 'Won’t forget this' : n > 0 ? 'Approves' : n < -1 ? 'Won’t forgive this' : 'Disapproves'}</small></span></div>`).join('')}</div>`
}
const signed = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n)
// Decisions away from the story borrow the nearest picture.
const pictures: Record<string, string> = {
  vault: 'ledger', levy: 'auction', hunt: 'rangers', sabotage: 'rescue', hostage: 'signal', lifeline: 'seal',
}
// Break a long caption where a sentence ends, as near the middle as it will go.
function captions(text: string) {
  const ends = [...text.matchAll(/[.?!]”? (?=[A-Z“‘])/g)].map((m) => m.index! + m[0].length)
  if (!ends.length) return [text]
  const at = ends.reduce((a, b) => (Math.abs(b - text.length * 0.42) < Math.abs(a - text.length * 0.42) ? b : a))
  return [text.slice(0, at).trim(), text.slice(at)]
}
function reckoningScreen() {
  const matter = verdict?.matter ?? reckoning(g)
  const key = Object.keys(reckonings).find((k) => reckonings[k].heading === matter.heading)!
  const page = (heading: string, words: string, speaker: string, foot: string) => `<div class="sheet call"><div class="page">
    <section class="frame art"><img src="${art('scene-' + (pictures[key] ?? key))}" alt=""><h2>${heading}</h2>${words}</section>
    <section class="frame who"><img src="${art('who' + matter.speaker)}" alt="">${speaker}<p class="cap name">${profiles[matter.speaker].name}</p></section>
    ${foot}</div></div>`
  if (verdict) {
    const o = verdict.option, [title, note] = names[reputationName(g.conduct)]
    return page(o.label, `<p class="cap two">${o.after}</p>`, '',
      `<div class="outcome">${consequences(o)}<p class="standingNow">${title}<br>${note}</p>${btn('carryOn', 'Carry on')}</div>`)
  }
  const [one, two] = captions(matter.text)
  return page(matter.heading, `<p class="cap one">${one}</p>${two ? `<p class="cap two">${two}</p>` : ''}`,
    `<p class="balloon">${matter.line}</p>`,
    `<div class="verdicts">${matter.options.map((o, i) =>
      btn('answer:' + o.id, `<kbd>${i + 1}</kbd><span><strong>${o.label}</strong><em>${o.detail}</em></span>${o.credits || o.hull ? '<small>' + [o.credits && signed(o.credits) + ' CR', o.hull && 'Hull ' + signed(o.hull)].filter(Boolean).join('<br>') + '</small>' : ''}`)).join('')}</div>`)
}
// The opening is one page, inked a frame at a time as it's read out.
function comicPage() {
  const last = chapter === reel.length - 1
  return `<div class="sheet strip"><div class="page">${opening.map((part, i) => {
    if (i > chapter) return `<section class="frame f${i + 1} blank"></section>`
    const [one, two] = [part.text.slice(0, part.turn), part.text.slice(part.turn)]
    return `<section class="frame f${i + 1}${i === chapter ? ' now' : ''}" style="--beat:${(part.seconds * part.turn / part.text.length * 0.86).toFixed(1)}s"${i === chapter ? ' aria-live="polite"' : ''}>
      <img src="${art(i === 3 ? 'who0' : 'page' + (i + 1))}" alt=""><p class="cap one">${one}</p><p class="cap two">${two}</p></section>`
  }).join('')}
    <div class="openingTools">${last ? '' : btn('skipOpening', 'Skip [Esc]')}${btn('nextScene', last ? 'Take command' : 'Next')}</div></div></div>`
}
function openingScreen() {
  if (reel === opening) return comicPage()
  if (comic) return comicBeat(comic.beats[chapter])
  const part = reel[chapter]
  const last = chapter === reel.length - 1
  if (reel !== opening && last)
    return `<div class="opening credits"><div class="curtain"></div>
      <div><small class="gold">${part.heading}</small><h2>${endingTitle()}</h2><p>${part.text}</p>${btn('nextScene', 'Back to the bridge ' + icon(ArrowRight), 'primary')}</div></div>`
  return `<div class="opening"><div class="curtain"></div><div class="letterbox"></div>
    <div class="narration" aria-live="polite"><small class="gold">${part.heading}</small><p>${part.text}</p></div>
    <div class="chapters">${reel.map((_, i) => `<i class="${i < chapter ? 'seen' : i === chapter ? 'now' : ''}"></i>`).join('')}</div>
    <div class="openingTools">${btn('nextScene', (last ? 'Take command' : 'Next') + ' ' + icon(ChevronRight), 'secondary')}${btn('skipOpening', 'Skip [Esc] ' + icon(SkipForward), 'secondary')}</div></div>`
}
// A comic told a beat at a time. `done` runs when it's been read or skipped.
let comic: { beats: Beat[]; done: () => void; last: string } | undefined
function playComic(beats: Beat[], done: () => void, last = 'Carry on') {
  comic = { beats, done, last }
  warm(beats.flatMap((b) => 'panels' in b ? b.panels.map((p) => p.art) : 'caption' in b && b.picture ? [b.picture] : []))
  if (g.tale) warm(coming(g))
  // Long enough on each beat to read what's said.
  reel = beats.map((b) => {
    const text = wordsOf(b).join(' ')
    return { scene: 'vanguard', seconds: 3 + text.length / 12, heading: '', text }
  })
  stage = 'intro'
  panel = ''
  chapter = 0
  showChapter()
}
function comicBeat(b: Beat) {
  const last = chapter === reel.length - 1
  const tools = (last ? '' : btn('skipOpening', 'Skip [Esc]')) + btn('nextScene', last ? comic!.last : 'Next')
  if ('panels' in b) return speechPage(b.panels.map((p) => ({ ...p, art: art(p.art) })), b.shown, tools)
  if ('caption' in b) return captionPage(b.caption, b.picture ? art(b.picture) : '', tools)
  const person = (id: Who) => typeof id === 'string' ? { name: id, art: faces[id] && art(faces[id]) } : ({ name: profiles[id].name, role: id ? profiles[id].role : 'Captain', art: art(likeness(id)!) })
  return talkPage([person(b.cast[0]), person(b.cast[1])], b.lines.map(([who, text]) => ({ side: who === b.cast[0] ? 0 : 1, text })), tools)
}
const onPaper = () => reel === opening || !!comic
// A new game starts on the comic. Nothing is saved over until it's been read or skipped.
const meetTheCrew = () => playComic(thirtyTwo, begin, 'Take command')
// The opening and the endings are shot on the same set.
let reel: { scene: Scenery; seconds: number; heading: string; text: string }[] = opening
function startEnding() {
  const beats = lastWords(g)
  // Each ending opens on its own consequence.
  const scenes: Scenery[] = g.finale === 'shift'
    ? ['reckoning', 'gate', 'drift', 'rangers', 'vanguard']
    : g.finale === 'keeper' || g.finale === 'tolliver'
      ? ['gate', 'signal', 'dawn', 'rangers', 'vanguard']
      : g.finale === 'charter'
        ? ['dawn', 'rangers', 'vanguard', 'drift', 'gate']
        : ['watchman', 'dawn', 'vanguard', 'rangers', 'gate']
  reel = beats.map((text, i) => ({
    scene: scenes[i % scenes.length],
    seconds: 3.5 + text.length / 14,
    heading: i ? 'Afterwards' : 'Far Beacon',
    text,
  }))
  reel.push({ scene: 'title', seconds: 1e9, heading: 'The Meridian campaign', text: 'Day ' + day() + '. ' + g.roster.rescues + ' lifelines answered. ' + g.conduct.prisoners + ' prisoners taken. ' + (g.conduct.executions ? g.conduct.executions + ' shot with their hands up. You signed for them.' : 'Nobody shot with their hands up.') })
  stage = 'intro'
  panel = ''
  chapter = 0
  showChapter()
}
function startOpening(again: boolean) {
  reel = opening
  stage = 'intro'
  panel = ''
  replay = again
  chapter = 0
  showChapter()
}
function showChapter() {
  chapterTime = 0
  if (reel === opening) audio.narrate(chapter + 1)
  render()
}
function advanceOpening() {
  if (++chapter < reel.length) showChapter()
  else endOpening()
}
function endOpening() {
  audio.hush()
  chapter = 0
  chapterTime = 0
  if (comic) {
    const { done } = comic
    comic = undefined
    reel = opening
    stage = ''
    return done()
  }
  if (reel !== opening) {
    reel = opening
    stage = ''
    if (g.conduct.open) confront()
    else render()
    return
  }
  stage = replay ? 'title' : ''
  if (!replay) {
    underway = true
    panel = 'welcome'
    save()
  }
  render()
}
function welcome() {
  const row = (i: IconNode, name: string, text: string) =>
    `<div class="orderRow">${icon(i)}<div><strong>${name}</strong><span>${text}</span></div></div>`
  return (
    title('Your first orders', 'Captain, Kestrel 9') +
    '<p>Four thousand people went missing nine days ago. This morning a raider in Echo Drift started playing their distress code. Start with him.</p>' +
    row(ScrollText, 'Take missions', 'Fifteen story missions in five acts, plus contracts for whoever’s paying. Some are ship duels. Others send your squad in on foot.') +
    row(Users, 'Look after your people', 'Three on combat pay, more on the books, and others on the docks who’ll sign once they’ve heard of you. Promote and train them in Squad. They come and talk in Quarters.') +
    row(Flag, 'Page one or page nine', 'Beaten enemies may surrender. Take them in or shoot them. Your squad will have opinions, and word gets around.') +
    row(Swords, 'Choose your friends', 'Three peoples share the frontier and remember who you help. Their quarrel moves on every day you travel.') +
    `<div class="actions">${prefs.ship && prefs.squad ? btn('', 'Look around the bridge', 'secondary') : btn('training', icon(Crosshair) + 'Learn to fight first', 'secondary')}${btn('brief:echo', 'Answer the signal ' + icon(ArrowRight), 'primary')}</div>`
  )
}
function conductSheet() {
  const c = g.conduct, known = names[reputationName(c)]
  return `<div class="conduct"><div><small>Known as</small><h3>${known[0]}</h3><p>${known[1]}</p></div>
    <div class="pages"><span class="mint"><b>${c.mercy}</b>Page one</span><span class="red"><b>${c.dread}</b>Page nine</span>
    <span><b>${c.prisoners}</b>Prisoners taken</span><span><b>${c.executions}</b>Prisoners shot</span></div></div>`
}
function modal() {
  switch (panel) {
    case 'welcome':
      return welcome()
    case 'board':
      return board()
    case 'strikes':
      return board(true)
    case 'brief':
      return brief(mission)

    case 'yard':
      return yard()
    case 'settings':
      return settings()
    case 'controls':
      return controls()
    case 'importSave':
      return (
        title('Restore campaign?', 'Backup') +
        '<p>Replace this campaign with day ' +
        incoming!.day +
        ' at ' +
        ports[incoming!.port] +
        '? The backup has ' +
        money(incoming!.credits) +
        ' and ' +
        incoming!.fleet.length +
        ' escorts.</p>' +
        btn('restoreSave', 'Replace current save', 'primary full') +
        btn('settings', 'Cancel', 'secondary full')
      )
    case 'log':
      return (
        title('Captain’s log', 'Kestrel 9') + btn('campaign', icon(Film) + 'The story so far', 'secondary full') + conductSheet() +
        g.log.map((l) => `<div class="entry">${escapeText(l)}</div>`).join('')
      )
    case 'thrale':
      return thrale()
    case 'report':
      return report()
    case 'training':
      return (
        title('Training', 'Simulator') +
        '<p>Two guided drills with Brack. Nothing in here touches your campaign.</p>' +
        btn('tutor:ship', '<span>Ship combat' + (prefs.ship ? ' <b class="mint">Done</b>' : '') + '<small>Targeting, fire locks, power, missiles, dodging, repairs and boarding. About three minutes.</small></span>' + icon(ArrowRight), 'secondary full told') +
        btn('tutor:squad', '<span>Squad combat' + (prefs.squad ? ' <b class="mint">Done</b>' : '') + '<small>Cover, flanking, suppression, grenades, healing, overwatch and prisoners. About four minutes.</small></span>' + icon(ArrowRight), 'secondary full told') +
        btn('', 'Close', 'secondary full')
      )
    case 'afresh':
      return (
        title('Start new campaign?', 'The Coyotes') +
        '<p class="warning">This replaces your saved campaign.</p>' +
        btn('coyotesAgain', 'Start new campaign ' + icon(ArrowRight), 'primary full') +
        btn('', 'Cancel', 'secondary full')
      )
    case 'confirm':
      return (
        title('New campaign', 'How do you want it told?') +
        (underway ? '<p class="warning">This replaces your current campaign in this browser.</p>' : '') +
        btn('new', '<span>By the book<small>The charter as written. Hard calls, fair odds.</small></span>' + icon(ArrowRight), 'secondary full told') +
        btn('newHard', '<span>The long war<small>Enemies are tougher and shoot straighter. Ships carry 25% more hull. Rangers you leave behind come back with less of them. For captains who’ve done this before.</small></span>' + icon(ArrowRight), 'secondary full told') +
        btn('', 'Cancel', 'secondary full')
      )
    default:
      return ''
  }
}
const sky = document.querySelector('#sky')!
let signal = 0
function surveyPage(sys: ReturnType<typeof system>) {
  const s = g.survey,
    row = s.sites[g.port],
    data = dataLeft(s)
  const index = signal,
    status = row[index],
    culture = cultures[sys.culture],
    anomaly = anomalies[sys.anomaly]
  const site = expedition(g, index)
  const desc = [
    biomes[sys.biome] + ' · ' + sys.gravity + ' g',
    'Silent vessel · Archive deck',
    culture.name,
    anomaly[0],
  ]
  const lab = panel === 'research'
  const gone = lapsed(g, g.port, index)
  let detail = ''
  if (gone) detail = '<p>Whatever it was, it’s stopped. The deposit’s been jumped, or the battery’s flat, or somebody got tired of waiting.</p>'
  else if (status < 0) {
    detail =
      '<p>' +
      [
        'A mineral deposit is pulsing beneath the surface. Scan the terrain for a safe landing zone.',
        'A distress call repeats from a vessel with no engine signature. Scan for life signs.',
        'An encrypted broadcast follows the rotation of the planet. Isolate its source.',
        'The orbital rings are shifting. Map the gravity field to locate the disturbance.',
      ][index] +
      '</p>' +
      btn(
        'scan',
        icon(Scan) + 'Scan signal · ' + (freshSweep(s, g.port) ? '1 day' : 'Same sweep'),
        'primary full',
      ) +
      '<p class="hint">Likely worth ' + promises[index] + '.</p><p class="hint">' +
      (freshSweep(s, g.port) ? (s.swept[g.port] ? 'These two won’t last. Quiet in ' + fading(g) + (fading(g) === 1 ? ' day.' : ' days.') : 'A day’s sweep covers two signals. The other two go quiet within a week.') : 'There’s time for one more on today’s sweep.') + '</p>'
  } else {
    if (index === 2)
      detail += '<div class="envoy" style="background-position:' + sys.culture * 50 + '% 44%"></div>'
    if (status > 0) {
      detail +=
        '<p>' +
        (status === 2
          ? 'Survey rights sold.'
          : index === 2
            ? culture.reply
            : ['Sample recovered.', 'Recorder recovered.', '', 'Anomaly mapped.'][index]) +
        '</p><strong class="mint">Complete · +' +
        (status === 2 ? money(tradePrices[index]) : rewards[index] + ' data') +
        '</strong>'
    } else if (site) {
      detail +=
        '<p>' +
        site.briefing +
        '</p><small class="gold">' +
        money(site.reward) +
        ' · 2 data</small>' +
        btn('brief:' + site.id, 'Mission briefing ' + icon(ArrowRight), 'primary full')
    } else {
      detail +=
        '<p>' +
        (index === 2 ? '“' + culture.greeting + '”' : anomaly[1]) +
        '</p>' +
        btn(
          'investigate:1',
          (index === 2 ? culture.exchange : 'Study anomaly') + ' · +' + rewards[index] + ' data',
          'primary full',
        ) +
        btn(
          'investigate:2',
          (index === 2 ? culture.trade : 'Sell readings') + ' · ' + money(tradePrices[index]),
          'secondary full',
        )
    }
  }
  const lines = sys.position
    .map(
      ([x, y]) =>
        '<ellipse cx="9" cy="49" rx="' +
        Math.hypot(x - 9, (y - 49) * 0.88) +
        '" ry="' +
        Math.hypot((x - 9) / 0.88, y - 49) +
        '"/>',
    )
    .join('')
  const markers = sys.position
    .map(([x, y], i) =>
      btn(
        'signal:' + i,
        '<span>' +
          '<strong>' + sys.names[i] + '</strong>' +
          '<small>' +
          (row[i] > 0 ? 'Complete' : row[i] === 0 ? surveyKinds[i] : lapsed(g, g.port, i) ? 'Gone quiet' : signatures[i]) +
          '</small></span>',
        'signal' + (!lab && i === index ? ' selected' : '') + (row[i] > 0 ? ' done' : row[i] < 0 ? ' unknown' : ''),
        false,
        sys.names[i],
        'left:' + x + '%;top:' + y + '%;--diameter:' + [13, 15, 16, 20][i],
      ),
    )
    .join('')
  const researchList = projects
    .map((project, i) =>
      btn(
        'research:' + i,
        '<div><strong>' +
          project.name +
          '</strong><p>' +
          project.detail +
          '</p></div><small>' +
          (s.tech[i] ? 'Fitted' : project.cost + ' data') +
          '</small>',
        'project' + (s.tech[i] ? ' done' : ''),
        s.tech[i] || data < project.cost,
      ),
    )
    .join('')
  return (
    '<main class="exploration"><div class="chartTitle"><small class="gold">' +
    ports[g.port] +
    ' / Local survey</small><h2>' +
    sys.name +
    ' system</h2></div>' +
    '<div class="systemScene' + (lab ? '' : ' live') + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
    lines +
    '</svg>' +
    markers +
    '</div>' +
    '<div class="chartFooter">' +
    '<div class="systems">' + stations.map((_, i) => { const seen = s.sites[i].filter((x) => x > 0).length; return btn(i === g.port ? 'explore' : 'locate:' + i, '<strong>' + ports[i] + '</strong><span>' + s.sites[i].map((x) => '<i class="' + (x > 0 ? 'done' : x === 0 ? 'seen' : '') + '"></i>').join('') + '</span>', i === g.port ? 'on' : '', false, i === g.port ? 'You’re here' : seen + ' of 4 done · Plot a course') }).join('') + '</div>' +
    '<small>' +
    row.filter((v) => v >= 0).length +
    ' / 4 scanned</small></div>' +
    '<aside class="surveyPanel"><div class="labLink"><small>' +
    data +
    ' data</small>' +
    btn(lab ? 'explore' : 'research', icon(Cpu) + (lab ? 'Survey' : 'Research'), 'secondary') +
    '</div>' +
    (lab
      ? '<small class="gold">Kestrel 9 / Laboratory</small><h2>Research</h2>' + researchList
      : '<small class="gold">' +
        (gone ? 'Gone quiet' : status < 0 ? 'Unscanned signal' : surveyKinds[index]) +
        '</small><h2>' +
        sys.names[index] +
        '</h2><h3>' +
        (status < 0 ? signatures[index] : desc[index]) +
        '</h3>' +
        detail) +
    '</aside></main>'
  )
}

// Things that happened while you were getting somewhere. They stay up until you've read them.
let watched = g, seenDay = g.day, seenLost = [...g.frontier.occupied], seenAlarm = g.frontier.alarm
let bulletin: string[] = []
function bulletins() {
  if (watched !== g || g.day < seenDay) bulletin = []
  else if (g.day > seenDay) {
    const f = g.frontier
    bulletin = f.occupied.filter((p) => !seenLost.includes(p)).map((p) => `<b class="red">${ports[p]} fell to raiders</b> Nobody came. The docks are shut, and the ${factions[stations[p].faction]} think a little less of you. −1 standing`)
    if (f.alarm >= 0 && f.alarm !== seenAlarm) bulletin.push(`<b class="gold">SOS from ${ports[f.alarm]}</b> Raiders are at the port. It falls on day ${f.deadline} if nobody goes`)
  }
  watched = g
  seenDay = g.day
  seenLost = [...g.frontier.occupied]
  seenAlarm = g.frontier.alarm
  if (!bulletin.length || stage || battle || tactical || !['', 'map', 'explore', 'board'].includes(panel)) return
  ui.insertAdjacentHTML('beforeend', `<div class="bulletin" role="status"><small>${bulletin[0].includes('cut short') ? 'Ship’s log' : 'While you were under way'}</small>${bulletin.map((line) => '<p>' + line + '</p>').join('')}${btn('readNews', icon(X), 'close', false, 'Dismiss')}</div>`)
}
function render() {
  // Redrawing the screen shouldn't lose your place on it.
  const at = (document.activeElement as HTMLElement | null)?.dataset?.act
  redraw()
  if (!film && !g.tale) bulletins()
  if (at && document.activeElement === document.body)
    ui.querySelector<HTMLElement>(`[data-act="${CSS.escape(at)}"]`)?.focus({ preventScroll: true })
}
// The crew’s own song belongs to the title, the opening and the ending. Comics in
// between keep whatever the ship was playing, so the story doesn’t stop for them.
function tune(): audio.Track {
  if (stage === 'reckoning') return 'reckoning'
  if (stage && !(comic && comic.done !== begin && g.tale)) return 'title'
  if (tactical) return 'squad'
  if (battle) return 'ship'
  if (g.tale) return mood(g.tale)
  return panel === 'contact' || panel === 'council' ? 'reckoning' : 'bridge'
}
function redraw() {
  if (film) return
  document.body.classList.toggle('coyotes', !!g.tale && !stage)
  if(consoleView && (!battle || tactical || stage)){
    consoleView.destroy()
    consoleView=undefined
    fighting=undefined
    squadron=false
  }
  audio.music(tune())
  if (stage) {
    setScene()
    ui.innerHTML =
      stage === 'reckoning'
        ? reckoningScreen()
        : stage === 'card'
        ? cardScreen()
        : stage === 'intro'
        ? openingScreen()
        : titleScreen() + (panel ? `<div class="scrim over"><section class="panel">${modal()}</section></div>` : '')
    return
  }
  sky.setAttribute('data-port', String(g.port))
  if (tactical) {
    renderTactics(tactical)
    coach()
    showRadio()
    return
  }
  if (battle) {
    renderBattle(battle)
    coach()
    showRadio()
    return
  }
  if (g.tale) {
    // A comic that's due plays before the page it opens.
    const due = !panel && !ringing(g.tale) && unread(g.tale)
    if (due) {
      const t = g.tale, { beats } = comics[due]
      playComic(typeof beats === 'function' ? beats(t) : beats, () => {
        readComic(t, due)
        save()
        render()
      }, comics[due].button)
      return
    }
    view.bridge()
    // Pressing something on a page keeps your place on it. A new page starts at the top.
    const leaf = [g.tale.step, !!g.tale.news, place.tab, place.talk, place.muster?.job, place.tab === 'lockers' && selectedRanger].join()
    const top = leaf === lastLeaf ? ui.querySelector('.aboard')?.scrollTop ?? 0 : 0
    const turned = leaf !== lastLeaf
    lastLeaf = leaf
    warm(coming(g))
    ui.innerHTML = aboard(g, place, selectedRanger, { btn, art: (name) => name.startsWith('/') ? name : art(name), gear: icon(Settings) }) +
      (panel ? `<div class="scrim over"><section class="panel">${modal()}</section></div>` : '')
    ui.querySelector('.aboard')?.scrollTo(0, top)
    if (turned) ui.querySelector('.aboard')?.classList.add('turned')
    return
  }
  if (panel === 'explore' || panel === 'research') {
    const sys = system(g.survey, g.port)
    ui.innerHTML = header() + surveyPage(sys)
    view.survey(sys)
    return
  }
  if (panel === 'fleet') {
    const top = ui.querySelector('.shipList')?.scrollTop ?? 0
    view.inspect(g.fleet[selectedShip]?.model ?? 'machine')
    ui.innerHTML = header() + fleetScreen()
    const list = ui.querySelector('.shipList')
    if (list) {
      list.scrollTop = top
      list.querySelector('.selected')?.scrollIntoView({ block: 'nearest' })
    }
    return
  }
  if (panel === 'council') {
    view.bridge()
    ui.innerHTML = councilScreen()
    return
  }
  if (panel === 'contact') {
    const ship = told?.ship ?? (g.contacts.open ? contacts[g.contacts.open].ship : 'escort')
    ui.innerHTML = header() + contactScreen()
    view.contact(ship as Ship)
    return
  }
  if (panel === 'map') {
    ui.innerHTML = header() + sector()
    view.sector(g.war.control, g.port, forces.map((force, n) => ({ model: force.model, port: fleetAt(g.war, n) })))
    return
  }
  view.bridge()
  if (panel === 'diplomacy') {
    ui.innerHTML = header() + diplomacy()
    return
  }
  if (panel === 'command' || panel === 'loadout') {
    ui.innerHTML = header() + commandCenter()
    return
  }
  if (panel === 'campaign') {
    ui.innerHTML = header() + `<div class="atlas"><div class="mapFrame story"><div class="rosterTitle"><div><small class="gold"><b class="stripes"></b>The Meridian campaign / Day ${day()}</small><h2>The story so far</h2></div><div>${btn('', icon(X), 'close', false, 'Back to bridge')}</div></div>${timeline(g)}</div></div>`
    return
  }
  if (panel === 'simulator') return simulator()
  if (panel === 'quarters') {
    ui.innerHTML = header() + quarters()
    return
  }
  if (panel === 'crew') {
    ui.innerHTML = header() + crew()
    inspectRanger(ui.querySelector<HTMLElement>('.turntable')!, g.roster, selectedRanger, prefs.light, view.animated())
    return
  }
  ui.innerHTML =
    header() + (panel ? `<div class="scrim"><section class="panel">${modal()}</section></div>` : home())
}
// A guided drill borrows the whole game and gives it back afterwards.
let tutor: { drill: Drill; step: number; over: boolean; note?: string; until?: number; g: Campaign; stage: 'title' | 'intro' | 'reckoning' | 'card' | ''; panel: string; mission: Mission } | undefined
const drillState = () => ({ battle, tactical, menu: false })
function startDrill(drill: Drill) {
  tutor = { drill, step: 0, over: false, g: tutor?.g ?? g, stage: tutor ? tutor.stage : stage, panel: tutor?.panel ?? panel, mission: tutor?.mission ?? mission }
  g = newGame()
  stage = ''
  panel = ''
  withdrawing = false
  aimAt('')
  mission = drillMission
  battle = tactical = undefined
  if (drill === 'ship') {
    battle = shipDrill()
  } else tactical = squadDrill()
  lessons[drill][0].begin?.(drillState())
  render()
}
function endDrill() {
  if (!tutor) return
  ;({ g, stage, panel, mission } = tutor)
  tutor = undefined
  battle = tactical = undefined
  withdrawing = false
  aimAt('')
  render()
}
function nextLesson() {
  if (!tutor || tutor.over) return
  tutor.note = tutor.until = undefined
  if (++tutor.step >= lessons[tutor.drill].length) {
    tutor.over = true
    prefs[tutor.drill] = true
    persist(prefs)
    if (battle) battle.paused = true
    audio.play('victory', { vary: 0 })
  } else {
    aimAt('')
    lessons[tutor.drill][tutor.step].begin?.(drillState())
    audio.play('click')
  }
  render()
}
// The card is redrawn with the screen. The light follows whatever comes next.
function coach() {
  if (!tutor || withdrawing) return
  const { drill, step: n, over } = tutor
  const fight = ui.querySelector('.fight')
  if (!fight) return
  if (over) {
    const other: Drill = drill === 'ship' ? 'squad' : 'ship'
    fight.insertAdjacentHTML('beforeend', `<div class="scrim"><section class="panel drillOver">
      <div class="overline gold"><b class="stripes"></b>Simulator</div><h2>Drill complete</h2>
      <div class="voice">${portrait(0)}<p><small class="gold">Brack</small>“${endings[drill]}”</p></div>
      <div class="actions">${btn('tutor:' + other, other === 'ship' ? 'Ship combat drill' : 'Squad combat drill', 'secondary')}${btn('tutorEnd', (tutor.stage ? 'Back to menu ' : 'Back to the ship ') + icon(ArrowRight), 'primary')}</div></section></div>`)
    return
  }
  const lesson = lessons[drill][n]
  const text = lesson.text.replace(/\{(\w+)\}/g, (_, k) => '<kbd>' + keyName(k as Action) + '</kbd>')
  fight.insertAdjacentHTML('beforeend', `<aside class="coach ${drill}" aria-live="polite">${portrait(0)}<div>
    <small><span class="gold">Brack</span> · ${n + 1} of ${lessons[drill].length}</small><h4>${lesson.title}</h4><p>${text}</p>${tutor.note ? '<p class="nudge">' + tutor.note + '</p>' : ''}
    <div>${lesson.done ? '' : btn('tutorNext', 'Continue ' + icon(ArrowRight), 'primary')}${btn('tutorEnd', 'Leave drill', 'quiet')}</div></div></aside>`)
  consoleView?.root.querySelectorAll('.coached').forEach(el => el.classList.remove('coached'))
  for (const selector of lesson.spot ?? []) {
    const found = [...ui.querySelectorAll<HTMLElement>(selector), ...consoleView?.root.querySelectorAll<HTMLElement>(selector) ?? []]
    if (!found.length) continue
    // Any tile that would do is lit, not just the first one.
    for (const el of found[0].matches('.tile') ? found : found.slice(0, 1)) {
      el.classList.add('coached')
      // Keep the pulse in time across redraws.
      el.style.setProperty('--beat', -(performance.now() % 2200) / 1000 + 's')
    }
    break
  }
}
let withdrawing = false
// You left. Nobody threw you out.
let turnedBack = false
function combatHead(label: string, controls = '') {
  return `<div class="combatHead"><div><small class="gold">${label}</small><h3>${tutor?.drill === 'squad' ? 'Squad combat drill' : tactical?.drill ? formations[tactical.force].name + ' drill' : mission.title}</h3></div>
  ${controls}${btn('retreat', tactical?.defending ? 'Abandon deck' : battle?.boarding ? 'Extract squad' : 'Withdraw', 'secondary')}</div>`
}
function withdrawBox() {
  if (!withdrawing) return ''
  const extract = battle?.boarding
  const note = g.tale && !tutor
    ? 'We go home without the money. We can always come back.'
    : tutor
    ? 'Leave the drill. You can run it again from the title screen or the simulator.'
    : tactical?.drill
    ? 'End the drill and return to the simulator. Your campaign is unchanged.'
    : tactical?.defending
    ? 'The charges will detonate. Surviving Rangers return to Kestrel 9 and the fleet fight pauses.'
    : extract && !battle?.captureOnly
      ? 'Return to the paused battle without a prize. The shuttle cannot launch again during this fight.'
      : 'Return to port without the reward. It costs a day and 10 morale' + (mission.story ? ', and this port will think less of you.' : '.')
  return `<div class="scrim"><section class="panel"><h2>${tactical?.defending ? 'Abandon deck' : extract ? 'Extract squad' : 'Withdraw'}?</h2><p>${note}</p><div class="actions">${btn('leave', tactical?.defending ? 'Abandon' : extract ? 'Extract' : 'Withdraw', 'secondary')}${btn('resume', 'Stay', 'primary')}</div></section></div>`
}
let consoleView: ReturnType<typeof mountBridge> | undefined
let fighting: Battle | undefined
let squadron = false
const seconds = (n: number) => Math.max(1, Math.ceil(onClock(n))) + 's'
const numbered = (b: Battle, i: number) =>
  b.enemies[i].name + (b.enemies.some((x, n) => n !== i && x.name === b.enemies[i].name) ? ' ' + (i + 1) : '')

// The new campaign's strip: who's out there, and the one thing you have to do in time.
function crewOrders(b: Battle) {
  const threat = b.enemies[locking(b)], coming = threat?.to === 'p'
  const next = waiting(b).map((i) => b.enemies[i].name)
  // One for each fight that's going on. Pressing it swings the view round.
  const ships = !b.wing.length ? '' : [kestrel, ...b.wing.keys()].map((n) => {
    const a = b.wing[n], foe = b.enemies[foeOf(b, n)]
    const mine = a ? a.name : 'Kestrel 9', left = a ? a.d.us.hull / a.d.us.max : b.hp / b.full
    const sunk = a && !afloat(a), helping = a && a.foe < 0
    return btn('swing:' + n, `${mine}<em>${sunk ? 'Out' : helping ? 'With you' : 'v ' + foe.name}</em><i style="--us:${100 * left}%;--them:${helping || sunk ? 0 : (100 * foe.hp) / foe.max}%"></i>`,
      'contact' + (b.watch === n ? ' active' : ''), !!(sunk || helping), sunk || helping ? '' : 'Watch ' + mine)
  }).join('')
  const label = b.dodging ? 'Dodging' : coming ? (canDodge(b) ? 'Dodge' : 'Can’t dodge') + ' · ' + seconds(threat.timer) : b.thrust ? 'Dodge in ' + seconds(b.thrust) : 'Dodge'
  return ships + '<small>' + (next.length ? 'Next: ' + escapeText(next.join(', ')) : '') + '</small>' +
    (b.flee ? '<span class="hold">Hold on · ' + seconds(b.flee - b.elapsed) + '</span>' : '') +
    btn('evade', label, coming && canDodge(b) ? 'alert heavy' : '', !canDodge(b), 'Get out of the way of a heavy salvo') +
    btn('retreat', 'Withdraw')
}
function ordersStrip(b: Battle) {
  if (g.tale && !tutor) return crewOrders(b)
  const e = b.enemies[b.index],
    board = canBoard(b)
  const contacts =
    b.enemies.length < 2
      ? ''
      : b.enemies
          .map((ship, i) =>
            btn(
              'focus:' + i,
              i + 1 + ' ' + ship.name + ' ' + (ship.hp ? ship.hp + ' HP' : ship.captured ? 'Taken' : 'Lost'),
              b.index === i ? 'active' : ship.big ? 'alert' : '',
              !ship.hp,
              ship.hp ? (ship.big ? 'Heavy in ' + seconds(ship.timer) : 'Select target') : '',
            ),
          )
          .join('')
  const threat = b.enemies[locking(b)]
  const warning = threat?.to === 'p' ? 'Heavy · ' + stationNames[threat.room] + ' in ' + seconds(threat.timer) : ''
  const need = [armed(e) && 'weapons', (e.shield || !find(e, 'Shields')?.out) && 'shields', !e.stage && 'hull']
    .filter(Boolean)
    .join(', ')
  return (
    contacts +
    '<small>' +
    escapeText(warning || (board ? 'Board now or resume to destroy' : b.disable ? 'Disable ' + need : b.event)) +
    '</small>' +
    (b.plight?.state === 'calling'
      ? btn('plea', 'SOS ' + seconds(b.plight.clock), 'alert')
      : b.plight?.state === 'covering'
        ? '<span>Cover ' + seconds(b.plight.clock) + '</span>'
        : '') +
    (b.flee ? '<span>Pulsar in ' + seconds(b.flee - b.elapsed) + '</span>' : '') +
    btn(
      'evade',
      b.dodging ? 'Dodging' : b.thrust ? 'Dodge ' + seconds(b.thrust) : 'Dodge',
      canDodge(b) ? 'alert' : '',
      !canDodge(b),
      'Evade a heavy salvo',
    ) +
    (g.tale ? '' : btn(
      'boarding',
      board ? 'Board ship' : b.disable ? 'Taking alive' : 'Take alive',
      board ? 'alert' : b.disable ? 'active' : '',
      b.deployed || !ready(g) || (!board && b.captureOnly),
      'Disable weapons and shields, then breach the hull',
    )) +
    (b.flight.length + b.allies.length ? btn('squadron', 'Fleet ' + (b.flight.length + b.allies.length)) : '') +
    (b.call.id >= 0
      ? btn(
          'call',
          'Officer ' + (orderLeft(b) || '×' + b.call.left),
          '',
          !callReady(b),
          calls[b.call.id].name + ' · ' + calls[b.call.id].detail,
        )
      : '') +
    btn(tutor ? 'tutorEnd' : 'retreat', tutor ? 'Exit drill' : 'Withdraw')
  )
}
function fleetOrders(b: Battle) {
  return (
    '<div class="scrim"><section class="panel squadron">' +
    title('Fleet orders', 'Battle paused') +
    b.flight
      .map(
        (s, i) =>
          '<h3>' +
          callSign(s) +
          ' · ' +
          s.hp +
          '/' +
          classes[s.model].max +
          '</h3><div class="actions">' +
          orders.map((o, n) => btn('order:' + i + ':' + n, o, s.order === o ? 'primary' : 'secondary', !s.hp)).join('') +
          '</div>',
      )
      .join('') +
    b.allies
      .map(
        (hp, i) =>
          '<h3>' +
          escortName(b, i) +
          ' · ' +
          hp +
          '/' +
          allyHull +
          '</h3>' +
          btn(
            'callIn:' + i,
            b.called.includes(i) ? 'Favour used' : favourKinds[favour(b, i)][0],
            'secondary full',
            !canCall(b, i),
            favourKinds[favour(b, i)][1],
          ),
      )
      .join('') +
    btn('squadron', 'Back to battle', 'primary full') +
    '</section></div>'
  )
}
// Whose orders you're giving on the deployment screen.
let ordering = kestrel
function renderBattle(b: Battle) {
  if (b.deploying) {
    ui.innerHTML = deployScreen(b, ordering, portrait(0), withdrawBox())
    fillShips(ui, prefs.light)
    return
  }
  if (fighting !== b || !consoleView) {
    consoleView?.destroy()
    fighting = b
    squadron = false
    installBattery(b)
    ui.innerHTML = '<div class="fight encounter"><div id="gunnery"' + (g.tale && !tutor ? ' class="grit"' : '') + '></div><div class="interruptions"></div></div>'
    consoleView = mountBridge(ui.querySelector<HTMLElement>('#gunnery')!, {
      b,
      plates: tutor ? [] : g.plates,
      light: prefs.light,
      still: prefs.still,
      command: (id) => {
        audio.unlock()
        command(id)
      },
      sound: () => prefs.sound,
      name: (i) => numbered(b, i),
      orders: () => ordersStrip(b),
      play: audio.ordnance,
      info: () => g.tale && !tutor
        ? '<h1>Brack says</h1><p>“Flak for shields. Railgun for hull. Missiles don’t care about shields. Ion shuts things off.”</p>' +
          '<p>“Pick a red part of her ship, then <strong>Fire</strong>, or <strong>Lock fire</strong> to keep at it.”</p>' +
          '<p>“Pick a part of ours, and Munoz fixes that first.”</p>'
        : '<h1>' +
        escapeText(mission.title) +
        '</h1><p><strong>Target</strong> a red system, then Fire once or Lock Fire to repeat. Each gun remembers the ship and system. Click a lock again to release it.</p>' +
        '<p><strong>Flak</strong> strips shields. Railguns tear through bare armour. Missiles bypass shields and ion bursts jam a system for ten seconds.</p>' +
        '<p>Select a Kestrel 9 system for reserve power and priority repairs. Watch for a heavy salvo and dodge before it lands. To board, choose Take alive, disable weapons and shields, and breach the hull.</p>' +
        '<p><strong>' +
        keyName('pause') +
        '</strong> pauses. <strong>1–4</strong> fire, <strong>Shift + 1–4</strong> lock. The battle clock stops while this page is open.</p>',
      complete: () => {
        if (battle === b) finish(outcome(b) === 'won')
      },
    })
  }
  projectBattery(b)
  const screen = ui.querySelector<HTMLElement>('.encounter')!
  screen.querySelectorAll(':scope > .radio,:scope > .coach,:scope > .scrim').forEach((n) => n.remove())
  const overlay = screen.querySelector<HTMLElement>('.interruptions')!
  const content =
    b.intrusion === 'alert' ? boarderAlert(b) : pleading(b) ? distress(b) : squadron ? fleetOrders(b) : withdrawBox()
  overlay.innerHTML = content
  ui.querySelector<HTMLElement>('#gunnery')!.inert = !!content || !!tutor?.over
  consoleView.refresh()
}
// The signature move that’s about to be on camera, if it’s one of those.
let flourish = ''
let film: ReturnType<typeof startFilm> | undefined
let rehearsed: Tactical | undefined
// What's coming over the radio, and which fight it belongs to.
let airwaves = newAirwaves(), onRound = 0
let tuned: object | undefined
let heard = 0
function onAir() {
  if (battle?.deploying) return
  const now = performance.now() / 1000, gap = now - heard
  heard = now
  const at = battle && !tactical ? { battle } : tactical ? { tactical } : undefined
  if (!at || tutor || tactical?.drill || tactical?.defending || (battle && tactical)) return
  if (tuned !== (battle ?? tactical)) {
    tuned = battle ?? tactical
    airwaves = newAirwaves()
    onRound = tactical?.round ?? 0
  }
  // The clock stops while the camera's rolling, a panel's up or a distress call's waiting for an answer.
  const busy = withdrawing || squadron || consoleView?.busy || battle?.intrusion === 'alert' || battle?.plight?.state === 'calling'
  if (airwaves.line && (busy || gap > 0.5)) airwaves.until = Math.max(airwaves.until + gap, now + 3.5)
  if (busy) return
  // A line from two rounds back is old news.
  if (tactical && airwaves.line && tactical.round > onRound + 1) airwaves.until = 0
  if (battle?.plight?.state === 'lost') interrupt(airwaves, ['plight', 'Open channel', plights[mission.id].quiet])
  if (tactical) {
    if (tactical.stop && tactical.units.some((u) => u.role === adjuster && !u.inbound && u.hp)) interrupt(airwaves, ['crane', 'The woman in the grey coat', tactical.stop])
    if (tactical.side?.state === 'lost') interrupt(airwaves, ['lost', tooSlow, sideJobs[tactical.side.id].lost])
  }
  const here = (id: number) => g.tale ? !tactical || tactical.units.some((u) => !u.hostile && u.id === id && u.hp > 0) : g.roster.members[id].hired
  // The crew only mention something if nobody else is talking.
  // A heavy salvo is the exception. It won't wait for anybody to finish.
  const incoming = battle && !tactical && g.tale ? shipNotice(battle, mission.id, airwaves.said) : undefined
  if (incoming?.[0] === 'heavy') {
    interrupt(airwaves, incoming)
    airwaves.until = 0
  } else if (g.tale && !airwaves.line && !airwaves.urgent.length) {
    const u = tactical && active(tactical)
    const word = tactical
      ? deckNotice(tactical, mission.id, airwaves.said, !!u?.ap && living(tactical, true).some((v) => spotted(tactical!, v.pos) && chance(tactical!, u, v) > 0))
      : battle && shipNotice(battle, mission.id, airwaves.said)
    // The opening line of the job goes first.
    if (word && (!tactical || airwaves.said.size)) interrupt(airwaves, word)
  }
  // Who turns up late depends on who you left until last.
  const script = mission.id + '.' + g.tale?.late
  if (!listen(airwaves, Object.hasOwn(beats, script) ? script : mission.id, at, now, here)) return
  onRound = tactical?.round ?? 0
  if (airwaves.line) audio.play('radio', { gain: 0.5 })
  showRadio()
}
const tooSlow = 'Too late'
function showRadio() {
  ui.querySelector('.radio')?.remove()
  if (battle?.deploying) return
  const line = airwaves.line, fight = ui.querySelector('.fight')
  if (!line || !fight || (battle && outcome(battle)) || tuned !== (battle ?? tactical) || (battle && tactical)) return
  const [, who, text] = line
  const face = typeof who === 'number' ? portrait(who) : who.endsWith('Tolliver') ? '<span class="portrait tolliver"></span>' : drawnFace(who) ? `<span class="portrait drawn" style="background-image:url(${art(drawnFace(who)!)})"></span>` : '<span class="set">' + icon(Radio) + '</span>'
  fight.insertAdjacentHTML('beforeend', `<aside class="radio" role="status">${face}<div><small class="gold">${typeof who === 'number' ? profiles[who].name : who}</small><p>${who === tooSlow ? text : '“' + text.replace(/[“”]/g, '') + '”'}</p></div></aside>`)
}
// The last few things that happened on this deck. Hover the ticker to read them.
const history: string[] = []
let historian: Tactical | undefined
function startFilm(t: Tactical) {
  const action = new ActionCamera(t, t.cues.splice(0))
  ui.innerHTML = `<div class="actionScreen">
    <div class="actionTop">${icon(Film)}<small>Action camera</small><i></i><span>${t.drill ? formations[t.force].name + ' drill' : mission.title}</span>
    ${btn('skip', 'Skip [Space] ' + icon(SkipForward), 'secondary')}</div>
    <div class="actionBottom"><small></small><h3></h3><h3 class="mark"></h3><strong></strong><div class="actionProgress"></div></div></div>`
  view.beginAction(t, action.sightlines(t))
  const hud = ui.querySelector<HTMLElement>('.actionBottom')!
  return { action, t, hud, move: flourish, asked: 0, elapsed: 0, last: 0, sounded: new Set<string>() }
}
let settling = 0
// A sound that has to wait for the camera to finish.
let afterFilm: (() => void) | undefined
function endFilm() {
  if (!film) return
  film = undefined
  afterFilm?.()
  afterFilm = undefined
  // A click meant for Skip must not land on whatever was underneath it.
  settling = performance.now() + 350
  view.endAction()
  // Boarding returns to the paused ship encounter only after its final shot.
  if (tactical && result(tactical)) finish(result(tactical) === 'won')
  else render()
}
function playFilm(now: number) {
  if (!film) return
  const f = film
  // Slow down as a killing shot lands, and pick up again after it.
  const clip = f.action.track.clips.find((c) => f.elapsed < c.start + c.length)
  const beat = clip ? (f.elapsed - clip.start) / clip.length : 0
  const fatal = !clip ? 0 : clip.cue.kind === 'fire' && clip.cue.down ? 0.46 : clip.cue.kind === 'blast' && clip.cue.grenade ? 0.51 : 0
  const hold = fatal && smooth((beat - fatal + 0.03) / 0.04) * (1 - smooth((beat - fatal - 0.06) / 0.08))
  // Never open on a stand-in. Wait for the real soldiers, but not for ever.
  if (!f.elapsed && !view.soldiersReady(f.t) && now - (f.asked ||= now) < 6000) {
    view.drawAction(f.t, f.action, 0)
    return
  }
  if (f.last) f.elapsed += Math.max(0, Math.min(100, now - f.last)) * (1 - 0.7 * hold)
  f.last = now
  view.keepUp(now)
  const shot = view.animated() ? view.drawAction(f.t, f.action, f.elapsed) : undefined
  if (!shot) {
    endFilm()
    return
  }
  const { hud } = f
  hud.classList.toggle('incoming', shot.enemy)
  hud.querySelector('small')!.textContent = film!.move && !shot.enemy ? film!.move : shot.beat
  const [who, mark] = hud.querySelectorAll('h3')
  hud.classList.toggle('two', shot.split > 0)
  hud.classList.toggle('open', shot.split > 0.9)
  who.textContent = shot.actor
  mark.textContent = shot.target
  const cue = shot.cue
  const sfx = g.tale && shot.outcome
    ? (cue.kind === 'blast' ? (cue.grenade ? 'KRAK!' : 'THOOM!')
      : cue.kind === 'fire' && cue.attack === 'melee' && cue.down ? 'SLAM!'
      : cue.kind === 'fire' && cue.attack === 'suppress' ? 'BRRRT!'
      : shot.outcome)
    : shot.outcome
  hud.querySelector('strong')!.textContent = sfx
  hud.style.setProperty('--progress', String(shot.progress))
  const once = (mark: string, u: number, sound: () => void) => {
    const id = shot.index + mark
    if (shot.u < u || f.sounded.has(id)) return
    f.sounded.add(id)
    sound()
  }
  if (cue.kind === 'step') {
    once('left', 0.1, () => audio.play('step', { gain: 0.7, vary: 0.12 }))
    once('right', 0.6, () => audio.play('step', { gain: 0.6, vary: 0.12 }))
  }
  if (cue.kind === 'blast') once('blast', cue.grenade ? 0.51 : 0.12, () => audio.play('blast'))
  if (cue.kind === 'reload') once('reload', 0.18, () => {
    audio.play('reload')
    audio.bark(f.t.units[cue.actor].id, 'reload')
  })
  if (cue.kind === 'heal') once('heal', 0.05, () => audio.play('heal'))
  if (cue.kind === 'fire') {
    once('fire', cue.attack === 'melee' ? 0.4 : marks.release, () => audio.play(weaponSound(f.t, cue), { rate: weaponPitch(f.t, cue) }))
    once('hit', marks.contact, () => impact(f.t, cue))
  }
}
const camera = view.deckCamera
let lastDeck: Tactical | undefined
type AimMode = '' | 'shoot' | 'grenade' | 'break' | 'suppress' | 'melee' | 'ace'
let aimMode: AimMode = ''
let blastTarget = -1
// Who the squad's looking down the sights at, and how close the camera was before they did.
let aimTarget = -1, aimedFrom = -1
// Everybody the active soldier could do this to, best first.
function targets(t: Tactical, mode: AimMode) {
  const u = active(t)
  const able = (v: Unit) => mode === 'melee' ? canStrike(t, v) : mode === 'suppress' ? canSuppress(t, v) : mode === 'ace' ? canAce(t, v)
    : mode === 'shoot' && v.hostile && v.hp > 0 && !v.yielded && u.ap > 0 && spotted(t, v.pos) && chance(t, u, v) > 0
  return t.units.map((v, i) => [able(v) ? chance(t, u, v) : -1, i] as const).filter(([odds]) => odds >= 0).sort((a, b) => b[0] - a[0]).map(([, i]) => i)
}
// Only the new campaign's fights have the sights. Grenades and cover are aimed at the floor.
const sighted = (mode: AimMode) => !!g.tale && !tutor && !!mode && mode !== 'grenade' && mode !== 'break'
function aimAt(mode: AimMode, target = -1) {
  aimMode = mode
  blastTarget = -1
  aimTarget = -1
  const t = tactical
  if (t && sighted(mode)) {
    aimTarget = target >= 0 ? target : targets(t, mode)[0] ?? -1
    if (aimedFrom < 0) aimedFrom = camera.step
    lookAlong(t)
  } else if (aimedFrom >= 0) {
    camera.step = aimedFrom
    aimedFrom = -1
    if (t && lastDeck === t) camera.frame(prefs.view, active(t).pos)
  }
}
// Bring the camera in until the two of them fill the deck.
function lookAlong(t: Tactical) {
  const a = active(t).pos, b = t.units[aimTarget]?.pos
  if (b === undefined || !t.field) return
  const apart = distance(a, b, t.field)
  camera.step = Math.max(aimedFrom, apart < 5 ? 3 : apart < 8 ? 2 : 1)
  const wide = fieldWidth, mid = (n: (p: number) => number) => Math.round((n(a) + n(b)) / 2)
  camera.frame(prefs.view, mid((p) => Math.floor(p / wide)) * wide + mid((p) => p % wide))
}
// An order that has to wait until whoever's walking has got there.
let pendingOrder = 0
function onceStill(order: string) {
  const t = tactical, mode = aimMode, target = aimTarget, wait = prefs.cinema && view.animated() ? view.deckTime() : 0
  if (wait < 60) return false
  clearTimeout(pendingOrder)
  pendingOrder = window.setTimeout(() => {
    if (tactical === t && aimMode === mode && aimTarget === target && !withdrawing) command(order)
  }, wait)
  return true
}
const modeHints = {
  shoot: '',
  grenade: 'Pick a tile. It hits your own people too.',
  break: 'Pick some cover, or a fuel tank.',
  melee: 'Pick an enemy next to you. It can’t miss.',
  ace: 'Select an enemy.',
  suppress: 'Pick an enemy. They can’t move, and they lose 35 aim.',
}
function cameraControls() {
  // The new campaign keeps the action camera's switch in Settings.
  const lean = g.tale && !tutor
  return (
    '<div class="cameraBar">' +
    (lean ? '' : '<div>' + btn(
      'cinema',
      icon(Film) + '<span>Action cam</span>',
      prefs.cinema && view.animated() ? 'current' : '',
      !view.animated(),
      view.animated()
        ? prefs.cinema
          ? 'Disable action camera'
          : 'Enable action camera'
        : 'Action camera unavailable with reduced motion',
    ) +
    '</div><div class="viewModes">' + views.map((v, i) => btn('view:' + i, v, prefs.view === v ? 'current' : '')).join('') + '</div>') +
    '<div>' +
    btn('rotate:-1', icon(RotateCcw), '', false, 'Rotate left') +
    btn('rotate:1', icon(RotateCw), '', false, 'Rotate right') +
    '</div><div>' +
    btn('zoom:-1', icon(Minus), '', !camera.step, 'Zoom out') +
    (lean ? '' : btn('resetView', Math.round(camera.zoom * 100) + '%', 'scale', false, 'Reset rotation and zoom')) +
    btn('zoom:1', icon(Plus), '', camera.step === magnifications.length - 1, 'Zoom in') +
    '</div></div>'
  )
}
// How tall the strip along the bottom of the deck is. It grows with the window, and so does what's in it.
const swell = () => Math.max(1, Math.min(innerWidth / 1280, innerHeight / 720))
const crewbar = () => Math.round(152 * swell())
function renderTactics(t: Tactical) {
  if (lastDeck !== t) {
    lastDeck = t
    aimAt('')
    camera.field = t.field
    camera.reset()
    camera.gliding = false
    audio.preloadVoices(t.units.filter((u) => !u.hostile).map(rigId))
  }
  const lean = !!g.tale && !tutor
  // Everything above the crew's strip is deck. The older screens keep a panel at the side.
  camera.aspect = lean ? innerWidth / (innerHeight - crewbar()) : 1.5
  camera.frame(prefs.view)
  const opening = !camera.gliding
  camera.gliding = view.animated()
  camera.slack = lean ? 0.55 : 0
  // Start on the whole deck, then come in to the squad.
  if (opening && lean && t.field) {
    camera.step = 1
    camera.frame(prefs.view, active(t).pos)
  }
  const landing = t.terrain >= 0
  const operation = landing
    ? 'Collect sample'
    : t.derelict || t.post
      ? t.recorder >= 0
        ? t.post ? 'Kill the jammer' : 'Read console'
        : t.post ? 'Take the duty log' : 'Recover recorder'
      : t.green ? 'Serve the notice' : ''
  const carrying = t.carrier >= 0
  const fetch = deckPlan(t)?.fetch, twice = deckPlan(t)?.twice
  const cargo = fetch ? Package : HeartPulse
  const raidGoal = lean && t.fuse ? 'Stay alive' : (carrying ? undefined : deckPlan(t)?.goal) ?? (t.plan === 'ninth' ? 'Reach Tolliver' : t.raid === 'sabotage' ? (twice?.goal ?? 'Disable relay') + ' ' + (t.recorder >= 0 ? '1' : '2') + '/2'
    : t.raid === 'hunt' ? 'Kill the Captain'
    : t.raid === 'hostage' ? (fetch ? (carrying ? 'Back to the airlock' : 'Get ' + fetch) : carrying ? 'Extract hostage' : 'Free hostage') : '')
  const casualty = t.casualty.replace('the ', '')
  const missionGoal =
    raidGoal || operation || (t.drill && t.objective >= 0 ? 'Use the console' : '') ||
    (t.defending
      ? 'Defend hangar'
      : t.extraction
        ? carrying
          ? 'Extract ' + casualty
          : 'Reach ' + casualty
        : battle
          ? 'Capture the bridge'
          : 'Clear the deck')
  if (historian !== t) {
    historian = t
    history.length = 0
  }
  if (t.log && history.at(-1) !== t.log) history.push(t.log)
  if (history.length > 9) history.shift()
  const incoming = t.units.filter(v => v.inbound).length
  const raidHelp = t.fuse ? (twice?.then ?? 'The line blows in') + ' ' + (t.fuse - t.round) + (t.fuse - t.round > 1 ? ' rounds' : ' round') + '. Stay alive.'
    : t.plan === 'ninth' ? 'The ★ man upstairs is Tolliver’s bodyguard. Go through him before the launch leaves.'
    : deckPlan(t)?.leaves ? deckPlan(t)!.goal + ' on the upper deck. Look for the ★.'
    : t.raid === 'hunt' ? 'Eliminate the ★ Captain on the upper deck.'
    : twice ? twice.help
    : t.raid === 'sabotage' ? 'Operate the gold relay from its level. Cyan stairs lead up.'
    : carrying ? profiles[t.carrier].name + ' must extract on the green airlock.'
    : fetch ? 'Get ' + fetch + ' from the gold marker. Cyan stairs lead up to it.'
    : 'Free the hostage at the gold marker upstairs.'
  const help = t.raid ? raidHelp : landing
    ? 'Clear the site, then collect the sample on or beside the gold tile.'
    : t.post
      ? 'Two consoles, both gold. Kill the jammer, then take the duty log. Hurt operators give up quickly.'
    : t.green
      ? 'Get a Ranger to the gold panel and serve the notice. Hurt dockers give up quickly. Nobody has to die here.'
    : t.derelict
      ? 'Move onto or beside the gold marker, then use the action below. You can evade the sentries.'
      : t.defending
        ? 'Destroy all breachers by round ' + defenseRounds + '. ' + living(t, true).length + ' aboard' + (incoming ? ', ' + incoming + ' still in the pod.' : '.')
        : t.extraction
          ? carrying
            ? profiles[t.carrier].name + ' must stand on the green airlock and extract.'
            : 'Move onto or beside the gold marker to pick up ' + t.casualty + '.'
          : battle
            ? 'Move onto or beside the gold console to seize the bridge.'
            : 'Click blue tiles to move and red targets to shoot.'
  const waiting = !living(t, true).length && incoming && t.objective < 0
    ? '<b class="gold">Quiet. ' + incoming + ' more are on the way.</b> Get into cover, set overwatch and end the turn. ' : ''
  const lesson = waiting || (t.round === 1 ? 'Click blue tiles to move and red targets to shoot. ' : '')
  const buttonText = t.raid ? (t.extraction ? (carrying ? 'Extract' : deckPlan(t)?.press ?? (fetch ? 'Take ' + fetch : 'Free hostage')) : twice?.press ?? deckPlan(t)?.press ?? 'Disable relay') : operation || (t.extraction ? (carrying ? 'Extract' : 'Pick up') : t.drill ? 'Use console' : 'Seize bridge')
  const aid = t.side && !aimMode && nearAid(t) ? sideJobs[t.side.id] : undefined
  const u = active(t),
    options = u.ap ? moves(t, u) : [], runs = lean ? dashes(t, u) : []
  const preview = blastTarget >= 0 ? blastPlan(t, blastTarget, aimMode === 'grenade') : undefined
  const affected = t.units.filter((v) => v.hp && (!v.hostile || spotted(t, v.pos)) && preview?.damage.has(v.pos))
  const warning = affected.some((v) => !v.hostile)
  const contacts = living(t, true).filter((v) => spotted(t, v.pos))
  const unseen = living(t, true).filter((v) => !v.inbound).length - contacts.length
  const best = u.ap && !aimMode
    ? contacts.map((v) => [chance(t, u, v), v] as const).filter(([odds]) => odds).sort((a, b) => b[0] - a[0] || a[1].hp - b[1].hp)[0]
    : undefined
  const sig = showpieces[u.id]
  const targeting = aimMode === 'ace' ? sig.detail + '. Select an enemy.' : aimMode ? modeHints[aimMode] : ''
  const marked = sighted(aimMode) ? t.units[aimTarget] : undefined
  const sights = () => {
    const v = marked!, sure = aimMode === 'melee' || aimMode === 'suppress'
    const why = sure ? [] : factors(t, u, v).filter(([name, n]) => n && name !== 'Aim').sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3)
    const flank = !sure && covered(t, v.pos) && flanked(t, u.pos, v.pos)
    const does = aimMode === 'suppress' ? 'Can’t move, 35 less aim' : aimMode === 'ace' ? sig.detail : (aimMode === 'melee' ? meleePower(u) : shotDamage(t, u, v))+ ' damage. They’ve got ' + v.hp + '.'
    return `<div class="sights"><div class="odds"><b>${sure ? 'Sure' : chance(t, u, v) + '%'}</b><strong>${v.name}</strong><span>${does}</span>
      <em>${[flank ? '<i class="good">Flanked</i>' : '', ...why.map(([name, n]) => `<i class="${n > 0 ? 'good' : ''}">${name} ${n > 0 ? '+' : '−'}${Math.abs(n)}</i>`)].join('')}</em></div>
      ${btn('fire', icon(Crosshair) + (aimMode === 'shoot' ? 'Fire' : aimMode === 'ace' ? sig.name : aimMode), 'primary', false, 'Enter')}
      <div class="pick">${btn('nextTarget:-1', icon(ChevronLeft), '', targets(t, aimMode).length < 2, 'Previous target')}${btn('nextTarget:1', icon(ChevronRight), '', targets(t, aimMode).length < 2, 'Next target · Tab')}${btn('cancelAim', 'Back', '', false, 'Esc')}</div></div>`
  }
  const finishing = `${canFinish(t) && (mission.id !== 'tale-hull' || carrying) ? btn('finish', 'Deck clear · Finish the job ' + icon(ArrowRight), 'primary full', false, 'Nobody left to fight. Skip the walk back') : ''}
    ${t.objective >= 0 && (!lean || canSecure(t)) ? btn('secure', icon(t.extraction ? (carrying ? DoorOpen : cargo) : Cpu) + buttonText + (lean ? '' : ' · 1 AP'), 'full ' + (canSecure(t) ? 'primary' : 'secondary'), !canSecure(t)) : ''}`
  // Fire always gets the most room. With a job to do beside it, their own move goes down with the other orders.
  const busy = lean && canSecure(t) && living(t, true).length > 0
  const signature = u.ace ? btn(sig.aim ? 'aim:ace' : 'ace', icon(Star) + sig.name + (u.ace > 1 ? ' ×2' : '') + (lean ? '' : ' [' + keyName('ace') + ']'), 'secondary full ace', !canAce(t), sig.detail.replaceAll('Ranger', 'Coyote') + (sig.free ? ' · Free' : ' · 1 AP') + (canAce(t) ? '' : !u.ap && !sig.free ? ' · No AP left' : ' · Nothing here to use it on yet') + ' · Once a job' + (u.ace > 1 ? ', and once more' : '')) : ''
  const tools = marked ? sights() : aimMode
    ? `<div class="aimPanel"><small>${aimMode === 'break' ? 'Destroy cover' : aimMode === 'ace' ? sig.name : aimMode}${g.tale && !tutor ? '' : ' · 1 AP'}</small>
      <p>${targeting}</p>
      ${preview ? `<strong>${preview.waves.length} blast${preview.waves.length > 1 ? 's' : ''} · ${preview.damage.size} tiles</strong>
        ${affected.map((v) => `<div class="impact ${v.hostile ? '' : 'risk'}">${v.name}<b>−${preview.damage.get(v.pos)} HP${preview.damage.get(v.pos)! >= v.hp ? ' · DOWN' : ''}</b></div>`).join('')}
        ${btn(aimMode + ':' + blastTarget, warning ? 'Confirm friendly fire' : aimMode === 'grenade' ? 'Throw grenade' : 'Detonate tank', 'full primary' + (warning ? ' danger' : ''))}` : ''}
      ${btn('cancelAim', 'Cancel [Esc]', 'full secondary')}</div>`
    : `${lean ? '<div class="lead">' : ''}${lean ? living(t, true).length ? btn('aim:shoot', icon(Crosshair) + (best ? 'Fire' : u.ap ? 'No shot from here' : 'No actions left'), 'primary full', !best, 'F') : '' : best ? btn('shoot:' + t.units.indexOf(best[1]), icon(Crosshair) + ' Shoot ' + best[1].name + ' · ' + best[0] + '%', 'primary full', false, shotDamage(t, u, best[1]) + ' damage' + (crossfired(t, u, best[1]) ? ' · Crossfire' : '') + (best[1].marked ? ' · Marked' : '') + ' · 1 AP · Or click any red target') : g.tale && !tutor ? '' : btn('shoot:-1', icon(Crosshair) + (u.ap ? ' No shot from here' : ' No AP left'), 'secondary full', true)}${busy ? '' : signature}${lean ? (busy ? finishing : '') + '</div>' : ''}${g.tale && !tutor ? '' : `<div class="combatTools">
      ${btn('aim:grenade', icon(Flame) + (u.grenade ? 'Grenade' + (u.spare ? ' × ' + (u.spare + 1) : '') + ' [' + keyName('grenade') + ']' : 'Spent'), 'secondary full', !u.grenade || !u.ap, (u.role === 'Sapper' ? 'Two' : 'One') + ' per mission · ' + fragPower(t) + ' damage in a 3 × 3 area · 1 AP')}
      ${btn('aim:break', icon(Crosshair) + 'Break [' + keyName('break') + ']', 'secondary full', !t.cover.some((p) => canBreak(t, p)), 'Destroy cover or detonate a fuel tank · 1 AP')}
      ${btn('aim:suppress', icon(Zap) + 'Suppress [' + keyName('suppress') + ']', 'secondary full', !t.units.some((v) => canSuppress(t, v)), 'Pin an enemy and reduce aim for one turn' + (pinPower(u) ? ' · ' + pinPower(u) + ' damage' : '') + ' · 1 AP')}
      ${btn('aim:melee', icon(Swords) + 'Melee · ' + meleePower(u) + ' [' + keyName('melee') + ']', 'secondary full', !t.units.some((v) => canStrike(t, v)), 'Guaranteed damage to an adjacent enemy · 1 AP')}
    </div>`}`
  // The new campaign keeps to what you can press right now. Shoot, Grenade, Overwatch and Brace stay put.
  const order = (id: string, label: string, key: string, disabled: boolean, note: string) => btn(id, label, 'secondary full', disabled, note + ' · 1 action' + (!key ? '' : ' · ' + key))
  const wounded = () => t.meds && (u.role === 'Medic' ? t.units.some((x) => x.hp && !x.hostile && x.hp < x.max) : canHeal(t))
    ? order('heal', icon(HeartPulse) + (u.role === 'Medic' ? 'Patch up ×' : 'Field dressing ×') + t.meds, '', !canHeal(t), u.role === 'Medic' ? 'Patches up whoever’s worst hurt' : 'Bandages self or an adjacent Coyote for 3 HP') : ''
  // With nobody left to fight, there's nothing to do but leave.
  const orders = () => !living(t, true).length ? [wounded()].filter(Boolean) : [
    order('aim:grenade', icon(Flame) + 'Grenade' + (u.spare ? ' ×' + (u.spare + 1) : ''), keyName('grenade'), !u.grenade || !u.ap, fragPower(t) + ' damage in a 3 × 3 area'),
    btn('watch', icon(Eye) + 'Overwatch', 'secondary full', !u.ap || !living(t, true).length, 'Shoot whatever moves, up to ' + reactionShots(u) + ' times · Uses every action' + ' · ' + keyName('watch')),
    order('guard', icon(Shield) + 'Brace', keyName('guard'), !u.ap || u.guard, guardBonus(u) + '% harder to hit until your next turn'),
    t.units.some((v) => canStrike(t, v)) ? order('aim:melee', icon(Swords) + 'Melee', keyName('melee'), false, meleePower(u) + ' damage, and it can’t miss') : '',
    t.units.some((v) => canSuppress(t, v)) ? order('aim:suppress', icon(Zap) + 'Suppress', keyName('suppress'), false, 'Pins one enemy and ruins their aim for a turn') : '',
    t.cover.some((p) => canBreak(t, p)) ? order('aim:break', icon(Crosshair) + 'Break', keyName('break'), false, 'Smash cover or set off a fuel tank') : '',
    wounded(),
    busy ? signature : '',
  ].filter(Boolean)
  const left = living(t, false).reduce((sum, v) => sum + v.ap, 0)
  const kneeling = t.units.filter((v) => v.yielded && !v.bound && v.hp && spotted(t, v.pos))
  const handy = kneeling.filter((v) => canTake(t, v) || canExecute(t, v))
  const surrendered = kneeling.length && !handy.length ? `<p class="handsUp"><b>${kneeling.length}</b> surrendered. Move next to one to take them in.</p>` : handy.length ? `<div class="surrender${handy.length > 1 ? ' several' : ''}"><small class="gold">Surrendered</small>${handy.slice(0, 2).map((v) => {
    const n = t.units.indexOf(v)
    const near = t.units.find((r) => !r.hostile && r.hp && r.ap && r !== u && distance(r.pos, v.pos, t.field) <= 1)
    return `<div><strong>${v.name}</strong>${btn('take:' + n, 'Take prisoner', 'secondary', !canTake(t, v), '1 AP · +' + ransom + ' CR' + (t.intel || !incoming ? '' : ' · Delays reinforcements'))}${btn('execute:' + n, 'Execute', 'secondary danger', !canExecute(t, v), '1 AP · Pins every enemy who sees it · Nobody else will surrender')}
      <em>${v.loose ? 'Unwatched. They’ll pick that gun up again next round.' : canTake(t, v) ? 'Prisoner: +' + ransom + ' CR' + (t.intel || !incoming ? '.' : ', delays their second team.') + ' Shoot: ' + (t.executed ? 'they already know what you are.' : 'pins every witness, and nobody else surrenders.') : near ? near.name + ' is alongside. Select them to use the cuffs.' : canExecute(t, v) ? 'Move alongside to take them in.' : u.scruple ? u.name + ' won’t do it. “Do it yourself, Captain.”' : u.ap ? 'Out of reach and out of sight. Move closer.' : 'No actions left.'}</em></div>`
  }).join('')}</div>` : ''
  const commander = contacts.find((v) => v.leader)
  const links = contacts.filter((v) => linked(t, v)).length
  const intel = commander
    ? '<b class="gold">★ ' + commander.name + (commander.suppressed ? ' · Pinned' : ' · ' + links + ' linked') +
      '</b><br>' + (commander.suppressed ? 'Command link disabled this turn.' : commander.intel + ' Suppress to disrupt.')
    : t.raid ? (t.field?.live.length ? 'Break the generator to cut power. Conduits shock at round end.' : 'Power offline. The conduits are safe.')
    : 'Dark tiles hide contacts. Amber doors cost 1 AP. White-edged decks are raised and give +12 aim downhill. ↗ marks a flanking shot.'
  const shelled = new Set(ranged(t) ? splash(t, t.mortar) : [])
  const eye = ranged(t) ? t.units[t.spotter] : undefined
  const spotter = eye?.hp && !eye.yielded && spotted(t, eye.pos) ? eye : undefined
  const helping = (p: number) => t.side?.state === 'open' && t.side.pos === p
  const gridHTML = tacticalCells(t)
    .map((p) => {
      if (doorClosed(t, p)) {
        const ready = canOpen(t, p) && !aimMode
        return btn('open:' + p, icon(DoorOpen), 'tile hatch', !ready,
          ready ? 'Open door · 1 AP' : 'Closed door · Move alongside to open', camera.tileStyle(p, false))
      }
      const v = t.units.find((x) => x.hp && x.pos === p && (!x.hostile || spotted(t, p)))
      const tank = !!t.field?.tanks.includes(p)
      const hazard = t.field?.live.includes(p)
      const generator = t.field?.generator === p && t.cover.includes(p)
      const stairs = t.field?.steps.includes(p)
      const entry = !!t.wave && t.units.some((v) => v.inbound && v.pos === p)
      const impact = preview?.damage.get(p)
      const throwing = aimMode === 'grenade' && canThrow(t, p)
      const demolishing = aimMode === 'break' && canBreak(t, p)
      if (throwing || demolishing || impact) {
        const mark = throwing || (demolishing && tank)
        const cls = (impact ? ' impactTile' : '') + (blastTarget === p ? ' epicenter' : '') +
          (impact && v && !v.hostile ? ' friendlyFire' : '')
        const hint = generator ? 'Destroy generator · Make conduits safe' : tank ? 'Fuel tank · 5 damage' : throwing ? 'Preview grenade' : 'Destroy cover'
        const info = v ? v.name + ' · ' + v.hp + ' HP' : ''
        return btn(
          (mark ? 'mark:' : 'break:') + p,
          impact && v ? '<span class="left">−' + impact + ' of ' + v.hp + '</span>' : tank ? icon(Flame) : v ? '<span class="left">' + v.hp + ' HP</span>' : throwing ? '·' : icon(Crosshair),
          'tile ' + (throwing ? 'throwTile' : 'smash') + cls + (v?.hostile ? ' hostileAim' : ''),
          !throwing && !demolishing,
          (v ? info + ' · ' : '') + hint,
          camera.tileStyle(p, false),
        )
      }
      const high = heightAt(t.field, p) > 0
      const shot = v?.hostile && !v.yielded && u.ap ? chance(t, u, v) : 0
      const flank = v?.hostile && shot && flanked(t, u.pos, p)
      const special = marked && v ? targets(t, aimMode).includes(t.units.indexOf(v)) : !!v && ((aimMode === 'ace' && canAce(t, v)) || (aimMode === 'melee' && canStrike(t, v)) || (aimMode === 'suppress' && canSuppress(t, v)))
      const opensFlank = !aimMode && options.includes(p) && contacts.some((enemy) =>
        flanked(t, p, enemy.pos) && chance(t, { ...u, pos: p }, enemy) > 0)
      const label =
        !v && p === t.objective
          ? missionGoal
          : !v && helping(p)
          ? sideJobs[t.side!.id].name + ' · ' + sideJobs[t.side!.id].plea + ' Stand on it or beside it'
          : v
            ? v.yielded ? v.name + (v.bound ? ' · Prisoner' : ' · Surrendered' + (canTake(t, v) ? ' · Take prisoner · 1 AP' : ' · Move alongside to take prisoner'))
            : `${v.name} · ${v.hp} HP${shot ? ' · ' + shot + '%' : ''}${flank ? ' · Flanked' : ''}${v.suppressed ? ' · Pinned' : ''}${v.hostile ? ' · ' + v.intel + (linked(t, v) ? ' · Linked' : '') + (shot ? ' · ' + shotDamage(t, u, v) + ' damage' : '') : v.shaken ? ' · Shaken −15 aim' : ''}`
            : t.cover.includes(p)
              ? t.walls.includes(p)
                ? landing
                  ? 'Barrier · Blocks fire'
                  : 'Bulkhead · Blocks fire'
                : generator ? '' : tank ? 'Volatile tank · Use Break cover to detonate' : landing
                  ? 'Rock · Provides cover'
                  : 'Destructible cover'
              : runs.includes(p) ? 'Run' + (covered(t, p) ? ' into cover' : '') + ' · Both actions'
              : options.includes(p)
                ? 'Move' + (high ? ' to high ground' : '') + (covered(t, p) ? ' into cover' : '') +
                  (opensFlank ? ' · Flanking shot from here' : '')
                : ''
      const action = v?.yielded ? 'take:' + t.units.indexOf(v) : v ? (special ? aimMode + ':' : v.hostile ? 'shoot:' : 'select:') + t.units.indexOf(v) : 'move:' + p
      return btn(
        action,
        v?.yielded
          ? `<span class="yielded">${v.bound ? 'Prisoner' : 'Hands up'}</span>`
          : v
          ? `<span style="--hp:${100 * v.hp / v.max}%">${hazard ? icon(Zap) : ''}${v.hostile ? (v.suppressed ? icon(Zap) : v.leader ? '<i class="gold">★</i>' : '') + '<em>' + (v.role === adjuster ? 'Crane' : t.green === 'Docker' ? 'Docker' : t.crew?.[v.role] ?? v.role) + '</em>' : ''}${v === spotter ? icon(Crosshair) : ''}${v.watch ? icon(Eye) : ''}${v.id >= 0 && t.carrier === v.id ? icon(cargo) : ''}${v.hp} ${flank ? icon(ArrowUpRight) : covered(t, p) || v.guard ? icon(Shield) : ''}${special ? icon(Crosshair) : v.hostile && u.ap ? '<b>' + (shot ? shot + '%' : !visible(t, u.pos, v.pos) ? 'No line' : 'Too far') + '</b>' : ''}</span>`
          : generator || hazard ? icon(Zap)
          : entry ? icon(Swords)
          : tank ? icon(Flame)
          : t.extraction && p === t.exit && (carrying || p !== t.objective)
            ? icon(DoorOpen)
            : p === t.objective
              ? t.extraction
                ? icon(cargo)
                : icon(Flag)
              : helping(p) ? icon(Users)
              : opensFlank ? icon(ArrowUpRight)
              : !aimMode && (options.includes(p) || runs.includes(p))
                ? covered(t, p)
                  ? icon(Shield)
                  : high ? '↑' : shelled.has(p) ? '−' + mortarPower(t) : lean ? '' : '·'
                : shelled.has(p) && !t.cover.includes(p) ? '−' + mortarPower(t) : '',
        'tile ' +
          (v
            ? ''
            : t.extraction && p === t.exit && (carrying || p !== t.objective)
              ? 'exitTile '
              : p === t.objective
                ? 'terminal '
                : helping(p) ? 'aidTile ' : '') +
          (v ? 'actor ' : '') +
          (v?.yielded ? 'kneeling' : v?.hostile ? 'foe' : '') +
          (tank ? ' fuel' : '') +
          (generator || hazard ? ' electric' : '') +
          (entry ? ' incoming' : '') +
          (special ? ' special' : '') +
          (v && v === marked ? ' marked' : '') +
          (runs.includes(p) ? ' run' : '') +
          (shelled.has(p) ? ' shelled' : '') +
          (v && v === spotter ? ' spotter' : '') +
          (v?.suppressed ? ' pinned' : '') +
          (flank ? ' flanked' : '') +
          (opensFlank ? ' opportunity' : '') +
          (v === u ? ' chosen' : ''),
        aimMode ? !special : v?.yielded ? !canTake(t, v) : (v ? (v.hostile ? !shot : !v.ap) : !options.includes(p) && !runs.includes(p)),
        [label, v === spotter && !!v && 'Aiming the mortar', shelled.has(p) && 'Mortar · −' + (v?.guard ? Math.ceil(mortarPower(t) / 2) : mortarPower(t)) + ' HP when the turn ends', hazard && 'Live conduit · −' + shockDamage + ' HP at round end', stairs && 'Stairs',
          generator && 'Generator · Use Break cover to cut power', entry && 'Reinforcement entry'].filter(Boolean).join(' · '),
        camera.tileStyle(p, !!v),
      )
    })
    .join('')
  const offer = aid ? `<div class="aid${canAid(t) ? '' : ' far'}"><p>${canAid(t) ? aid.plea : 'This takes ' + choreCost + ' AP. ' + (t.side!.by <= t.round || t.round === t.limit ? 'It’s the last round, so it’s too late unless somebody else gets here.' : u.name + ' can do it next turn from here.')}</p>${(['good', 'bad'] as const).map((k) => btn(k === 'good' ? 'aid' : 'exploit', aid[k].label + '<small>' + [aid[k].detail, terms(aid[k])].filter(Boolean).join(' · ') + '</small>', 'secondary' + (k === 'bad' ? ' danger' : ''), !canAid(t))).join('')}</div>` : ''
  // The new campaign's fights: the deck fills the screen, with the crew and their orders along the bottom.
  const mates = lean ? t.units.filter((v) => !v.hostile).map((v, i) => btn('select:' + i,
    `<span class="mug"><img src="${art(likeness(v.id) ?? 'who' + v.id)}" style="${framing(v.id)}" alt=""></span><strong>${v.name}</strong><b>${v.hp ? (v.watch ? icon(Eye) : '') + '<i class="pip"></i>'.repeat(v.ap) : 'Out'}</b>` +
    `<i class="life" style="--of:${v.max}">${'<i></i>'.repeat(v.hp)}</i>`,
    'mate' + (v === u ? ' selected' : '') + (v.shaken ? ' shaken' : '') + (v.hp ? v.hp <= v.max / 3 ? ' low' : '' : ' out'),
    !v.ap || !v.hp,
    `${v.name}, ${v.hp} of ${v.max} health, ${v.ap} action${v.ap === 1 ? '' : 's'} left${v.shaken ? '. Shaken: 15 less aim' : ''}`)).join('') : ''
  // One tag for everybody this soldier can hit, like a row of heads.
  const heads = lean && u.ap && (!aimMode || marked) ? targets(t, aimMode || 'shoot').map((i) => btn('target:' + i, (t.units[i].leader ? '★ ' : '') + (aimMode === 'melee' || aimMode === 'suppress' ? t.units[i].name : chance(t, u, t.units[i]) + '%'), t.units[i] === marked ? 'current' : '', false, t.units[i].name)).join('') : ''
  const secure = canSecure(t) || (canFinish(t) && (mission.id !== 'tale-hull' || carrying))
  const bar = !lean ? '' : `<div class="crewbar${aimMode ? ' targeting' : ''}">${heads ? `<div class="heads">${heads}</div>` : ''}<div class="mates">${mates}</div>
    <div class="deeds">${aid && !aimMode ? offer : aimMode ? '' : surrendered}${tools}${secure && !living(t, true).length ? `<div class="wrapUp">${finishing}</div>` : ''}${aimMode ? '' : `<div class="moves">${orders().join('')}</div>`}</div>
    ${btn('end', 'End turn' + (left ? '<small>' + left + (left > 1 ? ' actions' : ' action') + ' left</small>' : ''), left ? 'secondary' : 'primary')}</div>`
  const panel = lean ? '' : `<div class="orders${aimMode ? ' targeting' : ''}"><div class="facts"><small>${t.raid ? deckPlan(t)!.name : battle && !t.defending ? battle.enemies[battle.index].name + ' bridge' : t.look ? mission.location : t.field ? plans[t.field.site].name : 'Squad'} / ${missionGoal}</small>
    <p class="captureHint">${help.startsWith('Click') ? '' : lesson}${help}</p>
    ${t.drill || result(t) ? '' : `<p class="headcount"><b>${contacts.length}</b> in sight${unseen ? ` · <b>${unseen}</b> somewhere else` : ' · nobody else on the deck'}</p>`}
    <p class="fieldHint">${intel}</p>
    </div><div class="asks">
    ${offer}
    ${aimMode ? '' : surrendered}
    </div><div class="roster">
    ${t.units
      .filter((v) => !v.hostile)
      .map((v, i) =>
        btn(
          'select:' + i,
          portrait(v.id) +
            '<strong>' +
            v.name + (v.shaken ? ' −15 aim' : '') +
            '</strong> ' +
            v.hp + ' / ' + v.max + ' HP' +
            ' <b>' +
            (v.hp ? (v.unseen ? 'HIDDEN ' : v.ward ? 'WARD ' : '') + (v.watch ? icon(Eye) : '') + (v.ap || !v.watch ? v.ap + ' AP' : '') : 'OUT') +
            '</b>',
          (v === u ? 'selected' : '') + (v.shaken ? ' shaken' : ''),
          !v.ap || !v.hp,
        ),
      )
      .join('')}
    </div><div class="acts">
    ${finishing}
    ${tools}
    <div class="combatTools${u.role === 'Medic' ? ' three' : ''}">
    ${btn('watch', icon(Eye) + 'Overwatch [' + keyName('watch') + ']', 'secondary full', !u.ap || !living(t, true).length, 'Spend remaining AP for up to ' + reactionShots(u) + ' reaction shots')}
    ${btn('guard', icon(Shield) + 'Brace [' + keyName('guard') + ']', 'secondary full', !u.ap || u.guard, guardBonus(u) + '% harder to hit until your next turn. Halves mortar damage')}
    ${u.role === 'Medic' || canHeal(t) ? btn('heal', (u.role === 'Medic' ? 'Patch up · ' : 'Field dressing · ') + t.meds, 'secondary full', !canHeal(t), (u.role === 'Medic' ? 'Patch up whoever’s worst hurt. ' : 'Bandage self or adjacent Coyote (+3 HP). ') + t.meds + ' left') : ''}
    </div>
    </div>
    ${btn('end', 'End turn [' + keyName('end') + '] ' + icon(ArrowRight), 'primary full')}</div>`
  ui.innerHTML = `<div class="fight tactical${t.raid ? ' strike' : ''}${lean ? ' lean' : ''}" style="--swell:${swell().toFixed(3)};--strip:${crewbar()}px">${lean ? `<div class="place"><small>${mission.location} · Round ${t.round}</small><h3>${mission.title}</h3></div><div class="deckTools">${cameraControls()}${btn('retreat', 'Withdraw', 'secondary')}</div>` : combatHead((t.drill ? 'Simulation' : t.plan ? mission.location : t.raid ? 'Strike' : operation ? mission.location : t.defending ? 'Kestrel 9 / Hangar' : battle ? battle.enemies[battle.index].name + '  /  Bridge' : mission.location || 'Boarding') + '  /  Round ' + t.round + (t.defending ? ' of ' + defenseRounds : ''), cameraControls())}
    <div class="board${t.field ? ' wide' : ''}">${gridHTML}</div>${camera.step && !lean ? '<small class="panHint">Right-drag to pan · Wheel to zoom</small>' : ''}
    <div class="clocks">${lean ? `<h4 class="goal">${missionGoal}</h4>` : ''}
    ${t.drift ? '<div class="waveReadout spin' + (adrift(t) ? ' gone' : '') + '">' + icon(Orbit) + (adrift(t) ? 'No gravity · +' + glide + ' move, −' + sway + ' aim' : lean ? 'Next round: no gravity' : 'Gravity’s on · It goes next round') + '</div>' : ''}
    ${lean ? (incoming && t.wave ? '<div class="waveReadout">' + icon(Swords) + incoming + ' more · ' + (t.round < t.wave ? 'Round ' + t.wave : 'Any moment') + '</div>' : '') : t.wave ? '<div class="waveReadout">' + icon(Swords) + (incoming ? incoming + ' inbound · ' + (t.extraction && !t.raid ? 'Once you reach ' + (mission.id === 'ledger' ? 'Adair' : 'them') : t.round < t.wave ? 'Round ' + t.wave : 'Entry blocked') : living(t, true).length ? 'Reinforcements are here' : 'Nobody else is coming') + (!t.raid ? '' : t.field?.live.length ? '<span>' + icon(Zap) + ' −' + shockDamage + ' HP</span>' : '<span class="mint">Power cut</span>') + '</div>' : ''}
    ${ranged(t) ? '<div class="waveReadout mortar">' + icon(AlertTriangle) + (lean ? 'Mortar next turn. ' + (spotter ? 'Pin ' + spotter.name + ' or move' : 'Move') : 'Mortar lands when you end the turn · −' + mortarPower(t) + ' HP. ' + (spotter ? spotter.name + ' is aiming it. Pin them or move' : 'Spotter unseen. Move')) + '</div>' : ''}
    ${t.limit && !result(t) ? '<div class="waveReadout' + (t.limit - t.round < 3 ? ' mortar' : '') + '">' + icon(AlertTriangle) + (t.plan === 'ninth' ? 'Tolliver’s launch leaves' : deckPlan(t)?.leaves ?? (t.raid === 'hunt' ? 'Captain’s shuttle leaves' : t.chore === 'ledger' && carrying ? 'The building locks' : sealed[t.chore] ? sealed[t.chore][0] : t.extraction ? 'Last lift' : 'Crew seals the bridge')) + (t.round === t.limit ? ' · End of this round' : ' · End of round ' + t.limit) + '</div>' : ''}
    ${t.side ? `<div class="waveReadout side ${t.side.state}" title="${sideJobs[t.side.id].plea}">${icon(Users)}${sideJobs[t.side.id].name}${t.side.state === 'open' ? (t.side.by <= t.round ? ' · End of this round' : ' · End of round ' + t.side.by) + ' · ' + choreCost + ' AP' : t.side.state === 'lost' ? ' · Too late' : ' · Settled'}</div>` : ''}
    ${rivalLine(t)}
    ${t.rush && t.round < 5 ? '<div class="waveReadout' + (t.round > 2 ? ' mortar' : '') + '">' + icon(HeartPulse) + 'Red ampoules · ' + (t.round < 3 ? '3 AP until round 3' : t.round === 3 ? '1 AP next round' : 'Wearing off · 1 AP') + '</div>' : ''}
    ${t.fuse ? '<div class="waveReadout mortar">' + icon(Zap) + raidHelp + '</div>' : ''}
    </div>
    ${lean ? bar : panel}<div class="ticker">${lean ? (warning ? 'That’ll hit your own people.' : prefs.cinema && view.animated() ? '' : recap(t.log)) : `${history.length > 1 ? '<ol>' + history.slice(0, -1).map((line) => '<li>' + line + '</li>').join('') + '</ol>' : ''}${warning ? 'Friendly fire · Review the damage before confirming.' : targeting || t.log}`}</div></div>${withdrawBox()}`
  intent.aiming = !!aimMode
  intent.dashing = lean
  view.deck(
    t,
    t.defending
      ? 'vanguard'
      : (battle?.enemies[battle.index].model ??
          (t.extraction ? 'rescue' : stations[g.port].faction === 2 ? 'machine' : 'alien')),
    t.defending || !!battle,
  )
  spreadLabels()
  drawTrail()
}
// Figures standing close together keep their readouts apart. The nearer one
// stays put and the one behind it moves up.
// Point at a tile and the bottom line says what standing there gets you.
ui.addEventListener('pointerover', (e) => {
  const t = tactical, ticker = ui.querySelector<HTMLElement>('.tactical .ticker')
  if (!t || !ticker || film) return
  if (aimMode) {
    eyed = targeted((e.target as HTMLElement).closest<HTMLElement>('.tile')?.dataset.act)
    return drawTrail()
  }
  const act = (e.target as HTMLElement).closest<HTMLElement>('.tile')?.dataset.act
  pointed = act?.startsWith('move:') ? Number(act.slice(5)) : -1
  eyed = targeted(act)
  drawTrail()
  const old = ticker.querySelector('.scout')
  if (!act?.startsWith('move:')) return old?.remove()
  const p = Number(act.slice(5)), u = active(t)
  const far = g.tale && !tutor && dashes(t, u).includes(p)
  if (!far && !moves(t, u).includes(p)) return old?.remove()
  const foes = living(t, true).filter((v) => spotted(t, v.pos))
  const best = foes.map((v) => [chance(t, { ...u, pos: p }, v), v.name] as const).sort((a, b) => b[0] - a[0])[0]
  const watching = foes.filter((v) => visible(t, v.pos, p) && distance(v.pos, p, t.field) <= v.range).length
  const line = document.createElement('div')
  line.className = 'scout'
  line.textContent = 'From there: ' + [covered(t, p) ? 'in cover' : 'in the open', far ? 'takes both actions' : best?.[0] ? best[0] + '% on ' + best[1] : 'no shot', watching ? watching + ' of them can shoot you' : 'nobody you can see can shoot you'].join(' · ')
  old?.remove()
  ticker.append(line)
})
// The way they'd go, and which sides of the tile at the end of it are covered.
let pointed = -1
// Whoever the mouse is on, if there's a shot at them.
let eyed = -1
const targeted = (act = '') => /^(shoot|ace|melee|suppress):\d/.test(act) ? Number(act.split(':')[1]) : -1
function drawTrail() {
  const t = tactical, board = ui.querySelector('.lean .board')
  board?.querySelectorAll('.trail, .side, .shotCard').forEach((el) => el.remove())
  if (!t || !board || !t.field || film) return
  const u = active(t), dot = (x: number, y: number, z: number) => camera.project(x, y, z)
  const line = (points: { x: number; y: number }[], cls: string) =>
    `<polyline class="${cls}" points="${points.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ')}"/>`
  let lines = '', shields = ''
  const foe = eyed >= 0 && u.ap && t.units[eyed]?.hp && targets(t, sighted(aimMode) ? aimMode : 'shoot').includes(eyed) ? t.units[eyed] : undefined
  const v = foe ?? (sighted(aimMode) ? t.units[aimTarget] : undefined)
  if (v) lines = line([u, v].map(({ pos }) => dot(tileX(pos, t.field), heightAt(t.field, pos) + 1.1, tileZ(pos, t.field))), 'aim')
  else if (!aimMode && pointed >= 0) {
    const route = routeTo(t, u, pointed)
    if (!route) return
    const spots = trail(t, route, t.selected).spots
    lines = line(spots.map((s) => dot(s.x, s.y + 0.05, s.z)), route.length - 1 > reach(t, u) ? 'far' : 'near')
    const x = tileX(pointed, t.field), y = heightAt(t.field, pointed), z = tileZ(pointed, t.field)
    for (const q of [pointed - 1, pointed + 1, pointed - fieldWidth, pointed + fieldWidth]) {
      if (!t.cover.includes(q) || distance(pointed, q, t.field) !== 1) continue
      const at = dot((x + tileX(q, t.field)) / 2, y + 0.45, (z + tileZ(q, t.field)) / 2)
      shields += `<i class="side" style="left:${at.x}%;top:${at.y}%">${icon(Shield)}</i>`
    }
  }
  if (foe) {
    const { x, y } = dot(tileX(foe.pos, t.field), heightAt(t.field, foe.pos) + 2.3, tileZ(foe.pos, t.field))
    const sure = aimMode === 'melee' || aimMode === 'suppress', harm = aimMode === 'melee' ? meleePower(u) : aimMode === 'suppress' ? pinPower(u) : shotDamage(t, u, foe)
    shields = `<div class="shotCard${y < 24 ? ' under' : ''}" style="left:${Math.max(9, Math.min(91, x))}%;top:${y < 24 ? camera.project(tileX(foe.pos, t.field), heightAt(t.field, foe.pos), tileZ(foe.pos, t.field)).y : y}%"><b>${sure ? 'Sure' : chance(t, u, foe) + '%'}</b><span>${aimMode === 'suppress' ? 'Pins them' : harm + ' damage'}<small>${harm >= foe.hp ? 'Would kill' : 'They’ve got ' + foe.hp}</small></span></div>`
  }
  if (lines) board.insertAdjacentHTML('beforeend', `<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${shields}`)
}
// Everything on the board that's stuck to the deck, moved to wherever the deck has got to.
let tagged = new Set<number>()
// Bare tiles nobody can pick have nothing to show, so they wait until the picture's still.
function restick(t: Tactical, moving: boolean, still = false) {
  const tiles = ui.querySelectorAll<HTMLElement>('.board > .tile'), walkers = view.walkers()
  if (moving || still) tiles.forEach((tile, p) => {
    if (still || !(tile as HTMLButtonElement).disabled || tile.className.trim() !== 'tile') tile.style.cssText = camera.tileStyle(p, tile.classList.contains('actor'))
  })
  const now = new Set<number>()
  for (const i of new Set([...tagged, ...walkers.keys()])) {
    const { pos } = t.units[i] ?? {}, at = walkers.get(i), tile = tiles[pos]
    if (at) now.add(i)
    if (tile?.classList.contains('actor')) tile.style.cssText = camera.tileStyle(pos, true, at)
  }
  const stopped = [...tagged].some((i) => !now.has(i))
  tagged = now
  if (stopped) spreadLabels()
}
const held = new Set<string>()
addEventListener('blur', () => held.clear())
addEventListener('keyup', (e) => held.delete(e.code))
const squadKeys = ['watch', 'end', 'grenade', 'break', 'suppress', 'melee', 'guard', 'ace', 'first', 'second', 'third', 'fourth'] as const
const looking = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']
let swinging = false
// Whoever's walking with the camera on them. When they get there it goes to whoever's next.
let following = -1
function glideDeck(gap: number) {
  const t = tactical
  if (!t || !ui.querySelector('.board')) return
  // It's their picture the moment they take hold of it.
  if (held.size || aimMode) following = -1
  if (following >= 0) {
    const at = view.walkers().get(following)
    if (at && !film) camera.frame(prefs.view, at)
    else if (film || !view.deckTime()) {
      following = -1
      camera.frame(prefs.view, active(t).pos)
    }
  }
  if (held.size) {
    const go = (...codes: string[]) => Number(codes.some((c) => held.has(c)))
    const by = gap / 1300
    camera.pan((go('KeyA', 'ArrowLeft') - go('KeyD', 'ArrowRight')) * by, (go('KeyW', 'ArrowUp') - go('KeyS', 'ArrowDown')) * by)
    camera.frame(prefs.view)
  }
  const moved = camera.glide(prefs.view, gap)
  if (moved || swinging || view.walkers().size || tagged.size) restick(t, moved, swinging && !moved)
  if (moved) {
    drawTrail()
    view.resize()
  } else if (swinging) spreadLabels()
  swinging = moved
}
function spreadLabels() {
  const tags = [...ui.querySelectorAll<HTMLElement>('.tile.actor > span')]
  tags.forEach((tag) => (tag.style.translate = ''))
  const placed: { left: number; right: number; top: number; bottom: number }[] = []
  // Your own people come first. Nothing gets written across them.
  if (tactical?.field && tags.length) {
    const size = ui.querySelector('.tile')!.getBoundingClientRect()
    for (const tag of tags.filter((x) => !x.parentElement!.classList.contains('foe'))) {
      const tile = tag.parentElement!.getBoundingClientRect(), box = tag.getBoundingClientRect()
      placed.push({ left: tile.left + tile.width * 0.25, right: tile.right - tile.width * 0.25, top: Math.min(tile.top, box.bottom + 2), bottom: tile.top + size.height * 0.5 })
    }
  }
  const boxes = tags.map((tag) => ({ tag, box: tag.getBoundingClientRect() })).sort((a, b) => b.box.top - a.box.top)
  for (const { tag, box } of boxes) {
    let rise = 0
    for (let tries = 0; tries < 6; tries++) {
      const hit = placed.find((q) => box.left < q.right + 2 && box.right > q.left - 2 && box.top - rise < q.bottom + 2 && box.bottom - rise > q.top - 2)
      if (!hit) break
      rise = box.bottom - hit.top + 3
    }
    if (rise) tag.style.translate = '0 ' + -rise + 'px'
    placed.push({ left: box.left, right: box.right, top: box.top - rise, bottom: box.bottom - rise })
  }
}
let transition: number | undefined
function showReport() {
  clearTimeout(transition)
  transition = undefined
  document.body.classList.remove('aftermath')
  render()
}
function finish(win: boolean, hold = 0) {
  const spirits = g.command.morale
  if (tutor) {
    // The last objective closes the lesson. Walking out just closes it.
    if (win) nextLesson()
    else endDrill()
    return
  }
  if (tactical?.drill) {
    simResult = (win ? 'Deck cleared' : withdrawing ? 'Drill ended' : 'Squad down') + ' · Round ' + tactical.round
    tactical = undefined
    withdrawing = false
    panel = 'simulator'
    render()
    return
  }
  if (trial) return location.assign(location.pathname)
  if (g.tale) {
    comeHome(g, mission.id, win, { battle, tactical })
    withdrawing = false
    battle = undefined
    tactical = undefined
    place = ashore()
    save()
    // Not until the last shot's landed.
    const sting = () => audio.play(win ? 'victory' : 'defeat', { vary: 0, delay: 0.25 })
    if (film) afterFilm = sting
    else sting()
    if (hold > 0) {
      document.body.classList.add('aftermath')
      transition = window.setTimeout(showReport, hold)
    } else render()
    return
  }
  if (tactical) {
    tooLate = win || !expired(tactical) ? '' :
      tactical.plan === 'ninth' ? 'You heard the launch go from the stairs. He’d left the office tidy. There’s a card on the desk with your name on it, and it says he’s sorry to have missed you.'
      : tactical.raid === 'hunt' ? 'The shuttle went while you were still working out the angles. You watched its running lights all the way to the lane. The Captain waved.'
      : sealed[tactical.chore] ? sealed[tactical.chore][1]
      : tactical.chore === 'ledger' && tactical.carrier >= 0 ? 'The doors came down one after another. You got the squad out through a skylight. Adair went back to the desk, and has told them nothing. Yet.'
      : tactical.extraction ? 'It went quiet in there before you got to the door. You found them sitting up against the wall. They’d heard you coming for a while.'
      : 'They welded the bridge shut from the inside and let the air out of the corridor. The squad got back to the shuttle. It wasn’t dignified.'
    // Two fights on one job make one line in the report.
    for (const line of settleSquad(g, tactical, win)) {
      const before = rangerReport.find((r) => r.id === line.id)
      if (!before) rangerReport.push(line)
      else Object.assign(before, line, { xp: before.xp + line.xp, kills: before.kills + line.kills, rank: line.rank || before.rank, medal: line.medal || before.medal, hurt: line.hurt || before.hurt })
    }
    squadReport.push(...account(g, tactical, win), ...(battle ? [] : sideReport(g, tactical, win)), ...rivalReport(g, tactical, win))
    // Anyone still kneeling when the shooting stops is waiting on the captain.
    if (win) captives += tactical.units.filter((u) => u.hp && u.yielded && !u.bound && u.role !== adjuster).length
  }
  if (battle && tactical?.defending) {
    repel(battle, win ? 'repelled' : 'overrun')
    if (!ready(g)) {
      battle.deployed = true
      battle.disable = false
    }
    tactical = undefined
    withdrawing = false

    if (!outcome(battle)) {
      audio.play(win ? 'victory' : 'defeat', { vary: 0 })
      render()
      return
    }
    win = false
  }
  if (battle?.boarding) {
    disembark(battle, win)
    tactical = undefined
    withdrawing = false
    if (!outcome(battle) && !battle.captureOnly) {

      audio.play(win ? 'victory' : 'defeat', { vary: 0 })
      render()
      return
    }
  }
  if (mission.capture && !battle?.captured) win = false
  // The escort's gone. Now for the man it was escorting.
  if (win && battle && mission.plan) {
    recover(g, battle.flight)
    g.hull = Math.max(1, hullLeft(battle))
    g.conduct.deeds.escort = 'down'
    battle = undefined
    save()
    lower({ over: 'The escort’s gone', title: 'The Perpetuity', scene: 'vanguard', go: 'cross', label: 'Send the shuttle', back: 'Not yet. Back to port',
      lines: ['She hasn’t run. She’s sitting there with every light on, and somebody’s left the airlock open for you.', 'Four Rangers. Two decks. He’s upstairs, and his launch is warming up.'] })
    if (hold > 0) {
      document.body.classList.add('aftermath')
      transition = window.setTimeout(showReport, hold)
    } else render()
    return
  }
  captured = win && battle ? battle.captured : ''
  debrief =
    battle?.flight.map((s) => {
      const lost = g.fleet[s.id - 1].hp - s.hp
      return (
        callSign(s) +
        ' · ' +
        (!s.hp ? 'Disabled, returned to reserve' : lost ? '−' + lost + ' hull' : 'Undamaged')
      )
    }) ?? []
  debrief.push(...squadReport)
  if (battle) debrief.push(...plightReport(g, mission.id, battle, win))
  if (battle) recover(g, battle.flight)
  const raid = g.frontier.alarm
  const formerPact = g.war.pact
  debrief.push(
    ...(resolve(g, mission, win, battle ? hullLeft(battle) : g.hull, captured, battle?.capturedFraction, battle?.defense) ??
      []),
  )
  // One sum for the whole job, whoever did the damage.
  debrief = debrief.map((line) => line.replace(/^Morale \d+% →/, 'Morale ' + spirits + '% →'))
  if (mission.side !== undefined) {
    if (!win) debrief.unshift(factions[g.war.control[g.port]] + ' controls ' + ports[g.port] + ' orbit.')
    debrief.push(...factions.map((name, i) => name + ' · Standing ' + score(i)))
  }
  if (g.frontier.occupied.includes(raid))
    debrief.push(
      ports[raid] + ' fell to raiders. −1 standing with the ' + factions[stations[raid].faction] + '.',
    )
  if (formerPact >= 0 && g.war.pact < 0)
    debrief.push('Defense pact with the ' + factions[formerPact] + ' ended.')
  if (captured) {
    selectedShip = g.fleet.length - 1
    const ship = g.fleet[selectedShip]
    debrief.unshift(callSign(ship) + ' · ' + ship.hp + ' HP · ' + statusLabel(ship))
  }
  won = win
  if (win) raise(g, mission.id, captives)
  knock(g)
  withdrawing = false
  battle = undefined
  tactical = undefined
  panel = 'report'
  save()
  audio.play(win ? 'victory' : 'defeat', { vary: 0, delay: 0.25 })
  // Commit the result immediately, then let the last volley play out.
  if (hold > 0) {
    document.body.classList.add('aftermath')
    transition = window.setTimeout(showReport, hold)
  } else render()
}
function startBoarding(b: Battle) {
  if (!ready(g) || !embark(b)) return
  const e = b.enemies[b.index]
  tactical = boardShip(
    e.model,
    g.completed.includes('rescue'),
    !!b.deck.damage[3].kind,
    find(e, 'Shields')?.out === false,
    g.roster,
  )
  tactical.landSeed = daySeed(mission.id + e.name, g.day)
  expand(tactical, e.model === 'alien' ? 'lab' : 'station', !!b.deck.damage[3].kind)
  postMedics(g, tactical, mission.id)
  render()
}
function togglePause() {
  if (tutor && (tutor.over || !permitted(lessons[tutor.drill][tutor.step], 'pause', drillState()))) {
    if (!tutor.over) {
      tutor.note = lessons[tutor.drill][tutor.step].nudge ?? 'Press Continue when you’re ready.'
      render()
    }
    return
  }
  if (battle && !tactical && !withdrawing && battle.intrusion === 'clear') {
    if (battle.paused && canBoard(battle)) {
      if (battle.captureOnly) {
        startBoarding(battle)
        return
      }
      battle.disable = false
      battle.offered = true
    }
    battle.paused = !battle.paused
    render()
  }
}
// The first three ship fights stop for a heavy salvo whatever the settings say.
const rookie = () => g.completed.filter((id) => missions.some((m) => m.id === id && m.enemies.length)).length < 3
function launch() {
  if (
    (!available(g).includes(mission) &&
      mission.id !== redWatch(g).id &&
      mission.id !== patrol(g).id &&
      mission.id !== lifeline(g).id &&
      !contracts(g).some((job) => job.id === mission.id) &&
      mission.id !== dispatch(g)?.id &&
      !interventions(g).some((job) => job.id === mission.id) &&
      mission.id !== contactJob(g)?.id &&
      !expeditions(g).some((job) => job.id === mission.id)) ||
    g.port !== mission.port
  )
    return
  if ((!mission.enemies.length || mission.capture || mission.plan) && !ready(g)) return
  // The big ones go to the table first.
  if (councilDue(g, mission)) {
    settled = undefined
    panel = 'council'
    return
  }
  settled = undefined
  squadReport = []
  rangerReport = []
  tooLate = ''
  captives = 0
  g.quarters.tally = {}
  turnedBack = false
  panel = ''
  if (mission.enemies.length && !cleared(mission)) {
    battle = engage(g, mission)
    planShip(g, mission, battle)
    battle.lesson = !g.completed.length
    battle.warn = prefs.warn || rookie()
    if (battle.lesson) {
      // The first captain you meet ought to frighten you a little.
      const e = battle.enemies[0]
      e.rally = true
    }
    if (!ready(g) || mission.plan) battle.deployed = true
    if (mission.id === 'muster' && callers(g).length) {
      const came = callers(g).slice(0, battle.allies.length)
      battle.callers = came.map((c) => c.ship)
      battle.event = came.slice(0, 1).map((c) => c.ship + ': “' + c.hail + '”').join()
    }
    installBattery(battle)
  } else
    tactical = mission.raid || mission.plan ? strike(g, (mission.raid ?? mission.plan)!) :
      mission.id.startsWith('contact-')
        ? strangeDeck(g)
        : mission.site !== undefined
        ? awayTeam(g, mission.site)
        : storyDeck(mission.id, g.completed.includes('rescue'), g.roster)
  if (tactical) {
    const site =
      tactical.terrain >= 0 ? 'outpost' : tactical.derelict ? 'wreck' : tactical.post ? 'post' : storySite(mission.id, g.roster.rescues)
    if (!tactical.field && tactical.terrain < 0 && !tactical.derelict) tactical.landSeed = daySeed(mission.id, g.day)
    if (!tactical.field) expand(tactical, site)
    postMedics(g, tactical, mission.id)
    planSquad(g, mission, tactical)
  }
}
// A card between scenes. Acts open with one, and so does anything that needs a breath first.
type Card = { over: string; title: string; lines: string[]; scene: Scenery; go: string; label: string; back?: string }
let card: Card | undefined
function lower(c: Card) {
  card = c
  stage = 'card'
  panel = ''
  chapterTime = 0
}
// Set when an act's last decision is signed, and shown once everyone's had their say.
let actOver = false
function raiseCurtain() {
  const c = actOver && !pending(g) ? curtain(g) : undefined
  actOver = false
  if (!c) return false
  lower({ over: 'Act ' + numerals[c.act - 1], title: chapters[c.act - 1], lines: c.lines, scene: (['gate', 'gate', 'signal', 'vanguard', 'dawn'] as const)[c.act - 1], go: 'closeCard', label: 'Continue' })
  render()
  return true
}
function cardScreen() {
  const c = card!
  return `<div class="actCard"><div class="letterbox"></div><section><small class="gold">${c.over}</small><h1>${c.title}</h1>
    ${c.lines.map((line, i) => `<p style="--n:${i}">${line}</p>`).join('')}
    <div class="cardTools" style="--n:${c.lines.length}">${btn(c.go, c.label + ' ' + icon(ArrowRight), 'primary')}${c.back ? btn('closeCard', c.back, 'secondary') : ''}</div></section></div>`
}
function confront() {
  stage = 'reckoning'
  panel = ''
  chapterTime = 0
  verdict = undefined
  audio.play('door', { gain: 0.5, rate: 0.7 })
  render()
}
// Getting there. A day of it goes by in under a second, and any key ends it.
let transit: { to: number; back: string; path: number[]; began: number; span: number; frame: number } | undefined
const watches = [
  'Brack’s won eleven credits off the engine room. He says it’s a system.',
  'Grist is counting the bandages again. Same number as yesterday.',
  'Somebody’s singing in the aft lock. Nobody’s owned up.',
  'Hask hasn’t come out of the scope blister since the last station.',
  'The galley’s down to the brown packets.',
  'Brack’s cleaning a rifle that was clean this morning.',
  'Nothing on the radio but the time signal and somebody’s divorce.',
  'The heating’s gone on C deck. They’ve started wearing the body armour to bed.',
]
let landed = 0
function setSail(to: number, back = 'map') {
  panel = 'map'
  const path = route(g.port, to)
  destination = to
  render()
  const days = path.length - 1
  transit = { to, back, path, began: performance.now(), span: 900 + 700 * days, frame: 0 }
  ui.querySelector('.exploration')?.classList.add('underWay')
  ui.insertAdjacentHTML('beforeend', `<div class="transit" role="status"><small>Under way to ${ports[to]}</small><strong></strong><p>${watches[(g.day * 5 + to) % watches.length]}</p><i><b></b></i></div>`)
  audio.play('shield', { gain: 0.5, rate: 0.45 })
  const tick = () => {
    if (!transit) return
    const u = Math.min(1, (performance.now() - transit.began) / transit.span)
    const eased = u * u * (3 - 2 * u)
    view.sail({ path, u: eased })
    const label = ui.querySelector('.transit strong'), bar = ui.querySelector<HTMLElement>('.transit b')
    if (label) label.textContent = 'Day ' + Math.min(g.day + days, g.day + Math.floor(eased * days + 0.02))
    if (bar) bar.style.width = eased * 100 + '%'
    if (u >= 1) arrive()
    else transit.frame = requestAnimationFrame(tick)
  }
  tick()
}
function arrive() {
  if (!transit) return
  const { to, back, frame } = transit
  cancelAnimationFrame(frame)
  transit = undefined
  view.sail()
  jump(g, to)
  panel = g.war.clash?.port === to ? 'map' : back
  landed = performance.now()
  save()
  render()
}
function interrupted() {
  try {
    const title = localStorage.getItem(key + '-out')
    localStorage.removeItem(key + '-out')
    if (title) bulletin = [`<b class="gold">${title.replace(/[<>&]/g, '')} was cut short</b> The game closed with the job half done, so it never happened. You’re back where you were before you launched`]
    if (title) render()
  } catch {}
}
const skipTrip = () => {
  if (transit && performance.now() - transit.began > 450) arrive()
}
function command(id: string) {
  // The second half of a double click shouldn't skip the trip, or launch what's waiting at the end of it.
  if (transit) return skipTrip()
  if (id === 'launch' && performance.now() - landed < 450) return
  if (id === 'withdraw' && performance.now() < settling) return
  if (id === 'readNews') {
    bulletin = []
    return render()
  }
  if (stage === 'reckoning') {
    if (id.startsWith('answer:') && !verdict) {
      const matter = reckoning(g)
      const option = answer(g, id.slice(7))
      if (option) {
        verdict = { matter, option }
        save()
        render()
      }
    } else if (id === 'carryOn' && verdict) {
      verdict = undefined
      stage = ''
      if (g.conduct.open) confront()
      else if (!raiseCurtain()) render()
    }
    return
  }
  if (film) {
    if (id === 'skip') endFilm()
    return
  }
  if (transition !== undefined) {
    showReport()
    return
  }
  const [cmd, arg] = id.split(':'),
    i = Number(arg)
  if (battle && !tactical && !tutor && (cmd==='squadron' || (squadron && !cmd))) {
    squadron=!squadron
    battle.paused=true
    render()
    return
  }
  if (battle && cmd === 'toggleBridgeSound') {
    prefs.sound = !prefs.sound
    applyOptions()
    consoleView?.refresh()
    return
  }
  if (cmd === 'tutor' && (arg === 'ship' || arg === 'squad')) return startDrill(arg)
  if (tutor) {
    if (cmd === 'tutorEnd') return endDrill()
    if (cmd === 'tutorNext') return nextLesson()
    if (tutor.over) return
    const lesson = lessons[tutor.drill][tutor.step]
    if (!permitted(lesson, id, drillState())) {
      tutor.note = lesson.nudge ?? 'Press Continue when you’re ready.'
      render()
      return
    }
  }
  if (battle?.intrusion === 'alert') {
    if (cmd === 'defend' && ready(g)) {
      repel(battle, 'deploy')
      tactical = defendVanguard(g.completed.includes('rescue'), g.roster)
      expand(tactical, 'hangar')
      postMedics(g, tactical, mission.id)
    } else if (cmd === 'sealDeck') {
      repel(battle, 'sealed')
      if (outcome(battle)) {
        finish(false)
        return
      }
    } else return
    render()
    return
  }
  if (cmd === 'retreat') {
    aimAt('')
    withdrawing = true
    if (battle) battle.paused = true
    render()
    return
  }
  if (withdrawing) {
    if (cmd === 'leave') {
      turnedBack = !battle?.boarding && !tactical?.defending
      finish(false)
    }
    if (cmd === 'resume') {
      withdrawing = false
      render()
    }
    return
  }
  if (battle && !tactical) {
    if (cmd === 'd-ship') ordering = i
    if (cmd === 'd-foe') sendShip(battle, ordering, i)
    if (cmd === 'd-go') {
      openFire(battle)
      ordering = kestrel
      audio.play('alert', { gain: 0.5 })
    }
    if (cmd === 'swing') battle.watch = i
    // Your hands are on Kestrel 9's guns. Reaching for them brings you back to her.
    if (['room', 'fireGun', 'lockGun', 'hitRoom'].includes(cmd) && battle.watch !== kestrel) {
      battle.watch = kestrel
      return render()
    }
    if (cmd === 'damage' && !musterCrews(battle.deck)) feedback('Nothing’s broken yet.')
    if(cmd==='room') priority(battle,i)
    if(cmd==='fireGun'||cmd==='lockGun') gunOrder(battle,i,cmd==='lockGun')
    if (cmd === 'hitRoom') aim(battle, i)
    if (cmd === 'boarding' && ready(g) && !battle.deployed) {
      if (canBoard(battle)) {
        startBoarding(battle)
        return
      }
      if (!battle.captureOnly) {
        battle.disable = !battle.disable
      }
    }
    if (cmd === 'pause') {
      togglePause()
      return
    }
    if (cmd === 'order') order(battle, i, orders[Number(id.split(':')[2])])
    if (cmd === 'focus') focus(battle, i)
    if (cmd === 'callIn') {
      callIn(battle, i)
      squadron = false
    }
    if (cmd === 'carryOn') {
      unanswered = battle
      battle.paused = false
    }
    if (cmd === 'plea') {
      unanswered = undefined
      battle.paused = true
    }
    if (cmd === 'cover' || cmd === 'ram') {
      rescue(battle, cmd)
      if (!outcome(battle)) battle.paused = false
    }
    if (cmd === 'evade') {
      if (canDodge(battle)) audio.play('blast', { gain: 0.35, rate: 0.45, vary: 0 })
      evade(battle)
      // The fight stopped to show you this button. Pressing it starts the clock again.
      if (g.tale && battle.dodging && battle.elapsed) battle.paused = false
    }
    if (cmd === 'call' && callReady(battle)) {
      callOut(battle)
      const { id } = battle.call
      feedback(officers[id].name + ': ' + calls[id].line + ' ' + calls[id].detail + '.')
      audio.play(id === 1 ? 'shield' : id === 5 ? 'railgun' : 'alert', { gain: 0.6 })
    }
    if(cmd==='torpedo')gunOrder(battle,2,false)
    if(outcome(battle)) squadron=false
    render()
    return
  }
  if (tactical) {
    if (cmd === 'cinema') {
      prefs.cinema = !prefs.cinema
      persist(prefs)
      render()
      return
    }
    if (['view', 'rotate', 'zoom', 'resetView'].includes(cmd)) {
      if (cmd === 'view') {
        prefs.view = views[i]
        persist(prefs)
      }
      // On to the next square-on view, from wherever the mouse left it.
      if (cmd === 'rotate') camera.rotation = i > 0 ? Math.floor(camera.rotation + 1.01) : Math.ceil(camera.rotation - 1.01)
      if (cmd === 'zoom') camera.step = Math.max(0, Math.min(magnifications.length - 1, i > 0 ? Math.floor(camera.step + 1.01) : Math.ceil(camera.step - 1.01)))
      if (cmd === 'resetView') camera.reset()
      camera.frame(prefs.view, active(tactical).pos)
      render()
      return
    }
    if (cmd === 'aim' || cmd === 'cancelAim') {
      if (cmd === 'cancelAim') aimAt('')
      else if (arg === 'shoot' || arg === 'grenade' || arg === 'break' || arg === 'suppress' || arg === 'melee' || arg === 'ace') aimAt(arg)
      render()
      return
    }
    if (cmd === 'target' || cmd === 'nextTarget') {
      const mode = sighted(aimMode) ? aimMode : 'shoot', all = targets(tactical, mode)
      const next = cmd === 'target' ? i : all[(all.indexOf(aimTarget) + i + all.length) % all.length]
      if (!all.includes(next)) return
      aimAt(mode, next)
      render()
      return
    }
    if (cmd === 'fire') {
      if (sighted(aimMode) && targets(tactical, aimMode).includes(aimTarget) && !onceStill('fire')) command(aimMode + ':' + aimTarget)
      return
    }
    if (cmd === 'end' && onceStill('end')) return
    // One click on somebody you can hit is a shot, once everybody's boots have stopped.
    if (g.tale && !tutor && ['shoot', 'ace', 'melee', 'suppress'].includes(cmd) && tactical.units[i]?.hostile && onceStill(id)) return
    if (cmd === 'mark') {
      if ((aimMode === 'grenade' && canThrow(tactical, i)) ||
          (aimMode === 'break' && tactical.field?.tanks.includes(i) && canBreak(tactical, i))) {
        blastTarget = i
        render()
      }
      return
    }
    if ((cmd === 'grenade' || (cmd === 'break' && tactical.field?.tanks.includes(i))) &&
        (aimMode !== cmd || blastTarget !== i)) return
    aimAt('')
    const previous = tactical.selected
    if (cmd === 'select' && tactical.units[i]?.ap && tactical.units[i].hp && !tactical.units[i].hostile) tactical.selected = i
    if (cmd === 'finish') wrap(tactical)
    if (cmd === 'end') endTurn(tactical, tutor ? evenOdds : undefined)
    if (
      cmd === 'take' ||
      cmd === 'execute' ||
      cmd === 'open' ||
      cmd === 'break' ||
      cmd === 'grenade' ||
      cmd === 'suppress' ||
      cmd === 'melee' ||
      cmd === 'move' ||
      cmd === 'shoot' ||
      cmd === 'heal' ||
      cmd === 'guard' ||
      cmd === 'watch' ||
      cmd === 'ace' ||
      cmd === 'aid' ||
      cmd === 'exploit' ||
      cmd === 'secure'
    ) {
      const taken = tactical.taken, speaker = active(tactical).id
      flourish = cmd === 'ace' ? showpieces[speaker].name : ''
      act(tactical, cmd, i, tutor ? steadyHand : undefined)
      if (tactical.taken > taken) audio.bark(speaker, 'take', 0.2)
    }
    // Stay with whoever's walking until they get there, then go to whoever's next.
    const next = previous !== tactical.selected
    if (camera.step && cmd === 'move' && view.animated()) following = previous
    else if (camera.step && (cmd === 'select' || next)) {
      following = -1
      camera.frame(prefs.view, active(tactical).pos)
    }
    // The camera's for shots and blasts. You can see people walk from where you are.
    const filmed = prefs.cinema && view.animated() && tactical.cues.some((c) => c.kind === 'fire' || c.kind === 'blast')
    if ((cmd === 'open' || cmd === 'secure') && filmed) audio.play('door', { gain: 0.8 })
    // The end of a turn, and what the floor's about to do.
    const lurch = cmd !== 'end' || result(tactical) ? undefined
      : () => tactical?.drift ? tactical && adrift(tactical) ? audio.play('shield', { rate: 0.45, gain: 0.6 }) : audio.play('armor', { rate: 0.55, gain: 0.8 }) : audio.play('door', { rate: 0.6, gain: 0.25 })
    if (filmed) {
      film = startFilm(tactical)
      afterFilm = lurch
      // Save a completed sortie immediately, even if the tab closes during playback.
      if (!battle && !tactical.drill && result(tactical)) finish(result(tactical) === 'won')
      return
    }
    if (cmd === 'open' || cmd === 'secure') audio.play('door', { gain: 0.8 })
    lurch?.()
    deckSounds(tactical)
    if (result(tactical)) {
      const lastShot = tactical.cues.some((c) => c.kind === 'fire' || c.kind === 'blast') && view.animated()
      if (lastShot) renderTactics(tactical)
      finish(result(tactical) === 'won', lastShot ? view.deckTime() + 80 : 0)
      return
    }
    render()
    return
  }
  if (stage) {
    if (stage === 'card' && (cmd === 'closeCard' || cmd === 'cross')) {
      stage = ''
      card = undefined
      if (cmd === 'cross') launch()
      render()
      return
    }
    switch (cmd) {
      case 'coyotes': {
        const saved = savedTale()
        return saved ? begin(saved) : meetTheCrew()
      }
      case 'coyotesNew':
        panel = 'afresh'
        render()
        return
      case 'coyotesAgain':
        return meetTheCrew()
      case 'continue':
        stage = ''
        panel = ''
        resumeDecision()
        if (g.conduct.open && !pending(g)) confront()
        else render()
        interrupted()
        return
      case 'opening':
        startOpening(true)
        return
      case 'nextScene':
        if (stage === 'intro') advanceOpening()
        return
      case 'skipOpening':
        if (stage === 'intro') endOpening()
        return
    }
    if (stage === 'intro' || stage === 'card') return
  }
  if (pending(g) && !stage) {
    if (decide(g, cmd)) {
      actOver = !g.finale
      panel = ''
      save()
      if (g.finale) {
        startEnding()
        return
      }
      if (g.conduct.open) {
        confront()
        return
      }
      if (!raiseCurtain()) render()
    } else feedback('Choose an outcome to continue.')

    return
  }
  if (!stage && g.conduct.open) {
    confront()
    return
  }
  if (g.tale && !stage && !battle && !tactical) {
    if (orderAboard(id) || !shared.includes(cmd)) return
  }
  binding = undefined
  if (cmd === 'ending' && g.finale) return startEnding()
  switch (cmd) {
    case 'command':
      candidates = []
      panel = 'command'
      break
    case 'candidate':
      candidates[Math.floor(i / 2)] = i
      break
    case 'appoint':
      appoint(g, i)
      break
    case 'conn':
      if (g.command.heads.includes(i)) g.command.conn = i
      break
    case 'signOfficer':
      thanks = officers[i].name + ': ' + (signOfficer(g, i) ?? '')
      feedback(officers[i].name + ' is now ' + grades[rankOf(g.command, i)] + '.')
      audio.play('victory', { vary: 0, gain: 0.5 })
      break
    case 'farewell':
    case 'askStay':
      farewell(g, i, cmd === 'farewell')
      thanks = officers[i].name + ': ' + (cmd === 'farewell' ? '“If you’re ever in real trouble, look behind you.”' : '“I’d hoped you’d say that. Don’t tell the ship.”')
      break
    case 'table':
      settled = undefined
      panel = 'council'
      break
    case 'council': {
      const due = councilDue(g, mission)
      const plan = settleOn(g, mission, i)
      if (due && !councilDue(g, mission)) settled = { mission, plan }
      panel = 'council'
      break
    }
    case 'contact':
      told = undefined
      chapterTime = 0
      panel = 'contact'
      break
    case 'contactPick': {
      const it = contacts[g.contacts.open]
      const answer = it && answerContact(g, arg)
      if (answer) {
        told = { name: it.name, kind: it.kind, ship: it.ship, answer }
        audio.play('door', { gain: 0.5, rate: 0.7 })
      }
      break
    }
    case 'contactDone':
      told = undefined
      panel = ''
      break
    case 'fit':
      fit(g, i, Number(id.split(':')[2]))
      break
    case 'muster':
      muster(g)
      break
    case 'leaveDay':
      leave(g)
      break
    case 'bind':
      binding = arg as Action
      break
    case 'defaults':
      prefs.keys = { ...bindings }
      persist(prefs)
      break
    case 'light':
    case 'contrast':
    case 'cinema':
    case 'warn':
    case 'still':
      prefs[cmd] = !prefs[cmd]
      applyOptions()
      break
    case 'export':
      exportSave()
      return
    case 'import':
      importSave()
      return
    case 'restoreSave':
      if (incoming && panel === 'importSave') {
        g = incoming
        incoming = undefined
        selectedShip = selectedRanger = 0
        captured = ''
        debrief = []
        squadReport = []
        rangerReport = []
        tooLate = ''
        panel = ''
        stage = ''
        underway = true
        resumeDecision()
      }
      break
    case 'audio':
      prefs.sound = !prefs.sound
      persist(prefs)
      audio.configure(prefs)
      break
    case 'simulator':
      panel = 'simulator'
      simResult = ''
      break
    case 'simBack':
      panel = 'crew'
      break
    case 'opponent':
      simForce = opponents[i]
      simIndex = 1
      simResult = ''
      break
    case 'inspectHostile':
      simIndex = i
      break
    case 'drill':
      tactical = simulation(simForce, g.completed.includes('rescue'), g.roster)
      postMedics(g, tactical, mission.id)
      break
    case 'crew':
      returnToBrief = false
      panel = 'crew'
      break
    case 'manageSquad':
      returnToBrief = true
      panel = 'crew'
      break
    case 'backBrief':
      if (mission.raid) mission = contracts(g).find((m) => m.raid === mission.raid) ?? mission
      panel =
        mission.id.startsWith('watch-') ||
        mission.side !== undefined ||
        mission.id.startsWith('defend-') ||
        mission.id.startsWith('free-')
          ? 'board'
          : 'brief'
      break
    case 'lifeline':
      mission = lifeline(g)
      panel = 'brief'
      break
    case 'ranger':
      selectedRanger = i
      break
    case 'hire':
      hire(g, selectedRanger)
      break
    case 'promote':
      if (promote(g, selectedRanger)) {
        audio.play('victory', { gain: 0.45, vary: 0 })
        personnelTab = g.roster.members[selectedRanger].rank < 4 ? 2 : personnelTab
        feedback(profiles[selectedRanger].name + ' · ' + ranks[g.roster.members[selectedRanger].rank].name +
          (g.roster.members[selectedRanger].rank === 2 ? ' · New move: ' + showpieces[selectedRanger].name : ''))
      }
      break
    case 'relieve':
      relieve(g, selectedRanger)
      break
    case 'quarters':
      handled = undefined
      panel = 'quarters'
      break
    case 'hand':
      chosenHand = i
      break
    case 'duty':
      assignDuty(g, chosenHand, arg as Duty)
      break
    case 'off':
      assignDuty(g, i, '')
      chosenHand = i
      break
    case 'hear': {
      const scene = scenes[g.quarters.open], option = scene && hearOut(g, arg)
      if (option) handled = { scene, option }
      break
    }
    case 'dismiss':
      handled = undefined
      break
    case 'personnel':
      if (personnelTabs[i]) personnelTab = i
      break
    case 'gear':
    case 'weapon':
    {
      const had = JSON.stringify(g.roster.members[selectedRanger])
      equip(g, selectedRanger, i, cmd)
      if (g.tale && JSON.stringify(g.roster.members[selectedRanger]) !== had) audio.play('reload', { gain: 0.5 })
    }
      break
    case 'paint':
    case 'helmet':
    case 'visor':
      customize(g, selectedRanger, cmd, i)
      break
    case 'train':
      train(g, selectedRanger, i)
      if (g.tale) audio.play('heal', { gain: 0.3 })
      break
    case 'retrain':
      retrain(g, selectedRanger)
      break
    case 'treat':
      treat(g, selectedRanger)
      break
    case 'rebuild':
      rebuild(g, selectedRanger)
      break
    case 'standing':
      standOrder(g, arg!)
      panel = 'command'
      break
    case 'buy':
      purchase(g, arg as Ware)
      panel = 'thrale'
      break
    case 'endow':
      endow(g)
      break
    case 'swap':
      assignRanger(g, selectedRanger, i)
      break
    case 'rest':
      rest(g)
      break
    case 'restAll':
      rest(g, bedrest(g))
      break
    case 'newHard':
    case 'new':
      selectedRanger = 0
      selectedShip = 0
      g = fresh()
      g.hard = cmd === 'newHard'
      startOpening(false)
      return
    case 'titleScreen':
      save()
      // Put the old campaign back where the title screen expects it.
      if (shelved) {
        g = shelved
        shelved = undefined
      }
      stage = 'title'
      panel = ''
      break
    case 'inspect':
      selectedShip = i
      break
    case 'assignShip':
      toggleEscort(g, selectedShip)
      break
    case 'fixShip':
      repairEscort(g, selectedShip)
      break
    case 'signal':
      signal = i
      panel = 'explore'
      break
    case 'scan':
      scan(g, signal)
      break
    case 'investigate':
      investigate(g, signal, i)
      break
    case 'research':
      if (arg !== undefined) research(g, i)
      panel = 'research'
      break
    case 'patrolJob':
      mission = patrol(g)
      panel = 'brief'
      break
    case 'brief':
      mission = postings().find((m) => m.id === arg)!
      if (mission.site !== undefined) signal = mission.site
      panel = 'brief'
      break
    case 'map':
      destination = g.port
      panel = 'map'
      break
    case 'chart':
      panel = 'map'
      break
    case 'locate':
      destination = i
      panel = 'map'
      break
    case 'pact':
      signPact(g, i)
      break
    case 'stow':
      g.conduct.stow = !g.conduct.stow
      break
    case 'aid':
      sendAid(g, i)
      break
    case 'mediate':
      if (canMediate(g)) {
        mediate(g)
        feedback('Ceasefire agreed. Orbital control retained. +1 standing with both sides.')
      }
      break
    case 'waitDay':
      advance(g)
      break
    case 'plot':
      destination = i
      break
    case 'hail':
      hail(g, !!i)
      break
    case 'port': {
      const arriving = g.port !== i
      if (arriving && panel === 'map' && !transit && ports[i] && view.animated()) return setSail(i)
      jump(g, i)
      landed = performance.now()
      panel = arriving && g.war.clash?.port === i ? 'map' : 'board'
      break
    }
    case 'jump':
      if (g.port !== i && ports[i] && view.animated()) return setSail(i, panel)
      jump(g, i)
      landed = performance.now()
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
    default:
      panel = cmd
  }
  save()
  render()
}
ui.addEventListener(
  'wheel',
  (e) => {
    if (!tactical || withdrawing || e.ctrlKey || !(e.target as Element).closest('.board')) return
    e.preventDefault()
    if (e.deltaY) {
      const box = ui.querySelector('.board')!.getBoundingClientRect()
      following = -1
      // A notch of a wheel is about 100. A trackpad sends a lot of little ones.
      const by = Math.max(-1, Math.min(1, -e.deltaY * (e.deltaMode ? 33 : 1) / 130))
      camera.zoomAt(camera.step + by, (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
      camera.frame(prefs.view)
      if (!view.animated()) render()
      for (const [act, end] of [['zoom:-1', 0], ['zoom:1', magnifications.length - 1]] as const) {
        const button = ui.querySelector<HTMLButtonElement>(`[data-act="${act}"]`)
        if (button) button.disabled = camera.step === end
      }
    }
  },
  { passive: false },
)
addEventListener('resize', () => {
  if (tactical && !film && !stage) render()
})
ui.addEventListener('contextmenu', (e) => {
  if ((e.target as Element).closest('.board')) e.preventDefault()
})
let dragged = false
ui.addEventListener('pointerdown', (e) => {
  dragged = false
  const board = (e.target as Element).closest<HTMLElement>('.board')
  // The left button turns the deck and the right one slides it. A finger slides it too.
  const touch = e.pointerType === 'touch', turning = !touch && e.button === 0
  if (!board || (!turning && (!camera.step || (e.button !== 2 && !touch)))) return
  // It has to travel before a click becomes a drag.
  let travel = touch || turning ? 0 : 99
  if (!touch && !turning) board.setPointerCapture(e.pointerId)
  let x = e.clientX,
    y = e.clientY
  board.onpointermove = (event) => {
    if (turning && !(event.buttons & 1)) return
    if (travel < 9) {
      travel = Math.hypot(event.clientX - x, event.clientY - y)
      if (travel < 9) return
      board.setPointerCapture(event.pointerId)
      dragged = true
    }
    if (!board.hasPointerCapture(event.pointerId)) return
    following = -1
    if (turning) camera.spin(prefs.view, (2 * (x - event.clientX)) / board.clientWidth)
    else camera.pan((event.clientX - x) / board.clientWidth, (event.clientY - y) / board.clientHeight, true)
    x = event.clientX
    y = event.clientY
    if (!turning) camera.frame(prefs.view)
    drawTrail()
    if (tactical) restick(tactical, true)
    spreadLabels()
    view.resize()
  }
})
// Clicks on the artwork reach the canvas, not the interface, and still have to
// start the title song. Capturing runs this before any button plays its sound.
addEventListener('click', () => audio.unlock(), true)
ui.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const button = el.closest<HTMLButtonElement>('[data-act]')
  if (dragged) {
    dragged = false
    return
  }
  if (transit) return skipTrip()
  if (button && !button.disabled) {
    audio.play('click', { gain: 0.5 })
    command(button.dataset.act!)
  } else if (el.classList.contains('scrim')) command(withdrawing ? 'resume' : '')
})
ui.addEventListener('input', (e) => {
  const el = e.target
  if (el instanceof HTMLInputElement && el.matches('.mix input[type=range]')) {
    const bus = el.dataset.mix === 'music' ? 'music' : 'volume'
    prefs[bus] = el.valueAsNumber
    el.parentElement!.querySelector('output')!.textContent = prefs[bus] + '%'
    persist(prefs)
    audio.configure(prefs)
    if (bus === 'volume') audio.play('click')
  }
})
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  audio.unlock()
  if (stage && !binding) {
    if (stage === 'reckoning') {
      const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code)
      const option = !verdict && !e.repeat && reckoning(g).options[i]
      if (option) command('answer:' + option.id)
      else if (verdict && !e.repeat && e.code === 'Enter' && !(e.target as Element).closest?.('button')) command('carryOn')
    } else if (stage === 'intro') {
      const pressing = (e.target as Element).closest?.('button') && (e.code === 'Enter' || e.code === 'Space')
      if (e.code === 'Escape') command('skipOpening')
      else if (!e.repeat && !pressing && ['Space', 'Enter', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
        command('nextScene')
      }
    } else if (stage === 'card') {
      if (!e.repeat && ['Enter', 'Space'].includes(e.code) && !(e.target as Element).closest?.('button')) command(card!.go)
    } else if (e.code === 'Escape' && panel) command('')
    return
  }
  if (film) {
    if (e.code === 'Space' || e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat) endFilm()
    }
    return
  }
  if (transition !== undefined) {
    if (e.code === 'Escape' || e.code === 'Space') showReport()
    return
  }
  if (e.code === 'Space' && (battle || tactical)) e.preventDefault()
  if (battle && !tactical){
    if(consoleView?.help){if(e.key==='Escape') consoleView.closePanel();return}
    if(consoleView?.busy || outcome(battle))return
    if(squadron){if(e.key==='Escape')command('squadron');return}
    if(pleading(battle)&&!/^Digit[123]$/.test(e.code))return
    if(e.key==='?'&&!withdrawing) { consoleView?.root.getElementById('help')?.click();return }
  }
  if (binding) {
    e.preventDefault()
    if (e.code === 'Escape' || rebind(prefs, binding, e.code)) {
      binding = undefined
      persist(prefs)
      render()
    } else feedback('Use a letter, a number or Space.')
    return
  }
  if (transit) {
    e.preventDefault()
    if (!e.repeat) arrive()
    return
  }
  // One to four, for the choice in front of you.
  if (panel === 'contact' && !battle && !tactical && !e.repeat && /^Digit[1-4]$/.test(e.code)) {
    ui.querySelectorAll<HTMLButtonElement>('.stranger .verdicts button')[Number(e.code[5]) - 1]?.click()
    return
  }
  if (panel === 'map' && !battle && !tactical) {
    const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.code]
    const from = stations[destination]
    const next = step && stations.map((s, i) => ({ i, along: (s.x - from.x) * step[0] + (s.y - from.y) * step[1], off: Math.abs((s.x - from.x) * step[1] + (s.y - from.y) * step[0]) }))
      .filter((s) => s.along > 3).sort((a, b) => a.along + a.off * 2 - b.along - b.off * 2)[0]
    if (step) {
      e.preventDefault()
      if (next) {
        command('plot:' + next.i)
        ui.querySelector<HTMLElement>(`.globe[data-act="plot:${next.i}"]`)?.focus()
      }
      return
    }
    if (e.code === 'Enter' && !e.repeat && (e.target as Element).closest?.(`[data-act="plot:${destination}"]`)) {
      e.preventDefault()
      return command('port:' + destination)
    }
  }
  if (panel === 'council' && !battle && !tactical && !e.repeat && /^Digit[1-4]$/.test(e.code)) {
    // Count the chairs, not the people in them.
    ui.querySelectorAll('.council .table article')[Number(e.code[5]) - 1]?.querySelector<HTMLButtonElement>('[data-act^="council:"]')?.click()
    return
  }
  if (!e.repeat && !withdrawing) {
    if (battle && !tactical && pleading(battle) && /^Digit[123]$/.test(e.code)) return command(['cover', 'ram', 'carryOn'][Number(e.code[5]) - 1])
    if (!battle && !tactical && e.code === prefs.keys.fleet) command(panel === 'fleet' ? '' : 'fleet')
    if (battle?.deploying) {
      if (e.code === 'Enter' && !(e.target as Element).closest?.('button')) command('d-go')
      return
    }
    if (battle && !tactical && battle.wing.length && ['ArrowLeft', 'ArrowRight'].includes(e.code)) {
      const b = battle, ships = [kestrel, ...b.wing.keys()].filter((n) => n === kestrel || (afloat(b.wing[n]) && b.wing[n].foe >= 0))
      const at = ships.indexOf(b.watch) + (e.code === 'ArrowRight' ? 1 : -1)
      return command('swing:' + ships[(at + ships.length) % ships.length])
    }
    if (battle && !tactical) {
      if (e.code === prefs.keys.damage) command('damage')
      if (e.code === prefs.keys.boarding) command('boarding')
      const gun=[prefs.keys.first,prefs.keys.second,prefs.keys.third,prefs.keys.fourth].indexOf(e.code)
      if(gun>=0)return command((e.shiftKey?'lockGun:':'fireGun:')+gun)
      if (e.code === prefs.keys.torpedo) command('torpedo')
      if (e.code === prefs.keys.evade) command('evade')
      if (e.code === prefs.keys.call) {
        const b = battle
        if (b.call.id >= 0 && b.call.left && !callReady(b)) feedback(!b.elapsed ? 'Engage first. Then they can give the order.' : b.boarding || b.intrusion !== 'clear' ? 'Not while there’s a boarding on.' : b.paused ? 'Resume first.' : 'Nothing to use it on yet.')
        else command('call')
      }
    }
    // The rest of the squad's keys, for whatever hasn't been given to something else.
    if (tactical && !tutor && g.tale && !squadKeys.some((k) => prefs.keys[k] === e.code)) {
      const t = tactical
      if (looking.includes(e.code)) return e.preventDefault(), void held.add(e.code)
      if (e.code === 'KeyQ' || e.code === 'KeyE') return command('rotate:' + (e.code === 'KeyQ' ? -1 : 1))
      if (e.code === 'Tab') {
        e.preventDefault()
        if (sighted(aimMode)) return command('nextTarget:' + (e.shiftKey ? -1 : 1))
        const ready = t.units.flatMap((u, i) => !u.hostile && u.hp && u.ap ? i : [])
        return ready.length ? command('select:' + ready[(ready.indexOf(t.selected) + (e.shiftKey ? -1 : 1) + ready.length) % ready.length]) : undefined
      }
      if (['KeyF', 'Enter', 'Space'].includes(e.code)) {
        if (sighted(aimMode)) return e.preventDefault(), command('fire')
        if (blastTarget >= 0 && e.code !== 'KeyF') return e.preventDefault(), command(aimMode + ':' + blastTarget)
        if (e.code === 'KeyF') return ui.querySelector<HTMLButtonElement>('[data-act="aim:shoot"]:enabled')?.click()
      }
    }
    // Changed your mind. Ending the turn by accident is the one that costs you.
    if (tactical && aimMode && e.code === prefs.keys.end) return feedback('Escape to stop aiming first.')
    if (tactical && aimMode && e.code === prefs.keys.watch) command('cancelAim')
    if (tactical && e.code === prefs.keys.watch) {
      command('watch')
      return
    }
    // The button knows whether it's allowed.
    const tool = tactical && (['grenade', 'break', 'suppress', 'melee', 'guard', 'ace'] as const).find((k) => e.code === prefs.keys[k])
    if (tool) {
      const same = aimMode === tool
      if (aimMode) command('cancelAim')
      if (!same) ui.querySelector<HTMLButtonElement>(tool === 'guard' ? '[data-act="guard"]:enabled' : tool === 'ace' ? '.ace:enabled' : `[data-act="aim:${tool}"]:enabled`)?.click()
      return
    }
    if (tactical && e.code === prefs.keys.end) {
      command('end')
      return
    }
    const i = [prefs.keys.first, prefs.keys.second, prefs.keys.third, prefs.keys.fourth].indexOf(e.code)
    if (tactical && i >= 0) {
      if (tactical.units[i]?.hp && !tactical.units[i].hostile && tactical.units[i].ap) command('select:' + i)
    }
  }
  if (e.code === prefs.keys.pause && battle && !battle.deploying && !tactical) {
    e.preventDefault()
    if (!e.repeat) togglePause()
  }
  if (e.key === 'Escape') {
    if (withdrawing) command('resume')
    else if (tactical) command(aimMode ? 'cancelAim' : 'retreat')
    else if (battle) {
      battle.paused = true
      render()
    } else command(panel ? '' : 'settings')
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && battle) {
    battle.paused = true
    render()
  }
})
let last = performance.now()
function frame(now: number) {
  if (film) {
    playFilm(now)
    last = now
    requestAnimationFrame(frame)
    return
  }
  if (stage) {
    chapterTime += Math.min(100, now - last) / 1000
    last = now
    const length = reel[chapter]?.seconds ?? 1
    if (stage === 'intro') {
      view.direct(chapterTime, Math.min(1, chapterTime / length))
      const curtain = ui.querySelector<HTMLElement>('.curtain')
      if (curtain) curtain.style.opacity = String(Math.max(1 - chapterTime / 0.8, (chapterTime - length + 0.6) / 0.6, 0))
      // The printed page waits for you to take command.
      if (chapterTime >= length && (!onPaper() || chapter < reel.length - 1)) advanceOpening()
    } else if (card) view.direct(chapterTime, 1 - Math.exp(-chapterTime / 14), card.scene === 'vanguard' ? 0.05 : card.scene === 'signal' ? 0.1 : 0.17)
    if (!printed()) view.draw(now, true)
    requestAnimationFrame(frame)
    return
  }
  if (panel === 'contact' && !battle && !tactical) {
    chapterTime += Math.min(100, now - last) / 1000
    view.direct(chapterTime, 0)
  }
  if (battle && !tactical && consoleView) {
    const b = battle
    const wasPaused = b.paused
    if (tutor) keepAlive(b)
    const lock = locking(b),
      broken = b.deck.damage.filter((d) => d.kind).length
    if (!consoleView.busy && !squadron && !withdrawing && !outcome(b))
      step(b, Math.min(0.35, (now - last) / 1000) * pace, tutor ? evenOdds : Math.random)
    projectBattery(b)
    if (locking(b) >= 0 && locking(b) !== lock && b.enemies[locking(b)].to === 'p') audio.play('alert', { gain: 0.55 })
    if (b.deck.damage.filter((d) => d.kind).length < broken) audio.play('heal', { gain: 0.35 })
    if (b.shots.length || b.breaks.length) {
      b.shots = b.shots.filter((s) => s.from !== 'p' && s.to !== 'p')
      fleetSounds(b)
      b.shots.length = b.breaks.length = 0
    }
    if (!wasPaused && b.paused && !outcome(b)) {
      if (b.intrusion === 'alert') audio.play('alert')
      render()
    }
    consoleView.update(now)
    if (consoleView?.busy) ui.querySelector('.encounter .radio')?.remove()
  }
  if (tactical && rehearsed !== tactical && prefs.cinema && view.animated() && view.soldiersReady(tactical) && !view.deckTime()) {
    rehearsed = tactical
    view.rehearse(tactical)
    render()
  }
  if (tactical) glideDeck(Math.min(50, now - last))
  onAir()
  if (tutor && !tutor.over && !withdrawing) {
    const lesson = lessons[tutor.drill][tutor.step]
    if (tutor.until) {
      if (now >= tutor.until) nextLesson()
    } else if (lesson.done?.(drillState())) {
      if (lesson.hold) {
        tutor.until = now + lesson.hold.seconds * 1000
        tutor.note = lesson.hold.note
        render()
      } else nextLesson()
    } else if (lesson.missed?.(drillState())) {
      aimAt('')
      lesson.begin?.(drillState())
      tutor.note = lesson.again ?? 'That’s your points gone. Again from the top.'
      render()
    }
  }
  // The pages aboard are opaque, except for the workshop window.
  if((!battle || tactical) && (!g.tale || tactical || place.tab === 'workshop'))view.draw(now, !panel && !tactical)
  last = now
  requestAnimationFrame(frame)
}
function resumeDecision() {
  if (pending(g)) {
    mission = missions.find((m) => m.id === pending(g))!
    won = true
    panel = 'report'
  }
}
view.onSoldiers(() => {
  // Swap the stand-ins for finished models, except while a film is rolling.
  if (stage) setScene()
  else if (!film && transition === undefined && (tactical || panel === 'crew' || panel === 'simulator')) render()
})
applyOptions()
// What a stranger would have chosen by then.
function decided(mission: number) {
  return Object.fromEntries(Object.entries({ choice: [2, 'stayed'], truth: [4, 'truth'], ledger: [5, 'leaked'], pact: [7, 'shared'], wray: [8, 'cleared'], late: [9, 'humans'], pods: [11, 'covered'], heart: [12, 'ship'] }).map(([k, [m, was]]) => [k, mission >= Number(m) ? was : '']))
}
// ?fight=tale-water goes straight to that ship fight, ?fight=tale-docks to that squad one, and leaves your saves alone.
if (trial) {
  g = newTale()
  const gap = Object.keys(boards).find((n) => boards[Number(n)]('stayed').includes(trial)) ?? Object.keys(acts).find((n) => [acts[Number(n)].first, acts[Number(n)].second].includes(trial))
  Object.assign(g.tale!, { mission: Number(gap ?? 1), step: 'home', ...decided(Number(gap ?? 1)) })
  stage = ''
  mission = jobById(trial)
  if (trial in decks) {
    signOn(g)
    for (const m of g.roster.members) if (m.hired) Object.assign(m, { xp: 40 * g.tale!.mission, rank: eligible({ ...m, xp: 40 * g.tale!.mission }) })
    tactical = land(g, trial)
  } else battle = fight(g, trial)
} else if (skip) {
  // ?act=2 starts at Mission 4, ?act=3 at Mission 7 and ?act=4 at Mission 10, with an ordinary crew, and leaves your saves alone too.
  g = newTale(Math.floor(Math.random() * 4294967296))
  const at = after || issue * 3 - 2
  Object.assign(g.tale!, { mission: at, box: 'sold', ...decided(after || at - 1) }, after && { step: 'home', heard: Object.keys(comics) })
  signOn(g)
  Object.assign(g.level, at > 6 ? { armor: 2, guns: 2, shield: 1 } : { armor: 1, guns: 1, shield: 1 })
  g.hull = maxHull(g)
  g.credits = 900
  g.day = 14
  for (const m of g.roster.members) if (m.hired) Object.assign(m, { xp: at > 6 ? 130 : 70, rank: eligible({ ...m, xp: at > 6 ? 130 : 70 }) })
  stage = ''
}
render()
requestAnimationFrame(frame)
