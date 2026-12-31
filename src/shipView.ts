import type { Campaign } from './campaign.ts'
import type { Part } from './home.ts'
import { before, look, rusty } from './rust.ts'
import { canvas, hardware, refitDrawing } from './refit.ts'

const [wide, high] = canvas
type Spot = [x: number, y: number]
// Where each part is on the cutaway. Points are on the 1680 × 1117 drawing.
const outlines: Record<Exclude<Part, 'hull'>, Spot[]> = {
  guns: [[928, 295], [1010, 246], [1165, 193], [1215, 190], [1360, 138], [1394, 168], [1290, 226], [1340, 212], [1404, 225], [1418, 330], [1305, 415], [1265, 497], [1235, 512], [1130, 560], [1030, 515], [1022, 440], [1072, 380], [1185, 345], [1090, 330], [1040, 366], [980, 368], [928, 335]],
  shields: [[697, 742], [690, 690], [748, 690], [752, 606], [850, 553], [940, 603], [982, 688], [978, 705], [866, 750], [862, 822], [775, 837], [770, 755], [727, 762]],
}
// From each label to the thing it's about. The first point is under the label.
const leads: Record<Part, Spot[]> = {
  guns: [[1010, 60], [1010, 300]],
  hull: [[1470, 680], [1470, 330]], shields: [[1100, 905], [820, 905], [820, 690]],
}
const percent = ([x, y]: Spot) => `${((x / wide) * 100).toFixed(2)}% ${((y / high) * 100).toFixed(2)}%`

// Where her engines are, biggest first, for the glow in them once they run properly. And the lamps that can't make up their minds.
const bells: [x: number, y: number, r: number][] = [[143, 866, 48], [318, 1008, 46], [42, 818, 32], [92, 942, 28], [160, 1004, 24], [232, 940, 26], [240, 1062, 28]]
const engines = (lit: boolean) => `<svg class="engines${lit ? ' burning' : ''}" aria-hidden="true" viewBox="0 0 ${wide} ${high}"><defs><radialGradient id="jet"><stop stop-color="${lit ? '#f2ffff' : '#ffd9a0'}"/><stop offset=".35" stop-color="${lit ? '#6fdcff' : '#ff8a3c'}" stop-opacity=".85"/><stop offset="1" stop-color="${lit ? '#2b8dff' : '#ff5a1c'}" stop-opacity="0"/></radialGradient></defs>${
  (lit ? bells : bells.slice(1, 2)).map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.25}" ry="${r * 1.35}" transform="rotate(-18 ${x} ${y})" fill="url(#jet)"/>`).join('')}</svg>`

// Kestrel 9 herself. With nothing picked out she's just the ship. Pick a part and her side comes off, and that part stays lit.
export function drawShip(g: Campaign, art: (name: string) => string, pick?: { part: Part; was: Part; labels: string; parts?: Part[]; mended?: boolean }) {
  const worn = rusty(g.tale!), state = look(g.tale!), hull = art('kestrel-hull' + state), refit = refitDrawing(hardware(g), hull, state === '-krell') + engines(!worn)
  if (!pick) return `<div class="o-ship whole${worn ? ' rusty' : ''}"><img src="${hull}" alt="Kestrel 9">${refit}</div>`
  const { part, was, labels, parts = Object.keys(leads) as Part[], mended } = pick, open = part !== 'hull', inside = art('kestrel-cutaway' + state), swings = open !== (was !== 'hull')
  const lit = (Object.keys(outlines) as (keyof typeof outlines)[]).map((id) =>
    `<button type="button" class="lit${id === part ? ' on' : ''}" data-act="t-part:${id}" tabindex="-1" aria-hidden="true" style="clip-path:polygon(${outlines[id].map(percent).join()})"><img src="${inside}" alt=""></button>`).join('')
  const lines = parts.map((id) => {
    const points = 'M' + leads[id].map((p) => p.join(' ')).join('L'), [x, y] = leads[id].at(-1)!
    return `<g${id === part ? ' class="on"' : ''}><path d="${points}"/><path d="${points}"/><circle cx="${x}" cy="${y}" r="11"/></g>`
  }).join('')
  return `<div class="o-ship ${open ? 'open' : 'closed'}${swings ? open ? ' opening' : ' shutting' : ''} at-${part}${worn ? ' rusty' : ''}"><img src="${open || swings ? inside : hull}" alt="Kestrel 9${open ? ' with her side off' : ''}">${lit}${
    swings ? `<img class="cover" src="${hull}" alt="">` : ''}${mended ? `<img class="cover before" src="${art('kestrel-hull' + before(g.tale!))}" alt="">` : ''}${refit}<svg class="leads" aria-hidden="true" viewBox="0 0 ${wide} ${high}">${lines}</svg>${labels}</div>`
}
