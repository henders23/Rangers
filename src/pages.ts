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

// One picture across the whole page, with people speaking in it.
export const scene = (art: string, alt: string, ...speech: Speech[]): Beat => ({ panels: [{ art, alt, box: [20, 23, 1560, 854], speech }], shown: 0 })
// A line in one of those pictures. `mouth` is where the tail points.
export function say(x: number, y: number, width: number, text: string, mouth?: Point): Speech {
  if (!mouth) return { at: [x, y], width, text }
  const cx = x + width / 2, cy = y + 45, dx = mouth[0] - cx, dy = mouth[1] - cy, long = Math.hypot(dx, dy)
  const nx = (-dy / long) * 34, ny = (dx / long) * 34
  return { at: [x, y], width, text, tail: [[cx + nx, cy + ny], [cx - nx, cy - ny], mouth] }
}
export const wire = (x: number, y: number, width: number, text: string): Speech => ({ at: [x, y], width, text, kind: 'wire' })

// People who aren't in the squad but do have a portrait.
export const faces: Record<string, string> = {
  'Commander Vance': 'face-vance', 'Munoz, on the radio': 'face-munoz', Munoz: 'face-munoz', Sarro: 'face-sarro', Dovi: 'face-dovi',
  'Corporal Yale': 'face-yale', Tally: 'face-tally', 'War-Chief Vohn': 'face-vohn',
  'Major Pell': 'face-pell', 'Captain Rusk': 'face-rusk', 'Admiral Wray': 'face-wray',
}
// The last three in `profiles` signed on in Act 2.
const late = ['face-yale', 'face-tally', 'face-vohn']
export const portrait = (who: Who) => (typeof who === 'number' ? late[who - 12] ?? 'who' + who : faces[who])

// One click's worth of a comic. Either people talking, or a caption over a
// picture, or a drawn page inked up to one of its panels.
// A number is a place in `profiles`. A name is anybody else. `faces` has their portraits.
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

// The opening: the war, the ship, the crew, then the job.
const tour = 'Brack walks Moth, in handcuffs, down a corridor made from bits of Krell, Synth and human ships.'
export const thirtyTwo: Beat[] = [
  { picture: 'recruits', caption: ['We were told the war would be over in 3 months.', 'That was 20 years ago.'] },
  { picture: 'three', caption: ['The Directorate fights tyranny.', 'The Synths fight for order.', 'The Krell fight for their way of life.'] },
  { picture: 'wrecks', caption: ['Nobody’s winning.', 'But somebody always has to pick up the pieces...'] },
  scene('cell', 'Moth sits handcuffed on a bunk. Brack leans in the doorway with a mug.',
    say(610, 60, 400, 'And that’s the war. Any questions?', [1160, 165]),
    say(70, 90, 330, 'Are you going to shoot me?', [345, 250]),
    say(620, 255, 370, 'That’s not about the war.', [1155, 215])),
  scene('tour', tour,
    say(1130, 45, 430, 'This is Kestrel 9. Six years ago they sent her to be scrapped.', [1085, 210]),
    say(130, 60, 300, 'What happened?', [475, 235]),
    say(1190, 265, 350, 'We err... missed the turning.', [1095, 240])),
  scene('tour', tour,
    say(130, 60, 320, 'This bit’s Krell.', [475, 235]),
    say(1130, 45, 430, 'That bit’s Synth. The door’s from a hotel in Castigon Prime.', [1085, 210])),
  scene('door', 'Brack and Moth look up at a coyote’s head, badly painted on a hangar door.',
    say(60, 60, 440, 'We’re deserters, mostly. The navies call us Coyotes.', [690, 415]),
    say(60, 235, 400, 'We liked it. We painted it on the door.')),
  scene('hask', 'Moth points at Hask, who is cleaning a very long rifle.',
    say(400, 60, 380, 'That’s the one who shot me!', [320, 190]),
    say(800, 150, 300, 'In the arm. You are welcome.', [1130, 235])),
  scene('stitch', 'Teller sews up Moth’s arm.',
    say(50, 45, 520, 'Hask puts the holes in, and I sew them up. It’s a system that works.', [430, 200]),
    say(610, 230, 290, 'Now hold still......', [545, 290])),
  scene('count', 'Grist holds a tiny notebook. Moth looks up at it.',
    say(800, 45, 460, 'I still count the wounded. You are number eleven.', [715, 215]),
    say(1250, 225, 300, 'Eleven this year?', [1235, 420]),
    say(840, 330, 300, 'It has been a quiet week.', [715, 270])),
  scene('cards', 'AX-4 and Sira play cards. Sira has her boots up.',
    say(450, 200, 260, 'You have five kings.', [420, 270]),
    say(1170, 130, 330, 'It’s a big galaxy.', [1235, 325])),
  ...drawn(newestHand),
]

const u = (n: number) => `calc(var(--u) * ${n})`
// The panels up to this one are inked. The rest are still pencil.
export function speechPage(panels: Panel[], chapter: number, tools: string) {
  return `<div class="sheet strip spoken${panels.length === 1 ? ' whole' : ''}"><div class="page">${panels.map(({ art, alt, box: [x, y, w, h], speech }, i) => {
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
