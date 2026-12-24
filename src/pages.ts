// Comic pages with speech. The art carries no lettering, so a line can change
// without a redraw. Every measure is a pixel on the 1600 by 900 sheet.
type Point = [x: number, y: number]
export type Speech = {
  // The top left corner and the width. The words set the height.
  at: Point
  width: number
  text: string
  // Two points hidden behind the balloon, then the tip of the tail.
  tail?: [Point, Point, Point]
  kind?: 'wire' | 'label'
}
export type Panel = { art: string; alt: string; box: [x: number, y: number, w: number, h: number]; speech: Speech[] }

// Moth, a raider taken alive, asks who is in charge.
export const newestHand: Panel[] = [
  {
    art: 'hand1',
    alt: 'Moth, in handcuffs, and Brack, with a mug, stand either side of an empty captain’s chair held together with tape.',
    box: [20, 23, 917, 417],
    speech: [
      { at: [258, 40], width: 178, text: 'Where’s the captain?', tail: [[284, 90], [330, 100], [250, 138]] },
      { at: [444, 40], width: 268, text: 'The last one took the first shuttle off, three months ago.', tail: [[680, 88], [680, 120], [736, 112]] },
    ],
  },
  {
    art: 'hand2',
    alt: 'Brack sits in the captain’s chair with one boot up.',
    box: [957, 23, 623, 417],
    speech: [
      { at: [980, 40], width: 210, text: 'So who’s in charge now?', tail: [[984, 80], [1030, 95], [961, 158]] },
      { at: [1158, 138], width: 122, text: 'I am.', tail: [[1268, 150], [1268, 176], [1326, 158]] },
      { at: [1364, 395], width: 208, text: 'Captain Brack', kind: 'label' },
    ],
  },
  {
    art: 'hand3',
    alt: 'Brack unlocks Moth’s handcuffs.',
    box: [20, 460, 623, 417],
    speech: [
      { at: [172, 470], width: 262, text: 'We’re in port in two days. You can get off there. Or there’s a bunk.', tail: [[390, 520], [390, 548], [426, 542]] },
      { at: [212, 652], width: 146, text: 'What does it pay?', tail: [[226, 670], [226, 698], [176, 640]] },
      { at: [500, 472], width: 136, text: 'It doesn’t.', tail: [[545, 510], [575, 510], [510, 566]] },
    ],
  },
  {
    art: 'hand4',
    alt: 'Kestrel 9 turns towards a dead convoy.',
    box: [663, 460, 917, 417],
    speech: [
      { at: [683, 480], width: 320, text: 'Brack! We’ve got a job.', kind: 'wire' },
      { at: [1222, 780], width: 346, text: 'That makes thirty-two of us. Somebody find him a hat.', tail: [[1275, 800], [1312, 800], [1208, 692]] },
    ],
  },
]

const u = (n: number) => `calc(var(--u) * ${n})`
// The panels up to this one are inked. The rest are still pencil.
export function speechPage(panels: Panel[], chapter: number, tools: string) {
  return `<div class="sheet strip spoken"><div class="page">${panels.map(({ art, alt, box: [x, y, w, h], speech }, i) => {
    const place = `left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)}`
    if (i > chapter) return `<section class="frame blank" style="${place}"></section>`
    const now = i === chapter
    // Lines arrive in the order they are said.
    const beat = (n: number) => `--beat:${(0.35 + n * 1.1).toFixed(2)}s`
    return `<section class="frame${now ? ' now' : ''}" style="${place}"><img src="${art}" alt="${alt}"></section>
      <div class="lines${now ? ' now" aria-live="polite' : ''}">${speech.map((s, n) => `<div class="utter" style="${beat(n)}">
        ${s.tail ? `<svg viewBox="0 0 1600 900" aria-hidden="true"><polygon points="${s.tail.map((p) => p.join()).join(' ')}"/></svg>` : ''}
        <p class="speech ${s.kind ?? ''}" style="left:${u(s.at[0])};top:${u(s.at[1])};width:${u(s.width)}">${s.text}</p></div>`).join('')}</div>`
  }).join('')}
    <div class="openingTools">${tools}</div></div></div>`
}
