import { shot } from './cinematics.ts'
import { bell, nell, tape } from './dovi.ts'
import type { Tale } from './tale.ts'
import { sceneAlt } from './sceneArt.ts'
import { cuts, drawn, focus, note, pane, say, scene, wire, type Beat } from './pages.ts'

// The comics for Missions 4 to 6. missions.ts says when each one plays.
// Some of them change with what you chose, so those are functions.
// Mission 4, on the way in.
export const firstDock = (source?: string): Beat[] => [
  shot('haven-port', { seconds: 4.5, score: 'bridge', overlay: 'dust', cue: ['transit', 0.25, 0.85] }, 'Halfway'),
  shot('haven-market', { seconds: 3.6, score: 'bridge', cue: ['step', 0.18, 1.08] }, 'Nobody’s flag and everybody’s prices.'),
  shot('haven-bowl', { seconds: 3.8, score: 'bridge' }, '“Same again?”', '“I’ve brought my own spoon this time.”'),
  shot('haven-child', { seconds: 6.8, score: 'bridge' }, ...(source
    ? ['“Dad! The Coyotes!”', '“How do you know it’s them?”', '“I saw the picture from ' + source + '!”']
    : ['“Dad! Can we get one like that?”', '“That one? We’d be pushing it home.”'])),
]
export const halfway: Beat[] = [
  { illustration: 'halfway-tab', cast: ['Nell', 0], lines: [
    [0, 'I’ve come to settle up.'], ['Nell', 'Oh, sit down. You can pay me next time.'],
  ] },
  { illustration: 'kit-engine', cast: ['Kit', 'Munoz'], lines: [
    ['Kit', 'You said if I could get this running you’d take me on.'],
    ['Munoz', 'I said if you could get it running in a tug.'], ['Kit', 'You never said that.'],
  ] },
  scene('bake', 'Dovi holds out a burnt cake. Moth is already eating it. Sira covers her eyes.',
    say(480, 45, 560, 'For the crew! I baked it myself!', [425, 362]),
    say(1130, 60, 420, 'Don’t eat the cake.', [1346, 208]),
    say(580, 673, 300, 'It’s all right.', [878, 423]),
    say(1020, 723, 330, 'It’s really not.', [1385, 476])),
  scene('climb', 'Grist stands very still on the dock while five children climb on it.',
    say(330, 45, 460, 'They asked if they could climb me. I have said yes.', [905, 165]),
    say(250, 210, 340, 'I am learning their names.')),
]

// Juno opens the slate, and the doors come down.
export const lockdown: Beat[] = [
  ...drawn([
    pane('juno', 'Juno, in the corner of a bar, stares at Vance’s slate.', cuts.pair[0],
      say(50, 47, 220, 'I’m in. Oh.', [225, 193])),
    pane('run', 'Juno drags Brack through the market by the arm.', cuts.pair[1],
      say(834, 47, 440, 'Brack, get everybody back to the ship.', [977, 227]),
      say(1210, 143, 340, 'Don’t run. Actually, run.')),
  ]),
  scene('lockdown', sceneAlt('lockdown'),
    say(430, 60, 520, 'This port is closed, by order of the Directorate!', [1380, 255])),
  ...drawn([
    pane('standoff', sceneAlt('standoff'), cuts.zigzag[0],
      say(322, 37, 275, 'Captain Brack. I’d like Commander Vance’s slate, please.', [205, 161]),
      say(650, 283, 200, 'Never met him.', [605, 126])),
    pane('pell', 'Pell smiles and pulls his glove straight.', cuts.zigzag[1],
      say(1202, 37, 190, 'He spoke of you very warmly.', [1180, 173])),
    pane('yale', 'Yale stands in front of a steel door with a rifle. Everybody has stopped dead.', cuts.zigzag[2],
      say(34, 474, 280, 'I’m supposed to be guarding this door.', [143, 568])),
    focus('50% 5%', pane('whistle', 'Yale walks away, looking hard at the ceiling. Behindthe crew slip through the door.', cuts.zigzag[3],
      say(1093, 474, 440, 'I’m going to go and guard that one. For about a minute.', [1029, 572]))),
  ]),
]

// What Vance signed. Ends on what to tell the crew.
export const signed: Beat[] = [
  scene('quarrel', 'The mess, with the table on its side. Krell on one side and humans on the other, shouting.',
    say(150, 45, 420, 'Your lot did Redline-9!', [490, 225]),
    say(1120, 60, 280, 'Your lot did!', [1095, 220])),
  ...drawn([
    pane('finger', sceneAlt('finger'), cuts.bigRight[0],
      say(315, 46, 300, 'The file supports both of you.', [224, 128])),
    pane('reading', sceneAlt('reading'), cuts.bigRight[1],
      say(40, 487, 230, 'Vance knew about the black ships.', [414, 645]),
      say(130, 800, 430, 'Somebody reported them eleven years ago, and he buried it.')),
    pane('order', 'An old signal order with a signature at the bottom.', cuts.bigRight[2],
      note(683, 43, 520, 'All vessels will disregard Post Forty.'),
      note(683, 97, 280, 'Vance, commanding.')),
  ]),
  shot('vance-medal', { seconds: 5, score: '' }, 'From Vance’s file  ·  The pit fire', '“For bringing eighty-three miners out alive.”'),
  shot('vance-letters', { seconds: 6, score: '' }, '“Commander, I’ve checked all eighty-three names again.”', '“Did you know there was a night shift?”'),
  ...drawn([
    pane('alone', 'The empty mess. Brack sits on the floor against the overturned table. Hask holds out the slate.', cuts.bigLeft[0],
      say(350, 47, 320, 'There is a name on it now.', [683, 262]),
      say(190, 135, 320, 'What will you tell them?')),
    pane('mug', 'Brack looks into an old mug.', cuts.bigLeft[1],
      say(1342, 103, 220, 'He pulled me out of a fire.', [1306, 256])),
    pane('lookback', 'Hask looks back from the door. The crew sit apart on their bunks.', cuts.bigLeft[2],
      say(1257, 474, 280, 'That is not an answer.', [1230, 576])),
  ]),
]

// Mission 5, on the way in.
export const convoy = (told: 'truth' | 'buried'): Beat[] => [
  shot('vance-hatch', { seconds: 7.2, score: '', cue: ['airlock', 0.2, 0.86] },
    '“Brack, I found two more men Vance listed as dead.”', '“Where?”', '“They just sent me this. From home.”'),
  focus('50% 15%', scene('chart', sceneAlt('chart'),
    say(55, 322, 425, 'A Synth convoy is carrying black glass to the front line.', [615, 205]),
    say(70, 713, 440, 'It is not in their books. I know their books.'))),
  told === 'truth'
    ? focus('50% 10%', scene('kit', sceneAlt('kit'),
      say(298, 46, 505, 'Is that what Vance was hiding?', [112, 136]),
      say(1260, 456, 230, 'Some of it.', [1265, 301]),
      say(80, 713, 470, 'Right. Let’s go and get it, then.', [122, 183])))
    : scene('cleaning', 'Moth and Brack clean rifles. Moth is smiling. Brack isn’t.',
      say(980, 53, 520, 'So what’s the bounty on this one?', [1361, 169]),
      say(580, 113, 150, 'Big.', [542, 210]),
      say(880, 673, 340, 'You said that quickly.', [1268, 481])),
]

// What the ledger says. Ends on who gets to read it.
export const ledger: Beat[] = [
  scene('ledger', 'Tally, a small robot clerk with an account book, floats between two long rows of crates.',
    say(400, 45, 520, 'Those are for the Directorate. Those are for the Krell.', [1000, 185]),
    say(330, 175, 480, 'The same number to each. Every month. For nine years.'),
    say(560, 640, 480, 'It goes into the guns. Both sides’ guns.')),
  ...drawn([
    pane('tally', 'AX-4 crouches down to talk to Tally, between towers of crates.', cuts.bigRight[0],
      say(255, 35, 230, 'I reported it as a mistake.', [381, 206]),
      say(34, 353, 230, 'What did they say?', [268, 256]),
      say(405, 358, 225, 'That it was not a mistake.', [412, 285])),
    pane('receipts', 'Paper receipts pour out of a crate round Brack’s boots. Grist reads one.', cuts.bigRight[1],
      say(200, 472, 230, 'Can you prove any of this?', [425, 526]),
      say(34, 760, 400, 'I have kept all of the receipts. Nobody has ever asked before.', [237, 726])),
    focus('65% 50%', pane('switch', 'Juno sits on the radio desk with the ledger, one finger over a switch. Brack leans in the door.', cuts.bigRight[2],
      say(683, 43, 420, 'I could put this on every channel there is, tonight.', [887, 193]),
      say(813, 788, 440, 'Or there’s an admiral who’d pay a lot to read it first.'))),
  ]),
]

// Mission 6, on the way in.
export const anchor = (book: 'leaked' | 'sold'): Beat[] => [
  { picture: 'anchor', caption: ['Anchor-Point.', 'Two navies, one distress call, and us.'] },
  ...drawn([
    pane('rusk', 'Captain Rusk fills the big screen on the bridge. The crew look up at him.', cuts.bigLeft[0],
      say(34, 37, 270, 'Kestrel 9? You again. Was that your distress call?', [350, 227]),
      say(670, 63, 240, 'Are you in distress?', [606, 227]),
      say(34, 238, 220, 'Give it a minute.', [177, 347])),
    book === 'leaked'
      ? pane('wray', 'Admiral Wray looks down at a small blue picture of Brack. Her officers work behind her.', cuts.bigLeft[1],
      say(971, 35, 310, 'Half my captains think your ledger’s a hoax.', [1180, 114]),
      say(1362, 113, 200, 'Which half did you bring?', [1406, 231]),
      say(977, 213, 110, 'Both.', [1168, 181]))
      : pane('wray', 'Admiral Wray looks down at a small blue picture of Brack. Her officers work behind her.', cuts.bigLeft[1],
      say(971, 35, 400, 'I paid you for that ledger, Captain. I didn’t pay for company.', [1180, 114]),
      say(1287, 328, 280, 'You’ll want to see who’s been sending the crates.', [1412, 298])),
    pane('vohn', 'War-Chief Vohn glares at a small blue picture of Hask.', cuts.bigLeft[2],
      say(971, 472, 330, 'You are Krell. Which side is that ship on?', [1162, 551]),
      say(1307, 520, 255, 'Neither, War-Chief. It is very tiring.', [1437, 635])),
  ]),
]

// Halfway through the battle.
export const arrival: Beat[] = [
  scene('starsout', 'Sira has both hands on the window. Outside, a great patch of stars is missing.',
    say(520, 53, 430, 'There’s stars going out.', [846, 283]),
    say(60, 143, 250, 'Which ones?', [316, 179]),
    say(660, 753, 440, 'All of the ones behind them.', [924, 574])),
  scene('arrival', 'Huge black ships with no lights slide out of nowhere above both fleets.',
    wire(70, 60, 380, 'Good evening, everybody. Please carry on.')),
]

// What it cost. The War-Chief comes aboard at the end of it.
// What's different about it if Dovi rang.
export const costOf = (t: Partial<Pick<Tale, 'watch'>>): Beat[] => [
  scene('quiet', 'Human and Krell warships drift side by side, burning, with their guns quiet.',
    wire(620, 60, 560, 'They’ve stopped shooting at each other. Every one of them.')),
  ...drawn([
    pane('listening', 'Brack grips the radio with both hands. The crew stand frozen behind him.', cuts.pair[0],
      wire(44, 43, 330, 'You made them look up. That was unkind.'),
      wire(410, 43, 350, 'You don’t ask a field if it’s ready, Captain.'),
      wire(200, 780, 420, 'I’d like you to see what it costs.')),
    pane('beacon', sceneAlt('beacon'), cuts.pair[1],
      say(1100, 730, 452, 'That’s Halfway’s beacon. Why’s he showing us Halfway?', [1165, 378])),
  ]),
  shot('market-close', { seconds: 2.6, score: '', cue: ['step', 0.24, 0.84] }),
  shot('nell-calling', { seconds: 3.2, score: '', overlay: 'signal', cue: ['radio', 0.23, 1] },
    nell(t)),
  shot('nell-listens', { seconds: 1.65, score: '', overlay: 'cut', cue: ['hull-arc', 0.24, 1.2] },
    '“You can pay me when you—”'),
  shot('halfway-cut', { seconds: 1.25, score: '' }),
  shot('halfway-gone', { seconds: 3.4, score: '', overlay: 'dark' }),
  shot('tin-kestrel', { seconds: 3.2, score: '', overlay: 'dust' }),
  ...bell(t),
  focus('50% 30%', scene('faces', sceneAlt('faces'),
    wire(60, 63, 420, 'There. I did ask you to stop.'))),
  { picture: 'cake', caption: [] },
  scene('slice', 'Sira and Moth sit in the mess and eat the last of the cake.',
    say(680, 60, 330, 'It’s terrible.', [610, 320]),
    say(810, 215, 190, 'Yeah.', [1050, 365])),
  ...tape(t),
  scene('names', 'Grist paints five small names on the inside of a locker door.',
    say(620, 50, 400, 'I had only learned five names.', [1060, 175]),
    say(520, 195, 430, 'I thought there would be time to learn the rest.')),
  scene('warchief', 'A huge scarred Krell climbs out of a burnt escape pod.',
    say(300, 45, 460, 'I have fought humans for twenty years.', [905, 330]),
    say(300, 185, 460, 'Today I watched one ram a black ship to save mine.'),
    say(340, 325, 350, 'Who do I speak to?')),
  scene('chair', 'Brack pushes a chair out for the War-Chief with his boot.',
    say(620, 45, 460, 'Tell me who we are killing.', [1185, 195]),
    say(70, 175, 400, 'Sit down first. There’s cake.', [265, 350])),
]
export const cost = costOf({})
