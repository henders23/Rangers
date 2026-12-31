import { counters, interval } from './duel/doctrine.ts'
import { harmOf } from './watch.ts'
import { arsenal, onClock } from './duel/combat.ts'
import { block, pierces, strength, volleyTime, heavyTime, type Battle } from './battle.ts'
import { faction, habits, moves } from './factions.ts'
import { advice, goal } from './aims.ts'
import { lineUp, orders } from './lineup.ts'
import { press, shell, type Art } from './home.ts'
import { portrait } from './pages.ts'
import { kestrel } from './wing.ts'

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
  const e = b.enemies[i], secs = (n: number) => Math.round(onClock((b.star ? 0.65 : b.paired ? 0.88 : 1) * n))
  const main = e.plan?.role === 'Carrier' ? 'Fighters' : arsenal[i % 2 ? 1 : 0].name
  const timing = (heavy: boolean) => interval(e.plan, e.hp/e.max, true, heavy)
  if (b.firstFlight) return [{ name: main, does: 'First shot in ' + Math.ceil(onClock(e.load)) + ' seconds. Hit the reactor to slow it down.' }]
  // Only the ship Kestrel 9's fighting has time for anything clever.
  const tricks = b.watchPlan && b.watchPlan.mode !== 'Story' && !b.flee ? moves[faction(e)] : [], harm = b.watchPlan ? harmOf(b.watchPlan) : 5
  return [
    { name: main, does: strength(b, e, false) * block + ' damage, about every ' + secs(timing(false) * volleyTime * (e.model === 'raider' ? 0.8 : 1)) + ' seconds' },
    { name: e.plan?.role === 'Carrier' ? 'Heavy salvo · Bombers' : 'Heavy salvo', does: strength(b, e, true) * block + ' damage' + (pierces(b, e) ? ', straight through shields' : '') + '. Takes ' + secs(timing(true) * (heavyTime + (b.knacks.includes('slow') ? 2 : 0))) + ' seconds to load. Dodge it' },
    ...tricks.map((m) => { const does = m.text(harm); return { name: m.name, does: does[0].toUpperCase() + does.slice(1) } }),
  ]
}
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const row = (act: string, label: string, note: string, open: boolean, body: string) =>
  `<section class="o-row">${press(act, `<b>${label}</b><span>${note}</span>`, '', false, ` aria-expanded="${open}"`)}${open ? `<div class="o-in">${body}</div>` : ''}</section>`
// Who's out there and who's taking them on, all on one page.
export function foesPage(b: Battle, title: string, place: string, art: Art, { picked, open }: { picked: number; open?: number } = { picked: kestrel }) {
  const how = advice(b), guard = b.aim?.kind === 'guard' ? b.aim : undefined, shown = open ?? b.index
  const several = b.enemies.length > 1
  const stage = `<header class="o-top"><b>${safe(title)}${place ? ' · ' + safe(place) : ''}</b></header>
    <div class="o-aim"><h1>${safe(goal(b, onClock))}</h1>${how ? `<p>${safe(how)}</p>` : ''}${guard ? `<p>${safe(guard.name)} has ${guard.hp * block} hull.</p>` : ''}</div>
    ${lineUp(b, picked)}
    <footer>${press('b-ready', 'To the guns', 'o-do big')}${press('retreat', 'Withdraw', 'o-line')}${several ? `<img src="${art(portrait(0)!)}" alt=""><p>“${safe(orders(b))}”</p>` : ''}</footer>`
  const rows = b.enemies.map((e, i) => {
    const [kind, who] = about[e.look ?? e.model] ?? ['Unknown', 'Nobody’s got a picture of one.']
    return row('b-foe:' + i, safe(e.name), `Hull ${b.flee ? '?' : e.hp * block}`, shown === i, `<p>${kind}. ${e.shield ? e.shield + ' shields' : 'No shields'}. ${who}</p>
      ${e.plan ? `<p><b>${e.plan.role}</b> · ${counters[e.plan.role]}</p>` : ''}
      <ul>${guns(b, i).map((g) => `<li><b>${g.name}</b>${g.does}</li>`).join('')}</ul>${b.watchPlan ? `<p>${habits[faction(e)]}.</p>` : ''}`)
  }).join('')
  return shell('foes', stage, `<header class="o-purse"><b>Hull ${b.hp * block} of ${b.full * block}</b><span>${b.shield ? 'Shields ' + b.shield : 'No shields'}</span></header>${rows}`)
}
