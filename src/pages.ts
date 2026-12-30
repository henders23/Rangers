import { filmLayer, type Shot } from './cinematics.ts'
import { profiles } from './roster.ts'
import { portraitOf, recruits } from './recruits.ts'
import { sceneAlt } from './sceneArt.ts'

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
  kind?: 'wire' | 'label' | 'note'
}
export type Panel = { art: string; alt: string; box: [x: number, y: number, w: number, h: number]; speech: Speech[]; focus?: string }

// Moth, a raider taken alive, asks who is in charge.
export const newestHand: Panel[] = [
  {
    art: 'hand1',
    alt: 'Moth, in handcuffs, and Brack, with a mug, stand either side of an empty captain’s chair held together with tape.',
    box: [20, 23, 917, 417],
    speech: [
      { at: [258, 40], width: 178, text: 'Whose chair is that?', tail: [[284, 90], [330, 100], [250, 138]] },
      { at: [444, 40], width: 268, text: 'The captain’s. Mind the tape. It’s structural.', tail: [[680, 88], [680, 120], [736, 112]] },
    ],
  },
  {
    art: 'hand2',
    alt: 'Brack sits in the captain’s chair with one boot up.',
    box: [957, 23, 623, 417],
    speech: [
      { at: [980, 40], width: 210, text: 'So where’s the captain?', tail: [[984, 80], [1030, 95], [961, 158]] },
      { at: [1158, 138], width: 122, text: 'Here.', tail: [[1268, 150], [1268, 176], [1326, 158]] },
      { at: [1364, 395], width: 208, text: 'Captain Brack', kind: 'label' },
    ],
  },
  {
    art: 'hand3',
    alt: 'Brack unlocks Moth’s handcuffs.',
    box: [20, 460, 623, 417],
    speech: [
      { at: [172, 470], width: 262, text: 'We’re in port in two days. You can get off there. Or there’s a bunk.', tail: [[390, 520], [390, 548], [426, 542]] },
      { at: [212, 652], width: 146, text: 'I’ll take it. What’s it pay?', tail: [[226, 670], [226, 698], [176, 640]] },
      { at: [500, 472], width: 136, text: 'A share.', tail: [[545, 510], [575, 510], [510, 566]] },
    ],
  },
  {
    art: 'hand4',
    alt: sceneAlt('hand4'),
    box: [663, 460, 917, 417],
    speech: [
      { at: [683, 480], width: 320, text: 'Brack! A job on the public board.', kind: 'wire' },
      { at: [800, 780], width: 370, text: 'He’s staying. Nine of us now. Find him a hat.', tail: [[1090, 800], [1130, 815], [1200, 692]] },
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

// Somebody’s name, the first time you meet them.
export const label = (x: number, y: number, width: number, text: string): Speech => ({ at: [x, y], width, text, kind: 'label' })
// What the page says itself, in a box.
export const note = (x: number, y: number, width: number, text: string): Speech => ({ at: [x, y], width, text, kind: 'note' })
export const pane = (art: string, alt: string, box: Panel['box'], ...speech: Speech[]): Panel => ({ art, alt, box, speech })
// Which part of the picture to keep when the panel's a different shape.
export function focus<T extends Panel | Beat>(at: string, it: T): T {
  for (const p of 'panels' in it ? it.panels : 'art' in it ? [it as Panel] : []) p.focus = at
  return it
}
// Ways to cut up a page. Each is its panels in the order they're read.
export const cuts = {
  zigzag: [[20, 23, 917, 417], [957, 23, 623, 417], [20, 460, 623, 417], [663, 460, 917, 417]],
  zagzig: [[20, 23, 623, 417], [663, 23, 917, 417], [20, 460, 917, 417], [957, 460, 623, 417]],
  bigLeft: [[20, 23, 917, 854], [957, 23, 623, 417], [957, 460, 623, 417]],
  bigRight: [[20, 23, 623, 417], [20, 460, 623, 417], [663, 23, 917, 854]],
  wideTop: [[20, 23, 1560, 470], [20, 513, 770, 364], [810, 513, 770, 364]],
  wideFoot: [[20, 23, 770, 364], [810, 23, 770, 364], [20, 407, 1560, 470]],
  pair: [[20, 23, 770, 854], [810, 23, 770, 854]],
} satisfies Record<string, Panel['box'][]>

// People who aren't in the squad but do have a portrait.
export const faces: Record<string, string> = {
  Crane: 'face-crane',
  'Commander Vance': 'face-vance', 'Munoz, on the radio': 'face-munoz', 'Munoz, on the pipe': 'face-munoz', 'Grist, on the radio': 'who3', 'Sira, on the radio': 'who4', 'Juno, on the radio': 'who9', Munoz: 'face-munoz', Sarro: 'face-sarro', Dovi: 'face-dovi', Skarn: 'face-skarn',
  'Corporal Yale': 'face-yale', Tally: 'face-tally', 'War-Chief Vohn': 'face-vohn',
  'Major Pell': 'face-pell', 'Captain Rusk': 'face-rusk', 'Admiral Wray': 'face-wray',
  'Brother Clement': 'face-clement', 'The Assessor': 'face-assessor',
}
// Three in `profiles` signed on in Act 2, and the rest are for hire.
const late = ['face-yale', 'face-tally', 'face-vohn', ...recruits.map(portraitOf)]
// More than one picture of whoever talks most, with the crew busy behind them.
export const views: Record<number, string[]> = {
  0: ['brack1', 'brack2', 'brack3', 'brack4'], 1: ['who1', 'hask1'], 2: ['who2', 'teller1'], 3: ['who3', 'grist1'],
  4: ['who4', 'sira1'], 6: ['who6', 'dutch1'], 9: ['who9', 'juno1'], 10: ['who10', 'moth1', 'moth2', 'who10'],
}
// The line picks the picture, so it's always the same one for that line.
// `used` is what's already on the page, so nobody pulls the same face twice.
export function view(who: Who, line: string, used: string[] = []) {
  const all = typeof who === 'number' ? views[who] : undefined
  if (!all) return portrait(who)
  const from = line.length % all.length, turned = [...all.slice(from), ...all.slice(0, from)]
  return turned.find((name) => !used.includes(name)) ?? turned[0]
}
// Who else is in those pictures. They can't be in two places at once, or in one if they've died.
const behind: Record<string, number[]> = {
  brack1: [1, 6], brack2: [4, 10], brack3: [5, 9], brack4: [2, 3], hask1: [9], teller1: [3], sira1: [0], dutch1: [10], juno1: [4, 6], moth1: [0, 1],
}
export const showing = (people: number[]) => Object.keys(behind).filter((name) => behind[name].some((id) => people.includes(id)))
// A picture for everybody on each page of a comic that isn't drawn, and a new one each time until they run out.
export function casting(beats: Beat[], lost: number[] = []) {
  const used: string[] = []
  return beats.map((b) => 'cast' in b ? b.cast.map((who) => {
    if (typeof who === 'string') return faces[who]
    if (b.illustration?.startsWith('yard-')) return portrait(who)
    const others = showing([...b.cast.filter((id): id is number => typeof id === 'number' && id !== who), ...lost])
    const all = [...(views[who] ?? []), portrait(who)!].filter((name) => !others.includes(name)), line = b.lines.find(([id]) => id === who)?.[1] ?? ''
    // A new one, or else whichever was longest ago.
    const fresh = all.filter((name) => !used.includes(name)), name = fresh[line.length % fresh.length] ?? all.sort((a, z) => used.lastIndexOf(a) - used.lastIndexOf(z))[0]
    used.push(name)
    return name
  }) : [])
}
// Where the head is in each portrait, so a small frame can hold all of it. How far down it
// starts, how tall it is and where its middle is, all in picture widths.
const heads = [
  [0.17, 0.83, 0.52], [0.18, 0.64, 0.5], [0.05, 0.62, 0.47], [0.2, 0.5, 0.44], [0.22, 0.66, 0.53], [0.25, 0.58, 0.49],
  [0, 0.88, 0.5], [0, 0.98, 0.55], [0, 0.85, 0.43], [0, 0.74, 0.6], [0, 0.68, 0.47], [0, 0.58, 0.47],
  [0.05, 0.62, 0.5], [0.03, 0.62, 0.62], [0.03, 0.66, 0.52],
  ...recruits.map(() => [0, 0.9, 0.5]),
]
export const framing = (id: number) => {
  const [top, tall, mid] = heads[id] ?? [0, 1, 0.5]
  return `--top:${top};--tall:${tall};--mid:${mid}`
}
export const portrait = (who: Who) => (typeof who === 'number' ? late[who - 12] ?? 'who' + who : faces[who])

// Whoever's calling, however they're announced: 'Dovi, Free Delivery', or 'Sarro' on a bad line.
// A voice through a door stays a voice.
export const drawnFace = (who: string) => faces[who] ?? faces[who.split(', ')[0]]

// One click's worth of a comic. Either people talking, or a caption over a
// picture, or a drawn page inked up to one of its panels.
// A number is a place in `profiles`. A name is anybody else. `faces` has their portraits.
export type Who = number | string
export type Line = [who: Who, text: string]
export type Beat =
  // Who's on the left and who's on the right. At most three short lines.
  | { cast: [left: Who, right: Who]; lines: Line[]; illustration?: string }
  | { caption: string[]; picture?: string; lowLines?: number; faction?: boolean; timing?: Shot }
  // `all` puts the whole page up at once, for one click instead of one a panel.
  | { panels: Panel[]; shown: number; all?: boolean }
export const drawn = (panels: Panel[]): Beat[] => panels.map((_, shown) => ({ panels, shown }))
export const together = (panels: Panel[]): Beat => ({ panels, shown: panels.length - 1, all: true })
export const wordsOf = (b: Beat) =>
  'cast' in b ? b.lines.map((l) => l[1]) : 'caption' in b ? b.caption : (b.all ? b.panels : [b.panels[b.shown]]).flatMap((p) => p.speech.map((s) => s.text))

// Brack’s full account, available from his bunk after the rescue at Redline-9.
// Nobody gave them the ship. Vance had signed the order to scrap her, and finds out in Mission 2 that it didn't take.
export const virilon: Beat[] = [
  { picture: 'fire', lowLines: 2, caption: [
    'Virilon Beta.',
    'Our company got cut to pieces assaulting a Krell starbase.',
    'Then the Synths firebombed the base and everyone left standing.',
    'Two of us lived. Commander Vance, and me. I was on fire. He dragged me out.',
  ] },
  { picture: 'rollcall', lowLines: 1, caption: [
    'Then he wrote me down with the dead.',
    '“Killed in action. There you are, Brack. They can’t send you back now.”',
    'He stayed in the war. He’d got me out of it.',
  ] },
  { picture: 'enemy-alive', lowLines: 1, caption: [
    'I walked out across the battlefield. There was a Krell dying in a trench.',
    'Hask wanted to know whose side I was on.',
    '“Yours, if you’ll let go of that rifle.”',
  ] },
]

export const firstCoyotes: Beat[] = [
  ...virilon,
  { picture: 'first-spark', lowLines: 2, caption: [
    'Hask had about an hour left, and I’m no medic.',
    'I found a broken Synth medic in a wrecked aid station.',
    'I fixed what I could reach. “I am Grist. Put the wounded one down here.”',
    'Hask lived. Grist stayed to look for other wounded. I gave Hask his rifle back.',
  ] },
  { picture: 'breakers', lowLines: 1, caption: [
    'Hask and I needed a ship. Nobody was going to give us one.',
    'West of the aid station we found Kestrel 9 in a scrapyard. Condemned.',
    'We found Sira in the pilot’s seat, eating out of a tin.',
  ] },
  { picture: 'first-crew', lowLines: 2, caption: [
    'A patrol arrested me at the first station. Hask came in alone and got me out.',
    'Teller patched me up. We found Munoz at Tannery, then went back for Teller.',
    'We tracked down Grist. Dutch was seventh. Juno brought us in on landing lights.',
    'A patrol called us Coyotes as an insult. We painted it on the door.',
  ] },
]

// Somebody Brack points out: their name, and what he says about them. The last one makes room for the buttons.
const meet = (n: number, who: string, name: string, line: string, y = 735) => {
  const x = 20 + n * 316
  return focus('50% 0%', pane(who, name + '.', [x, 473, 296, 404], label(x + 12, y, 24 + name.length * 15, name), note(x + 12, y + 44, 266, line)))
}
export const warHistory: Beat[] = [
  { picture: 'recruits', lowLines: 2, caption: [
    'The Triune War:',
    'a grim conflict between man, robot and alien, for reasons few can remember.',
    'They told us it would be over in six months.',
    'That was twenty years ago.',
  ] },
  { picture: 'directorate', faction: true, lowLines: 1, caption: [
    'The Directorate',
    'Humans fight to end the tyranny of robot control,',
    'and the belligerence of the war-like Krell.',
  ] },
  { picture: 'synths', faction: true, lowLines: 1, caption: [
    'The Synths',
    'Machines who fight for order —',
    'countering the chaos and suffering inflicted by carbon-based life.',
  ] },
  { picture: 'krell', faction: true, lowLines: 2, caption: [
    'The Krell',
    'Proud warriors, fighting for the freedom to practise their way of life.',
    'Their parents died for their homes. Now their children are taking them back.',
    'Twenty years — all three sides are spent. Nobody’s winning.',
  ] },
]
export const mothAboard: Beat[] = [
  together([
    focus('50% 12%', pane('cell', 'Moth sits handcuffed on a bunk. Brack leans in the doorway with a mug.', [20, 23, 1560, 430],
      note(40, 43, 330, 'Kestrel 9. The brig. Now.'),
      say(700, 45, 340, 'Teller says you’ll keep the arm. Any questions?', [1150, 130]),
      label(40, 398, 250, 'Moth, our prisoner'),
      say(480, 190, 300, 'Are you going to shoot me?', [345, 215]),
      say(760, 300, 400, 'Hask’s already done that. Come and meet the others.', [1150, 170]))),
    meet(0, 'who2', 'Teller', 'Sewed your arm up. Say thank you.'),
    meet(1, 'who4', 'Sira', 'Finds the way in. Cheats at cards.'),
    meet(2, 'who1', 'Hask', 'Hit your arm. He was aiming for it.'),
    meet(3, 'who6', 'Dutch', 'Clears mines. She laid most of them.'),
    meet(4, 'who9', 'Juno', 'Hears everything.', 696),
  ]),
  together(newestHand),
]
export const originArchive: Beat[] = [...warHistory, ...firstCoyotes, ...mothAboard]

export const u = (n: number) => `calc(var(--u) * ${n})`
// A tail as a letterer would ink it: narrow where it leaves the balloon, bent a little, and stopping short of the mouth.
export function flick([a, b, tip]: [Point, Point, Point]) {
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = tip[0] - mid[0], dy = tip[1] - mid[1], long = Math.hypot(dx, dy)
  const reach = long > 260 ? 0.86 : 1, end: Point = [mid[0] + dx * reach, mid[1] + dy * reach]
  // Whichever side the mouth is, it bends the same way as the head it's pointing at.
  const bend = Math.min(16, long * 0.07) * (dx < 0 ? -1 : 1), wide = Math.min(1, 34 / Math.hypot(a[0] - b[0], a[1] - b[1]))
  const foot = ([x, y]: Point): Point => [mid[0] + (x - mid[0]) * wide, mid[1] + (y - mid[1]) * wide]
  const knee = ([x, y]: Point): Point => [(x + end[0]) / 2 - (dy / long) * bend, (y + end[1]) / 2 + (dx / long) * bend]
  const [p, q] = [foot(a), foot(b)], at = (...points: Point[]) => points.map((n) => n.map((v) => v.toFixed(1)).join()).join(' ')
  return `M${at(p)}Q${at(knee(p), end)}Q${at(knee(q), q)}Z`
}
// The panels up to this one are inked. The rest are still pencil.
// Lines arrive in the order they are said.
export const utter = (s: Speech, n: number) => `<div class="utter" style="--beat:${(0.35 + n * 1.1).toFixed(2)}s">
        ${s.tail ? `<svg viewBox="0 0 1600 900" aria-hidden="true"><path d="${flick(s.tail)}"/></svg>` : ''}
        <p class="speech ${s.kind ?? ''}" style="left:${u(s.at[0])};top:${u(s.at[1])};width:${u(s.width)}">${s.text}</p></div>`
export function speechPage(panels: Panel[], chapter: number, tools: string, all = false) {
  // Every line on the page takes its turn, so nobody answers before they're asked. Half the wait, or it'd never end.
  let said = 0
  return `<div class="sheet strip spoken${panels.length === 1 ? ' whole' : ''}"><div class="page">${panels.map(({ art, alt, box: [x, y, w, h], speech, focus }, i) => {
    const place = `left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)}`
    if (i > chapter) return `<section class="frame blank" style="${place}"></section>`
    const now = all || i === chapter
    return `<section class="frame${now ? ' now' : ''}" style="${place}"><img src="${art}" alt="${alt}"${focus ? ` style="object-position:${focus}"` : ''}></section>
      <div class="lines${now ? ' now" aria-live="polite' : ''}">${speech.map((s, n) => utter(s, all ? said++ / 2 : n)).join('')}</div>`
  }).join('')}
    <div class="openingTools">${tools}</div></div></div>`
}
// Two portraits and what they say. Stands in wherever a scene hasn't been drawn.
// Somebody with no portrait comes over the radio.
type Person = { name: string; role?: string; art?: string }
export function talkPage(cast: [Person, Person], lines: { side: 0 | 1; text: string }[], tools: string) {
  return `<div class="sheet strip chat"><div class="page" aria-live="polite">${cast.map((p, i) =>
    `<section class="frame ${i ? 'right' : 'left'}${p.art ? '' : ' void'}${lines.some((l) => l.side === i) ? '' : ' silent'}">${p.art ? `<img src="${p.art}" alt="">` : '<span class="wave" aria-hidden="true"></span>'}<p class="tag">${p.name}${p.role ? `<small>${p.role}</small>` : ''}</p></section>`).join('')}
    <div class="exchange">${lines.map((l, n) => `<p class="bubble ${l.side ? 'right' : 'left'}${cast[l.side].art ? '' : ' void'}" style="--beat:${(0.2 + n * 1.1).toFixed(2)}s">${l.text}</p>`).join('')}</div>
    <div class="openingTools">${tools}</div></div></div>`
}
export function captionPage(caption: string[], picture: string, tools: string, alt = '', lowLines = 0, faction = false, timing?: Shot) {
  return `<div class="sheet strip chat"><div class="page" aria-live="polite"><section class="frame whole${timing ? ' cinemaFrame' : ''}">${picture ? `<img src="${picture}" alt="${alt}">` : ''}${filmLayer(timing?.overlay)}</section>
    <div class="telling${faction ? ' faction' : ''}${lowLines ? ' split' : ''}">${caption.map((c, n) => `<p class="cap${n === caption.length - lowLines ? ' lower' : ''}${n && n === caption.length - 1 ? ' rust' : ''}" style="--beat:${(0.2 + n * (faction ? 1.1 : 1.6)).toFixed(2)}s">${c}</p>`).join('')}</div>
    <div class="openingTools">${tools}</div></div></div>`
}

// Keep the lettering beside the drawing so that different endings can share a panel.
export function illustratedPage(id: string, picture: string, lines: Line[], tools: string) {
  const dialogue = lines.map(([who, text]) => {
    const name = typeof who === 'number' ? profiles[who].name : who
    return `<p class="${typeof who === 'string' ? 'transmission' : ''}"><b>${name}</b>${text}</p>`
  }).join('')
  const location = id === 'yard-claim' ? 'Breaker’s yard' : id === 'yard-relays' ? 'Tannery · Open channel' : ''
  return `<div class="sheet strip illustrated${location ? ' yardScene' : ''}"><div class="page" aria-live="polite">
    ${location ? '<span class="yardLocation">' + location + '</span>' : ''}
    <section class="frame"><img src="${picture}" alt="${sceneAlt(id)}"></section>
    <div class="dialogue">${dialogue}</div>
    <div class="openingTools">${tools}</div></div></div>`
}
