import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, maxShield, newGame, upgrades, type Campaign, type Mission, type Upgrade } from './campaign.ts'
import { ransom } from './conduct.ts'
import { eligible, profiles, recovery, settleSquad } from './roster.ts'
import { strike, type Tactical } from './tactics.ts'
import type { StoryPlan } from './operations.ts'

// The new campaign: Captain Brack and the Coyotes. It borrows the old campaign's
// ship, squad and money, and nothing of its story. It keeps its own save.
export type Step = 'table' | 'breach' | 'offer' | 'home'
export type Box = '' | 'sold' | 'opened'
export type News = { job: string; won: boolean; pay: number; wages: number; prisoners: number; hull: number; hurt: number[] }
export type Tale = {
  // The last checkpoint reached in the story mission.
  step: Step
  // Whose plan came out of the council.
  plan: string
  box: Box
  // Side jobs done. Each is done once.
  done: string[]
  // Conversations had.
  heard: string[]
  // Things people were given that money can't buy, by whose they are.
  keepsakes: number[]
  // Salvage runs so far.
  runs: number
  // The fourth hand on a boarding party.
  fourth: number
  // What happened on the last trip, until it's been read.
  news?: News
}
export const taleKey = 'kestrel9-v1'
// Who can carry a gun in this part of the story. Everybody else is aboard, and busy.
export const boarders = [0, 1, 2, 3, 6, 10]
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, Dutch = 6, Juno = 9, Moth = 10

export function newTale(seed = 1): Campaign {
  const g: Campaign = newGame(seed)
  g.credits = 200
  g.log = ['Day 1  /  A convoy adrift in the Shattered Reach. Somebody wants its black box, and won’t say who they are.']
  g.roster.members.forEach((m, i) => (m.hired = boarders.includes(i)))
  g.tale = { step: 'table', plan: '', box: '', done: [], heard: [], keepsakes: [], runs: 0, fourth: Teller }
  return g
}
const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string')
const count = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0
export function validTale(t: Tale) {
  return !!t && typeof t === 'object' &&
    ['table', 'breach', 'offer', 'home'].includes(t.step) &&
    (t.plan === '' || Object.hasOwn(plans, t.plan)) &&
    ['', 'sold', 'opened'].includes(t.box) && (t.step === 'home') === (t.box !== '') &&
    strings(t.done) && strings(t.heard) && count(t.runs) &&
    Array.isArray(t.keepsakes) && t.keepsakes.every((i) => !!profiles[i]) &&
    (t.fourth === -1 || boarders.includes(t.fourth)) &&
    (t.news === undefined || (typeof t.news.job === 'string' && typeof t.news.won === 'boolean' &&
      [t.news.pay, t.news.wages, t.news.prisoners, t.news.hull].every(count) &&
      Array.isArray(t.news.hurt) && t.news.hurt.every((i) => !!profiles[i])))
}

// The council before the story mission. Two of them have an idea, and somebody minds each one.
export type Plan = { who: number; title: string; line: string; gain: string; cost: string; minds: [who: number, line: string]; after: string }
export const plans: Record<string, Plan> = {
  cold: {
    who: Sira, title: 'Drift in cold',
    line: 'Engines off, lights off. They’ll take us for another wreck. People do.',
    gain: 'Enemy guns start 5 seconds late', cost: 'Your shields start 1 down',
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
}

const base = { port: 0, story: 0, enemies: [] as Mission['enemies'] }
export type Job = Mission & {
  who: number
  kind: string
  ask: string
  minds: [who: number, line: string]
  gain: string
  art: string
  personal?: boolean
}
const story: Record<string, Mission> = {
  'tale-ambush': { ...base, id: 'tale-ambush', story: 1, title: 'The Dead-Zone Contract', location: 'The Shattered Reach', enemies: ['machine', 'machine'], reward: 0, briefing: '', report: '' },
  'tale-hull': { ...base, id: 'tale-hull', story: 1, title: 'The Dead-Zone Contract', location: 'Convoy flagship', reward: 0, briefing: '', report: '' },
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
    ...base, id: 'tale-toll', title: 'Toll on the Lane', location: 'The Halfway lane', reward: 500, enemies: ['raider', 'raider'], who: Sira, kind: 'Paid work', art: 'scene-seal',
    ask: 'Two ships are charging my cousin’s tugs to get into Halfway. My cousin will pay to have it stopped. In credits. I checked.',
    briefing: 'Two raiders, sitting across the lane into Halfway. Break them.',
    minds: [Grist, 'Your cousin’s cake put four people on my list.'], gain: 'Money, and a clear lane into port.',
    report: 'The lane’s open. The tugs went past in a line, blowing their horns. Sira’s cousin sent a cake as well. Nobody has claimed it.',
  },
  'tale-notice': {
    ...base, id: 'tale-notice', title: 'Final Notice', location: 'Off the Halfway lane', reward: 650, enemies: ['raider', 'raider'], who: Juno, kind: 'Because you opened it', art: 'scene-bounty',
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
    briefing: 'Find the power cell at the gold marker and carry it back to the green airlock. The hulk’s old drones are still doing their rounds.',
    minds: [Hask, 'We have become the people we used to shoot at.'], gain: 'A little money. This one’s always here when you’re short.',
    report: 'One power cell, slightly foxed. Munoz says it’ll run the kettle.',
  },
}
export const broke = 300
export const jobById = (id: string): Mission => story[id] ?? side[id]
export const sideJob = (id: string): Job | undefined => side[id]
export function jobs(g: Campaign): Job[] {
  const t = g.tale!
  if (t.step !== 'home') return []
  const board = ['tale-scrap', t.box === 'opened' ? 'tale-notice' : 'tale-toll', 'tale-ward'].filter((id) => !t.done.includes(id))
  if (g.credits < broke) board.push('tale-haul')
  return board.map((id) => side[id])
}
export const nextStep: Partial<Record<Step, string>> = { table: 'tale-ambush', breach: 'tale-hull' }
export const canGo = (g: Campaign, id: string) => !g.tale!.news &&
  (nextStep[g.tale!.step] === id ? id !== 'tale-ambush' || !!g.tale!.plan : jobs(g).some((j) => j.id === id))

// Four go across. The Captain always does, whatever state he's in. Anyone in
// the sickbay is covered by somebody who isn't.
const fit = (g: Campaign, id: number) => id === Brack || !recovery(g, id)
export function party(g: Campaign, job = '') {
  const want = [...g.roster.slots, g.tale!.fourth].filter((i) => i >= 0)
  if (job === 'tale-ward' && !want.includes(Grist)) want[want.length - 1] = Grist
  const must = (i: number) => fit(g, i) || (job === 'tale-ward' && i === Grist)
  const going = want.filter(must)
  for (const i of boarders) if (going.length < want.length && !going.includes(i) && fit(g, i)) going.push(i)
  return going
}
// Put somebody in the party in place of somebody else.
export function assign(g: Campaign, id: number, out: number) {
  const t = g.tale!
  if (!boarders.includes(id) || id === out || out === Brack || [...g.roster.slots, t.fourth].includes(id)) return
  const at = g.roster.slots.indexOf(out)
  if (at > 0) g.roster.slots[at] = id
  else if (t.fourth === out) t.fourth = id
}

const names: Record<string, string[]> = {
  'tale-ambush': ['Gleaner', 'Ratcatcher'],
  'tale-toll': ['Lucky Penny', 'Small Change'],
  'tale-notice': ['Final Notice', 'Kind Regards'],
}
export function fight(g: Campaign, id: string): Battle {
  const b = engage(g, jobById(id))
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
  installBattery(b)
  return b
}
const decks: Record<string, StoryPlan> = { 'tale-hull': 'breach', 'tale-scrap': 'scrap', 'tale-ward': 'ward', 'tale-haul': 'haul' }
export function land(g: Campaign, id: string): Tactical {
  const going = party(g, id)
  const crew = { ...g, roster: { ...g.roster, slots: going.slice(0, 3) }, tale: { ...g.tale!, fourth: going[3] ?? -1 } }
  const t = strike(crew, decks[id])
  if (g.tale!.keepsakes.includes(Grist)) {
    const u = t.units.find((v) => v.id === Grist && !v.hostile)
    if (u) {
      u.hp = u.max += 3
      t.meds++
    }
  }
  return t
}

const share = 0.2
export const wages = (pay: number) => Math.min(150, Math.round(pay * share))
function pay(g: Campaign, sum: number) {
  const cut = wages(sum)
  g.credits += sum - cut
  return cut
}
// Come home. The next checkpoint is reached by winning, and losing puts you
// back at the last one with the ship patched and everybody on their feet.
export function comeHome(g: Campaign, id: string, won: boolean, from: { battle?: Battle; tactical?: Tactical }) {
  const t = g.tale!, m = jobById(id), onStory = !!story[id]
  if (from.battle) g.hull = Math.min(maxHull(g), Math.max(won ? 1 : 40, hullLeft(from.battle)))
  let prisoners = 0
  const hurt: number[] = []
  if (from.tactical) {
    // Nobody out here trades wounded for money, so that part of the old rules stays home.
    const purse = g.credits
    for (const line of settleSquad(g, from.tactical, won)) if (line.hurt) hurt.push(line.id)
    g.credits = purse
    if (won) {
      prisoners = from.tactical.taken
      g.credits += prisoners * ransom
    }
  }
  g.day++
  for (const [i, u] of g.roster.members.entries()) {
    u.rank = Math.min(3, eligible(u))
    // One job in the sickbay, then back to it.
    u.returns = i === Brack || (!won && onStory) ? 0 : Math.min(u.returns, g.day + 1)
  }
  const news: News = { job: id, won, pay: 0, wages: 0, prisoners, hull: g.hull, hurt }
  if (won) {
    delete g.losses[id]
    news.pay = m.reward
    news.wages = pay(g, m.reward)
    if (id === 'tale-ambush') t.step = 'breach'
    else if (id === 'tale-hull') t.step = 'offer'
    else if (id === 'tale-haul') t.runs++
    else t.done.push(id)
    if (id === 'tale-ward') t.keepsakes.push(Grist)
  } else {
    g.losses[id] = Math.min(3, (g.losses[id] ?? 0) + 1)
    if (onStory) g.hull = news.hull = Math.max(g.hull, 70)
  }
  g.log.unshift('Day ' + g.day + '  /  ' + m.title + (onStory ? id === 'tale-ambush' ? ', the ambush' : ', the flagship' : '') + '. ' + (won ? 'Done.' : 'Not done.'))
  // Winning part of the story goes straight on to the next part.
  t.news = won && onStory ? undefined : news
  return news
}

export const offer = {
  sold: { label: 'Hand it over unread', detail: 'It’s what they’re paying for. It’s a lot of money for a box.', terms: ['+1,000 CR, less wages', 'Synth plate for the hull'], pay: 1000 },
  opened: { label: 'Crack it open', detail: 'The broker will know. The broker’s privateers will know by Tuesday.', terms: ['400 CR from the wreck', 'Makes an enemy', 'You find out where it happened'], pay: 400 },
}
export function decide(g: Campaign, box: 'sold' | 'opened') {
  const t = g.tale!
  if (t.step !== 'offer' || !offer[box]) return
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

// The workshop. Munoz has no freighters to wait for and only one price list.
export const top = 2
export const refit = (g: Campaign, key: Upgrade) => upgrades[key][2] * (g.level[key] + 1)
export function fitShip(g: Campaign, key: Upgrade) {
  if (!Object.hasOwn(upgrades, key) || g.level[key] >= top || refit(g, key) > g.credits) return false
  g.credits -= refit(g, key)
  g.level[key]++
  if (key === 'armor') g.hull += 30
  return true
}
export const effects: Record<Upgrade, (g: Campaign) => string> = {
  armor: (g) => maxHull(g) + ' hull',
  guns: (g) => '+' + g.level.guns * 15 + '% loading speed',
  shield: (g) => maxShield(g) + ' shields',
}
