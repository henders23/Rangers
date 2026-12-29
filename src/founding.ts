import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, restoreHull, type Campaign, type Mission } from './campaign.ts'
import { cr, press, row, shell, shut, start, ware, type Art, type Place } from './home.ts'
import { join } from './wing.ts'
import { ink, dispatchWatch, type Mode } from './watch.ts'
import { destination, flyLocal, itinerary, localChart, localSky } from './firstRoutes.ts'
import { read, hasEngineer, company, boarders, complementOf, newTale, signOn, type Founding } from './tale.ts'
import { strike, updateSight, type Tactical } from './tactics.ts'
import { equip, kit, profiles, settleSquad } from './roster.ts'
import { deckPlan } from './operations.ts'
import { setWatch } from './sneak.ts'
import { tank } from './voyage.ts'
import { portrait } from './pages.ts'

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
  deck?: 'regulator' | 'breakers' | 'dock' | 'triage' | 'haul' | 'powder'
  contract?: Founding['contract']
}
const jobs: Job[] = [
  {
    title: 'Somewhere to Sleep', location: 'Breaker’s yard', picture: 'yard-claim', deck: 'breakers',
    why: 'Brack pulled Hask from an enemy trench on Virilon Beta. They’ve found a way off the planet. They’re taking Kestrel 9 from the breakers before the cutting crews arrive at dawn.',
    goal: 'Reconnect both gold relays. Bring the cockpit online before the cutters get here. Watch for security drones.',
    reward: 0, receipt: 'The lights are on. Neither of us can fly her. +2 fuel.',
  },
  {
    title: 'Running on Fumes', location: 'Refuelling lane', picture: 'yard-launch',
    why: 'Sira has enough fuel for one run. A raider is holding the filling station to ransom. The dockmaster will pay us to break through.',
    goal: 'Reach the station or destroy the raider. One railgun, no shields. Hit the raider’s reactor to get clear faster.',
    reward: 250, receipt: 'The station refuels us and repairs the hull. The dockmaster pays 250 CR.',
  },
  {
    title: 'The Surgeon', location: 'Quarantine wing', picture: 'room-ward', deck: 'triage',
    why: 'The Directorate wants Teller for treating a deserter. He has one patient left behind the quarantine doors. Hask and Brack are going in.',
    goal: 'Get past the ward drones. Carry the last patient from the gold marker to the airlock.',
    reward: 0, receipt: 'The patient is safe. Teller’s licence is suspended. He opens sickbay aboard Kestrel 9.',
  },
  {
    title: 'Spare Parts', location: 'Derelict hauler', picture: 'scene-frigate', deck: 'haul',
    why: 'The distress call is from Grist, the Synth medic that saved Hask on Virilon Beta. The Synths have rebuilt it as a gunner and left it on a wreck. The wreck also has the power cell our shields need.',
    goal: 'Recover the power cell at the gold marker and carry it back to the airlock. Avoid the live conduits.',
    reward: 0, receipt: 'Grist joins the squad. Munoz brings two shield cells online and recovers one spare part.',
  },
  {
    title: 'Freighter escort', location: 'Outbound lane', picture: 'world-reach', contract: 'escort',
    why: 'A civilian skipper needs cover through the Reach. Dutch is riding shotgun on the freighter and wants a permanent berth.',
    goal: 'Protect the freighter from one raider. Use Cover to intercept fire.',
    card: 'Protect a civilian freighter from one raider.',
    reward: 350, receipt: 'The freighter docks safely. Dutch signs on. +350 CR.',
  },
  {
    title: 'Loose Charges', location: 'Magazine', picture: 'crew-dutch', deck: 'powder', contract: 'charges',
    why: 'Dutch needs help getting stolen explosives back before the thieves can sell them. She offers to outfit Hask as part of the deal.',
    goal: 'Bring the explosives back to the airlock. Expect armed guards and reinforcements.',
    card: 'Take back Dutch’s stolen explosives and carry them to the airlock. Expect armed guards. Hask gets a smart sight.',
    reward: 250, receipt: 'Dutch signs on and fits a smart sight to Hask’s rifle. +250 CR.',
  },
  {
    title: 'Supply depot', location: 'Raider depot', picture: 'scene-frigate', contract: 'depot',
    why: 'The dockmaster wants the raiders driven out. Dutch has the codes to their depot, but two ships guard the approach.',
    goal: 'Defeat both ships. This is the most dangerous contract.',
    card: 'Destroy the two ships guarding a raider depot. The hardest of the three.',
    reward: 500, receipt: 'Dutch signs on with two spare parts from the depot. +500 CR.',
  },
  {
    title: 'One life sign', location: 'The Shattered Reach', picture: 'yard-juno',
    why: 'Juno has isolated a distress pulse from a crashed raider. A raider patrol is jamming the channel. There’s one survivor and nobody else is turning back.',
    goal: 'Run the blockade or knock out the patrol ship. Keep the engines online. Hask and Teller will go down with Brack.',
    reward: 0, receipt: 'We broke the blockade and brought the survivor back to Kestrel 9.',
  },
  // Played third. It’s at the end so nobody’s save changes what the other numbers mean.
  {
    title: 'Get Brack Back', location: 'Emberley Station, dock four', picture: 'yard-caught', deck: 'dock',
    why: 'The Directorate thinks Brack died on Virilon Beta. Now a patrol has caught him alive and is holding him as a deserter. The ship that could take Hask home leaves tonight. He’s going after Brack instead.',
    goal: 'You start with Hask alone. Free Brack at the gold marker, then get Brack back to the airlock. More of the patrol will come when he’s out.',
    reward: 0, receipt: 'Hask got Brack out. Brack was shot on the way, and Teller patched him up. The Krell ship left without Hask.',
  },
  {
    title: 'One Last Flight', location: 'Virilon Beta', picture: 'yard-light',
    why: 'The pilot wants a lift. The patrol is two rows away and the cutters have started.',
    goal: 'Choose what to save before she lifts off. There’s only time for one.',
    reward: 0, receipt: 'Sira took the helm for one flight to Emberley.',
  },
  {
    title: 'A Temporary Repair', location: 'Tannery', deck: 'regulator', picture: 'engine-lamp',
    why: 'Munoz needs a regulator from the cutting floor. The breakers have switched on the guard drones.',
    goal: 'Bring the regulator at the gold marker back to the airlock.',
    reward: 0, receipt: 'Munoz joins as engineer. All four weapons work. Two salvage recovered.',
  },
  {
    title: 'The First Payday', location: 'Low Tide', picture: 'scene-frigate',
    why: 'The tanker skipper paid half his earnings in protection money last month. This time he’s paying us. Munoz wants to try the flak guns.',
    goal: 'Destroy the raider. Use flak to strip shields, then hit its guns. Our own shields are offline.',
    reward: 200, receipt: 'The tanker made port. The crew split the pay and put 200 CR in the ship’s account.',
  },
  {
    title: 'Safe Passage', location: 'Saint Agnes', picture: 'room-ward',
    why: 'A hospital tender is waiting for Teller’s patient. A raider is picking off the slow boats on their way into orbit.',
    goal: 'Protect the tender for 35 seconds or destroy the raider. Use Cover when the tender comes under fire.',
    reward: 0, receipt: 'The patient is safe at Saint Agnes. The sisters found a transfer record for a field medic.',
  },
  {
    title: 'A Familiar Voice', location: 'The Shattered Reach', picture: 'debris',
    why: 'Three wrecks carry the same convoy number. Two are still broadcasting military orders. The third is on a hospital frequency.',
    goal: 'Choose how to locate the medic. A close scan costs a day. A long-range sweep burns one extra fuel.',
    reward: 0, receipt: 'Hask recognised Grist’s voice aboard the last hauler.',
  },
  {
    title: 'Dead Air', location: 'Emberley approach', picture: 'yard-juno',
    why: 'A patrol is jamming our radio. Juno has turned the station lights into a landing signal. The patrol knows who’s doing it.',
    goal: 'Run the blockade or disable the patrol before it reaches Juno’s booth.',
    reward: 0, receipt: 'Juno guided us in and came aboard with her bag already packed.',
  },
]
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
  if (!available(g, index) || index === 9 || index === 13) return
  const j = jobs[index]
  const mission: Mission = {
    id: 'founding-' + index, title: j.title, location: j.location, port: 0, story: 1,
    reward: j.reward, briefing: j.why, report: j.receipt, enemies: j.deck ? [] : index === 6 ? ['raider', 'machine'] : ['raider'],
  }
  if (j.deck) {
    const tactical = strike(g, j.deck)
    // Two boarders can only handle a small patrol before they find a medic.
    if (f.stage < 3) {
      // On the dock there’s one more, who comes running once Brack’s out.
      const plan = deckPlan(tactical)!
      tactical.units = tactical.units.filter((u, i) => i < (plan.beats ? 5 : 4) || index === dock && u.inbound && u.pos === tactical.units.find((v) => v.inbound)!.pos)
      if (index === dock) tactical.units[4].name = 'Dock patrol II'
      tactical.wave = 0
      // Everybody's first fight. They hurt less until you ask them not to.
      if (!index && g.tale!.watch!.mode !== 'Coyote') for (const u of tactical.units) if (u.hostile) {
        u.power = 3
        if (g.tale!.watch!.mode === 'Story') u.hp = u.max = 6
      }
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
  if (index === 11 || index === 12) {
    battle.shield = battle.cap = 0
    battle.enemies[0].timer *= 1.5
  }
  if (index === 12) battle.aim = { kind: 'guard', name: 'Hospital tender', look: 'synth-hauler', hp: 24, max: 24, wait: 0, cover: 0, until: 35 }
  if (index === 14) battle.aim = { kind: 'through', far: 16, gone: 0, to: 'Juno’s booth' }
  if (index === 7) {
    const mode = g.tale!.watch!.mode
    battle.aim = { kind: 'through', far: mode === 'Story' ? 12 : mode === 'Captain' ? 16 : 20, gone: 0, to: 'the crash site' }
    battle.enemies[0].timer *= mode === 'Story' ? 1.5 : 1
  }
  if (index === 4) battle.aim = { kind: 'guard', name: 'The freighter', look: 'synth-hauler', hp: 18, max: 18, wait: 0, cover: 0 }
  installBattery(battle)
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
  if (index === 10) {
    f.scrap += 2
    ink(g, 'engine-song', j.title, j.receipt)
  }
  if (index === 11 || index === 12 || index === 14) {
    if (battle) g.hull = Math.max(60, hullLeft(battle))
    ink(g, j.picture, j.title, j.receipt)
  }
  if (index === 9 || index === 0 && f.leg === undefined) ink(g, 'yard-launch', j.title, j.receipt)
  if (index === dock) ink(g, 'yard-carried', 'Get Brack Back', 'Brack was arrested on Emberley. Hask went in alone, carried him out and missed his ship home.')
  if (index === 3) {
    f.scrap++
    ink(g, 'yard-grist', 'A familiar voice', 'Grist saved Hask at Virilon Beta. Today Hask brought Grist back from a wreck.')
  }
  if ((index === 7 || j.contract) && battle) g.hull = Math.max(60, hullLeft(battle))
  if (j.contract) {
    // Dutch outfits Hask for free on Loose Charges. Other contracts open her armoury at cost.
    f.contract = j.contract
    if (index === 5) equip(g, 1, 2, 'weapon', 0)
    if (index === 6) f.scrap += 2
  }
  if (index === dock) f.dock = true
  else if (index < dock) f.stage++
  if (f.leg !== undefined) f.leg++
  signOn(g)
  if (index === 2) g.roster.slots.push(2)
  if (index === 3) t.fourth = 3
  g.log.unshift('Day ' + g.day + '  /  ' + j.receipt)
  if (j.contract) {
    ink(g, 'crew-dutch', j.title, j.receipt)
    if (f.leg === undefined) ink(g, 'yard-juno', 'First watch', 'Juno fixed our radio and signed on. She found a distress call in the Reach.')
  }
  if (index === 7) {
    g.day += 2
    ink(g, 'hand4', 'The ninth bunk', 'Hask disarmed a stranded raider. Teller patched him up. Moth took the bunk.')
    g.log.unshift('Day ' + g.day + '  /  Moth took the ninth bunk.')
  }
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
  if (arg.startsWith('fly-')) return flyLocal(g, arg.slice(4))
  if (available(g, 9) && (arg === 'spares' || arg === 'patch')) {
    if (arg === 'spares') f.scrap++
    else restoreHull(g, Math.min(20, maxHull(g) - g.hull))
    return settleFounding(g, 9, true)
  }
  if (available(g, 13) && (arg === 'close' || arg === 'sweep' && t.fuel >= 3)) {
    if (arg === 'close') g.day++
    else t.fuel--
    return settleFounding(g, 13, true)
  }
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
  if (f.stage >= 2 && !hasEngineer(t) && !arg.startsWith('plate-')) return
  for (const [key, name, , cost, parts] of f.stage === 1 ? yardBuilds : builds) {
    if (arg !== key || g.level[key] || g.credits < cost || f.scrap < parts || key === 'shield' && f.stage < 4) continue
    g.level[key]++
    if (key === 'armor') g.hull += 30
    g.credits -= cost
    f.scrap -= parts
    g.log.unshift((hasEngineer(t) ? 'Munoz' : 'The breakers') + ' installed ' + name + '.')
  }
  if (f.stage >= 2 && arg.startsWith('plate-')) equip(g, Number(arg.slice(6)), 1)
  if (arg === 'sight' && f.contract && g.roster.members[1].weapon !== 2) equip(g, 1, 2)
  if (arg === 'call' && f.stage === 6) {
    g.credits += 50 * f.scrap
    g.log.unshift('Juno found an unsigned contract on the public board. Sold spare parts for ' + 50 * f.scrap + ' CR.')
    if (f.leg !== undefined) t.fuel = tank
    delete t.founding
  }
}

const payoff = ['Kestrel 9 and fuel', '250 CR, repairs and fuel', 'Teller and sickbay', 'Grist, shields and 1 salvage', '350 CR', '250 CR', '500 CR and 2 salvage', 'No bounty', 'Brack back', '', 'Engineer and 2 salvage', '200 CR', 'Evacuate the patient', '', 'Signals officer']
// The first days, on the same screen as the rest: what's next on the left, and what there is to work with on the right.
export function foundingPage(g: Campaign, art: Art, at: Place = start()) {
  const t = g.tale!, f = t.founding!, n = f.stage, buying = n >= 2, crew = boarders(t), open = options(f), picking = open.length > 1
  const to = destination(f)
  if (to && to !== t.at) return localChart(g, jobs[open[0]].title, art)
  const previous = f.leg === undefined ? n === 6 ? 7 : n === 2 && f.dock ? dock : n - 1 : itinerary[f.leg - 1]?.[0]
  const last = f.contract && (f.leg === 11 || f.leg === undefined && n === 5)
    ? jobs.find(j => j.contract === f.contract) : jobs[previous]
  const failed = f.failed ? '<p class="o-warn">You didn’t finish the job. Your crew and supplies are safe. Try again.</p>' : ''
  const words = (title: string, text: string, buttons = '') => `<div class="o-words"><h1>${title}</h1>${text}${failed}${buttons ? `<div class="o-go">${buttons}</div>` : ''}</div>`
  const j = jobs[open[0]]
  const lead = open[0] === 9 ? words(j.title, `<p>${j.why}</p><p>${j.goal}</p>`,
      press('fit:patch', 'Weld a plate · +20 hull', 'o-do') + press('fit:spares', 'Grab spares · +1 salvage', 'o-line'))
    : open[0] === 13 ? words(j.title, `<p>${j.why}</p><p>${j.goal}</p>`,
      press('fit:close', 'Search the wrecks · +1 day', 'o-do') + press('fit:sweep', 'Boost scanners · −1 fuel', 'o-line', t.fuel < 3))
    : n === 3 && !f.care
    ? words('One hold left', '<p>Teller has stabilised the patient. The families still on the dock can wait for the next shuttle, or we can leave our paying freight behind and take them now.</p>',
        press('fit:patients', 'Take the families · Plating for Teller', 'o-do') + press('fit:cargo', 'Carry freight · 150 CR', 'o-line'))
    : n === 6 ? words('An unsigned contract', '<p>Moth, the raider Hask disarmed, took the ninth bunk. Now Juno has found an unsigned listing for a dead convoy in the Shattered Reach. The buyer will pay 1,000 CR for a sealed black box.</p><p>Finish fitting out first. The local dock refuels us and buys spare salvage for 50 CR each.</p>',
        press('fit:call', `Sell spares for ${50 * f.scrap} CR and read the listing`, 'o-do'))
    : picking ? words('Dutch has three leads', '<p>Pick one. She’ll sign on after the job.</p>')
    : words(j.title, `<p>${j.why}</p><p><b>Your job.</b> ${j.goal}</p>`, press('found:' + open[0], j.deck ? 'Deploy squad' : 'Take the helm', 'o-do big') + `<b>${payoff[open[0]]}</b>`)
  const picture = n === 6 ? 'hand4' : picking ? 'crew-dutch' : n === 3 && !f.care ? 'room-ward' : j.picture
  const strip = `<section class="o-crew" aria-label="Crew"><p>${buying ? 'Tap somebody for their kit. ' : ''}${complementOf(t)} crew total.</p><div>${crew.map((id) =>
    press('t-lock:' + id, `<img src="${art(portrait(id)!)}" alt="">`, at.who === id ? 'on' : '', false, ` aria-label="${profiles[id].name}" title="${profiles[id].name}"`)).join('')}</div></section>`
  const firstLane = f.leg === 2
  const stage = firstLane
    ? localSky(t.at, 'emberley', ['emberley'], art, true) + strip
    : `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header><img class="o-full" src="${art(picture)}" alt=""><div class="o-shade"></div>${lead}${strip}`
  if (at.who !== undefined && crew.includes(at.who)) {
    const id = at.who, fitted = g.roster.members[id].gear > 0
    return shell('person founders', stage, `<header class="o-who p${id}"><img src="${art(portrait(id)!)}" alt="">${shut}<p><b>${profiles[id].name}</b> ${profiles[id].role}</p></header><div class="o-body"><p>${profiles[id].skill}</p>${buying
      ? ware(`<img src="${art('item-1')}" alt="">`, 'Plating', '+3 health', press('fit:plate-' + id, fitted ? 'Fitted' : cr(kit[1].cost), 'o-buy' + (fitted ? ' on' : ''), fitted || g.credits < kit[1].cost)) : ''}</div>`)
  }
  const cards = open.map((i) => {
    const job = jobs[i], on = at.job === String(i)
    return `<article class="o-card">${press('t-job:' + i, `<b>${job.title}</b><span>${payoff[i]}</span>`, 'thin', false, ` aria-expanded="${on}"`)}${on
      ? `<div class="o-in"><p>${job.card}</p><div class="o-split"><span>${job.deck ? 'Squad mission' : 'Ship fight'} · ${job.location}<br>Dutch joins after</span>${press('found:' + i, 'Set off', 'o-do')}</div></div>` : ''}</article>`
  }).join('')
  const aboard = company(t)
  const stations: [string, string, boolean][] = [
    ['Helm', 'who4', aboard.includes(4)],
    ['Engines', 'face-munoz', hasEngineer(t)],
    ['Sickbay', 'who2', aboard.includes(2)],
    ['Guns', 'who3', aboard.includes(3)],
    ['Armoury', 'who6', aboard.includes(6)],
    ['Signals', 'who9', aboard.includes(9)],
  ]
  const watch = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
    stations.map(([label, face, filled]) => `<div style="text-align:center"><img style="width:100%;aspect-ratio:1.5;object-fit:cover;object-position:50% 24%;${filled ? '' : 'filter:grayscale(1) brightness(.35)'}" src="${art(filled ? face : 'room-hold')}" alt=""><p>${filled ? label : label + ' · Vacant'}</p></div>`).join('') + '</div>'
  const armoury = f.contract && g.roster.members[1].weapon !== 2
    ? ware('', 'Dutch’s armoury', 'Smart sight for Hask', press('fit:sight', cr(kit[2].cost), 'o-buy', g.credits < kit[2].cost)) : ''
  const parts = (n === 1 ? yardBuilds : builds).map(([key, name, effect, cost, scrap]) => {
    const on = !!g.level[key], locked = key === 'shield' && n < 4
    return ware('', name, `${effect}. ${on ? '' : locked ? 'Needs the power cell first.' : scrap ? `Needs ${scrap} salvage.` : ''}`, press('fit:' + key, on ? 'Fitted' : cr(cost), 'o-buy' + (on ? ' on' : ''), on || locked || g.credits < cost || f.scrap < scrap))
  }).join('')
  // Three jobs to pick from is what this page is for, so they're there to start with.
  const jobsOpen = at.open === 'jobs' || at.open === undefined
  // In the yard there's one plate to be had, and it's worth seeing before you go.
  const shipOpen = at.open === 'ship' || n === 1 && !g.level.armor && at.open === undefined
  // One that starts open has to shut on the first press.
  const toggle = (name: string, on: boolean) => 't-open:' + (on && !at.open ? '' : name)
  return shell('founders', stage, `<header class="o-purse"><b>${cr(g.credits)}</b><span>${f.scrap} salvage</span>${press('settings', 'Menu', 'o-ghost')}</header>` +
    (firstLane ? `<div class="o-body"><b>Virilon Beta → Emberley</b><h2>${j.title}</h2><p>${j.why}</p><p>${j.goal}</p>${failed}
      ${press('found:1', 'Fly to Emberley', 'o-do big')}<small>Refuel on arrival · 250 CR</small></div>` : '') +
    (picking ? row(toggle('jobs', jobsOpen), 'Pick a job', String(open.length), jobsOpen, cards) : '') +
    row(toggle('ship', shipOpen), 'Ship', `Hull ${g.hull} of ${maxHull(g)}`, shipOpen, `${watch}${armoury}<p>Fuel ${t.fuel} of ${tank}. ${n < 2 || !hasEngineer(t) ? 'Railgun only' : 'All four weapons work'}. Shields ${n >= 4 ? 2 + g.level.shield : 'offline'}. Sickbay ${n >= 3 ? 'open' : 'empty'}.</p>${n === 1 || hasEngineer(t) ? parts : n ? '<p>Refits need an engineer.</p>' : ''}`) +
    (last ? row('t-open:log', 'Log', '', at.open === 'log', `<p><b>${last.title}.</b> ${last.receipt}</p>`) : ''))
}
