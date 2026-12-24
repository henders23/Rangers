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

// One click's worth of a comic. Either people talking, or a caption over a
// picture, or a drawn page inked up to one of its panels.
// A number is a place in `profiles`. A name is somebody with no portrait yet.
export type Who = number | string
export type Line = [who: Who, text: string]
export type Beat =
  // Who's on the left and who's on the right. At most three short lines.
  | { cast: [left: Who, right: Who]; lines: Line[] }
  | { caption: string[]; picture?: string }
  | { panels: Panel[]; shown: number }
export const drawn = (panels: Panel[]): Beat[] => panels.map((_, shown) => ({ panels, shown }))
export const wordsOf = (b: Beat) =>
  'cast' in b ? b.lines.map((l) => l[1]) : 'caption' in b ? b.caption : b.panels[b.shown].speech.map((s) => s.text)

const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Moth = 10
// The opening: the war, the ship, the crew, then the job.
export const thirtyTwo: Beat[] = [
  { picture: 'war1', caption: ['We were told the war would be over in 3 months.', 'That was 20 years ago.'] },
  { picture: 'war1', caption: ['The Directorate fights tyranny.', 'The Synths fight for order.', 'The Krell fight for their way of life.'] },
  { picture: 'war1', caption: ['Nobody’s winning.', 'But somebody always has to pick up the pieces...'] },
  { cast: [Brack, Moth], lines: [[Brack, 'And that’s the war. Any questions?'], [Moth, 'Are you going to shoot me?'], [Brack, 'That’s not about the war.']] },
  { cast: [Brack, Moth], lines: [[Brack, 'This is Kestrel 9. Six years ago they sent her to be scrapped.'], [Moth, 'What happened?'], [Brack, 'We err... missed the turning.']] },
  { cast: [Brack, Moth], lines: [[Moth, 'This bit’s Krell.'], [Brack, 'That bit’s Synth. The door’s from a hotel in Castigon Prime.']] },
  { cast: [Brack, Moth], lines: [[Brack, 'We’re deserters, mostly. The navies call us Coyotes.'], [Brack, 'We liked it. We painted it on the door.']] },
  { cast: [Hask, Moth], lines: [[Moth, 'That’s the one who shot me!'], [Hask, 'In the arm. You are welcome.']] },
  { cast: [Teller, Moth], lines: [[Teller, 'Hask puts the holes in, and I sew them up. It’s a system that works.'], [Teller, 'Now hold still......']] },
  { cast: [Grist, Moth], lines: [[Grist, 'I still count the wounded. You are number eleven.'], [Moth, 'Eleven this year?'], [Grist, 'It has been a quiet week.']] },
  { cast: [AX4, Sira], lines: [[AX4, 'You have five kings.'], [Sira, 'It’s a big galaxy.']] },
  ...drawn(newestHand),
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
// Two portraits and what they say. Stands in wherever a scene hasn't been drawn.
// Somebody with no portrait stands against the light, or comes over the radio.
type Person = { name: string; role?: string; art?: string; shade?: string }
export function talkPage(cast: [Person, Person], lines: { side: 0 | 1; text: string }[], tools: string) {
  return `<div class="sheet strip chat"><div class="page" aria-live="polite">${cast.map((p, i) =>
    `<section class="frame ${i ? 'right' : 'left'}${lines.some((l) => l.side === i) ? '' : ' silent'}">${p.art ? `<img src="${p.art}" alt="">` : p.shade ? `<img class="shade" src="${p.shade}" alt="">` : '<span class="wave" aria-hidden="true"></span>'}<p class="tag">${p.name}${p.role ? `<small>${p.role}</small>` : ''}</p></section>`).join('')}
    <div class="exchange">${lines.map((l, n) => `<p class="bubble ${l.side ? 'right' : 'left'}" style="--beat:${(0.2 + n * 1.1).toFixed(2)}s">${l.text}</p>`).join('')}</div>
    <div class="openingTools">${tools}</div></div></div>`
}
export function captionPage(caption: string[], picture: string, tools: string) {
  return `<div class="sheet strip chat"><div class="page" aria-live="polite"><section class="frame whole">${picture ? `<img src="${picture}" alt="">` : ''}</section>
    <div class="telling">${caption.map((c, n) => `<p class="cap${n && n === caption.length - 1 ? ' rust' : ''}" style="--beat:${(0.2 + n * 1.6).toFixed(2)}s">${c}</p>`).join('')}</div>
    <div class="openingTools">${tools}</div></div></div>`
}
