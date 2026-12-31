import type { Campaign } from './campaign.ts'

// Rig numbers are stored in checkpoints. The full list's in watch.ts.
export const siege = 6, breaker = 7
// Which of the four mounts each gun goes on: rail, flak, missile, ion. Anything else goes in the power slot.
export const mountOf: Record<number, number> = { 1: 0, 6: 0, 8: 0, 9: 1, 10: 1, 7: 2, 11: 2, 12: 2, 13: 3, 14: 3 }
export const capacitor = 15, jets = 16, pointDefence = 17
export function hardware(g: Campaign) {
  const watch = g.tale?.watch
  return { ...g.level, belt: !!watch?.upgrades.includes(0), rig: watch?.rig ?? 0, mounts: watch?.guns ?? [0, 0, 0, 0] }
}
export type Hardware = ReturnType<typeof hardware>

// Everything here is registered to the two 1680 × 1117 drawings of her, kestrel-hull and kestrel-cutaway. They match
// line for line, so a fitting has to sit on a part of the hull that's in both.
export const canvas = [1680, 1117]
const ink = '#0c0e13'
// A plate bolted to her side, which runs up to the right.
const plate = (x: number, y: number, w: number, h: number, slope: number) => {
  const at = (u: number, v: number) => `${(x + w * u).toFixed(1)} ${(y - w * u * slope + h * v).toFixed(1)}`
  const rivets = [[0.07, 0.12], [0.93, 0.12], [0.07, 0.88], [0.93, 0.88], [0.5, 0.12], [0.5, 0.88]]
  return `<path fill="#8f9a9f" stroke="${ink}" stroke-width="5" d="M${at(0, 0)}L${at(1, 0)}L${at(1, 1)}L${at(0, 1)}z"/>
    <path fill="#76828a" d="M${at(0.02, 0.62)}L${at(0.98, 0.45)}L${at(0.98, 0.97)}L${at(0.02, 0.97)}z"/>
    <path fill="#b9632c" d="M${at(0.3, 0.03)}L${at(0.46, 0.03)}L${at(0.36, 0.97)}L${at(0.2, 0.97)}z"/>
    <path stroke="#d3dad8" stroke-width="3" d="M${at(0.03, 0.05)}L${at(0.97, 0.05)}"/>
    <path stroke="${ink}" stroke-width="2" d="M${at(0.6, 0.3)}l14-4M${at(0.7, 0.72)}l20-7M${at(0.63, 0.78)}l9-3"/>
    ${rivets.map(([u, v]) => `<circle cx="${at(u, v).split(' ')[0]}" cy="${at(u, v).split(' ')[1]}" r="2.6" fill="${ink}"/>`).join('')}`
}
const emitter = (x: number, y: number) => `<g transform="translate(${x} ${y})" stroke="${ink}" stroke-width="4">
    <ellipse cy="-14" rx="74" ry="56" fill="url(#fit-glow)" stroke="none"/>
    <path fill="#59636a" d="M-37 0v13c0 23 74 23 74 0V0z"/><ellipse rx="37" ry="17" fill="#8b969a"/>
    <path fill="#45a9cb" d="M-26-1c0-32 52-32 52 0 0 13-52 13-52 0z"/><path stroke="#dffaff" stroke-width="5" d="M-15-8c2-7 7-10 13-12"/>
    <path stroke-width="4" d="M0-25V9M-24-8c8 10 40 10 48 0"/>
  </g>`
// Along a barrel, from the turret end to the muzzle.
const along = ([x, y, X, Y]: number[], a: number, b: number) => `M${(x + (X - x) * a).toFixed(1)} ${(y + (Y - y) * a).toFixed(1)}L${(x + (X - x) * b).toFixed(1)} ${(y + (Y - y) * b).toFixed(1)}`
const coils = (barrel: number[]) => [0.26, 0.56].map((a) =>
  `<path stroke="${ink}" stroke-width="31" d="${along(barrel, a, a + 0.15)}"/><path stroke="#a5683a" stroke-width="24" d="${along(barrel, a + 0.025, a + 0.125)}"/><path stroke="#7fe6ff" stroke-width="24" d="${along(barrel, a + 0.055, a + 0.095)}"/>`).join('')
const near = [[1052, 262, 1165, 206], [1078, 279, 1192, 219]], far = [[1262, 204, 1360, 148], [1274, 226, 1387, 164]]

// `krell` is once she's got the flagship's guns along her bow. What was bolted on there moves down a bit.
export function refitDrawing(h: Hardware, hull: string, krell = false) {
  const heavy = h.mounts[0] === siege
  const armour = [krell ? plate(1322, 398, 74, 50, 0.56) : plate(1414, 226, 88, 88, 0.62) + plate(1520, 196, 38, 50, 0.62), plate(984, 733, 76, 38, 0.52) + plate(1066, 690, 76, 38, 0.52)].slice(0, h.armor).join('')
  const rails = heavy
    ? `<path stroke="${ink}" stroke-width="46" d="M1262 219L1490 93"/><path stroke="#6c767a" stroke-width="36" d="M1264 218L1488 94"/><path stroke="#939d9c" stroke-width="13" d="M1259 209L1482 86"/><path stroke="#4c555b" stroke-width="7" d="M1272 229L1494 106"/>
       <path stroke="#8a4a2c" stroke-width="9" d="M1330 184l22-12m34-10l12-7m30-26l16-9"/><path stroke="${ink}" stroke-width="2" d="M1318 200l12-7m44-22l8-5m22-6l14-8"/>
       <path stroke="${ink}" stroke-width="54" d="M1296 200l20-11m56-31l20-11"/><path stroke="#a5683a" stroke-width="44" d="M1299 198l14-7m62-35l14-7"/>
       <path stroke="${ink}" stroke-width="62" d="M1452 114l52-29"/><path stroke="#59636a" stroke-width="51" d="M1457 111l42-23"/><path stroke="${ink}" stroke-width="40" d="M1469 104l5-3m12-6l5-3"/>`
    : h.mounts[0] === 1 ? far.map(([, , x, y]) => `<path stroke="${ink}" stroke-width="16" d="M${x - 6} ${y + 3}l138-76"/><path stroke="#a9c4d2" stroke-width="8" d="M${x - 4} ${y + 2}l134-74"/><path stroke="${ink}" stroke-width="22" d="M${x + 118} ${y - 65}l12-7"/>`).join('') : ''
  const charged = [near, ...(heavy ? [] : [far])].slice(0, h.guns).flat().map(coils).join('')
  const shells = Array.from({ length: 7 }, (_, i) => `<g transform="translate(${1318 + i * 17} ${(437 - i * 11).toFixed(1)})"><path fill="#d29a35" stroke="${ink}" stroke-width="4" d="M-7 22V-8l7-15 7 15v30z"/><path stroke="#ffe29a" stroke-width="3" d="M-2 14V-8"/></g>`).join('')
  // The breaker's launcher is a second one like the one she's already got amidships.
  const tubes = `<clipPath id="fit-tubes"><path d="M742 506l50-21 58 20 6 48-46 26-66-24z"/></clipPath><ellipse cx="1447" cy="140" rx="70" ry="30" fill="${ink}" opacity=".6"/><g transform="translate(1447 116) scale(1.35) translate(-794 -531)"><image href="${hull}" width="${canvas[0]}" height="${canvas[1]}" clip-path="url(#fit-tubes)"/></g>`
  return `<svg aria-hidden="true" class="refit" viewBox="0 0 ${canvas.join(' ')}" fill="none" stroke-linejoin="round">
    <defs><radialGradient id="fit-glow"><stop stop-color="#6fdcff" stop-opacity=".75"/><stop offset="1" stop-color="#6fdcff" stop-opacity="0"/></radialGradient></defs>
    <g class="f-hull">${armour}</g>
    <g class="f-shields">${[emitter(870, 370), emitter(232, 690)].slice(0, h.shield).join('')}</g>
    <g class="f-guns">${charged}${rails}${h.belt ? krell ? `<g transform="translate(8 62)">${shells}</g>` : shells : ''}${h.mounts[2] === breaker ? tubes : ''}</g>
  </svg>`
}
