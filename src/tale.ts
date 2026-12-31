import { settleDrum } from './drum.ts'
import { favours, named, type Way } from './favours.ts'
import { dead } from './bleeding.ts'
import { callThem, isRecruit, nickname, nicks } from './recruits.ts'
import { screenDelay } from './responders.ts'
import { validStop } from './stops.ts'
import { scratch } from './shelf.ts'
import { sharedVictory } from './crewStories.ts'
import { settleWagons } from './wagons.ts'
import { callersFor, settleCalls } from './silence.ts'
import { setAim } from './aims.ts'
import { settleSix } from './air.ts'
import { setOrder, settleOrder } from './order.ts'
import { setBrig, settleBrig } from './brig.ts'
import { settleBerth } from './berth.ts'
import { settleMarket } from './market.ts'
import { settleLights } from './lights.ts'
import { isOut, prepare, settleFinale } from './finale.ts'
import { giftsOf, homeTogether, moveOn, outfitPairs, refuses } from './pairs.ts'
import { noPlan } from './dovi.ts'
import { settle as settleElsie } from './elsie.ts'
import { decideHollis, rescue } from './hollis.ts'
import { married, nursed, upgradeCalls } from './strangers.ts'
import { hail, settleHail, upgradeHails } from './distress.ts'
import { manifest, upgradeGuns, validManifest, dispatchWatch, detail, record, ink, type Mode, type Manifest } from './watch.ts'
import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, maxShield, newGame, upgrades, type Campaign, type Mission, type Upgrade } from './campaign.ts'
import { drill, knacksOf } from './hands.ts'
import { ransom } from './conduct.ts'
import { board, courier, fileReport, lapse, pursuing, settleChase } from './crane.ts'
import { carried, closeQuarrel } from './quarrel.ts'
import { favourite, habits } from './rival.ts'
import { eligible, profiles, recovery, settleSquad } from './roster.ts'
import { result as ended, strike, updateSight, type Tactical } from './tactics.ts'
import { deckPlan, type StoryPlan } from './operations.ts'
import { fieldWidth } from './battlefield.ts'
import { rouse, setWatch } from './sneak.ts'
import { deadOf, layOut } from './risen.ts'
import { gotOut } from './tasks.ts'
import { ramming, stand } from './missions1012.ts'
import { newStar } from './star.ts'
import { boards, chapters, comics, councils, decisionArt, decisions, friends, last, moreJobs, shipNames, storyDecks, storyFights } from './missions.ts'
import { missionAt, worlds } from './starmap.ts'
import { tank, toll } from './voyage.ts'
import { clad, wearOut } from './rust.ts'
import { barge, join } from './wing.ts'
import { paid, shipReport, squadReport, validReport, type Report } from './report.ts'

// The new campaign: Captain Brack and the Coyotes. It borrows the old campaign's
// ship, squad and money, and nothing of its story. It keeps its own save.
export type Step = 'table' | 'breach' | 'offer' | 'home'
export type Box = '' | 'sold' | 'opened'
export type Choice = '' | 'stayed' | 'left'
export type Truth = '' | 'truth' | 'buried'
export type Ledger = '' | 'leaked' | 'sold'
export type Pact = '' | 'shared' | 'lent'
export type Wray = '' | 'cleared' | 'forced'
export type Late = '' | 'synths' | 'humans' | 'krell'
export type Pods = '' | 'covered' | 'pushed'
export type Heart = '' | 'ship' | 'line'
export type News = { job: string; won: boolean; pay: number; wages: number; prisoners: number; hull: number; hurt: number[]; came?: number[]; way?: number; led?: number }
export type Founding = {
  // Absent on the oldest saves. The numbers are from when there were thirteen jobs, so 1, 8 and 11 are skipped.
  leg?: number
  stage: number
  scrap: number
  care: '' | 'patients' | 'cargo'
  contract: '' | 'escort' | 'charges' | 'depot'
  failed: boolean
  // Whether Hask has been in to get Brack back. Saves from before that job haven’t got it, and play it next.
  dock?: boolean
}
export type Fallen = { day: number; job: string; said?: number }
export type Tale = {
  founding?: Founding
  // The last engagement can add several log panels before the next call.
  lastChanges?: string[]
  tracked?: string
  expired?: string[]
  watch?: Manifest
  // Which story mission you're on, or have just come back from.
  mission: number
  // The last checkpoint reached in the story mission.
  step: Step
  // Whose plan came out of the council.
  plan: string
  box: Box
  // What you did with ninety seconds at Redline-9.
  choice: Choice
  // Whether the crew know what Vance signed, and who got to read the ledger.
  truth: Truth
  ledger: Ledger
  // What the Synths got for joining, how Wray was talked into it, and who had to wait for fuel.
  pact: Pact
  wray: Wray
  late: Late
  // Whether you went back for Rusk's crew, and what you paid to put the Harvester out.
  pods: Pods
  heart: Heart
  // Everyone killed in action, including the last room.
  lost: number[]
  // Where and when they died, and which of two things Brack said for them. Saves from before he said anything haven’t got it.
  fallen?: Record<number, Fallen>
  // Side jobs done. Each is done once.
  done: string[]
  // Conversations had, and comics read.
  heard: string[]
  // Things people were given that money can't buy, by whose they are.
  keepsakes: number[]
  // Salvage runs so far.
  runs: number
  // The fourth hand on a boarding party.
  fourth: number
  // Soldiers you've hired, dead or not, and what the others call them.
  hands?: number[]
  names?: Record<number, string>
  // And the fifth and sixth, on the jobs that take six.
  more?: number[]
  // Which planet you're at, and what's in the tank.
  at: string
  fuel: number
  // How many bad lanes you've been down.
  met: number
  // The rest of the way there, while somebody's stopped you on the first lane of it.
  trip?: string[]
  // Which stop it was, if it wasn't raiders. Then the way starts from here.
  stop?: string
  // The ones that have happened, and how many long trips there have been.
  stopped?: string[]
  hauls?: number
  // What happened on the last trip, until it's been read. The numbers come first.
  news?: News
  report?: Report
}
export const taleKey = 'kestrel9-v1'
// Who can carry a gun in this part of the story. Everybody else is aboard, and busy.
const shipped = [0, 1, 2, 3, 6, 10]
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, Dutch = 6, Juno = 9, Moth = 10, Yale = 12, Tally = 13, Vohn = 14
// Yale walks out of Halfway with you. Tally comes off the carrier. Vohn comes aboard after Anchor-Point.
// Four more will fight for you if you do their job. Leave it on the wall and they stay at their posts.
type Progress = Pick<Tale, 'mission' | 'step' | 'done' | 'pact' | 'founding'> & Partial<Pick<Tale, 'heard' | 'lost' | 'hands'>>
function signed({ mission, step, done, pact, founding, heard, hands = [] }: Progress) {
  if (founding) return shipped.slice(0, Math.max(2, founding.stage))
  const past = (m: number, steps: Step[]) => mission > m || (mission === m && steps.includes(step))
  // On loan to the Synths, until Mission 9.
  const away = pact === 'lent' && mission < 9
  return [...shipped.filter((i) => i !== Grist || !away), ...(past(4, ['breach', 'offer', 'home']) ? [Yale] : []), ...(past(5, ['offer', 'home']) ? [Tally] : []), ...(past(6, ['home']) ? [Vohn] : []),
    ...Object.values(side).flatMap((j) => (j.joins !== undefined && done.includes(j.id) && !heard?.includes('shore.' + j.id) ? [j.joins] : [])), ...hands]
}
export function boarders(t: Progress) {
  return signed(t).filter(id => !t.lost?.includes(id))
}

// Bridge officers need no boarding locker. AX-4 stands watch before volunteering
// for field work. Munoz has a named bridge portrait but no tactical profile.
export function company(t: Tale) {
  const stage = t.founding?.stage ?? 6
  const ids = new Set(signed(t))
  if (stage >= 1) ids.add(Sira)
  if (stage >= 5) ids.add(Juno)
  if (t.box || t.mission > 1) ids.add(5)
  if (t.pact === 'lent') ids.add(Grist)
  return [...ids].sort((a, b) => a - b)
}
export const hasEngineer = (t: Tale) => t.founding?.leg === undefined ? t.founding?.stage !== 0 : t.founding.leg >= 5
export const complementOf = (t: Tale) => company(t).length + Number(hasEngineer(t)) - t.lost.length

const volunteers = [7, 8, 11] // Ossa, Psalm and Mule, who come aboard after their own jobs.
// Leave the recruit ashore until the captain pays for a berth. Old saves
// without the marker retain the volunteers they already had.
export const berthCost = 100
export function berthOffer(t: Tale) {
  const job = t.news?.job
  if (!job || !t.news?.won || !t.heard.includes('shore.' + job) || t.heard.includes('declined.' + job)) return
  return side[job]?.joins
}
export function resolveBerth(g: Campaign, answer: string) {
  const t = g.tale!, id = berthOffer(t)
  if (id === undefined || (answer !== 'hire' && answer !== 'pass')) return false
  const job = t.news!.job, name = profiles[id].name
  if (answer === 'hire') {
    if (g.credits < berthCost) return false
    g.credits -= berthCost
    t.heard = t.heard.filter(s => s !== 'shore.' + job)
    signOn(g)
  } else read(t, 'declined.' + job)
  const entry = answer === 'hire' ? name + ' signed on. Bunk and kit · ' + berthCost + ' CR.' : name + ' took passage to the next port.'
  ink(g, answer === 'hire' ? 'who' + id : 'hand4', side[job].title, entry)
  t.lastChanges = [...(t.lastChanges ?? []), entry]
  g.log.unshift('Day ' + g.day + '  /  ' + entry)
  return true
}
// Anybody but the Captain can die, once there's a crew. What the story does without them is in without.ts.
export const atRisk = (t: Tale, id: number) => id !== Brack && !t.founding
// The dead, and anybody captured.
export function gone(t: Tale) {
  const held = t.watch?.prisoner ?? -1
  return new Set(held >= 0 ? [...t.lost, held] : t.lost)
}
// Who can't be at the table: them, and Grist while the Synths have got it.
export function absent(t: Tale): ReadonlySet<number> {
  const all = gone(t)
  if (t.pact === 'lent' && t.mission < 9) all.add(Grist)
  return all
}
// Half way through a mission there's no port to hire anybody in, so if there's hardly a squad left Juno puts out a call.
const enough = 4
function answered(g: Campaign) {
  const t = g.tale!, free = profiles.map((_, i) => i).filter((i) => isRecruit(i) && !t.hands?.includes(i))
  while (boarders(t).length < enough && free.length) {
    const [id] = free.splice((g.day * 7 + t.mission * 11 + t.lost.length * 5) % free.length, 1), m = g.roster.members[id]
    t.hands = [...(t.hands ?? []), id]
    m.hired = true
    m.xp = greenXp(g)
    m.rank = Math.min(3, eligible(m))
    g.log.unshift('Day ' + g.day + '  /  ' + profiles[id].name + ' heard Juno’s call, and came.')
  }
}
// Who didn't come home. Lose, and nobody goes back for anybody you hired. The others only die on a deck you lost
// if you watched it happen, and the last room is another try at the same day.
export function casualties(g: Campaign, job: string, deck: Tactical, won: boolean) {
  const t = g.tale!, previous = t.lost.length, died: number[] = []
  const held = won && (job === 'tale-stand' || ended(deck) === 'won')
  for (const u of dead(deck)) {
    if (!atRisk(t, u.id) || isOut(deck, u.id) || u.id === t.watch?.prisoner || !boarders(t).includes(u.id)) continue
    if (!held && !isRecruit(u.id) && (job === 'tale-stand' || !u.dead)) continue
    if (job !== 'tale-stand' && nursed(t, u.id)) continue
    t.lost.push(u.id)
    t.fallen = { ...t.fallen, [u.id]: { day: g.day, job } }
    died.push(u.id)
    if (job !== 'tale-stand' || isRecruit(u.id)) g.roster.members[u.id].hired = false
    const name = profiles[u.id].name
    ink(g, 'list', 'In memory of ' + name, 'Day ' + g.day + ' · ' + name + ' fell on ' + jobById(job).title + '.')
    g.log.unshift('Day ' + g.day + '  /  ' + name + ' was killed in action.')
  }
  if (t.lost.length === previous) return died
  if (t.step !== 'home') answered(g)
  const available = boarders(t)
  const lineup = [...new Set([...g.roster.slots, t.fourth, ...(t.more ?? []), ...available])].filter(i => available.includes(i))
  g.roster.slots = lineup.slice(0, 3)
  t.fourth = lineup[3] ?? -1
  if (t.more) t.more = lineup.slice(4, 4 + t.more.length)
  return died
}
// Somebody you hired gets called something, once they've been out twice and given the others a reason. One a job.
function christen(g: Campaign, deck: Tactical) {
  const t = g.tale!
  for (const u of deck.units) {
    if (u.hostile || !isRecruit(u.id) || t.names?.[u.id] || t.lost.includes(u.id) || t.watch?.prisoner === u.id || g.roster.members[u.id].missions < 2) continue
    const named = nickname({ fell: u.fell, saved: u.saves, kills: u.kills, hurt: u.hp < u.max }, Object.values(t.names ?? {}))
    if (!named) continue
    const was = profiles[u.id].name, line = `They call ${was} “${named.name}” now. ${named.why}`
    t.names = { ...t.names, [u.id]: named.name }
    callThem(t.names)
    ink(g, 'list', named.name, line)
    g.log.unshift('Day ' + g.day + '  /  ' + line)
    const on = t.report?.crew.find((c) => c.id === u.id)
    if (on) on.named = line
    return
  }
}

const usualXp = (g: Campaign) => shipped.map((i) => g.roster.members[i].xp).sort((a, b) => a - b)[shipped.length >> 1]
// They've been in a fight or two, but not as many as yours have.
export const greenXp = (g: Campaign) => Math.max(30, Math.round(usualXp(g) * 0.75))
// Anybody new gets a locker. They've all done this before, just not for you.
export function signOn(g: Campaign) {
  const usual = usualXp(g)
  for (const i of boarders(g.tale!)) {
    const m = g.roster.members[i]
    if (m.hired) continue
    m.hired = true
    m.xp = Math.max(m.xp, usual)
    m.rank = Math.min(3, eligible(m))
  }
}

export function newTale(seed = 1, mode:Mode = 'Story'): Campaign {
  const g: Campaign = newGame(seed)
  g.credits = 200
  g.log = ['Day 1  /  A convoy adrift in the Shattered Reach. Somebody wants its black box, and won’t say who they are.']
  g.roster.members.forEach((m, i) => (m.hired = shipped.includes(i)))
  g.tale = { watch:manifest(seed,mode), mission: 1, step: 'table', plan: '', box: '', choice: '', truth: '', ledger: '', pact: '', wray: '', late: '', pods: '', heart: '', lost: [], done: [], heard: [], keepsakes: [], runs: 0, fourth: Teller, at: missionAt[1], fuel: tank, met: 0 }
  return g
}
const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string')
const count = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0
// A save from when Mission 1 was all there was has no idea what number it's on.
export function upgradeTale(t: Tale) {
  if (!t || typeof t !== 'object') return
  if (t.mission === undefined) Object.assign(t, { mission: 1, choice: '' })
  // Nor does one that was on a job that's gone since. It picks up at the next one.
  if ([1, 8, 11].includes(t.founding?.leg ?? 0)) t.founding!.leg!++
  // Nor does one from Act 1 know there was anything left to decide.
  t.truth ??= ''
  t.ledger ??= ''
  // Or one from Act 2.
  t.pact ??= ''
  t.wray ??= ''
  t.late ??= ''
  // Or one from Act 3.
  t.pods ??= ''
  t.heart ??= ''
  t.lost ??= []
  // Or one from before you could go where you liked.
  t.at ??= missionAt[t.mission]
  t.fuel ??= tank
  t.met ??= 0
  if (t.watch) {
    upgradeGuns(t.watch)
    upgradeHails(t.watch)
    upgradeCalls(t.watch)
    // Or one from before there was anybody for hire.
    while (t.watch.sorties?.length < profiles.length) t.watch.sorties.push(0)
  }
}
export function validTale(t: Tale) {
  const f = t?.founding
  if (f !== undefined && (!f || t.mission !== 1 || t.step !== 'table' ||
    (f.leg !== undefined && (!count(f.leg) || [0,1,1,2,2,2,2,3,3,3,4,5,5,6][f.leg] !== f.stage ||
      !!f.dock !== (f.leg >= 4) || (f.leg > 7 && !f.care))) ||
    !count(f.stage) || f.stage > 6 || !count(f.scrap) || typeof f.failed !== 'boolean' || !['undefined', 'boolean'].includes(typeof f.dock) ||
    !['', 'patients', 'cargo'].includes(f.care) || (f.stage < 3 && f.care !== '') || (f.stage > 3 && !f.care) ||
    !['', 'escort', 'charges', 'depot'].includes(f.contract) || (!!f.contract !== (f.stage >= 5)))) return false
  const settled = (m: number, choice: string) => (t.mission > m || (t.mission === m && (t.step === 'home' || (!!chapters[m].early && t.step === 'breach')))) === (choice !== '')
  return !!t && typeof t === 'object' && (!t.watch || validManifest(t.watch)) &&
    Object.hasOwn(chapters, t.mission) && (t.step !== 'offer' || t.mission === 1 || !!decisions[t.mission]) &&
    ['table', 'breach', 'offer', 'home'].includes(t.step) &&
    (t.plan === '' || Object.hasOwn(plans, t.plan)) &&
    ['', 'sold', 'opened'].includes(t.box) && settled(1, t.box) &&
    Object.entries(decisions).every(([m, { field, options }]) => (t[field] === '' || Object.hasOwn(options, t[field])) && settled(Number(m), t[field])) &&
    (t.lastChanges === undefined || strings(t.lastChanges)) &&
    (t.tracked === undefined || typeof t.tracked === 'string' && Object.hasOwn(side,t.tracked)) &&
    (t.expired === undefined || strings(t.expired) && t.expired.every(id => Object.hasOwn(side,id))) &&
    (t.hands === undefined || (Array.isArray(t.hands) && new Set(t.hands).size === t.hands.length && t.hands.every((i) => isRecruit(i) && !!profiles[i]))) &&
    (t.names === undefined || (!!t.names && typeof t.names === 'object' && Object.entries(t.names).every(([i, n]) => !!t.hands?.includes(Number(i)) && nicks.includes(n)))) &&
    strings(t.done) && strings(t.heard) && count(t.runs) &&
    Array.isArray(t.lost) && new Set(t.lost).size === t.lost.length &&
    t.lost.every(i => i !== Brack && signed({ ...t, pact: '' }).includes(i)) &&
    (t.fallen === undefined || (!!t.fallen && typeof t.fallen === 'object' && Object.entries(t.fallen).every(([i, f]) => t.lost.includes(Number(i)) && !!f && count(f.day) &&
      typeof f.job === 'string' && (Object.hasOwn(story, f.job) || Object.hasOwn(side, f.job)) && (f.said === undefined || f.said === 0 || f.said === 1)))) &&
    Array.isArray(t.keepsakes) && t.keepsakes.every((i) => !!profiles[i]) &&
    (t.fourth === -1 || signed(t).includes(t.fourth)) &&
    (t.more === undefined || (Array.isArray(t.more) && t.more.length <= 2 && t.more.every((i) => signed(t).includes(i)))) &&
    Object.hasOwn(worlds, t.at) && count(t.fuel) && t.fuel <= tank && count(t.met) &&
    (t.trip === undefined || (Array.isArray(t.trip) && t.trip.length > 1 && t.trip[0] === t.at && t.trip.every((id) => Object.hasOwn(worlds, id)))) &&
    validStop(t) && validReport(t.report) &&
    (t.news === undefined || (typeof t.news.job === 'string' && typeof t.news.won === 'boolean' &&
      [t.news.pay, t.news.wages, t.news.prisoners, t.news.hull].every(count) &&
      Array.isArray(t.news.hurt) && t.news.hurt.every((i) => !!profiles[i]) && (t.news.came ?? []).every((i) => isRecruit(i)) &&
      (t.news.way === undefined || (!!favours[t.news.job]?.ways[t.news.way] && !!profiles[t.news.led ?? -1]))))
}

// The council before the story mission. Two of them have an idea, and somebody minds each one.
export type Plan = { who: number; title: string; line: string; gain: string; cost: string; minds: [who: number | string, line: string]; after: string }
export const plans: Record<string, Plan> = {
  cold: {
    who: Sira, title: 'Drift in cold',
    line: 'Engines off, lights off. They’ll take us for another wreck. People do.',
    gain: 'Enemy guns start 10 seconds late', cost: 'Your shields start 1 down',
    minds: [Dutch, 'And when they notice? We’re a wreck with no shields up.'],
    after: 'Kestrel 9 goes dark and drifts in between the dead ships. Something bumps along the hull. Nobody says what.',
  },
  drum: {
    who: Dutch, title: 'Send the drum first',
    line: 'There’s a fuel drum in hold two. We let it float. They’ll come and sniff it. Then it goes off.',
    gain: 'The lead ship starts with 25% less hull', cost: '10 hull off yours',
    minds: [Hask, 'It will also be quite near us.'],
    after: 'Dutch signs the drum before it goes out of the door. She signs all of them.',
  },
  plain: {
    who: Brack, title: 'Just go in',
    line: 'No drums. No drifting. In, box, out.',
    gain: 'Nothing', cost: 'Nothing',
    minds: [Juno, 'That’s not a plan, Captain. That’s a list.'],
    after: 'They’ve all heard worse. Most of them have heard worse from him.',
  },
  ...councils,
}

// What's on the table. Nobody puts a plan for somebody who isn't there, but the Captain's always got one.
// Nor does Sira, if Dovi rang and nobody put him through.
export const onTheTable = (t: Tale) => chapters[t.mission].plans.filter((id) => !absent(t).has(plans[id].who) && !(noPlan(t) && plans[id].who === Sira))

const base = { port: 0, story: 0, enemies: [] as Mission['enemies'] }
export type Job = Mission & {
  who: number
  kind: string
  ask: string
  minds: [who: number, line: string]
  gain: string
  art: string
  personal?: boolean
  // The line on the wall, and what's said when it's done.
  gist?: string
  thanks?: string
  // Who comes across with you from then on.
  joins?: number
}
const story: Record<string, Mission> = {
  'tale-ambush': { ...base, id: 'tale-ambush', story: 1, title: 'The Dead-Zone Contract', location: 'The Shattered Reach', enemies: ['machine', 'machine'], reward: 0, briefing: '', report: '' },
  'tale-hull': { ...base, id: 'tale-hull', story: 1, title: 'The Dead-Zone Contract', location: 'Convoy flagship', reward: 0, briefing: '', report: '' },
  ...storyFights,
}
const side: Record<string, Job> = {
  'tale-scrap': {
    ...base, id: 'tale-scrap', title: 'Scrap Rights', location: 'Breaker’s Dock', reward: 450, who: Moth, kind: 'Paid work', art: 'scene-line',
    ask: 'My old crew have got a freighter tied up at a breaker’s dock. It isn’t theirs. It isn’t ours either, but there’s more of us.',
    briefing: 'Two clamps hold her. Cut the gold one on the dock floor, then the one up on the gantry. Then stay alive for two rounds while she floats off.',
    minds: [Teller, 'So we’re robbing your friends.'], gain: 'Money. Somebody has to buy the plating.',
    report: 'She came off the dock like a cork. Moth’s old crew shouted some things about his mother. He says they’ve met her, so it’s fair.',
  },
  'tale-toll': {
    ...base, id: 'tale-toll', title: 'Toll on the Lane', location: 'The Halfway lane', reward: 750, enemies: ['raider', 'raider'], who: Sira, kind: 'Paid work', art: 'scene-seal',
    ask: 'Two ships are charging my cousin’s tugs to get into Halfway. My cousin will pay to have it stopped. In credits. I checked.',
    briefing: 'Two raiders, sitting across the lane into Halfway. Break them.',
    minds: [Grist, 'Your cousin’s cake put four people on my list.'], gain: 'Money, and a clear lane into port.',
    report: 'The lane’s open. The tugs went past in a line, blowing their horns. Sira’s cousin sent a cake as well. Nobody has claimed it.',
  },
  'tale-notice': {
    ...base, id: 'tale-notice', title: 'Final Notice', location: 'Off the Halfway lane', reward: 900, enemies: ['raider', 'raider'], who: Juno, kind: 'Because you opened it', art: 'scene-bounty',
    ask: 'The broker’s sent two ships for the box. They’ve been ever so polite about it. There’s a bounty on both of them at Halfway, so that’s nice.',
    briefing: 'Two of the broker’s privateers, better armed than the usual sort. Break them before they break you.',
    minds: [Dutch, 'We could’ve just sold it.'], gain: 'The best money on the wall. It’s only here because you opened the box.',
    report: 'The second one apologised for the inconvenience, right up until his engines went. Halfway paid both bounties. The broker hasn’t rung back.',
  },
  'tale-ward': {
    ...base, id: 'tale-ward', title: 'Ward Nine', location: 'Hospital tender, adrift', reward: 200, who: Grist, kind: 'Grist asks', art: 'scene-rescue', personal: true,
    ask: 'I was a medic on Ward Nine, before the gun. It is still adrift and still admitting patients. I would like to go and fetch the book.',
    briefing: 'The orderlies are machines, and nobody ever told them to stop. Fetch the ward book from the gold marker and carry it back to the green airlock. Grist comes with you.',
    minds: [Moth, 'It wants to rob a hospital. I’m only checking.'], gain: 'Grist’s story, and the ward book.',
    report: 'Four hundred and six names, in Grist’s own handwriting, from when it had hands. It has read the whole thing twice. It says it knew it had missed one.',
  },
  'tale-haul': {
    ...base, id: 'tale-haul', title: 'Odds and Ends', location: 'A hulk past the lane', reward: 150, who: Dutch, kind: 'When you’re broke', art: 'scene-heir',
    ask: 'There’s a hulk out past the lane with a good power cell in it. It’s not much. We’re not much.',
    briefing: 'Find the power cell at the gold marker and carry it back to the green airlock. The cargo grates will buckle. Shore them up or come back along the upper deck.',
    minds: [Hask, 'We have become the people we used to shoot at.'], gain: 'A little money. This one’s always here when you’re short.',
    report: 'One power cell, slightly foxed. Munoz says it’ll run the kettle.',
  },
  ...moreJobs,
  // It's never on the wall. You have to have turned her down.
  [courier]: {
    ...base, id: courier, title: 'Final Demand', location: 'Crane’s courier', reward: 300, who: Brack, kind: 'Personal', art: 'scene-bounty',
    ask: '', briefing: 'Crane’s running for her launch. Hurt her, then pin her.', minds: [Hask, 'We gave her a head start. I would like that noted.'], gain: 'No more plating, and her notes.',
    report: 'Crane asked who was in charge of the cuffs. Then she asked whether they were insured.',
  },
}
// Whoever's sitting on a lane. It isn't a job, and nobody's asked you to.
export const ambush = 'tale-lane'
const raiders: Mission = { ...base, id: ambush, title: 'Raiders on the lane', location: 'Somebody else’s lane', reward: 150, enemies: ['raider', 'raider'], briefing: '', report: '' }
export const broke = 300
// Whose job it is, or Juno, who writes them all down, if they aren't here to ask.
export const asker = (t: Tale, j: Job) => absent(t).has(j.who) ? Juno : j.who
export const jobById = (id: string): Mission => story[id] ?? side[id] ?? raiders
export const sideJob = (id: string): Job | undefined => side[id]
export function jobs(g: Campaign): Job[] {
  const t = g.tale!
  if (t.step !== 'home') return []
  const board = (t.mission > 1 ? boards[t.mission](t.choice) : [t.box === 'opened' ? 'tale-notice' : 'tale-toll']).filter((id) => !t.done.includes(id))
  // There's no salvage to be had inside the Harvester.
  if (g.credits < broke && t.mission < 11) board.push('tale-haul')
  return board.map((id) => side[id]).filter((j) => !j.personal || !absent(t).has(j.who))
}
// Repeatable salvage follows the ship. Crane's courier only stays in range until departure.
export function expiring(g: Campaign) {
  const board = jobs(g).filter(j => j.id !== 'tale-haul')
  if (pursuing(g)) board.push(side[courier])
  return board
}
// The next fight in the story, if you're in the middle of one.
export function nextFight(t: Tale) {
  const c = chapters[t.mission]
  return t.step === 'table' ? c.first : t.step === 'breach' ? c.second : ''
}
export const canGo = (g: Campaign, id: string) => !g.tale!.news &&
  (id === courier ? pursuing(g) : id === ambush ? !!g.tale!.trip && !g.tale!.stop : nextFight(g.tale!) === id ? g.tale!.step !== 'table' || chapters[g.tale!.mission].plans.includes(g.tale!.plan) : jobs(g).some((j) => j.id === id))
// What’s playing aboard: tense while there’s something to decide, easy once the job’s done.
export const mood = (t: Tale) => t.step !== 'home' ? 'reckoning' : t.mission === last ? 'ending' : 'bridge'
// Leave for the next story mission. Whatever's still on the wall stays behind.
export const canSail = (t: Tale) => t.step === 'home' && !t.news && !t.trip && t.mission < last
export function sail(g: Campaign) {
  const t = g.tale!
  if (!canSail(t)) return
  moveOn(g)
  const closed = expiring(g).map(j => j.id)
  if (closed.length) t.expired = [...new Set([...(t.expired ?? []), ...closed])]
  delete t.tracked
  lapse(g)
  if (t.watch && t.watch.prisoner >= 0) {
    const id = t.watch.prisoner
    ink(g, 'broken-out', profiles[id].name + ' got out', '“You took your time.” They came back in a borrowed shuttle with a bill for 250 CR.')
    g.credits = Math.max(0, g.credits - 250)
    t.watch.prisoner = -1
    closeQuarrel(g, 'left')
  }
  t.mission++
  t.at = missionAt[t.mission]
  t.step = 'table'
  t.plan = ''
  g.log.unshift('Day ' + g.day + '  /  ' + chapters[t.mission].title + '. Under way.')
}
// The comic that's due, if it hasn't been read.
export const unread = (t: Tale) => t.news ? undefined
  : Object.keys(comics).find((id) => comics[id].mission === t.mission && comics[id].step === t.step && !t.heard.includes(id))
export const read = (t: Tale, id: string) => void (t.heard.includes(id) || t.heard.push(id))

// How many a job takes. Four, unless its deck says otherwise.
export const squadSize = (job: string) => deckPlan({ plan: decks[job] })?.squad ?? 4
// Four go across, mostly. The Captain always does, whatever state he's in. Anyone in
// the sickbay is covered by somebody who isn't.
const fit = (g: Campaign, id: number) => id === Brack || (!g.tale?.lost.includes(id) && id !== g.tale?.watch?.prisoner && !recovery(g, id))
export function party(g: Campaign, job = '') {
  const size = squadSize(job), usual = [...g.roster.slots, g.tale!.fourth].filter((i) => i >= 0)
  const want = size > 4 ? [...new Set([...usual, ...(g.tale!.more ?? [])])].slice(0, size) : usual
  // A big job takes whoever else is about.
  if (size > 4 || !g.tale!.founding) for (const i of boarders(g.tale!)) if (want.length < size && !want.includes(i) && fit(g, i)) want.push(i)
  // Whoever's job it is comes along, whatever state they're in.
  const own = owner(job)
  if (own >= 0 && own !== g.tale!.watch?.prisoner && !want.includes(own)) want[want.length - 1] = own
  const must = (i: number) => fit(g, i) || (i === own && i !== g.tale!.watch?.prisoner)
  const going = want.filter(must)
  for (const i of boarders(g.tale!)) if (going.length < want.length && !going.includes(i) && fit(g, i)) going.push(i)
  // Two of them who won't go together don't, as long as there's somebody else to ask.
  for (const i of [...going].reverse()) {
    if (i === own || refuses(g.tale!, i, going) < 0) continue
    const other = boarders(g.tale!).find((n) => !going.includes(n) && fit(g, n) && refuses(g.tale!, n, going.filter((x) => x !== i)) < 0)
    if (other !== undefined) going[going.indexOf(i)] = other
  }
  return going
}
// Whose job it is, if it's somebody's. They won't be left behind.
export const owner = (job: string) => (side[job]?.personal ? side[job].who : -1)
// Who could go on this one.
export const available = (g: Campaign, job: string) =>
  boarders(g.tale!).filter((i) => fit(g, i) || (i === owner(job) && i !== g.tale!.watch?.prisoner))
// Swap two people on the way out of the door. The Captain and whoever's job it is can't be swapped.
export function swap(g: Campaign, job: string, team: number[], out: number, id: number) {
  if (out === Brack || out === owner(job) || !team.includes(out) || team.includes(id) || !available(g, job).includes(id) || refuses(g.tale!, id, team.filter((i) => i !== out)) >= 0) return team
  return team.map((i) => (i === out ? id : i))
}
// Whoever you picked last time is who you're offered next time.
export function pickTeam(g: Campaign, team: number[]) {
  g.roster.slots = team.slice(0, 3)
  g.tale!.fourth = team[3] ?? -1
  if (team.length > 4) g.tale!.more = team.slice(4)
}
// Put somebody in the party in place of somebody else.
export function assign(g: Campaign, id: number, out: number) {
  const t = g.tale!
  if (!boarders(t).includes(id) || id === out || out === Brack || [...g.roster.slots, t.fourth].includes(id)) return
  const at = g.roster.slots.indexOf(out)
  if (at > 0) g.roster.slots[at] = id
  else if (t.fourth === out) t.fourth = id
}

const names: Record<string, string[]> = {
  'tale-ambush': ['Gleaner', 'Ratcatcher'],
  'tale-toll': ['Lucky Penny', 'Small Change'],
  'tale-notice': ['Final Notice', 'Kind Regards'],
  [ambush]: ['Small Print', 'Late Fee'],
  ...shipNames,
}
// Some of them have been built up since you last looked.
const heavies: Record<string, [hull: number, shields: number]> = {
  [ambush]: [0.7, 1], 'tale-blockade': [0.8, 2], 'tale-fine': [0.8, 2], 'tale-convoy': [0.72, 2], 'tale-repo': [0.82, 2], 'tale-lure': [0.85, 2], 'tale-black': [1.5, 3], 'tale-bread': [0.7, 2], 'tale-marker': [0.7, 1],
  'tale-siege': [0.8, 2], 'tale-pilgrims': [0.85, 2], 'tale-grid': [0.78, 2], 'tale-lamps': [0.76, 3], 'tale-escort': [0.8, 2], 'tale-strays': [0.8, 3],
  'tale-rear': [0.8, 3], 'tale-cattle': [0.8, 3], 'tale-shell': [0.7, 3],
}
// Plans that make the pylons easier make them angrier too, on Coyote. The council says so before you pick.
export const stirs = (g: Campaign, plan = '') => g.tale?.watch?.mode === 'Coyote' && (plan === 'spear' || plan === 'sums')
export function fight(g: Campaign, id: string): Battle {
  // One of them to begin with. They bring a friend once they've heard of you.
  const b = engage(g, id === ambush && g.tale!.mission < 4 ? { ...raiders, enemies: ['raider'] } : jobById(id))
  b.enemies.forEach((e, i) => (e.name = names[id][i]))
  // No officers on the bridge, and nobody aboard those ships worth a boarding party.
  b.call.id = -1
  b.deployed = true
  if (id === 'tale-notice') for (const e of b.enemies) e.hp = e.max = Math.round(e.max * 1.2)
  if (id === 'tale-ambush') {
    const plan = g.tale!.plan
    if (plan === 'cold') {
      for (const e of b.enemies) e.load = e.timer += 5
      b.shield = Math.max(0, b.shield - 1)
    }
    if (plan === 'drum') {
      b.enemies[0].hp = Math.round(b.enemies[0].hp * 0.75)
      b.hp = Math.max(1, b.hp - 2)
    }
  }
  // Everybody you meet from here on is a bit better at this.
  const tough = 1 + 0.15 * (Math.min(g.tale!.mission, id === ambush ? 6 : last) - 1)
  if (g.tale!.mission > 1) for (const e of b.enemies) {
    e.hp = e.max = Math.round(e.max * tough)
    e.load = e.timer *= 1 - 0.08 * Math.min(3, g.tale!.mission - 1)
  }
  if (heavies[id]) for (const e of b.enemies) {
    const [heavy, coils] = heavies[id]
    e.hp = e.max = Math.round(e.max * heavy)
    e.shield = e.cap = Math.max(e.cap, coils)
    e.bite = 1
  }
  // Your crew get better at this, so the people you meet on Captain and Coyote do too. Not until they've had a chance to.
  const keen = g.tale!.watch?.mode === 'Coyote' ? 0.1 : g.tale!.watch?.mode === 'Captain' ? 0.05 : 0
  const more = 1 + keen * Math.max(0, g.tale!.mission - 4)
  for (const e of b.enemies) {
    const hurt = e.max - e.hp
    e.max = Math.round(e.max * more)
    e.hp = Math.max(1, e.max - hurt)
  }
  const { plan, ledger, choice, pact, wray, late } = g.tale!
  // On Coyote the pylons hit harder than anything before them, and hardest if you've found an easier way in.
  if (id === 'tale-shell' && g.tale!.watch?.mode === 'Coyote') for (const e of b.enemies) e.bite = stirs(g, plan) ? 3 : 2
  const owing = [choice, pact, wray, ...['synths', 'humans', 'krell'].filter((who) => late && who !== late).map((who) => 'fuel-' + who)]
  const side = friends[id]?.filter((f) => !f.owed || owing.includes(f.owed))
  // Three's a crowd already.
  if (married(g.tale!) && ['tale-grid', 'tale-escort', 'tale-rear'].includes(id) && side!.length < 3) side!.push(barge)
  // The more of a fleet you've got behind you, the harder their biggest one comes at you.
  const crowded = { 'tale-black': choice === 'stayed' && ledger === 'leaked', 'tale-siege': choice === 'stayed', 'tale-escort': wray === 'cleared' }[id]
  if (crowded && g.level.shield) b.enemies[0].bite = 2
  // Half their captains have read it, and their hearts aren't in it.
  if (ledger === 'leaked' && jobById(id).story && g.tale!.mission === 6) for (const e of b.enemies) e.hp = Math.round(e.hp * 0.8)
  if (plan === 'limp' && id === 'tale-convoy') b.enemies[0].hp = Math.round(b.enemies[0].hp * 0.75)
  if (plan === 'rock' && id === 'tale-lure') for (const e of b.enemies) e.hp = Math.round(e.hp * 0.75)
  if ((plan === 'codes' && id === 'tale-convoy') || (plan === 'pins' && id === 'tale-lure')) for (const e of b.enemies) e.shield = 0
  if (plan === 'limp' && id === 'tale-convoy') b.shield = Math.max(0, b.shield - 1)
  if (plan === 'pins' && id === 'tale-lure') b.hp = Math.max(1, b.hp - 3)
  if (id === 'tale-siege') {
    if (plan === 'aloud') for (const e of b.enemies) e.load = e.timer += 5
    if (plan === 'thread') {
      for (const e of b.enemies) e.hp = Math.round(e.hp * 0.75)
      b.hp = Math.max(1, b.hp - 4)
    }
  }
  if (id === 'tale-escort') {
    // They heard what you said about Redline-9.
    if (wray === 'cleared') for (const e of b.enemies) e.load = e.timer *= 0.9
    if (plan === 'song') {
      b.enemies[0].hp = Math.round((b.enemies[0].hp * 2) / 3)
      b.shield = Math.max(0, b.shield - 1)
    }
    if (plan === 'wake') {
      for (const e of b.enemies) e.shield = 0
      b.hp = Math.max(1, b.hp - 3)
    }
  }
  if (id === 'tale-rear') {
    if (plan === 'crumbs') for (const e of b.enemies) e.hp = Math.round(e.hp * 0.75)
    if (plan === 'forecast') {
      for (const e of b.enemies) e.load = e.timer += 5
      b.shield = Math.max(0, b.shield - 1)
    }
  }
  if (id === 'tale-shell') {
    if (plan === 'spear') {
      b.enemies[0].hp = Math.round((b.enemies[0].hp * 2) / 3)
      b.shield = Math.max(0, b.shield - 1)
    }
    const delay = screenDelay(g.tale!) + (plan === 'sums' ? 5 : 0)
    if (delay) for (const e of b.enemies) e.load = e.timer += delay
  }
  if (id === 'tale-field') {
    if (plan === 'greet') for (const e of b.enemies) e.load = e.timer += 5
    if (plan === 'mines') {
      for (const e of b.enemies) e.shield = 0
      b.hp = Math.max(1, b.hp - 3)
    }
  }
  // Nothing you've got will sink it. Get to the star, and let that do the work.
  if (id === 'tale-chase') {
    b.flee = 1
    b.star = newStar()
    // It's never needed shields.
    b.enemies[0].shield = b.enemies[0].cap = 0
    b.enemies[0].bite = { Story: 0, Captain: 1, Coyote: 2 }[g.tale!.watch?.mode ?? 'Story']
    b.enemies[0].next = 1
  }
  // The door's closing, and going straight at it is quicker.
  if (id === 'tale-ram') {
    b.flee = ramming - (g.tale!.pods === 'pushed' ? 12 : 0)
    b.enemies[0].bite = 1
    b.enemies[0].load = b.enemies[0].timer *= 0.75
  }
  const watch = g.tale!.watch
  if (watch) {
    b.watchPlan = dispatchWatch(watch, g.tale!.mission, id, !!g.rival.fate)
    if (watch.rig === 2) b.shield = Math.max(0, b.shield - 1)
    if (watch.upgrades.includes(0)) b.ammo++
    if (watch.boats.includes(1)) b.watchPlan.charges++
    b.knacks = knacksOf(g)
    if (b.knacks.includes('order')) b.watchPlan.charges++
  }
  setAim(b, id)
  installBattery(b)
  wearOut(g.tale!, b, id)
  clad(g.tale!, b)
  if (b.enemies.length > 1 || side?.length) join(b, side ?? [], id === 'tale-ambush')
  if ((id === 'tale-field' && plan === 'greet') || (id === 'tale-convoy' && plan === 'codes') || (id === 'tale-lure' && plan === 'rock') || (id === 'tale-siege' && plan === 'aloud') || (id === 'tale-rear' && plan === 'crumbs') || (id === 'tale-shell' && plan === 'sums')) b.cooldown = b.kit.reload * 1.5
  return b
}
export const decks: Record<string, StoryPlan> = { 'tale-hull': 'breach', 'tale-scrap': 'scrap', 'tale-ward': 'ward', 'tale-haul': 'haul', ...storyDecks, [courier]: 'courier' }
// The end of the story doesn't ease off. The plan page counts the shorter clock and the earlier second team.
type Edge = { sooner?: number; early?: number; power?: number; health?: number; aim?: number; boss?: number; hosts?: number; rise?: number; guns?: number }
export const edges: Record<string, Partial<Record<Mode, Edge>>> = {
  'tale-city': { Captain: { aim: 4 }, Coyote: { aim: 4 } },
  'tale-hall': { Captain: { power: 1, boss: 12 }, Coyote: { boss: 10 } },
  'tale-heart': { Captain: { boss: 4, aim: 4 }, Coyote: { boss: 2, guns: 2 } },
  'tale-stand': { Captain: { rise: 1 }, Coyote: { early: 1, power: 2, aim: 6, rise: 2 } },
  // Two that were harder than anything round them.
  'tale-ash': { Coyote: { power: -1, aim: -6 } },
  'tale-brig': { Captain: { aim: -8 }, Coyote: { power: -1, aim: -6 } },
  'tale-post': { Coyote: { early: -1, power: -1 } },
  'tale-stock': { Coyote: { early: -1, aim: -6 } },
  'tale-lift': { Coyote: { early: -1, power: -1 } },
}
// Half of them are the other way up from one campaign to the next. Not the first one, and not where somebody's
// waiting behind a particular door.
const settled = ['breach', 'hall', 'courier', 'prow']
function turned(g: Campaign, id: string) {
  const plan = deckPlan({ plan: decks[id] })!
  if (settled.includes(decks[id]) || plan.people || plan.wiring || plan.rails || plan.freight || plan.weak || plan.next || plan.pairs || plan.air || plan.order || plan.brig) return 0
  return ((g.tale!.watch?.seed ?? 0) + Object.keys(decks).indexOf(id) * 7) % 13 % 2
}
export function land(g: Campaign, id: string, going = party(g, id), way = 0): Tactical {
  callThem(g.tale!.names)
  const crew = { ...g, roster: { ...g.roster, slots: going.slice(0, 3) }, tale: { ...g.tale!, fourth: going[3] ?? -1, more: going.slice(4) } }
  const t = strike(crew, decks[id], way, turned(g, id))
  t.bleeds = true
  const quiet = deckPlan(t)!, mode = g.tale!.watch?.mode
  if (quiet.beats) setWatch(t, quiet.beats, (quiet.later ?? []).slice(0, (quiet.drum ? 4 : quiet.pairs || quiet.air ? 2 : quiet.order || quiet.brig ? 4 : 3) + Number(going.length > 4) + (mode === 'Story' ? -1 : mode === 'Coyote' ? 1 : 0)), (quiet.drum ? 5 : 0) + (mode === 'Story' ? 6 : mode === 'Coyote' ? 9 : 8))
  if (quiet.order) {
    setOrder(t, quiet.order)
    updateSight(t)
  }
  if (quiet.brig) {
    setBrig(t, quiet.brig)
    updateSight(t)
  }
  for (const u of t.units) {
    u.mortal = !u.hostile && atRisk(g.tale!, u.id)
    const boon = !u.hostile && g.tale!.keepsakes.includes(u.id) && boons[u.id]
    if (!boon) continue
    u.hp = u.max += boon.health ?? 0
    u.speed += boon.move ?? 0
    u.range += boon.range ?? 0
    u.accuracy += boon.aim ?? 0
    t.meds += boon.meds ?? 0
    if (boon.grenade) u.spare++
  }
  // Everybody knows what they're fighting for.
  if (g.tale!.truth === 'truth') for (const u of t.units) if (!u.hostile) u.accuracy += 5
  const foes = t.units.filter((u) => u.hostile)
  // Black-glass Husks were one of each before; they shatter when dropped.
  if (id === 'tale-post' || id === 'tale-call' || id === 'tale-seal' || id === 'tale-relay' || id === 'tale-heart' || id === 'tale-stand') {
    t.husks = true
    foes.forEach((u, i) => {
      const own = u.role === 'Brute' || u.role === 'Howler'
      if (!own) u.body = (['human', 'veyri', id === 'tale-post' ? 'human' : 'drone'] as const)[i % 3]
      u.husk = true
      u.intel = (own ? u.intel + ' ' : '') + 'Black-glass Husk. Shatters on death, 3 damage to adjacent Husks, 1 to everyone else. Brace to block the chain.'
    })
  }
  // Living opponents without a nearby officer will drop their weapons if hurt badly enough.
  if (!t.husks && t.force !== 'machine' && t.force !== 'security') t.nerve = 0.42
  // From Act 2 onward, the Caretaker watches your habits and briefs the other side.
  if (g.tale!.mission >= 4 && story[id]) t.wise = favourite(g.rival)
  if (id === 'tale-post') {
    // More of you, more of them. The first few are always there.
    layOut(t, deadOf(t).slice(0, 7 + going.length - 4 + (mode === 'Story' ? -2 : 0)), mode === 'Story' ? 4 : 5)
    const { plan } = g.tale!
    if (plan === 'bag') {
      t.meds += 2
      for (const u of t.units) if (!u.hostile) u.speed--
    }
    if (plan === 'knock') {
      for (const u of foes) if (u.hp) u.hp -= 3
      t.wave--
    }
  }
  if (id === 'tale-docks') {
    const { plan } = g.tale!
    if (plan === 'vents') {
      t.linger++
      t.meds = Math.max(0, t.meds - 1)
    }
    if (plan === 'lights') for (const u of t.units) u.accuracy -= u.hostile ? 10 : 5
  }
  if (id === 'tale-city') {
    const { plan } = g.tale!
    // They look at the jacket first, and then at you.
    if (plan === 'uniform') {
      if (t.sneak) t.sneak.dim = true
      t.meds = Math.max(0, t.meds - 1)
    }
    if (plan === 'lift') {
      for (const u of foes) if (u.hp) u.hp -= 3
      rouse(t)
    }
  }
  if (id === 'tale-heart' || id === 'tale-stand') {
    const { plan, pods } = g.tale!
    // Rusk's crew turned out their pockets.
    if (pods === 'covered') t.meds += 2
    callersFor(g.tale!).forEach((who, i) => t.calls?.[i] && Object.assign(t.calls[i], { who, done: id === 'tale-stand' && !!g.tale!.watch?.answered?.includes(who) }))
    if (id === 'tale-heart' && plan === 'blank') {
      t.linger++
      for (const u of t.units) if (!u.hostile) u.speed--
    }
    if (id === 'tale-heart' && plan === 'bang') {
      for (const u of foes) if (u.hp) u.hp -= 3
      t.linger--
    }
  }
  // There's nothing to fetch. They only have to still be there at the end of it.
  if (id === 'tale-stand') {
    t.objective = t.recorder = -1
    t.fuse = stand + 1
    t.holding = true
    for (const u of foes) {
      u.alert = true
      u.power += 1
      u.accuracy += 10
    }
  }
  // He's kept himself fit, and he's had time to.
  if (id === 'tale-vow') for (const u of foes) if (u.leader) u.hp = u.max += 10
  // Getting to Vance is the job. Nobody's carrying him out.
  if (id === 'tale-prow') t.extraction = false
  const watch = g.tale!.watch
  if (watch) {
    t.detail = detail(watch, id, g.tale!.mission)
    t.detail.gifts = giftsOf(g.tale!)
    outfitPairs(g.tale!, t)
    t.detail.quarrel = carried(g, t.units.filter((u) => !u.hostile).map((u) => u.id))
    t.detail.reserve = Math.min(t.holding ? (t.detail.support ? 3 : 2) : 4, Math.floor((g.hull - 1) / 5))
    if (watch.inheritance) {
      if (watch.inheritance === 'ship') t.meds++
      else if (story[id]) t.units[0].ap++
      if (id === 'tale-docks') {
        const first = t.objective
        t.objective = t.recorder
        t.recorder = first
        t.log = 'Second watch · The far clamp is locked. Cut the port clamp first. Send someone else towards the flour store.'
      }
      if (id === 'tale-hall') {
        const veteran = foes.find(e => e.leader)
        if (veteran) {
          veteran.name = 'Old Iron'
          veteran.intel = 'Veteran Cantor. Can hook a Ranger on consecutive turns. Pin him or brace.'
          veteran.hp = veteran.max += 3
          t.detail.veteran = true
          t.log = 'Old Iron knows the drill. While he stands, the Krell can drag somebody every round.'
        }
      }
      if (id === 'tale-hull') {
        t.recorder = t.objective
        t.objective = 17 * fieldWidth + 7
        t.log = 'Second watch · Cut the feed at the gold console downstairs, then retrieve the black box upstairs.'
      }
    }
    prepare(g, t, id)
    if (watch.upgrades.includes(1) || watch.boats.includes(0)) t.meds++
    const tries = g.losses[id] ?? 0
    // A failed raid reveals the sentries' positions. Cap the benefit and never pay for losing.
    if (tries >= 2 && watch.mode !== 'Coyote') {
      for (const u of t.units)
        if (!u.hostile) {
          u.hp = u.max += tries
          u.accuracy += 5 * tries
        }
      t.wise = undefined
      // On the fourth landing the crew know the breach route and bring heavier plates.
      if (tries >= 3) {
        for (const u of t.units) {
          if (u.hostile) u.power = Math.max(1, u.power - 1)
          else u.ap++
        }
        t.grace += 2
      }
    }
    if (watch.mode !== 'Story') {
      const extra = watch.mode === 'Coyote' ? 2 : 1
      for (const e of foes) {
        if (e.hp && g.tale!.mission > 1) e.hp = e.max += extra
        if (g.tale!.mission > 2) e.accuracy += watch.mode === 'Coyote' ? 12 : 4
      }
    }
    const edge = edges[id]?.[watch.mode]
    if (edge) {
      t.limit -= edge.sooner ?? 0
      t.hosts += edge.hosts ?? 0
      t.rise += edge.rise ?? 0
      // Less of what the ship fires gets in through that much hull.
      if (t.detail) t.detail.reserve = Math.max(0, t.detail.reserve - (edge.guns ?? 0))
      // A wave of nought means nobody's coming. The plans can bring it forward too, so stop short of that.
      if (t.wave) t.wave = Math.max(2, t.wave - (edge.early ?? 0))
      for (const e of foes) {
        e.power += edge.power ?? 0
        e.accuracy += edge.aim ?? 0
        if (e.hp) e.hp += edge.health ?? 0
        e.max += edge.health ?? 0
        if (e.leader && edge.boss) e.hp = e.max += edge.boss
      }
    }
    board(g, t, id)
    hail(g, t, id)
  }
  return t
}

// What somebody's own job earns them.
export const boons: Record<number, { health?: number; move?: number; range?: number; aim?: number; meds?: number; grenade?: boolean }> = {
  [Grist]: { health: 3, meds: 1 },
  [Hask]: { range: 1, aim: 10 },
  [Teller]: { move: 1, meds: 1 },
  [Moth]: { health: 2, aim: 5 },
  [Dutch]: { health: 1, grenade: true },
  [Brack]: { health: 2, move: 1 },
  [Yale]: { health: 2, aim: 5 },
  [Tally]: { move: 1, aim: 10 },
  [Vohn]: { health: 3, aim: 5 },
}

const share = 0.2
// The Synths take their quarter first.
export const payFor = (t: Pick<Tale, 'pact'>, m: Mission) => (side[m.id] && t.pact === 'shared' ? Math.round(m.reward * 0.075) * 10 : m.reward)
export const wages = (pay: number) => Math.min(150, Math.round(pay * share))
function pay(g: Campaign, sum: number) {
  const cut = wages(sum)
  g.credits += sum - cut
  return cut
}
// What comes with any job done, besides the money.
// Tally's discharge slip and the other half of Vohn's seal come up over a cup of tea, and nowhere else.
const settles: Record<string, number> = { '7.13': 13, '9.14': 14 }
export function listened(t: Tale, id: string) {
  read(t, id)
  const who = settles[id.split('-')[0]]
  if (who !== undefined) keep(t, who)
}
const keep = (t: Tale, who: number) => void (t.keepsakes.includes(who) || t.keepsakes.push(who))
function thanked(g: Campaign, id: string, news: News) {
  const t = g.tale!
  if (t.tracked === id) delete t.tracked
  if (side[id] && t.watch?.upgrades.includes(3)) {
    g.credits += 50
    news.pay += 50
  }
  if (side[id]?.personal) keep(t, side[id].who)
  if (volunteers.includes(side[id]?.joins ?? -1)) read(t, 'shore.' + id)
  signOn(g)
}

// The small jobs. Whoever's best at each way of doing it goes, if they're fit, and never the same person for both
// unless there's nobody else.
export function leads(g: Campaign, id: string): number[] {
  const can = boarders(g.tale!).filter((i) => i !== Brack && fit(g, i)), out: number[] = []
  for (const { who } of favours[id].ways) {
    const free = can.filter((i) => !out.includes(i))
    out.push(who.find((i) => free.includes(i)) ?? free[0] ?? can[0] ?? Brack)
  }
  return out
}
export const wayPay = (t: Pick<Tale, 'pact'>, m: Mission, way: Way) => payFor(t, { ...m, reward: way.cr ?? m.reward })
export const mostPaid = (t: Pick<Tale, 'pact'>, m: Mission) => Math.max(...(favours[m.id]?.ways.map((w) => wayPay(t, m, w)) ?? [payFor(t, m)]))
export const canDo = (g: Campaign, id: string, n: number) => !!favours[id]?.ways[n] && canGo(g, id) && g.hull + (favours[id].ways[n].hull ?? 0) > 0
// Whoever led it learns the most. The other three who went learn what they'd have learnt.
export const learns = (id: string) => (id === 'tale-haul' ? [45, 20] : [90, 40])
export function doFavour(g: Campaign, id: string, n: number) {
  if (!canDo(g, id, n)) return
  const t = g.tale!, m = jobById(id), way = favours[id].ways[n], led = leads(g, id)[n], { members } = g.roster
  moveOn(g)
  delete t.lastChanges
  delete t.report
  for (const i of new Set([led, ...party(g, id).filter((i) => i !== led).slice(0, 3)])) members[i].xp += learns(id)[Number(i !== led)]
  members[led].missions++
  g.day++
  // Everybody else has had a day off.
  for (const u of members) {
    u.injury = 0
    u.rank = Math.min(3, eligible(u))
    u.returns = Math.min(u.returns, g.day)
  }
  const out = !!way.hurt && led !== Brack
  if (out) Object.assign(members[led], { returns: g.day + 1, wounds: members[led].wounds + 1 })
  g.hull = Math.max(1, Math.min(maxHull(g), g.hull + (way.hull ?? 0)))
  t.fuel = Math.min(tank, t.fuel + (way.fuel ?? 0))
  const news: News = { job: id, won: true, pay: wayPay(t, m, way), wages: 0, prisoners: 0, hull: g.hull, hurt: out ? [led] : [], way: n, led }
  news.wages = pay(g, news.pay)
  delete g.losses[id]
  if (id === courier) settleChase(g, !n)
  if (id === 'tale-haul') t.runs++
  else t.done.push(id)
  thanked(g, id, news)
  const told = named(way.after, profiles[led].name)
  if (told) {
    ink(g, favours[id].art ?? side[id].art, m.title, told)
    t.lastChanges = [m.title + ' · ' + told]
  }
  g.log.unshift('Day ' + g.day + '  /  ' + m.title + '. Done.')
  t.news = news
  return news
}

// Come home. The next checkpoint is reached by winning, and losing puts you
// back at the last one with the ship patched and everybody on their feet.
export function comeHome(g: Campaign, id: string, won: boolean, from: { battle?: Battle; tactical?: Tactical }) {
  const t = g.tale!, m = jobById(id), onStory = !!story[id]
  const earlier = new Set(t.watch?.pages)
  if (id !== ambush) moveOn(g)
  delete t.lastChanges
  if (from.battle) {
    const before = g.hull
    g.hull = Math.min(maxHull(g), Math.max(won ? 1 : 40, hullLeft(from.battle)))
    if (t.watch && before - g.hull >= 15) {
      const scars = t.watch.patches ??= []
      const old = scars.find(p => p.mission === t.mission)
      const patch = { mission: t.mission, hull: before - g.hull, job: id }
      if (!old) scars.push(patch)
      else if (old.hull < patch.hull) Object.assign(old, patch)
    }
  }
  // Nobody gets better, or a day older, for being stopped on the way.
  if (from.battle) t.report = shipReport(g, m.title, won, from.battle, drill(g, won, from.battle))
  if (id === ambush) {
    if (t.watch)
      ink(
        g,
        'scene-toll',
        won ? 'Toll collected' : 'Toll paid',
        won ? 'Found the raiders’ collection tin. 150 CR.' : 'They waved us through. Eventually.',
      )
    const pay = won ? m.reward : 0
    if (won) g.credits += pay
    else g.credits -= Math.min(toll, g.credits)
    return (t.news = { job: id, won, pay, wages: 0, prisoners: 0, hull: g.hull, hurt: [] })
  }
  let prisoners = 0
  const hurt: number[] = []
  if (from.tactical) {
    // Remember how the squad fights so the Caretaker can counter stale habits from Act 2 onward.
    if (habits.some((k) => from.tactical!.habits[k])) {
      for (const k of habits) g.rival.file[k] = Math.floor(g.rival.file[k] / 2) + from.tactical.habits[k] * (k === 'grenade' ? 2 : 1)
    }
    // Nobody out here trades wounded for money, so that part of the old rules stays home.
    const purse = g.credits
    const lines = settleSquad(g, from.tactical, won)
    for (const line of lines) if (line.hurt) hurt.push(line.id)
    t.report = squadReport(g, m.title, won, from.tactical, lines)
    g.credits = purse
    if (won) {
      prisoners = from.tactical.taken
      g.credits += prisoners * ransom
    }
  }
  if (from.tactical) fileReport(g, from.tactical, won)
  if (from.tactical) settleHail(g, from.tactical, id, won)
  if (t.watch) record(g, id, m.title, won, from.battle, from.tactical)
  scratch(g, id, won, from.tactical, from.battle)
  if (id === rescue) decideHollis(t, won ? 'saved' : 'late')
  settleFinale(g, from.tactical, id, won)
  settleElsie(g, from.tactical, won)
  settleLights(g, from.tactical, won)
  settleBerth(g, from.tactical, won)
  settleSix(g, from.tactical, won)
  settleOrder(g, from.tactical, won)
  settleBrig(g, from.tactical, won)
  settleMarket(g, from.tactical, won)
  settleDrum(g, from.tactical, won)
  settleWagons(g, from.tactical, won)
  settleCalls(g, from.tactical, won)
  g.day++
  for (const [i, u] of g.roster.members.entries()) {
    u.rank = Math.min(3, eligible(u))
    // One job in the sickbay if it’s serious. A strain goes back to work, and complains.
    // Sitting one out cures anything.
    if (!from.tactical?.units.some((v) => !v.hostile && v.id === i)) u.injury = 0
    u.returns = i === Brack || (!won && onStory) || u.injury === 1 ? 0 : Math.min(u.returns, g.day + 1)
  }
  const news: News = { job: id, won, pay: 0, wages: 0, prisoners, hull: g.hull, hurt: hurt.filter((i) => i === Brack || recovery(g, i)) }
  homeTogether(g, from.tactical, won)
  if (won) {
    sharedVictory(g, from.tactical, !!from.battle)
    delete g.losses[id]
    news.pay = payFor(t, m)
    news.wages = pay(g, news.pay)
    const c = chapters[t.mission]
    if (id === c.first) t.step = c.early ? 'offer' : 'breach'
    else if (id === c.second) t.step = (c.hard && !c.early) || t.mission === 1 ? 'offer' : 'home'
    else if (id === 'tale-haul') t.runs++
    else t.done.push(id)
    thanked(g, id, news)
  } else {
    g.losses[id] = Math.min(3, (g.losses[id] ?? 0) + 1)
    if (onStory) g.hull = news.hull = Math.max(g.hull, t.watch?.mode === 'Coyote' ? 45 : 70)
    if (onStory && t.watch && t.watch.prisoner >= 0 && g.losses[id] >= 2) {
      const m = t.watch,
        who = m.prisoner
      m.prisoner = -1
      closeQuarrel(g, 'slipped')
      g.roster.members[who].returns = 0
      ink(g, 'broken-out', profiles[who].name + ' escaped', '“You made quite a racket on the second pass. Nobody was watching the door.”')
    }
    // Nobody has to try that twice. There's always the other way.
    if (id === 'tale-stand') Object.assign(t, { step: 'offer', heart: '' })
  }
  if (from.tactical) {
    const before = t.hands?.length ?? 0
    for (const i of casualties(g, id, from.tactical, won)) if (!news.hurt.includes(i)) news.hurt.push(i)
    const came = (t.hands ?? []).slice(before)
    if (came.length) news.came = came
    christen(g, from.tactical)
  }
  g.log.unshift('Day ' + g.day + '  /  ' + m.title + (onStory ? ', ' + m.location : '') + '. ' + (won ? 'Done.' : 'Not done.'))
  // Winning part of the story goes straight on to the next part.
  if (t.watch) t.lastChanges = t.watch.pages.filter(page => !earlier.has(page)).map(page => page.title + ' · ' + page.text)
  if (t.report) paid(g, t.report, news)
  t.news = won && onStory && t.step !== 'home' ? undefined : news
  if (won && id === 'tale-prow' && from.tactical?.task?.got) countNine(g, from.tactical)
  return news
}

export const offer = {
  sold: { label: 'Hand it over unread', detail: 'It’s what they’re paying for. It’s a lot of money for a box.', terms: ['+1,000 CR, less wages', 'Synth plate for the hull'], pay: 1000 },
  opened: { label: 'Crack it open', detail: 'The broker will know. The broker’s privateers will know by Tuesday.', terms: ['400 CR from the wreck', 'Makes an enemy', 'You find out where it happened'], pay: 400 },
}
export function decide(g: Campaign, box: string) {
  const t = g.tale!
  if (t.step !== 'offer') return
  const open = decisions[t.mission]
  if (open) return void (Object.hasOwn(open.options, box) && settle(g, box))
  if (t.mission !== 1 || (box !== 'sold' && box !== 'opened')) return
  ink(g, 'after-' + box, offer[box].label, offer[box].detail)
  ink(g, 'who5', 'A sentry for the airlock', 'We brought AX-4 off the flagship with the recorder. The sentry asked to guard our hatch for a berth.')
  t.box = box
  t.step = 'home'
  const cut = pay(g, offer[box].pay)
  if (box === 'sold') {
    g.level.armor = Math.min(3, g.level.armor + 1)
    g.hull = Math.min(maxHull(g), g.hull + 30)
  }
  g.log.unshift('Day ' + g.day + '  /  ' + (box === 'sold' ? 'Sold the black box unread.' : 'Opened the black box.'))
  t.news = { job: 'offer', won: true, pay: offer[box].pay, wages: cut, prisoners: 0, hull: g.hull, hurt: [] }
}
// The other decisions: Vance's slate, the ledger, three pacts, and ninety seconds at Redline-9.
function settle(g: Campaign, id: string) {
  const t = g.tale!, { field, options } = decisions[t.mission], { pay: sum, log } = options[id]
  // Holding the room is a fight of its own. Burning the ship isn't.
  Object.assign(t, { [field]: id, step: chapters[t.mission].early && id !== 'ship' ? 'breach' : 'home' })
  ink(g, decisionArt(id) ?? chapters[t.mission].hard?.picture ?? 'mess', chapters[t.mission].title, log)
  const cut = sum > 0 ? pay(g, sum) : 0
  if (sum < 0) g.credits = Math.max(0, g.credits + sum)
  if (id === 'stayed' || id === 'covered') g.hull = Math.max(10, g.hull - 50)
  // Somebody has to take Grist's place.
  if (id === 'lent') {
    if (t.more) t.more = t.more.filter((i) => i !== Grist)
    const spare = boarders(t).find((i) => ![...g.roster.slots, t.fourth].includes(i)) ?? -1, at = g.roster.slots.indexOf(Grist)
    if (at > 0) g.roster.slots[at] = spare
    else if (t.fourth === Grist) t.fourth = spare
  }
  if (id === 'sold') g.level.guns = Math.min(3, g.level.guns + 1)
  g.log.unshift('Day ' + g.day + '  /  ' + log)
  // Straight into it.
  if (id === 'line') return
  t.news = { job: id, won: true, pay: Math.max(0, sum), wages: cut, prisoners: 0, hull: g.hull, hurt: [] }
}

// Ninety seconds at Redline-9, played out on the deck: whoever got to the ship is who you saved.
function countNine(g: Campaign, won: Tactical) {
  const t = g.tale!, m = t.watch, n = gotOut(won), { hull } = g
  read(t, 'vance')
  if (m) Object.assign(m, { rescued: n, rescuedBy: [0, 1, 2].slice(0, n / 3) })
  decide(g, n ? 'stayed' : 'left')
  g.hull = t.news!.hull = hull
}

// The workshop. Munoz has no freighters to wait for and only one price list.
export const top = 2
export const refit = (g: Campaign, key: Upgrade) => upgrades[key][2] * (g.level[key] + 1)
export function fitShip(g: Campaign, key: Upgrade, price = refit(g, key)) {
  if (!Object.hasOwn(upgrades, key) || g.level[key] >= top || price > g.credits) return false
  g.credits -= price
  g.level[key]++
  if (key === 'armor') g.hull += 30
  return true
}
export const effects: Record<Upgrade, (g: Campaign) => string> = {
  armor: (g) => maxHull(g) + ' hull',
  guns: (g) => '+' + g.level.guns * 15 + '% loading speed',
  shield: (g) => maxShield(g) + ' shields',
}
