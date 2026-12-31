import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, restoreHull, type Campaign, type Mission } from './campaign.ts'
import { cr, dilemma, one, press, shell, shut, start, ware, type Art, type Early, type Place } from './home.ts'
import { join } from './wing.ts'
import { ink, dispatchWatch, type Mode } from './watch.ts'
import { destination, flyLocal, itinerary, localSky, passages } from './firstRoutes.ts'
import { read, hasEngineer, newTale, signOn, type Founding } from './tale.ts'
import { gauge, worlds } from './starmap.ts'
import { strike, updateSight, type Tactical } from './tactics.ts'
import { equip, item, profiles, settleSquad } from './roster.ts'
import { firstFavours, named } from './favours.ts'
import { deckPlan } from './operations.ts'
import { setWatch } from './sneak.ts'
import { tank } from './voyage.ts'
import { clad, rusty, wearOut } from './rust.ts'
import { sceneAlt } from './sceneArt.ts'

export function newFounding(seed: number, mode: Mode) {
  const g = newTale(seed, mode)
  const t = g.tale!
  t.at = 'virilon'
  t.founding = { leg: 0, stage: 0, scrap: 0, care: '', contract: '', failed: false }
  t.fourth = -1
  t.fuel = 2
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
  // The same job in a line or two, for picking between them.
  card?: string
  deck?: 'breakers' | 'dock' | 'triage' | 'haul' | 'powder'
  contract?: Founding['contract']
}
// By number, which is what's in a save. The gaps are jobs that have gone since.
const jobs: Record<number, Job> = {
  0: {
    title: 'Somewhere to Sleep', location: 'Breaker’s yard', picture: 'yard-claim', deck: 'breakers',
    why: 'Brack pulled Hask from an enemy trench on Virilon Beta. They’ve found a way off the planet. They’re taking Kestrel 9 from the breakers before the cutting crews arrive at dawn.',
    goal: 'Reconnect both gold relays. Bring the cockpit online before the cutters get here. Watch for security drones.',
    reward: 0, receipt: 'The lights are on. Neither of us can fly her. +2 fuel.',
  },
  1: {
    title: 'Running on Fumes', location: 'Refuelling lane', picture: 'yard-launch',
    why: 'Sira has enough fuel for one run. A raider is holding the filling station to ransom. The dockmaster will pay us to break through.',
    goal: 'Reach the station or destroy the raider. One railgun, no shields. Hit the raider’s reactor to get clear faster.',
    reward: 350, receipt: 'The station refuels us and repairs the hull. The dockmaster pays 350 CR.',
  },
  2: {
    title: 'The Surgeon', location: 'Quarantine wing', picture: 'room-ward', deck: 'triage',
    why: 'The Directorate wants Teller for treating a deserter. He has one patient left behind the quarantine doors. Hask and Brack are going in.',
    goal: 'Get past the ward drones. Carry the last patient from the gold marker to the airlock.',
    reward: 0, receipt: 'The patient is safe. Teller’s licence is suspended. He opens sickbay aboard Kestrel 9.',
  },
  3: {
    title: 'Spare Parts', location: 'Derelict hauler', picture: 'scene-frigate',
    why: 'The distress call is from Grist, the Synth medic that saved Hask. The Synths rebuilt it as a gunner and left it on a wreck, next to the power cell our shields need.',
    goal: 'The deck between us and them is live.',
    reward: 0, receipt: 'Grist joins the squad. Munoz brings two shield cells online and recovers one spare part.',
  },
  4: {
    title: 'Freighter escort', location: 'Outbound lane', picture: 'world-reach', contract: 'escort',
    why: 'A civilian skipper needs cover through the Reach. Dutch is riding shotgun on the freighter and wants a permanent berth.',
    goal: 'Protect the freighter from one raider. Use Cover to intercept fire.',
    card: 'Protect a civilian freighter from one raider.',
    reward: 450, receipt: 'The freighter docks safely. Dutch signs on. +450 CR.',
  },
  5: {
    title: 'Loose Charges', location: 'Magazine', picture: 'crew-dutch', contract: 'charges',
    why: 'Dutch wants her stolen explosives back before the thieves can sell them.',
    goal: 'They’ve got eleven charges and no idea what they’re worth.',
    card: 'Get Dutch’s stolen explosives back. No fighting. Hask gets a shotgun.',
    reward: 350, receipt: 'Dutch signs on and gives Hask a breacher shotgun. +350 CR.',
  },
  6: {
    title: 'Supply depot', location: 'Raider depot', picture: 'scene-frigate', contract: 'depot',
    why: 'The dockmaster wants the raiders driven out. Dutch has the codes to their depot, but two ships guard the approach.',
    goal: 'Defeat both ships. This is the most dangerous contract.',
    card: 'Destroy the two ships guarding a raider depot. The hardest of the three.',
    reward: 600, receipt: 'Dutch signs on with two spare parts from the depot. +600 CR.',
  },
  7: {
    title: 'One life sign', location: 'The Shattered Reach', picture: 'yard-juno',
    why: 'Juno has isolated a distress pulse from a crashed raider. A raider patrol is jamming the channel. There’s one survivor and nobody else is turning back.',
    goal: 'Run the blockade or knock out the patrol ship. Keep the engines online. Hask and Teller will go down with Brack.',
    reward: 0, receipt: 'We broke the blockade and brought the survivor back to Kestrel 9.',
  },
  // Played third, straight after Running on Fumes.
  8: {
    title: 'Get Brack Back', location: 'Emberley Station, dock four', picture: 'yard-caught', deck: 'dock',
    why: 'The Directorate thinks Brack died on Virilon Beta. Now a patrol has caught him alive and is holding him as a deserter. The ship that could take Hask home leaves tonight. He’s going after Brack instead.',
    goal: 'You start with Hask alone. Cut the dock’s power at the gold marker to open Brack’s cell, then get Brack back to the ramp. More of the patrol will come when he’s out.',
    reward: 0, receipt: 'Hask got Brack out. Brack was shot on the way, and Teller patched him up. The Krell ship left without Hask.',
  },
  12: {
    title: 'Safe Passage', location: 'Saint Agnes', picture: 'room-ward',
    why: 'A hospital tender is waiting for Teller’s patient. A raider is picking off the slow boats on their way into orbit.',
    goal: 'Protect the tender for 35 seconds or destroy the raider. Use Cover when it comes under fire. Munoz has all four guns working: flak strips shields.',
    reward: 0, receipt: 'The patient is safe at Saint Agnes. The sisters found a transfer record for a field medic.',
  },
}
const dock = 8
export function options(f: Founding) {
  if (f.stage === 3 && !f.care || f.stage === 6) return []
  if (f.leg !== undefined) return itinerary[f.leg]
  if (f.stage === 5) return [7]
  if (f.stage === 2 && !f.dock) return [dock]
  return f.stage === 4 ? [4, 5, 6] : [f.stage]
}
function available(g: Campaign, index: number) {
  const t = g.tale!, f = t.founding!, to = destination(f)
  return (!to || t.at === to) && options(f).includes(index)
}
export function launch(g: Campaign, index: number) {
  const f = g.tale!.founding!
  if (!available(g, index) || firstFavours[index]) return
  const j = jobs[index]
  const mission: Mission = {
    id: 'founding-' + index, title: j.title, location: j.location, port: 0, story: 1,
    reward: j.reward, briefing: j.why, report: j.receipt, enemies: j.deck ? [] : index === 6 ? ['raider', 'machine'] : ['raider'],
  }
  if (j.deck) {
    const tactical = strike(g, j.deck)
    // Two boarders can only handle a small patrol before they find a medic.
    if (f.stage < 3) {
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
  if (!battle.firstFlight) battle.watchPlan = dispatchWatch(g.tale!.watch!, 1, mission.id, false)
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
  if (index === 12) {
    battle.shield = battle.cap = 0
    battle.enemies[0].timer *= 1.5
  }
  if (index === 12) battle.aim = { kind: 'guard', name: 'Hospital tender', look: 'synth-hauler', hp: 24, max: 24, wait: 0, cover: 0, until: 35 }
  if (index === 7) {
    const mode = g.tale!.watch!.mode
    battle.aim = { kind: 'through', far: mode === 'Story' ? 12 : mode === 'Captain' ? 16 : 20, gone: 0, to: 'the crash site' }
    battle.enemies[0].timer *= mode === 'Story' ? 1.5 : 1
  }
  if (index === 4) battle.aim = { kind: 'guard', name: 'The freighter', look: 'synth-hauler', hp: 18, max: 18, wait: 0, cover: 0 }
  installBattery(battle)
  wearOut(g.tale!, battle, mission.id)
  clad(g.tale!, battle)
  if (index === 6) join(battle, [])
  return { mission, battle }
}

export function settleFounding(g: Campaign, index: number, won: boolean, tactical?: Tactical, battle?: Battle) {
  const t = g.tale!, f = t.founding!
  if (!available(g, index)) return
  f.failed = !won
  if (!won) return
  const j = jobs[index]
  if (tactical) settleSquad(g, tactical, true)
  g.day++
  // Before Teller, serious injuries cost time at a shore clinic.
  for (const m of g.roster.members) if (m.hired && m.returns > g.day) {
    if (f.leg !== undefined && (index === 2 || f.stage >= 3)) m.returns = g.day
    else g.day = m.returns
  }
  g.credits += j.reward
  if (index === 0) t.fuel += 2
  if (index === 1) {
    t.fuel = tank
    restoreHull(g, maxHull(g) - g.hull)
    if (f.leg === undefined) f.scrap += 2
    else t.at = 'emberley'
  }
  if (index === 12) {
    if (battle) g.hull = Math.max(60, hullLeft(battle))
    ink(g, j.picture, j.title, j.receipt)
  }
  if (index === 0) ink(g, 'yard-launch', j.title, j.receipt)
  if (index === dock) ink(g, 'yard-carried', 'Get Brack Back', 'Brack was arrested on Emberley. Hask went in alone, carried him out and missed his ship home.')
  if (index === 3) {
    f.scrap++
    ink(g, 'yard-grist', 'A familiar voice', 'Grist saved Hask at Virilon Beta. Today Hask brought Grist back from a wreck.')
  }
  if ((index === 7 || j.contract) && battle) g.hull = Math.max(60, hullLeft(battle))
  if (j.contract) {
    // Dutch outfits Hask for free on Loose Charges. Other contracts open her armoury at cost.
    f.contract = j.contract
    if (index === 5) equip(g, 1, item.shotgun, 'gun', 0)
    if (index === 6) f.scrap += 2
  }
  if (index === dock) f.dock = true
  else if (index < dock) f.stage++
  if (f.leg !== undefined) upgradeLeg(f)
  signOn(g)
  if (index === 2) g.roster.slots.push(2)
  if (index === 3) t.fourth = 3
  g.log.unshift('Day ' + g.day + '  /  ' + j.receipt)
  if (j.contract) {
    ink(g, 'crew-dutch', j.title, j.receipt)
    ink(g, 'yard-juno', 'First watch', 'Juno fixed our radio and signed on. She found a distress call in the Reach.')
  }
  if (index === 7) {
    g.day += 2
    ink(g, 'hand4', 'The ninth bunk', 'Hask disarmed a stranded raider. Teller patched him up. Moth took the bunk.')
    g.log.unshift('Day ' + g.day + '  /  Moth took the ninth bunk.')
  }
}

// The two that aren't a fight. It's the same as winning one, at a price.
export function settleFavour(g: Campaign, index: number, n: number) {
  const way = firstFavours[index]?.[n], f = g.tale!.founding
  if (!way || !f || !available(g, index)) return
  const told = named(way.after, profiles[way.who].name)
  g.credits += (way.cr ?? jobs[index].reward) - jobs[index].reward
  g.hull = Math.max(20, g.hull + (way.hull ?? 0))
  for (const i of [...g.roster.slots, g.tale!.fourth]) if (i >= 0) g.roster.members[i].xp += i === way.who ? 45 : 20
  settleFounding(g, index, true)
  f.scrap += way.scrap - Number(index === 3)
  g.log.unshift('Day ' + g.day + '  /  ' + told)
  return told
}

// On to the next one that's still played.
function upgradeLeg(f: Founding) {
  do f.leg!++
  while ([1, 8, 11].includes(f.leg!))
}
// Two of them come aboard without a fight. It's settled once you've read how.
export function welcome(g: Campaign) {
  const f = g.tale!.founding!
  if (g.tale!.at !== destination(f)) return
  if (f.leg === 4) {
    f.scrap += 3
    ink(g, 'engine-song', 'Munoz', 'Munoz mended the port engine and got all four guns working. Then he came with it.')
    g.log.unshift('Day ' + g.day + '  /  Munoz joined as engineer. All four guns work. +3 salvage.')
  } else if (f.leg === 6) {
    f.stage = 3
    g.roster.slots.push(2)
    g.log.unshift('Day ' + g.day + '  /  Teller closed his ward and came aboard with one patient.')
  } else return
  upgradeLeg(f)
  signOn(g)
}

// So many jobs done, for looking at a day without playing up to it. What's been read stays unread from there on.
export function partWay(done: number) {
  const g = newFounding(1, 'Captain'), t = g.tale!, f = t.founding!
  signOn(g)
  for (let i = 0; i < done; i++) {
    while (!available(g, options(f)[0])) {
      if (f.leg === 5) f.leg = 6
      else if (f.stage === 3 && !f.care) dockOrder(g, 'patients')
      else if (t.at !== destination(f)) flyLocal(g, 0)
      else welcome(g)
    }
    t.heard = Array.from({ length: f.leg! + 1 }, (_, n) => 'founders-' + n).concat('founders-stitches')
    settleFounding(g, options(f)[0], true)
  }
  return g
}

// The breakers still have a plate that fits. At the station Munoz needs salvage.
const yardBuilds = [['armor', 'Hull plating', '+30 hull', 100, 0]] as const
const builds = [
  ['armor', 'Hull plating', '+30 hull', 150, 1],
  ['guns', 'Rail accelerator', '15% faster charge', 250, 2],
  ['shield', 'Shield matrix', '+1 shield', 300, 2],
] as const
export function dockOrder(g: Campaign, arg: string) {
  const t = g.tale!, f = t.founding!
  // Juno's rung about Teller, so they're going back.
  if (arg === 'answer' && f.leg === 5) f.leg = 6
  if (f.stage === 3 && !f.care && (arg === 'patients' || arg === 'cargo')) {
    f.care = arg
    if (arg === 'patients') {
      read(t, 'ward-families')
      equip(g, 2, 1, 'gear', 0)
    } else g.credits += 150
    ink(g, 'room-ward', 'The Surgeon', arg === 'patients'
      ? 'Teller opened sickbay. We took the families instead of the freight. The ward sent plating for his coat.'
      : 'Teller opened sickbay. We took the freight for 150 CR. The families waited for the next shuttle.')
    g.log.unshift(arg === 'patients' ? 'We gave the evacuees our cargo space. Teller received plating from the ward.' : 'We carried the freight for 150 CR. The evacuees waited for a shuttle.')
  }
  if (f.stage < 1) return
  if (f.stage >= 2 && !hasEngineer(t)) return
  for (const [key, name, , cost, parts] of f.stage === 1 ? yardBuilds : builds) {
    if (arg !== key || g.level[key] || g.credits < cost || f.scrap < parts || key === 'shield' && f.stage < 4) continue
    g.level[key]++
    if (key === 'armor') g.hull += 30
    g.credits -= cost
    f.scrap -= parts
    g.log.unshift((hasEngineer(t) ? 'Munoz' : 'The breakers') + ' installed ' + name + '.')
  }
  if (arg === 'call' && f.stage === 6) {
    g.credits += 50 * f.scrap
    g.log.unshift('Juno found an unsigned contract on the public board. Sold spare parts for ' + 50 * f.scrap + ' CR.')
    if (f.leg !== undefined) t.fuel = tank
    delete t.founding
  }
}

const payoff: Record<number, string> = { 0: 'Kestrel 9 and fuel', 1: '350 CR, repairs and fuel', 2: 'Teller and sickbay', 3: 'Grist and shields', 4: '450 CR', 5: 'Up to 350 CR', 6: '600 CR and 2 salvage', 7: 'No bounty', 8: 'Brack back', 12: 'Evacuate the patient' }

// Same three places as the rest of the story, with less in them. A squad with nothing to come back to
// goes straight to the job: they haven't got a ship on the first one, and on the third Brack's in a cell.
export function foundingPage(g: Campaign, art: Art, at: Place = start()) {
  const t = g.tale!, f = t.founding!, n = f.stage, open = options(f), to = destination(f), away = !!to && to !== t.at
  if (n === 3 && !f.care) return dilemma(g, art, {
    title: 'One hold left', picture: 'room-ward', ask: 'Who gets the hold?',
    text: 'The families still on the dock can wait for the next shuttle. Or we leave our paying freight behind and take them now.',
    answers: [
      { act: 'fit:patients', label: 'Take the families', terms: ['Plating for Teller, from the ward'] },
      { act: 'fit:cargo', label: 'Carry the freight', terms: ['150 CR'] },
    ],
  })
  const image = (name: string, cls = '') => `<img class="${cls}" src="${art(name)}" alt="${sceneAlt(name)}">`
  const urgent = open[0] === 0 || open[0] === 8
  const picked = urgent ? open[0] : at.launch === undefined ? undefined : open.find((i) => String(i) === at.launch)
  if (picked !== undefined && !away) {
    const j = jobs[picked], ways = firstFavours[picked]
    if (ways) return dilemma(g, art, {
      title: j.title, picture: j.picture, text: `${j.why} ${j.goal}`, ask: 'Who do we send?', end: press('t-shut', 'Not now', 'o-line'),
      answers: ways.map((way, i) => ({
        act: `found:${picked}-${i}`, title: way.how, face: way.who, label: 'Send ' + profiles[way.who].name,
        terms: [...(j.reward ? [cr(way.cr ?? j.reward)] : []), ...(picked === 3 ? [way.scrap ? way.scrap + ' salvage' : 'No salvage'] : ['A shotgun for Hask']), way.hull ? `${-way.hull} off the hull` : 'No damage', profiles[way.who].name + ' gets +45 XP'],
      })),
    })
    return shell('launch founders', `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header>${image(j.picture, 'o-full')}<div class="o-shade"></div><div class="o-words"><h1>${j.title}</h1><p>${j.why}</p></div>`,
      `<header class="o-purse"><b>${j.location}</b>${press('settings', 'Menu', 'o-ghost')}</header><div class="o-body"><div class="o-title"><h2>Your job</h2>${urgent ? '' : shut}</div><p>${j.goal}</p><p class="o-hint">${j.deck ? 'Squad mission' : 'Ship fight'} · ${payoff[picked]}</p>${f.failed ? '<p class="o-warn">You didn’t finish the job. Your crew and supplies are safe. Try again.</p>' : ''}${press('found:' + picked, j.deck ? 'Deploy squad' : 'Take the helm', 'o-do big')}</div>`)
  }
  const card = (picture: string, title: string, text: string, button: string, note = '') =>
    `<section class="o-next">${image(picture)}<div><h2>${title}</h2><p>${text}</p><div class="o-go">${button}${note ? `<b>${note}</b>` : ''}</div></div></section>`
  const course = press('t-tab:map', 'Set course', 'o-do'), first = jobs[open[0]], picking = open.length > 1
  // Where they're off to, before anybody's got there.
  const errand: Record<number, [title: string, text: string]> = {
    4: ['Find Munoz', 'A breaker who might save the port engine. Tannery.'],
    6: ['Fetch Teller', 'The patrol has found his ward. Emberley.'],
    9: ['Find Grist', 'A transport lost in the Shattered Reach.'],
    10: ['Paid work', 'Somebody’s hiring. Emberley.'],
  }
  const [title, text] = errand[f.leg ?? -1] ?? [first?.title ?? '', `${first?.location}.`]
  const next = n === 6 ? card('debris', 'A dead convoy', `An unsigned listing wants its black box. ${f.scrap ? `Selling the spare salvage makes ${cr(50 * f.scrap)}.` : ''}`, press('fit:call', 'Read the listing', 'o-do'), '1,000 CR')
    : f.leg === 5 ? card('juno-booth', 'Juno’s calling', 'Emberley traffic control. She’s whispering.', press('fit:answer', 'Answer', 'o-do'))
    : away ? card('world-' + to, title, text, course)
    : picking ? card('crew-dutch', 'Dutch has three leads', 'Pick one. She’ll sign on after the job.', press('t-tab:map', 'See the jobs', 'o-do'))
    : !first ? card('world-' + t.at, title, text, '')
    : f.leg === 2 ? card('world-emberley', first.title, 'A raider’s holding the refuelling lane to Emberley.', course, '350 CR')
    : card(first.picture, first.title, `${first.location}.`, press('t-ready:' + open[0], 'Get ready', 'o-do'), first.reward ? cr(first.reward) : '')
  const failed = f.failed ? '<p class="o-warn">You didn’t finish the job. Your crew and supplies are safe. Try again.</p>' : ''
  // The first lane is a fight, so its marker starts one. Every other one's a trip.
  const lane = f.leg === 2, here = `<div class="o-title pad"><h2>${lane ? first.title : worlds[t.at].name}</h2></div>`
  const cards = open.map((i) => {
    const j = jobs[i], on = !picking || at.job === String(i)
    return `<article class="o-card">${press('t-job:' + i, `<b>${j.title}</b><span>${payoff[i]}</span>`, 'thin', false, ` aria-expanded="${on}"`)}${on
      ? `<div class="o-in"><p>${j.card ?? j.why}</p><div class="o-split"><span>${j.deck ? 'Squad mission' : firstFavours[i] ? 'Small job' : 'Ship fight'}<br>${j.location}</span>${press('t-ready:' + i, 'Get ready', 'o-do')}</div></div>` : ''}</article>`
  }).join('')
  const map = away ? passages(g, title)
    : !open.length ? next : here + (lane ? `<div class="o-body"><p>${first.why}</p><p>${first.goal}</p>${failed}<p class="o-hint">Ship fight · ${payoff[1]}</p>${press('found:1', 'Fly to Emberley', 'o-do big')}</div>`
    : `<div class="o-body">${failed}${picking ? '<p>Dutch has three leads. Pick one, and she’ll sign on after the job.</p>' : ''}${cards}</div>`)
  const list = n === 1 ? yardBuilds : hasEngineer(t) ? builds : []
  const fit = (key: 'armor' | 'guns' | 'shield', none = '<p>Refits need an engineer.</p>') => {
    const found = list.find(([k]) => k === key)
    if (!found) return g.level[key] ? '' : none
    const [, name, effect, cost, parts] = found, on = !!g.level[key], locked = key === 'shield' && n < 4
    return ware('', name, `${effect}.${on ? '' : locked ? ' Needs a power cell first.' : parts ? ` Takes ${parts} salvage. You’ve got ${f.scrap}.` : ''}`, press('fit:' + key, on ? 'Fitted' : cr(cost), 'o-buy' + (on ? ' on' : ''), on || locked || g.credits < cost || f.scrap < parts))
  }
  const early: Early = {
    next: next + (at.tab === 'ship' ? '' : failed), note: away ? 'Next: ' + worlds[to].name.replace(/^The /, 'the ') : lane ? 'Next: Emberley' : picking ? '3 jobs' : 'At ' + worlds[t.at].name.replace(/^The /, 'the '),
    parts: {
      hull: { note: `${g.hull} of ${maxHull(g)}`, body: `<div class="o-meter"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div>${rusty(t) && g.hull >= maxHull(g) ? '<p>Nothing’s broken that wasn’t already.</p>' : ''}${fit('armor')}` },
      guns: { note: hasEngineer(t) ? 'All four work' : 'Railgun only', body: `<p>${hasEngineer(t) ? 'Munoz has all four working.' : 'The railgun works. The other three need an engineer.'}</p>${hasEngineer(t) ? fit('guns') : ''}` },
      shields: { note: n >= 4 ? 'Working' : 'Offline', body: `<p>${n >= 4 ? `They’ll take ${2 + g.level.shield} hits.` : 'Offline until somebody finds a power cell.'}</p>${n >= 4 ? fit('shield') : ''}` },
      fuel: { note: `${t.fuel} of ${tank}`, body: `<div class="o-dial">${gauge(t.fuel)}</div><p>${lane ? 'Enough to get to Emberley.' : 'Plenty for now.'}</p>` },
    },
    map: { chart: localSky(t.at, lane ? 'emberley' : to || t.at, art, lane ? 'found:1' : away ? 'fit:fly-0' : ''), panel: map },
    log: (t.watch?.pages ?? []).slice(-4).reverse().map((p) => `<p><b>${p.title}.</b> ${p.text}</p>`).join('') || '<p>Nothing to write down yet.</p>',
  }
  return one(g, at, art, undefined, early)
}
