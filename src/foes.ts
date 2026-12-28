import { harmOf } from './watch.ts'
import { knackNames } from './hands.ts'
import { arsenal, onClock } from './duel/combat.ts'
import { block, pierces, strength, volleyTime, heavyTime, type Battle, type Vessel } from './battle.ts'
import { faction, habits, moves } from './factions.ts'
import { advice, goal, wanted } from './aims.ts'

// Who's out there, before anybody fires. Everything on the card is worked out from the ship you're
// about to fight, so it can't say one thing and do another.
const about: Record<string, [kind: string, who: string]> = {
  'krell-ironclad': ['Krell · Ironclad', 'Old, slow and proud of it. They’d rather lose the ship than turn round.'],
  'krell-blood-fang': ['Krell · Blood Fang', 'A raiding ship. Comes in close and shouts.'],
  'krell-dread-fortress': ['Krell · Dread Fortress', 'Somebody’s ancestral home, with guns.'],
  'synth-hauler': ['Synth · Capital Hauler', 'A freighter that’s been told it’s a warship.'],
  'synth-salvager': ['Synth · Salvager', 'Takes ships apart. Doesn’t check whether anybody’s using them.'],
  'synth-harrower': ['Synth · Harrower', 'Built for one thing. It’s this.'],
  'directorate-picket': ['Directorate · Picket Destroyer', 'Fast, new and paid for by somebody else.'],
  'directorate-cruiser': ['Directorate · Fleet Cruiser', 'What they send when the pickets haven’t come back.'],
  'defence-satellite': ['Defence Satellite', 'Nobody aboard. It can’t be frightened, and it can’t follow you.'],
  'architect-scout': ['Black glass · Scout', 'No lights and no radio. Nobody’s seen the crew.'],
  'architect-reaper': ['Black glass · Reaper', 'It was at Redline-9. So were four hundred people.'],
  'harvester-pylon': ['The Harvester · Shield Pylon', 'One of the legs it’s standing on.'],
  'harvester-core': ['The Harvester', 'The thing that’s been making it quiet.'],
  raider: ['Raider', 'Two brothers and a loan.'],
  machine: ['Synth · Warden', 'Follows its orders. Mends quickly.'],
  alien: ['Krell · Lance', 'Thin, quick and bad-tempered.'],
}
export type Gun = { name: string; does: string }
export function guns(b: Battle, i: number): Gun[] {
  const e = b.enemies[i], secs = (n: number) => Math.round(onClock((b.paired ? 0.88 : 1) * n))
  const main = arsenal[i % 2 ? 1 : 0].name
  if (b.firstFlight) return [{ name: main, does: 'First shot in ' + Math.ceil(onClock(e.load)) + ' seconds. Hit the reactor to slow it down.' }]
  // Only the ship Kestrel 9's fighting has time for anything clever.
  const tricks = b.watchPlan && b.watchPlan.mode !== 'Story' && !b.flee ? moves[faction(e)] : [], harm = b.watchPlan ? harmOf(b.watchPlan) : 5
  return [
    { name: main, does: strength(b, e, false) * block + ' damage, about every ' + secs(volleyTime * (e.model === 'raider' ? 0.8 : 1)) + ' seconds' },
    { name: 'Heavy salvo', does: strength(b, e, true) * block + ' damage' + (pierces(b, e) ? ', straight through shields' : '') + '. Takes ' + secs(heavyTime + (b.knacks.includes('slow') ? 2 : 0)) + ' seconds to load. Dodge it' },
    ...tricks.map((m) => { const does = m.text(harm); return { name: m.name, does: does[0].toUpperCase() + does.slice(1) } }),
  ]
}
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const card = (b: Battle, e: Vessel, i: number) => {
  const [kind, who] = about[e.look ?? e.model] ?? ['Unknown', 'Nobody’s got a picture of one.']
  return `<article class="sheeted foe${wanted(b, i) ? ' wanted' : ''}"><div class="plate"><span data-ship="${e.look ?? e.model}"></span></div><h2>${safe(e.name)}</h2><small>${kind}${wanted(b, i) ? ' · <b class="want">The one we want</b>' : ''}</small><p>${who}</p>
    <dl><div><dt>Hull</dt><dd>${b.flee ? '?' : e.hp * block}</dd></div><div><dt>Shields</dt><dd>${e.shield || 'None'}</dd></div></dl>
    <ul>${guns(b, i).map((g) => `<li><b>${g.name}</b>${g.does}</li>`).join('')}</ul>${b.watchPlan ? `<p class="habit">${habits[faction(e)]}.</p>` : ''}</article>`
}
export function foesPage(b: Battle, title: string, place: string, btn: (action: string, label: string, cls?: string) => string) {
  const mine = b.wing.map((a) => a.name)
  const orders = goal(b, onClock), how = advice(b), g = b.aim?.kind === 'guard' ? b.aim : undefined
  return `<main class="aboard foes"><header class="opener"><h1>What’s out there</h1><p>${safe(title)}${place ? ' · ' + safe(place) : ''}</p></header>
    <section class="sheeted sums"><span class="aim">${safe(orders)}</span><span>Kestrel 9 · hull <b>${b.hp * block} of ${b.full * block}</b> · shields <b>${b.shield}</b></span>${mine.length ? `<span>With you <b>${mine.map(safe).join(', ')}</b></span>` : ''}${b.knacks.length ? `<span>Your crew know <b>${knackNames(b.knacks).join(', ')}</b></span>` : ''}${g ? `<span>${safe(g.name)} · hull <b>${g.hp * block}</b></span>` : ''}${how ? `<p>${safe(how)}</p>` : ''}</section>
    <section class="cards n${b.enemies.length}">${b.enemies.map((e, i) => card(b, e, i)).join('')}</section>
    <div class="answers">${btn('retreat', 'Withdraw', 'plain')}${btn('b-ready', b.deploying ? 'Who fights who' : 'To the guns', 'go')}</div></main>`
}
