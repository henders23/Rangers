import type { Box, Tale } from './tale.ts'

// What gets said aboard, between jobs. Nobody's keeping score.
export type Line = { who?: number; art?: string; says?: string; note?: string }
export type Reply = { say: string; back: Line[] }
type Talk = { lines: Line[]; replies: Reply[] }
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX = 5, Dutch = 6, Psalm = 8, Juno = 9, Moth = 10, Mule = 11

// The first supper after the convoy. It always plays, and Moth's as new to them as you are.
export const supper = (box: Box): Line[] => [
  { art: 'mess', note: 'Supper, three hours later. It’s brown packets again. Nobody wants to talk about the convoy, so they’re all talking about something else.' },
  { who: Moth, says: 'Which chair’s mine?' },
  { who: Dutch, says: 'Not that one, love, it’s got a hole in it. Not that one either. That’s Mule.' },
  { who: Mule, says: 'THIS UNIT IS NOT A CHAIR. THIS UNIT DOES NOT MIND.' },
  { who: Psalm, says: 'Would anybody like grace? I have nobody to address it to, but I still know the words.' },
  { who: Grist, says: 'I have put out forty-four extra cups. I know. I will put them away in a minute.' },
  { who: Moth, says: 'So what was on it? The box?' },
  ...(box === 'sold'
    ? [
        { who: Juno, note: 'There’s a bottle going round. Juno passes it on.', says: 'No idea. We sold it.' },
        { who: Sira, says: 'We sold it very well. I’ve counted the money twice, to be polite.' },
      ]
    : [
        { who: Juno, note: 'Nobody’s turned the recorder off. It’s just finished.', says: 'A man reading out cargo weights. Then nobody reading out cargo weights.' },
        { who: AX, says: 'I have listened to it nine times. For thirty-eight seconds they are all fine.' },
      ]),
]
export const supperReplies = (_: Box): Reply[] => [
  { say: 'Sit down, Moth. That one’s yours now.', back: [{ who: Moth, says: 'It wobbles.' }, { who: Brack, says: 'They all wobble.' }] },
  { say: 'Don’t get comfortable. We’re in port in two days.', back: [{ who: Moth, says: 'What if I’ve already got comfortable?' }, { who: Brack, says: 'Then it’s your turn to wash up.' }] },
]
// What gets remembered is which thing Brack said: 'supper-0', 'supper-1', or 'supper' if he left them to it.
export const suppered = (heard: string[]) => heard.some((h) => h.split('-')[0] === 'supper')

const talks: Record<number, (box: Box) => Talk> = {
  [Hask]: (box) => ({
    lines: [
      { who: Hask, note: 'Hask is cleaning a rifle that was clean this morning.', says: 'The breaks in that hull go inwards, Captain. I have seen ships shot, and I have seen ships rammed.' },
      { who: Hask, says: 'I have not seen one opened like a tin by something that left no mark on it.' },
      box === 'sold'
        ? { who: Hask, says: 'You did not ask the broker what was in the box.' }
        : { who: Hask, says: 'I know that place on the recording. On our charts it was a hole. Somebody had drawn the edges very carefully.' },
    ],
    replies: [
      { say: 'Could the Krell do that?', back: [{ who: Hask, says: 'If we could, the war would be nineteen years shorter.', note: 'Hask goes back to the rifle. It’s still clean.' }] },
      { say: 'Keep it to yourself for now.', back: [{ who: Hask, says: 'I kept Palisade to myself for nine years. I am very good at it. I do not recommend it.', note: 'Hask goes back to the rifle. It’s still clean.' }] },
    ],
  }),
  [Teller]: (box) => ({
    lines: [
      { who: Teller, note: 'Teller’s filling in forms, in her brother’s coat.', says: 'There were forty-four of them. No burns, no blast, no holes. I’ve written “unknown” forty-four times.' },
      { who: Brack, says: 'Who are the forms for?' },
      { who: Teller, says: box === 'sold' ? 'Nobody. We don’t send them anywhere. Whoever bought that box knows what goes in the gap, and they paid us so that we wouldn’t.' : 'Nobody. We don’t send them anywhere. I just think somebody should’ve filled one in.' },
    ],
    replies: [
      { say: 'Give me half.', back: [{ who: Teller, says: 'There’s only one R in “torn”, Captain.', note: 'She didn’t mention it until about the thirtieth.' }] },
      { say: 'Get some sleep.', back: [{ who: Teller, says: 'You first. I can see your hands from here.', note: 'She writes the last name out in full.' }] },
    ],
  }),
  [Grist]: () => ({
    lines: [
      { who: Grist, note: 'Grist is folding blankets with hands built for something else.', says: 'I got the beds ready before we boarded. There was one for each of them.' },
      { who: Brack, says: 'We’ve only got three beds.' },
      { who: Grist, says: 'I was being hopeful. I was a medic on Ward Nine, before the gun. We had two hundred beds, and I kept the book.' },
    ],
    replies: [
      { say: 'What’s in the book?', back: [{ who: Grist, says: 'Everyone. I believe that I missed one. It has been a long time to believe that.', note: 'Grist folds the blanket again, in case.' }] },
      { say: 'Do you want to go and get it?', back: [{ who: Grist, says: 'It would not pay well, Captain. I have put it on the wall in small letters.', note: 'Grist folds the blanket again, in case.' }] },
    ],
  }),
}
export const talk = (who: number, box: Box): Talk | undefined => talks[who]?.(box)
export const talkers = Object.keys(talks).map(Number)

// Where everybody is, and what they're doing about it.
export function doing(t: Tale): [who: number, text: string][] {
  const after = (id: number, before: string, then: string): [number, string] => [id, t.heard.some((h) => h.split('-')[0] === String(id)) ? then : before]
  const sold = t.box === 'sold'
  return [
    after(Hask, 'Taking the rifle apart. Again.', 'Putting the rifle back together.'),
    after(Teller, 'Doing paperwork for nobody.', t.heard.includes(Teller + '-0') ? 'Has started correcting your half.' : 'Has run out of forms.'),
    t.keepsakes.includes(Grist) ? [Grist, 'Reading. Won’t say where it’s got to.'] : after(Grist, 'Folding blankets.', 'Has run out of blankets.'),
    [Juno, sold ? 'Isn’t drinking.' : 'Asleep on the recorder.'],
    [Moth, t.done.includes('tale-scrap') ? 'Telling it again. There’s more of them every time.' : t.heard.includes('supper-1') ? 'Washing up. Badly.' : 'Has a chair. It wobbles.'],
  ]
}

// The last three are the thing in the bottom of the locker: its name, and what's said about it before and after it's earned.
type Locker = { past: string; greeting: string; quips: Record<number, string>; keep: [string, string, string] }
export const lockers: Record<number, Locker> = {
  [Brack]: {
    past: 'Was second in command until three months ago, when the last captain took the first shuttle off. Turned a distress call down once, on orders. Hasn’t since.',
    greeting: 'My own locker. I know what’s in it. It’s mostly socks.',
    quips: {
      1: 'Plate for the Captain. That’ll look good to the ones without any.', 2: 'It beeps when I’m wrong. We’ve already got Teller for that.',
      3: 'My knees are going to write to somebody about this.', 4: 'Kicks like a mule. Sorry, Mule.',
      5: 'I like to be near enough to hear them swear.', 6: 'How do I sit down?',
    },
    keep: ['A distress flimsy', 'It’s folded very small. He’ll tell you it’s a receipt.', ''],
  },
  [Hask]: {
    past: 'Knelt at Palisade, and ran. Shoots for whoever’s behind the wall.',
    greeting: 'You may look. Please put things back where they were.',
    quips: {
      1: 'It is heavy. So was the last one, and I was glad of it.', 2: 'It has told me where to aim. I have told it to be quiet.',
      3: 'Boots? You think that I plan to run again? Fine. Buy the boots.', 4: 'This is a loud way to say what I was already saying.',
      5: 'Good. Now they can be further away from everybody.', 6: 'Nobody will see me in this. They will see the wall I am standing in.',
    },
    keep: ['Something in a flag', 'It’s long, it’s heavy, and it’s none of your business yet.', ''],
  },
  [Teller]: {
    past: 'Buried a brother in this job. Wears his coat. The hole was in it when she got it.',
    greeting: 'If you’re after painkillers, they’re counted.',
    quips: {
      1: 'The coat goes over the top. That’s not a discussion.', 2: 'I’ve spent years learning where not to put holes. This does it backwards.',
      3: 'So I can get to you quicker. You could just get shot nearer.', 4: 'I’m only going to have to sew them up again.',
      5: 'It won’t fit in the bag. Everything has to fit in the bag.', 6: 'I can’t feel my hands in this. I need my hands.',
    },
    keep: ['Her brother’s kit', 'It’s a field kit with a name on it, and the name isn’t hers. She’s never opened it.', ''],
  },
  [Grist]: {
    past: 'A medic’s mind, bolted into a siege frame when they ran short of gunners. Still counts the wounded.',
    greeting: 'Hello, Captain. Are you hurt? You can just visit. That is allowed.',
    quips: {
      1: 'Thank you. I have painted a small cross on it.', 2: 'It counts targets. I have asked if it can count patients.',
      3: 'They make these in my size. Somebody had to think about that.', 4: 'This will make more work for me. Both of my jobs.',
      5: 'I will be able to help from further off. I would rather be close.', 6: 'I am already a wall. Now I am a wall in a coat.',
    },
    keep: ['The ward book', 'It isn’t here. It’s on Ward Nine, with everybody Grist ever patched up. Money won’t fetch it.',
      'It’s got four hundred and seven names in it now. Grist carries it inside the chest plate. <b>+3 health, and one more field dressing for the party.</b>'],
  },
  [Dutch]: {
    past: 'Thirty years clearing mines. She laid most of them.',
    greeting: 'Don’t lean on that. Or that.',
    quips: {
      1: 'I’ve got all my fingers. In this trade that’s the whole CV.', 2: 'I don’t aim, love. I leave things where people are going to be.',
      3: 'Handy. The trick was always to be somewhere else.', 4: 'Now that’s more like it. Does it do it on purpose?',
      5: 'Further away! Somebody’s been listening to me.', 6: 'I’ve seen what these look like afterwards. They hold their shape lovely.',
    },
    keep: ['A tin of pins', 'There’s one for every mine she’s cleared. It rattles when she laughs.', ''],
  },
  [Moth]: {
    past: 'Raider. You took him alive, and he’s still working out why. Number thirty-two.',
    greeting: 'Is this one mine? It’s got a door and everything.',
    quips: {
      1: 'What, new? Nobody’s been shot in it or anything?', 2: 'It says I’ve been holding it wrong. For about four years.',
      3: 'Watch this! No, wait. Watch this!', 4: 'I think it’s broken my shoulder. Can I keep it?',
      5: 'It doesn’t go through doors. I’ve told everyone it’s the doors.', 6: 'I can’t get out of it. Is somebody coming to get me out of it?',
    },
    keep: ['Nothing yet', 'He’s had a locker for two days. He’s put a hat in it.', ''],
  },
}
// They've all got an opinion about what you buy them.
export const quip = (who: number, item: number) => lockers[who].quips[item]
export const folk = { Human: 'Human', Veyri: 'Krell', Synthetic: 'Synth' } as Record<string, string>
