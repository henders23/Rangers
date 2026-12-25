import type { Finale } from './finale.ts'
import type { Beat, Line } from './pages.ts'
import { profiles } from './roster.ts'
import type { Tale } from './tale.ts'
import { assessor, caretaker, rusk, wray } from './act3.ts'

// The comics for Missions 10 to 12, and the end. missions.ts says when each one plays.
// None of it's drawn yet: it's two people talking, or a line over a picture.
const Brack = 0, Hask = 1, Teller = 2, Sira = 4, Dutch = 6, Juno = 9, Moth = 10, Vohn = 14
export const munoz = 'Munoz, on the radio', skarn = 'Skarn'

// Mission 10, on the way in. Eleven years ago he turned the radio off.
export const dampening: Beat[] = [
  { picture: 'world-heart', caption: ['The Harvester.', 'It’s the size of a moon.', 'Every engine for a light year has just stopped.'] },
  { cast: [Sira, munoz], lines: [
    [Sira, 'Everybody’s engines have stopped. Why haven’t ours?'],
    [munoz, 'It only stops proper ones.'],
    [Sira, 'I’m choosing to be proud of that.'],
  ] },
  { cast: [Juno, Brack], lines: [
    [Juno, 'There are two hundred ships calling for help. I can turn it down.'],
    [Brack, 'No. Leave it on.'],
  ] },
  { cast: [caretaker, Brack], lines: [
    [caretaker, 'You can go, Captain. I’ve no use for one old ship and a kettle.'],
    [Brack, 'Then you won’t mind if we stay.'],
  ] },
]
// The haulers are clear. Nobody else can move.
export const relay: Beat[] = [
  { cast: [wray, Juno], lines: [
    [wray, 'None of us can jump. We’re sat here like ducks.'],
    [Juno, 'There’s an old relay on a moonlet. Break it the right way, and it’ll shout.'],
    [wray, 'Shout what?'],
  ] },
  { cast: [Juno, Dutch], lines: [
    [Juno, '“Now.”'],
    [Dutch, 'And what’s the right way to break it?'],
    [Juno, 'Turn everything up, then run.'],
  ] },
]
// The night before.
export const quietNight: Beat[] = [
  { picture: 'anchor', caption: ['Everybody jumped at once.', 'They’re all at Anchor-Point now, waiting for the morning.'] },
  { cast: [wray, Vohn], lines: [
    [wray, 'Somebody has to go in first. I don’t think they’ll be coming back.'],
    [Vohn, 'Then it should be us.'],
    [wray, 'I was about to say that.'],
  ] },
  { cast: [assessor, Brack], lines: [
    [assessor, 'WE HAVE DRAWN UP A ROTA.'],
    [Brack, 'It’s us. We’re going first.'],
    [assessor, 'YOU ARE NOT ON THE ROTA.'],
  ] },
  { cast: [Juno, Brack], lines: [
    [Juno, 'I found this in the back of Vance’s slate.'],
    [Brack, 'That’s his badge.'],
    [Juno, 'I think he wanted you to have it.'],
  ] },
]

// Mission 11, on the way in. Whoever you left until last isn't there.
const tardy: Record<string, Beat> = {
  synths: { cast: [assessor, Brack], lines: [
    [assessor, 'WE ARE STILL FILLING UP. YOU LEFT US UNTIL LAST.'],
    [Brack, 'How long will you be?'],
    [assessor, 'LONGER THAN YOU HAVE GOT.'],
  ] },
  humans: { cast: [wray, Brack], lines: [
    [wray, 'We’re still filling up, Captain. You did put us last.'],
    [Brack, 'How long will you be?'],
    [wray, 'Longer than you’ve got. Go.'],
  ] },
  krell: { cast: [Vohn, Brack], lines: [
    [Vohn, 'My people are still filling up. You left them until last.'],
    [Brack, 'How long will they be?'],
    [Vohn, 'Too long. They will come anyway. They will be angry.'],
  ] },
}
export const muster = (late: string): Beat[] => [
  { picture: 'anchor', caption: ['Three navies.', 'Last time they were here, they were killing each other.', 'This morning, there’s a queue.'] },
  tardy[late],
  { cast: [caretaker, Brack], lines: [
    [caretaker, 'Look at them all. I do hope nobody’s going to make a speech.'],
    [Brack, 'Kestrel 9 to everybody. Try not to hit each other.'],
  ] },
  { cast: [Sira, Juno], lines: [
    [Sira, 'That was the speech?'],
    [Juno, 'They’re cheering. All of them.'],
  ] },
]
// It's open, and somebody's in the way. Ends on what to do about it.
export const pods: Beat[] = [
  { cast: [Juno, Sira], lines: [
    [Juno, 'That’s all four pylons! There’s a way in!'],
    [Sira, 'It’s closing already.'],
  ] },
  { cast: [rusk, Brack], lines: [
    [rusk, 'Hello, Captain. I’m afraid my ship’s come apart.'],
    [Brack, 'Get to your pods, Rusk.'],
    [rusk, 'We’re in them. All sixty of us. Something’s shooting at us.'],
  ] },
  { cast: [caretaker, Sira], lines: [
    [caretaker, 'Go back for them, and you’ll miss the door. That’s how it always goes.'],
    [Sira, 'Captain? I need to know now.'],
  ] },
]
export const aground: Beat[] = [
  { picture: 'rammed', caption: ['Kestrel 9 is stuck in the side of the Harvester.', 'About a third of her is still outside.'] },
  { cast: [munoz, Brack], lines: [
    [munoz, 'Well, she’s in. She’s not coming out.'],
    [Brack, 'Does anything still work?'],
    [munoz, 'The reactor. And the kettle.'],
  ] },
]

// Mission 12, on the way in.
export const inside: Beat[] = [
  { picture: 'glass', caption: ['It’s warm in here.', 'The corridors move when you’re not looking.'] },
  { cast: [caretaker, Brack], lines: [
    [caretaker, 'I’ve left the lights on for you. Do mind the step.'],
    [Brack, 'We’re going to stop you.'],
    [caretaker, 'And then what? They’ll be at it again by Friday.'],
  ] },
  { cast: [Hask, Teller], lines: [
    [Hask, 'It has a point.'],
    [Teller, 'It’s always got a point. That’s how it gets in.'],
  ] },
]
// What's in the middle of it. Ends on what it costs.
export const voices: Beat[] = [
  { picture: 'scene-voices', caption: ['The middle.', 'It’s full of voices.'] },
  { cast: [Juno, Brack], lines: [
    [Juno, 'It’s every call for help that nobody answered. It’s been living on them.'],
    [Brack, 'Is Post Forty in there?'],
    [Juno, 'Yes.'],
  ] },
  { cast: [caretaker, Brack], lines: [
    [caretaker, 'I never made anybody ignore them. You turned the radio off, Captain.'],
    [Brack, 'I know. It’s on now.'],
  ] },
  { cast: [munoz, Brack], lines: [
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
// The end. Who's in it depends on who's left.
export const ending = (t: Pick<Tale, 'heart' | 'lost' | 'pods'> & Partial<Pick<Tale, 'watch'>>): Beat[] => {
  const back = thanks(t.watch?.finale)
  const gone = t.lost.map((i): Line => [Juno, profiles[i].name + '.'])
  return [
    { picture: 'secondsun', caption: ['The Harvester goes up like a second sun.', 'Every radio in the galaxy goes quiet.', 'Then, one at a time, people start to answer.'] },
    ...(gone.length ? [
      { cast: [Juno, Brack], lines: [[Juno, 'I’ve got the list, Captain.'], [Brack, 'Read it out.']] },
      { cast: [Juno, Brack], lines: gone },
    ] satisfies Beat[] : []),
    ...(back.length ? [{ cast: [back[0][0], Brack], lines: back }] satisfies Beat[] : []),
    t.heart === 'line'
      ? { cast: [munoz, Sira], lines: [
        [munoz, 'She’s out! Backwards, and on fire, but she’s out!'],
        [Sira, 'You’re welcome.'],
      ] }
      : { cast: [Moth, munoz], lines: [
        [Moth, 'So that’s it? She’s gone?'],
        [munoz, 'They were meant to scrap her six years ago.'],
        [Moth, 'So she was late.'],
      ] },
    { cast: [wray, Brack], lines: [
      [wray, 'The war’s over, Captain. Nobody signed anything. They just stopped.'],
      [Brack, 'Who stopped first?'],
      [wray, 'Nobody will say. I think they’re embarrassed.'],
    ] },
    ...(t.pods === 'covered' ? [{ cast: [rusk, Brack], lines: [
      [rusk, 'They’ve asked me to run the peace talks.'],
      [Brack, 'Did you volunteer?'],
      [rusk, 'I was at lunch.'],
    ] }] satisfies Beat[] : []),
    { picture: 'farewell', caption: ['Brack let Vance’s badge go, where the Harvester used to be.', '“That’s it done, sir.”'] },
    t.heart === 'line'
      ? { cast: [skarn, Brack], lines: [
        [Brack, 'Hey Skarn, what you got for us today?'],
        [skarn, 'A small job. It pays very badly.'],
        [Brack, 'We’ll take it. Drinks first.'],
      ] }
      : { cast: [skarn, Brack], lines: [
        [Brack, 'Hey Skarn, what you got for us today?'],
        [skarn, 'A small job. It comes with a ship. The ship’s terrible.'],
        [Brack, 'We’ll take it. Drinks first.'],
      ] },
  ]
}
