import { type Campaign } from './campaign.ts'
import { canSail, jobs, type Tale } from './tale.ts'
import { goal, lost, workAt, type Flight } from './voyage.ts'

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
  lane: { name: 'The Courier Lane', x: 1850, y: 430, size: 165, folk: 'The Synth-Collective', about: 'Everything the Synths post goes through here. A good deal of it is guns.' },
  forge: { name: 'The Star-Forge', x: 2660, y: 350, size: 165, from: 7, art: 'forgewindow', folk: 'The Synth-Collective', about: 'A shipyard built round a dying star. Nobody told the night shift it was dying.' },
  ring: { name: 'Castigon Ring', x: 250, y: 740, size: 165, folk: 'Two million Directorate citizens', about: 'A city built round the middle of a planet. Good tailors, if you want something thicker than a coat.' },
  halfway: { name: 'Halfway', x: 1360, y: 760, size: 195, art: 'halfway', folk: 'Nine thousand, from everywhere', about: 'The neutral port. It’s halfway between everybody, and nobody shoots here.' },
  anchor: { name: 'Anchor-Point', x: 2130, y: 700, size: 130, art: 'anchor', folk: 'Two navies, watching each other', about: 'A bare rock on the border. The Directorate and the Krell have both planted a flag on it.' },
  greave: { name: 'Greave', x: 2570, y: 790, size: 155, folk: 'Prison crews', about: 'The Directorate sends its prisoners here to mend ships. A floating brig’s tied up outside, and somebody’s old sergeant is in it.' },
  palisade: { name: 'Palisade', x: 860, y: 1230, size: 180, folk: 'Krell, fewer than there were', about: 'Hask’s home. It was shelled in the war. The armourers were underground at the time.' },
  redline: { name: 'Redline-9', x: 1240, y: 1190, size: 150, art: 'graves', folk: 'Nobody now', about: 'Ten thousand people died here in an afternoon. The wrecks haven’t been cleared, and nor have the mines.' },
  ridge: { name: 'The Ridge', x: 1970, y: 1130, size: 150, art: 'post40', folk: 'Listening posts', about: 'Ice, and a line of radio huts for hearing the other side coming. Most of them have gone quiet.' },
  drift: { name: 'The Citadel-Drift', x: 2740, y: 1240, size: 175, art: 'citadel', folk: 'The Krell clans', about: 'A dozen fortresses, tied together and going round in a circle. Krell armour’s cheap if you can carry it.' },
  heart: { name: 'The Harvester', x: 2350, y: 1570, size: 200, from: 10, folk: 'Whatever made it', about: 'A black ship the size of a moon. It wasn’t there yesterday. Every fleet you talked round is parked outside.' },
}
// The lanes are only there to show how the places hang together. She flies straight to wherever you send her.
export const routes = 'reach-emberley emberley-virilon reach-ring ring-palisade palisade-redline reach-halfway redline-halfway halfway-lane lane-forge lane-anchor halfway-anchor anchor-greave forge-greave anchor-ridge redline-ridge greave-drift ridge-heart drift-heart'
  .split(' ').map((pair) => pair.split('-') as [string, string])
const early = ['virilon', 'emberley', 'reach']
// Before Mission 1 there are only three places to be. Two of them aren't worth going back to.
export const drawn = (t: Tale) => t.founding ? early : Object.keys(worlds).filter((id) => id !== 'virilon' && id !== 'emberley' && (worlds[id].from ?? 0) <= Math.max(t.mission, ahead(t)))
// Where each story mission happens, and each side job. A new one needs a line here.
export const missionAt: Record<number, string> = { 1: 'reach', 2: 'redline', 3: 'ridge', 4: 'halfway', 5: 'lane', 6: 'anchor', 7: 'forge', 8: 'ring', 9: 'drift', 10: 'heart', 11: 'heart', 12: 'heart' }
export const jobAt: Record<string, string> = { 'tale-vow': 'palisade', 'tale-brig': 'greave', 'tale-ash': 'halfway' }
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

// The whole chart. helm.ts moves it about.
export function starmap(g: Campaign, flight: Flight | undefined, { btn, image }: Tools, picked = '') {
  const t = g.tale!, known = drawn(t), here = flight ? flight.way[0] : t.at, bound = goal(t)
  const open = routes.filter((pair) => pair.every((id) => known.includes(id)))
  const lines = open.map(([a, b]) => {
    const [x1, y1] = edge(a, b), [x2, y2] = edge(b, a)
    return `<line data-lane="${key(a, b)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`
  }).join('')
  const planets = known.map((id) => {
    const w = worlds[id], side = workAt(g, id)[0], story = bound === id, flag = story ? t.step === 'home' || t.founding ? 'Next mission' : 'This mission' : side ? 'Side job' : ''
    return `<button type="button" class="planet${id === (picked || bound) ? ' tracked' : ''}${story ? ' tale' : side ? ' side' : ''}${lost(t, id) ? ' ruined' : ''}" data-act="t-world:${id}" aria-label="${w.name}${flag ? ': ' + flag.toLowerCase() : ''}" style="left:${w.x}px;top:${w.y}px;--w:${w.size}px">
      ${image('world-' + id)}${flag ? `<span class="flags"><i class="${story ? 'tale' : 'side'}">${flag}</i></span>` : ''}
      <span class="tags"><b>${w.name}</b></span></button>`
  }).join('')
  const dots = known.map((id) => `<circle cx="${worlds[id].x}" cy="${worlds[id].y}" r="${bound === id || workAt(g, id).length ? 66 : 34}" class="${bound === id ? 'tale' : workAt(g, id).length ? 'side' : ''}"/>`).join('')
  const [x, y] = berth(here)
  return `<h1 class="unseen">Map</h1><section class="chart">${image('starmap', 'space')}
    <div class="sky" data-home="${here}" data-mission="${Math.max(t.mission, ahead(t))}" style="width:${wide}px;height:${high}px"><svg class="ways" viewBox="0 0 ${wide} ${high}" aria-hidden="true">${lines}</svg>${planets}
      <div class="kestrel" role="img" aria-label="Kestrel 9 is at ${worlds[here].name}" style="left:${x}px;top:${y}px">${image('kestrel-above')}<b>Kestrel 9</b></div></div>
    <svg class="small" viewBox="0 0 ${wide} ${high}" role="img" aria-label="The whole map. Press to move there."><g>${open.map(([a, b]) => `<line x1="${worlds[a].x}" y1="${worlds[a].y}" x2="${worlds[b].x}" y2="${worlds[b].y}"/>`).join('')}</g>${dots}<path class="us" transform="translate(${worlds[here].x} ${worlds[here].y})" d="M0-150 120 120 0 60-120 120Z"/><path class="seen"/></svg>
    ${btn('t-find', 'Find Kestrel 9', 'plain find')}</section>`
}
