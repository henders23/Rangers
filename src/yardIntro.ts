import { cuts, drawn, pane, together, warHistory, type Beat, type Panel, type Speech } from './pages.ts'
import { sceneAlt } from './sceneArt.ts'

// An empty caption holds the picture for one beat. The reader can still pause or step back.
const panel = (picture: string, ...caption: string[]): Beat => ({ picture, lowLines: caption.length ? 1 : 0, caption })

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
const note = box('note'), wire = box('wire')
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

export const yardLaunch: Beat[] = [
  panel('clamp-breaks'),
  panel('yard-launch'),
  panel('cloudbreak'),
  panel('first-orbit'),
  panel('first-window'),
  ...full('crew-sira',
    say(870, 30, 400, 'I get off at Emberley.', [0.5, 0.47]),
    say(1080, 520, 330, 'What do I call you?', [1, 0.7]),
    say(60, 660, 170, 'Sira.', [0.46, 0.51])),
]

// Let the view settle before anybody speaks. The final frame waits for the player.
export const launchSeconds = [2.6, 2.2, 2.4, 5, 3.5]

export const emberley: Beat[] = [
  ...page(cuts.wideTop,
    ['juno-booth', [50, 45],
      note(24, 24, 280, 'Emberley Station'),
      say(640, 40, 390, 'Kestrel 9, this is Juno on traffic. Dock four’s yours.', [0.86, 0.41])],
    ['yard-dock', [50, 55]],
    ['sira-leaves', [100, 70]]),
  // Juno answers the patrol the way she answers everybody, so what happens next is her doing.
  ...page(cuts.wideFoot,
    ['ship-home', [50, 40],
      say(24, 24, 260, 'You could be home by morning.', [0.4, 0.38]),
      say(24, 280, 140, 'I know.', [0.3, 0.42])],
    ['dock-book', middle, say(400, 250, 300, 'Brack? Vance has you down as killed in action.', [0.67, 0.42])],
    ['juno-answers', [50, 60],
      wire(40, 330, 480, 'Patrol to traffic. The ship from Virilon Beta. Which dock?'),
      say(1190, 240, 160, 'Four.', [0.605, 0.57])]),
  ...page([[20, 23, 1560, 330], [20, 373, 1560, 504]],
    ['yard-caught', [70, 35], say(560, 18, 300, 'Another scrapyard coyote.', [0.78, 0.45])],
    ['marched-off', [50, 40]]),
  ...full('juno-warns',
    say(90, 50, 470, 'Krell. I told them where to find him.', [0.67, 0.42]),
    say(90, 210, 470, 'I can tell you where they’re taking him.', [0.67, 0.44])),
]

export const carried: Beat[] = [
  ...page(cuts.wideTop,
    ['takes-the-shot', [50, 72]],
    ['yard-carried', [0, 50],
      say(330, 18, 200, 'Whose side are you on?', [0.31, 0.4]),
      say(18, 290, 390, 'Yours. Let go of the rifle.', [0.2, 0.36])],
    ['hold-the-lamp', [50, 35],
      say(18, 18, 300, 'That Krell’s missed the last ship home.', [0.09, 0.36]),
      say(18, 215, 390, 'Then he can hold the light.', [0.4, 0.4])]),
  // Sira was on her way out.
  ...full('sira-stops'),
  ...page(cuts.zigzag,
    ['ward-queue', [50, 35],
      say(24, 24, 270, 'We could use a doctor, Teller.', [0.32, 0.36]),
      say(400, 328, 340, 'So could the six hundred people who live here.', [0.82, 0.47])],
    ['yard-coat', middle,
      say(18, 18, 215, 'Thought you were getting off here.', [0, 0.6]),
      say(350, 250, 130, 'I was.', [0.5, 0.24])],
    ['taped-card', [70, 50], note(325, 212, 160, 'If she knocks, call Munoz.')],
    ['yard-relays', [50, 25],
      say(18, 300, 325, 'Munoz, how long can we fly with that knocking?', [0.33, 0.47]),
      wire(480, 232, 400, 'Depends. Was that the good engine?')]),
]

export const quietNight: Beat[] = full('ward-stitches',
  say(1130, 60, 330, 'Who put those in?', [0.79, 0.45]),
  say(40, 620, 420, 'Grist. A field Synth. The breakers haven’t seen it.', [0.37, 0.25]),
  say(560, 640, 440, 'Try the sisters at Saint Agnes. They kept the lists.', [0.78, 0.47]))

export const gristReturns: Beat[] = [
  ...full('grist-bolted'),
  ...full('yard-grist',
    say(900, 50, 480, 'I told you to keep the weight off that leg.', [0.67, 0.4]),
    say(40, 620, 440, 'I did. Give me the cell. You’re coming home.', [0.3, 0.42])),
]

const painted = full('paint-coyote',
  say(1000, 40, 300, 'That’s a dog.', [0.85, 0.42]),
  say(560, 690, 300, 'It’s a coyote.', [0.735, 0.27]))

export const firstSignal: Beat[] = [
  ...page(cuts.wideFoot,
    ['up-the-ramp', [50, 60]],
    ['room-radio', [50, 60],
      say(18, 18, 300, 'Have you got a signals officer?', [0, 0.6]),
      say(610, 24, 130, 'No.', [1, 0.4]),
      say(18, 280, 220, 'I’ve noticed.', [0, 0.75])],
    ['first-crew', [50, 60], wire(24, 24, 480, 'Patrol to all stations. Where did those damn Coyotes go?')]),
  ...painted,
  ...full('night-dial',
    say(60, 60, 440, 'I can switch it off while you sleep.', [0, 0.55]),
    say(60, 640, 400, 'Leave it on. Take the knob off.', [0.52, 0.4])),
  ...full('yard-juno',
    say(560, 50, 270, 'Quiet a second.', [0.69, 0.42]),
    say(40, 690, 200, 'What is it?', [0, 0.95]),
    say(560, 690, 420, 'Raider down. One life sign.', [0.7, 0.46])),
]

export const foundingScenes: Record<number, Beat[]> = {
  1: [
    ...page(cuts.bigRight,
      ['lights-on', [30, 50]],
      ['window-shadow', [60, 50], say(18, 60, 200, 'Somebody’s up there.', [0.34, 0.72])],
      ['dark-stair', [52, 50]]),
    ...page(cuts.zagzig,
      ['steaming-tin', [30, 50]],
      ['yard-tin', [50, 55]],
      ['yard-instruments', [50, 30], say(570, 14, 330, 'Mind the instruments.', [0.785, 0.42])],
      ['yard-light', [40, 50],
        say(18, 18, 230, 'Can you fly this thing?', [0, 0.45]),
        say(450, 250, 150, 'Can you?', [0.47, 0.5])]),
    ...full('searchlight',
      say(40, 40, 380, 'Where are you going?', [0.26, 0.27]),
      say(760, 640, 170, 'Away.', [0.435, 0.51]),
      say(60, 710, 230, 'That’ll do.', [0.265, 0.33])),
  ],
  2: yardLaunch,
  3: emberley,
  4: carried,
  5: page(cuts.wideFoot,
    ['engine-supper', [50, 40],
      say(250, 18, 270, 'Thought you said she was finished.', [0.25, 0.27]),
      say(470, 290, 280, 'Shut up a minute.', [0.55, 0.37])],
    ['engine-song', [50, 20]],
    ['engine-ramp', [50, 5],
      say(900, 24, 330, 'Where are you going?', [0.85, 0.33]),
      say(24, 330, 420, 'You’re not taking her out without me.', [0.5, 0.2])]),
  6: [
    ...full('juno-hides',
      say(120, 40, 560, 'Brack, it’s Juno. They pulled your hospital file.', [0.21, 0.5]),
      wire(640, 330, 380, 'What did Teller tell them?'),
      say(560, 620, 360, 'To try the morgue.', [0.23, 0.52])),
    ...full('turning-back',
      say(960, 40, 370, 'How much are they offering?', [0.825, 0.44]),
      say(440, 150, 200, 'Nothing.', [0.225, 0.24]),
      say(1090, 640, 400, 'Then why are we turning round?', [0.84, 0.48]),
      say(130, 700, 460, 'He didn’t ask us for anything either.', [0.4, 0.48])),
  ],
  7: page(cuts.wideFoot,
    ['ward-closed', middle],
    ['ward-brothers', middle],
    ['ward-beds', [50, 20],
      say(40, 30, 220, 'How many beds?', [0.29, 0.37]),
      say(1180, 200, 340, 'On the ship? Two, I think.', [0.7, 0.28]),
      say(40, 380, 270, 'We’ll need four.', [0.29, 0.4])]),
  8: full('freight-number',
    say(660, 40, 430, 'Sister, that’s a freight number.', [0.51, 0.34]),
    say(1130, 120, 380, 'That’s how they shipped them.', [0.72, 0.46]),
    note(500, 735, 440, 'FIELD MEDIC / Reassigned to gunnery'),
    say(30, 600, 420, 'It was still looking for wounded when we left. Who gave them the right?', [0.37, 0.5])),
  9: full('hask-hears',
    wire(60, 40, 520, '…keep the weight off it. Next patient, please.'),
    say(60, 660, 180, 'Hask?', [0.21, 0.4]),
    say(560, 700, 400, 'That’s Grist. My turn.', [0.63, 0.47])),
  10: gristReturns,
  11: [
    ...full('bunk-short',
      say(60, 40, 480, 'Dutch, you’ve been paid. Why are you still here?', [0, 0.3]),
      say(860, 180, 400, 'He’s measuring me for a bunk.', [0.4, 0.42])),
    ...page([[20, 23, 1560, 417], [20, 460, 1560, 417]],
      ['landing-lights', [50, 45],
        say(640, 20, 440, 'Three short flashes. Wait. There they go again.', [0.72, 0.43]),
        say(200, 320, 220, 'That’s Juno.', [0, 0.65])],
      ['light-switches', [50, 38]]),
  ],
  12: firstSignal,
}

// How the Coyotes started, for reading again from Brack's bunk. The same pages, each put up whole.
export const origins: Beat[] = [...yardIntro, ...foundingScenes[1], ...emberley, ...carried, ...gristReturns, ...painted]
  .flatMap((b) => !('panels' in b) ? [b] : b.shown === b.panels.length - 1 ? [together(b.panels)] : [])

// The breaker at Tannery takes one look at the engine.
export const workshop: Beat[] = page([[20, 23, 1000, 854], [1040, 23, 540, 854]],
  ['engine-lamp', [55, 50], say(40, 740, 290, 'She’s finished.', [0.685, 0.61])],
  ['face-munoz', [50, 0], say(30, 610, 330, 'Hang on. Where did you get this engine?', [0.575, 0.49])])

// What's due where they are now. `joins` is somebody coming aboard, which moves the story on by itself.
export type FoundingScene = { key: string; beats: Beat[]; joins?: boolean }
export function nextFoundingScene(leg: number, care: string, heard: string[], port: string): FoundingScene | undefined {
  const due = (n: number, here = true) => here && !heard.includes('founders-' + n) ? { key: 'founders-' + n, beats: foundingScenes[n] } : undefined
  if (leg === 2) return due(1) ?? due(2)
  if (leg === 4) return port === 'tannery' ? { key: 'founders-5', beats: [...workshop, ...foundingScenes[5]], joins: true } : due(4)
  if (leg === 6 && port === 'emberley') return { key: 'founders-7', beats: foundingScenes[7], joins: true }
  // First the passenger choice. The next conversation is aboard.
  if (leg === 7 && care && !heard.includes('founders-stitches')) return { key: 'founders-stitches', beats: quietNight }
  if (leg === 9) return due(8, port === 'stagnes') ?? due(9, port === 'reach')
  // Juno's lights, and then Juno.
  if (leg === 12) return due(12) && { key: 'founders-12', beats: [...due(11)?.beats ?? [], ...firstSignal] }
  return leg === 3 || leg === 10 ? due(leg) : undefined
}
