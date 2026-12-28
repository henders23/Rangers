import { engage, hullLeft, installBattery, type Battle } from './battle.ts'
import { maxHull, type Campaign, type Mission } from './campaign.ts'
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
  deck?: 'breakers' | 'triage' | 'haul' | 'powder'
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
    why: 'The station hospital is sealing itself off. Its surgeon, Teller, refuses to leave while one patient is still inside. We have an empty infirmary and nobody to run it.',
    goal: 'Get past the ward drones. Carry the last patient from the gold marker to the airlock.',
    reward: 0, receipt: 'Teller joins the squad and opens sickbay. The last patient is safe.',
  },
  {
    title: 'Spare Parts', location: 'Derelict hauler', picture: 'scene-frigate', deck: 'haul',
    why: 'Our shield generator needs a power cell. A distress call from a wreck leads to Grist, the Synth medic that saved Hask. The Synths rebuilt the medic as a gunner. Hask wants to bring Grist home with the cell.',
    goal: 'Recover the power cell at the gold marker and carry it back to the airlock. Avoid the live conduits.',
    reward: 0, receipt: 'Grist joins the squad. Munoz brings two shield cells online and recovers one spare part.',
  },
  {
    title: 'Freighter escort', location: 'Outbound lane', picture: 'world-reach', contract: 'escort',
    why: 'A civilian skipper needs cover on the run to the Reach. Dutch is riding shotgun on the freighter and wants a permanent berth.',
    goal: 'Protect the freighter from one raider. Use Cover to intercept fire.',
    reward: 350, receipt: 'The freighter docks safely. Dutch signs on. +350 CR.',
  },
  {
    title: 'Loose Charges', location: 'Magazine', picture: 'crew-dutch', deck: 'powder', contract: 'charges',
    why: 'Dutch needs help getting stolen explosives back before the thieves can sell them. She offers to outfit Hask as part of the deal.',
    goal: 'Bring the explosives back to the airlock. Expect armed guards and reinforcements.',
    reward: 250, receipt: 'Dutch signs on and fits a smart sight to Hask’s rifle. +250 CR.',
  },
  {
    title: 'Supply depot', location: 'Raider depot', picture: 'scene-frigate', contract: 'depot',
    why: 'The dockmaster wants the raiders driven out. Dutch has the codes to their depot, but two ships guard the approach.',
    goal: 'Defeat both ships. This is the most dangerous contract.',
    reward: 500, receipt: 'Dutch signs on with two spare parts from the depot. +500 CR.',
  },
  {
    title: 'One life sign', location: 'The Shattered Reach', picture: 'yard-juno',
    why: 'Juno has isolated a distress pulse from a crashed raider. A raider patrol is jamming the channel. There’s one survivor and nobody else is turning back.',
    goal: 'Run the blockade or knock out the patrol ship. Keep the engines online. Hask and Teller will go down with Brack.',
    reward: 0, receipt: 'We broke the blockade and brought the survivor back to Kestrel 9.',
  },
]
export function options(f: Founding) {
  if (f.stage === 3 && !f.care || f.stage === 6) return []
  if (f.stage === 5) return [7]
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
      tactical.units.splice(4)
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
    g.hull = maxHull(g)
    f.scrap += 2
  }
  if (index === 0) ink(g, 'yard-launch', 'Somewhere to Sleep', j.receipt)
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
  f.stage++
  signOn(g)
  if (f.stage === 3) g.roster.slots.push(2)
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

export function foundingPage(g: Campaign, art: (key: string) => string) {
  const t = g.tale!, f = t.founding!, n = f.stage
  const button = (id: string, label: string, disabled = false) =>
    `<button data-act="${id}" ${disabled ? 'disabled' : ''}>${label}</button>`
  const buying = n >= 2
  const crew = boarders(t).map(id => {
    const m = g.roster.members[id]
    return `<div><img src="${art(portrait(id)!)}" alt=""><span><b>${profiles[id].name}</b> · ${profiles[id].role}
      ${buying ? '<br>' + (m.gear ? 'Plating fitted' : button('fit:plate-' + id, 'Plating · +3 HP · ' + kit[1].cost + ' CR', g.credits < kit[1].cost)) : ''}</span></div>`
  }).join('')
  const buildsList = (n === 1 ? yardBuilds : builds).map(([key, name, effect, cost, parts]) =>
    g.level[key] ? `<p>✓ ${name} · ${effect}</p>` : button('fit:' + key, `${name} · ${effect}<br>${cost} CR · ${parts} salvage${key === 'shield' && n < 4 ? ' · Needs power cell' : ''}`,
      g.credits < cost || f.scrap < parts || key === 'shield' && n < 4)).join('')
  const choices = options(f).map(i => {
    const j = jobs[i]
    return `<article><h3>${j.title} · ${j.location}</h3><p>${j.why}</p><p><b>Orders</b> · ${j.goal}</p>
      <p><b>Payoff</b> · ${['Ship, pilot, engineer and fuel', '250 CR, full battery, repairs, fuel and 2 salvage', 'Teller and sickbay', 'Grist, shields and 1 salvage', '350 CR and Dutch', '250 CR, Dutch and a smart sight for Hask', '500 CR, Dutch and 2 salvage', 'Reach the survivor · No bounty'][i]}</p>
      <button class="lead" data-act="found:${i}">${j.deck ? 'Deploy squad' : 'Take the helm'} →</button></article>`
  }).join('')
  const decision = n === 3 && !f.care ? `<article><h3>One hold left</h3><p>Teller has stabilised the patient. The families still on the dock can wait for the next shuttle, or we can leave our paying freight behind and take them now.</p>
    ${button('fit:patients','Take the families · Plating for Teller')}${button('fit:cargo','Carry freight · 150 CR')}</article>` : ''
  const call = n === 6 ? `<article><h3>An unsigned contract</h3><p>Moth, the raider Hask disarmed, took the ninth bunk. Now Juno has found an unsigned listing for a dead convoy in the Shattered Reach.</p>
    <p>The buyer will pay 1,000 CR for a sealed black box. Finish fitting out first. The local dock buys spare salvage for 50 CR each.</p>
    <button class="lead" data-act="fit:call">Sell spares for ${50*f.scrap} CR and read the listing →</button></article>` : ''
  const last = n === 6 ? jobs[7] : jobs.find(j => j.contract === f.contract && !!j.contract) ?? jobs[n - 1]
  return `<main class="aboard station"><div class="dispatch founders">
    <header><h1>The First Coyotes</h1><b>Day ${g.day} · ${g.credits} CR · ${f.scrap} salvage</b>${button('settings','Settings')}</header>
    <div class="sheets"><div class="spreadDesk"><section>
      <img class="yard" src="${art((n === 6 ? 'hand4' : n === 4 ? 'world-reach' : n === 5 ? 'yard-juno' : jobs[n]?.picture) ?? 'bridge')}" alt="">
      <h2>${n === 6 ? 'Ready for the Reach' : 'Job ' + (n+1) + ' of 6' + (n === 4 ? ' · An honest living · Choose one' : '')}</h2>
      ${last ? '<p><b>' + (n === 6 ? 'Rescue' : 'Last job') + '</b> · ' + last.receipt + '</p>' : ''}
      ${n === 4 ? '<p>Dutch, a demolition specialist, has three leads. Pick one. She’ll sign on after the job.</p>' : ''}
      ${f.failed ? '<p><b>Job unfinished</b> · Your crew and supplies are safe. Try again.</p>' : ''}
      ${decision}${choices}${call}
    </section><aside>
      <h2>Kestrel 9 · ${n === 0 ? 'Clamped in the yard' : n === 2 || n === 3 ? 'At the station' : 'Under way'}</h2>
      <article><b>Hull ${g.hull}/${maxHull(g)} · Fuel ${t.fuel}/${tank}</b>
      <p>${n < 2 ? 'Railgun only' : 'Railgun · Flak · Missiles · Ion'}<br>Shields ${n >= 4 ? 2 + g.level.shield : 'offline'} · Sickbay ${n >= 3 ? 'open' : 'empty'}</p>
      ${n ? '<p>Sira · Pilot &nbsp; / &nbsp; Munoz · Engineer</p>' : ''}
      ${n >= 5 ? '<p>Juno · Signals</p>' : ''}</article>
      <h2>Boarding team · ${complementOf(t)} crew total</h2><article class="foundersCrew">${crew}</article>
      ${n >= 1 ? '<h2>Workshop</h2><article>' + buildsList + '</article>' : ''}
    </aside></div></div></div></main>`
}
