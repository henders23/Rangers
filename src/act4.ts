import { shot } from './cinematics.ts'
import { inTheWalls, roll, turnedOff } from './hollis.ts'
import { inThere } from './dovi.ts'
import { leftAboard, quiet } from './elsie.ts'
import type { Finale } from './finale.ts'
import { focus, label, note, pane, portrait, together, type Beat, type Line } from './pages.ts'
import { saidFor } from './eulogies.ts'
import { profiles } from './roster.ts'
import type { Tale } from './tale.ts'
import { assessor, caretaker, rusk, wray } from './act3.ts'

// The comics for Missions 10 to 12, and the end. missions.ts says when each one plays.
const Brack = 0, Hask = 1, Teller = 2, Sira = 4, Dutch = 6, Juno = 9, Moth = 10, Vohn = 14
export const munoz = 'Munoz, on the radio', skarn = 'Skarn'

// Mission 10, on the way in. Eleven years ago he turned the radio off.
export const dampening: Beat[] = [
  shot('drives-lit', { seconds: 1.9, score: '', cue: ['hull-ignition', 0.46, 0.8] }),
  shot('drives-dead', { seconds: 2.1, score: '', cue: ['shield-drop', 0.34, 0.7] }),
  shot('black-seam', { seconds: 3.1, score: '', overlay: 'dust' }),
  shot('moon-machine', { seconds: 4.3, score: '', overlay: 'dark', cue: ['boom', 0.48, 0.74] }),
  shot('harvester', { seconds: 2.8, overlay: 'fleet' }, 'The Harvester.'),
  { illustration: 'still-running', cast: [Sira, munoz], lines: [
    [Sira, 'Everybody’s engines have stopped. Why haven’t ours?'],
    [munoz, 'It only stops proper ones.'],
    [Sira, 'I’m choosing to be proud of that.'],
  ] },
  { illustration: 'leaveiton', cast: [Juno, Brack], lines: [
    [Juno, 'There are two hundred ships calling for help. I can turn it down.'],
    [Brack, 'No. Leave it on.'],
  ] },
  { illustration: 'one-old-ship', cast: [caretaker, Brack], lines: [
    [caretaker, 'You can go, Captain. I’ve no use for one old ship and a kettle.'],
    [Brack, 'Then you won’t mind if we stay.'],
  ] },
]
// The haulers are clear. Nobody else can move.
export const relay: Beat[] = [
  { illustration: 'ducks', cast: [wray, Juno], lines: [
    [wray, 'None of us can jump. We’re sat here like ducks.'],
    [Juno, 'There’s an old relay on a moonlet. Break it the right way, and it’ll shout.'],
    [wray, 'Shout what?'],
  ] },
  { illustration: 'moonlet', cast: [Juno, Dutch], lines: [
    [Juno, '“Now.”'],
    [Dutch, 'And what’s the right way to break it?'],
    [Juno, 'Turn everything up, then run.'],
  ] },
]
// The night before.
export const quietNight: Beat[] = [
  { picture: 'waiting', caption: ['Everybody jumped at once.', 'They’re all at Anchor-Point now, waiting for the morning.'] },
  { illustration: 'stairs', cast: [wray, Vohn], lines: [
    [wray, 'Somebody has to go in first. I don’t think they’ll be coming back.'],
    [Vohn, 'Then it should be us.'],
    [wray, 'I was about to say that.'],
  ] },
  { illustration: 'rota', cast: [assessor, Brack], lines: [
    [assessor, 'WE HAVE DRAWN UP A ROTA.'],
    [Brack, 'It’s us. We’re going first.'],
    [assessor, 'YOU ARE NOT ON THE ROTA.'],
  ] },
  { illustration: 'badge', cast: [Juno, Brack], lines: [
    [Juno, 'I found this in the back of Vance’s slate.'],
    [Brack, 'That’s his badge.'],
    [Juno, 'There’s one more recording. Just for you.'],
  ] },
  shot('vance-recording', { seconds: 6, score: '', overlay: 'signal', cue: ['radio', 0.18, 0.96] },
    '“I used to practise what I’d say if you asked me about Forty.”', '“You never did.”'),
  shot('vance-recording', { seconds: 5, score: '', overlay: 'cut' },
    '“The little girl. Her name was Elsie.”'),
]

// Mission 11, on the way in. Whoever you left until last isn't there.
const tardy: Record<string, Beat> = {
  synths: { illustration: 'late-synths', cast: [assessor, Brack], lines: [
    [assessor, 'WE ARE STILL FILLING UP. YOU LEFT US UNTIL LAST.'],
    [Brack, 'How long will you be?'],
    [assessor, 'LONGER THAN YOU HAVE GOT.'],
  ] },
  humans: { illustration: 'late-humans', cast: [wray, Brack], lines: [
    [wray, 'We’re still filling up, Captain. You did put us last.'],
    [Brack, 'How long will you be?'],
    [wray, 'Longer than you’ve got. Go.'],
  ] },
  krell: { illustration: 'late-krell', cast: [Vohn, Brack], lines: [
    [Vohn, 'My people are still filling up. You left them until last.'],
    [Brack, 'How long will they be?'],
    [Vohn, 'Too long. They will come anyway. They will be angry.'],
  ] },
}
// Archive callers pass only a navy. Live runs bring their own civilian roll call.
export const muster = (late: string) => assembly(late, [])
export const assembly = (late: string, civilians: Beat[]): Beat[] => [
  shot('arrive-rusk', { seconds: 2.7, score: '', cue: ['radio', 0.22, 0.87] },
    '“Plain Dealing on station. Just us, then?”'),
  tardy[late],
  ...(late === 'humans' ? [] : [shot('arrive-wray', { seconds: 2.1, overlay: 'fleet', cue: ['transit', 0.24, 1] }, '“Clean Slate. On your port side.”')]),
  ...(late === 'krell' ? [] : [shot('arrive-krell', { seconds: 2.1, overlay: 'fleet', cue: ['hull-buckle', 0.24, 0.8] }, '“Grave Debt. Taking starboard.”')]),
  ...(late === 'synths' ? [] : [shot('arrive-synths', { seconds: 2.1, overlay: 'fleet', cue: ['pulse', 0.16, 0.6] }, '“FAIR SHARE. REQUESTING A BERTH.”')]),
  ...civilians,
  shot('queue', { seconds: 4, overlay: 'fleet' }),
  { illustration: 'speech', cast: [caretaker, Brack], lines: [
    [caretaker, 'Look at them all. I do hope nobody’s going to make a speech.'],
    [Brack, 'Kestrel 9 to everybody. Try not to hit each other.'],
  ] },
  { illustration: 'cheering', cast: [Sira, Juno], lines: [
    [Sira, 'That was the speech?'],
    [Juno, 'They’re cheering. All of them.'],
  ] },
]
// It's open, and somebody's in the way. Ends on what to do about it.
export const pods: Beat[] = [
  { illustration: 'wayin', cast: [Juno, Sira], lines: [
    [Juno, 'That’s all four pylons! There’s a way in!'],
    [Sira, 'It’s closing already.'],
  ] },
  { illustration: 'rusk2', cast: [rusk, Brack], lines: [
    [rusk, 'Hello, Captain. I’m afraid my ship’s come apart.'],
    [Brack, 'Get to your pods, Rusk.'],
    [rusk, 'We’re in them. All sixty of us. Something’s shooting at us.'],
  ] },
  { illustration: 'closing-gap', cast: [caretaker, Sira], lines: [
    [caretaker, 'Go back for them, and you’ll miss the door. That’s how it always goes.'],
    [Sira, 'Captain? I need to know now.'],
  ] },
]
export const aground: Beat[] = [
  { picture: 'rammed', caption: ['Kestrel 9 is stuck in the side of the Harvester.', 'About a third of her is still outside.'] },
  { illustration: 'aground', cast: [munoz, Brack], lines: [
    [munoz, 'Well, she’s in. She’s not coming out.'],
    [Brack, 'Does anything still work?'],
    [munoz, 'The reactor. And the kettle.'],
  ] },
]

// Mission 12, on the way in.
export const inside: Beat[] = [
  { picture: 'corridor', caption: ['It’s warm in here.', 'The corridors move when you’re not looking.'] },
  { illustration: 'mind-the-step', cast: [caretaker, Brack], lines: [
    [caretaker, 'I’ve left the lights on for you. Do mind the step.'],
    [Brack, 'We’re going to stop you.'],
    [caretaker, 'And then what? They’ll be at it again by Friday.'],
  ] },
  { illustration: 'always-a-point', cast: [Hask, Teller], lines: [
    [Hask, 'It has a point.'],
    [Teller, 'It’s always got a point. That’s how it gets in.'],
  ] },
]
// What's in the middle of it. Ends on what it costs.
export const voices = (t: Partial<Pick<Tale, 'watch'>>): Beat[] => [
  { picture: 'middle', caption: ['The middle.', 'It’s full of voices.'] },
  { illustration: 'every-call', cast: [Juno, Brack], lines: [
    [Juno, 'It’s every call for help that nobody answered. It’s been living on them.'],
    [Brack, 'Is Post Forty in there?'],
    [Juno, 'Yes.'],
  ] },
  ...inTheWalls(t),
  ...inThere(t),
  { illustration: 'radio-on', cast: [caretaker, Brack], lines: [
    [caretaker, 'I never made anybody ignore them. You turned the radio off, Captain.' + (turnedOff(t) ? ' Then you did it again.' : '')],
    [Brack, 'I know. It’s on now.'],
  ] },
  { illustration: 'cable', cast: [munoz, Brack], lines: [
    [munoz, 'My reactor would burn it out. But the ship would go with it.'],
    [Brack, 'Is there another way?'],
    [munoz, 'I run a cable, by hand. You keep that room clear while I do it.'],
  ] },
]

const Mule = 11
// A page in the last comic for the first of them to be carried out.
function thanks(f: Finale | undefined): Line[] {
  const o = f?.out[0]
  if (!o) return []
  return o.who === Mule
    ? [[Mule, 'QUERY. WHO CARRIED THIS UNIT.'], [Brack, o.by === 'forge' ? 'Three stokers. They’d like a sit down.' : 'Nine recruits. They’d like a sit down.'], [Mule, 'THIS UNIT HAS NOT BEEN CARRIED BEFORE.']]
    : [[o.who, 'I don’t remember walking out of there.'], [Brack, o.by === 'forge' ? 'You didn’t. Three stokers had you by the coat.' : 'You didn’t. Nine recruits had you, a bit each.'], [o.who, 'What do we owe them?']]
}
// Everybody who died, in the order they did, with what the Captain said for them. Four to a page.
const row = 4
export function rollCall(lost: number[], fallen?: Tale['fallen']): Beat[] {
  return Array.from({ length: Math.ceil(lost.length / row) }, (_, n) => {
    const some = lost.slice(n * row, n * row + row), alone = some.length === 1
    const wide = alone ? 770 : (1560 - 20 * (some.length - 1)) / some.length
    const panels = some.map((id, i) => {
      const x = 20 + (i + Number(alone)) * (wide + 20), { name } = profiles[id]
      return focus('50% 12%', pane(portrait(id)!, name + '.', [x, 23, wide, 854], label(x + 18, 41, Math.min(wide - 36, 60 + name.length * 17), name), note(x + 18, 690, wide - 36, saidFor(id, fallen))))
    })
    return together(alone ? [focus('18% 50%', pane('list', 'Juno reads out the last name on the list.', [20, 23, 770, 854])), ...panels] : panels)
  })
}
// There wasn't time to go back for the photographs, so there's only the names.
export const bareWall = (lost: number[]): Beat[] => [
  { picture: 'list', caption: ['The photographs were on the mess wall.', 'Nobody had time to go back for them.'] },
  ...Array.from({ length: Math.ceil(lost.length / 6) }, (_, n): Beat => shot('', { seconds: 5, score: '' }, lost.slice(n * 6, n * 6 + 6).map((id) => profiles[id].name + '.').join(' '))),
]
// The end. Who's in it depends on who's left.
export const ending = (t: Pick<Tale, 'heart' | 'lost' | 'pods'> & Partial<Pick<Tale, 'watch' | 'fallen'>>): Beat[] => {
  const witness = t.lost.includes(Moth) ? Sira : Moth
  const back = thanks(t.watch?.finale)
  return [
    { picture: 'secondsun', caption: ['The Harvester goes up like a second sun.', 'Every radio in the galaxy goes quiet.', 'Then, one at a time, people start to answer.'] },
    ...roll(t),
    ...(t.lost.length ? [
      { illustration: 'list', cast: [Juno, Brack], lines: [[Juno, 'I’ve got the list, Captain.'], [Brack, 'Read it out.']] },
      ...(leftAboard(t) ? bareWall(t.lost) : rollCall(t.lost, t.fallen)),
    ] satisfies Beat[] : []),
    ...(back.length ? [{ illustration: 'carried-out', cast: [back[0][0], Brack], lines: back }] satisfies Beat[] : []),
    t.heart === 'line'
      ? { illustration: 'sheout', cast: [munoz, Sira], lines: [
        [munoz, 'She’s out! Backwards, and on fire, but she’s out!'],
        [Sira, 'You’re welcome.'],
      ] }
      : { illustration: witness === Moth ? 'shelost' : 'secondsun', cast: [witness, munoz], lines: [
        [witness, 'So that’s it? She’s gone?'],
        [munoz, 'They were due to cut her up at dawn.'],
        [witness, 'So she was late.'],
      ] },
    { illustration: 'they-just-stopped', cast: [wray, Brack], lines: [
      [wray, 'The war’s over, Captain. Nobody signed anything. They just stopped.'],
      [Brack, 'Who stopped first?'],
      [wray, 'Nobody will say. I think they’re embarrassed.'],
    ] },
    ...(t.pods === 'covered' ? [{ illustration: 'peace-talks', cast: [rusk, Brack], lines: [
      [rusk, 'They’ve asked me to run the peace talks.'],
      [Brack, 'Did you volunteer?'],
      [rusk, 'I was at lunch.'],
    ] }] satisfies Beat[] : []),
    leftAboard(t) ? { picture: 'waiting', caption: ['Vance’s badge was on the ship too. Brack said it anyway.', '“That’s it done, sir.”'] } : { picture: 'farewell', caption: ['Brack let Vance’s badge go, where the Harvester used to be.', '“That’s it done, sir.”'] },
    t.heart === 'line'
      ? { illustration: 'drinks', cast: [skarn, Brack], lines: [
        [Brack, 'Hey Skarn, what you got for us today?'],
        [skarn, 'A small job. It pays very badly.'],
        [Brack, 'We’ll take it. Drinks first.'],
      ] }
      : { illustration: 'drinks', cast: [skarn, Brack], lines: [
        [Brack, 'Hey Skarn, what you got for us today?'],
        [skarn, 'A small job. It comes with a ship. The ship’s terrible.'],
        [Brack, 'We’ll take it. Drinks first.'],
      ] },
    ...quiet(t),
  ]
}
