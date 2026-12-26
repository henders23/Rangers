import { arsenal } from './duel/combat.ts'
import { block, strength, volleyTime, heavyTime, type Battle, type Vessel } from './battle.ts'
import { patterns } from './watch.ts'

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
  const e = b.enemies[i], every = Math.round((b.paired ? 0.88 : 1) * volleyTime * (e.model === 'raider' ? 0.8 : 1) * 2) / 2
  const main = arsenal[i % 2 ? 1 : 0].name, heavy = Math.round((b.paired ? 0.88 : 1) * heavyTime * 2) / 2
  // Only the ship Kestrel 9's fighting has time for anything clever.
  const trick = b.watchPlan && !b.flee ? patterns[e.model === 'machine' ? 1 : e.model === 'alien' ? 3 : e.model === 'raider' ? 0 : 2] : undefined
  return [
    { name: main, does: strength(b, e, false) * block + ' damage, about every ' + every + ' seconds' },
    { name: 'Heavy salvo', does: strength(b, e, true) * block + ' damage' + (e.model === 'alien' ? ', straight through shields' : '') + '. Takes ' + heavy + ' seconds to load. Dodge it' },
    ...(trick ? [{ name: trick[0], does: trick[1][0].toUpperCase() + trick[1].slice(1).replace(/(\d+) hull/, (_, n) => Number(n) * block + ' hull') }] : []),
  ]
}
const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const card = (b: Battle, e: Vessel, i: number) => {
  const [kind, who] = about[e.look ?? e.model] ?? ['Unknown', 'Nobody’s got a picture of one.']
  return `<article class="sheeted foe"><div class="plate"><span data-ship="${e.look ?? e.model}"></span></div><h2>${safe(e.name)}</h2><small>${kind}</small><p>${who}</p>
    <dl><div><dt>Hull</dt><dd>${b.flee ? '?' : e.hp * block}</dd></div><div><dt>Shields</dt><dd>${e.shield || 'None'}</dd></div></dl>
    <ul>${guns(b, i).map((g) => `<li><b>${g.name}</b>${g.does}</li>`).join('')}</ul></article>`
}
export function foesPage(b: Battle, title: string, place: string, btn: (action: string, label: string, cls?: string) => string) {
  const mine = b.wing.map((a) => a.name)
  const orders = b.flee ? 'Nothing you’ve got will hurt ' + (b.enemies.length > 1 ? 'them' : 'her') + '. Stay alive for ' + Math.round(b.flee) + ' seconds.'
    : b.captureOnly ? 'Take her alive. Stop her weapons and shields, then board her.'
      : b.enemies.length > 1 ? 'Beat all ' + ['', '', 'two', 'three', 'four', 'five', 'six'][b.enemies.length] + ' of them.' : 'Beat her.'
  return `<main class="aboard foes"><header class="opener"><h1>What’s out there</h1><p>${safe(title)}${place ? ' · ' + safe(place) : ''}</p></header>
    <section class="sheeted sums"><span class="aim">${orders}</span><span>Kestrel 9 · hull <b>${b.hp * block} of ${b.full * block}</b> · shields <b>${b.shield}</b></span>${mine.length ? `<span>With you <b>${mine.map(safe).join(', ')}</b></span>` : ''}</section>
    <section class="cards n${b.enemies.length}">${b.enemies.map((e, i) => card(b, e, i)).join('')}</section>
    <div class="answers">${btn('retreat', 'Withdraw', 'plain')}${btn('b-ready', b.deploying ? 'Who fights who' : 'To the guns', 'go')}</div></main>`
}
