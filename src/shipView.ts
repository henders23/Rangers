import type { Campaign } from './campaign.ts'
import { mess } from './compartments.ts'
import type { Part } from './home.ts'
import { before, look, rusty } from './rust.ts'
import { canvas, hardware, refitDrawing } from './refit.ts'

const [wide, high] = canvas
type Spot = [x: number, y: number]
// Where each part is on the cutaway. Points are on the 1680 × 1117 drawing.
const outlines: Record<Exclude<Part, 'hull'>, Spot[]> = {
  decks: [[652, 545], [680, 505], [735, 445], [800, 436], [838, 455], [950, 402], [1025, 440], [1075, 480], [1165, 474], [1222, 440], [1242, 505], [1136, 560], [1140, 575], [1140, 655], [1000, 728], [975, 660], [940, 603], [850, 553], [780, 590], [700, 600], [660, 580]],
  guns: [[928, 295], [1010, 246], [1165, 193], [1215, 190], [1360, 138], [1394, 168], [1290, 226], [1340, 212], [1404, 225], [1418, 330], [1305, 415], [1265, 497], [1235, 512], [1130, 560], [1030, 515], [1022, 440], [1072, 380], [1185, 345], [1090, 330], [1040, 366], [980, 368], [928, 335]],
  shields: [[697, 742], [690, 690], [748, 690], [752, 606], [850, 553], [940, 603], [982, 688], [978, 705], [866, 750], [862, 822], [775, 837], [770, 755], [727, 762]],
  power: [[362, 752], [410, 700], [562, 664], [650, 800], [650, 893], [445, 985], [420, 930], [365, 895], [325, 868], [368, 812]],
  fuel: [[8, 790], [55, 742], [150, 738], [285, 822], [335, 812], [325, 868], [365, 895], [420, 930], [470, 965], [425, 1012], [380, 1062], [255, 1106], [130, 1032], [65, 960], [70, 880], [8, 845]],
}
// From each label to the thing it's about. The first point is under the label.
const leads: Record<Part, Spot[]> = {
  decks: [[500, 45], [735, 45], [735, 470]], guns: [[1010, 60], [1010, 300]], fuel: [[60, 430], [60, 800]],
  hull: [[1470, 680], [1470, 330]], shields: [[1100, 905], [820, 905], [820, 690]], power: [[760, 1062], [470, 1062], [470, 840]],
}
// The rooms that are in the drawing, and the ones somebody works in. The rest are on the list beside it.
const doors: Record<number, Spot> = { 0: [735, 588], 8: [905, 402], 4: [1068, 690], 3: [1165, 560], 1: [520, 935], 5: [600, 330] }
const percent = ([x, y]: Spot) => `${((x / wide) * 100).toFixed(2)}% ${((y / high) * 100).toFixed(2)}%`

export const doorways = (rooms: readonly (readonly [id: number, name: string, picture: string])[]) => rooms.filter(([id]) => doors[id]).map(([id, name]) => {
  const [left, top] = percent(doors[id]).split(' ')
  return `<button type="button" class="door" data-act="${id === mess ? 't-tab:crew' : 't-room:' + id}" style="left:${left};top:${top}">${name}</button>`
}).join('')

// Whoever works the ship, where they work. They're there whether her side's on or off.
export const pins = (list: { room: number; name: string; place: string; face: string; wants: boolean; learns: boolean }[]) => list.map(({ room, name, place, face, wants, learns }) => {
  const [left, top] = percent(doors[room]).split(' ')
  return `<button type="button" class="door pin" data-act="t-room:${room}" style="left:${left};top:${top}" aria-label="${name}, ${place}${wants ? ', wants a word' : ''}${learns ? ', has a skill to pick' : ''}"><img src="${face}" alt=""><b>${name}</b><span>${place}</span>${wants ? '<u aria-hidden="true">…</u>' : ''}${learns ? '<i aria-hidden="true">+</i>' : ''}</button>`
}).join('')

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
    `<button type="button" class="lit${id === part || (part === 'decks' && id === 'power') ? ' on' : ''}" data-act="t-part:${id}" tabindex="-1" aria-hidden="true" style="clip-path:polygon(${outlines[id].map(percent).join()})"><img src="${inside}" alt=""></button>`).join('')
  const lines = parts.map((id) => {
    const points = 'M' + leads[id].map((p) => p.join(' ')).join('L'), [x, y] = leads[id].at(-1)!
    return `<g${id === part ? ' class="on"' : ''}><path d="${points}"/><path d="${points}"/><circle cx="${x}" cy="${y}" r="11"/></g>`
  }).join('')
  return `<div class="o-ship ${open ? 'open' : 'closed'}${swings ? open ? ' opening' : ' shutting' : ''} at-${part}${worn ? ' rusty' : ''}"><img src="${open || swings ? inside : hull}" alt="Kestrel 9${open ? ' with her side off' : ''}">${lit}${
    swings ? `<img class="cover" src="${hull}" alt="">` : ''}${mended ? `<img class="cover before" src="${art('kestrel-hull' + before(g.tale!))}" alt="">` : ''}${refit}<svg class="leads" aria-hidden="true" viewBox="0 0 ${wide} ${high}">${lines}</svg>${labels}</div>`
}
