import { cuts, drawn, pane, warHistory, type Beat, type Panel, type Speech } from './pages.ts'
import { sceneAlt } from './sceneArt.ts'

type Box = Panel['box']
type Line = (box: Box, at: [number, number]) => Speech
const whole: Box = [20, 23, 1560, 854]
// Where a point in a picture lands on the sheet, once the picture has been cropped to its panel.
// Points in a picture run from 0 to 1, so they don't move when the page is cut up differently.
function land([x, y, w, h]: Box, [fx, fy]: [number, number], [px, py]: [number, number]): [number, number] {
  const wide = Math.max(w, h * 16 / 9), tall = wide * 9 / 16
  const clamp = (v: number, least: number, most: number) => Math.max(least, Math.min(most, v))
  return [clamp(x + (w - wide) * fx / 100 + px * wide, x + 6, x + w - 6), clamp(y + (h - tall) * fy / 100 + py * tall, y + 6, y + h - 6)]
}
// A line of speech. Where the balloon sits in its panel, how wide it is, and whose mouth it comes from.
// Somebody out of the picture talks from its edge.
const say = (x: number, y: number, width: number, text: string, mouth: [number, number]): Line => (box, at) => {
  const tip = land(box, at, mouth), left = box[0] + x, top = box[1] + y
  // The tail starts under the middle of the balloon, on the side nearest the mouth.
  const cx = Math.max(left + 34, Math.min(left + width - 34, tip[0])), cy = top + 26
  const dx = tip[0] - cx, dy = tip[1] - cy, long = Math.hypot(dx, dy) || 1, nx = -dy / long * 17, ny = dx / long * 17
  return { at: [left, top], width, text, tail: [[cx + nx, cy + ny], [cx - nx, cy - ny], tip] }
}
const box = (kind: Speech['kind']) => (x: number, y: number, width: number, text: string): Line => ([left, top]) => ({ at: [left + x, top + y], width, text, kind })
const note = box('note')
type Shot = [art: string, focus: [number, number], ...lines: Line[]]
const middle: [number, number] = [50, 50]
// A page of panels, inked one at a time.
const page = (boxes: Box[], ...shots: Shot[]): Beat[] => drawn(shots.map(([art, at, ...lines], i) => ({
  ...pane(art, sceneAlt(art), boxes[i], ...lines.map((line) => line(boxes[i], at))), focus: at[0] + '% ' + at[1] + '%',
})))
const full = (art: string, ...lines: Line[]) => page([whole], [art, middle, ...lines])

export const yardIntro: Beat[] = [
  ...warHistory,
  // Virilon Beta
  ...page([[20, 23, 760, 417], [20, 460, 760, 417], [800, 23, 780, 854]],
    ['starbase-charge', [0, 20], note(18, 18, 330, 'Virilon Beta. The Krell starbase.')],
    ['both-look-up', middle, say(330, 330, 150, 'Synths!', [0.21, 0.45])],
    ['dragged-out', [78, 50]]),
  ...page(cuts.wideFoot,
    ['fire', middle, note(18, 18, 230, 'Two of us lived.')],
    ['rollcall', [50, 20], say(18, 18, 330, '“Killed in action.” There you are, Brack. They can’t send you back now.', [0.54, 0.42])],
    ['parting', [50, 42]]),
  ...page(cuts.wideTop,
    ['whose-side', [50, 28], say(560, 24, 330, 'Whose side are you on?', [0.695, 0.37])],
    ['enemy-alive', [50, 10], say(18, 18, 300, 'Yours, if you’ll let go of that rifle.', [0.66, 0.35])],
    ['carry-hask', [50, 12]]),
  // The aid station
  ...page(cuts.bigRight,
    ['empty-boxes', [60, 80]],
    ['first-spark', middle],
    ['grist-wakes', [20, 50],
      say(24, 24, 360, 'I’m Grist. Put him on the table.', [0.52, 0.3]),
      say(24, 590, 270, 'Your arm’s hanging off.', [0.265, 0.45]),
      say(400, 610, 330, 'Then you’ll have to hold the light.', [0.54, 0.32])]),
  ...page(cuts.zigzag,
    ['asleep-holding', middle],
    ['yard-rifle', middle],
    ['grist-stays', [70, 50],
      say(18, 18, 200, 'Coming, Grist?', [0.4, 0.38]),
      say(300, 320, 300, 'I can still hear somebody.', [0.72, 0.2])],
    ['yard-west', [50, 60],
      say(18, 24, 280, 'Your lines are east, Hask. I’m going west.', [0.37, 0.36]),
      say(640, 40, 220, 'I know. Slow down.', [0.6, 0.33])]),
  // The breakers' yard
  ...page(cuts.wideFoot,
    ['yard-ridge', [50, 60]],
    ['chalk-cross', [50, 40], say(440, 290, 280, 'This one at dawn.', [0.66, 0.5])],
    ['yard-claim', [50, 45],
      say(400, 235, 200, 'Does it fly?', [0.22, 0.6]),
      say(18, 385, 240, 'It’s got a roof.', [0.14, 0.62])]),
  ...full('fence-hole', say(60, 50, 420, 'Get her lights on. Then we’ll see.', [0.19, 0.47])),
]

