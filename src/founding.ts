import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, restoreHull, type Campaign, type Mission } from './campaign.ts'
import { cr, press, row, shell, shut, start, ware, type Art, type Place } from './home.ts'
import { join } from './wing.ts'
import { ink, dispatchWatch, type Mode } from './watch.ts'
import { boarders, complementOf, newTale, signOn, type Founding } from './tale.ts'
import { strike, updateSight, type Tactical } from './tactics.ts'
import { equip, kit, profiles, settleSquad } from './roster.ts'
import { tank } from './voyage.ts'
import { portrait } from './pages.ts'

export function newFounding(seed: number, mode: Mode) {
  const g = newTale(seed, mode)
  const t = g.tale!
  t.founding = { stage: 0, scrap: 0, care: '', contract: '', failed: false }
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
const jobs: Job[] = [
  {
    title: 'Somewhere to Sleep', location: 'Breaker’s yard', picture: 'yard-claim', deck: 'breakers',
    why: 'Brack pulled Hask from an enemy trench on Virilon Beta. They’ve found a way off the planet. They’re taking Kestrel 9 from the breakers before the cutting crews arrive at dawn.',
    goal: 'Reconnect both gold relays. Sira can fly her out if Munoz gets power to the engines. Watch for security drones.',
    reward: 0, receipt: 'Kestrel 9 is flying. Sira takes the helm and Munoz signs on as engineer. +2 fuel.',
  },
  {
    title: 'Running on Fumes', location: 'Refuelling lane', picture: 'yard-launch',
    why: 'Sira has enough fuel for one run. A raider is holding the filling station to ransom. The dockmaster will pay us to break through.',
    goal: 'Reach the station or destroy the raider. One railgun, no shields. Hit the raider’s reactor to get clear faster.',
    reward: 250, receipt: 'The station refuels us and repairs the hull. Munoz gets flak, missiles and ion fire working and salvages two parts. The dockmaster pays 250 CR.',
  },
  {
    title: 'The Surgeon', location: 'Quarantine wing', picture: 'room-ward', deck: 'triage',
    why: 'Teller saved Brack’s life. Now her hospital is sealing itself off, and she won’t leave while one patient is still inside. Brack is back on his feet, and he and Hask are going in.',
    goal: 'Get past the ward drones. Carry the last patient from the gold marker to the airlock.',
    reward: 0, receipt: 'Teller joins the squad and opens sickbay. The last patient is safe.',
  },
  {
    title: 'Spare Parts', location: 'Derelict hauler', picture: 'scene-frigate', deck: 'haul',
    why: 'The distress call is from Grist, the Synth medic that saved Hask on Virilon Beta. The Synths have rebuilt it as a gunner and left it on a wreck. The wreck also has the power cell our shields need.',
    goal: 'Recover the power cell at the gold marker and carry it back to the airlock. Avoid the live conduits.',
    reward: 0, receipt: 'Grist joins the squad. Munoz brings two shield cells online and recovers one spare part.',
  },
  {
    title: 'Freighter escort', location: 'Outbound lane', picture: 'world-reach', contract: 'escort',
    why: 'A civilian skipper needs cover on the run to the Reach. Dutch is riding shotgun on the freighter and wants a permanent berth.',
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
]
const dock = 8
export function options(f: Founding) {
  if (f.stage === 3 && !f.care || f.stage === 6) return []
  if (f.stage === 5) return [7]
  if (f.stage === 2 && !f.dock) return [dock]
  return f.stage === 4 ? [4, 5, 6] : [f.stage]
}
export function launch(g: Campaign, index: number) {
  const f = g.tale!.founding!
  if (!options(f).includes(index)) return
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
      tactical.units = tactical.units.filter((u, i) => i < 4 || index === dock && u.inbound && u.pos === tactical.units.find((v) => v.inbound)!.pos)
      if (index === dock) tactical.units[4].name = 'Dock patrol II'
      tactical.wave = 0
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
  if (!options(f).includes(index)) return
  f.failed = !won
  if (!won) return
  const j = jobs[index]
  if (tactical) settleSquad(g, tactical, true)
  g.day++
  // Wait out the recovery period before taking another small-team job.
  for (const m of g.roster.members) if (m.hired) g.day = Math.max(g.day, m.returns)
  g.credits += j.reward
  if (index === 0) t.fuel += 2
  if (index === 1) {
    t.fuel = tank
    restoreHull(g, maxHull(g) - g.hull)
    f.scrap += 2
  }
  if (index === 0) ink(g, 'yard-launch', 'Somewhere to Sleep', j.receipt)
  if (index === dock) ink(g, 'yard-carried', 'Get Brack Back', 'Brack was arrested on Emberley. Hask went in alone, carried him out and missed his ship home.')
  if (index === 3) {
    f.scrap++
    ink(g, 'yard-grist', 'A familiar voice', 'Grist saved Hask at Virilon Beta. Today Hask brought Grist back from a wreck.')
  }
  if ((index === 7 || j.contract) && battle) g.hull = Math.max(60, hullLeft(battle))
  if (j.contract) {
    f.contract = j.contract
    if (index === 5) equip(g, 1, 2, 'weapon', 0)
    if (index === 6) f.scrap += 2
  }
  if (index === dock) f.dock = true
  else f.stage++
  signOn(g)
  if (index === 2) g.roster.slots.push(2)
  if (f.stage === 4) t.fourth = 3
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

// The breakers still have a plate that fits. At the station Munoz needs salvage.
const yardBuilds = [['armor', 'Hull plating', '+30 hull', 100, 0]] as const
const builds = [
  ['armor', 'Hull plating', '+30 hull', 150, 1],
  ['guns', 'Rail accelerator', '15% faster charge', 250, 2],
  ['shield', 'Shield matrix', '+1 shield', 300, 2],
] as const
export function dockOrder(g: Campaign, arg: string) {
  const t = g.tale!, f = t.founding!
  if (f.stage === 3 && !f.care && (arg === 'patients' || arg === 'cargo')) {
    f.care = arg
    if (arg === 'patients') equip(g, 2, 1, 'gear', 0)
    else g.credits += 150
    ink(g, 'room-ward', 'The Surgeon', arg === 'patients'
      ? 'Teller opened sickbay. We took the families instead of the freight. The ward sent plating for her coat.'
      : 'Teller opened sickbay. We took the freight for 150 CR. The families waited for the next shuttle.')
    g.log.unshift(arg === 'patients' ? 'We gave the evacuees our cargo space. Teller received plating from the ward.' : 'We carried the freight for 150 CR. The evacuees waited for a shuttle.')
  }
  if (f.stage < 1) return
  for (const [key, name, , cost, parts] of f.stage === 1 ? yardBuilds : builds) {
    if (arg !== key || g.level[key] || g.credits < cost || f.scrap < parts || key === 'shield' && f.stage < 4) continue
    g.level[key]++
    if (key === 'armor') g.hull += 30
    g.credits -= cost
    f.scrap -= parts
    g.log.unshift('Munoz installed ' + name + '.')
  }
  if (f.stage >= 2 && arg.startsWith('plate-')) equip(g, Number(arg.slice(6)), 1)
  if (arg === 'call' && f.stage === 6) {
    g.credits += 50 * f.scrap
    g.log.unshift('Juno found an unsigned contract on the public board. Sold spare parts for ' + 50 * f.scrap + ' CR.')
    delete t.founding
  }
}

const payoff = ['Ship, pilot, engineer and fuel', '250 CR, full battery, repairs, fuel and 2 salvage', 'Teller and sickbay', 'Grist, shields and 1 salvage', '350 CR', '250 CR', '500 CR and 2 salvage', 'No bounty', 'Brack back']
// The first days, on the same screen as the rest: what's next on the left, and what there is to work with on the right.
export function foundingPage(g: Campaign, art: Art, at: Place = start()) {
  const t = g.tale!, f = t.founding!, n = f.stage, buying = n >= 2, crew = boarders(t), open = options(f), picking = open.length > 1
  const last = n === 6 ? jobs[7] : jobs.find((j) => j.contract === f.contract && !!j.contract) ?? jobs[n === 2 && f.dock ? dock : n - 1]
  const failed = f.failed ? '<p class="o-warn">You didn’t finish the job. Your crew and supplies are safe. Try again.</p>' : ''
  const words = (title: string, text: string, buttons = '') => `<div class="o-words"><h1>${title}</h1>${text}${failed}${buttons ? `<div class="o-go">${buttons}</div>` : ''}</div>`
  const j = jobs[open[0]]
  const lead = n === 3 && !f.care
    ? words('One hold left', '<p>Teller has stabilised the patient. The families still on the dock can wait for the next shuttle, or we can leave our paying freight behind and take them now.</p>',
        press('fit:patients', 'Take the families · Plating for Teller', 'o-do') + press('fit:cargo', 'Carry freight · 150 CR', 'o-line'))
    : n === 6 ? words('An unsigned contract', '<p>Moth, the raider Hask disarmed, took the ninth bunk. Now Juno has found an unsigned listing for a dead convoy in the Shattered Reach. The buyer will pay 1,000 CR for a sealed black box.</p><p>Finish fitting out first. The local dock buys spare salvage for 50 CR each.</p>',
        press('fit:call', `Sell spares for ${50 * f.scrap} CR and read the listing`, 'o-do'))
    : picking ? words('Dutch has three leads', '<p>Pick one. She’ll sign on after the job.</p>')
    : words(j.title, `<p>${j.why}</p><p><b>Your job.</b> ${j.goal}</p>`, press('found:' + open[0], j.deck ? 'Deploy squad' : 'Take the helm', 'o-do big') + `<b>${payoff[open[0]]}</b>`)
  const picture = n === 6 ? 'hand4' : picking ? 'crew-dutch' : n === 5 ? 'yard-juno' : n === 3 && !f.care ? 'room-ward' : j.picture
  const strip = `<section class="o-crew" aria-label="Crew"><p>${buying ? 'Tap somebody for their kit. ' : ''}${complementOf(t)} crew total.</p><div>${crew.map((id) =>
    press('t-lock:' + id, `<img src="${art(portrait(id)!)}" alt="">`, at.who === id ? 'on' : '', false, ` aria-label="${profiles[id].name}" title="${profiles[id].name}"`)).join('')}</div></section>`
  const stage = `<header class="o-top"><b>Kestrel 9 · Day ${g.day}</b></header><img class="o-full" src="${art(picture)}" alt=""><div class="o-shade"></div>${lead}${strip}`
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
    (picking ? row(toggle('jobs', jobsOpen), 'Pick a job', String(open.length), jobsOpen, cards) : '') +
    row(toggle('ship', shipOpen), 'Ship', `Hull ${g.hull} of ${maxHull(g)}`, shipOpen, `<p>Fuel ${t.fuel} of ${tank}. ${n < 2 ? 'Railgun only' : 'All four weapons work'}. Shields ${n >= 4 ? 2 + g.level.shield : 'offline'}. Sickbay ${n >= 3 ? 'open' : 'empty'}.</p>${n ? parts : ''}`) +
    (last ? row('t-open:log', 'Log', '', at.open === 'log', `<p><b>${last.title}.</b> ${last.receipt}</p>`) : ''))
}
