import { opening } from './after.ts'
import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, restoreHull, type Campaign, type Mission } from './campaign.ts'
import { cr, one, press, type Art, type Early, type Place } from './home.ts'
import { ink, dispatchWatch, type Mode } from './watch.ts'
import { newTale, signOn, type Founding } from './tale.ts'
import { strike, updateSight, type Tactical } from './tactics.ts'
import { settleSquad } from './roster.ts'
import { deckPlan } from './operations.ts'
import { setWatch } from './sneak.ts'
import { clad, wearOut } from './rust.ts'

// The four jobs before Mission 1: steal the ship, get off the planet, get Brack back, find Moth.
export function newFounding(seed: number, mode: Mode) {
  const g = newTale(seed, mode)
  const t = g.tale!
  t.at = 'virilon'
  t.founding = { leg: 0, stage: 0, failed: false }
  t.fourth = -1
  g.hull = 60
  g.credits = 100
  g.roster.slots = [0, 1]
  g.roster.members.forEach((m, i) => m.hired = i < 2)
  g.log = ['Day 1  /  Brack and Hask have a claim ticket for a ship due to be scrapped.']
  return g
}

type Job = {
  title: string
  location: string
  why: string
  goal: string
  reward: number
  receipt: string
  picture: string
  deck?: 'breakers' | 'dock'
}
// By number, which is what's in the names of the fights.
export const jobs: Record<number, Job> = {
  0: {
    title: 'Somewhere to Sleep', location: 'Breaker’s yard', picture: 'yard-claim', deck: 'breakers',
    why: 'Brack pulled Hask out of an enemy trench on Virilon Beta. They need a way off the planet, and Kestrel 9’s being cut up at dawn.',
    goal: 'Reconnect both gold relays, and mind the security drones.',
    reward: 0, receipt: 'The lights are on, and there’s a pilot aboard.',
  },
  1: {
    title: 'Running on Fumes', location: 'The lane to Emberley', picture: 'yard-launch',
    why: 'There’s enough fuel for one run, and a raider sitting on the lane to Emberley. The dockmaster will pay to have it moved.',
    goal: 'Get past the raider. One railgun, no shields. Hit the reactor to get clear faster.',
    reward: 350, receipt: 'The dockmaster at Emberley filled the tank, mended the hull and paid 350 CR.',
  },
  8: {
    title: 'Get Brack Back', location: 'Emberley, dock four', picture: 'yard-caught', deck: 'dock',
    why: 'The Directorate thinks Brack died on Virilon. A patrol’s caught him alive, so now he’s a deserter. Hask’s ship home leaves tonight. Hask’s going after Brack instead.',
    goal: 'You start with Hask alone. Cut the power at the gold marker to open Brack’s cell, then get back to the ramp.',
    reward: 0, receipt: 'Hask got Brack out. The Krell ship left without Hask.',
  },
  7: {
    title: 'One Life Sign', location: 'The Shattered Reach', picture: 'yard-juno',
    why: 'Juno’s found a distress call from a crashed ship in the Reach. There’s a raider in the way, and nobody else is turning round.',
    goal: 'Get past the raider, or knock it out.',
    reward: 400, receipt: 'We brought the survivor home, and sold what was left of the raider for 400 CR.',
  },
}
const order = [0, 1, 8, 7], dock = 8
export const jobNow = (f: Founding) => order[f.leg]
// Two of them are somewhere else, so there's a flight first. The first of those only gets half way.
export const away = (f: Founding) => f.leg === 1 || f.leg === 3
export function launch(g: Campaign, index: number) {
  const f = g.tale!.founding!
  if (jobNow(f) !== index) return
  const j = jobs[index]
  const mission: Mission = {
    id: 'founding-' + index, title: j.title, location: j.location, port: 0, story: 1,
    reward: j.reward, briefing: j.why, report: j.receipt, enemies: j.deck ? [] : ['raider'],
  }
  if (j.deck) {
    const tactical = strike(g, j.deck)
    // Two boarders can only handle a small patrol before they find a medic.
    {
      const plan = deckPlan(tactical)!
      tactical.units = tactical.units.filter((_, i) => i < (plan.beats ? 5 : 4))
      tactical.wave = 0
      // Everybody's first fight. They hurt less until you ask them not to.
      if (!index && g.tale!.watch!.mode !== 'Coyote') for (const u of tactical.units) if (u.hostile) {
        u.power = 3
        if (g.tale!.watch!.mode === 'Story') u.hp = u.max = 6
      }
      if (index === dock && g.tale!.watch!.mode === 'Story') for (const u of tactical.units) if (u.hostile) u.hp = u.max = 7
      if (plan.beats) setWatch(tactical, plan.beats, plan.later ?? [], g.tale!.watch!.mode === 'Story' ? 6 : 8)
      updateSight(tactical)
    }
    return { mission, tactical }
  }
  const battle = engage(g, mission)
  battle.deployed = true
  battle.call.id = -1
  if (!battle.firstFlight) battle.watchPlan = dispatchWatch(g.tale!.watch!, 1, mission.id)
  if (battle.firstFlight) {
    battle.ammo = 0
    battle.event = 'Select the raider’s Reactor and fire the railgun.'
    battle.shield = battle.cap = 0
    battle.aim = { kind: 'through', far: 12, gone: 0, to: 'the station' }
    const foe = battle.enemies[0]
    foe.shield = foe.cap = 0
    foe.hp = foe.max = 10
    // A single reactor hit opens the lane. Give the crew time to try a second shot.
    foe.rooms[2].hp = foe.rooms[2].max = 1
    foe.timer = foe.load = 12
  }
  if (index === 7) {
    const mode = g.tale!.watch!.mode
    battle.aim = { kind: 'through', far: mode === 'Story' ? 12 : mode === 'Captain' ? 16 : 20, gone: 0, to: 'the crash site' }
    battle.enemies[0].timer *= mode === 'Story' ? 1.5 : 1
  }
  installBattery(battle)
  wearOut(g.tale!, battle, mission.id)
  clad(g.tale!, battle)
  return { mission, battle }
}

export function settleFounding(g: Campaign, index: number, won: boolean, tactical?: Tactical, battle?: Battle) {
  const t = g.tale!, f = t.founding!
  if (jobNow(f) !== index) return
  f.failed = !won
  if (!won) return
  const j = jobs[index]
  if (tactical) settleSquad(g, tactical, true)
  g.day++
  // Anybody hurt gets seen to before the next one.
  for (const m of g.roster.members) if (m.hired && m.returns > g.day) m.returns = g.day
  g.credits += j.reward
  if (index === 1) {
    restoreHull(g, maxHull(g) - g.hull)
    t.at = 'emberley'
  }
  if (index === 7 && battle) {
    t.at = 'reach'
    g.hull = Math.max(60, hullLeft(battle))
  }
  f.leg++
  f.stage = [0, 1, 1, 5, 6][f.leg]
  if (index === dock) {
    g.roster.slots = [0, 1, 2]
    t.fourth = 3
  }
  ink(g, opening[index].picture, j.title, j.receipt)
  g.log.unshift('Day ' + g.day + '  /  ' + j.receipt)
  // That's everybody. The next call's Mission 1.
  if (index === 7) delete t.founding
  signOn(g)
  t.news = { job: 'opening.' + index, won: true, pay: j.reward, wages: 0, prisoners: 0, hull: g.hull, hurt: [] }
}

// So many jobs done, for looking at a day without playing up to it.
export function partWay(done: number) {
  const g = newFounding(1, 'Captain')
  signOn(g)
  for (let i = 0; i < done && i < order.length; i++) settleFounding(g, order[i], true)
  delete g.tale!.news
  return g
}

// What the next job is, before you take it.
export function foundingPage(g: Campaign, art: Art, at: Place) {
  const f = g.tale!.founding!, j = jobs[jobNow(f)]
  const early: Early = {
    title: j.title, picture: j.picture, text: j.why, where: j.location, go: j.reward ? cr(j.reward) : 'No pay',
    body: `<p>${j.goal}</p>${f.failed ? '<p class="o-warn">That didn’t work. Everybody’s all right. Have another go.</p>' : ''}${j.reward ? `<p class="o-hint">Pays ${cr(j.reward)}</p>` : ''}${press('found:' + jobNow(f), f.failed ? 'Try again' : 'Go', 'o-do big')}`,
  }
  return one(g, at, art, undefined, early)
}
