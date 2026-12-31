import { coldOnes, stirring } from './risen.ts'
import { atDock, outage } from './dockside.ts'
import { atRidge } from './ridge.ts'
import { atWreck } from './flagship.ts'
import { atMarket } from './halfway.ts'
import { atHold } from './hold.ts'
import { atSlip, launched } from './slipway.ts'
import { allTip, asking, atBrig, brigGoal, brigHelp, brigPress, camNext, cuffable, draw, drawTip, holstered, locked, oneTip, openAll, openOne } from './brig.ts'
import { answering, atVow, dealTip, noTip, orderGoal, orderHelp, orderPress, orrun, takeIt, turnDown } from './order.ts'
import { airless, atAsh, breathable, choking, nextGone, soundless, turnThem, wayTo } from './air.ts'
import { atHall, comingRound, onBeat, shotWarning, stopped } from './drum.ts'
import { atCity, unkeyed } from './tower.ts'
import { atProw } from './frigate.ts'
import { clerkCells, coming as inPath, contained, crush } from './freight.ts'
import { awake, besideHer, inYard, staged } from './hulk.ts'
import { contact, footfall, reloadSound, muzzle, voiceId } from './deckAudio.ts'
import { answerStory, storyFor, phase } from './crewStories.ts'
import { jobAt as crewLocation } from './starmap.ts'
import { aboardAction, sat } from './compartments.ts'
import { playDraughts } from './houseRules.ts'
import { hearDock } from './eastDock.ts'
import { finished, readSlot, secondKey, secondWatch, slot, writeSlot } from './secondWatch.ts'
import { chain, threat } from './manoeuvres.ts'
import { sceneAlt } from './sceneArt.ts'
import { furnace } from './tactics.ts'
import { call, calling, letter, price, readLetter } from './distress.ts'
import { answerCrane, chasing, counting, courier, kitNames, kitThreat, parley, pursuing, staying } from './crane.ts'
import { argument, giveWord, heardOut, reunion } from './quarrel.ts'
import { cameraMode, decisive, nextCamera } from './impact.ts'
import { pairStopped, pairThreat } from './spotting.ts'
import { collapse } from './rupture.ts'
import { offWatch,commitPromise } from './offwatch.ts'
import { captain, parts, modes, manifest, record, type Mode } from './watch.ts'
import { afterwards, waiting as onTheLine, decideHollis, going, hear, hello, hush, known, meet, met, night, nightDue, speaking, rescue as marker, ring, rushed, settled } from './hollis.ts'
import { followUp, rung } from './strangers.ts'
import * as dovi from './dovi.ts'
import * as elsie from './elsie.ts'
import { arrive, answer, rescue as evacuate, escort, outfit, release } from './crossings.ts'
import { shipbook, exportBook, fieldOrders, extraOrders } from './shipbook.ts'
import './shipbook.css'
import { voices } from './finale.ts'
import { goesOn, jumping, onward, stranded } from './onward.ts'
import { passage, tracker, stages, dangers } from './outline.ts'
import { crowds } from './berth.ts'
import { amongst, onFoot } from './market.ts'
import { flats, flattened, rolling, timetable } from './wagons.ts'
import { atMoon } from './moon.ts'
import { floored } from './shout.ts'
import { answerable, atHeart, adrift as doorGone, shutCells, wander, willSwap } from './silence.ts'
import { fuseBox, quiet } from './lights.ts'
import { ambush as surprise, canKnock, knock, watched } from './sneak.ts'
import { mountBridge } from './duel/bridge.ts'
import { onClock, pace } from './duel/combat.ts'
import { canBurn, engines as runEngines, hidden, lift, lit as flashing, near as overhead } from './star.ts'
import { goal as battleGoal, canCover, cover as coverThem, ending, status } from './aims.ts'
import { clearTest, fightOver, saveReport, setTest, testSummary, watchFrame } from './testMode.ts'
import { installBattery, gunOrder, projectBattery, priority, impactTime, stations as stationNames } from './battle.ts'
import { beats, interrupt, listen, newAirwaves } from './radio.ts'
import { leaveNow, taskGoal, taskHelp } from './tasks.ts'
import './report.css'
import { foesPage } from './foes.ts'
import { fillShips } from './deploy.ts'
import { afloat, begin as openFire, foeOf, kestrel, send as sendShip, waiting } from './wing.ts'
import { deckNotice, recap, shipNotice } from './notices.ts'
import { signatures as showpieces } from './signature.ts'
import { advice as filed, quits, role as adjuster } from './rival.ts'
import { callReady, calls } from './conn.ts'
import { deckPlan, shockDamage } from './operations.ts'
import { formations } from './opposition.ts'
import { daySeed, linked, shotDamage } from './tactics.ts'
import { drillMission, endings, evenOdds, keepAlive, lessons, permitted, shipDrill, squadDrill, steadyHand, type Drill } from './tutorial.ts'
import { ActionCamera } from './actionCamera.ts'
import { officers, boardingCost, postMedics } from './command.ts'
import { callFor, plights, ramDamage } from './sidejobs.ts'
import { block as hullBlock, rescue, aim, allyHull, armed, canDodge, evade, find, locking, favour, favourKinds, callIn, canCall, repel, callOut, step, order, focus, embark, canBoard, outcome, orders, escortName, type Battle } from './battle.ts'
import { smooth } from './soldierMotion.ts'
import { blastPlan, fragPower } from './blast.ts'
import { intent } from './fieldScene.ts'
import { plans, heightAt, fieldWidth, fitField } from './battlefield.ts'
import { defendVanguard, defenseRounds, distance } from './tactics.ts'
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
import { stations } from './frontier.ts'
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
import './council.css'
import './print.css'
import './grit.css'
import './deck.css'
import './aboard.css'
import './desk.css'
import './portraits.css'
import './home.css'
import './foes.css'
import { installPortraits } from './portraits.ts'
import './starmap.css'
import './briefs.css'
import './outline.css'
import './hiring.css'
import { without } from './without.ts'
import { aidable, aidFor, isDown, left as turnsLeft, wounded } from './bleeding.ts'
import { hire } from './hiring.ts'
import { callThem, isRecruit } from './recruits.ts'
import {
  createElement,
  Orbit,
  Film,
  SkipForward,
  RotateCcw,
  RotateCw,
  Crosshair,
  Users,
  Settings,
  Volume2,
  VolumeX,
  X,
  Shield,
  ShieldAlert,
  Undo2,
  Zap,
  ArrowRight,
  ArrowUpRight,
  Minus,
  Plus,
  Swords,
  Flag,
  Radio,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  HeartPulse,
  Package,
  DoorOpen,
  Flame,
  Cpu,
  AlertTriangle,
  type IconNode,
  Star,
  LockKeyhole,
} from 'lucide'
import { newGame, maxHull, repair, type Campaign, type Upgrade, type Mission } from './campaign.ts'
import { sofar, tell } from './pairs.ts'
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
  blockedBy,
  living,
  grid as tacticalCells,
  exposed,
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
  lineOf,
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
import { pledge } from './shipMemory.ts'
import { bolts, eyeing, lasts, shield } from './tactics.ts'
import { before, harmless, takeBack, type Step } from './undo.ts'
import { Overheard, type Shout } from './shouts.ts'
import { moment, scraped, type Moment } from './moments.ts'
import { eligible } from './roster.ts'
import { mortarPower, ranged, pinPower, splash } from './tactics.ts'
import { plightStakes, terms, ransom } from './conduct.ts'
import { canExecute, canFinish, canHeal, canTake, crossfired, finish as wrap } from './tactics.ts'
import { classes, callSign } from './fleet.ts'
import { handsOf, offered, teach, unteach } from './hands.ts'
import { profiles, train, retrain, ready, equip, item, settle, type Slot } from './roster.ts'
import { wayOf } from './ways.ts'
import { facing, views, magnifications } from './tacticalCamera.ts'
import { aboard, coming } from './aboard.ts'
import { isAboard, leaving, opened, start as ashore, type Part, type Place, type Row } from './home.ts'
import { findShip, flying, helm } from './helm.ts'
import { gauge, missionAt, worlds } from './starmap.ts'
import { arriveNow, carryOn, depart, fitPart, fitRig, port, goal, isHere, jobPlace, mend, pay, putIn, refuel, reported, slip, stayPut, tow, wear, workAt, type Flight } from './voyage.ts'
import { farewellPage, layToRest, mourned } from './farewell.ts'
import { stops, strike } from './stops.ts'
import { briefs, ringing, takeCall } from './briefs.ts'
import { flyOnChart } from './localFlight.ts'
import { timingOf } from './cinematics.ts'
import { nextFoundingScene, foundingScenes, yardIntro, yardLaunch, launchSeconds, emberley, carried, quietNight, gristReturns, firstSignal, origins } from './yardIntro.ts'
import { destination, flyLocal, itinerary } from './firstRoutes.ts'
import { favours, firstFavours } from './favours.ts'
import { jammed, look, mendDue, mendShip, plated, rusty } from './rust.ts'
import { newFounding, foundingPage, settleFavour, launch as launchFounding, settleFounding, dockOrder, partWay, welcome } from './founding.ts'
import { berthOffer, resolveBerth, doFavour, listened, casualties, company, expiring, jobs, ambush, assign, canGo, comeHome, decide as settleBox, decks, fight, jobById, land, mood, newTale, party, pickTeam, plans as councilPlans, read as readComic, sail, sideJob, signOn, swap, taleKey, unread, boarders, onTheTable } from './tale.ts'
import { talkers } from './mess.ts'
import { adrift, glide, sway } from './tactics.ts'
import * as view from './view.ts'
import * as audio from './audio.ts'
import { alone, comicBed, deckBed, shipDanger, squadDanger, type BedName } from './soundscape.ts'
import { boards, chapters as acts, comics, friends as wingmates, storyFights, last as newest } from './missions.ts'
import { casting, drawnFace, framing, portrait as likeness, captionPage, speechPage, illustratedPage, talkPage, mothAboard, wordsOf, type Beat, type Who } from './pages.ts'
import { paintPrologueCanvas, prologueArt, prologueAudioCues, samplePrologue, type PrologueArtId, type PrologueSample } from './prologue.ts'
import { sequence, tileX, tileZ, trail } from './playback.ts'
import { rigId } from './opposition.ts'
import type { Cue } from './tactics.ts'

const ui = document.querySelector<HTMLElement>('#ui')!
const fresh = () => newGame(Math.floor(Math.random() * 4294967296))
// The game opens on the title. An intro film and comic play before a new campaign.
let stage: 'title' | 'prologue' | 'intro' | '' = 'title'
let chapter = 0,
  chapterTime = 0
const prefs = preferences()
const keyName = (k: Action) => keyLabel(prefs.keys[k])
let binding: Action | undefined
const early: Record<string, number> = { yard: 0, dock: 8 }
const trial = ['tale-ambush', 'tale-field', ...Object.keys(early), ...Object.keys(wingmates), ...Object.keys(storyFights), ...Object.keys(decks)].find((id) => id === new URLSearchParams(location.search).get('fight')) ?? ''
const wanted = new URLSearchParams(location.search)
// ?after=2 to ?after=12 go to the mess after that mission.
const gap = Number(wanted.get('after')), after = gap >= 2 && gap <= newest ? gap : 0
// ?jobs=1 to ?jobs=7 go to the days before Mission 1, with that many of the seven done.
// ?job=tale-ring opens one of the small jobs.
const small = Object.keys(favours).find((id) => id === wanted.get('job')) ?? ''
const jobsDone = Math.min(7, Math.floor(Number(wanted.get('jobs')) || 0))
const issue = Number(wanted.get('act')), skip = (issue >= 2 && issue <= 4) || !!after
const previewIntro = wanted.has('intro')
// Until somebody starts or carries on, this is a stand-in with no story. Drills borrow it.
let g: Campaign = fresh()
let screen = '',
  difficulty: Mode = 'Captain'
function specialPage() {
  const t = g.tale,
    m = t?.watch
  if (!t || !m || place.flight || t.report || t.news || t.trip) return ''
  if (onTheLine(t)) return 'marker'
  if (m.pending >= 0) return 'signal'
  if (letter(g)) return 'letter'
  if (t.step === 'offer' && t.mission === 2 && m.rescued) return 'rescue'
  // Not until you've seen what happened to Halfway.
  if (t.step === 'home' && t.heard.includes('cost') && t.mission === 6 && m.boats.length < 2) return 'boats'
  return screen
}
let place: Place = ashore()
let lastLeaf = ''
function savedTale(key = taleKey) {
  try {
    const saved = readSlot(localStorage, key)
    return saved?.tale ? saved : undefined
  } catch {
    /* Storage may be unavailable in private mode. */
  }
}
function begin(saved?: Campaign, resume = false) {
  g = saved ?? newFounding(Math.floor(Math.random() * 4294967296), difficulty)
  screen = ''
  if (!g.tale!.watch) {
    const m = manifest(g.survey.seed, 'Story')
    if (g.tale!.choice === 'stayed') m.rescued = 9
    g.tale!.watch = m
  }
  // A save from before somebody could sign on may have already done what they asked.
  signOn(g)
  place = { ...ashore(), desk: resume ? 'recap' : undefined }
  stage = ''
  panel = ''
  selectedRanger = 0
  let cut = false
  try {
    cut = !!localStorage.getItem(slot(g) + '-out')
  } catch {}
  save()
  render()
  if (cut) feedback('The game closed with a job half done, so it never happened.')
}
// The orders that work aboard, besides the ones on the pages.
const shared = ['', 'settings', 'controls', 'light', 'contrast', 'cinema', 'warn', 'test', 'testSave', 'testClear', 'still', 'audio', 'bind', 'defaults', 'titleScreen', 'gear', 'gun', 'train', 'way', 'retrain']
// Somewhere there's a side job, it's already open when you get there.
// You flew here on the map, so that's where you are when you land, with this place open.
function arrived(): Place {
  return { ...ashore(), tab: 'map', item: g.tale!.at }
}
// Whoever's at Marker Six says something when you land. If there's nobody there, there's nothing to hear.
function listenIn() {
  hear(g, reported(g.tale!))
  if (speaking(g.tale!)) audio.play('radio', { gain: 0.24, rate: 0.9 })
}
// The rules have already moved her. This is only the flying, and then whatever's at the other end of it.
function takeOff(flight: Flight | undefined) {
  if (!flight) return
  const saved = g, tale = g.tale!
  audio.play('transit', { gain: 0.5, rate: 0.6 })
  place = { ...ashore(), tab: 'map', flight }
  hush(tale)
  save()
  render()
  const land = () => {
    if (g !== saved || place.flight !== flight) return
    arriveNow(g, flight)
    if (!tale.trip) {
      arrive(g, flight.quiet)
      listenIn()
    }
    save()
    place = tale.trip ? ashore() : arrived()
    if (tale.trip) audio.play(tale.stop ? 'airlock' : 'alert', { gain: 0.35, rate: 1.4 })
    if (!stage) render()
  }
  if (prefs.still || matchMedia('(prefers-reduced-motion: reduce)').matches) land()
  else flying(ui, flight, land, {
    pass: (lane) => {
      if (g !== saved || place.flight !== flight) return
      pay(g, flight, lane)
      save()
      const dial = ui.querySelector('.dials .cells12')
      if (dial) dial.outerHTML = gauge(tale.fuel)
    },
    stop: (lane) => {
      if (g !== saved || place.flight !== flight || !putIn(g, flight, lane)) return false
      audio.play('airlock', { gain: 0.35, rate: 0.8 })
      save()
      return true
    },
  })
}
function orderAboard(id: string) {
  let [cmd, arg = ''] = id.split(':')
  const i = Number(arg), t = g.tale!
  if (!cmd.startsWith('t-')) return false
  if (place.flight) return true
  // The panel's there beside the news, and using it is as good as reading it.
  if (t.news && ['t-open', 't-lock', 't-mate', 't-tab', 't-call'].includes(cmd)) {
    if (t.step !== 'home' || t.trip || berthOffer(t) !== undefined) return true
    delete t.news
    place = ashore()
  }
  const base = (): Place => ({ ...ashore(), desk: t.step === 'table' ? 'desk' : '' })
  // Somebody you went to see at their post is still there when you've finished talking.
  const back = (): Place => (place.room === undefined ? ashore() : { ...ashore(), tab: 'ship', part: 'decks', room: place.room })
  if (cmd === 't-open') place = { ...base(), open: place.open === arg ? '' : (arg as Row) }
  if (cmd === 't-job') place.job = place.job === arg ? '' : arg
  if (cmd === 't-side') place = { ...ashore(), tab: 'map', item: jobPlace(t, arg), job: arg, focusTrack: true }
  if (cmd === 't-sub') place.sub = place.sub === arg ? '' : arg
  if (cmd === 't-fold') place.fold = place.fold === arg ? '' : arg
  if (cmd === 't-intel') place.intel = !place.intel
  if (cmd === 't-part') place = { ...ashore(), tab: 'ship', part: arg as Part, was: place.tab !== 'ship' ? (arg as Part) : place.part }
  if (cmd === 't-room') place = { ...ashore(), tab: 'ship', part: 'decks', room: i }
  if (cmd === 't-ask') place.said = 0
  if (cmd === 't-slot') place.slot = arg as Slot
  if (cmd === 't-mount') place.mount = i
  // Somebody's portrait. Whatever you were getting ready for is still there when you've done.
  if (cmd === 't-lock' || cmd === 't-mate') {
    const who = cmd === 't-mate' ? 100 + i : i
    if (!isAboard(g, who)) return true
    const { desk, muster, launch } = place
    if (who < 100) selectedRanger = who
    place = { ...ashore(), desk, muster, launch, who, slot: place.slot, fold: place.who === undefined ? 'kit' : place.fold }
  }
  if (cmd === 't-shut') {
    if (place.who !== undefined) place.who = undefined
    else if (place.room !== undefined) place = place.talk ? back() : { ...ashore(), tab: 'ship', part: 'decks', was: 'decks' }
    else if (t.founding) place = ashore()
    else place = place.launch || (place.favour && place.favour !== courier) || (place.muster && sideJob(place.muster.job))
      ? { ...ashore(), tab: 'map', item: t.at, job: place.launch ?? place.favour ?? place.muster!.job } : base()
  }
  if (cmd === 't-track') {
    if (jobs(g).some(j => j.id === arg)) t.tracked = arg
    else delete t.tracked
    place = { ...ashore(), tab: 'map', item: t.tracked ? jobPlace(t, t.tracked) : goal(t), focusTrack: true }
  }
  // A side job somewhere else is a trip first. A ship fight here gets a last look, and a squad job gets its squad.
  if (cmd === 't-ready') {
    if (!jobs(g).some((j) => j.id === arg)) return true
    if (!isHere(t, arg)) return orderAboard('t-track:' + arg)
    if (favours[arg]) place = { ...ashore(), favour: arg }
    else if (decks[arg]) cmd = 't-go'
    else place = { ...ashore(), launch: arg }
  }
  if (cmd === 't-do') {
    const [job, n] = arg.split('/')
    if (place.favour !== job || !doFavour(g, job, Number(n))) return true
    place = ashore()
    audio.play('airlock', { gain: 0.4, rate: 0.7 })
  }
  // There's nothing to land on any more.
  if (cmd === 't-go' && favours[arg]) return true
  if (cmd === 't-depart' && place.desk === 'leave') cmd = 't-sail'
  else if (cmd === 't-sail' && goal(t) === t.at && leaving(g).length) {
    place = { ...ashore(), desk: 'leave' }
    render()
    return true
  }
  if (cmd === 't-box' && arg === 'stayed' && t.mission === 2) {
    screen = 'rescue'
    render()
    return true
  }
  if (cmd === 't-rest') {
    if (layToRest(g, i)) save()
    render()
    return true
  }
  if (cmd === 't-find') {
    findShip(ui)
    return true
  }
  if (cmd === 't-fly') {
    const [to, n] = arg.split('-')
    takeOff(depart(g, to, Number(n)))
    return true
  }
  if (cmd === 't-stop' && t.stop) {
    if (arg === 'in') {
      stayPut(g)
      arrive(g, true)
      listenIn()
      place = arrived()
      save()
      render()
      return true
    }
    if (arg === 'on' ? stops[t.stop].held : !strike(g, Number(arg))) return true
    takeOff(carryOn(g))
    return true
  }
  if (cmd === 't-meet') {
    if (arg !== 'fight') {
      if (slip(g, arg)) takeOff(carryOn(g))
      return true
    }
    arg = ambush
    cmd = 't-go'
  }
  if (cmd === 't-report') delete t.report
  if (cmd === 't-learn') {
    const [who, option] = arg.split('-').map(Number)
    train(g, who, option)
    audio.play('training', { gain: 0.35 })
  }
  if (cmd === 't-hand') {
    const [who, option] = arg.split('-').map(Number)
    if (teach(g, who, option)) audio.play('training', { gain: 0.35 })
  }
  if (cmd === 't-way') {
    const [who, way] = arg.split('-').map(Number)
    settle(g, who, way)
    audio.play('training', { gain: 0.35 })
  }
  if (cmd === 't-news' && t.trip) {
    delete t.news
    takeOff(carryOn(g))
    return true
  }
  // Work has to be picked up where it is.
  if ((cmd === 't-sail' && goal(t) !== t.at) || (cmd === 't-go' && sideJob(arg) && !isHere(t, arg))) return true
  if (cmd === 't-world' && Object.hasOwn(worlds, arg)) place = { ...ashore(), tab: 'map', item: arg, focusTrack: place.tab !== 'map' }
  if (cmd === 't-spot') place.item = place.item === arg ? '' : arg
  if (cmd === 't-fuel' && refuel(g, i)) audio.play('confirm', { gain: 0.3, rate: 0.7 })
  if (cmd === 't-hire' && hire(g, i)) audio.play('airlock', { gain: 0.4, rate: 0.8 })
  if (cmd === 't-tow' && tow(g)) place = arrived()
  if (cmd === 't-tab') place = arg === 'crew' ? base() : { ...ashore(), tab: arg === 'map' || arg === 'ship' || arg === 'hire' ? arg : '', item: arg === 'map' ? t.at : '' }
  if (cmd === 't-call') place.call = true
  if (cmd === 't-brief') {
    takeCall(t)
    place.call = false
  }
  if (cmd === 't-plan' && !(rushed(t) && arg && councilPlans[arg]?.who) && t.step === 'table' && (!arg || onTheTable(t).includes(arg))) t.plan = arg
  if (cmd === 't-box') {
    settleBox(g, arg)
    audio.play('airlock', { gain: 0.4, rate: 0.5 })
  }
  if (cmd === 't-sail' && ring(g)) {
    audio.play('radio', { gain: 0.3, rate: 0.9 })
    place = ashore()
  } else if (cmd === 't-sail') {
    sail(g)
    place = ashore()
    audio.play('transit', { gain: 0.6, rate: 0.7 })
  }
  if (cmd === 't-news') {
    if (berthOffer(t) !== undefined && !resolveBerth(g, arg)) return
    const story = arg === 'story' && t.news?.won ? storyFor('story-' + t.news.job) : undefined
    delete t.news
    place = ashore()
    if (argument(g)) screen = 'quarrel'
    else if (parley(g)) screen = 'parley'
    else if (story && phase(g, story) === 'choice') screen = 'story-' + story.job
  }
  if (cmd === 't-again') t.heard = t.heard.filter((id) => id !== 'end')
  if (cmd === 't-talk' && (arg === 'supper' || talkers.includes(i))) place = { ...ashore(), talk: arg, room: place.room }
  if (cmd === 't-say') place.said = i
  if (cmd === 't-heard') {
    listened(t, arg)
    if (arg.includes('supper')) screen = reunion(g) ? 'reunion' : offWatch(g) ? 'bond' : screen
    place = back()
  }
  if (cmd === 't-pick' && place.muster) {
    selectedRanger = i
    place.muster.pick = place.muster.pick === i ? undefined : i
  }
  if (cmd === 't-fix') {
    const before = g.hull
    mend(g)
    if (g.hull > before) {
      audio.play('repair', { gain: 0.4, rate: 0.8 })
    }
  }
  if (cmd === 't-fit' && fitPart(g, arg as Upgrade)) {
    audio.play('upgrade', { gain: 0.35 })
  }
  if (cmd === 't-swap' && place.muster) {
    const { job, team } = place.muster
    place.muster.team = swap(g, job, team, selectedRanger, i)
    if (place.muster.team !== team) {
      selectedRanger = i
      place.muster.pick = undefined
      audio.play('reload', { gain: 0.35 })
    }
  }
  if (cmd === 't-unhand') unteach(g, i)
  if (cmd === 't-way' && place.muster && !arg.includes('-')) place.muster.way = i
  // A squad job stops at the airlock first.
  if (cmd === 't-go' && canGo(g, arg) && decks[arg] && place.muster?.job !== arg) {
    const team = party(g, arg)
    place = { ...ashore(), muster: { job: arg, team } }
    selectedRanger = team[1]
  } else if (cmd === 't-go' && canGo(g, arg)) {
    const muster = place.muster
    audio.play('airlock', { gain: 0.6, rate: 0.7 })
    mission = jobById(arg)
    withdrawing = false
    panel = ''
    place = ashore()
    if (mission.enemies.length) {
      battle = fight(g, arg)
      sizing = battle
      battle.warn = prefs.warn || t.step !== 'home'
      battle.lesson = arg === 'tale-ambush'
    } else {
      // Somebody who's only covering for the sickbay goes back to it afterwards.
      if (muster && muster.team.join() !== party(g, arg).join()) pickTeam(g, muster.team)
      tactical = land(g, arg, muster?.team, muster?.way)
    }
  }
  save()
  render()
  return true
}
let panel = '',
  mission: Mission = drillMission,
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
  if (tutor || trial || skip || small) return
  // Browsing the title menu must not create or replace a campaign.
  if (stage === 'title') return
  try {
    writeSlot(localStorage, g)
    // The save is from before you launched. This is how the next session knows.
    if (battle || (tactical && !tactical.drill && !tactical.settled)) localStorage.setItem(slot(g) + '-out', mission.title)
    else localStorage.removeItem(slot(g) + '-out')
  } catch {
    saving = false
    feedback('Storage unavailable. Progress lasts for this session.')
  }
}
// Follow a combat cue with the sounds of its weapon, impact and casualties.
// The progress marks match the animation in playback.ts.
const marks = { release: 0.29, contact: 0.47 }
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
    if (witness) audio.bark(voiceId(witness), 'down', delay + 0.4)
  } else audio.bark(voiceId(v), 'hurt', delay + 0.25)
}
type Ear = { pan: number; far: number }
// Where it happened, from here. Around a corner counts as further off.
function ear(t: Tactical, p: number): Ear {
  const at = view.earshot(p)
  return spotted(t, p) || t.units.some((u) => !u.hostile && u.hp && u.pos === p) ? at : { pan: at.pan, far: at.far + 0.35 }
}
let firedCount = 0, hitCount = 0
type FireCue = Extract<Cue, { kind: 'fire' }>
function discharge(t: Tactical, cue: FireCue, delay = 0) {
  const from = ear(t, cue.from)
  for (const layer of muzzle(t.units[cue.actor], cue, t.terrain < 0, firedCount++))
    audio.play(layer.name, { ...layer, ...from, delay: delay + layer.delay })
}
function impact(t: Tactical, cue: FireCue, delay = 0) {
  chatter(t, cue, delay)
  const at = ear(t, cue.struck === 'cover' ? cue.behind ?? cue.to : cue.to)
  for (const layer of contact(t.units[cue.target], cue, hitCount++, t.terrain < 0))
    audio.play(layer.name, { ...layer, ...at, delay: delay + layer.delay })
}
// Boots, or whatever it's got instead, on whatever's underneath.
function playStep(t: Tactical, cue: Extract<Cue, { kind: 'step' }>, delay = 0) {
  const { name, gain, rate } = footfall(t.units[cue.actor], t.terrain >= 0 || t.field?.site === 'outpost')
  audio.play(name, { gain, rate, delay, vary: 0.08, ...ear(t, cue.to) })
}
// A long way down from where it's usually played.
const horn = { rate: 0.42, gain: 1 }
function deckSounds(t: Tactical) {
  const wait = view.deckWait(t)
  for (const { cue, start, length } of sequence([...t.cues]).clips) {
    const at = (u: number) => (wait + start + length * u) / 1000
    if (cue.kind === 'step') playStep(t, cue, at(0.3))
    if (cue.kind === 'heal') audio.play(cue.label ? 'alert' : 'heal', { delay: at(0), ...(cue.label ? horn : {}), ...ear(t, t.units[cue.target].pos) })
    if (cue.kind === 'reload') {
      audio.play(reloadSound(t.units[cue.actor]), { gain: 0.8, delay: at(0.1), ...ear(t, cue.from) })
      audio.bark(voiceId(t.units[cue.actor]), 'reload', at(0.1))
    }
    if (cue.kind === 'blast') audio.play('blast', { delay: at(cue.grenade ? 0.51 : 0.12), ...ear(t, cue.to) })
    if (cue.kind === 'fire') {
      discharge(t, cue, at(cue.attack === 'melee' ? 0.4 : marks.release))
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
    const hit = shot.shielded ? 'shield-hit' : shot.kind === 'torpedo' ? 'hull-torpedo' : shot.heavy ? 'hull-slug' : 'hull-salvo'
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
function title(text: string, tag: string) {
  return `<div class="panelHead"><div><div class="overline gold"><b class="stripes"></b>${tag}</div><h2>${text}</h2></div>${btn('', icon(X), 'close', false, 'Back to bridge')}</div>`
}

// What the last order's still doing.
const orderLeft = (b: Battle) => (b.clean ? 'next volley' : b.doors || b.ghost || b.rush ? seconds(b.doors || b.ghost || b.rush) : '')
function rivalLine(t: Tactical) {
  const e = t.units.find((v) => v.role === adjuster && v.hp && !v.yielded)
  if (e && spotted(t, e.pos) && !chasing(t)) return '<div class="waveReadout crane">' + icon(Users) + (counting(t, e) ? e.hp < e.max ? 'Crane leaves next turn' : 'Crane’s only counting · She won’t shoot. Hurt her and she’ll leave' : quits(e) ? t.elusive ? 'Crane leaves next turn' : e.suppressed ? 'Crane · Pinned. End the turn and she gives up' : staying(t) ? 'Crane’s hurt. Pin her before the smoke clears' : 'Crane leaves next turn. Pin her' : 'Crane · Leaves at ' + Math.floor(e.max * 0.4) + ' HP' + (t.elusive ? '' : '. Pin her')) + '</div>'
  return t.wise ? '<div class="waveReadout crane" title="' + filed[t.wise].done + '">' + icon(Users) + (g.tale ? 'Caretaker adapted · ' : '') + { grenade: 'They get down · Grenades −2', watch: 'They know your angles · Overwatch −20', melee: 'They hit back · Melee costs you 2 HP', long: 'They keep moving · −15 aim past 6 tiles' }[t.wise] + '</div>' : ''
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

let selectedRanger = 0
function portrait(id: number) {
  if (id > 11) return `<span data-crew="${id}" class="portrait" style="background:url(${art(likeness(id)!)}) 50% 20% / cover"></span>`
  return `<span data-crew="${id}" class="portrait${id > 5 ? ' late' : ''}" style="background-position:${(id % 3) * 50}% ${Math.floor(id % 6 / 3) * 100}%"></span>`
}

function applyOptions() {
  document.body.classList.toggle('contrast', prefs.contrast)
  document.body.classList.toggle('still', prefs.still)
  view.configure(prefs.light, prefs.still)
  audio.configure(prefs)
  setTest(prefs.test)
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
 <div class="prefs">${toggle('cinema', 'Action camera', cameraMode(prefs))}
 ${toggle('warn', 'Pause on heavy salvos', prefs.warn ? 'On' : 'Off')}</div>
 <label class="mix">Effects and voice <input data-mix="volume" type="range" min="0" max="100" step="5" value="${prefs.volume}"><output>${prefs.volume}%</output></label>
 <label class="mix">Background <input data-mix="ambience" type="range" min="0" max="100" step="5" value="${prefs.ambience}"><output>${prefs.ambience}%</output></label>
 <label class="mix">Music <input data-mix="music" type="range" min="0" max="100" step="5" value="${prefs.music}"><output>${prefs.music}%</output></label>
 ${btn('controls', 'Controls & shortcuts ' + icon(ChevronRight), 'secondary full')}
 ${btn('test', 'Test mode · ' + (prefs.test ? 'On' : 'Off') + '<small>Shows the frame rate and keeps notes on this computer</small>', 'secondary full')}
 ${prefs.test ? '<div class="prefs">' + btn('testSave', 'Save test report', 'secondary full') + btn('testClear', 'Start the notes again', 'secondary full') + '</div><p>' + testSummary() + '</p>' : ''}
 <p>${saving ? 'It saves itself between fights.' : 'This browser won’t save. Keep the tab open.'}</p>
 ${stage ? '' : '<div class="prefs">' + btn('titleScreen', 'Title screen', 'secondary full') + '</div>'}`
  )
}
function controls() {
  return (
    title('Controls', 'Kestrel 9') +
    '<p>In squad fights, hold the left mouse button to move the map, use the wheel to zoom, and the left and right arrows to turn it.</p><p>To change a shortcut, click it, then press the key you want.</p>' +
    '<div class="prefs">' +
    actions
      // No page has a use for these.
      .filter((k) => !['fleet', 'boarding', 'call'].includes(k))
      .map((k) =>
        btn(
          'bind:' + k,
          labels[k].replace('Ranger', 'Coyote') + ' <kbd>' + (binding === k ? 'Press key' : keyName(k)) + '</kbd>',
          'shortcut ' + (binding === k ? 'selected' : ''),
        ),
      )
      .join('') +
    '</div>' +
    btn('defaults', 'Reset shortcuts', 'secondary full') +
    btn('settings', 'Back', 'primary full')
  )
}
// Three of the screens are printed pages, so nothing in 3D needs drawing behind them.
declare const RANGERS_ART: Record<string, string> | undefined
const art = (name: string) => {
  const path = '/comic/' + name + '.webp'
  return typeof RANGERS_ART === 'undefined' ? path : RANGERS_ART[path]
}
const files = installPortraits(ui, () => g, art)
// Fetch pictures before the page that needs them, so nothing opens on an empty frame.
const warmed = new Set<string>()
function warm(names: string[]) {
  for (const name of names) if (!warmed.has(name)) {
    warmed.add(name)
    new Image().src = art(name)
  }
}
// The logo makes its entrance once, not after every dialog.
let titled = false
setTimeout(() => (titled = true), 3500)
function titleScreen() {
  const tale = savedTale(), second = savedTale(secondKey)
  return `<div class="sheet cover${tale ? ' saved' : ''}${titled ? ' seen' : ''}">
    <img src="${art('yard-cover')}" alt="Brack carries an assault carbine and Hask a scoped rifle as Kestrel 9 rises behind them">
    <h1><span>The Coyotes</span> <b>of Kestrel <i>9</i></b></h1>
    <nav aria-label="Main menu">
    ${tale ? btn('coyotes', '<span>Continue<small>' + (tale.tale?.founding ? 'The First Coyotes' : acts[tale.tale?.mission ?? 1].title) + ' · Day ' + tale.day + '</small></span>', 'lead') : ''}
    ${second ? btn('resumeSecond', 'Second watch · Continue · Day ' + second.day) : finished(tale) ? btn('second', 'New Game Plus') : ''}
    ${tale ? btn('coyotesNew', 'Start new campaign') : btn('coyotes', '<span>Start new<br>campaign</span>', 'lead')}
    ${btn('training', '<span>Training' + (tale || (prefs.ship && prefs.squad) ? '' : '<small>Ship and squad combat</small>') + '</span>')}
    ${btn('watchIntro', 'Watch intro')}
    ${tale && !tale.tale?.founding ? btn('watchMoth', 'Moth’s capture') : ''}
    ${btn('settings', 'Settings')}
    </nav>
    <footer>${btn('audio', icon(prefs.sound ? Volume2 : VolumeX) + (prefs.sound ? 'Sound on' : 'Sound off'))}</footer>
  </div>`
}
// The opening motion-comic film that leads directly into the comic sequence.
let prologue: { done: () => void; elapsed: number; asked: number; paused: boolean; sounded: Set<string> } | undefined
const prologueImages: Partial<Record<PrologueArtId, HTMLImageElement>> = {}
function loadPrologueArt() {
  for (const id of prologueArt) {
    if (prologueImages[id]) continue
    const img = new Image()
    img.src = art(id)
    prologueImages[id] = img
  }
}
function prologueArtReady() {
  return (['intro-1', 'intro-2'] as const).every((id) => {
    const img = prologueImages[id]
    return !!img && img.complete && img.naturalWidth > 0
  })
}
function prologueScreen() {
  return `<div class="prologueHud">
    <canvas class="prologueCanvas" aria-label="Campaign intro sequence"></canvas>
    <div class="prologueBars" aria-hidden="true"></div>
    <div class="prologueTop">
      <p class="cap prologueNote" hidden></p>
      <p class="prologueLabel" hidden></p>
    </div>
    <p class="prologueSfx" hidden></p>
    <div class="prologueTags">
      <span class="prologueTag left" hidden></span>
      <span class="prologueTag right" hidden></span>
    </div>
    <div class="prologueSub" aria-live="polite" hidden>
      <b class="prologueSpeaker" hidden></b>
      <span class="prologueLine"></span>
    </div>
    <div class="prologueCard" hidden></div>
    <div class="prologueFade"></div>
    <div class="openingTools prologueTools">
      ${btn('restartPrologue', 'Replay')}
      ${btn('pausePrologue', prologue?.paused ? 'Play' : 'Pause')}
      ${btn('skipPrologue', 'Skip to comic [Esc]')}
    </div>
    <div class="prologueProgress"><i></i></div>
  </div>`
}
function playPrologue(done: () => void) {
  loadPrologueArt()
  warm(['cell', 'hand1', 'hand2', 'hand3', 'hand4'])
  audio.preloadVoices([0, 1, 10])
  prologue = { done, elapsed: 0, asked: 0, paused: false, sounded: new Set() }
  stage = 'prologue'
  panel = ''
  render()
}
function endPrologue() {
  if (!prologue) return
  const { done } = prologue
  prologue = undefined
  stage = ''
  done()
}
function updatePrologueHud(sample: PrologueSample) {
  const root = ui.querySelector<HTMLElement>('.prologueHud')
  if (!root) return
  const note = root.querySelector<HTMLElement>('.prologueNote')!
  const label = root.querySelector<HTMLElement>('.prologueLabel')!
  const sfx = root.querySelector<HTMLElement>('.prologueSfx')!
  const leftTag = root.querySelector<HTMLElement>('.prologueTag.left')!
  const rightTag = root.querySelector<HTMLElement>('.prologueTag.right')!
  const sub = root.querySelector<HTMLElement>('.prologueSub')!
  const speaker = root.querySelector<HTMLElement>('.prologueSpeaker')!
  const line = root.querySelector<HTMLElement>('.prologueLine')!
  const card = root.querySelector<HTMLElement>('.prologueCard')!
  const fade = root.querySelector<HTMLElement>('.prologueFade')!
  const bar = root.querySelector<HTMLElement>('.prologueProgress i')!
  const c = sample.caption

  note.hidden = !c.note
  if (c.note && note.textContent !== c.note) note.textContent = c.note
  label.hidden = !c.label
  if (c.label && label.textContent !== c.label) label.textContent = c.label

  sfx.hidden = !c.sfx
  if (c.sfx) {
    if (sfx.textContent !== c.sfx) sfx.textContent = c.sfx
    sfx.className = 'prologueSfx ' + (c.sfxTone ?? 'miss')
  }

  const split = sample.split > 0.72
  leftTag.hidden = !split || !sample.leftTag
  if (sample.leftTag && leftTag.textContent !== sample.leftTag) leftTag.textContent = sample.leftTag
  rightTag.hidden = !split || !sample.rightTag
  if (sample.rightTag && rightTag.textContent !== sample.rightTag) rightTag.textContent = sample.rightTag

  sub.hidden = !c.line
  if (c.line) {
    speaker.hidden = !c.speaker
    if (c.speaker && speaker.textContent !== c.speaker) speaker.textContent = c.speaker
    if (line.textContent !== c.line) line.textContent = c.line
  }

  card.hidden = !c.card
  if (c.card && card.textContent !== c.card) card.textContent = c.card

  fade.style.opacity = sample.fade.toFixed(3)
  bar.style.transform = `scaleX(${sample.progress.toFixed(4)})`
}
function paintPrologue(sample: PrologueSample, time: number) {
  const canvas = ui.querySelector<HTMLCanvasElement>('.prologueCanvas')
  if (!canvas) return
  const dpr = Math.min(devicePixelRatio || 1, 2)
  const w = Math.max(1, Math.floor(canvas.clientWidth * dpr))
  const h = Math.max(1, Math.floor(canvas.clientHeight * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  if (ctx) paintPrologueCanvas(ctx, w, h, sample, prologueImages, time, view.animated())
}
function playPrologueFrame(now: number, dt: number) {
  if (!prologue) return
  const p = prologue
  // Wait briefly on frame 0 until the opening artwork has decoded so it never flashes blank.
  if (!p.elapsed && !prologueArtReady() && now - (p.asked ||= now) < 2500) {
    const first = samplePrologue(0, view.animated())
    if (first) {
      paintPrologue(first, 0)
      updatePrologueHud(first)
    }
    return
  }
  if (!p.paused) p.elapsed += dt
  const sample = samplePrologue(p.elapsed, view.animated())
  if (!sample) {
    endPrologue()
    return
  }
  paintPrologue(sample, p.elapsed)
  updatePrologueHud(sample)
  if (!p.paused) {
    for (const cue of prologueAudioCues) {
      if (p.elapsed < cue.at || p.sounded.has(cue.id)) continue
      p.sounded.add(cue.id)
      if (cue.kind === 'bark' && cue.ranger !== undefined && cue.bark) audio.bark(cue.ranger, cue.bark)
      else audio.play(cue.name, { gain: cue.gain ?? 0.8, rate: cue.rate ?? 1, pan: cue.pan ?? 0 })
    }
  }
}
const openingScreen = () => comic ? comicBeat(comic.beats[chapter]) : ''
// A comic told a beat at a time. `done` runs when it's been read or skipped.
// Somebody on the other end of a line, waiting for an answer. The last page has two buttons, and there's no skipping past it.
type Reply = { label: string; small: string; then: () => void }
let comic: { beats: Beat[]; faces: (string | undefined)[][]; done: () => void; last: string; replies?: Reply[]; rung: number } | undefined
const onHold = () => !!comic?.replies && chapter === reel.length - 1
function playComic(written: Beat[], done: () => void, last = 'Carry on', replies?: Reply[]) {
  // The same page, if everybody in it's still alive.
  const beats = g.tale ? without(written, new Set(g.tale.lost)) : written
  if (!beats.length) return done()
  const cast = casting(beats, g.tale?.lost)
  reading = false
  hideMoment()
  comic = { beats, faces: cast, done, last, replies, rung: -9 }
  warm(beats.flatMap((b, i) => 'panels' in b ? b.panels.map((p) => p.art) : 'caption' in b ? b.picture ? [b.picture] : [] : b.illustration ? [b.illustration] : cast[i].filter((name) => name !== undefined)))
  if (g.tale) warm(coming(g))
  // Long enough on each beat to read what's said.
  reel = beats.map((b, i) => {
    if (beats === yardLaunch && launchSeconds[i]) return { seconds: launchSeconds[i] }
    const text = wordsOf(b).join(' ')
    return { seconds: timingOf(b)?.seconds ?? 3 + text.length / 12 }
  })
  stage = 'intro'
  panel = ''
  chapter = 0
  showChapter()
}
function comicBeat(b: Beat) {
  const last = chapter === reel.length - 1
  const tools = `<span class="folio">${chapter + 1} / ${reel.length}</span>` + (chapter ? btn('previousScene', 'Back') : '') +
    (last ? '' : btn('pauseScene', reading ? 'Auto' : 'Pause')) +
    (last ? '' : btn('skipOpening', 'Skip [Esc]')) +
    (last && comic!.replies ? comic!.replies.map((r, i) => btn('replyTo:' + i, `<kbd>${i + 1}</kbd><span>${r.label}<small>${r.small}</small></span>`, 'reply')).join('') : btn('nextScene', last ? comic!.last : 'Next'))
  if ('panels' in b) return speechPage(b.panels.map((p) => ({ ...p, art: art(p.art) })), b.shown, tools, b.all)
  if ('caption' in b) return captionPage(b.caption, b.picture ? art(b.picture) : '', tools, sceneAlt(b.picture ?? ''), b.lowLines, b.faction, b.timing)
  if (b.illustration) return illustratedPage(b.illustration, art(b.illustration), b.lines, tools)
  const person = (side: 0 | 1) => {
    const id: Who = b.cast[side], face = comic!.faces[chapter][side], picture = face && art(face)
    return typeof id === 'string' ? { name: id, art: picture } : { name: profiles[id].name, role: id ? profiles[id].role : 'Captain', art: picture }
  }
  return talkPage([person(0), person(1)], b.lines.map(([who, text]) => ({ side: who === b.cast[0] ? 0 : 1, text })), tools)
}
function backToTitle() {
  stage = 'title'
  render()
}
const watchOpening = () => playComic(yardIntro, backToTitle, 'Back to title')
// How long each beat stays up.
let reading = false
let reel: { seconds: number }[] = []
function showChapter() {
  chapterTime = 0
  if (comic?.beats === yardLaunch && !reading) {
    if (chapter === 0) audio.play('hull-ignition', { gain: 0.65, rate: 0.78 })
    if (chapter === 2) audio.play('transit', { gain: 0.45, rate: 1.15 })
  }
  render()
}
function advanceOpening() {
  if (onHold()) return
  if (++chapter < reel.length) showChapter()
  else endOpening()
}
function endOpening() {
  audio.hush()
  if (comic?.replies && !onHold()) {
    chapter = reel.length - 1
    return showChapter()
  }
  chapter = 0
  chapterTime = 0
  if (comic) {
    const { done } = comic
    comic = undefined
    reel = []
    stage = ''
    return done()
  }
}
function modal() {
  switch (panel) {
    case 'settings':
      return settings()
    case 'controls':
      return controls()
    case 'training':
      return (
        title('Training', 'Simulator') +
        '<p>Two guided drills with Brack. Nothing in here touches your campaign.</p>' +
        btn('tutor:ship', '<span>Ship combat' + (prefs.ship ? ' <b class="mint">Done</b>' : '') + '<small>Targeting, fire locks, power, missiles, dodging, repairs and boarding. About three minutes.</small></span>' + icon(ArrowRight), 'secondary full told') +
        btn('tutor:squad', '<span>Squad combat' + (prefs.squad ? ' <b class="mint">Done</b>' : '') + '<small>Cover, flanking, suppression, grenades, healing, overwatch and prisoners. About four minutes.</small></span>' + icon(ArrowRight), 'secondary full told') +
        btn('', 'Close', 'secondary full')
      )
    case 'mode':
      return title('Choose your watch','New campaign')+modes.map((label,i)=>btn('watchMode:'+i,'<span>'+label+'<small>'+['Nobody’s taken prisoner. Anybody but you can die.','Adaptive enemies. Defeat costs 50 CR. Anybody but you can die.','Harder fights. Defeat costs 120 CR. Anybody but you can die.'][i]+'</small></span>',i===1?'primary full told':'secondary full told')).join('')+btn('','Cancel','secondary full')
    case 'second': {
      const previous = savedTale()
      if (!previous || !finished(previous)) return btn('', 'Cancel')
      return title('Second watch', 'New Game Plus') +
        '<p>Brack starts as Sergeant with Dutch, Moth and Teller. Cut the power feed before taking the black box. The first surviving bond among the starting crew carries over. Money, equipment and injuries reset. Halfway’s clamps release in reverse order. A veteran Cantor commands the War-Hall.</p><p>' +
        (previous.tale!.heart === 'ship' ? 'The evacuation taught Munoz to pack an extra dressing for every boarding.' : 'Brack gets an extra opening action on story decks.') +
        '</p><p>Same difficulty. Separate save. Your first ending and flight log stay here.</p>' +
        btn('beginSecond', 'Take the second watch', 'primary full') + btn('', 'Cancel', 'secondary full')
    }
    case 'afresh':
      return (
        title('Start new campaign?', 'The Coyotes') +
        (savedTale(secondKey) ? '<p class="warning">This replaces the original campaign. Your second watch is safe.</p>' : '<p class="warning">This replaces your saved campaign.</p>') +
        btn('coyotesAgain', 'Start new campaign ' + icon(ArrowRight), 'primary full') +
        btn('', 'Cancel', 'secondary full')
      )
    default:
      return ''
  }
}

function render() {
  if (tactical) fitField(tactical)
  // Redrawing the screen shouldn't lose your place on it.
  const at = (document.activeElement as HTMLElement | null)?.dataset?.act
  redraw()
  if (at && document.activeElement === document.body)
    ui.querySelector<HTMLElement>(`[data-act="${CSS.escape(at)}"]`)?.focus({ preventScroll: true })
}
// The crew’s own song belongs to the title. The ending has a slow, sad version of it. The opening's about a war, so it gets the tense one.
// Comics in between keep whatever the ship was playing, so the story doesn’t stop for them.
function tune(): audio.Track | '' {
  const score = timingOf(comic?.beats[chapter])?.score
  if (score !== undefined) return score
  // Everything stops but the phone.
  if (comic?.replies || quietScene(comic?.beats)) return ''
  if (comic?.beats === yardLaunch) return chapter < 4 ? '' : 'bridge'
  if (stage === 'prologue') return 'reckoning'
  if (comic && (tactical || comic.done === begin || !g.tale)) return 'reckoning'
  if (stage && !comic) return 'title'
  // Nobody's fired yet.
  if (!tactical && battle && sizing === battle) return 'reckoning'
  if (!tactical && !battle && !comic && place.muster) return 'reckoning'
  if (tactical) return 'squad'
  if (battle) return 'ship'
  // Nobody wants a tune just then.
  if (g.tale && mourned(g.tale) !== undefined) return ''
  const aboard = g.tale ? mood(g.tale) : 'bridge'
  return aboard === 'bridge' && place.tab === 'map' ? 'map' : aboard
}
// What's said next, whatever anybody else was going to say.
function cutIn(lines: [string, number | string, string][]) {
  airwaves.urgent.unshift(...lines)
  airwaves.line = undefined
  airwaves.until = 0
}
// Dovi, in the middle of the battle at Anchor-Point.
let oneLeft: { of: Battle; at: number } | undefined
function doviDue(b: Battle) {
  if (oneLeft?.of !== b && b.enemies.filter((e) => e.hp > 0 && !e.captured).length === 1) oneLeft = { of: b, at: b.elapsed }
  // ?fight=tale-black&now rings as soon as it's started.
  const early = !!trial && wanted.has('now') && !g.tale?.watch?.dovi && mission.id === dovi.during && b.elapsed > 4
  if (!early && (oneLeft?.of !== b || !dovi.rings(b, mission.id, g.tale, oneLeft.at))) return
  b.paused = true
  const back = (how: dovi.Dovi) => {
    dovi.answerDovi(g.tale!, b, how)
    if (how === 'through') audio.play('blast', { gain: 0.6, vary: 0 })
    cutIn(dovi.after[how])
    b.paused = false
    render()
  }
  playComic(dovi.ringing, () => {}, '', [
    { label: dovi.answers.through, small: 'Nobody’s flying while she talks. −' + dovi.cost(b) * hullBlock + ' hull', then: () => playComic(dovi.through, () => back('through'), 'Back to the fight') },
    { label: dovi.answers.left, small: 'Keep fighting', then: () => back('left') },
  ])
}
// Whoever's still on the line at the end of the last mission.
const askElsie = (how: 'ship' | 'line', then: (how: elsie.Elsie) => void) => playComic(elsie.calling, () => {}, '', [
  { label: elsie.answers.off, small: 'It ends now', then: () => playComic(elsie.click, () => then('off'), 'Carry on') },
  { label: elsie.answers.on, small: elsie.price[how], then: () => playComic(elsie.hello, () => then('on'), 'Carry on') },
])
const quietScene = (beats?: Beat[]) => !!beats && ([dovi.through, elsie.click, elsie.hello, elsie.goodnight] as Beat[][]).includes(beats)
function elsieDue() {
  const t = g.tale!
  if (elsie.due(t)) return askElsie('ship', (how) => {
    t.watch!.elsie = how
    save()
    render()
  }), true
  if (elsie.saying(t)) return playComic(elsie.goodnight, () => {
    readComic(t, 'night-night')
    save()
    render()
  }, 'Good night'), true
  return false
}
// Meeting Hollis, what comes of her call, and the first night after it. True if one of them's playing.
function hollisDue() {
  const t = g.tale!
  const play = (beats: Beat[], then: () => void, last?: string) => {
    playComic(beats, () => {
      then()
      save()
      render()
    }, last)
    return true
  }
  if (settled(t)) return play(afterwards[t.watch!.hollis!.how!], () => sail(g), 'On to Anchor-Point')
  if (t.news || t.trip || t.report || unread(t) || ringing(t)) return false
  if (place.tab === 'map' && !place.flight && meet(t)) return play(hello, () => met(t), 'Look at the map')
  if (nightDue(t)) return play(night(t), () => void (t.watch!.hollis!.told = true))
  const after = followUp(t)
  if (after) return play(after.beats, after.then)
  return false
}
function redraw() {
  if (film || vista) return
  const f = g.tale?.founding
  document.body.classList.toggle('grounded', stage === 'title' || comic?.beats === yardIntro ||
    (!!f && (f.leg === undefined ? !f.stage : f.leg < 2)))
  document.body.classList.toggle('coyotes', (!!g.tale || !!tutor) && !stage)
  if(consoleView && (!battle || tactical || stage)){
    consoleView.destroy()
    consoleView=undefined
    fighting=undefined
    squadron=false
  }
  audio.music(tune())
  if (stage) {
    ui.innerHTML =
      stage === 'prologue'
        ? prologueScreen()
        : stage === 'intro'
          ? openingScreen()
          : titleScreen() + (panel ? `<div class="scrim over"><section class="panel">${modal()}</section></div>` : '')
    return
  }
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
  callThem(g.tale?.names)
  if (g.tale) {
    if (g.tale.founding) {
      const t = g.tale
      const { stage: job, failed } = g.tale.founding
      const finishScene = (key: string) => {
        readComic(t, key)
        save()
        render()
        if (key === 'founders-2' && !prefs.still) ui.querySelector('.localSky')?.classList.add('departure')
      }
      const { leg, care } = g.tale.founding
      if (leg !== undefined) {
        const scene = nextFoundingScene(leg, care, t.heard, t.at)
        if (scene) return playComic(scene.beats, () => {
          if (scene.joins) welcome(g)
          if (scene.key === 'founders-2') place = { ...ashore(), tab: 'map' }
          finishScene(scene.key)
        }, scene.key === 'founders-1' ? 'Prepare to launch' : scene.key === 'founders-2' ? 'Open the map' : 'Continue')
      } else {
        if (!failed && job === 1 && !t.heard.includes('yard-launch'))
          return playComic(yardLaunch, () => finishScene('yard-launch'), 'Review Running on Fumes')
        if (job === 2 && !g.tale.founding.dock && !t.heard.includes('yard-dock'))
          return playComic(emberley, () => finishScene('yard-dock'), 'Get Brack Back')
        if (job === 2 && g.tale.founding.dock && !t.heard.includes('yard-carried'))
          return playComic(carried, () => finishScene('yard-carried'), 'Review The Surgeon')
        if (job === 3 && g.tale.founding.care && !t.heard.includes('yard-quiet'))
          return playComic(quietNight, () => finishScene('yard-quiet'), 'Review Spare Parts')
        if (!failed && job === 4 && !t.heard.includes('yard-grist'))
          return playComic(gristReturns, () => finishScene('yard-grist'), 'Choose a contract')
        if (job === 5 && !t.heard.includes('yard-juno'))
          return playComic(firstSignal, () => finishScene('yard-juno'), 'Review the rescue')
      }
      if (job === 6 && !t.heard.includes('yard-moth'))
        return playPrologue(() => playComic(mothAboard, () => finishScene('yard-moth'), 'Read the offer'))
      view.bridge()
      ui.innerHTML = foundingPage(g, art, place) + (panel ? `<div class="scrim over"><section class="panel">${modal()}</section></div>` : '')
      return
    }
    const page = specialPage(), special = page && shipbook(g, page, art)
    if (special) {
      view.bridge()
      ui.innerHTML = special
      return
    }
    screen = ''
    if (!panel && elsieDue()) return
    // Whoever didn't come home comes before anything else that's waiting.
    const late = mourned(g.tale)
    if (late !== undefined && !place.flight) {
      view.bridge()
      ui.innerHTML = farewellPage(g, late, art) + (panel ? `<div class="scrim over"><section class="panel">${modal()}</section></div>` : '')
      if (lastLeaf !== 'rest' + late) ui.querySelector('.aboard')?.classList.add('turned')
      lastLeaf = 'rest' + late
      return
    }
    if (!panel && hollisDue()) return
    // A comic that's due plays before the page it opens.
    const due = !panel && !g.tale.report && !ringing(g.tale) && unread(g.tale)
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
    const leaf = [place.desk, g.tale.step, !!g.tale.news, !!g.tale.report, place.tab, place.talk, place.said, place.call, place.who, place.part, place.room, place.launch, place.favour, place.muster?.job, !!g.tale.trip].join()
    const top = leaf === lastLeaf ? ui.querySelector('.o-panel, .aboard:not(.one)')?.scrollTop ?? 0 : 0
    const turned = leaf !== lastLeaf
    lastLeaf = leaf
    warm(coming(g))
    ui.innerHTML = aboard(g, place, { btn, art: (name) => name.startsWith('/') ? name : art(name) }) +
      (panel ? `<div class="scrim over"><section class="panel">${modal()}</section></div>` : '')
    ui.querySelector('.o-panel, .aboard:not(.one)')?.scrollTo(0, top)
    if (g.tale.report?.kind === 'ship') fillShips(ui, prefs.light, look(g.tale))
    if (turned) ui.querySelector('.aboard')?.classList.add('turned')
    helm(ui, prefs.light)
    if (place.focusTrack && place.tab === 'map') {
      findShip(ui, place.item)
      delete place.focusTrack
    }
    return
  }
}
// A guided drill borrows the whole game and gives it back afterwards.
let tutor: { drill: Drill; step: number; over: boolean; note?: string; until?: number; g: Campaign; stage: 'title' | 'prologue' | 'intro' | ''; panel: string; mission: Mission } | undefined
// The campaign's fights and the squad drill share a screen: the deck, and the crew along the bottom.
const wideDeck = () => tutor ? tutor.drill === 'squad' : !!g.tale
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
    fight.insertAdjacentHTML('beforeend', `<div class="scrim"><section class="panel drillOver paper">
      <h2>Drill complete</h2>
      <div class="voice">${portrait(0)}<p><small class="gold">Brack</small>“${endings[drill]}”</p></div>
      <div class="actions">${btn('tutor:' + other, other === 'ship' ? 'Ship combat drill' : 'Squad combat drill', 'secondary')}${btn('tutorEnd', (tutor.stage ? 'Back to menu ' : 'Back to the ship ') + icon(ArrowRight), 'primary')}</div></section></div>`)
    return
  }
  const lesson = lessons[drill][n]
  const text = lesson.text.replace(/\{(\w+)\}/g, (_, k) => '<kbd>' + keyName(k as Action) + '</kbd>')
  // On the deck it's a balloon, the same as when anybody else talks. The step's name is already at the top.
  if (drill === 'squad') fight.insertAdjacentHTML('beforeend', `<aside class="radio coaching" aria-live="polite">${portrait(0)}<div><small class="gold">Brack</small><p>${text}</p>${tutor.note ? '<p class="nudge">' + tutor.note + '</p>' : ''}</div></aside>`)
  else fight.insertAdjacentHTML('beforeend', `<aside class="coach ${drill}" aria-live="polite">${portrait(0)}<div>
    <small><span class="gold">Brack</span> · ${n + 1} of ${lessons[drill].length}</small><h4>${lesson.title}</h4><p>${text}</p>${tutor.note ? '<p class="nudge">' + tutor.note + '</p>' : ''}
    <div>${lesson.done ? '' : btn('tutorNext', 'Continue ' + icon(ArrowRight), 'primary')}${btn('tutorEnd', 'Leave drill', 'quiet')}</div></div></aside>`)
  consoleView?.root.querySelectorAll('.coached').forEach(el => el.classList.remove('coached'))
  for (const selector of lesson.spot ?? []) {
    const found = [...ui.querySelectorAll<HTMLElement>(selector), ...consoleView?.root.querySelectorAll<HTMLElement>(selector) ?? []].filter((el) => !el.closest('[hidden]'))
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
let readingOrders = false
function missionContext() {
  const t = g.tale!
  const side = sideJob(mission.id)
  const chapter = acts[t.mission]
  const brief = briefs[t.mission]
  const why = t.founding ? mission.briefing
    : side ? profiles[side.who].name + ' · ' + side.ask
    : mission.id === ambush ? 'Raiders have blocked our route. Clear the lane to resume the journey.'
    : mission.id === 'breakout' ? 'One of our crew is being held here. Get them back to the ship.'
    : [chapter.first, chapter.second].includes(mission.id) ? brief.who + ' · ' + brief.job + '. ' + brief.why
    : mission.briefing || mission.location
  const objective = tactical ? stages(tactical).filter(s => s.state !== 'done').map(s => s.text).join(' → ')
    : battle ? battleGoal(battle, onClock) : ''
  return '<h2>' + escapeText(mission.title) + '</h2><p>' + escapeText(why) +
    '</p><p><strong>Orders · ' + escapeText(objective) + '</strong></p>' +
    (tactical ? dangers(tactical).map(line => '<p>' + escapeText(line) + '</p>').join('') : '')
}
// You left. Nobody threw you out.
function combatHead(label: string, controls = '') {
  return `<div class="combatHead"><div><small class="gold">${label}</small><h3>${tutor?.drill === 'squad' ? 'Squad combat drill' : tactical?.drill ? formations[tactical.force].name + ' drill' : mission.title}</h3></div>
  ${controls}${btn('retreat', tactical?.defending ? 'Abandon deck' : battle?.boarding ? 'Extract squad' : 'Withdraw', 'secondary')}</div>`
}
function withdrawBox() {
  if (!withdrawing) return ''
  if (readingOrders) return '<div class="scrim"><section class="panel paper">' + missionContext() +
    '<div class="actions">' + btn('resume', 'Back to the fight', 'primary') + btn('retreat', 'Withdraw', 'secondary') + '</div></section></div>'
  const extract = battle?.boarding
  const note = g.tale && !tutor
    ? 'We go home without the money. We can always come back.'
    : tutor
    ? 'You can start it again from the title screen or the simulator.'
    : tactical?.drill
    ? 'End the drill and return to the simulator. Your campaign is unchanged.'
    : tactical?.defending
    ? 'The charges will detonate. Surviving Rangers return to Kestrel 9 and the fleet fight pauses.'
    : extract && !battle?.captureOnly
      ? 'Return to the paused battle without a prize. The shuttle cannot launch again during this fight.'
      : 'Return to port without the reward. It costs a day and 10 morale' + (mission.story ? ', and this port will think less of you.' : '.')
  return `<div class="scrim"><section class="panel${wideDeck() && tactical ? ' paper' : ''}"><h2>${tutor ? 'Leave the drill' : tactical?.defending ? 'Abandon deck' : extract ? 'Extract squad' : 'Withdraw'}?</h2><p>${note}</p><div class="actions">${btn('leave', tutor ? 'Leave' : tactical?.defending ? 'Abandon' : extract ? 'Extract' : 'Withdraw', 'secondary')}${btn('resume', 'Stay', 'primary')}</div></section></div>`
}
let consoleView: ReturnType<typeof mountBridge> | undefined
let fighting: Battle | undefined
let squadron = false
// Whether the rarer orders on the deck are unfolded, and the longer-term notes in the corner.
let moreOrders = false, moreNotes = false
// Whether the special orders are unfolded, and whose card is open before a fight.
let special = false
let scouting: { b: Battle; i: number } | undefined
const seconds = (n: number) => Math.max(1, Math.ceil(onClock(n))) + 's'
const numbered = (b: Battle, i: number) =>
  b.enemies[i].name + (b.enemies.some((x, n) => n !== i && x.name === b.enemies[i].name) ? ' ' + (i + 1) : '')

// What this one's for, and how it's going.
function aimStrip(b: Battle) {
  const s = status(b, onClock), a = b.aim
  if (!s) return ''
  return `<span class="hold aim${s.bad ? ' bad' : ''}" style="--part:${Math.round(100 * s.part)}%">${escapeText(s.text)}</span>` + (a?.kind !== 'guard' ? '' :
    btn('b-cover', a.cover ? 'Covering · ' + seconds(a.cover) : a.wait ? 'Cover in ' + seconds(a.wait) : 'Cover', b.enemies.some((e) => e.big && e.to === 'w') && canCover(b) ? 'alert' : '', !canCover(b), 'Get in front of them. Everything meant for them hits you'))
}
// Brack gives the orders himself, from the top of the page. Anything else he says in a ship fight goes in the same balloon.
const brackTalking = (b: Battle) => b.watchPlan && !b.firstFlight && !(b.star && hidden(b.star)) && tuned === b && airwaves.line?.[1] === 0 ? airwaves.line[2].replace(/[“”]/g, '') : ''
const brackSays = (b: Battle) => b.watchPlan ? `<div class="captain"><i style="background-image:url(${art('who0')})"></i><div class="says"><small>Brack</small>${extraOrders(b, special, brackTalking(b))}</div></div>` : ''
// The new campaign's strip: who's out there, and the one thing you have to do in time.
function starOrders(b: Battle, s: NonNullable<Battle['star']>) {
  const dark = hidden(s), threat = b.enemies[0], coming = threat.big && armed(threat)
  return `<span class="hold aim" style="--part:${Math.round(100 * Math.min(1, s.gone))}%">${dark ? 'Round the star' : 'To the star'}</span>` +
    '<small></small>' +
    (coming || b.dodging ? btn('evade', b.dodging ? 'Dodging' : (canDodge(b) ? 'Dodge' : 'Can’t dodge') + ' · ' + seconds(impactTime(threat)), canDodge(b) ? 'alert heavy' : '', !canDodge(b), 'Get out of the way of a heavy salvo') : '') +
    (dark ? '' : brackSays(b))
}
function crewOrders(b: Battle) {
  if (b.star) return starOrders(b, b.star)
  if (b.firstFlight) return aimStrip(b)
  const threat = b.enemies[locking(b)], coming = threat?.to === 'p'
  const next = waiting(b).map((i) => b.enemies[i].name)
  // One for each fight that's going on. Pressing it swings the view round.
  const ships = !b.wing.length ? '' : [kestrel, ...b.wing.keys()].map((n) => {
    const a = b.wing[n], foe = b.enemies[foeOf(b, n)]
    const mine = a ? a.name : 'Kestrel 9', left = a ? a.d.us.hull / a.d.us.max : b.hp / b.full
    const sunk = a && !afloat(a), helping = a && a.foe < 0
    return btn('swing:' + n, `${mine}<em>${sunk ? 'Out' : helping ? 'With you' : 'v ' + foe.name}</em><i style="--us:${100 * left}%;--them:${helping || sunk ? 0 : (100 * foe.hp) / foe.max}%"></i>`,
      'contact' + (b.watch === n ? ' active' : ''), !!(sunk || helping), [a?.why, sunk || helping ? '' : 'Watch ' + mine].filter(Boolean).join(' '))
  }).join('')
  // Dodge is only there when there's something to dodge.
  const label = b.dodging ? 'Dodging' : (canDodge(b) ? 'Dodge' : 'Can’t dodge') + ' · ' + seconds(threat ? impactTime(threat) : 0)
  return aimStrip(b) + ships + '<small>' + (next.length ? 'Next: ' + escapeText(next.join(', ')) : '') + '</small>' +
    (b.flee ? '<span class="hold">Hold on · ' + seconds(b.flee - b.elapsed) + '</span>' : '') +
    (coming || b.dodging ? btn('evade', label, coming && canDodge(b) ? 'alert heavy' : '', !canDodge(b), 'Get out of the way of a heavy salvo') : '') +
    brackSays(b)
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
              ship.hp ? (ship.big ? 'Heavy in ' + seconds(impactTime(ship)) : 'Select target') : '',
            ),
          )
          .join('')
  const threat = b.enemies[locking(b)]
  const warning = threat?.to === 'p' ? 'Heavy · ' + stationNames[threat.room] + ' in ' + seconds(impactTime(threat)) : ''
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
    (threat?.to === 'p' || b.dodging ? btn(
      'evade',
      b.dodging ? 'Dodging' : b.thrust ? 'Dodge ' + seconds(b.thrust) : 'Dodge',
      canDodge(b) ? 'alert heavy' : '',
      !canDodge(b),
      'Evade a heavy salvo',
    ) : '') +
    (g.tale || tutor ? '' : btn(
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
      : '')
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
// The first page of a ship fight says who they are.
let sizing: Battle | undefined
function renderBattle(b: Battle) {
  if (sizing === b) {
    view.bridge()
    ui.innerHTML = foesPage(b, mission.title, mission.location, art, { picked: ordering, open: scouting?.b === b ? scouting.i : undefined }) + withdrawBox()
    fillShips(ui, prefs.light, b.hull.replace('kestrel-hull', ''))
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
      cinematic: prefs.cinema && !tutor,
      command: (id) => {
        audio.unlock()
        command(id)
      },
      sound: () => prefs.sound,
      name: (i) => numbered(b, i),
      orders: () => ordersStrip(b),
      play: audio.ordnance,
      info: () => b.firstFlight
        ? missionContext() + '<h1>Running on one railgun</h1><p>Click the raider’s <strong>Reactor</strong>, then <strong>Fire</strong>. A hit opens the lane. Reach the station or destroy the raider to win.</p>' +
          '<p><strong>Lock fire</strong> repeats each time the bar fills. Click the lock again to release it. Select our <strong>Weapons</strong> to charge faster.</p>' +
          '<p>Use <strong>Pause</strong> to plan. You can aim while paused. We have no shields, so hits go straight to the hull.</p>'
        : b.star
        ? missionContext() + '<h1>Sira says</h1><p>“It’s black on black. You can only hit it when the star flashes. It can’t see us then, either.”</p>' +
          '<p>“Hit its <strong>Weapons</strong> and it stops shooting. Hit its <strong>Reactor</strong> and we get away faster. It mends both.”</p>' +
          '<p>“<strong>Lock fire</strong> waits for the light by itself.”</p>' +
          '<p>“Once we’re dark, <strong>' + keyName('evade') + '</strong> starts and stops the engines. Run them in the flash. It can’t hear a thing over the star.”</p>'
        : g.tale && !tutor
        ? missionContext() + (b.wing.length ? '<h1>On our side</h1>' + b.wing.map((a) => '<p><strong>' + escapeText(a.name) + '</strong> ' + escapeText(a.why) + '</p>').join('') : '') + '<h1>Brack says</h1><p>“Flak for shields. Railgun for hull. Missiles don’t care about shields. Ion shuts things off.”</p>' +
          '<p>“Pick a red part of her ship, then <strong>Fire</strong>, or <strong>Lock fire</strong> to keep at it.”</p>' +
          '<p>“Pick a part of ours, and Munoz fixes that first.”</p>' +
            '<p>Lock all points every gun at the red part you’ve picked. If armour forms there, pick another and press it again. When they start a special attack, that button turns orange and points every gun at the weak spot. A hit stops the attack.</p>' +
            '<p>Dodge appears for heavy salvos. Pause and open Special orders to brace, vent fires or spend two shield cells on an instant main gun charge.</p>'
        : '<h1>' +
        escapeText(mission.title) +
        '</h1><p><strong>Target</strong> a red system, then Fire once or Lock Fire to repeat. Each gun remembers the ship and system. Click a lock again to release it.</p>' +
        '<p><strong>Flak</strong> strips shields. Railguns tear through bare armour. Missiles bypass shields and ion bursts jam a system for ten seconds.</p>' +
        '<p>Select a Kestrel 9 system for reserve power and priority repairs. Watch for a heavy salvo and dodge before it lands.</p>' +
        '<p><strong>' +
        keyName('pause') +
        '</strong> pauses. <strong>1–4</strong> fire, <strong>Shift + 1–4</strong> lock. The battle clock stops while this page is open.</p>',
      leave: tutor ? 'tutorEnd' : 'retreat',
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
// Set while the crew's strip is wanted without the deck behind it.
let strip = false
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
  const busy = !!vista || withdrawing || squadron || consoleView?.busy || battle?.intrusion === 'alert' || battle?.plight?.state === 'calling'
  if (airwaves.line && (busy || gap > 0.5)) airwaves.until = Math.max(airwaves.until + gap, now + 3.5)
  if (busy) return
  // A line from two rounds back is old news.
  if (tactical && airwaves.line && tactical.round > onRound + 1) airwaves.until = 0
  const watch = battle?.watchPlan
  if (watch && watch.target >= 0 && !watch.blocked && watch.mission <= 2)
    interrupt(airwaves, ['intercept', 0, 'Hit the orange button. It swings all four guns round. We need a hit before the clock runs out.'])
  if (battle?.star?.state === 'found') interrupt(airwaves, ['found', caretaker, 'There you are.'])
  if (battle?.star?.kettle === 'whistling' && !airwaves.said.has('kettle')) {
    airwaves.until = 0
    interrupt(airwaves, ['kettle', 4, 'Captain. The kettle.'])
    interrupt(airwaves, ['kettle2', 0, 'Who puts a kettle on?'])
  }
  if (watch?.rival && !battle!.star && battle!.elapsed > 3 && !airwaves.said.has('adjuster')) {
    const target = parts[watch.armour]
    const line =
      watch.mission < 5
        ? 'We fitted extra plate over ' + target + '. Thought you’d want to know.'
        : watch.mission < 9
          ? 'Your file needs another drawer. Still favouring ' + target + '?'
          : 'I kept your first report, Captain. Look how far you’ve come. Mind the plate on ' + target + '.'
    interrupt(airwaves, ['adjuster', 'The Adjuster', line])
  }
  if (battle?.plight?.state === 'lost') interrupt(airwaves, ['plight', 'Open channel', plights[mission.id].quiet])
  if (tactical) {
    const d = tactical.detail
    // Whatever they were saying, the ship's more interesting.
    if (inYard(tactical) && awake(tactical) && !airwaves.said.has('lit' + awake(tactical))) airwaves.until = 0
    if (inYard(tactical) && awake(tactical)) interrupt(airwaves, awake(tactical) > 1 ? ['lit2', 0, 'Can you fly one of these?'] : ['lit1', 1, 'Brack. Something in there just turned over.'])
    const word = tactical.order?.state
    if ((word === 'run' || word === 'deal') && airwaves.line?.[0] === 'r1') airwaves.until = 0
    if (tactical.brig && tactical.brig.state !== 'ask' && airwaves.line?.[0] === 'board') airwaves.until = 0
    if (tactical.brig && (tactical.brig.state !== 'quiet' || !tactical.sneak) && /^r\d/.test(airwaves.line?.[0] ?? '')) airwaves.until = 0
    if (unkeyed(tactical)) {
      if (!airwaves.said.has('keyed')) airwaves.said.add('r1'), airwaves.until = 0
      interrupt(airwaves, ['keyed', 0, 'Key’s out. Stay up here. Let them climb.'])
    }
    if (atDock(tactical) && outage(tactical)) {
      // Nobody needs telling where the power board is now.
      if (!airwaves.said.has('dark')) for (const old of ['dark', 'r1', 'r01']) airwaves.said.add(old), airwaves.until = 0
      const [brack, hask] = [0, 1].map((id) => tactical!.units.find((u) => u.id === id && !u.hostile))
      if (brack?.hp && hask?.hp && distance(brack.pos, hask.pos, tactical.field) <= 3) for (const beat of [['meet', 0, 'You missed your ship, Hask.'], ['meet2', 1, 'I know. Keep walking.']] as const) interrupt(airwaves, [...beat])
    }
    if (d) {
      if (d.id === 'tale-hull' && tactical.round === 2)
        interrupt(airwaves, ['teams', 0, 'Keep Hask close to Grist. They can pin a room together.'])
      const pair = d.bonds.find((key) => key.split(':').every((i) => tactical!.units.some((u) => !u.hostile && u.id === Number(i) && u.hp)))
      if (pair && tactical.round === 2) {
        const [a, b] = pair.split(':').map(Number)
        interrupt(airwaves, ['bond', a, profiles[b].name + ', stay close. My turn to bring you home.'])
      }
      if (d.barrage && d.support && tactical.round === 1)
        interrupt(airwaves, ['gunner', 'Kestrel 9', 'We remember the tow, Captain. Give us a target.'])
      for (const [key, who, line] of voices(tactical)) interrupt(airwaves, [key, who, line])
    }
    if (tactical.stop && tactical.units.some((u) => u.role === adjuster && !u.inbound && u.hp)) interrupt(airwaves, ['crane', g.rival.met ? 'Crane' : 'The woman in the grey coat', tactical.stop])
    if (calling(tactical)) interrupt(airwaves, ['hail', call(tactical)!.from, call(tactical)!.plea])
    if (tactical.side?.state === 'lost') interrupt(airwaves, ['lost', tooSlow, callFor(tactical.side.id).lost])
  }
  const here = (id: number) => {
    const t = g.tale
    if (!t) return g.roster.members[id].hired
    // She's flying. She's just not talking.
    if (id === 4 && dovi.silent(t)) return false
    if (tactical) return tactical.units.some(u => !u.hostile && u.id === id && u.hp > 0)
    return company(t).includes(id) && !t.lost.includes(id) && id !== t.watch?.prisoner &&
      !(id === 3 && t.pact === 'lent' && t.mission < 9)
  }
  // The crew only mention something if nobody else is talking.
  // A heavy salvo is the exception. It won't wait for anybody to finish.
  const incoming = battle && !tactical && g.tale ? shipNotice(battle, mission.id, airwaves.said, here) : undefined
  if (incoming && ['heavy', 'jam', 'plate'].includes(incoming[0])) {
    interrupt(airwaves, incoming)
    airwaves.until = 0
  } else if (g.tale && !airwaves.line && !airwaves.urgent.length) {
    const u = tactical && active(tactical)
    const word = tactical
      ? deckNotice(tactical, mission.id, airwaves.said, !!u?.ap && living(tactical, true).some((v) => spotted(tactical!, v.pos) && chance(tactical!, u, v) > 0))
      : incoming
    // The opening line of the job goes first.
    if (word && (!tactical || airwaves.said.size)) {
      interrupt(airwaves, word)
      if (word[0] === 'reminder' && tactical?.detail?.quarrel) tactical.detail.quarrel.told = 2
    }
  }
  // Who turns up late depends on who you left until last.
  const script = mission.id + '.' + (tactical?.slip ? 'slip' : g.tale?.late)
  if (!listen(airwaves, Object.hasOwn(beats, script) || tactical?.slip ? script : mission.id, at, now, here)) return
  onRound = tactical?.round ?? 0
  if (airwaves.line) audio.play('radio', { gain: 0.5 })
  showRadio()
}
const tooSlow = 'Too late', caretaker = 'The caretaker'
function showRadio() {
  ui.querySelector('.radio:not(.coaching)')?.remove()
  if (battle?.deploying) return
  const line = airwaves.line, fight = ui.querySelector('.fight')
  if (!line || !fight || (battle && outcome(battle)) || tuned !== (battle ?? tactical) || (battle && tactical) || (battle && brackTalking(battle))) return
  const [, who, text] = line
  const face = typeof who === 'number' ? portrait(who) : drawnFace(who) ? `<span data-crew="${drawnFace(who)}" class="portrait drawn" style="background-image:url(${art(drawnFace(who)!)})"></span>` : '<span class="set">' + icon(Radio) + '</span>'
  fight.insertAdjacentHTML('beforeend', `<aside class="radio" role="status">${face}<div><small class="gold">${typeof who === 'number' ? profiles[who].name : who}</small><p>${who === tooSlow ? text : '“' + text.replace(/[“”]/g, '') + '”'}</p></div></aside>`)
}
// What you hear beside the star. It ticks, and it ticks faster when the beam's nearly round.
let hushed: Battle | undefined, ticked = 0, droned = 0, pinged = 0
function hearStar(b: Battle, was: NonNullable<Battle['star']>) {
  const s = b.star!, now = performance.now(), dark = hidden(s)
  if (flashing(s) && !flashing(was)) audio.play('flare', { gain: s.state === 'away' ? 1 : 0.6, rate: s.state === 'away' ? 0.75 : 1, vary: 0 })
  if (s.state === 'dark' && was.state === 'hunted') {
    showMoment({ kind: 'last', who: 4, title: 'Everything off', say: 'No lights. No guns. And nobody touches the kettle.', cue: 0 })
    audio.play('shield', { gain: 0.6, rate: 0.35, vary: 0 })
    // The band stops as well.
    audio.quiet(600, 0.05)
    hushed = b
    airwaves.until = 0
  }
  if (s.state === 'found' && was.state !== 'found') {
    airwaves.until = 0
    audio.play('boom', { gain: 0.8, vary: 0 })
    audio.play('alert', { gain: 0.55 })
  }
  if (s.state === 'away' && was.state !== 'away') airwaves.until = 0
  if (b.paused || outcome(b)) return
  if (!flashing(s) && now > ticked) {
    ticked = now + 130 + 95 * s.next
    audio.play('tick', { gain: dark ? 0.5 : 0.3, vary: 0 })
  }
  if (now > droned && (s.burn || s.kettle === 'whistling')) {
    droned = now + 800
    if (s.burn) audio.play('hull-ignition', { gain: 0.3, rate: 0.4 })
    if (s.kettle === 'whistling') audio.play('kettle', { gain: 0.7, vary: 0.01 })
  }
  // It's got a voice of its own, and it gets louder.
  if (dark && s.state !== 'away' && now > pinged) {
    pinged = now + 3400
    audio.play('ping', { gain: 0.15 + 0.7 * overhead(s), rate: s.state === 'found' ? 1.5 : 1, vary: 0 })
  }
}
// The last few things that happened on this deck. Hover the ticker to read them.
const history: string[] = []
let historian: Tactical | undefined
// The strip stays up while the camera's on one of yours, so the next order needn't wait for the last one.
function ordersUnder(t: Tactical) {
  strip = true
  try { return renderTactics(t) || '' }
  finally { strip = false }
}
function startFilm(t: Tactical, orders = '') {
  const action = new ActionCamera(t, t.cues.splice(0))
  ui.innerHTML = `<div class="actionScreen${orders ? ' fight lean ordering' : ''}" style="--swell:${swell().toFixed(3)};--strip:${crewbar()}px">
    <div class="actionTop">${icon(Film)}<small>Action camera</small><i></i><span>${t.drill ? formations[t.force].name + ' drill' : mission.title}</span>
    ${btn('skip', 'Skip [Space] ' + icon(SkipForward), 'secondary')}</div>
    <div class="actionBottom"><small></small><h3></h3><h3 class="mark"></h3><strong></strong><div class="actionProgress"></div></div>${orders}</div>`
  view.beginAction(t, action.sightlines(t), action.track)
  const hud = ui.querySelector<HTMLElement>('.actionBottom')!
  return { action, t, hud, orders: !!orders, move: flourish, asked: 0, elapsed: 0, last: 0, sounded: new Set<string>(), big: undefined as Moment | undefined, shown: 0 }
}
// Everything stops, somebody says something, and it starts again.
const pause = 2300
function showMoment(m: Moment) {
  // Somebody's already talking.
  if (comic) return
  hideMoment()
  audio.quiet(2.6, 0.04)
  audio.play('boom', { gain: 0.7, vary: 0 })
  const face = `<span class="mug"><img src="${art(likeness(m.who) ?? 'who' + m.who)}" style="${framing(m.who)}" alt=""></span>`
  document.body.insertAdjacentHTML('beforeend', `<aside class="moment ${m.kind}" role="status">${face}<div><strong>${m.title}</strong><p>“${m.say}”</p></div></aside>`)
  const stop = new AbortController(), began = performance.now()
  const go = (e?: Event) => {
    // In a ship fight you were busy pressing something else when this came up.
    if (e && battle && !tactical) {
      e.stopImmediatePropagation()
      if (performance.now() < began + 500) return
    }
    stop.abort()
    clearTimeout(timer)
    if (film) film.shown = Math.min(film.shown, performance.now())
    hideMoment()
  }
  const timer = window.setTimeout(() => go(), pause)
  for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, go, { capture: true, signal: stop.signal })
}
const hideMoment = () => document.querySelectorAll('.moment').forEach((el) => el.remove())
// What this fight's heard from the other side, and which of the big moments it's had.
let loud: { of?: Tactical; them: Overheard; had: Set<string> } = { them: new Overheard(), had: new Set() }
function yell(s: Shout, wait: number) {
  const t = tactical
  window.setTimeout(() => {
    const board = ui.querySelector('.lean .board'), u = t?.units[s.who]
    if (!board || tactical !== t || film || !u || !spotted(t!, u.pos)) return
    board.querySelectorAll('.yell').forEach((el) => el.remove())
    board.insertAdjacentHTML('beforeend', `<q class="yell" data-pos="${u.pos}">${s.text}</q>`)
    placeYells(t!)
    window.setTimeout(() => ui.querySelectorAll('.yell').forEach((el) => el.textContent === s.text && el.remove()), 2600)
  }, wait)
}
function placeYells(t: Tactical) {
  ui.querySelectorAll<HTMLElement>('.yell').forEach((el) => {
    const p = Number(el.dataset.pos), at = camera.project(tileX(p, t.field), heightAt(t.field, p) + 2.9, tileZ(p, t.field))
    el.style.left = Math.max(10, Math.min(90, at.x)) + '%'
    el.style.top = Math.max(10, at.y) + '%'
  })
}
// A look at the ship: once when they get there, and once for each thing they bring back to life.
const vistas = {
  arrive: { seconds: 5.4, sounds: [] as [number, Parameters<typeof audio.play>[0], number, number][] },
  berth: { seconds: 5.6, sounds: [] as [number, Parameters<typeof audio.play>[0], number, number][] },
  wreck: { seconds: 7, sounds: [[0.1, 'shield', 0.35, 0.4], [3.6, 'door', 0.6, 0.5]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  market: { seconds: 7.5, sounds: [[0.1, 'shield', 0.3, 0.5], [3.8, 'door', 0.7, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  hold: { seconds: 7.5, sounds: [[0.1, 'shield', 0.3, 0.4], [1.2, 'transit', 0.4, 0.4], [3.9, 'door', 0.6, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  doors: { seconds: 5, sounds: [[0.05, 'alert', 0.5, 0.7], [0.3, 'door', 0.9, 0.35], [0.9, 'transit', 0.7, 0.45], [1.6, 'blast', 0.3, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  prow: { seconds: 7.5, sounds: [[0.1, 'shield', 0.3, 0.35], [3.8, 'door', 0.6, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  out: { seconds: 5.5, sounds: [[0.05, 'alert', 0.5, 0.7], [0.4, 'door', 0.9, 0.4], [2, 'blast', 0.3, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  ridge: { seconds: 8, sounds: [[0.1, 'shield', 0.3, 0.3], [4.2, 'door', 0.3, 0.3]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  dark: { seconds: 4.6, sounds: [[0.05, 'shield', 0.6, 0.35], [0.7, 'door', 0.7, 0.35], [1.6, 'shield', 0.4, 0.2]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  slip: { seconds: 8.6, sounds: [[0.1, 'shield', 0.3, 0.3], [2.2, 'hull-buckle', 0.6, 0.5], [4.5, 'door', 0.6, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  launch: { seconds: 7.2, sounds: [[0.05, 'collapse', 0.8, 0.7], [1.5, 'transit', 0.8, 0.35], [4.9, 'blast', 0.8, 0.35]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  city: { seconds: 8.4, sounds: [[0.1, 'shield', 0.3, 0.3], [4.4, 'hull-buckle', 0.4, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  key: { seconds: 6.6, sounds: [[0.05, 'shield', 0.6, 0.35], [0.4, 'transit', 0.5, 0.35], [1.7, 'repair', 0.4, 0.5], [4.6, 'hull-buckle', 0.7, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  stairs: { seconds: 4.2, sounds: [[0.05, 'hull-buckle', 0.8, 0.6], [0.35, 'collapse', 0.9, 0.6], [1.1, 'blast', 0.5, 0.35]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  hall: { seconds: 8.6, sounds: [0.68, 1.3, 1.92, 3.16, 3.78, 4.4, 5.64, 6.26, 6.88].map((at) => [at, 'boom', 0.55, 0.45]) as [number, Parameters<typeof audio.play>[0], number, number][] },
  hush: { seconds: 4.6, sounds: [[0.05, 'boom', 0.8, 0.4], [0.85, 'collapse', 0.6, 1.5], [1.3, 'ricochet-chip', 0.6, 0.7], [1.5, 'ricochet-chip', 0.4, 0.9]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  moon: { seconds: 8.4, sounds: [[0.1, 'shield', 0.3, 0.3], [1.6, 'transit', 0.35, 0.4], [4.4, 'hull-buckle', 0.4, 0.35]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  dial: { seconds: 5, sounds: [[0.05, 'door', 0.7, 0.4], [0.4, 'transit', 0.6, 0.35], [2.4, 'shield', 0.7, 0.3]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  loud: { seconds: 5.2, sounds: [[0.5, 'boom', 0.9, 0.35], [0.6, 'shield', 0.8, 0.25], [1.1, 'collapse', 0.6, 0.6]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  heart: { seconds: 9, sounds: [[0.1, 'hull-buckle', 0.5, 0.35], [2.2, 'shield', 0.4, 0.25], [4.6, 'transit', 0.4, 0.3], [6.4, 'shield', 0.5, 0.2]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  adrift: { seconds: 4.4, sounds: [[0.7, 'door', 0.9, 0.3], [0.9, 'transit', 0.4, 0.3], [2.4, 'shield', 0.4, 0.25]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  stand: { seconds: 7.2, sounds: [[0.1, 'shield', 0.5, 0.25], [1.4, 'repair', 0.4, 0.6], [3.8, 'hull-buckle', 0.6, 0.3]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  ruin: { seconds: 9.4, sounds: [[0.1, 'shield', 0.3, 0.3], [2.6, 'hull-buckle', 0.4, 0.35], ...[5.6, 6, 6.4, 8.8, 9.2].map((at) => [at, 'door', 0.5, 0.55])] as [number, Parameters<typeof audio.play>[0], number, number][] },
  air: { seconds: 5, sounds: [[0.1, 'door', 0.9, 0.4], [0.7, 'shield', 0.7, 0.3], [1.1, 'transit', 0.5, 0.6]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  yard: { seconds: 9.6, sounds: [[0.1, 'shield', 0.25, 0.25], [5, 'door', 0.3, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  offer: { seconds: 9.6, sounds: [[0.1, 'door', 0.3, 0.5]] as [number, Parameters<typeof audio.play>[0], number, number][], words: [[0.5, 'Captain Orrun', 'You’ve come about Palisade.'], [3.4, 'Captain Orrun', 'I kept the order. That’s my name at the bottom.'], [6.4, 'Captain Orrun', 'Take it. I’ll walk to my boat. Nobody gets hurt.']] as [number, string, string][] },
  burn: { seconds: 4.6, sounds: [[0.1, 'blast', 0.3, 0.5], [0.9, 'alert', 0.6, 0.5], [1.7, 'alert', 0.6, 0.5]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  sail: { seconds: 4.2, sounds: [[0.1, 'transit', 0.7, 0.4], [0.8, 'shield', 0.5, 0.3]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  tender: { seconds: 13.2, sounds: [[0.1, 'shield', 0.3, 0.3], [2.4, 'door', 0.4, 0.4], [3.6, 'door', 0.6, 0.6], [6.7, 'hull-buckle', 0.3, 0.4], [10, 'transit', 0.25, 0.5]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  desk: { seconds: 3.6, sounds: [[0.1, 'repair', 0.4, 0.6], [1, 'shield', 0.4, 0.4]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  free: { seconds: 5.4, sounds: [[0.1, 'alert', 0.6, 0.6], ...[0.5, 0.67, 0.84, 1.01, 1.18, 1.35, 1.52].map((at) => [at, 'door', 0.8, 0.55]), [2.6, 'alert', 0.6, 0.6]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  his: { seconds: 3.6, sounds: [[0.5, 'door', 0.6, 0.6]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  leaving: { seconds: 6.4, sounds: [[0.05, 'door', 0.8, 0.4], [0.3, 'shield', 0.4, 0.4], [1.2, 'blast', 0.35, 0.4], [1.6, 'transit', 0.6, 0.6]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  first: { seconds: 3.6, sounds: [[0.05, 'door', 0.8, 0.5], [0.5, 'repair', 0.5, 0.6], [1.4, 'door', 0.7, 0.7], [1.75, 'shield', 0.35, 0.5]] as [number, Parameters<typeof audio.play>[0], number, number][] },
  both: { seconds: 5.6, sounds: [[0.05, 'door', 0.8, 0.5], [0.4, 'repair', 0.5, 0.7], [1.5, 'shield', 0.5, 0.6], [2.8, 'blast', 0.35, 0.45], [3, 'transit', 0.55, 0.7]] as [number, Parameters<typeof audio.play>[0], number, number][] },
}
// How far along the look-at-this moments a fight's got.
const shown = (t: Tactical) => awake(t) + outage(t) + Number(!!t.freight?.open) + Number(launched(t)) + Number(unkeyed(t)) + Number(!!t.shout)
const openers: string[] = ['arrive', 'berth', 'wreck', 'market', 'hold', 'prow', 'ridge', 'slip', 'city', 'hall', 'moon', 'heart', 'stand', 'ruin', 'yard', 'tender']
let vista: { t: Tactical; kind: keyof typeof vistas; elapsed: number; last: number; asked: number; heard: number; ready: boolean; here: boolean } | undefined
let thumped = 0
let toured: Tactical | undefined, unbolted: Tactical | undefined, darkened: Tactical | undefined, sailed: Tactical | undefined, asked: Tactical | undefined, lit: Tactical | undefined
function startVista(t: Tactical, kind: keyof typeof vistas) {
  ui.innerHTML = `<div class="actionScreen vista" style="--swell:${swell().toFixed(3)}"><p class="said" aria-live="polite"></p><div class="actionTop">${btn('skip', 'Skip [Space] ' + icon(SkipForward), 'secondary')}</div></div>`
  view.beginVista(t, !openers.includes(kind))
  vista = { t, kind, elapsed: 0, last: 0, asked: 0, heard: 0, ready: false, here: false }
}
function endVista() {
  if (!vista) return
  if (vista.kind === 'offer') camera.frame(prefs.view, orrun(vista.t).pos)
  vista = undefined
  settling = performance.now() + 350
  view.endAction()
  render()
}
function playVista(now: number) {
  const v = vista!, { seconds, sounds } = vistas[v.kind]
  // Not until everybody's got dressed, but not for ever.
  const here = v.here || (view.soldiersReady(v.t) && view.dressed()), ready = v.ready || here || now - (v.asked ||= now) > 8000
  // They might have turned up since the set was built, or turn up halfway through.
  if (here && !v.here || ready && !v.ready) {
    v.here = here
    v.ready = true
    view.beginVista(v.t, !openers.includes(v.kind))
  }
  ui.querySelector('.vista')?.classList.toggle('ready', ready)
  if (v.last && ready) v.elapsed += Math.max(0, Math.min(100, now - v.last)) / 1000
  v.last = now
  while (v.heard < sounds.length && v.elapsed >= sounds[v.heard][0]) {
    const [, name, gain, rate] = sounds[v.heard++]
    audio.play(name, { gain, rate, vary: 0 })
  }
  const words = (vistas[v.kind] as { words?: [number, string, string][] }).words, line = words?.filter(([at]) => v.elapsed >= at).at(-1), said = ui.querySelector('.vista .said')
  if (said && line && said.textContent !== line[1] + line[2]) said.innerHTML = `<small>${line[1]}</small>${line[2]}`
  if (v.elapsed >= seconds) return endVista()
  view.drawVista(v.t, v.kind, v.elapsed, seconds)
}
let settling = 0
// Every step this turn that can still be taken back, and everywhere this squad's laid eyes on.
let steps: Step[] = [], stepsOf: Tactical | undefined, seen = new Set<number>()
// A sound that has to wait for the camera to finish.
let afterFilm: (() => void) | undefined
function endFilm() {
  if (!film) return
  // Skipping the pictures doesn't skip this.
  const left = film.big
  film = undefined
  afterFilm?.()
  afterFilm = undefined
  // A click meant for Skip must not land on whatever was underneath it.
  settling = performance.now() + 350
  view.endAction()
  // Boarding returns to the paused ship encounter only after its final shot.
  if (tactical && result(tactical)) finish(result(tactical) === 'won')
  else render()
  if (left) showMoment(left)
}
function playFilm(now: number) {
  if (!film) return
  const f = film
  // The picture waits while somebody says it.
  if (f.shown) {
    f.last = now
    if (now < f.shown) return
    f.shown = 0
    hideMoment()
  }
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
    once('left', 0.1, () => playStep(f.t, cue))
    once('right', 0.6, () => playStep(f.t, cue))
  }
  if (cue.kind === 'blast') once('blast', cue.grenade ? 0.51 : 0.12, () => audio.play('blast', ear(f.t, cue.to)))
  if (cue.kind === 'reload') once('reload', 0.18, () => {
    audio.play(reloadSound(f.t.units[cue.actor]))
    audio.bark(voiceId(f.t.units[cue.actor]), 'reload')
  })
  if (cue.kind === 'heal') once('heal', 0.05, () => audio.play(cue.label ? 'alert' : 'heal', { ...(cue.label ? horn : {}), ...ear(f.t, f.t.units[cue.target].pos) }))
  if (cue.kind === 'fire') {
    once('fire', cue.attack === 'melee' ? 0.4 : marks.release, () => discharge(f.t, cue))
    once('hit', marks.contact, () => impact(f.t, cue))
  }
  // Hold it on the picture where it happened.
  if (f.big && shot.index >= f.big.cue && shot.u >= (cue.kind === 'fire' ? 0.62 : 0.8)) {
    const m = f.big
    f.big = undefined
    f.shown = now + pause
    showMoment(m)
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
const sighted = (mode: AimMode) => wideDeck() && !!mode && mode !== 'grenade' && mode !== 'break'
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
  const lean = wideDeck()
  return (
    '<div class="cameraBar">' +
    (lean ? '' : '<div>' + btn(
      'cinema',
      icon(Film) + '<span>Action cam</span>',
      prefs.cinema && view.animated() ? 'current' : '',
      !view.animated(),
      view.animated()
        ? 'Action camera · ' + cameraMode(prefs)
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
// Anything the player does cuts the tour short.
function lookBack(t: Tactical) {
  const stop = new AbortController()
  const go = () => {
    stop.abort()
    clearTimeout(timer)
    if (tactical === t && !film) camera.frame(prefs.view, active(t).pos)
  }
  const timer = window.setTimeout(go, 2100)
  for (const kind of ['pointerdown', 'wheel', 'keydown']) addEventListener(kind, go, { capture: true, signal: stop.signal })
}
// He can't do much in there. He can be annoying.
const caged = (t: Tactical, v: Unit) => btn('knock', `<span class="mug"><img src="${art(likeness(v.id) ?? 'who' + v.id)}" style="${framing(v.id)}" alt=""></span><strong>${v.name}</strong><em>Kick the door</em>`,
  'mate caged', !canKnock(t), canKnock(t) ? 'Free, once a round. The nearest guard goes to look, and won’t be where Hask is.' : t.sneak ? 'They’re on their way. Again next round.' : 'Nobody’s listening now.')
function renderTactics(t: Tactical) {
  if (lastDeck !== t) {
    lastDeck = t
    aimAt('')
    camera.field = t.field
    camera.tall = staged(t) ? 3.6 * (fieldWidth > 20 ? 1.6 : 1) : 0
    camera.home = t.field && wideDeck() ? facing(atDock(t) ? [t.objective] : living(t, false).map((u) => u.pos), t.field) : 0
    camera.reset()
    camera.gliding = false
    audio.preloadVoices(t.units.filter((u) => !u.hostile).map(rigId))
  }
  const lean = wideDeck()
  // Everything above the crew's strip is deck. The older screens keep a panel at the side.
  camera.aspect = lean ? innerWidth / (innerHeight - crewbar()) : 1.5
  camera.frame(prefs.view)
  const opening = !camera.gliding
  camera.gliding = view.animated()
  camera.slack = lean ? 0.55 : 0
  // Start on the whole deck, then come in to the squad.
  if (opening && lean && t.field) {
    camera.step = 1
    // What you've come for first, unless it's a person. Then back to where you're standing.
    const look = view.animated() && t.objective >= 0 && t.raid !== 'hunt' && !t.holding
    camera.frame(prefs.view, look ? t.objective : active(t).pos)
    if (look) lookBack(t)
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
  const fetch = mission.id === 'breakout' ? t.casualty : deckPlan(t)?.fetch,
    twice = deckPlan(t)?.twice
  const cargo = fetch ? Package : HeartPulse
  const lock = t.extraction && t.recorder >= 0 && t.detail?.id === 'tale-hull'
  const raidGoal = t.order ? orderGoal(t) : t.brig ? brigGoal(t) : t.task ? taskGoal(t) : lock ? 'Cut power downstairs' : lean && t.fuse ? twice?.hold ?? 'Stay alive' : (carrying||mission.id==='breakout' ? undefined : deckPlan(t)?.goal) ?? (t.plan === 'ninth' ? 'Reach Tolliver' : t.raid === 'sabotage' ? twice?.each?.[t.recorder >= 0 ? 0 : 1] ?? (twice?.goal ?? 'Disable relay') + ' ' + (t.recorder >= 0 ? '1' : '2') + '/2'
    : t.raid === 'hunt' ? 'Kill the Captain'
    : t.raid === 'hostage' ? (fetch ? (carrying ? 'Back to ' + (deckPlan(t)?.home ?? 'the airlock') : 'Get ' + fetch) : carrying ? deckPlan(t)?.held === undefined ? 'Extract hostage' : 'Get ' + t.casualty + (deckPlan(t)?.cell ? ' to the ramp' : ' to the airlock') : 'Free hostage') : '')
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
  const raidHelp = t.order ? orderHelp(t) : t.brig ? brigHelp(t) : goesOn(t) ? '' : t.task ? taskHelp(t) : t.slip ? 'The lift only stays while somebody ends the turn on the blue lever square. Then everybody in, and them last.' : lock ? 'Use the gold console downstairs before collecting the black box upstairs.' : t.fuse ? (twice?.then ?? 'The line blows in') + ' ' + (t.fuse - t.round) + (t.fuse - t.round > 1 ? ' rounds' : ' round') + '. Stay alive.'
    : t.plan === 'ninth' ? 'The ★ man upstairs is Tolliver’s bodyguard. Go through him before the launch leaves.'
    : chasing(t) ? 'Crane’s running for her launch, on the red striped tile upstairs. Hurt her badly, then pin her or stand in her way, and she’ll give up.'
    : deckPlan(t)?.leaves ? deckPlan(t)!.goal + ' on the upper deck. Look for the ★.'
    : t.raid === 'hunt' ? 'Eliminate the ★ Captain on the upper deck.'
    : twice ? twice.help
    : t.raid === 'sabotage' ? 'Operate the gold relay from its level. Cyan stairs lead up.'
    : carrying && t.rupture?.heavy && t.rupture.state !== 'gone' ? 'The west stairs are coming down. Get off the stripes, and let them come up to you.'
    : carrying ? profiles[t.carrier].name + ' must ' + (deckPlan(t)?.home ? 'leave by the green square.' : 'extract on the green airlock.')
    : fetch ? 'Get ' + fetch + ' from the gold marker. Cyan stairs lead up to it.'
    : deckPlan(t)?.cell ? 'The gold marker is the dock’s power. Cut it and the cell door opens.'
    : deckPlan(t)?.held !== undefined ? 'Get next to ' + t.casualty + ' at the gold marker to free him. He can fight once he’s out.'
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
  const caller = answerable(t, active(t))
  const buttonText = caller ? 'Answer ' + caller.who : t.order ? orderPress(t) : t.brig ? brigPress(t) : t.task ? t.task.press ?? '' : lock ? 'Cut power' : t.raid ? (t.extraction ? (carrying ? 'Extract' : deckPlan(t)?.press ?? (fetch ? 'Take ' + fetch : 'Free hostage')) : twice?.press ?? deckPlan(t)?.press ?? 'Disable relay') : operation || (t.extraction ? (carrying ? 'Extract' : 'Pick up') : t.drill ? 'Use console' : 'Seize bridge')
  const aid = t.side && !aimMode && nearAid(t) ? callFor(t.side.id) : undefined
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
    const does = aimMode === 'suppress' ? 'Can’t move, 35 less aim' + (pinPower(u) ? '. ' + pinPower(u) + ' damage' : '') : aimMode === 'ace' ? sig.detail : (aimMode === 'melee' ? meleePower(u) : shotDamage(t, u, v))+ ' damage. They’ve got ' + v.hp + '.' + (aimMode === 'shoot' ? ' ' + shotWarning(t, v, shotDamage(t, u, v)) : '')
    return `<div class="sights"><div class="odds"><b>${sure ? 'Sure' : chance(t, u, v) + '%'}</b><strong>${v.name}</strong><span>${does}</span>
      <em>${[flank ? '<i class="good">Flanked</i>' : '', ...why.map(([name, n]) => `<i class="${n > 0 ? 'good' : ''}">${name} ${n > 0 ? '+' : '−'}${Math.abs(n)}</i>`)].join('')}</em></div>
      ${btn('fire', icon(Crosshair) + (aimMode === 'shoot' ? 'Fire' : aimMode === 'ace' ? sig.name : aimMode), 'primary', false, 'Enter')}
      ${btn('cancelAim', 'Back', '', false, 'Esc')}</div>`
  }
  const finishing = asking(t) ? btn('cellone', icon(DoorOpen) + 'Open his cell', 'full primary', false, oneTip) + btn('cellall', icon(Users) + 'Open every cell', 'full primary', false, allTip) : answering(t) ? btn('deal', icon(Package) + 'Take the order', 'full primary', false, dealTip) + btn('nodeal', 'Turn him down', 'full primary', false, noTip) : `${canFinish(t) && (mission.id !== 'tale-hull' || carrying) ? btn('finish', (t.slip ? 'Everybody in the lift ' : 'Deck clear · Finish the job ') + icon(ArrowRight), 'primary full', false, 'Nobody left to fight. Skip the walk back') : ''}
    ${(caller || (t.order || t.brig) && canSecure(t) || t.objective >= 0 && !t.order && !t.brig && t.task?.kind !== 'hold') && !(t.slip && canFinish(t)) && (!lean || canSecure(t)) ? btn('secure', icon(caller ? Radio : t.brig ? (t.carrier >= 0 ? DoorOpen : t.brig.state === 'quiet' ? Cpu : Users) : t.extraction ? (carrying ? DoorOpen : cargo) : Cpu) + buttonText + (lean ? '' : ' · 1 AP'), 'full ' + (canSecure(t) ? 'primary' : 'secondary'), !canSecure(t)) : ''}`
  // Fire always gets the most room. With a job to do beside it, their own move goes down with the other orders.
  const hush = holstered(t), mark = cuffable(t, u)
  const busy = lean && (canSecure(t) || answering(t) || asking(t) || !!mark) && living(t, true).length > 0
  const signature = u.ace ? btn(sig.aim ? 'aim:ace' : 'ace', icon(Star) + sig.name + (u.ace > 1 ? ' ×2' : '') + (lean ? '' : ' [' + keyName('ace') + ']'), 'secondary full ace', !canAce(t), sig.detail.replaceAll('Ranger', 'Coyote') + (sig.free ? ' · Free' : ' · 1 AP') + (canAce(t) ? '' : !u.ap && !sig.free ? ' · No AP left' : ' · Nothing here to use it on yet') + ' · Once a job' + (u.ace > 1 ? ', and once more' : '')) : ''
  // One line of what it does, or who it'd hit, and the button beside it.
  const throwing = () => `<div class="aimPanel"><div><b>${{ break: 'Break cover', grenade: 'Grenade', ace: sig.name, suppress: 'Suppress', melee: 'Melee', shoot: 'Fire', '': '' }[aimMode]}</b><p>${!preview ? targeting : affected.length
    ? affected.map((v) => `<span class="${v.hostile ? '' : 'risk'}">${v.name} −${preview.damage.get(v.pos)}${preview.damage.get(v.pos)! >= v.hp ? ', down' : ''}</span>`).join('') : 'Nobody you can see is standing there.'}</p></div>
      ${preview ? btn(aimMode + ':' + blastTarget, warning ? 'Do it anyway' : aimMode === 'grenade' ? 'Throw it' : 'Set it off', 'primary' + (warning ? ' danger' : ''), false, 'Enter') : ''}${btn('cancelAim', 'Back', '', false, 'Esc')}</div>`
  const tools = marked ? sights() : aimMode ? lean ? throwing()
    : `<div class="aimPanel"><small>${aimMode === 'break' ? 'Destroy cover' : aimMode === 'ace' ? sig.name : aimMode}${lean ? '' : ' · 1 AP'}</small>
      <p>${targeting}</p>
      ${preview ? `<strong>${preview.waves.length} blast${preview.waves.length > 1 ? 's' : ''} · ${preview.damage.size} tiles</strong>
        ${affected.map((v) => `<div class="impact ${v.hostile ? '' : 'risk'}">${v.name}<b>−${preview.damage.get(v.pos)} HP${preview.damage.get(v.pos)! >= v.hp ? ' · DOWN' : ''}</b></div>`).join('')}
        ${btn(aimMode + ':' + blastTarget, warning ? 'Confirm friendly fire' : aimMode === 'grenade' ? 'Throw grenade' : 'Detonate tank', 'full primary' + (warning ? ' danger' : ''))}` : ''}
      ${btn('cancelAim', 'Cancel [Esc]', 'full secondary')}</div>`
    : `${lean ? '<div class="lead">' : ''}${lean && mark && !canSecure(t) && !asking(t) ? btn('deck', icon(LockKeyhole) + 'Cuff ' + mark.name, 'primary full', false, 'They haven’t turned round · 1 AP') : ''}${lean && hush ? btn('draw', icon(Crosshair) + 'Guns out', 'full secondary', false, drawTip) : lean ? living(t, true).length ? btn('aim:shoot', icon(Crosshair) + (best ? 'Fire' : u.ap ? 'No shot from here' : 'No actions left'), 'primary full', !best, 'F') : '' : best ? btn('shoot:' + t.units.indexOf(best[1]), icon(Crosshair) + ' Shoot ' + best[1].name + ' · ' + best[0] + '%', 'primary full', false, shotDamage(t, u, best[1]) + ' damage' + (crossfired(t, u, best[1]) ? ' · Crossfire' : '') + (best[1].marked ? ' · Marked' : '') + ' · 1 AP · Or click any red target') : lean ? '' : btn('shoot:-1', icon(Crosshair) + (u.ap ? ' No shot from here' : ' No AP left'), 'secondary full', true)}${busy || hush ? '' : signature}${lean ? (busy ? finishing : '') + '</div>' : ''}${lean ? '' : `<div class="combatTools">
      ${btn('aim:grenade', icon(Flame) + (u.grenade ? 'Grenade' + (u.spare ? ' × ' + (u.spare + 1) : '') + ' [' + keyName('grenade') + ']' : 'Spent'), 'secondary full', !u.grenade || !u.ap, (u.role === 'Sapper' ? 'Two' : 'One') + ' per mission · ' + fragPower(t) + ' damage in a 3 × 3 area · 1 AP')}
      ${btn('aim:break', icon(Crosshair) + 'Break [' + keyName('break') + ']', 'secondary full', !t.cover.some((p) => canBreak(t, p)), 'Destroy cover or detonate a fuel tank · 1 AP')}
      ${btn('aim:suppress', icon(Zap) + 'Suppress [' + keyName('suppress') + ']', 'secondary full', !t.units.some((v) => canSuppress(t, v)), 'Pin an enemy and reduce aim for one turn' + (pinPower(u) ? ' · ' + pinPower(u) + ' damage' : '') + ' · 1 AP')}
      ${btn('aim:melee', icon(Swords) + 'Melee · ' + meleePower(u) + ' [' + keyName('melee') + ']', 'secondary full', !t.units.some((v) => canStrike(t, v)), 'Guaranteed damage to an adjacent enemy · 1 AP')}
    </div>`}`
  // Grenade, Overwatch and Brace stay put. Anything else only turns up when it can be used: patching somebody up and
  // hitting whoever's beside you get a button, and the rest fold away together with what they do.
  type Order = { id: string; mark: string; name: string; does: string; key: string; off?: boolean; cls?: string }
  const deed = (o: Order) => btn(o.id, o.mark + o.name, 'secondary full' + (o.cls ? ' ' + o.cls : ''), !!o.off, o.does + (o.key ? ' · ' + o.key : ''))
  const heal: Order | undefined = t.meds && canHeal(t) ? { id: 'heal', mark: icon(HeartPulse), name: (u.role === 'Medic' ? 'Patch up ×' : 'Dressing ×') + t.meds, key: '', does: u.role === 'Medic' ? 'Patches up whoever’s worst hurt' : 'Gives 3 health to them or a Coyote beside them' } : undefined
  const ace: Order = { id: sig.aim ? 'aim:ace' : 'ace', mark: icon(Star), name: sig.name + (u.ace > 1 ? ' ×2' : ''), key: keyName('ace'), off: !canAce(t), cls: 'ace', does: sig.detail.replaceAll('Ranger', 'Coyote') }
  const orders = () => {
    const help = aidable(t).map((v): Order => {
      const how = aidFor(t, v)
      return { id: 'save:' + t.units.indexOf(v), mark: icon(HeartPulse), key: '', cls: 'saveThem', name: how === 'raise' ? 'Get ' + v.name + ' up' : how === 'carry' ? 'Carry ' + v.name : 'Save ' + v.name,
        does: how === 'raise' ? 'Back on their feet with 4 health' : how === 'carry' ? 'They go wherever you go. Get to the lift' : 'Stops the bleeding. They stay down, and live' }
    })
    if (!living(t, true).length) return [...help, ...(heal ? [heal] : [])].map(deed).join('')
    if (hush) return [...help, { id: 'guard', mark: icon(Shield), name: 'Brace', key: keyName('guard'), off: !u.ap || u.guard, does: guardBonus(u) + '% harder to hit until your next turn' }, ...(heal ? [heal] : [])].map(deed).join('')
    const now = [heal, t.units.some((v) => canStrike(t, v)) && { id: 'aim:melee', mark: icon(Swords), name: 'Melee', key: keyName('melee'), does: meleePower(u) + ' damage, and it can’t miss' }].filter(Boolean) as Order[]
    const rest = [
      t.units.some((v) => canSuppress(t, v)) && { id: 'aim:suppress', mark: icon(Zap), name: 'Suppress', key: keyName('suppress'), does: 'One enemy can’t move and loses 35 aim for a turn' + (pinPower(u) ? '. ' + pinPower(u) + ' damage' : '') },
      t.cover.some((p) => canBreak(t, p)) && { id: 'aim:break', mark: icon(Crosshair), name: 'Break cover', key: keyName('break'), does: 'Smashes cover or sets off a fuel tank' },
      busy && u.ace && ace,
    ].filter(Boolean) as Order[]
    const fixed: Order[] = [
      { id: 'aim:grenade', mark: icon(Flame), name: 'Grenade' + (u.spare ? ' ×' + (u.spare + 1) : ''), key: keyName('grenade'), off: !u.grenade || !u.ap, does: fragPower(t) + ' damage in a 3 × 3 area' },
      { id: 'watch', mark: icon(Eye), name: 'Overwatch', key: keyName('watch'), off: !u.ap, does: 'Shoot whatever moves, up to ' + reactionShots(u) + ' times. Uses every action' },
      { id: 'guard', mark: icon(Shield), name: 'Brace', key: keyName('guard'), off: !u.ap || u.guard, does: guardBonus(u) + '% harder to hit until your next turn' },
    ]
    // One on its own doesn't need a drawer. The keys work whether it's open or not.
    return [...help, ...fixed, ...now, ...(rest.length === 1 ? rest : [])].map(deed).join('') + (rest.length < 2 ? '' : btn('moreOrders', 'More · ' + rest.length, 'more' + (moreOrders ? ' open' : '')) +
      `<div class="drawer"${moreOrders ? '' : ' hidden'}>${rest.map((o) => btn(o.id, `<b>${o.name}</b><span>${o.does}. ${o === ace && sig.free ? 'Free' : '1 action'}${o === ace ? ', once a job' : ''}.</span>`, o.cls ?? '', !!o.off)).join('')}</div>`)
  }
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
  const burn = furnace(t)
  const fall = collapse(t)
  const kit = kitThreat(t), claim = new Set(kit && !kit.stopped ? kit.cells : [])
  const pair = pairThreat(t), duo = pair && !pair.stopped ? pair : undefined
  const trick = threat(t)
  const shelled = new Set(ranged(t) ? splash(t, t.mortar) : [])
  const eye = ranged(t) ? t.units[t.spotter] : undefined
  const spotter = eye?.hp && !eye.yielded && spotted(t, eye.pos) ? eye : undefined
  const helping = (p: number) => t.side?.state === 'open' && t.side.pos === p
  const ice = rolling(t), beds = flats(t)
  const boxes = contained(t), slabs = shutCells(t), lost = wander(t), voices = new Map((t.calls ?? []).map((c) => [c.at, c])), leaving = new Set(t.doorways?.filter((d) => willSwap(t, d)).flatMap((d) => d.open)), kept = new Set(t.doorways?.filter((d) => !willSwap(t, d)).flatMap((d) => d.open))
  const path = t.wagons ? timetable(t).path : inPath(t), ouch = t.wagons ? flattened(t) : crush(t), office = clerkCells(t)
  const hurt = new Map(wounded(t).map((v) => [v.pos, v]))
  const risky = aimMode ? new Map<number, Unit>() : exposed(t, u)
  const lying = new Map(coldOnes(t).map((u) => [u.pos, u])), rising = stirring(t)
  const fuse = fuseBox(t), people = new Map(crowds(t).map((g) => [g.pos, g])), shoppers = new Set(onFoot(t).map((g) => g.pos))
  const gridHTML = tacticalCells(t)
    .map((p) => {
      if (doorClosed(t, p)) {
        const ready = canOpen(t, p) && !aimMode
        return btn('open:' + p, icon(DoorOpen), 'tile hatch', !ready,
          ready ? 'Open door · 1 AP' : locked(t, p) ? 'Locked cell · The desk upstairs opens it' : p === t.order?.bolted ? 'Bolted from the inside · Hask can open it from the yard' : 'Closed door · Move next to it to open', camera.tileStyle(p, false))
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
      const shot = v?.hostile && !v.yielded && u.ap && !holstered(t) ? chance(t, u, v) : 0
      const flank = v?.hostile && shot && flanked(t, u.pos, p)
      const special = marked && v ? targets(t, aimMode).includes(t.units.indexOf(v)) : !!v && ((aimMode === 'ace' && canAce(t, v)) || (aimMode === 'melee' && canStrike(t, v)) || (aimMode === 'suppress' && canSuppress(t, v)))
      const opensFlank = !aimMode && options.includes(p) && contacts.some((enemy) =>
        flanked(t, p, enemy.pos) && chance(t, { ...u, pos: p }, enemy) > 0)
      const label =
        !v && (p === t.objective || (t.task?.kind === 'gather' && t.task.spots.includes(p)))
          ? missionGoal
          : !v && p === t.order?.boat && t.order.state === 'run'
          ? 'Orrun’s boat · Stand here and he can’t get on it'
          : !v && p === t.slip?.lever
          ? 'The lift lever · ' + (t.slip.here ? 'Somebody has to be here when you end the turn, or it goes' : 'End the turn with somebody here and the lift comes')
          : !v && p === fuse
          ? 'Fuse box · When the lights start to go, stand on it or beside it to save what’s left'
          : !v && lying.has(p)
          ? lying.get(p)!.name + ' of Post Forty · Cold. ' + (t.lights?.state === 'held' ? 'Staying down' : rising.includes(lying.get(p)!) ? 'Gets up when you end the turn' : 'Gets up if it goes dark here')
          : !v && people.has(p)
          ? (t.task ? t.crossing!.name : 'Four people from the flour store') + ' · ' + (people.get(p)!.state === 'held' ? 'Stopped. Pin or drop the marine this turn' : t.air && !breathable(t, p) ? 'Holding their breath. Get somebody within 2 squares' : t.air?.to === 'tug' ? 'On their way to the tug' : 'On their way to the ship')
          : !v && shoppers.has(p)
          ? 'Four people ' + (t.market!.fire ? 'running for it · Stand next to them to get them out' : 'out shopping · Next to them you’re ' + (t.sneak ? 'hidden' : 'safe from fire'))
          : !v && helping(p)
          ? callFor(t.side!.id).name + ' · ' + callFor(t.side!.id).plea + ' Stand on it or beside it'
          : v
            ? v.yielded ? v.name + (v.freed && t.order ? v.leader ? ' · Going home' : ' · Standing aside' : v.bound ? t.brig ? ' · Cuffed' : ' · Prisoner' : ' · Surrendered' + (canTake(t, v) ? ' · Take prisoner · 1 AP' : ' · Move alongside to take prisoner'))
            : `${v.name}${comingRound(t) === v ? ' · Comes round when you end the turn. Leave them be' : ''} · ${v.hp} HP${shot ? ' · ' + shot + '%' : ''}${flank ? ' · Flanked' : ''}${v.suppressed ? ' · Pinned' : ''}${floored(t, v) ? ' · Flat on their back' : ''}${v.hostile ? (v.shaken ? ' · Shaken −15 aim' : '') + ' · ' + v.intel + (linked(t, v) ? ' · Linked' : '') + (shot ? ' · ' + shotDamage(t, u, v) + ' damage' : '') : v.shaken ? ' · Shaken −15 aim' : ''}`
            : ice.includes(p)
              ? 'Ice · Blocks fire, and goes along when you end the turn'
            : voices.has(p)
              ? voices.get(p)!.who + (voices.get(p)!.done ? ' · Somebody answered. It’s quiet' : ' · Still calling. Stand beside it to answer · 1 AP')
            : slabs.has(p)
              ? 'Shut door · The other one’s open. They change places when nobody’s looking at that one'
            : boxes.has(p)
              ? office.includes(p) ? 'The clerk’s container · ' + (t.freight!.open ? 'Stand beside it to take volume three' : 'Shut until you’ve got the other two') : 'Container · Blocks fire, and moves when you end the turn'
            : t.cover.includes(p)
              ? t.walls.includes(p)
                ? landing
                  ? 'Barrier · Blocks fire'
                  : 'Bulkhead · Blocks fire'
                : t.task?.spots.includes(p) ? t.task.thing + ' · Use Break to destroy it from here'
                : generator ? '' : tank ? 'Volatile tank · Use Break cover to detonate' : landing
                  ? 'Rock · Provides cover'
                  : 'Destructible cover'
              : leaving.has(p) ? 'Open door · Nobody’s looking, so it’ll shut when you end the turn'
              : kept.has(p) ? 'Open door · It stays open while one of you can see it'
              : lost?.route.includes(p) ? lost.u.name + ' will go this way, after ' + lost.call.who + '’s voice · Stand beside them, or brace'
              : path.has(p) ? (t.wagons ? 'A train' : 'A container') + '’s coming through · −' + ouch + ' when you end the turn'
              : watched(t, p) && (runs.includes(p) || options.includes(p)) ? t.units.some((e) => e.hostile && e.hp && e.body === 'drone') ? 'A drone can see this square' : 'They can see this square'
              : camNext(t, p) && (runs.includes(p) || options.includes(p)) ? 'A camera turns this way when you end the turn'
              : risky.has(p) ? risky.get(p)!.name + ' will shoot at whoever goes that way first · Pin them to stop it'
              : runs.includes(p) ? 'Run' + (covered(t, p) ? ' into cover' : '') + ' · Both actions'
              : options.includes(p)
                ? 'Move' + (high ? ' to high ground' : '') + (covered(t, p) ? ' into cover' : '') + (amongst(t, p) ? t.market!.fire ? ' · A miss here hits the crowd' : t.sneak ? ' · Hidden in the crowd' : ' · They won’t fire into the crowd' : '') +
                  (opensFlank ? ' · Flanking shot from here' : '') +
                  (beds.has(p) ? ' · Aboard, and it takes you with it' : '')
                : ''
      const action = v?.yielded ? 'take:' + t.units.indexOf(v) : v ? (special ? aimMode + ':' : v.hostile ? 'shoot:' : 'select:') + t.units.indexOf(v) : 'move:' + p
      return btn(
        action,
        v?.yielded
          ? `<span class="yielded">${v.freed && t.order ? v.leader ? 'Orrun' : 'Standing aside' : v.bound ? t.brig ? 'Cuffed' : 'Prisoner' : 'Hands up'}</span>`
          : v
          ? `<span style="--hp:${100 * v.hp / v.max}%">${hazard ? icon(Zap) : ''}${v.hostile ? (v.suppressed ? icon(Zap) : v.leader ? '<i class="gold">★</i>' : '') + '<em>' + (v.role === adjuster ? 'Crane' + (t.crane?.kit ? ' · ' + (t.crane.smoke >= t.round ? 'In smoke' : kitNames[t.crane.kit]) : '') : t.green === 'Docker' ? 'Docker' : t.crew?.[v.role] ?? v.role) + '</em>' : ''}${v === spotter || v === duo?.mark ? icon(Crosshair) : ''}${v.watch ? icon(Eye) : ''}${v.id >= 0 && t.carrier === v.id ? icon(cargo) : ''}${v.hp} ${flank ? icon(ArrowUpRight) : covered(t, p) || v.guard ? icon(Shield) : ''}${special ? icon(Crosshair) : v.hostile && u.ap ? '<b>' + (lean ? '' : shot ? shot + '%' : !visible(t, u.pos, v.pos) ? 'No line' : 'Too far') + '</b>' : ''}</span>`
          : hurt.has(p) ? `<span>${icon(HeartPulse)}${turnsLeft(t, hurt.get(p)!) || ''}</span>`
          : trick && !trick.stopped && trick.to === p ? icon(Crosshair)
          : generator || hazard ? icon(Zap)
          : entry ? icon(Swords)
          : tank ? icon(Flame)
          : t.extraction && p === t.exit && (carrying || p !== t.objective)
            ? icon(DoorOpen)
            : p === t.objective || t.task?.spots.includes(p)
              ? t.task?.kind === 'gather' ? icon(Package) : t.task?.kind === 'smash' ? icon(Crosshair) : t.extraction
                ? icon(cargo)
                : icon(Flag)
              : helping(p) ? icon(Users)
              : p === fuse ? icon(Zap)
              : voices.has(p) && !voices.get(p)!.done ? icon(Radio)
              : people.has(p) ? icon(Users)
              : opensFlank ? icon(ArrowUpRight)
              : !aimMode && (options.includes(p) || runs.includes(p)) && (watched(t, p) || risky.has(p) || camNext(t, p)) ? icon(Eye)
              : !aimMode && (options.includes(p) || runs.includes(p)) && path.has(p) ? '−' + ouch
              : !aimMode && (options.includes(p) || runs.includes(p))
                ? high ? '↑' : shelled.has(p) ? '−' + mortarPower(t) : lean ? '' : '·'
                : shelled.has(p) && !t.cover.includes(p) ? '−' + mortarPower(t) : '',
        'tile ' +
          (v
            ? ''
            : t.extraction && p === t.exit && (carrying || p !== t.objective)
              ? 'exitTile '
              : p === t.objective || t.task?.spots.includes(p)
                ? 'terminal '
                : helping(p) ? 'aidTile ' : '') +
          (v ? 'actor ' : hurt.has(p) ? 'downTile ' + (turnsLeft(t, hurt.get(p)!) ? '' : 'safe ') : '') +
          (v?.yielded ? 'kneeling' : v?.hostile ? 'foe' : '') +
          (tank ? ' fuel' : '') +
          (generator || hazard ? ' electric' : '') +
          (entry ? ' incoming' : '') +
          (!v && !aimMode && (watched(t, p) || risky.has(p)) ? ' watched' : !v && !aimMode && camNext(t, p) ? ' watched soon' : '') +
          (special ? ' special' : '') +
          (v && v === marked ? ' marked' : '') +
          (runs.includes(p) ? ' run' : '') +
          (burn?.hot.has(p) || fall?.cells.includes(p) || claim.has(p) || (trick && !trick.stopped && trick.to === p) ? ' venting' : '') +
          (p === t.crane?.launch ? ' launch' : '') +
          (shelled.has(p) ? ' shelled' : '') +
          (!v && path.has(p) ? ' swept' : '') +
          (v && (v === spotter || v === duo?.eye || v === duo?.gun) ? ' spotter' : '') +
          (v && v === duo?.mark ? ' painted' : '') +
          (v?.suppressed ? ' pinned' : '') +
          (v?.hostile && v.shaken ? ' shaken' : '') +
          (flank ? ' flanked' : '') +
          (opensFlank ? ' opportunity' : '') +
          (v === u ? ' chosen' : ''),
        aimMode ? !special : v?.yielded ? !canTake(t, v) : (v ? (v.hostile ? !shot : !v.ap) : !options.includes(p) && !runs.includes(p)),
        [label, trick?.to === p && trick.text, v?.husk && 'Shatters · 3 to adjacent Husks, 1 to others · brace to block', burn?.hot.has(p) && 'Furnace · brace or leave by turn end', fall?.cells.includes(p) && 'Falls ' + (fall.now ? 'when the turn ends' : 'at the end of next round') + ' · −' + (v?.guard ? 0 : fall.damage) + ' HP and thrown clear', p === t.crane?.launch && 'Crane’s launch · If she gets here she’s gone', claim.has(p) && !!kit && (kit.kit === 'coat' ? 'Next to Crane’s coat' : 'Crane’s grenade') + ' · −' + (v?.guard ? Math.ceil(kit.damage / 2) : kit.damage) + ' HP at turn end', t.field?.gone.includes(p) && 'Open to space · ' + (!deckPlan(t)?.leap ? 'No way across' : adrift(t) ? 'Pick a square on the far side to jump it' : 'No way across until gravity goes'), v === spotter && !!v && 'Aiming the mortar', !!duo && v === duo.eye && 'Marking ' + duo.mark.name + ' · Pin it, kill it or get out of its sight', !!duo && v === duo.gun && 'Firing on the mark at turn end', !!duo && v === duo.mark && 'Marked · −' + duo.damage + ' HP at turn end', shelled.has(p) && 'Mortar · −' + (v?.guard ? Math.ceil(mortarPower(t) / 2) : mortarPower(t)) + ' HP when the turn ends', hazard && 'Live conduit · −' + shockDamage + ' HP at round end', stairs && 'Stairs',
          generator && 'Generator · Use Break cover to cut power', entry && 'Reinforcement entry'].filter(Boolean).join(' · '),
        camera.tileStyle(p, !!v),
      )
    })
    .join('')
  const offer = aid ? `<div class="aid${canAid(t) ? '' : ' far'}"><p>${canAid(t) ? aid.plea : 'This takes ' + choreCost + ' AP. ' + (t.side!.by <= t.round || t.round === t.limit ? 'It’s the last round, so it’s too late unless somebody else gets here.' : u.name + ' can do it next turn from here.')}</p>${(['good', 'bad'] as const).filter((k) => k === 'good' || !calling(t)).map((k) => btn(k === 'good' ? 'aid' : 'exploit', aid[k].label + '<small>' + [aid[k].detail + price(t), terms(aid[k])].filter(Boolean).join(' · ') + '</small>', 'secondary' + (k === 'bad' ? ' danger' : ''), !canAid(t))).join('')}</div>` : ''
  // The new campaign's fights: the deck fills the screen, with the crew and their orders along the bottom.
  const mates = lean ? t.units.filter((v) => !v.hostile).map((v, i) => v.held ? (deckPlan(t)?.cell ? caged(t, v) : '') : btn('select:' + i,
    `<span class="mug"><img src="${art(likeness(v.id) ?? 'who' + v.id)}" style="${framing(v.id)}" alt=""></span><strong>${v.name}</strong><b>${v.hp ? (v.watch ? icon(Eye) : '') + '<i class="pip"></i>'.repeat(v.ap) : t.slip?.aboard.some((a) => t.units[a.who] === v) ? 'Aboard' : !t.bleeds ? 'Out' : v.dead ? 'Dead' : v.gone ? 'Carried' : turnsLeft(t, v) ? icon(HeartPulse) + turnsLeft(t, v) + (turnsLeft(t, v) > 1 ? ' turns' : ' turn') : 'Down'}</b>` +
    `<i class="life" style="--of:${v.max}">${'<i></i>'.repeat(v.hp)}</i>`,
    'mate' + (v === u ? ' selected' : '') + (v.shaken ? ' shaken' : '') + (v.hp ? v.hp <= v.max / 3 ? ' low' : '' : isDown(t, v) ? ' bleeding' : ' out'),
    !v.ap || !v.hp,
    `${v.name}, ${v.hp} of ${v.max} health, ${v.ap} action${v.ap === 1 ? '' : 's'} left${v.shaken ? '. Shaken: 15 less aim' : ''}${wayOf(v.id, v.way) ? '. ' + wayOf(v.id, v.way)!.join(': ') : ''}`)).join('') : ''
  // While they're aiming, one tag for everybody they could hit instead.
  const heads = lean && u.ap && marked && targets(t, aimMode).length > 1 ? targets(t, aimMode).map((i) => btn('target:' + i, (t.units[i].leader ? '★ ' : '') + (aimMode === 'melee' || aimMode === 'suppress' ? t.units[i].name : chance(t, u, t.units[i]) + '%'), t.units[i] === marked ? 'current' : '', false, t.units[i].name)).join('') : ''
  const secure = canSecure(t) || (canFinish(t) && (mission.id !== 'tale-hull' || carrying))
  const bar = !lean ? '' : `<div class="crewbar${aimMode ? ' targeting' : ''}">${heads ? `<div class="heads">${heads}</div>` : ''}<div class="mates">${mates}</div>
    <div class="deeds">${aid && !aimMode ? offer : aimMode ? '' : surrendered}${tools}${secure && !living(t, true).length ? `<div class="wrapUp">${finishing}</div>` : ''}${aimMode ? '' : `<div class="moves">${orders()}</div>`}</div>
    <div class="done">${steps.length && stepsOf === t && !aimMode ? btn('back', icon(Undo2) + 'Take back', '', false, 'Undo that move. Nobody’s seen it · Z') : ''}${btn('end', jumping(t).length ? (t.slip!.sure === t.round ? 'Sure?<small>' + stranded(t) : 'Lift goes<small>' + jumping(t).length + ' left behind') + '</small>' : 'End turn' + (left ? '<small>' + left + (left > 1 ? ' actions' : ' action') + ' left</small>' : ''), left ? 'secondary' : 'primary')}</div></div>`
  if (strip) return bar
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
        v.held ? '' : btn(
          'select:' + i,
          portrait(v.id) +
            '<strong>' +
            v.name + (v.shaken ? ' −15 aim' : '') +
            '</strong> ' +
            v.hp + ' / ' + v.max + ' HP' +
            ' <b>' +
            (v.hp ? (v.unseen ? 'HIDDEN ' : quiet(t, v) ? 'QUIET ' : v.ward ? 'WARD ' : '') + (v.watch ? icon(Eye) : '') + (v.ap || !v.watch ? v.ap + ' AP' : '') : 'OUT') +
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
  ui.innerHTML = `<div class="fight tactical${t.raid ? ' strike' : ''}${lean ? ' lean' : ''}" style="--swell:${swell().toFixed(3)};--strip:${crewbar()}px">${lean ? `<div class="place">${tutor ? `<small>Squad drill · ${Math.min(tutor.step + 1, lessons.squad.length)} of ${lessons.squad.length}</small><h3>${lessons.squad[tutor.step]?.title ?? 'Drill complete'}</h3>` : `<small>${mission.title} · Round ${t.round}</small><h3>${missionGoal}</h3>${tracker(t)}`}</div><div class="deckTools">${cameraControls()}${tutor ? btn('tutorEnd', 'Leave drill') : btn('readOrders', 'Menu')}</div>` : combatHead((t.drill ? 'Simulation' : t.plan ? mission.location : t.raid ? 'Strike' : operation ? mission.location : t.defending ? 'Kestrel 9 / Hangar' : battle ? battle.enemies[battle.index].name + '  /  Bridge' : mission.location || 'Boarding') + '  /  Round ' + t.round + (t.defending ? ' of ' + defenseRounds : ''), cameraControls())}
    <div class="board${t.field ? ' wide' : ''}">${gridHTML}</div>${camera.step && !lean ? '<small class="panHint">Drag to move · Wheel to zoom · Arrows to turn</small>' : ''}
    <div class="clocks">
    ${wounded(t).filter((v) => turnsLeft(t, v)).map((v) => `<div class="waveReadout mortar">${icon(HeartPulse)}${v.name} is bleeding · ${turnsLeft(t, v) > 1 ? turnsLeft(t, v) + ' turns to reach them' : 'Last turn to reach them'}</div>`).join('')}
    ${t.sneak ? '<div class="waveReadout">' + icon(EyeOff) + (t.sneak.sprung ? 'They’re caught out until you end the turn' : 'Unseen · +' + surprise + ' to hit until they notice') + '</div>' : ''}
    ${t.drift ? '<div class="waveReadout spin' + (adrift(t) ? ' gone' : '') + '">' + icon(Orbit) + (adrift(t) ? 'No gravity · +' + glide + ' move, −' + sway + ' aim' + (deckPlan(t)?.leap ? ' · Jump the gap' : '') : lean ? 'Next round: no gravity' : 'Gravity’s on · It goes next round') + '</div>' : ''}
    ${lean ? (incoming && t.wave ? '<div class="waveReadout">' + icon(Swords) + incoming + ' more · ' + (t.round < t.wave ? 'Round ' + t.wave : 'Any moment') + '</div>' : '') : t.wave ? '<div class="waveReadout">' + icon(Swords) + (incoming ? incoming + ' inbound · ' + (t.extraction && !t.raid ? 'Once you reach ' + (mission.id === 'ledger' ? 'Adair' : 'them') : t.round < t.wave ? 'Round ' + t.wave : 'Entry blocked') : living(t, true).length ? 'Reinforcements are here' : 'Nobody else is coming') + (!t.raid ? '' : t.field?.live.length ? '<span>' + icon(Zap) + ' −' + shockDamage + ' HP</span>' : '<span class="mint">Power cut</span>') + '</div>' : ''}
    ${ranged(t) ? '<div class="waveReadout mortar">' + icon(AlertTriangle) + (lean ? 'Mortar next turn. ' + (spotter ? 'Pin ' + spotter.name + ' or move' : 'Move') : 'Mortar lands when you end the turn · −' + mortarPower(t) + ' HP. ' + (spotter ? spotter.name + ' is aiming it. Pin them or move' : 'Spotter unseen. Move')) + '</div>' : ''}
    ${t.limit && !result(t) ? '<div class="waveReadout' + (t.limit - t.round < 3 ? ' mortar' : '') + '">' + icon(AlertTriangle) + (t.plan === 'ninth' ? 'Tolliver’s launch leaves' : deckPlan(t)?.leaves ?? (t.raid === 'hunt' ? 'Captain’s shuttle leaves' : t.extraction ? 'Last lift' : 'Crew seals the bridge')) + (t.round === t.limit ? ' · End of this round' : ' · End of round ' + t.limit) + '</div>' : ''}
    ${t.side && !call(t) ? `<div class="waveReadout side ${t.side.state}" title="${callFor(t.side.id).plea}">${icon(Users)}${callFor(t.side.id).name}${t.side.state === 'open' ? (t.side.by <= t.round ? ' · End of this round' : ' · End of round ' + t.side.by) + ' · ' + choreCost + ' AP' : t.side.state === 'lost' ? ' · Too late' : ' · Settled'}</div>` : ''}
    ${rivalLine(t)}${fieldOrders(t)}
    ${t.rush && t.round < 5 ? '<div class="waveReadout' + (t.round > 2 ? ' mortar' : '') + '">' + icon(HeartPulse) + 'Red ampoules · ' + (t.round < 3 ? '3 AP until round 3' : t.round === 3 ? '1 AP next round' : 'Wearing off · 1 AP') + '</div>' : ''}
    ${lean && t.task ? '<div class="waveReadout task">' + taskHelp(t) + '</div>' : ''}
    ${t.fuse ? '<div class="waveReadout mortar">' + icon(Zap) + raidHelp + '</div>' : ''}
    </div>
    ${lean ? bar : panel}<div class="ticker">${lean ? (warning ? 'That’ll hit your own people.' : prefs.cinema && !prefs.brief && view.animated() ? '' : recap(t.log)) : `${history.length > 1 ? '<ol>' + history.slice(0, -1).map((line) => '<li>' + line + '</li>').join('') + '</ol>' : ''}${warning ? 'Friendly fire · Review the damage before confirming.' : targeting || t.log}`}</div></div>${withdrawing ? withdrawBox() : lean && goesOn(t) ? passage(t, btn) : ''}`
  if (lean) foldNotes()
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
// Whatever can hurt you this turn comes first. Past two, the calmer notes wait behind a button.
function foldNotes() {
  const box = ui.querySelector('.lean .clocks')
  if (!box) return
  const all = [...box.children], loud = all.filter((el) => el.matches('.mortar, .gone, button, :has(button)')), calm = all.filter((el) => !loud.includes(el))
  box.append(...loud, ...calm)
  if (calm.length < 3) return
  calm.slice(2).forEach((el) => el.toggleAttribute('hidden', !moreNotes))
  box.insertAdjacentHTML('beforeend', btn('moreNotes', moreNotes ? 'Less' : calm.length - 2 + ' more', 'more'))
}
// Figures standing close together keep their readouts apart. The nearer one
// stays put and the one behind it moves up.
// Point at a tile and the bottom line says what standing there gets you.
ui.addEventListener('pointerover', (e) => {
  const t = tactical, ticker = ui.querySelector<HTMLElement>('.tactical .ticker')
  if (!t || !ticker || film) return
  glanced = foeAt(e.target)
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
  const far = wideDeck() && dashes(t, u).includes(p)
  if (!far && !moves(t, u).includes(p)) return old?.remove()
  const foes = living(t, true).filter((v) => spotted(t, v.pos))
  const best = foes.map((v) => [chance(t, { ...u, pos: p }, v), v.name] as const).sort((a, b) => b[0] - a[0])[0]
  const risk = riskAt(t, u, p)
  const line = document.createElement('div')
  line.className = 'scout'
  line.textContent = 'From there: ' + [covered(t, p) ? 'in cover' : 'in the open', far ? 'takes both actions' : best?.[0] ? best[0] + '% on ' + best[1] : 'no shot', risk.length ? risk.length + ' of them can hit you, ' + risk[0][0] + '% at worst' : 'nobody you can see can hit you',
    t.pair && t.units[t.pair.mark] === u && !pairStopped(t) ? pairStopped(t, p) ? 'off the mark' : 'still marked' : ''].filter(Boolean).join(' · ')
  old?.remove()
  ticker.append(line)
})
// Everybody in sight who could hit them there from where they are now, the likeliest first.
const riskAt = (t: Tactical, u: Unit, p: number) => living(t, true).filter((v) => spotted(t, v.pos) && !v.yielded && !v.suppressed)
  .map((v) => [chance(t, v, { ...u, pos: p }), v] as const).filter(([odds]) => odds > 0).sort((a, b) => b[0] - a[0])
// The way they'd go, and which sides of the tile at the end of it are covered.
let pointed = -1
// Whoever the mouse is on, if there's a shot at them.
let eyed = -1
// Whichever enemy the mouse is on, shot or no shot.
let glanced = -1
const foeAt = (target: EventTarget | null) => {
  const tile = (target as HTMLElement).closest<HTMLElement>('.tile.foe')
  return tile ? Number(tile.dataset.act?.split(':')[1]) : -1
}
const inLine = (t: Tactical, u: Unit, from: number, v: Unit) => distance(from, v.pos, t.field) <= u.range && visible(t, from, v.pos)
// Every enemy's tag says whether there's a line to them, from here or from wherever the mouse is.
function readOut(t: Tactical, board: Element, from: number) {
  const u = active(t), far = from !== u.pos && !moves(t, u).includes(from)
  board.querySelectorAll<HTMLElement>('.tile.foe').forEach((tile) => {
    const v = t.units[Number(tile.dataset.act?.split(':')[1])], b = tile.querySelector('b')
    if (!v || !b) return
    const odds = chance(t, { ...u, pos: from }, v)
    tile.classList.toggle('clear', !!odds)
    tile.classList.toggle('blind', !odds)
    const say = holstered(t) ? (cuffable(t, u) === v ? icon(LockKeyhole) : '') : odds ? (far ? icon(Eye) : odds + '%') : visible(t, from, v.pos) ? 'Too far' : icon(EyeOff)
    if (b.innerHTML !== say) b.innerHTML = say
  })
}
const targeted = (act = '') => /^(shoot|ace|melee|suppress):\d/.test(act) ? Number(act.split(':')[1]) : -1
function drawTrail() {
  const t = tactical, board = ui.querySelector('.lean .board')
  board?.querySelectorAll('.duo, .trail, .side, .shotCard, .stop').forEach((el) => el.remove())
  if (!t || !board || !t.field || film) return
  const walking = !aimMode && pointed >= 0
  readOut(t, board, walking ? pointed : active(t).pos)
  const u = active(t), dot = (x: number, y: number, z: number) => camera.project(x, y, z)
  const line = (points: { x: number; y: number }[], cls: string) =>
    `<polyline class="${cls}" points="${points.map((p) => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ')}"/>`
  const chest = (p: number) => dot(tileX(p, t.field), heightAt(t.field, p) + 1.1, tileZ(p, t.field))
  let lines = '', shields = ''
  // The sides somebody's covered on, facing whatever they're behind.
  const sides = (p: number, cls = '') => {
    const x = tileX(p, t.field), y = heightAt(t.field, p), z = tileZ(p, t.field)
    let out = ''
    for (const q of [p - 1, p + 1, p - fieldWidth, p + fieldWidth]) {
      if (!t.cover.includes(q) || distance(p, q, t.field) !== 1) continue
      const at = dot((x + tileX(q, t.field)) / 2, y + 0.45, (z + tileZ(q, t.field)) / 2)
      const thin = (t.worn[q] ?? 0) > 0 && lasts(t, q) <= 1
      out += `<i class="side${cls}${thin ? ' thin' : ''}" style="left:${at.x}%;top:${at.y}%">${icon(thin ? ShieldAlert : Shield)}</i>`
    }
    return out
  }
  const strolling = view.walkers()
  board.insertAdjacentHTML('beforeend', living(t, false).filter((v) => !strolling.has(t.units.indexOf(v)) && !(walking && v === u)).map((v) => sides(v.pos, v === u ? ' ours' : ' ours other')).join(''))
  // A shot goes out round the end of the wall, if that's how they're taking it.
  const shot = (from: number, to: number) => {
    const out = lineOf(t, from, to)
    return out ? [from, ...out, to].filter((p, i, all) => p !== all[i - 1]).map(chest) : [from, to].map(chest)
  }
  // Who's marking, who's firing, and at whom. Always on show, because it's this turn's problem.
  const duo = pairThreat(t)
  const trick = threat(t)
  if (trick && !trick.stopped) {
    const points = trick.kind === 'hook' ? [trick.from, trick.mark, trick.to] : [trick.mark, trick.from, trick.to]
    const drawn = trick.pin ? line([trick.pin.pos, trick.mark].map(chest), 'gun') + line([trick.from, ...trick.route!].map((p) => dot(tileX(p, t.field), heightAt(t.field, p) + 0.15, tileZ(p, t.field))), 'round') : line(points.map(chest), 'gun')
    board.insertAdjacentHTML('beforeend', `<svg class="trail duo" viewBox="0 0 100 100" preserveAspectRatio="none">${drawn}</svg>`)
  }
  if (duo && !duo.stopped)
    board.insertAdjacentHTML('beforeend', `<svg class="trail duo" viewBox="0 0 100 100" preserveAspectRatio="none">${line([duo.eye.pos, duo.mark.pos].map(chest), 'eye')}${line([duo.gun.pos, duo.mark.pos].map(chest), 'gun')}</svg>`)
  const foe = eyed >= 0 && u.ap && t.units[eyed]?.hp && targets(t, sighted(aimMode) ? aimMode : 'shoot').includes(eyed) ? t.units[eyed] : undefined
  const v = foe ?? (sighted(aimMode) ? t.units[aimTarget] : undefined)
  if (v) lines = line(shot(u.pos, v.pos), 'aim')
  else if (walking) {
    const route = routeTo(t, u, pointed)
    if (!route) return
    const spots = trail(t, route, t.selected).spots
    lines = line(spots.map((s) => dot(s.x, s.y + 0.05, s.z)), route.length - 1 > reach(t, u) ? 'far' : 'near')
    // Everybody they'd have a line to once they got there.
    for (const e of living(t, true)) if (spotted(t, e.pos) && inLine(t, u, pointed, e)) lines += line(shot(pointed, e.pos), 'sight')
    const x = tileX(pointed, t.field), y = heightAt(t.field, pointed), z = tileZ(pointed, t.field)
    shields += sides(pointed)
    const risk = riskAt(t, u, pointed)
    if (risk.length) {
      const top = dot(x, y + 2, z)
      shields += `<div class="shotCard risk" style="left:${Math.max(9, Math.min(91, top.x))}%;top:${Math.max(6, top.y)}%"><b>${risk[0][0]}%</b><span>${risk[0][1].name}<small>${risk.length > 1 ? 'and ' + (risk.length - 1) + ' more can hit you there' : 'can hit you there'}</small></span></div>`
    }
  }
  // No shot at whoever the mouse is on: show what's in the way.
  const lost = !v && !walking && t.units[glanced]
  if (lost && lost.hp && !lost.yielded && spotted(t, lost.pos) && !inLine(t, u, u.pos, lost)) {
    let wall = blockedBy(t, u.pos, lost.pos)
    // The nearest one, if there are several.
    for (let w = wall; w >= 0; w = blockedBy(t, u.pos, w)) wall = w
    lines = line([u.pos, wall < 0 ? lost.pos : wall].map(chest), 'lost')
    if (wall >= 0) {
      const at = chest(wall)
      shields = `<i class="stop" style="left:${at.x}%;top:${at.y}%">${icon(X)}</i>`
    }
  }
  if (foe) {
    const { x, y } = dot(tileX(foe.pos, t.field), heightAt(t.field, foe.pos) + 2.3, tileZ(foe.pos, t.field))
    const sure = aimMode === 'melee' || aimMode === 'suppress', harm = aimMode === 'melee' ? meleePower(u) : aimMode === 'suppress' ? pinPower(u) : shotDamage(t, u, foe)
    shields = `<div class="shotCard${y < 24 ? ' under' : ''}" style="left:${Math.max(9, Math.min(91, x))}%;top:${y < 24 ? camera.project(tileX(foe.pos, t.field), heightAt(t.field, foe.pos), tileZ(foe.pos, t.field)).y : y}%"><b>${sure ? 'Sure' : chance(t, u, foe) + '%'}</b><span>${aimMode === 'suppress' ? 'Pins them' : harm + ' damage'}<small>${harm >= foe.hp ? foe.husk ? 'Shatters on kill' : 'Would kill' : 'They’ve got ' + foe.hp}</small></span></div>`
    const behind = covered(t, foe.pos) && !flanked(t, u.pos, foe.pos) ? shield(t, u.pos, foe.pos) : -1
    if (behind >= 0 && t.worn[behind] && lasts(t, behind) === 1) shields = shields.replace('</small>', ' · One more and their cover goes</small>')
    if (foe.husk && harm >= foe.hp) {
      for (const [hit, shards] of chain(t, foe)) {
        const at = chest(hit.pos)
        shields += `<i class="stop glassHit" style="left:${at.x}%;top:${at.y}%">−${Math.min(hit.hp, shards)}</i>`
      }
    }
  }
  // Who they've got in mind, for anybody the mouse is on.
  const minded = t.units[eyed >= 0 ? eyed : glanced]
  if (minded?.hostile && minded.hp && !minded.yielded && spotted(t, minded.pos) && !aimMode) {
    const running = bolts(t, minded), mark = running ? undefined : eyeing(t, minded)
    const say = running ? 'About to run for it' : minded.suppressed ? 'Pinned down' : mark ? 'After ' + mark.name : ''
    if (say && foe) shields = shields.replace('</small></span>', `</small><small class="after">${say}</small></span>`)
    else if (say) {
      const at = dot(tileX(minded.pos, t.field), heightAt(t.field, minded.pos), tileZ(minded.pos, t.field))
      shields += `<div class="shotCard mind" style="left:${Math.max(9, Math.min(91, at.x))}%;top:${Math.min(88, at.y + 3)}%"><span>${say}</span></div>`
    }
    if (mark) lines += line([minded.pos, mark.pos].map(chest), 'theirs')
  }
  if (lines || shields) board.insertAdjacentHTML('beforeend', `<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${shields}`)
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
// The deck's been moved by hand, so everything stuck to it goes along. The bare tiles catch up once it stops, or they'd sit over a door and take its click.
let nudged = 0
function handled(t: Tactical) {
  nudged = performance.now()
  drawTrail()
  restick(t, true)
  spreadLabels()
  view.resize()
}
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
    const across = go('KeyA') - go('KeyD'), along = go('KeyW', 'ArrowUp') - go('KeyS', 'ArrowDown'), round = go('ArrowRight') - go('ArrowLeft')
    if (across || along) {
      camera.pan(across * by, along * by)
      camera.frame(prefs.view)
    }
    if (round) {
      camera.spin(prefs.view, round * gap / 850)
      handled(t)
    }
  }
  const moved = camera.glide(prefs.view, gap)
  const rested = !moved && nudged > 0 && performance.now() - nudged > 90
  if (rested) nudged = 0
  if (moved || swinging || rested || view.walkers().size || tagged.size) restick(t, moved, !moved && (swinging || rested))
  if (moved) {
    placeYells(t)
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
  if (tutor) {
    // The last objective closes the lesson. Walking out just closes it.
    if (win) nextLesson()
    else endDrill()
    return
  }
  // Not home yet. There's another deck.
  if (win && tactical && goesOn(tactical)) {
    if (!film) render()
    return
  }
  noteEnd(win)
  const close = win && battle && !tactical && g.tale && view.animated() && scraped(battle.hp, battle.full)
  // &now carries on to what comes of it.
  if (trial && !(win && wanted.has('now'))) return location.assign(location.pathname)
  if (g.tale?.founding && mission.id.startsWith('founding-')) {
    settleFounding(g, Number(mission.id.slice(9)), win, tactical, battle)
  } else if (mission.id === 'breakout') {
    record(g, mission.id, mission.title, win, undefined, tactical)
    const name = tactical!.casualty
    if (win) release(g)
    const died = casualties(g, mission.id, tactical!, win).map((id) => profiles[id].name)
    feedback(name + (win ? ' is back aboard' : ' is still captive') + (died.length ? '. ' + died.join(' and ') + ' didn’t come home' : ''))
  } else comeHome(g, mission.id, win, { battle, tactical })
  withdrawing = false
  battle = undefined
  tactical = undefined
  place = ashore()
  save()
  // Not until the last shot's landed.
  const sting = () => {
    audio.quiet(win ? 1.6 : 2.4, 0.15)
    audio.play(win ? 'victory' : 'defeat', { vary: 0, delay: 0.25 })
  }
  if (film) afterFilm = sting
  else sting()
  if (close) {
    showMoment({ kind: 'whisker', who: 0, title: 'By a whisker', say: 'She’s still here. Don’t anybody lean on anything.', cue: 0 })
    hold = Math.max(hold, pause)
  }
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
let landed = 0
// How many had died before this turn ended.
let buried = 0
let finishJump: (() => void) | undefined
function command(id: string) {
  if (finishJump) return
  // The second half of a double click shouldn't skip the trip, or launch what's waiting at the end of it.
  if (id === 'launch' && performance.now() - landed < 450) return
  if (id === 'withdraw' && performance.now() < settling) return
  if (vista) return id === 'skip' ? endVista() : undefined
  if (film) {
    if (id === 'skip' || film.orders) endFilm()
    if (id === 'skip' || film || !g.tale || result(tactical!)) return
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
  if (cmd === 'retreat' || (cmd === 'readOrders' && tactical && g.tale && !tutor)) {
    readingOrders = cmd === 'readOrders'
    aimAt('')
    withdrawing = true
    if (battle) battle.paused = true
    render()
    return
  }
  if (withdrawing) {
    if (cmd === 'leave') {
      finish(false)
    }
    if (cmd === 'resume') {
      readingOrders = false
      withdrawing = false
      render()
    }
    return
  }
  if (battle && !tactical && !stage) {
    if (cmd === 'cap' && !tutor) {
      battle.watch = kestrel
      captain(battle, arg)
      special = false
      render()
      return
    }
    if (cmd === 'b-ready') {
      sizing = undefined
      special = false
      if (battle.deploying) {
        openFire(battle)
        ordering = kestrel
        audio.play('alert', { gain: 0.5 })
      }
      return render()
    }
    if (cmd === 'b-foe') scouting = { b: battle, i: (scouting?.b === battle ? scouting.i : battle.index) === i ? -2 : i }
    if (cmd === 'b-orders') special = !special
    if (cmd === 'd-ship') ordering = i
    if (cmd === 'd-foe') {
      sendShip(battle, ordering, i)
      scouting = { b: battle, i }
    }
    if (cmd === 'swing') battle.watch = i
    if (cmd === 'b-cover') coverThem(battle)
    if (cmd === 'engines' && canBurn(battle)) {
      runEngines(battle)
      audio.play(battle.star!.burn ? 'hull-ignition' : 'door', { gain: battle.star!.burn ? 0.4 : 0.25, rate: 0.5 })
      battle.paused = false
    }
    if (cmd === 'kettle') {
      lift(battle)
      audio.play('click', { gain: 0.5 })
    }
    // Your hands are on Kestrel 9's guns. Reaching for them brings you back to her.
    if (['room', 'fireGun', 'lockGun', 'hitRoom'].includes(cmd) && battle.watch !== kestrel) {
      battle.watch = kestrel
      return render()
    }
    if (cmd === 'damage' && !musterCrews(battle.deck)) feedback('Nothing’s broken yet.')
    if(cmd==='room') priority(battle,i)
    if (cmd === 'fireGun' && !i && jammed(battle)) audio.play('boot', { gain: 0.8 })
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
  if (tactical && !stage) {
    if (cmd === 'cinema') {
      nextCamera(prefs)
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
    if (cmd === 'moreOrders' || cmd === 'moreNotes') {
      if (cmd === 'moreOrders') moreOrders = !moreOrders
      else moreNotes = !moreNotes
      render()
      return
    }
    moreOrders = false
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
    if (cmd === 'back') {
      const step = steps.at(-1)
      if (!step || stepsOf !== tactical || aimMode || onceStill('back')) return
      steps.pop()
      takeBack(tactical, step)
      following = -1
      audio.play('undo', { gain: 0.6 })
      camera.frame(prefs.view, active(tactical).pos)
      render()
      return
    }
    if (cmd === 'end' && onceStill('end')) return
    // Nobody on the lever. Ask, because it isn't coming back.
    if (cmd === 'end' && !result(tactical) && jumping(tactical).length && tactical.slip!.sure !== tactical.round) {
      tactical.slip!.sure = tactical.round
      return render()
    }
    if (cmd === 'knock') {
      if (!canKnock(tactical)) return
      knock(tactical)
      steps = []
      audio.play('blast', { gain: 0.3, rate: 1.9 })
      const lines = ['Oi. This tap’s dripping.', 'I’d like to complain about the room.', 'What time’s breakfast?', 'Is this thing meant to be locked?']
      // One complaint at a time.
      airwaves.urgent = []
      airwaves.until = 0
      interrupt(airwaves, ['knock' + tactical.round, 0, lines[(tactical.round - 1) % lines.length]])
      return render()
    }
    // One click on somebody you can hit is a shot, once everybody's boots have stopped.
    if (wideDeck() && ['shoot', 'ace', 'melee', 'suppress'].includes(cmd) && tactical.units[i]?.hostile && onceStill(id)) return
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
    if (cmd === 'onward') {
      tactical = onward(tactical)
      audio.play('collapse', { gain: 0.6 })
      render()
      return
    }
    if (cmd === 'finish') wrap(tactical)
    if (cmd === 'leave') leaveNow(tactical)
    if (cmd === 'turn') turnThem(tactical)
    if (cmd === 'deal') takeIt(tactical)
    if (cmd === 'nodeal') turnDown(tactical)
    if (cmd === 'cellone') openOne(tactical)
    if (cmd === 'cellall') openAll(tactical)
    if (cmd === 'draw') draw(tactical)
    // They've held it. There's still somebody on the line.
    if (cmd === 'end' && elsie.interrupts(tactical, g.tale)) {
      const t = tactical
      return askElsie('line', (how) => {
        elsie.stay(t, how)
        if (how === 'on') cutIn(elsie.chat)
        command('end')
      })
    }
    if (cmd === 'end') {
      steps = []
      buried = tactical.units.filter((u) => u.dead).length
      endTurn(tactical, tutor ? evenOdds : undefined)
      if (tactical.freight || tactical.wagons) audio.play('transit', { gain: 0.5, rate: 0.5 })
      tactical.field?.sight.forEach((p) => seen.add(p))
    }
    if (
      cmd === 'save' || cmd === 'refuse' || cmd === 'carry' || cmd === 'mend' || cmd === 'brake' || cmd === 'usher' || cmd === 'clear' || cmd === 'hold' || cmd === 'promise' || cmd === 'salvo'||cmd === 'pair' || cmd==='deck'||cmd==='relay'||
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
      const taken = tactical.taken, speaker = active(tactical), dark = shown(tactical)
      flourish = cmd === 'ace' ? showpieces[speaker.id].name : ''
      if (stepsOf !== tactical) {
        stepsOf = tactical
        steps = []
        seen = new Set(tactical.field?.sight)
      }
      const was = cmd === 'move' && g.tale && !tutor && tactical.field ? before(tactical) : undefined
      act(tactical, cmd, i, tutor ? steadyHand : undefined)
      if (shown(tactical) > dark && prefs.cinema && view.animated() && !result(tactical)) {
        steps = []
        startVista(tactical, atMoon(tactical) ? 'dial' : unkeyed(tactical) ? 'key' : launched(tactical) ? 'launch' : atHold(tactical) ? 'doors' : atDock(tactical) ? 'leaving' : awake(tactical) > 1 ? 'both' : 'first')
        return
      }
      if (was && harmless(tactical, was, seen)) steps.push(was)
      else steps = []
      tactical.field?.sight.forEach((p) => seen.add(p))
      if (tactical.taken > taken) audio.bark(voiceId(speaker), 'take', 0.2)
    }
    // Stay with whoever's walking until they get there, then go to whoever's next.
    const next = previous !== tactical.selected
    if (camera.step && cmd === 'move' && view.animated()) following = previous
    else if (camera.step && (cmd === 'select' || next)) {
      following = -1
      camera.frame(prefs.view, active(tactical).pos)
    }
    // The camera's for shots and blasts. You can see people walk from where you are.
    const filmed = prefs.cinema && view.animated() && (prefs.brief ? !!flourish || decisive(tactical.cues) : tactical.cues.some((c) => c.kind === 'fire' || c.kind === 'blast'))
    // What they shout at each other, and the odd moment that stops everybody.
    const lean = !!g.tale && !tutor && !!tactical.field
    if (lean && loud.of !== tactical) loud = { of: tactical, them: new Overheard(), had: new Set() }
    const shouts = lean ? loud.them.listen(tactical, tactical.cues, (p) => spotted(tactical!, p)) : []
    const died = cmd === 'end' ? tactical.units.filter((u) => u.dead)[buried] : undefined
    const big: Moment | undefined = died ? { kind: 'fallen', who: 0, title: died.name + ' is dead', say: 'I was going to get to them.', cue: 0 } : lean ? moment(tactical, tactical.cues, loud.had) : undefined
    if (big && !died) loud.had.add(big.kind)
    if ((cmd === 'open' || cmd === 'secure') && filmed) audio.play('door', { gain: 0.8 })
    // The end of a turn, and what the floor's about to do.
    const lurch = cmd !== 'end' || result(tactical) ? undefined
      : () => tactical?.drift ? tactical && adrift(tactical) ? audio.play('shield', { rate: 0.45, gain: 0.6 }) : audio.play('armor', { rate: 0.55, gain: 0.8 }) : audio.play('door', { rate: 0.6, gain: 0.25 })
    if (filmed) {
      // Not when it's their turn, or the end, or somebody's about to say something.
      film = startFilm(tactical, wideDeck() && !!tactical.field && cmd !== 'end' && !big && !result(tactical) ? ordersUnder(tactical) : '')
      film.big = big
      afterFilm = () => {
        lurch?.()
        shouts.forEach((s) => yell(s, 300))
      }
      // Save a completed sortie immediately, even if the tab closes during playback.
      if (!battle && !tactical.drill && result(tactical)) finish(result(tactical) === 'won')
      return
    }
    if (cmd === 'open' || cmd === 'secure') audio.play('door', { gain: 0.8 })
    lurch?.()
    deckSounds(tactical)
    if (shouts.length || big) {
      const wait = view.deckWait(tactical), clips = sequence([...tactical.cues]).clips
      const at = (cue: number) => wait + (clips[cue] ? clips[cue].start + clips[cue].length * 0.6 : 0)
      shouts.forEach((s) => yell(s, at(s.cue)))
      if (big && view.animated()) window.setTimeout(() => showMoment(big), at(big.cue))
    }
    if (result(tactical)) {
      const lastShot = tactical.cues.some((c) => c.kind === 'fire' || c.kind === 'blast') && view.animated()
      if (lastShot) renderTactics(tactical)
      finish(result(tactical) === 'won', (lastShot ? view.deckTime() + 80 : 0) + (big && view.animated() ? pause : 0))
      return
    }
    render()
    return
  }
  if (stage) {
    switch (cmd) {
      case 'resumeSecond': {
        const second = savedTale(secondKey)
        if (second) begin(second, true)
        return
      }
      case 'beginSecond': {
        const previous = savedTale()
        if (panel !== 'second' || !previous || savedTale(secondKey)) return
        const second = secondWatch(previous)
        if (!second) return
        try { writeSlot(localStorage, second) }
        catch { feedback('Could not save the second watch. Your original campaign is safe.'); return }
        return begin(second)
      }
      case 'coyotes': {
        const saved = savedTale()
        if (saved) return begin(saved, true)
        panel = 'mode'
        render()
        return
      }
      case 'coyotesNew':
        panel = 'afresh'
        render()
        return
      case 'coyotesAgain':
        panel='mode';render();return
      case 'watchMode':
        if(!modes[i])return
        difficulty = modes[i]
        return playComic(yardIntro, begin, 'Review the job')
      case 'watchMoth':
        return playPrologue(() => playComic(mothAboard, backToTitle, 'Back to title'))
      case 'watchIntro':
        panel = ''
        return watchOpening()
      case 'pausePrologue':
        if (stage === 'prologue' && prologue) {
          prologue.paused = !prologue.paused
          const toggle = ui.querySelector('[data-act="pausePrologue"]')
          if (toggle) toggle.textContent = prologue.paused ? 'Play' : 'Pause'
        }
        return
      case 'restartPrologue':
        if (stage === 'prologue' && prologue) {
          prologue.elapsed = 0
          prologue.paused = false
          prologue.sounded.clear()
          const toggle = ui.querySelector('[data-act="pausePrologue"]')
          if (toggle) toggle.textContent = 'Pause'
        }
        return
      case 'skipPrologue':
        if (stage === 'prologue') endPrologue()
        return
      case 'previousScene':
        if (stage === 'intro' && chapter > 0) {
          reading = true
          chapter--
          showChapter()
        }
        return
      case 'pauseScene':
        if (stage === 'intro') {
          reading = !reading
          const toggle = ui.querySelector('[data-act="pauseScene"]')
          if (toggle) toggle.textContent = reading ? 'Auto' : 'Pause'
        }
        return
      case 'nextScene':
        if (stage === 'intro') advanceOpening()
        return
      case 'skipOpening':
        if (stage === 'intro' && !onHold()) endOpening()
        return
      case 'replyTo': {
        const reply = onHold() ? comic!.replies![i] : undefined
        if (!reply) return
        audio.hush()
        comic = undefined
        reel = []
        chapter = 0
        stage = ''
        return reply.then()
      }
    }
    if (stage === 'intro' || stage === 'prologue') return
  }
  if (g.tale && !stage && !battle && !tactical) {
    if (g.tale.founding && !shared.includes(cmd) && cmd !== 'origins') {
      if (['t-open', 't-job', 't-lock', 't-mate', 't-shut', 't-tab', 't-fold', 't-part', 't-room', 't-ask', 't-learn', 't-hand', 't-unhand', 't-way'].includes(cmd)) return void orderAboard(id)
      // What a job's about, before you take it.
      if (cmd === 't-ready') {
        place = { ...ashore(), launch: arg }
        render()
        return
      }
      // The raider cuts the first trip short.
      const intercept = cmd === 'found' && i === 1 && g.tale.founding.leg === 2
      let way = intercept ? ['virilon', 'emberley'] : undefined
      if (cmd === 'fit') {
        if (arg.startsWith('fly-')) {
          way = flyLocal(g, Number(arg.slice(4)))
          if (way) place = { ...ashore(), tab: 'map' }
        } else if (arg === 'answer') {
          audio.play('radio', { gain: 0.3, rate: 0.9 })
          return playComic(foundingScenes[6], () => {
            dockOrder(g, arg)
            readComic(g.tale!, 'founders-6')
            save()
            render()
          })
        } else dockOrder(g, arg)
      }
      else if (cmd === 'found' && firstFavours[Number(arg.split('-')[0])]) {
        const [job, n] = arg.split('-').map(Number), told = settleFavour(g, job, n)
        if (!told) return
        place = ashore()
        audio.play('airlock', { gain: 0.4, rate: 0.7 })
        feedback(told)
      }
      else if (cmd === 'found') {
        const job = launchFounding(g, i)
        if (!job) return
        mission = job.mission
        withdrawing = false
        panel = ''
        if (job.battle) {
          battle = sizing = job.battle
          battle.warn = true
        } else tactical = job.tactical
      } else return
      save()
      const chart = ui.querySelector<SVGSVGElement>('.localSky')
      if (chart && way && !prefs.still && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        audio.play('transit', { gain: 0.36, rate: 0.85 })
        // One lane after another.
        const lane = (i: number) => {
          finishJump = flyOnChart(chart, way![i], way![i + 1], intercept, () => {
            finishJump = undefined
            if (i + 2 < way!.length && !document.hidden) lane(i + 1)
            else render()
          })
        }
        lane(0)
        return
      }
      render()
      return
    }
    // Following something up from the panel is as good as reading the news beside it.
    if (cmd === 'sb' && g.tale.news && g.tale.step === 'home' && !g.tale.trip && !g.tale.report && berthOffer(g.tale) === undefined) delete g.tale.news
    if (g.tale.watch && (cmd === 'sb' || specialPage())) {
      const m = g.tale.watch
      if (cmd === 'sb') {
        if (arg === 'print') {
          window.print()
          return
        }
        if (arg === 'export') {
          exportBook(ui).catch(() => feedback('Could not load the artwork. Try Print instead.'))
          return
        }
        screen = arg === 'close' ? '' : arg
      }
      if (cmd === 'story' && specialPage() === screen && answerStory(g, screen, arg)) {
        feedback('Added to the flight log')
      }
      const arc = storyFor(screen)
      if (cmd === 'storyMap' && arc && specialPage() === screen && phase(g, arc) === 'job') {
        screen = ''
        orderAboard('t-world:' + crewLocation[arc.job])
      }
      if (cmd === 'aboard' && screen === specialPage() && aboardAction(g, arg)) {
        screen = ''
        feedback(arg.startsWith('visit-') ? sat(g, Number(arg.slice(6))) : 'Added to the flight log')
      }
      if (cmd === 'draughts' && screen === 'draughts' && playDraughts(g, arg)) {
        screen = ''
        feedback('Hask & Teller · Added to your flight log')
      }
      if (cmd === 'dock' && screen === 'eastDock' && hearDock(g, arg)) {
        screen = ''
        feedback('East Dock · Added to your flight log')
      }
      if((cmd==='pass'||cmd==='lift')&&screen==='bond'&&commitPromise(g,i,cmd)){
        screen=''
        feedback(cmd==='lift'?'Promise made · Go back':'Promise made · Two taps')
      }
      if (cmd === 'tell' && screen === 'pair-' + arg.split('-')[0] && tell(g, arg.split('-')[0], arg.split('-')[1])) screen = ''
      if (cmd === 'mend' && screen === 'mend' && mendShip(g)) {
        screen = ''
        place = { ...ashore(), tab: 'ship', part: 'hull', mended: true }
        audio.play(plated(g.tale!) ? 'plate' : 'hull-ignition', { gain: 0.5, rate: 0.7 })
      }
      if (cmd === 'word' && screen === 'quarrel' && giveWord(g, arg)) screen = arg === 'go' ? 'captive' : ''
      if (cmd === 'heard' && screen === 'reunion' && heardOut(g)) screen = ''
      if (cmd === 'terms' && (answerCrane(g, arg) || (arg === 'chase' && pursuing(g)))) {
        screen = ''
        if (arg === 'chase') place = { ...ashore(), favour: courier }
      }
      if (cmd === 'answer') answer(g, !!i)
      if (cmd === 'marker' && onTheLine(g.tale)) {
        if (i) return playComic(going, () => {
          mission = jobById(marker)
          withdrawing = false
          place = ashore()
          sizing = battle = fight(g, marker)
          battle.warn = prefs.warn
          save()
          render()
        }, 'Go')
        decideHollis(g.tale, 'off')
      }
      if (cmd === 'letter') readLetter(g)
      if (cmd === 'rescue') {
        evacuate(g, i)
        if (g.tale.step === 'home') screen = ''
      }
      if (cmd === 'boat') escort(g, i)
      if (cmd === 'breakout' && m.prisoner >= 0) {
        screen = ''
        mission = { ...jobById('tale-brig'), id: 'breakout', title: 'Bring ' + profiles[m.prisoner].name + ' home' }
        tactical = land(g, 'tale-brig', party(g))
        tactical.casualty = profiles[m.prisoner].name
        withdrawing = false
      }
      if (cmd === 'deal' || cmd === 'ransom') {
        outfit(g, cmd, i)
        screen = ''
      }
      save()
      render()
      return
    }
    if (cmd === 'origins' && place.who === 0) {
      const past = g.tale.heard.includes('vance') || g.tale.mission > 2
      return playComic(past ? origins : yardIntro, render, 'Back to the ship')
    }
    if ((cmd === 'pledge' && place.who !== undefined && pledge(g, place.who, i)) || (cmd === 'aboard' && place.tab === 'ship' && aboardAction(g, arg))) {
      feedback(cmd === 'aboard' ? 'Added to the flight log' : g.tale.watch!.pledge ? 'Send them both on the next job' : 'No longer covering')
      save()
      render()
      return
    }
    if (g.tale.watch && place.tab === 'ship' && !place.flight && !g.tale.news && (cmd === 'rig' || cmd === 'build' || cmd === 'stock')) {
      const before = g.credits
      if (cmd === 'rig') fitRig(g, i)
      else if (cmd === 'stock' || port(g.tale)) outfit(g, cmd, i)
      audio.play(g.credits < before ? 'upgrade' : 'reload', { gain: 0.35 })
      save()
      render()
      return
    }
    if (orderAboard(id) || !shared.includes(cmd)) return
  }
  binding = undefined
  switch (cmd) {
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
    case 'test':
    case 'still':
      if (cmd === 'cinema') nextCamera(prefs)
      else prefs[cmd] = !prefs[cmd]
      applyOptions()
      break
    case 'testSave':
      saveReport(['Graphics: ' + (prefs.light ? 'Laptop' : 'High'), 'Drawn by: ' + view.graphics()])
      break
    case 'testClear':
      clearTest()
      break
    case 'audio':
      prefs.sound = !prefs.sound
      persist(prefs)
      audio.configure(prefs)
      break
    case 'gear':
    case 'gun':
    {
      const credits = g.credits, had = JSON.stringify(g.roster.members[selectedRanger])
      if (g.tale) wear(g, selectedRanger, i, cmd)
      else equip(g, selectedRanger, i, cmd)
      if (JSON.stringify(g.roster.members[selectedRanger]) !== had) audio.play(g.credits < credits ? 'confirm' : 'upgrade', { gain: 0.5 })
    }
      break
    case 'train':
      train(g, selectedRanger, i)
      if (g.tale) audio.play('training', { gain: 0.3 })
      break
    case 'way':
      settle(g, selectedRanger, i)
      audio.play('training', { gain: 0.3 })
      break
    case 'retrain':
      retrain(g, selectedRanger)
      break
    case 'titleScreen':
      save()
      g = fresh()
      stage = 'title'
      panel = ''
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
  // The left button slides the deck and the right one turns it. A finger slides it too.
  const touch = e.pointerType === 'touch', turning = !touch && e.button === 2, held = turning ? 2 : 1
  if (!board || (!turning && !touch && e.button)) return
  // It has to travel before a click becomes a drag.
  let travel = 0
  let x = e.clientX,
    y = e.clientY
  board.onpointermove = (event) => {
    if (!touch && !(event.buttons & held)) return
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
    if (tactical) handled(tactical)
  }
})
// Clicks on the artwork reach the canvas, not the interface, and still have to
// start the title song. Capturing runs this before any button plays its sound.
addEventListener('click', () => audio.unlock(), true)
// Ignore movement between a button's children and rapid sweeps across menus.
let nextHover = 0
ui.addEventListener('pointerover', (e) => {
  if (stage === 'intro' || e.pointerType !== 'mouse' || e.buttons || performance.now() < nextHover) return
  const button = (e.target as Element).closest('button[data-act]:enabled')
  if (!button || (e.relatedTarget instanceof Node && button.contains(e.relatedTarget))) return
  nextHover = performance.now() + 130
  audio.play('ui-hover', { gain: 0.18 })
})
ui.addEventListener('pointerdown', (e) => {
  if (stage !== 'intro' && e.button === 0 && (e.target as Element).closest('button[data-act]:disabled'))
    audio.play('ui-denied', { gain: 0.42 })
}, true)
ui.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  const button = el.closest<HTMLButtonElement>('[data-act]')
  if (dragged) {
    dragged = false
    return
  }
  if (button && !button.disabled) {
    const act = button.dataset.act!
    // Turning a comic page is silent.
    if (stage !== 'intro') {
      const cancel = /^(cancel|back|close|resume|undo)|-cancel/.test(act)
      const pick = tactical && /^(select|target|nextTarget|aim)/.test(act)
      audio.play(cancel ? 'ui-cancel' : pick ? 'pick' : 'click', { gain: 0.5 })
    }
    command(act)
  } else if (el.classList.contains('scrim')) command(withdrawing ? 'resume' : '')
})
ui.addEventListener('input', (e) => {
  const el = e.target
  if (el instanceof HTMLInputElement && el.matches('.mix input[type=range]')) {
    const bus = el.dataset.mix === 'music' || el.dataset.mix === 'ambience' ? el.dataset.mix : 'volume'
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
  if (finishJump) {
    if (e.key === 'Escape') finishJump()
    return
  }
  if (!stage && !battle && !tactical && specialPage()) {
    if (e.key === 'Escape') command('sb:close')
    return
  }
  if (e.key === 'Escape' && !stage && !battle && !tactical && !panel && !comic && ui.querySelector('.one')) {
    if (g.tale?.news || place.flight) return
    command(opened(place) ? 't-shut' : 'settings')
    return
  }
  if (stage && !binding) {
    if (stage === 'prologue') {
      const pressing = (e.target as Element).closest?.('button') && (e.code === 'Enter' || e.code === 'Space')
      if (e.code === 'Escape') command('skipPrologue')
      else if (!e.repeat && e.code === 'KeyP') command('pausePrologue')
      else if (!e.repeat && e.code === 'KeyR') command('restartPrologue')
      else if (!e.repeat && !pressing && ['Space', 'Enter', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
        command('skipPrologue')
      }
    } else if (stage === 'intro') {
      const pressing = (e.target as Element).closest?.('button') && (e.code === 'Enter' || e.code === 'Space')
      if (onHold() && !e.repeat && /^(Digit|Numpad)[12]$/.test(e.code)) command('replyTo:' + (Number(e.code.at(-1)) - 1))
      else if (e.code === 'Escape') command('skipOpening')
      else if (!e.repeat && e.code === 'ArrowLeft') command('previousScene')
      else if (!e.repeat && e.code === 'KeyP') command('pauseScene')
      else if (!e.repeat && !pressing && ['Space', 'Enter', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
        command('nextScene')
      }
    } else if (e.code === 'Escape' && panel) command('')
    return
  }
  // Any order at all, and the picture gets out of the way.
  if (film?.orders && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && (['Tab', 'KeyF', 'KeyZ'].includes(e.code) || squadKeys.some((k) => prefs.keys[k] === e.code))) endFilm()
  if (vista) {
    if (e.code !== 'Space' && e.code !== 'Escape') return
    e.preventDefault()
    return e.repeat ? undefined : endVista()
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
  if (battle && !tactical && sizing === battle) {
    if (withdrawing) return e.code === 'Escape' ? command('resume') : undefined
    return e.code === 'Enter' && !(e.target as Element).closest?.('button') ? command('b-ready') : e.code === 'Escape' ? command('retreat') : undefined
  }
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
  // One to four, for the choice in front of you.
  if (!e.repeat && !withdrawing) {
    if (battle && !tactical && pleading(battle) && /^Digit[123]$/.test(e.code)) return command(['cover', 'ram', 'carryOn'][Number(e.code[5]) - 1])
    if (!battle && !tactical && e.code === prefs.keys.fleet) command(panel === 'fleet' ? '' : 'fleet')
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
      if (e.code === prefs.keys.evade) command(battle.star && canBurn(battle) && !canDodge(battle) ? 'engines' : 'evade')
      if (e.code === prefs.keys.call) {
        const b = battle
        if (b.call.id >= 0 && b.call.left && !callReady(b)) feedback(!b.elapsed ? 'Engage first. Then they can give the order.' : b.boarding || b.intrusion !== 'clear' ? 'Not while there’s a boarding on.' : b.paused ? 'Resume first.' : 'Nothing to use it on yet.')
        else command('call')
      }
    }
    // The rest of the squad's keys, for whatever hasn't been given to something else.
    if (tactical && wideDeck() && !squadKeys.some((k) => prefs.keys[k] === e.code)) {
      const t = tactical
      if (looking.includes(e.code)) return e.preventDefault(), void held.add(e.code)
      if (e.code === 'KeyZ' && !e.repeat) return command('back')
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
    else if (tactical) command(aimMode ? 'cancelAim' : moreOrders ? 'moreOrders' : g.tale && !tutor ? 'readOrders' : 'retreat')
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
// What you'd hear if everybody shut up for a minute.
function surroundings(): BedName | '' {
  // The film and the opening comic have the music to themselves.
  if (timingOf(comic?.beats[chapter]) || stage === 'prologue' || comic?.beats === yardLaunch || comic?.beats === mothAboard) return ''
  if (comic) {
    const beat = comic.beats[chapter]
    return comicBed('caption' in beat ? beat.picture : 'panels' in beat ? beat.panels[beat.shown].art : beat.illustration)
  }
  if (stage) return ''
  if (tactical) return deckBed(tactical)
  if (battle) return sizing === battle ? 'cabin' : 'helm'
  // Munoz has asked you to listen.
  if (screen === 'mend' && mendDue(g)?.quiet) return ''
  if (g.tale && rusty(g.tale)) return 'rattle'
  if (g.tale && plated(g.tale) && place.tab !== 'ship') return 'plated'
  return place.tab === 'ship' ? 'workshop' : 'cabin'
}
function hearAll() {
  audio.ambience(surroundings(), prefs.light)
  if (stage === 'prologue') return audio.tension(0.72)
  if (stage) return audio.tension(0.5)
  if (hushed && (hushed !== battle || outcome(hushed))) {
    hushed = undefined
    audio.quiet(0, 1)
  }
  if (film) return audio.tension(squadDanger(film.t), alone(film.t))
  if (tactical) return audio.tension(squadDanger(tactical), alone(tactical))
  audio.tension(!battle || sizing === battle ? 0.5 : hidden(battle.star) ? 0.55 + 0.45 * battle.star!.noise : shipDanger(battle))
}
// What test mode writes down about where you are.
function whereNow() {
  const t = tactical, b = battle, fight = tutor || t?.drill || t?.defending ? undefined : t ?? b
  const where = stage === 'title' ? 'the title screen' : stage === 'prologue' ? 'the intro film' : stage ? 'the opening' : panel ? 'the ' + panel + ' panel'
    : t ? mission.title + ', round ' + t.round : b ? mission.title + (sizing === b ? ', what’s out there' : '')
      : comic ? 'a comic' : g.tale ? `the ${place.tab || 'home'} page, mission ${g.tale.mission}` : 'the bridge'
  return {
    drawing: stage === 'prologue' ? 'Intro film' : film ? 'Action camera' : t ? 'On foot' : b ? sizing === b ? 'Pages' : 'Ship fights' : 'Pages', where, fight,
    about: fight && { id: mission.id, title: mission.title, kind: t ? 'squad' as const : 'ship' as const, mission: g.tale?.mission ?? 0, mode: g.tale?.watch?.mode ?? '' },
    rounds: t?.round ?? 0, hull: b ? (100 * b.hp) / b.full : 0,
  }
}
function noteEnd(win: boolean) {
  const b = tactical ? undefined : battle, t = tactical, over = b ? outcome(b) : t ? result(t) : ''
  const down = t?.units.filter((u) => !u.hostile && !u.hp).map((u) => u.name) ?? []
  fightOver(win ? 'won' : over ? 'lost' : 'left', b ? (b.hp <= 0 ? 'Kestrel 9 was beaten' : over === 'lost' ? ending(b) : '') : down.length ? down.join(', ') + ' down' : over === 'lost' ? 'Ran out of time' : '')
}
function frame(now: number) {
  if (finishJump || files.open) {
    last = now
    if (film) film.last = now
    requestAnimationFrame(frame)
    return
  }
  watchFrame(now, whereNow)
  hearAll()
  if (tactical && toured !== tactical && !film && !stage) {
    toured = tactical
    // Out of a save, and they'd gone already.
    if (tactical.rupture?.state === 'gone' || stopped(tactical) || tactical.shout || doorGone(tactical) || tactical.air?.by || tactical.order?.away) sailed = tactical
    if (tactical.brig && tactical.brig.state !== 'quiet') asked = lit = tactical
    if (tactical.order && tactical.order.state !== 'quiet') asked = tactical
    if (tactical.order && (tactical.order.state === 'run' || tactical.order.state === 'deal')) lit = tactical
    if (staged(tactical) && (tactical.round === 1 || tactical.slip?.queue.length === 3 && tactical.rupture?.state === 'cracked') && !shown(tactical) && !tactical.air?.by && prefs.cinema && view.animated()) startVista(tactical, atDock(tactical) ? 'berth' : atWreck(tactical) ? 'wreck' : atMarket(tactical) ? 'market' : atHold(tactical) ? 'hold' : atSlip(tactical) ? 'slip' : atCity(tactical) ? 'city' : atHall(tactical) ? 'hall' : atMoon(tactical) ? 'moon' : atHeart(tactical) ? tactical.holding ? 'stand' : 'heart' : atAsh(tactical) ? 'ruin' : atVow(tactical) ? 'yard' : atBrig(tactical) ? 'tender' : atProw(tactical) ? 'prow' : atRidge(tactical) ? 'ridge' : 'arrive')
  }
  // The door's open. What's behind it first, and then everybody who has to get out of here.
  if (tactical?.task?.clock && tactical.task.got && tactical.round <= tactical.task.got + 1 && unbolted !== tactical && !film && !stage && !vista) {
    const t = unbolted = tactical, tale = g.tale, out = () => prefs.cinema && view.animated() && !result(t) ? startVista(t, 'out') : render()
    if (tale && !tale.heard.includes('vance')) playComic(comics.vance.beats as Beat[], () => {
      readComic(tale, 'vance')
      save()
      out()
    }, comics.vance.button)
    else out()
  }
  // The first stretch has gone, and somebody's getting up in it.
  if (tactical && atRidge(tactical) && tactical.lights!.out === 1 && darkened !== tactical && !film && !stage && !vista && !result(tactical)) {
    darkened = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'dark')
  }
  // The west stairs have gone, and whoever was on them.
  if (tactical && atCity(tactical) && tactical.rupture?.state === 'gone' && sailed !== tactical && !film && !stage && !vista && !result(tactical)) {
    sailed = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'stairs')
  }
  // Two and a rest. You can hear which rounds are which.
  if (tactical && onBeat(tactical) && !film && !stage && !vista && thumped !== tactical.round) {
    thumped = tactical.round
    for (const [i, after] of [0, 620, 1240].entries()) setTimeout(() => audio.play('boom', { gain: 0.5, rate: i === 1 ? 0.5 : 0.42, vary: 0 }), after)
  }
  if (!tactical) thumped = 0
  // They've got the drummer. Listen to that.
  if (tactical && atHall(tactical) && stopped(tactical) && sailed !== tactical && !film && !stage && !vista && !result(tactical)) {
    sailed = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'hush')
  }
  // It's shouted, and everybody's gone over.
  if (tactical?.shout && tactical.shout.next > tactical.round && sailed !== tactical && !film && !stage && !vista && !result(tactical)) {
    sailed = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'loud')
  }
  // Six people, and what they were breathing.
  if (tactical && atAsh(tactical) && tactical.task!.got && sailed !== tactical && !film && !stage && !vista && !result(tactical)) {
    sailed = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'air')
  }
  // What Orrun's got to say for himself, what he does about it, and him going, if you let him.
  if (tactical?.order && !film && !stage && !vista && !result(tactical)) {
    const say = answering(tactical) && asked !== tactical ? 'offer' : tactical.order.state === 'run' && lit !== tactical ? 'burn' : tactical.order.away && sailed !== tactical ? 'sail' : undefined
    if (say === 'offer') asked = tactical
    if (say === 'burn') asked = lit = tactical
    if (say === 'sail') sailed = tactical
    if (say && prefs.cinema && view.animated()) startVista(tactical, say)
  }
  // Nine switches, and which of them you pressed.
  if (tactical?.brig && !film && !stage && !vista && !result(tactical)) {
    const { state } = tactical.brig, say = state === 'ask' && asked !== tactical ? 'desk' : state === 'all' && lit !== tactical ? 'free' : state === 'one' && lit !== tactical ? 'his' : undefined
    if (say) asked = tactical
    if (say && say !== 'desk') lit = tactical
    if (say && prefs.cinema && view.animated()) startVista(tactical, say)
  }
  // Nobody was looking at that door.
  if (tactical && doorGone(tactical) && !tactical.holding && sailed !== tactical && !film && !stage && !vista && !result(tactical)) {
    sailed = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'adrift')
  }
  // The ship's gone down the slip.
  if (tactical && launched(tactical) && tactical.rupture?.state === 'cracked' && sailed !== tactical && !film && !stage && !vista && !result(tactical)) {
    sailed = tactical
    if (prefs.cinema && view.animated()) startVista(tactical, 'launch')
  }
  if (vista) {
    if (vista.t === tactical) playVista(now)
    else {
      vista = undefined
      view.endAction()
    }
    last = now
    requestAnimationFrame(frame)
    return
  }
  if (film) {
    playFilm(now)
    last = now
    requestAnimationFrame(frame)
    return
  }
  if (stage) {
    const dt = Math.min(100, now - last)
    last = now
    if (stage === 'prologue') {
      playPrologueFrame(now, dt)
    } else if (stage === 'intro') {
      const timing = timingOf(comic?.beats[chapter])
      const shot = (timing || comic?.beats === yardLaunch) && ui.querySelector<HTMLImageElement>('.frame img')
      const length = reel[chapter]?.seconds ?? 1
      // It keeps ringing until you do something about it.
      if (comic?.beats === dovi.ringing && now - comic.rung > 2600) {
        comic.rung = now
        for (const wait of [0, 170, 340]) setTimeout(() => comic?.beats === dovi.ringing && audio.play('alert', { gain: 0.3, rate: 1.9, vary: 0 }), wait)
      }
      if (!reading && dt > 0 && !document.hidden && (!shot || shot.complete)) {
        if (timing?.cue && chapterTime === 0) {
          const [name, gain, rate] = timing.cue
          audio.play(name, { gain, rate })
        }
        chapterTime += dt / 1000
        if (timing?.overlay && shot && !prefs.still)
          shot.parentElement?.style.setProperty('--progress', String(Math.min(1, chapterTime / length)))
      }
      // The last page waits for you.
      if (chapterTime >= length && chapter < reel.length - 1) advanceOpening()
    }
    requestAnimationFrame(frame)
    return
  }
  if (battle && !tactical && consoleView) {
    const b = battle
    const wasPaused = b.paused
    if (tutor) keepAlive(b)
    const star = b.star && { ...b.star }
    const stuck = jammed(b), held = b.plate?.held, shields = b.shield, lock = locking(b),
      broken = b.deck.damage.filter((d) => d.kind).length
    if (!consoleView.busy && !squadron && !withdrawing && !outcome(b) && !(star && document.querySelector('.moment')))
      step(b, consoleView.combatDelta(Math.min(0.35, (now - last) / 1000)) * pace, tutor ? evenOdds : Math.random)
    projectBattery(b)
    if (star) hearStar(b, star)
    if (jammed(b) !== stuck) audio.play(stuck ? 'reload' : 'jam', { gain: 0.7 })
    if (b.plate?.held !== held) audio.play('plate', { gain: 0.9 })
    if (!shields && b.shield) audio.play('shield', { gain: 0.42 })
    if (locking(b) >= 0 && locking(b) !== lock && b.enemies[locking(b)].to === 'p') audio.play('alert', { gain: 0.55 })
    if (b.deck.damage.filter((d) => d.kind).length < broken) audio.play('repair', { gain: 0.35 })
    if (b.shots.length || b.breaks.length) {
      b.shots = b.shots.filter((s) => s.from !== 'p' && s.to !== 'p')
      fleetSounds(b)
      b.shots.length = b.breaks.length = 0
    }
    if (!wasPaused && b.paused && !outcome(b)) {
      if (b.intrusion === 'alert') audio.play('boarding', { vary: 0 })
      render()
    }
    doviDue(b)
    if (stage) return void requestAnimationFrame(frame)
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
  if (tactical) view.draw(now)
  last = now
  requestAnimationFrame(frame)
}
view.onSoldiers(() => {
  // Swap the stand-ins for finished models, except while a film is rolling.
  if (!stage && !film && !vista && transition === undefined && tactical) render()
})
// ?test turns test mode on, and it stays on until somebody turns it off in Settings.
if (wanted.has('test')) prefs.test = true
applyOptions()
// What a stranger would have chosen by then.
function decided(mission: number) {
  return Object.fromEntries(Object.entries({ choice: [2, 'stayed'], truth: [4, 'truth'], ledger: [5, 'leaked'], pact: [7, 'shared'], wray: [8, 'cleared'], late: [9, 'humans'], pods: [11, 'covered'], heart: [12, 'ship'] }).map(([k, [m, was]]) => [k, mission >= Number(m) ? was : '']))
}
// ?fight=tale-water goes straight to that ship fight, ?fight=tale-docks to that squad one, and leaves your saves alone.
// ?fight=yard and ?fight=dock are the first campaign's big ones.
if (trial in early) {
  g = newFounding(1, 'Captain')
  signOn(g)
  const f = g.tale!.founding!
  f.leg = itinerary.findIndex((jobs) => jobs.includes(early[trial]))
  f.stage = f.leg && 2
  g.tale!.at = destination(f) || g.tale!.at
  stage = ''
  const job = launchFounding(g, early[trial])!
  mission = job.mission
  tactical = job.tactical
} else if (trial) {
  g = newTale(1, 'Captain')
  const gap = trial === marker ? 5 : Object.keys(boards).find((n) => boards[Number(n)]('stayed').includes(trial)) ?? Object.keys(acts).find((n) => [acts[Number(n)].first, acts[Number(n)].second].includes(trial))
  Object.assign(g.tale!, { mission: Number(gap ?? 1), step: 'home', ...decided(Number(gap ?? 1)) })
  if (wanted.has('calls')) g.tale!.watch!.strangers = rung(Number(gap ?? 1), wanted.get('calls') !== 'no')
  // &gear=1 puts something bought in everybody's hands and on every gun mount.
  if (wanted.has('gear')) {
    const packs = [[item.shotgun, item.shield], [item.marine, item.shell], [item.rotary, 6], [item.rivet, item.cloak], [item.long, 1], [item.hook, 3]]
    for (const [i, m] of g.roster.members.entries()) {
      const [gun, gear] = packs[i % packs.length]
      Object.assign(m, { gun, gear, owned: [0, gun, gear] })
    }
    Object.assign(g.tale!.watch!, { goods: [0, 1, 3, 8, 9, 10], guns: [1, 8, 9, 10], rig: 3 })
  }
  stage = ''
  mission = jobById(trial)
  if (trial in decks) {
    signOn(g)
    for (const m of g.roster.members) if (m.hired) Object.assign(m, { xp: 40 * g.tale!.mission, rank: eligible({ ...m, xp: 40 * g.tale!.mission }) })
    tactical = land(g, trial)
    // &deck=2 starts on the second one, as if the first had gone well.
    // ?fight=tale-stand&now starts in the last round.
    if (wanted.has('now') && tactical.holding) tactical.round = tactical.fuse - 1
    if (wanted.get('deck') === '2') tactical = onward(Object.assign(tactical, { recorder: -1, secured: true }))
  } else {
    // As if you'd always taken the first of each two.
    for (const [i, h] of handsOf(g).entries()) {
      h.xp = 25 * (g.tale!.mission - 1)
      while (offered(i, h)) teach(g, i, 0)
    }
    sizing = battle = fight(g, trial)
  }
} else if (small) {
  g = newTale(1, 'Captain')
  const gap = small === courier ? 9 : Number(Object.keys(boards).find((n) => boards[Number(n)]('stayed').includes(small)) ?? 1)
  Object.assign(g.tale!, { mission: gap, step: 'home', box: 'sold', heard: Object.keys(comics), ...decided(gap) })
  signOn(g)
  for (const m of g.roster.members) if (m.hired) Object.assign(m, { xp: 25 * gap, rank: eligible({ ...m, xp: 25 * gap }) })
  takeCall(g.tale!)
  if (gap === 6) g.tale!.watch!.boats = [0, 1]
  if (small === courier) g.tale!.watch!.parley = 'chase'
  g.credits = small === 'tale-haul' ? 100 : 400
  g.tale!.at = jobPlace(g.tale!, small)
  place = { ...ashore(), favour: small }
  stage = ''
} else if (jobsDone > 0) {
  g = partWay(jobsDone)
  stage = ''
} else if (skip) {
  // ?act=2 starts at Mission 4, ?act=3 at Mission 7 and ?act=4 at Mission 10, with an ordinary crew, and leaves your saves alone too.
  g = newTale(Math.floor(Math.random() * 4294967296), 'Captain')
  const at = after || issue * 3 - 2
  Object.assign(g.tale!, { mission: at, box: 'sold', ...decided(after || at - 1) }, after && { step: 'home', heard: Object.keys(comics) })
  g.tale!.at = missionAt[at]
  if (wanted.get('hollis') !== 'new') g.tale!.watch!.hollis = known(at, wanted.get('hollis'))
  // &calls=yes or &calls=no, as if you'd told everybody that who's rung so far.
  if (wanted.has('calls')) g.tale!.watch!.strangers = rung(at, wanted.get('calls') !== 'no', wanted.get('calls') === 'back')
  // &pairs=no is if you'd told the three pairs the other thing each time.
  g.tale!.watch!.pairs = sofar(at, wanted.get('pairs') === 'no' ? 'no' : 'yes')
  if (after === 5) g.tale!.at = 'anchor'
  // &dovi=left or &dovi=through, and what comes of it. &elsie=call is the last call, and &elsie=on or &elsie=off the ending after it.
  const heard = (id: string) => (g.tale!.heard = g.tale!.heard.filter((x) => x !== id))
  const [rang, last] = [wanted.get('dovi'), wanted.get('elsie')]
  if (at >= 6 && (rang === 'left' || rang === 'through')) {
    g.tale!.watch!.dovi = rang
    if (after === 6) heard('cost')
  }
  if (after === 12 && last) {
    if (last === 'on' || last === 'off') g.tale!.watch!.elsie = last
    if (wanted.get('heart') === 'line') g.tale!.heart = 'line'
    heard('end')
  }
  signOn(g)
  Object.assign(g.level, at > 6 ? { armor: 2, guns: 2, shield: 1 } : { armor: 1, guns: 1, shield: 1 })
  // Hollis never rings when it's convenient.
  g.hull = maxHull(g) - (after === 5 ? 35 : 0)
  g.credits = 900
  g.day = 14
  for (const h of handsOf(g)) h.xp = 25 * (at - 1)
  for (const m of g.roster.members) if (m.hired) Object.assign(m, { xp: at > 6 ? 130 : 70, rank: eligible({ ...m, xp: at > 6 ? 130 : 70 }) })
  // &crew=rough has had a bad week: somebody dead, somebody hurt and somebody new. &crew=new has only the last.
  const crew = wanted.get('crew'), hull = Number(wanted.get('hull'))
  if (hull > 0) g.hull = Math.min(g.hull, hull)
  if (after && crew) {
    const lot = crew === 'rough' ? [15, 23, 33, 17] : [33, 17]
    g.tale!.hands = lot
    for (const id of lot) Object.assign(g.roster.members[id], { hired: true, missions: id === 17 ? 0 : 3, xp: 40 })
    if (crew === 'rough') {
      g.tale!.lost = [23, 15]
      Object.assign(g.roster.members[23], { hired: false, returns: 0 })
      Object.assign(g.roster.members[15], { hired: false, returns: g.day + 2 })
      Object.assign(g.roster.members[6], { returns: g.day + 1, injury: 1, wounds: 1 })
    }
  }
  // &lost=1,3 has buried whoever's on the list.
  for (const id of (wanted.get('lost') ?? '').split(',').filter(Boolean).map(Number)) {
    if (isRecruit(id) && profiles[id] && !g.tale!.hands?.includes(id)) g.tale!.hands = [...(g.tale!.hands ?? []), id]
    if (!id || !boarders(g.tale!).includes(id)) continue
    g.tale!.lost.push(id)
    g.tale!.fallen = { ...g.tale!.fallen, [id]: { day: g.day - 1, job: acts[at].second } }
    Object.assign(g.roster.members[id], { hired: false, returns: g.day + 1 })
  }
  if (g.tale!.lost.length) {
    const here = boarders(g.tale!), team = [...new Set([...g.roster.slots, g.tale!.fourth, ...here])].filter((i) => here.includes(i))
    g.roster.slots = team.slice(0, 3)
    g.tale!.fourth = team[3] ?? -1
  }
  stage = ''
}
if (previewIntro && !trial && !skip) watchOpening()
else render()
requestAnimationFrame(frame)
