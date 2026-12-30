import type { Campaign } from './campaign.ts'
import { press, type Art } from './home.ts'
import { worlds, routes } from './starmap.ts'
import type { Founding } from './tale.ts'

// What there is to do on each leg. Keep the original job numbers, so older saves still know where they are.
// An empty one is somewhere to go and somebody to pick up, with no fight in it. 1, 8 and 11 aren't used any more.
export const itinerary = [
  [0], [], [1], [8], [], [], [], [12], [], [3], [4,5,6], [], [7], [],
]
const ports = ['virilon','','virilon','emberley','tannery','tannery','emberley','stagnes','','reach','emberley','','reach','reach']
const local = ['virilon','emberley','reach','tannery','lowtide','stagnes','ring']
export function destination(f: Founding) {
  return f.leg === undefined || f.leg === 5 || (f.stage === 3 && !f.care) ? '' : ports[f.leg]
}

// Every shortest way there. The sisters' mail goes by Castigon Ring, so that one's always second.
export function waysTo(at: string, to: string) {
  let paths = [[at]]
  while (!paths.some(p => p.at(-1) === to)) paths = paths.flatMap(p => routes.filter(pair => pair.includes(p.at(-1)!))
    .flat().filter(id => !p.includes(id) && local.includes(id)).map(id => [...p, id]))
  return paths.filter(p => p.at(-1) === to).sort((a, b) => Number(a.includes('ring')) - Number(b.includes('ring')))
}
const mail = (f: Founding, way: string[]) => f.leg === 9 && way.includes('ring')
// One of each: straight there, and with the mail if there's any.
const offered = (f: Founding, at: string) => {
  const all = waysTo(at, destination(f)), post = all.find(way => mail(f, way))
  return post && post !== all[0] ? [all[0], post] : [all[0]]
}

// The whole trip at once. Gives back the way she went, for the map to fly.
export function flyLocal(g: Campaign, n: number) {
  const t = g.tale!, f = t.founding!, to = destination(f)
  if (!to || to === t.at || f.leg === 2) return
  const way = offered(f, t.at)[n], lanes = way?.length - 1
  if (!way || lanes > t.fuel) return
  if (mail(f, way)) {
    g.credits += 75
    g.day++
    g.log.unshift('The sisters paid 75 CR to take their mail to Castigon Ring. Unloading took a day.')
  }
  t.at = to
  t.fuel -= lanes
  g.day += lanes
  g.log.unshift('Day ' + g.day + '  /  Arrived at ' + worlds[to].name + '.')
  return way
}

export const reasons: Record<number, string> = {
  4: 'Sira has shut down the port engine. The card in the hatch is from a breaker at Tannery. He might save the other one.',
  6: 'The Directorate traced Brack’s stitches to Teller. They’re closing his ward.',
  7: 'Teller needs a hospital ship for his patient. Saint Agnes keeps the war’s evacuation records, too.',
  9: 'Hask has a transport number. Its last position was in the Shattered Reach.',
  10: 'There’s paid work at Emberley. A sapper called Dutch has three leads and no ship.',
  12: 'Juno has a bearing on a downed raider. Somebody is still transmitting.',
}

// Emberley is reached by winning Running on Fumes. Its marker starts that
// encounter instead of spending a jump or moving the ship through the blockade.
export function localSky(at: string, to: string, art: Art, act = '') {
  const way = at === to ? [at] : waysTo(at, to)[0]
  const lanes = routes.filter(pair => pair.every(id => local.includes(id))).map(([a,b]) => {
    const lit = way.some((id, i) => i && [a, b].includes(id) && [a, b].includes(way[i - 1]))
    return `<line x1="${worlds[a].x}" y1="${worlds[a].y}" x2="${worlds[b].x}" y2="${worlds[b].y}" class="${lit ? 'course' : ''}"/>`
  }).join('')
  const nodes = local.map(id => {
    const w = worlds[id], here = id === at, goal = id === to && !here
    const r = here || goal ? 66 : 48
    return `<g transform="translate(${w.x} ${w.y})" class="${here ? 'here' : goal ? 'next' : 'distant'}"${goal && act ? ` data-act="${act}"` : ''}>
      <circle r="${r + 12}"/>
      <image href="${art('world-' + id)}" x="-${r}" y="-${r}" width="${2*r}" height="${2*r}"/>
      ${here ? `<image class="localShip" href="${art('kestrel-above')}" x="-130" y="-34" width="58" height="68"/>` : ''}
      <text y="${r + 58}">${w.name}</text>
      ${here || goal ? `<text class="marker" y="-${r + 38}">${here ? 'Kestrel 9' : 'Next'}</text>` : ''}
    </g>`
  }).join('')
  return `<svg class="localSky" role="img" aria-label="Local lanes from ${worlds[at].name} to ${worlds[to].name}" viewBox="0 -130 1370 1435">
    <g class="sector"><g class="links">${lanes}</g>${nodes}</g></svg>`
}

// Where she's off to, why, and a button for each way there.
export function passages(g: Campaign, title: string) {
  const t = g.tale!, f = t.founding!, to = destination(f)
  return `<div class="o-title pad"><h2>${title}</h2></div><div class="o-body"><p>${reasons[f.leg!]}</p>${offered(f, t.at).map((way, n) =>
    press('fit:fly-' + n, n ? 'Take the sisters’ mail on the way · +75 CR, one more day' : `Fly to ${worlds[to].name.replace(/^The /, 'the ')} · ${way.length - 1} fuel`, n ? 'o-line' : 'o-do')).join('')}<p class="o-hint">${t.fuel} fuel in the tank. Each lane takes a day.</p></div>`
}
