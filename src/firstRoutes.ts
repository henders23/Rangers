import type { Campaign } from './campaign.ts'
import { press, shell } from './home.ts'
import { worlds, routes } from './starmap.ts'
import type { Founding } from './tale.ts'

// Keep the original job IDs and roster stages. A leg is a completed job, never a map click.
export const itinerary = [
  [0], [9], [1], [8], [10], [11], [2], [12], [13], [3], [4,5,6], [14], [7], [],
]
const ports = ['virilon','virilon','virilon','emberley','tannery','lowtide','emberley','stagnes','reach','reach','reach','emberley','reach','reach']
const local = ['virilon','emberley','reach','tannery','lowtide','stagnes','ring']
export function destination(f: Founding) {
  return f.leg === undefined || (f.stage === 3 && !f.care) ? '' : ports[f.leg]
}

// Only offer shortest paths. Even without buying anything the launch and station fuel cover every route.
function nextStops(at: string, to: string) {
  const distance: Record<string, number> = { [to]: 0 }
  const queue = [to]
  const neighbours = (id: string) => routes.filter(pair => pair.includes(id))
    .flat().filter(other => other !== id && local.includes(other))
  for (const id of queue) for (const other of neighbours(id)) {
    if (other in distance) continue
    distance[other] = distance[id] + 1
    queue.push(other)
  }
  return neighbours(at).filter(id => distance[id] === distance[at] - 1)
}

export function flyLocal(g: Campaign, id: string) {
  const t = g.tale!, f = t.founding!, to = destination(f)
  if (!to || !t.fuel || !nextStops(t.at, to).includes(id)) return
  if (f.leg === 8 && id === 'ring') {
    g.credits += 75
    g.day++
    g.log.unshift('The sisters paid 75 CR to take their mail to Castigon Ring. Unloading took a day.')
  }
  t.at = id
  t.fuel--
  g.day++
  g.log.unshift('Day ' + g.day + '  /  Arrived at ' + worlds[id].name + '.')
}

const reasons: Record<number, string> = {
  4: 'Sira has shut down the port engine. She knows a breaker at Tannery who might save the other one.',
  5: 'Juno, Emberley traffic control. “Low Tide needs a tanker brought in. Thought you could use the money.”',
  6: 'Juno passes on a warrant. The Directorate traced Brack’s stitches to Teller. They’ve sealed his ward.',
  7: 'Teller needs a hospital ship for his patient. Saint Agnes keeps the war’s evacuation records, too.',
  8: 'Hask has a transport number. Its last position was in the Shattered Reach.',
  11: 'The radio goes dead. A light on the Emberley approach starts flashing in groups of three.',
  12: 'Juno has a bearing on a downed raider. Somebody is still transmitting.',
}

export function localChart(g: Campaign, title: string) {
  const t = g.tale!, f = t.founding!, to = destination(f)
  const stops = nextStops(t.at, to)
  const lanes = routes.filter(pair => pair.every(id => local.includes(id))).map(([a,b]) => {
    const lit = a === t.at && stops.includes(b) || b === t.at && stops.includes(a)
    return `<line x1="${worlds[a].x}" y1="${worlds[a].y}" x2="${worlds[b].x}" y2="${worlds[b].y}" stroke="${lit ? '#ffcf65' : '#42586b'}" stroke-width="${lit ? 9 : 4}"/>`
  }).join('')
  const nodes = local.map(id => {
    const w = worlds[id], here = id === t.at
    const colour = here ? '#85f2d5' : id === to || stops.includes(id) ? '#ffcf65' : '#b4c6d9'
    return `<g transform="translate(${w.x} ${w.y})" fill="${colour}"><circle r="20"/>${here || id === to ? '<circle r="36" fill="none" stroke="'+colour+'" stroke-width="4"/>' : ''}<text y="-53" text-anchor="middle" font-size="34" font-weight="bold">${w.name}</text></g>`
  }).join('')
  const chart = `<svg role="img" aria-label="Local lanes from ${worlds[t.at].name} to ${worlds[to].name}" viewBox="60 65 1200 1160" style="position:absolute;inset:0;width:100%;height:100%;background:radial-gradient(ellipse at center,#182d43a8,#070d17ed)">${lanes}${nodes}</svg>`
  return shell('founders', chart, `<header class="o-purse"><b>Day ${g.day} · ${t.fuel} fuel</b>${press('settings','Menu','o-ghost')}</header>
    <div class="o-body"><p>${worlds[t.at].name} → ${worlds[to].name}</p><h2>${title}</h2><p>${reasons[f.leg!]}</p>
    <p>Choose the next jump. Each costs one fuel and one day.</p>
    ${stops.map(id => press('fit:fly-' + id, 'Fly to ' + worlds[id].name + (f.leg === 8 && id === 'ring' ? ' · Carry mail (+75 CR, extra day)' : ''), 'o-do')).join(' ')}</div>`)
}
