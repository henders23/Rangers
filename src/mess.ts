import type { Box } from './tale.ts'

// What gets said aboard, between jobs. Nobody's keeping score.
export type Line = { who: number; line: string; note?: string }
export type Reply = { say: string; back: string }
type Talk = { note: string; lines: string[]; replies: Reply[]; after: string }
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, AX = 5, Dutch = 6, Psalm = 8, Juno = 9, Moth = 10, Mule = 11

// The first supper after the convoy. It always plays, and Moth's as new to them as you are.
export const supper = (box: Box): Line[] => [
  { who: Moth, note: 'Supper, three hours later. Brown packets again.', line: 'Which chair’s mine?' },
  { who: Dutch, line: 'Not that one, it’s got a hole in it. Not that one either. That’s Mule.' },
  { who: Mule, line: 'THIS UNIT IS NOT A CHAIR. THIS UNIT DOES NOT MIND.' },
  { who: Psalm, line: 'Would anybody like grace? I have nobody to address it to, but I still know the words.' },
  { who: Teller, note: 'Teller pushes a packet across the table.', line: 'Eat. Then tell me what you saw over there. Everybody has to, the first time.' },
  { who: Moth, line: 'There was a mug on a table. The tea had frozen in it. He’d only got up to see what the noise was.' },
  box === 'sold'
    ? { who: Juno, note: 'There’s a bottle going round. Juno passes it on.', line: 'And we sold him. A thousand credits. I hope he’d have thought that was good.' }
    : { who: Grist, note: 'Nobody’s turned the recorder off. It’s just finished.', line: 'I have listened to it nine times. For thirty-eight seconds they were all fine.' },
]
export const supperReplies = (box: Box): Reply[] => [
  { say: box === 'sold' ? 'It was a job. It’s done.' : 'We’ll find out what did it.', back: box === 'sold' ? 'Right. Yes. Is it always this quiet, after?' : 'And then what?' },
  { say: 'Eat your supper.', back: 'What is it?' },
]
export const supperEnd = (box: Box) => box === 'sold'
  ? 'It isn’t. Somebody starts on about the kettle, and that does it.'
  : 'Nobody’s got an answer to that. AX-4 deals him in.'

const talks: Record<number, (box: Box) => Talk> = {
  [Hask]: () => ({
    note: 'Hask is cleaning a rifle that was clean this morning.',
    lines: ['The breaks in that hull go inwards, Captain. I have seen ships shot, and I have seen ships rammed.', 'I have not seen one opened like a tin by something that left no mark on it.'],
    replies: [
      { say: 'Could the Krell do that?', back: 'If we could, the war would be nineteen years shorter.' },
      { say: 'Keep it to yourself for now.', back: 'I kept Palisade to myself for nine years. I am very good at it. I do not recommend it.' },
    ],
    after: 'Hask goes back to the rifle. It’s still clean.',
  }),
  [Teller]: (box) => ({
    note: 'Teller’s filling in forms, in her brother’s coat.',
    lines: ['Eleven of them. No burns, no blast, no holes. I’ve written “unknown” eleven times.', box === 'sold' ? 'Whoever bought that box knows. They paid a thousand credits so we wouldn’t.' : 'I listened to your recording. You can hear the hull go. You can’t hear anything do it.'],
    replies: [
      { say: 'Have you ever seen anything like it?', back: 'No. My brother said if you write “unknown” three times you should ask for a bigger form.' },
      { say: 'Get some sleep.', back: 'You first, Captain. I can see your hands from here.' },
    ],
    after: 'She signs the last one. She writes the names out in full.',
  }),
  [Grist]: () => ({
    note: 'Grist is counting the bandages. It’s the same number as yesterday.',
    lines: ['There were eleven dead on that ship. I could not help counting. It is what I was for.', 'Before the gun, I was a medic on Ward Nine. It is still out there. I kept a book.'],
    replies: [
      { say: 'What’s in the book?', back: 'Everyone. I believe that I missed one. It has been a long time to believe that.' },
      { say: 'Do you want to go and get it?', back: 'It would not pay well, Captain. I have put it on the wall in small letters.' },
    ],
    after: 'Grist counts the bandages again, in case.',
  }),
}
export const talk = (who: number, box: Box) => talks[who]?.(box)
export const talkers = Object.keys(talks).map(Number)

// Where everybody is, and what they're doing about it.
export const about = (box: Box): Record<number, string> => ({
  [Hask]: 'Hask. Wants a word about the hull.',
  [Teller]: 'Teller. Filling in forms.',
  [Grist]: 'Grist. Counting bandages.',
  [Moth]: 'Moth. Has found his chair.',
  [AX]: box === 'sold' ? 'AX-4. Has five kings now as well.' : 'AX-4. Listening to the box backwards.',
})

export const lockers: Record<number, { past: string; quip: string }> = {
  [Brack]: { past: 'Was second in command until the last captain took the first shuttle off. Turned a distress call down once, on orders. Hasn’t since.', quip: 'It’s the ship’s money. All right, it’s my money. Buy the plating.' },
  [Hask]: { past: 'Knelt at Palisade, and ran. Shoots for the people who were behind the wall.', quip: 'Boots? You think I plan to run again? Fine. Buy the boots.' },
  [Teller]: { past: 'Buried a brother in this job. Wears his coat and does the crossword he left.', quip: 'If you’re spending money on me, spend it on bandages.' },
  [Grist]: { past: 'A medic’s mind, bolted into a siege frame when they ran short of gunners. It still counts the wounded.', quip: 'More armour. So that I can stand in front of more people. I approve.' },
  [Dutch]: { past: 'Thirty years clearing mines. She laid most of them.', quip: 'I’ve got all my fingers. In this trade that’s the whole CV.' },
  [Moth]: { past: 'Raider. You took him alive, and he’s still working out why. Number thirty-two.', quip: 'What, new? Nobody’s been shot in it or anything?' },
}
export const folk = { Human: 'Human', Veyri: 'Krell', Synthetic: 'Synth' } as Record<string, string>
