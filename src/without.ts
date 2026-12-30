import { cuts, drawn, focus, pane, say, together, wire, type Beat, type Line, type Panel, type Speech, type Who } from './pages.ts'
import { profiles } from './roster.ts'

// The story without somebody in it. Anybody but Brack, Sira, Juno and Munoz can be dead by any page, so every picture
// with one of the others in it is listed here, with what to show and say instead. Nothing here is drawn specially:
// they're crops of the same pictures, cut by art/tools/without.py.
const Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Juno = 9, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14, Brack = 0
export type Gone = ReadonlySet<number>
// Who's in each picture. Sira, Juno and Munoz never leave the ship, so they're not worth writing down.
export const pictured: Record<string, number[]> = {
  'range-lesson': [Hask, Moth], graves: [Hask], watchers: [Teller, Grist], redline: [Teller, Grist], radio: [Hask], underice: [Hask],
  glass: [Teller, Grist], tape: [Moth, Dutch, AX4], 'pulse-check': [Grist], 'mended-sleeve': [Dutch, Moth],
  'haven-market': [Hask], 'haven-bowl': [Grist], bake: [Moth], climb: [Grist], yale: [Moth], whistle: [Grist, Moth],
  finger: [AX4], alone: [Hask], lookback: [Hask, Teller, Grist, Moth], 'lookback-bunks': [Teller, Grist, Moth], 'lookback-hask': [Hask], chart: [AX4], kit: [Moth], cleaning: [Moth, Dutch, Teller], tally: [AX4, Hask, Moth], receipts: [Grist],
  rusk: [Dutch], vohn: [Hask], listening: [Moth, Teller, Grist], faces: [Hask, Moth, Teller, Grist], slice: [Moth], names: [Grist],
  scouts: [Vohn, AX4], invoices: [Tally], borrow: [Grist], ladder: [Teller, Grist], castigondoor: [Moth, Dutch], turnguns: [Yale], tidying: [Yale],
  facing: [Vohn], quarter: [Tally], ownships: [Vohn, Hask], namesread: [Grist, Teller],
  'hask-salute': [Hask], 'hask-rank': [Hask], 'hask-pin': [Hask], 'hask-ramp': [Hask], drumdoor: [Vohn], hears: [Hask, Teller], allradios: [Dutch, Hask, Moth],
  stairs: [Vohn], rota: [Hask, Dutch, Ossa, Mule], cheering: [Hask, Moth], speech: [Moth, Dutch], 'late-krell': [Vohn], 'always-a-point': [Hask, Teller],
  shelost: [Moth],
  'redline-teller': [Teller], 'redline-grist': [Grist], 'glass-teller': [Teller], 'glass-grist': [Grist], 'cleaning-three': [Dutch], 'tally-two': [AX4],
  'faces-hask': [Hask], 'faces-moth': [Moth], 'faces-teller': [Teller], 'faces-grist': [Grist], 'scouts-ax4': [AX4], 'scouts-vohn': [Vohn],
  'ladder-two': [Grist], 'castigondoor-dutch': [Dutch], 'castigondoor-moth': [Moth], 'namesread-grist': [Grist], 'hears-hask': [Hask],
  bridge: [Dutch], cover: [Hask, Grist],
}
export const missing = (art: string, gone: Gone) => (pictured[art] ?? []).some((i) => gone.has(i))

type Swap = [art: string, alt: string, ...speech: Speech[]]
// The first of these with nobody missing from it goes in the same panel.
const panels: Record<string, Swap[]> = {
  graves: [['graves-sira', 'Sira hauls the controls over as a frozen glove hits the window.',
    wire(1300, 37, 262, 'I can’t tell who won.'),
    say(977, 353, 330, 'I can. Nobody came back for them.', [1275, 310])]],
  watchers: [['watchers-two', 'Brack kneels by the chair on the ruined bridge. There’s nobody else there.',
    say(34, 474, 330, 'It’s too late for me now, Brack, but there’s something I need you to do…', [435, 600])]],
  redline: [
    ['redline-teller', 'Teller at a sealed door on a burning ship. There’s a hand on the glass.',
      wire(50, 45, 440, 'That reactor’s got ninety seconds!'),
      say(440, 700, 440, 'There are nine people behind this door, including Krell.', [1050, 560]),
      say(1090, 45, 430, 'Brack! What do we do!')],
    ['redline-grist', 'Grist at a sealed door on a burning ship. There’s a hand on the glass.',
      wire(50, 45, 440, 'That reactor’s got ninety seconds!'),
      say(1080, 45, 480, 'There are nine people behind this door, including Krell.', [900, 300]),
      say(1140, 740, 400, 'Captain. What do we do?')],
    ['scene-rescue', 'A sealed door on a burning ship. There are faces at the glass.',
      wire(50, 45, 440, 'That reactor’s got ninety seconds!'),
      wire(50, 185, 440, 'There are nine people behind that door, and some of them are Krell.'),
      wire(50, 740, 400, 'Brack! What do we do!')],
  ],
  glass: [
    ['glass-teller', 'Teller confronts a mass of human faces joined by shards of black glass.',
      say(60, 60, 380, 'That’s three people.', [190, 480]),
      say(60, 720, 480, 'It’s this black glass. It’s grown right through them.'),
      say(1130, 640, 420, 'It’s one now. I don’t know how you’d count it.')],
    ['glass-grist', 'Grist confronts a mass of human faces joined by shards of black glass.',
      say(60, 60, 380, 'That’s three people.'),
      say(60, 720, 480, 'It’s this black glass. It’s grown right through them.'),
      say(1000, 45, 540, 'It is one now. I do not know how to count it.', [1470, 380])],
    ['glass-alone', 'A mass of human faces joined by shards of black glass.',
      say(60, 60, 380, 'That’s three people.'),
      say(60, 720, 480, 'It’s this black glass. It’s grown right through them.'),
      say(1130, 640, 420, 'It’s one now. I don’t know how you’d count it.')],
  ],
  tape: [['room-radio', 'A tape turns on the recorder in the radio room. The chair’s empty.',
    wire(50, 643, 640, 'Whenever one side starts to win, something stops it. Every time.'),
    wire(50, 753, 520, 'We’ve checked. Is anybody getting this?')]],
  yale: [['yale-door', 'Yale stands in front of a steel door with a rifle. Brack has stopped dead.',
    say(34, 474, 280, 'I’m supposed to be guarding this door.', [165, 640])]],
  whistle: [['whistle-two', 'Yale looks hard at the ceiling. Behind them, Brack slips through the door.',
    say(683, 474, 420, 'I’m going to go and guard that one. For about a minute.', [1200, 640])]],
  finger: [['locked-slate', 'Brack puts the slate away in a locker.', say(35, 340, 330, 'The file says you’re both right.', [250, 200])]],
  alone: [['alone-brack', 'The empty mess. Brack sits on the floor against the overturned table.',
    say(350, 47, 320, 'There’s a name on it now.'),
    say(190, 135, 320, 'What will you tell them?')]],
  lookback: [
    ['lookback-hask', 'Hask looks back from the door.', say(972, 474, 220, 'That is not an answer.', [1415, 705])],
    ['lookback-bunks', 'The crew sit apart on their bunks. Nobody’s talking.', say(972, 474, 280, 'That’s not an answer.')],
    ['lookback-brack', 'Brack sits on a bunk with his hands together, and looks at the floor.', say(1285, 474, 280, 'That’s not an answer.')]],
  chart: [['chart-sira', 'Mugs jump on the chart as Sira points.',
    say(55, 60, 425, 'A Synth convoy is carrying black glass to the front line.', [560, 200]),
    say(70, 713, 440, 'It isn’t in anybody’s books. We’ve looked.')]],
  kit: [['kit-brack', 'Brack hauls a strap tight.',
    say(60, 46, 480, 'Is that what Vance was hiding?'),
    say(1230, 640, 230, 'Some of it.', [1130, 390]),
    say(80, 733, 470, 'Right. Let’s go and get it, then.')]],
  cleaning: [
    ['cleaning-three', 'Brack cleans a rifle. Dutch watches from the counter.',
      say(980, 53, 520, 'So what’s the bounty on this one?', [1330, 320]),
      say(760, 640, 150, 'Big.', [600, 330]),
      say(1130, 713, 340, 'You said that quickly.')],
    ['cleaning-brack', 'Brack cleans a rifle, and doesn’t look up.',
      say(60, 53, 420, 'So what’s the bounty on this one?'),
      say(1330, 400, 150, 'Big.', [1060, 480]),
      say(60, 713, 340, 'You said that quickly.')],
  ],
  tally: [
    ['tally-two', 'AX-4 crouches down to talk to Tally, between towers of crates.',
      say(255, 35, 230, 'I reported it as a mistake.', [381, 206]),
      say(34, 353, 230, 'What did they say?', [268, 256]),
      say(405, 358, 225, 'That it was not a mistake.', [412, 285])],
    ['tally-alone', 'Tally looks up from its account book, between towers of crates.',
      say(410, 35, 215, 'I reported it as a mistake.', [330, 215]),
      say(34, 35, 200, 'What did they say?'),
      say(405, 358, 225, 'That it was not a mistake.', [335, 265])],
  ],
  receipts: [['receipts-two', 'Paper receipts pour out of a crate round Brack’s boots.',
    say(34, 472, 230, 'Can you prove any of this?', [440, 520]),
    say(34, 760, 400, 'I have kept all of the receipts. Nobody has ever asked before.', [75, 660])]],
  rusk: [['rusk-three', 'Captain Rusk fills the big screen on the bridge. Sira, Brack and Juno look up at him.',
    say(34, 37, 270, 'Kestrel 9? You again. Was that your distress call?', [610, 250]),
    say(34, 178, 250, 'Are you in distress?', [610, 330]),
    say(34, 300, 230, 'Give it a minute.', [370, 400])]],
  vohn: [['vohn-alone', 'War-Chief Vohn glares out of a throne of bones.',
    say(971, 472, 290, 'Which side is that ship on?', [1290, 610]),
    wire(1300, 474, 260, 'Neither. It’s very tiring.')]],
  listening: [['listening-two', 'Brack grips the radio with both hands. Juno stands frozen behind him.',
    wire(44, 43, 330, 'You made them look up. That was unkind.'),
    wire(410, 43, 350, 'You don’t ask a field if it’s ready, Captain.'),
    wire(200, 780, 420, 'I’d like you to see what it costs.')]],
  scouts: [
    ['scouts-vohn', 'Vohn stands on the bridge. Through a porthole, a broken black ship drifts towards the forge.',
      say(560, 35, 430, 'My scouts followed a black ship here. It went in broken.', [430, 300]),
      say(1130, 60, 380, 'And it came out mended?'),
      say(575, 215, 330, 'It came out. My scouts did not.', [430, 330])],
    ['scouts-ax4', 'AX-4 stands on the bridge. Through a porthole, a broken black ship drifts towards the forge.',
      say(120, 40, 430, 'Vohn’s scouts followed a black ship here. It went in broken.'),
      say(860, 40, 380, 'And it came out mended?', [1200, 370]),
      say(120, 740, 370, 'It came out. The scouts didn’t.')],
    ['scouts-window', 'Through a porthole, a broken black ship drifts towards the forge.',
      say(60, 40, 430, 'Vohn’s scouts followed a black ship here. It went in broken.'),
      say(1130, 40, 380, 'And it came out mended?'),
      say(60, 740, 370, 'It came out. The scouts didn’t.')],
  ],
  invoices: [['invoices-assessor', 'A torrent of paper wraps itself round the Assessor.',
    wire(32, 472, 300, 'You’ve mended eleven ships that you never built. Tally kept the invoices.'),
    say(478, 700, 154, 'WHO IS THIS?', [430, 545]),
    wire(32, 795, 235, 'Friends of Tally’s.')]],
  borrow: [['borrow-assessor', 'The Assessor points at the place where Grist would have been standing.',
    say(400, 468, 230, 'YOUR MEDIC COUNTED EVERY WOUNDED PERSON IT EVER MET.', [355, 525]),
    say(462, 715, 168, 'It did. We kept the book.'),
    say(30, 770, 330, 'WE HAVE NEVER COUNTED. WE WOULD LIKE TO BORROW IT.')]],
  ladder: [
    ['ladder-two', 'Grist holds on to its book. Brack looks round.',
      say(682, 640, 273, 'They want to borrow Grist?'),
      say(1170, 700, 380, 'That, or a quarter of what we earn.', [1290, 570]),
      say(690, 760, 395, 'Grist isn’t a ladder, Captain.')],
    ['room-ward', 'Grist’s ward. The bed’s made and the lamp is on.',
      say(690, 590, 300, 'They want Grist’s book?'),
      say(1170, 590, 380, 'That, or a quarter of what we earn.'),
      say(690, 700, 395, 'It’s all we’ve got left of it, Captain.')],
  ],
  castigondoor: [
    ['castigondoor-dutch', 'Dutch puts a finger to her lips, next to the wooden hotel door riveted into the bulkhead.',
      say(36, 34, 355, 'Castigon? Isn’t that where our door’s from?'),
      say(400, 34, 240, 'Nobody mention the door, love.', [290, 270])],
    ['castigondoor-moth', 'Moth grins and thumbs over his shoulder.',
      say(36, 34, 330, 'Castigon? Isn’t that where our door’s from?', [560, 230]),
      say(36, 340, 355, 'Nobody mention the door.')],
    ['castigondoor-door', 'A wooden hotel door, riveted into Kestrel 9’s bulkhead.',
      say(36, 34, 355, 'Castigon? Isn’t that where our door’s from?'),
      say(560, 340, 355, 'Nobody mention the door.')],
  ],
  turnguns: [['turnguns-juno', 'Juno points out of the viewport as Castigon Ring’s massive defence guns swivel outward.',
    say(32, 470, 325, 'The city’s guns are turning round. They’re pointing at Wray.', [325, 650]),
    say(390, 470, 240, 'They can’t. Somebody’d need the grid key.'),
    say(32, 795, 250, 'Who’s got the grid key?', [305, 690])]],
  tidying: [['tidying-pell', 'Major Pell smiles faintly on the intercepted monitor as he turns the brass grid key.',
    say(680, 474, 330, 'Captain Brack. I don’t see Corporal Yale.', [1175, 560]),
    say(1290, 474, 270, 'Major Pell? What are you doing down there?'),
    say(1290, 725, 165, 'Tidying.', [1220, 580])]],
  facing: [['facing-wray', 'Admiral Wray stands at the bare ballroom table with her officers. Captain Brack looks up at her.',
    say(52, 36, 480, 'Vohn lost six thousand at Redline-9. You ordered the volley.', [215, 470]),
    say(1040, 36, 480, 'They were leaving. I gave the order to fire anyway.', [800, 230]),
    say(52, 735, 480, 'So they turned back, and bled four thousand of yours.')]],
  quarter: [['quarter-screen', 'The Assessor blazes indignantly on a bulkhead monitor.',
    say(48, 36, 510, 'FIRST REMITTANCE RECEIVED. FOUR CREDITS SHORT.', [985, 330]),
    say(1190, 40, 350, 'Deliberate. Tally taught us that one.'),
    say(48, 206, 395, 'NOTED. DO NOT DO IT AGAIN.', [985, 380])]],
  namesread: [
    ['namesread-grist', 'Grist sits hunched on a crate in Kestrel 9’s medbay.',
      say(48, 36, 520, 'I am back, Captain. The Collective asked for the final casualty count.', [1000, 330]),
      say(1170, 42, 365, 'Did you hand it over?'),
      say(48, 192, 425, 'No. I read them every name instead. Nine days straight.', [1000, 370])],
    ['quarter-screen', 'The Assessor looks down from a bulkhead monitor.',
      say(48, 36, 480, 'WE HAVE READ THE MEDIC’S BOOK. ALL OF IT. NINE DAYS.', [985, 330]),
      say(1210, 40, 330, 'And did you count yours?'),
      say(48, 226, 395, 'WE ARE STILL COUNTING.', [985, 380])],
  ],
  drumdoor: [['drumdoor-brack', 'Brack shouts, his shoulder against a buckling door.',
    say(230, 36, 440, 'The blood-drum! Vohn said they only strike it when the hull’s already lost!', [360, 330]),
    say(500, 715, 270, 'Then who’s hammering it?'),
    say(36, 724, 320, 'Nobody alive. Get that door open.')]],
  hears: [
    ['hears-hask', 'Hask grips a rifle, listening to something.',
      say(828, 43, 338, 'Drum’s inside my skull. Telling me to turn the rifle on the squad.', [1130, 215]),
      say(1235, 43, 325, 'Keep your safety on, Hask.'),
      say(828, 728, 370, 'Relax. I’ve ignored worse orders than this.', [1410, 640])],
    ['war-drum-krell', 'Krell warriors hold their heads in both hands beneath a throne.',
      say(828, 43, 338, 'It’s inside their heads. It’s telling them to shoot each other.'),
      say(1235, 43, 325, 'Safeties on. Nobody shoot anybody who’s holding their head.')],
  ],
}
// Pages that need laying out again. Whoever's left gets a panel each.
const atTheGlass = (gone: Gone): Panel[] => {
  const left = ([[Hask, 'hask', 'Hask'], [Sira, 'sira', 'Sira'], [Moth, 'moth', 'Moth'], [Teller, 'teller', 'Teller'], [Grist, 'grist', 'Grist']] as const).filter(([i]) => !gone.has(i))
  const wide = left.length > 2 ? Math.floor((1560 - 20 * (left.length - 1)) / left.length) : 480
  const row = left.map(([, art, name], i) => focus(art === 'sira' ? '100% 50%' : '50% 50%', pane('faces-' + art, name + ' looks out of the window. The fire lights up one side of the face.', [20 + i * (wide + 20), 23, wide, 854], ...(i ? [] : [wire(40, 63, Math.min(420, wide - 40), 'There. I did ask you to stop.')]))))
  const at = 20 + left.length * (wide + 20)
  return left.length > 2 ? row : [...row, focus('75% 50%', pane('halfway-gone', 'What’s left of Halfway, going dark.', [at, 23, 1580 - at, 854]))]
}
const pages: Record<string, (gone: Gone) => Beat[]> = {
  bake: () => drawn([
    pane('bake-dovi', 'Dovi holds out a burnt cake.', cuts.pair[0], say(40, 45, 400, 'For the crew! I baked it myself!', [440, 420])),
    pane('bake-sira', 'Sira covers her eyes.', cuts.pair[1], say(1190, 45, 370, 'Don’t eat the cake.', [1130, 420])),
  ]),
  // Two that are only about Grist.
  climb: () => [],
  names: () => [],
  faces: (gone) => [together(atTheGlass(gone))],
  slice: () => [together([
    pane('slice-sira', 'Sira sits in the mess and eats some of the last of the cake.', cuts.pair[0], say(40, 60, 330, 'It’s terrible.', [470, 260])),
    focus('50% 60%', pane('mess', 'Coats hang by a long mess table set with mugs. All the chairs are empty.', cuts.pair[1], say(1190, 720, 370, 'He’d have had two bits.'))),
  ])],
  allradios: () => [together([
    pane('allradios-brack', 'The screens explode into static behind Brack.', cuts.pair[0],
      wire(45, 36, 520, 'Three fleets under one roof, Captain. Nobody’s managed two in twenty years.'),
      say(330, 770, 430, 'We’re coming to tear your wires out.', [540, 560])),
    pane('black-rim', 'The Kestrel passes under a vast black curve cutting across the stars.', cuts.pair[1],
      wire(1045, 36, 505, 'Save the fuel. I’m already on my way to you.')),
  ])],
}
// Captions over a picture. No picture means the page goes.
const captions: Record<string, string> = { radio: 'radio-brack', underice: 'underice-brack', 'haven-market': 'haven-market-crowd' }
const rail: Record<string, string> = { rota: 'rota-brack', cheering: 'cheering-juno', speech: 'speech-brack' }
// Conversations somebody else can have. The rest don't happen.
type Talk = { cast: [Who, Who]; lines: Line[]; illustration: string }
const talks: Record<string, Talk> = {
  moonlet: { illustration: 'moonlet', cast: [Juno, Brack], lines: [[Juno, '“Now.”'], [Brack, 'And what’s the right way to break it?'], [Juno, 'Turn everything up, then run.']] },
  stairs: { illustration: 'stairs-wray', cast: ['Admiral Wray', Brack], lines: [
    ['Admiral Wray', 'Somebody has to go in first. I don’t think they’ll be coming back.'], [Brack, 'Then it should be us.'], ['Admiral Wray', 'I was about to say that.']] },
  'late-krell': { illustration: 'arrive-krell', cast: ['Grave Debt', Brack], lines: [
    ['Grave Debt', 'We are still filling up. You left us until last.'], [Brack, 'How long will you be?'], ['Grave Debt', 'Too long. We will come anyway. For Vohn.']] },
}
const absentee = (gone: Gone) => (who: Who) => typeof who === 'number' && gone.has(who)
export function without(beats: Beat[], gone: Gone): Beat[] {
  if (!gone.size) return beats
  const done = new Map<Panel[], Panel[]>()
  const page = (list: Panel[]) => {
    const before = done.get(list)
    if (before) return before
    const after = list.map((p) => {
      const swap = missing(p.art, gone) && panels[p.art]?.find(([art]) => !missing(art, gone))
      return swap ? { art: swap[0], alt: swap[1], box: p.box, speech: swap.slice(2) as Speech[] } : p
    })
    done.set(list, after)
    return after
  }
  return beats.flatMap((b): Beat[] => {
    if ('panels' in b) {
      const again = b.panels.length === 1 && missing(b.panels[0].art, gone) && pages[b.panels[0].art]
      return again ? again(gone) : [{ ...b, panels: page(b.panels) }]
    }
    if ('cast' in b) {
      if (b.cast.some(absentee(gone))) {
        const other = talks[b.illustration ?? '']
        return other && !other.cast.some(absentee(gone)) ? [other] : []
      }
      const art = b.illustration ?? ''
      if (!missing(art, gone)) return [b]
      return rail[art] ? [{ ...b, illustration: rail[art] }] : []
    }
    if (!b.picture || !missing(b.picture, gone)) return [b]
    return captions[b.picture] ? [{ ...b, picture: captions[b.picture] }] : []
  })
}
// A picture on its own: the one behind a decision or a result.
const stills: Record<string, string> = { chart: 'chart-sira', borrow: 'borrow-assessor', cover: 'secondsun', bridge: 'bridge-three', 'range-lesson': 'mess' }
export const still = (art: string, gone: Gone) => missing(art, gone) ? stills[art] ?? art : art
// What somebody says after a job. If they're not here to say it, neither is Brack's answer.
const instead: Record<string, Line> = {
  'I can hear them knocking, Captain.': [Juno, 'They’re knocking, Captain. I can hear it on the suit radio.'],
  'I could be lent, Captain. I have been lent before. It is how I got the gun.': [Juno, 'It’s only a book, Captain. I know. I know it isn’t.'],
  'Six thousand of mine. Choose your words with care, Captain.': [Juno, 'Six thousand of them were Vohn’s. Choose your words carefully, Captain.'],
  'You know what I’m going to say, Captain.': [Sira, 'You know what Teller would say, Captain.'],
  'I would prefer it to be read. That is what a ledger is for.': [Juno, 'Tally wanted it read. That’s what a ledger’s for.'],
  'Sixty. I’ll need their names.': [Juno, 'Sixty. I’ve got all their names.'],
  'He says you’re all under arrest. Then he asked what was for tea.': [Juno, 'He says you’re all under arrest. Then he asked what was for tea.'],
}
// Somebody dead who's named in something said as if they weren't.
export const about = (text: string, dead: readonly number[]) => dead.some((i) => new RegExp('\\b' + profiles[i].name + '\\b').test(text))
export function spoken(lines: Line[], gone: Gone): Line[] {
  const out: Line[] = []
  let cut = false
  for (const line of lines) {
    if (absentee(gone)(line[0])) {
      const other = instead[line[1]]
      if (other) out.push(other)
      cut = !other
    } else if (!(cut && line[0] === Brack)) {
      out.push(line)
      cut = false
    }
  }
  return out
}
