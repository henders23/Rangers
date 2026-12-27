import { maxHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { chapters } from './missions.ts'
import { kit, profiles } from './roster.ts'
import { briefs, caller } from './briefs.ts'
import { berthCost, canSail, effects, jobs, payFor, sideJob, top, type Tale } from './tale.ts'
import { adrift, cost, courses, free, goal, jobPlace, lost, mendPrice, nearestFuel, nearestWork, partPrice, port, priceOf, risky, tank, towPrice, workAt, type Course, type Flight } from './voyage.ts'

// The chart: the planets, the lanes between them, and what there is to do at each one.
export type World = {
  name: string
  // Where it is on a chart much bigger than the screen, and how wide it's drawn.
  x: number
  y: number
  size: number
  // Who lives there, and what it's like.
  folk: string
  about: string
  // A picture of the place itself, if there is one.
  art?: string
  // The mission it first turns up for. Without one, it was always there.
  from?: number
}
export const wide = 2960, high = 1760
export const worlds: Record<string, World> = {
  reach: { name: 'The Shattered Reach', x: 310, y: 270, size: 180, art: 'debris', folk: 'Nobody', about: 'Half a planet and a lot of loose rock. Convoys cut through it to save a day, and some of them are still there.' },
  emberley: { name: 'Emberley', x: 730, y: 215, size: 130, folk: 'Six hundred miners', about: 'Copper mines, mostly shut. The last shift still goes down every morning.' },
  virilon: { name: 'Virilon Beta', x: 1090, y: 370, size: 160, art: 'wrecks', folk: 'Directorate shipbreakers', about: 'Old warships come here to be taken apart. Kestrel 9 was meant to be one of them.' },
  foxglove: { name: 'Foxglove', x: 1500, y: 210, size: 175, folk: 'Forty thousand farmers', about: 'It’s all one flower. They sell the seed for medicine and don’t take sides.' },
  lane: { name: 'The Courier Lane', x: 1850, y: 430, size: 165, folk: 'The Synth-Collective', about: 'Everything the Synths post goes through here. A good deal of it is guns.' },
  tollgate: { name: 'Tollgate', x: 2230, y: 220, size: 190, folk: 'Collective clerks', about: 'Records, permits and a very long queue. The fuel’s sold at window nine.' },
  forge: { name: 'The Star-Forge', x: 2660, y: 350, size: 165, from: 7, art: 'forgewindow', folk: 'The Synth-Collective', about: 'A shipyard built round a dying star. Nobody told the night shift it was dying.' },
  ring: { name: 'Castigon Ring', x: 250, y: 740, size: 165, folk: 'Two million Directorate citizens', about: 'A city built round the middle of a planet. Good tailors, if you want something thicker than a coat.' },
  tannery: { name: 'Tannery', x: 660, y: 640, size: 125, folk: 'Breakers and their families', about: 'The dock here strips whatever’s towed in. They don’t ask whose it was.' },
  lowtide: { name: 'Low Tide', x: 980, y: 820, size: 150, folk: 'Tanker crews', about: 'An ocean with a refuelling mast sticking out of it. The mast sways.' },
  halfway: { name: 'Halfway', x: 1360, y: 760, size: 195, art: 'halfway', folk: 'Nine thousand, from everywhere', about: 'The neutral port. It’s halfway between everybody, and it’s where the fuel’s cheapest.' },
  verdigris: { name: 'Verdigris', x: 1740, y: 830, size: 135, folk: 'Nobody', about: 'Green from pole to pole, and all of it’s rust. Good for hiding behind.' },
  anchor: { name: 'Anchor-Point', x: 2130, y: 700, size: 130, art: 'anchor', folk: 'Two navies, watching each other', about: 'A bare rock on the border. The Directorate and the Krell have both planted a flag on it.' },
  greave: { name: 'Greave', x: 2570, y: 790, size: 155, folk: 'Prison crews', about: 'The Directorate sends its prisoners here to mend ships. The work’s good and the price is better.' },
  stagnes: { name: 'Saint Agnes', x: 400, y: 1130, size: 185, folk: 'Nuns, mostly', about: 'Hospital ships and chapel ships orbit here when they’ve nowhere else to go.' },
  palisade: { name: 'Palisade', x: 860, y: 1230, size: 180, folk: 'Krell, fewer than there were', about: 'Hask’s home. It was shelled in the war. The armourers were underground at the time.' },
  redline: { name: 'Redline-9', x: 1240, y: 1190, size: 150, art: 'graves', folk: 'Nobody now', about: 'Ten thousand people died here in an afternoon. The wrecks haven’t been cleared, and nor have the mines.' },
  ochre: { name: 'Ochre', x: 1590, y: 1220, size: 140, folk: 'A post office', about: 'Dust, a mast and a sorting shed. The mail ships used to stop here.' },
  ridge: { name: 'The Ridge', x: 1970, y: 1130, size: 150, art: 'post40', folk: 'Listening posts', about: 'Ice, and a line of radio huts for hearing the other side coming. Most of them have gone quiet.' },
  marrow: { name: 'Marrow', x: 2360, y: 1200, size: 145, folk: 'Ice cutters', about: 'They cut the ice, melt it and sell it as fuel. It’s the last pump before Krell space.' },
  drift: { name: 'The Citadel-Drift', x: 2740, y: 1240, size: 175, art: 'citadel', folk: 'The Krell clans', about: 'A dozen fortresses, tied together and going round in a circle. Krell armour’s cheap if you can carry it.' },
  mudlark: { name: 'Mudlark', x: 330, y: 1530, size: 145, folk: 'Raiders, off duty', about: 'Where the raiders spend it. They don’t shoot here, because it’s where they live.' },
  sump: { name: 'The Sump', x: 1010, y: 1560, size: 170, folk: 'Krell regiments', about: 'A swamp with a training ground in it. They fight each other when there’s nobody else.' },
  dunmore: { name: 'Dunmore', x: 1480, y: 1540, size: 145, folk: 'Retired gunners', about: 'An old Directorate proving ground. Half of it’s for sale and the other half’s still live.' },
  coldharbour: { name: 'Cold Harbour', x: 1960, y: 1540, size: 160, folk: 'Four families and a dry dock', about: 'An honest yard, a long way from anybody who’d buy it. They mend hulls for less.' },
  heart: { name: 'The Harvester', x: 2350, y: 1570, size: 200, from: 10, folk: 'Whatever made it', about: 'A black ship the size of a moon. It wasn’t there yesterday. Every fleet you talked round is parked outside.' },
}
export const routes = 'reach-emberley emberley-virilon virilon-foxglove foxglove-lane lane-tollgate tollgate-forge reach-ring reach-tannery emberley-tannery ring-tannery tannery-lowtide lowtide-virilon lowtide-halfway virilon-halfway halfway-lane halfway-verdigris verdigris-lane lane-anchor anchor-tollgate anchor-greave forge-greave ring-stagnes tannery-stagnes stagnes-palisade lowtide-palisade palisade-redline redline-halfway redline-ochre ochre-verdigris ochre-ridge ridge-verdigris ridge-anchor ridge-marrow marrow-greave marrow-drift drift-greave stagnes-mudlark mudlark-sump sump-palisade sump-dunmore redline-dunmore dunmore-ochre dunmore-coldharbour coldharbour-ridge coldharbour-marrow drift-heart marrow-heart coldharbour-heart'
  .split(' ').map((pair) => pair.split('-') as [string, string])
// Somewhere the story hasn't got to yet isn't drawn.
export const drawn = (t: Tale) => Object.keys(worlds).filter((id) => (worlds[id].from ?? 0) <= Math.max(t.mission, ahead(t)))
// Where each story mission happens, and each side job. A new one needs a line here.
export const missionAt: Record<number, string> = { 1: 'reach', 2: 'redline', 3: 'ridge', 4: 'halfway', 5: 'lane', 6: 'anchor', 7: 'forge', 8: 'ring', 9: 'drift', 10: 'heart', 11: 'heart', 12: 'heart' }
export const jobAt: Record<string, string> = {
  'tale-scrap': 'tannery', 'tale-ward': 'stagnes', 'tale-toll': 'halfway', 'tale-notice': 'halfway', 'tale-haul': 'halfway',
  'tale-letters': 'ochre', 'tale-safe': 'redline', 'tale-claim': 'redline', 'tale-vow': 'palisade', 'tale-ring': 'sump',
  'tale-hush': 'lane', 'tale-water': 'halfway', 'tale-kit': 'coldharbour',
  'tale-brig': 'greave', 'tale-fine': 'halfway', 'tale-forty': 'mudlark', 'tale-chapel': 'stagnes',
  'tale-stock': 'tollgate', 'tale-repo': 'lane', 'tale-first': 'dunmore', 'tale-loader': 'foxglove',
  'tale-ash': 'halfway', 'tale-bread': 'halfway', 'tale-call': 'marrow',
  'tale-shift': 'forge', 'tale-pilgrims': 'forge', 'tale-form': 'tollgate',
  'tale-lift': 'ring', 'tale-lamps': 'ring', 'tale-mum': 'ring',
  'tale-fuel': 'mudlark', 'tale-strays': 'drift', 'tale-seal': 'anchor',
  'tale-nose': 'virilon', 'tale-cattle': 'anchor', 'tale-beer': 'ring',
}
// The next piece of the story, or the one you're in the middle of.
export const ahead = (t: Tale) => t.step === 'home' ? (canSail(t) ? t.mission + 1 : 0) : t.mission

type Tools = {
  btn: (action: string, label: string, cls?: string, disabled?: boolean) => string
  image: (name: string, cls?: string) => string
  mug: (id: number | string) => string
  price: (n: number) => string
  trick: (id: string) => string
  // What the first tab's called, for going back to the middle of a mission.
  home: string
}
const key = (a: string, b: string) => [a, b].sort().join('-')
// Lanes stop short of the planets at each end.
function edge(a: string, b: string) {
  const p = worlds[a], q = worlds[b], dx = q.x - p.x, dy = q.y - p.y, cut = (p.size / 2 + 12) / Math.hypot(dx, dy)
  return [p.x + dx * cut, p.y + dy * cut].map(Math.round)
}
// Where she's drawn when she's parked: just off the planet, clear of its name.
export const berth = (id: string) => [worlds[id].x - worlds[id].size / 2 - 46, worlds[id].y]
export const gauge = (fuel: number) => `<span class="cells12" role="img" aria-label="${fuel} of ${tank} fuel">${Array.from({ length: tank }, (_, i) => `<i class="${i < fuel ? 'on' : ''}"></i>`).join('')}</span>`

// The whole chart. helm.ts moves it about.
export function starmap(g: Campaign, flight: Flight | undefined, { btn, image }: Tools) {
  const t = g.tale!, known = drawn(t), here = flight ? flight.way[0] : t.at
  const open = routes.filter((pair) => pair.every((id) => known.includes(id)))
  const lit = (a: string, b: string) => !!flight?.way.some((id, i) => i && key(id, flight.way[i - 1]) === key(a, b))
  const lines = open.map(([a, b]) => {
    const [x1, y1] = edge(a, b), [x2, y2] = edge(b, a)
    return `<line data-lane="${key(a, b)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${risky(t, a, b) ? 'bad' : ''}${lit(a, b) ? ' lit' : ''}"/>`
  }).join('')
  const warnings = open.filter(([a, b]) => risky(t, a, b)).map(([a, b]) => {
    const p = edge(a, b), q = edge(b, a)
    return `<span class="warn" data-between="${a} ${b}" title="Raiders on this lane" style="left:${(p[0] + q[0]) / 2}px;top:${(p[1] + q[1]) / 2}px"><b>!</b></span>`
  }).join('')
  const pinned = jobs(g).find(j => j.id === t.tracked)
  const track = pinned ? jobPlace(t,pinned.id) : goal(t)
  const planets = known.map((id) => {
    const w = worlds[id], sides = workAt(g, id), story = goal(t) === id, way = free(t) && id !== t.at ? courses(t, id)[0] : undefined
    const what = [story ? 'story mission' : '', sides.length ? (sides.length > 1 ? sides.length + ' side missions' : 'side mission') : '', port(t, id)?.sells].filter(Boolean).join(', ')
    return `<button type="button" class="planet${id === track ? ' tracked' : ''}${story ? ' tale' : sides.length ? ' side' : ''}${lost(t, id) ? ' ruined' : ''}" data-act="t-world:${id}" data-way="${way?.way.join(' ') ?? ''}" aria-label="${w.name}${what ? ': ' + what : ''}" style="left:${w.x}px;top:${w.y}px;--w:${w.size}px">
      ${image('world-' + id)}${story || sides.length ? `<span class="flags">${id === track ? '<i class="pin">Tracked</i>' : ''}${story ? '<i class="tale">Story mission</i>' : ''}${sides.length ? `<i class="side">${sides.length > 1 ? sides.length + ' side missions' : 'Side mission'}</i>` : ''}</span>` : ''}
      <span class="tags"><b>${w.name}</b>${port(t, id) ? `<small>${port(t, id)!.sells}</small>` : ''}${way ? `<em>${cost(way)} fuel${way.risk ? ' · raiders' : ''}</em>` : ''}</span></button>`
  }).join('')
  const dots = known.map((id) => `<circle cx="${worlds[id].x}" cy="${worlds[id].y}" r="${goal(t) === id || workAt(g, id).length ? 66 : 34}" class="${goal(t) === id ? 'tale' : workAt(g, id).length ? 'side' : ''}"/>`).join('')
  const [x, y] = berth(here)
  return `<h1 class="unseen">Map</h1><section class="chart">${image('starmap', 'space')}
    <div class="sky" data-home="${here}" data-mission="${Math.max(t.mission, ahead(t))}" style="width:${wide}px;height:${high}px"><svg class="ways" viewBox="0 0 ${wide} ${high}" aria-hidden="true">${lines}</svg>${warnings}${planets}
      <div class="kestrel" role="img" aria-label="Kestrel 9 is at ${worlds[here].name}" style="left:${x}px;top:${y}px">${image('kestrel-above')}<b>Kestrel 9</b></div></div>
    <svg class="small" viewBox="0 0 ${wide} ${high}" role="img" aria-label="The whole map. Press to move there."><g>${open.map(([a, b]) => `<line x1="${worlds[a].x}" y1="${worlds[a].y}" x2="${worlds[b].x}" y2="${worlds[b].y}"/>`).join('')}</g>${dots}<path class="us" transform="translate(${worlds[here].x} ${worlds[here].y})" d="M0-150 120 120 0 60-120 120Z"/><path class="seen"/></svg>
    ${!flight && track ? btn('t-world:' + track, '◆ ' + worlds[track].name, 'plain trackedJob') : ''}${btn('t-find', 'Find Kestrel 9', 'plain find')}</section>`
}

// One planet's own page: what it is, what there is to do, what it sells, and the way there or back.
export function planet(g: Campaign, id: string, { btn, image, mug, price, trick, home }: Tools) {
  const t = g.tale!, w = worlds[id], here = id === t.at, gone = lost(t, id), next = ahead(t), sides = workAt(g, id), p = port(t, id)
  const facts = (list: [string, string][]) => `<dl>${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`
  // The job itself, told the same way whether it's the story or not.
  const errand = (kind: string, title: string, who: number | string, text: string, list: [string, string][], press: string, cls = '') =>
    `<section class="sheeted errand ${cls}"><i class="kind">${kind}</i>${mug(who)}<div><h2>${title}</h2><p>${text}</p>${facts(list)}</div>${press}</section>`
  const story = goal(t) !== id ? '' : errand('Story mission', chapters[next].title, briefs[next] ? caller(briefs[next]) : 0, briefs[next] ? `“${briefs[next].asks}”</p><p>${briefs[next].why}` : chapters[next].gist || 'You’re in the middle of this one.',
    briefs[next] ? [[briefs[next].signalArt ? 'Source' : 'Asked by', caller(briefs[next])], ['Job', briefs[next].job], ['Pays', briefs[next].pays]] : [],
    t.step !== 'home' ? btn('t-tab:', home, 'go') : here ? (jobs(g).some((j) => j.id !== 'tale-haul') ? '<p class="speech">“The other jobs won’t wait, Captain.”</p>' : '') + btn('t-sail', 'Start the mission', 'go') : '', 'tale')
  const rest = sides.map((j) => {
    const joins = sideJob(j.id)!.joins
    return errand('Side mission', j.title, j.who, `“${j.ask}”`, [['Job', [j.enemies.length ? 'Ship fight.' : 'Squad fight.', trick(j.id)].join(' ').trim()], ['Pays', price(payFor(t, j))], ...(joins === undefined ? [] : [[joins === 5 ? 'Joins you' : 'Can recruit', called(joins) + (joins === 5 ? '' : ' · ' + berthCost + ' CR')] as [string, string]])], here ? btn('t-go:' + j.id, 'Take the job', 'go') : '', 'side')
  }).join('')
  const nearest = !story && !rest && t.step === 'home' ? nearestWork(g, id) : undefined, where = nearest?.way.at(-1)
  const none = story || rest ? '' : `<section class="sheeted errand none"><div><h2>No missions here</h2><p>${where ? `The nearest one’s at ${named(where)}, ${lanes(cost(nearest!))} away.` : 'Not at the moment.'}</p></div>${where ? btn('t-world:' + where, 'Show me', 'plain') : ''}</section>`
  const shops = t.step === 'home' || !here ? counters(g, id, here, { btn, image, price }) : ''
  const pump = p ? undefined : nearestFuel(t, id)
  const about = `<section class="sheeted about"><p>${gone ? 'It was the neutral port. Nine thousand people lived here. There’s nothing left to dock at.' : w.about}</p>${facts([['Lives here', gone ? 'Nobody' : w.folk], ['Sells', p ? p.sells + (p.sells.endsWith('uel') ? '' : ', and fuel') : 'Nothing'], ...(pump ? [['Nearest fuel', `${worlds[pump.way.at(-1)!].name}, ${lanes(cost(pump))} away`] as [string, string]] : [])])}</section>`
  return `<section class="shot place${gone ? ' ruined' : ''}"${gone || w.art ? '' : ` data-world="${id}"`}>${gone ? image('halfway-gone') : w.art ? image(w.art) : image('starmap') + image('world-' + id, 'globe')}<h1 class="head">${w.name}</h1>${here ? '<b class="tagged">Kestrel 9 is here</b>' : ''}</section>
    <div class="counters">${about}${story}${rest}${none}${shops}</div>
    <div class="answers">${btn('t-tab:map', 'Back', 'plain')}${passage(t, g, id, btn)}</div>`
}
const lanes = (n: number) => (n === 1 ? 'one lane' : ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] + ' lanes')
const named = (id: string) => worlds[id].name.replace(/^The /, 'the ')
const called = (id: number) => profiles[id].name
function passage(t: Tale, g: Campaign, id: string, btn: Tools['btn']) {
  if (id === t.at) return adrift(t) ? `<p>Not enough fuel to get to a pump.</p>${btn('t-tow', `Call for a tow · ${towPrice(g)} CR`, 'go')}` : ''
  if (!free(t)) return `<p>${t.mission < 11 ? 'You’re in the middle of a mission.' : 'There’s no leaving now.'}</p>`
  const ways = courses(t, id), short = cost(ways[0]) > t.fuel
  if (short) return `<p>It’s ${cost(ways[0])} fuel, and you’ve got ${t.fuel}.</p>${port(t) ? btn('t-tab:planet', 'Buy fuel', 'go') : adrift(t) ? btn('t-tow', `Call for a tow · ${towPrice(g)} CR`, 'go') : ''}`
  const label = (c: Course, n: number) => `${ways.length > 1 ? (n ? 'Long way' : 'Short way') : 'Fly there'} · ${cost(c)} fuel`
  const stuck = !port(t, id) && t.fuel - cost(ways[0]) < cost(nearestFuel(t, id))
  const note = [ways[0].risk ? (ways.length > 1 ? 'Raiders on the short way.' : 'Raiders on the way.') : '', stuck ? 'You won’t have the fuel to get back.' : ''].filter(Boolean).join(' ')
  return `${note ? `<p>${note}</p>` : ''}${ways.map((c, n) => btn(`t-fly:${id}-${n}`, label(c, n), n ? 'plain' : 'go', cost(c) > t.fuel)).join('')}`
}

// What's for sale there, with somebody to sell it to you if you're there too. Fuel and plating are everywhere there's a pump.
function counters(g: Campaign, id: string, here: boolean, { btn, image, price }: Pick<Tools, 'btn' | 'image' | 'price'>) {
  const t = g.tale!, p = port(t, id)
  if (!p) return ''
  const ask = (n: number) => `<b class="ask">${price(n)}</b>`
  const room = tank - t.fuel, fill = Math.min(room, Math.floor(g.credits / p.fuel)), need = maxHull(g) - g.hull, each = mendPrice(t, id), patch = Math.min(need, Math.floor(g.credits / each))
  const wares = (p.items ?? []).map((n) => `<article class="sheeted ware">${image('item-' + n)}<h2>${kit[n].name}</h2><p>${kit[n].description.replace('maximum HP', 'health').replace('HP', 'health')}</p>${here ? btn('t-ware:' + n, price(priceOf(t, n)), 'go') : ask(priceOf(t, n, id))}</article>`).join('')
  const parts = p.parts ? (Object.keys(upgrades) as Upgrade[]).map((k) => {
    const full = g.level[k] >= top, sum = partPrice(g, k, id)
    return `<article class="sheeted ware part"><small>Now ${effects[k](g)}</small><h2>${fittings[k][0]}</h2><p>${fittings[k][1]}</p><span class="studs" role="img" aria-label="${Math.min(g.level[k], top)} of ${top} fitted">${Array.from({ length: top }, (_, i) => `<i class="${i < g.level[k] ? 'on' : ''}"></i>`).join('')}</span>${here || full ? btn('t-fit:' + k, full ? 'Fitted' : price(sum), 'go', full || sum > g.credits) : ask(sum)}</article>`
  }).join('') : ''
  return (wares ? `<div class="shelf">${wares}</div>` : '') + (parts ? `<div class="shelf">${parts}</div>` : '') + (!here
    ? `<section class="sheeted counter"><div><h2>Fuel</h2></div><b class="ask">${price(p.fuel)} each</b></section><section class="sheeted counter"><div><h2>Hull repairs</h2></div><b class="ask">${each} CR a point</b></section>` :
    `<section class="sheeted counter"><div><h2>Fuel · ${price(p.fuel)} each</h2>${gauge(t.fuel)}</div>${room > 1 && fill > 1 ? btn('t-fuel:1', 'Just one', 'plain') : ''}${btn('t-fuel:' + fill, !room ? 'Full' : !fill ? 'Can’t afford it' : `${fill < room ? 'Buy ' + fill : 'Fill up'} · ${price(fill * p.fuel)}`, 'go', !fill)}</section>
    <section class="sheeted counter"><div><h2>Hull · ${g.hull} of ${maxHull(g)}</h2><div class="gauge"><i style="width:${(100 * g.hull) / maxHull(g)}%"></i></div></div>${btn('t-fix', !need ? 'Good as new' : !patch ? 'Can’t afford it' : `Patch ${patch} · ${price(patch * each)}`, 'go', !patch)}</section>`)
}
const fittings: Record<Upgrade, [string, string]> = {
  armor: ['More plate', '+30 hull'],
  guns: ['Faster loaders', 'Guns load 15% faster'],
  shield: ['Shield coil', '+1 shield'],
}
