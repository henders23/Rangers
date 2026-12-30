import { maxHull, upgrades, type Campaign, type Upgrade } from './campaign.ts'
import { chapters } from './missions.ts'
import { kit, profiles } from './roster.ts'
import { briefs, caller } from './briefs.ts'
import { berthCost, canSail, effects, jobs, payFor, sideJob, top, type Tale } from './tale.ts'
import { adrift, cost, courses, free, goal, jobPlace, lost, marked, mendPrice, nearestFuel, nearestWork, partPrice, port, priceOf, tank, towPrice, workAt, type Course, type Flight } from './voyage.ts'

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
  'tale-marker': 'anchor',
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
    return `<line data-lane="${key(a, b)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${marked(t, a, b) ? 'bad' : ''}${lit(a, b) ? ' lit' : ''}"/>`
  }).join('')
  const warnings = open.filter(([a, b]) => marked(t, a, b)).map(([a, b]) => {
    const p = edge(a, b), q = edge(b, a)
    return `<span class="warn" data-between="${a} ${b}" title="Hollis has seen raiders here" style="left:${(p[0] + q[0]) / 2}px;top:${(p[1] + q[1]) / 2}px"><b>!</b></span>`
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

// The ways there, or why you can't go.
export function passage(t: Tale, g: Campaign, id: string, btn: Tools['btn']) {
  if (id === t.at) return adrift(t) ? `<p>Not enough fuel to get to a pump.</p>${btn('t-tow', `Call for a tow · ${towPrice(g)} CR`, 'go')}` : ''
  if (!free(t)) return `<p>${t.mission < 11 ? 'You’re in the middle of a mission.' : 'There’s no leaving now.'}</p>`
  const ways = courses(t, id), short = cost(ways[0]) > t.fuel
  if (short) return `<p>It’s ${cost(ways[0])} fuel, and you’ve got ${t.fuel}.</p>${port(t) ? btn('t-part:fuel', 'Buy fuel', 'go') : adrift(t) ? btn('t-tow', `Call for a tow · ${towPrice(g)} CR`, 'go') : ''}`
  const label = (c: Course, n: number) => `${ways.length > 1 ? (n ? 'Long way' : 'Short way') : 'Fly there'} · ${cost(c)} fuel`
  const stuck = !port(t, id) && t.fuel - cost(ways[0]) < cost(nearestFuel(t, id))
  const note = [ways[0].risk ? ((t.watch?.hollis ? '<b>Hollis:</b> ' : '') + (ways.length > 1 ? 'Raiders on the short way.' : 'Raiders on the way.')) : '', stuck ? 'You won’t have the fuel to get back.' : ''].filter(Boolean).join(' ')
  return `${note ? `<p>${note}</p>` : ''}${ways.map((c, n) => btn(`t-fly:${id}-${n}`, label(c, n), n ? 'plain' : 'go', cost(c) > t.fuel)).join('')}`
}
