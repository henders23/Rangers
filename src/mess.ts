import { talks } from './missions.ts'
import type { Tale } from './tale.ts'

// What gets said aboard, between jobs. A few of them at a time, and nobody's keeping score.
// A number is one of the crew. A name is somebody with no portrait yet.
export type Line = [who: number | string, says: string]
type Reply = { say: string; back: Line[] }
export type Scene = { lines: Line[]; replies: Reply[] }
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Psalm = 8, Juno = 9, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14

// What they're up to when you go and sit with them.
export const doing: Record<number, string> = {
  1: 'Hask’s cleaning a rifle that was clean already.', 2: 'Teller’s counting the bandages again.', 3: 'Grist’s washing up. It’s very careful with the cups.',
  4: 'Sira’s gone quiet. It’s not like her.', 5: 'AX-4’s reading the fire safety notice.', 6: 'Dutch has got something in bits on the table.', 7: 'Ossa’s eating with a very long knife.', 8: 'Psalm’s ringing the bell that doesn’t ring.', 9: 'Juno’s only got one ear on the radio.',
  10: 'Moth’s in his usual chair. It wobbles.', 12: 'Yale’s sitting up very straight.', 13: 'Tally’s counting the spoons.', 14: 'Vohn’s taking up most of a bench.',
}
const scenes: Record<string, (sold: boolean) => Scene> = {
  // The first supper after the convoy. It always plays first.
  supper: (sold) => ({
    lines: [
      [Moth, 'Which chair’s mine? Prisoners didn’t get one.'],
      sold ? [Juno, 'That one. And don’t ask what was in the box. We sold it.'] : [Juno, 'That one. The box is a man reading out cargo weights. Then it’s nobody.'],
      [Grist, 'I have put out forty-four extra cups. I know. I will put them away in a minute.'],
    ],
    replies: [
      { say: 'Sit down, Moth. That one’s yours now.', back: [[Moth, 'It wobbles.'], [Dutch, 'They all wobble, love.']] },
      { say: 'Don’t get comfortable. We’re in port in two days.', back: [[Moth, 'What if I’ve already got comfortable?'], [Dutch, 'Then it’s your turn to wash up.']] },
    ],
  }),
  [Hask]: (sold) => ({
    lines: [
      [Hask, 'The breaks in that hull go inwards, Captain. I have seen ships shot, and I have seen ships rammed.'],
      [Dutch, 'It wasn’t a mine either. I’d have been proud of it.'],
      [Hask, sold ? 'You did not ask the broker what was in the box.' : 'I know that place on the recording. On our charts it was a hole. Somebody had drawn the edges very carefully.'],
    ],
    replies: [
      { say: 'Could the Krell do that?', back: [[Hask, 'If we could, the war would be nineteen years shorter.']] },
      { say: 'Keep it to yourself for now.', back: [[Hask, 'I ran from Palisade and told nobody. I do not recommend it.']] },
    ],
  }),
  [Teller]: (sold) => ({
    lines: [
      [Teller, 'Forty-four of them. No burns, no blast, no holes. I’ve written “unknown” forty-four times.'],
      [Juno, 'Who are the forms for?'],
      [Teller, sold ? 'Nobody. Whoever bought that box knows what goes in the gap, and they paid us so that we wouldn’t.' : 'Nobody. We don’t send them anywhere. I just think somebody should’ve filled one in.'],
    ],
    replies: [
      { say: 'Give me half.', back: [[Teller, 'There’s only one R in “torn”, Captain.']] },
      { say: 'Get some sleep.', back: [[Teller, 'You first. I can see your hands from here.']] },
    ],
  }),
  [Grist]: () => ({
    lines: [
      [Grist, 'I got the beds ready before we boarded. There was one for each of them.'],
      [Moth, 'We’ve only got three beds.'],
      [Grist, 'I was being hopeful. I was a medic on Ward Nine, before the gun. We had two hundred beds, and I kept the book.'],
    ],
    replies: [
      { say: 'What’s in the book?', back: [[Grist, 'Everyone. I believe that I missed one. It has been a long time to believe that.']] },
      { say: 'Do you want to go and get it?', back: [[Grist, 'It would not pay well, Captain. I have put it on the wall in small letters.']] },
    ],
  }),
}
export function scene(id: string, t: Tale): Scene | undefined {
  return t.mission > 1 ? talks[t.mission].scenes[id]?.(t) : scenes[id]?.(t.box === 'sold')
}
// What's remembered is which thing Brack said back: 'supper-0', '1-1', and '2.1-1' after Mission 2.
export const topic = (id: string, t: Tale) => (t.mission > 1 ? t.mission + '.' : '') + id
// Who still has something to say, in the order they'll say it. If it's about a job, it goes when the job's done.
export function waiting(t: Tale) {
  const { order, done }: { order: (string | number)[]; done: Record<string, string> } = talks[t.mission] ?? { order: ['supper', Hask, Teller, Grist], done: { [Grist]: 'tale-ward' } }
  return order.map(String).filter((id) => !t.heard.some((h) => h.split('-')[0] === topic(id, t)) && !t.done.includes(done[id]))
}
export const talkers = [Hask, Teller, Grist, Sira, AX4, Dutch, Ossa, Psalm, Juno, Moth, Yale, Tally, Vohn]

// The last three are the thing in the bottom of the locker: its name, and what's said about it before and after it's earned.
type Locker = { past: string; greeting: string; quips: Record<number, string>; keep: [string, string, string] }
export const lockers: Record<number, Locker> = {
  [Brack]: {
    past: 'Second in command, until the captain took the first shuttle off. Turned a distress call down once. Hasn’t since.',
    greeting: 'My own locker. I know what’s in it. It’s mostly socks.',
    quips: {
      1: 'Plate for the Captain. That’ll look good to the ones without any.', 2: 'It beeps when I’m wrong. We’ve already got Teller for that.',
      3: 'My knees are going to write to somebody about this.', 4: 'I’ve been hit by doors that were gentler.',
      5: 'I like to be near enough to hear them swear.', 6: 'How do I sit down?',
    },
    keep: ['A distress flimsy', 'Folded very small. It’s a receipt. Leave it.', 'There are two in there now. The second one says “thank you”. <b>+2 health and +1 move.</b>'],
  },
  [Hask]: {
    past: 'Knelt at Palisade, and ran. Shoots for whoever’s behind the wall.',
    greeting: 'You may look. Please put things back where they were.',
    quips: {
      1: 'It is heavy. So was the last one, and I was glad of it.', 2: 'It has told me where to aim. I have told it to be quiet.',
      3: 'Boots? You think that I plan to run again? Fine. Buy the boots.', 4: 'This is a loud way to say what I was already saying.',
      5: 'Good. Now they can be further away from everybody.', 6: 'Nobody will see me in this. They will see the wall I am standing in.',
    },
    keep: ['Something in a flag', 'It’s long, it’s heavy, and it’s none of your business yet.',
      'It’s the rifle from Palisade. Hask has taken the flag off it, and cleaned it. <b>+1 range and +10 aim.</b>'],
  },
  [Teller]: {
    past: 'Buried a brother in this job. Wears his coat. The hole was in it when she got it.',
    greeting: 'If you’re after painkillers, they’re counted.',
    quips: {
      1: 'The coat goes over the top. That’s not a discussion.', 2: 'I’ve spent years learning where not to put holes. This does it backwards.',
      3: 'So I can get to you quicker. You could just get shot nearer.', 4: 'I’m only going to have to sew them up again.',
      5: 'It won’t fit in the bag. Everything has to fit in the bag.', 6: 'I can’t feel my hands in this. I need my hands.',
    },
    keep: ['Her brother’s kit', 'It’s a field kit with a name on it, and the name isn’t hers. She’s never opened it.',
      'It’s open now. There’s a list in the lid of everything he’d run out of. <b>+1 move, and one more field dressing for the party.</b>'],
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
    keep: ['A tin of pins', 'There’s one for every mine she’s cleared. It rattles when she laughs.', 'It’s full. The last pin’s from the first mine she ever laid. <b>+1 health, and one more grenade.</b>'],
  },
  [Moth]: {
    past: 'Raider. You took him alive, and he’s still working out why. Number thirty-two.',
    greeting: 'Is this one mine? It’s got a door and everything.',
    quips: {
      1: 'What, new? Nobody’s been shot in it or anything?', 2: 'It says I’ve been holding it wrong. For about four years.',
      3: 'Watch this! No, wait. Watch this!', 4: 'I think it’s broken my shoulder. Can I keep it?',
      5: 'It doesn’t go through doors. I’ve told everyone it’s the doors.', 6: 'I can’t get out of it. Is somebody coming to get me out of it?',
    },
    keep: ['Nothing yet', 'He’s had a locker for two days. He’s put a hat in it.', 'It’s a receipt for forty credits. He keeps it in the hat. <b>+2 health and +5 aim.</b>'],
  },
  [AX4]: {
    past: 'Somebody took its orders out and left the rest running. It guards doors, because it likes doors.',
    greeting: 'It is locked. I locked it. You may come in.',
    quips: {
      1: 'I will be harder to move. I was already hard to move.', 2: 'It agrees with me. That is all that I ask of it.',
      3: 'Sentries do not jump. I will try it once.', 4: 'Louder. They will know which door is mine.',
      5: 'Now I can guard the far end as well.', 6: 'I have become a door. Thank you.',
    },
    keep: ['A blank order form', 'It’s in a frame. AX-4 says that it’s the best one it has had.', ''],
  },
  [Ossa]: {
    past: 'Champion of a regiment that has asked him never to say so.',
    greeting: 'You may look at the sword. The sword will look at you.',
    quips: {
      1: 'I have won eleven duels without this. I will wear it for the twelfth.', 2: 'I know where he is. He is at the end of the sword.',
      3: 'Good. They always try to leave.', 4: 'I shall use the gun once, to be polite.',
      5: 'You have bought me a reason to stand further away. I am hurt.', 6: 'I cannot bow in it.',
    },
    keep: ['A broken fin', 'It’s his. He snapped it off himself. It’s how you leave a Krell regiment.', ''],
  },
  [Psalm]: {
    past: 'A chaplain unit. The faith was discontinued. The chaplain wasn’t.',
    greeting: 'Come in, Captain. You do not have to say anything.',
    quips: {
      1: 'Then I can stand there for longer.', 2: 'I would prefer to miss. But I would prefer you to live.',
      3: 'I will arrive before it does. That is the idea.', 4: 'It is unkind. I will apologise to each of them.',
      5: 'I can now be sorry from further away.', 6: 'There is room behind me for two.',
    },
    keep: ['A bell with no clapper', 'Psalm rings it before supper. Everybody comes anyway.', ''],
  },
  [Mule]: {
    past: 'Cargo loader, serial 87. Nobody told it what happened to the other 86.',
    greeting: 'THIS UNIT HAS A DOOR. THIS UNIT HAS PUT A BOX BEHIND IT.',
    quips: {
      1: 'THIS IS A BOX FOR THIS UNIT.', 2: 'THIS UNIT CAN NOW SEE THE BOXES THAT SHOOT.',
      3: 'BOOTS. BOTH OF THEM.', 4: 'IT IS HEAVY. GOOD.',
      5: 'THIS UNIT CAN DELIVER FURTHER.', 6: 'THIS UNIT IS NOW ALSO A WALL. TWO JOBS.',
    },
    keep: ['A box marked 87', 'It won’t say what’s in it. It’s carried it a very long way.', ''],
  },
  [Yale]: {
    past: 'Dock marine. Told to guard a door, and guarded a different one.',
    greeting: 'Is this an inspection, sir? Captain. Sorry. Is it?',
    quips: {
      1: 'Standard issue! I didn’t think you’d have standard anything.', 2: 'We had these. They always pulled to the left.',
      3: 'I was told that marines don’t jump. I think I was told that by somebody slow.', 4: 'There’s a form for this. There isn’t a form for this, is there?',
      5: 'Nice. Now I can miss from further away.', 6: 'I’m a wall. I’m good at being a wall.',
    },
    keep: ['Two shoulder badges', 'She unpicked them herself. She hasn’t thrown them out.', 'They’re back on, upside down. Her mum does very small stitches. <b>+2 health and +5 aim.</b>'],
  },
  [Tally]: {
    past: 'Kept the books for both sides of a war. Reported it as a mistake.',
    greeting: 'You have opened this locker nineteen times, Captain. I do not mind.',
    quips: {
      1: 'One suit. Received with thanks.', 2: 'It adds up angles. I have been doing that in my head.',
      3: 'I have been seated for nine years. This will be interesting.', 4: 'It takes ten from the aim and adds one to the harm. I have written both down.',
      5: 'One more tile. I shall make a note of the tile.', 6: 'I do not fit it so much as live in it.',
    },
    keep: ['The ledger', 'It’s the original. Everybody else has a copy.', 'There’s a carbon copy tucked in the back. “Reason for leaving: Friday.” <b>+1 move and +10 aim.</b>'],
  },
  [Vohn]: {
    past: 'Commanded a Krell fleet until there wasn’t one.',
    greeting: 'I had a cabin. It had a door like this. It was larger.',
    quips: {
      1: 'Human plate. I have put holes in a great deal of this.', 2: 'It tells me where they are. They are in front of me.',
      3: 'Faster. Good. I dislike the walk.', 4: 'It hurts to fire. Then it is working.',
      5: 'Why would I want to be further away?', 6: 'I have been hit by a ship. This is unnecessary. I will wear it.',
    },
    keep: ['A fleet seal', 'It’s broken in half. The other half’s at Anchor-Point.', 'Both halves, on one bit of string. They don’t fit. <b>+3 health and +5 aim.</b>'],
  },
}
// They've all got an opinion about what you buy them.
export const quip = (who: number, item: number) => lockers[who].quips[item]
export const folk = { Human: 'Human', Veyri: 'Krell', Synthetic: 'Synth' } as Record<string, string>
