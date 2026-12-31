import { shot } from './cinematics.ts'
import { bell, nell, tape } from './dovi.ts'
import type { Tale } from './tale.ts'
import { sceneAlt } from './sceneArt.ts'
import { cuts, drawn, focus, pane, say, scene, wire, type Beat } from './pages.ts'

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
