import { missed, warned } from './dovi.ts'
import type { Line } from './pages.ts'
import { absent, type Tale } from './tale.ts'

// What everybody sees when they're back aboard: one picture, what's been found out, and a moment with a few of the crew.
// There's one after every mission, and nobody has to go looking for it.
export type Moment = { title: string; picture: string; lines: Line[] }
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, Dutch = 6, Juno = 9, Moth = 10, Yale = 12, Vohn = 14
const munoz = 'Munoz'

// What you know now that you didn't before. It's said whoever's left to hear it.
export const found: Record<number, (t: Tale) => string> = {
  1: () => 'Juno opened the box. Forty-four people, no distress call and not a mark on the hull. Whatever killed them did it in under a minute.',
  2: (t) => t.choice === 'stayed' ? 'Vance is dead. His slate says somebody is keeping the war going, and the first name on it is Post Forty.'
    : 'Vance is dead, and so are the nine behind that door. His slate says somebody is keeping the war going. The first name on it is Post Forty.',
  3: () => 'Eleven years ago Post Forty called for help, and Brack was told to switch it off. The thing that took them is still out there.',
  4: () => 'The slate’s open. Commander Vance signed the order to ignore Post Forty, and the Directorate wants anybody who’s read it.',
  5: () => 'There’s a ledger. The same crates of guns go to both navies, on the same day. Somebody’s been arming both sides.',
  6: () => 'It calls itself the caretaker. Both navies saw it at Anchor-Point, and it burned Halfway to show them what looking costs.',
  7: () => 'It had been hiding in the Synths’ own machines, telling them who to sell to. They’ve pulled it out, and they’re with us.',
  8: () => 'Admiral Wray opened fire at Redline-9 on Krell who were already leaving. She’s admitted it, and she’s bringing her fleet.',
  9: () => 'The Krell have joined. That’s three fleets on one side for the first time in twenty years, and it’s coming to meet them.',
  10: () => 'It had us, and it let us go. It wanted us to call for help, so it could hear who answers. That’s how it finds people.',
  11: () => 'There was one way into the Harvester, and it was closing. Kestrel 9 is stuck in it.',
}

type Scene = Moment & { cast: number[] }
const of = (cast: number[], title: string, picture: string, ...lines: Line[]): Scene => ({ cast, title, picture, lines })
// The first one whose people are all still here. The last in each list only needs people who never leave the ship.
const scenes: Record<number, (t: Tale) => Scene[]> = {
  1: () => [
    of([Grist], 'Forty-four cups', 'mess-home', [Grist, 'I have put out forty-four extra cups. I know. I will put them away in a minute.'], [Brack, 'Leave them a while.']),
    of([], 'Forty-four cups', 'mess-home', [Juno, 'Forty-four of them, Captain. I looked up the names.'], [Brack, 'Read them to me.']),
  ],
  2: (t) => t.choice === 'stayed' ? [
    of([Moth, Dutch], 'More for supper', 'nine-out', [Moth, `There’s ${counted(t)} more for supper. We’ve run out of chairs.`], [Dutch, 'Sit on the floor, love. It’s good for you.']),
    of([], 'More for supper', 'nine-out', [Juno, `There’s ${counted(t)} more for supper. We’ve run out of chairs.`], [Brack, 'They can have mine.']),
  ] : [
    of([], 'Still knocking', 'mess', [Juno, 'I keep hearing them knock.'], [Sira, 'They’ve stopped, Juno.'], [Juno, 'I know they’ve stopped.']),
  ],
  3: () => [of([], 'Listen', 'engine-lamp', [munoz, 'Listen.'], [Brack, 'I can’t hear anything.'], [munoz, 'No. Nor can I.'])],
  4: () => [
    of([Moth, Dutch, Grist], 'All of it', 'quarrel', [Moth, 'Who threw the table?'], [Dutch, 'Me, love. I’ve fixed it. Mostly.'], [Grist, 'Every chair is full. I counted. Everybody came.']),
    of([], 'All of it', 'quarrel', [Sira, 'You told them what you did at Post Forty. All of it.'], [Brack, 'Did anybody leave?'], [Sira, 'Nobody left. They broke a table.']),
  ],
  5: () => [
    of([Teller, Grist], 'Nine sausages', 'room-ward', [Teller, 'Why has that sausage got stitches in it?'], [Grist, 'I am practising. I have now saved nine sausages.'], [Teller, 'Nobody’ll eat them. They’ve got names.']),
    of([], 'Two sets of books', 'ledger', [Juno, 'Same crate, same day, both sides. I checked it four times.'], [Sira, 'Check it again.'], [Juno, 'I have.']),
  ],
  6: (t) => warned(t) ? [of([], 'Forty-one boats', 'market-close', [Juno, 'One of the boats has got a bell on it.'], [Sira, 'It isn’t his.'], [Brack, 'Forty-one boats, Sira. That was him.'])]
    : missed(t) ? [of([], 'Eleven seconds', 'juno-answers', [Sira, 'Did Dovi ring again?'], [Juno, 'Once.'], [Sira, 'Was it about the cake?'])]
    : [of([], 'Halfway', 'halfway-gone', [Sira, 'I had a bakery there. Dovi was minding it.'], [Brack, 'I know.'])],
  7: () => [
    of([Dutch, Vohn], 'Number 212', 'scouts-vohn', [Vohn, 'This came out of my son’s ship. It says 212.'], [Dutch, 'So it does. It’s one of mine.'], [Vohn, 'Then you owe me a son.'], [Dutch, 'I know what I owe.']),
    of([], 'In triplicate', 'theform', [Juno, 'They’ve sent the form back. We spelled “deserters” wrong.'], [Brack, 'Send it again.']),
  ],
  8: () => [
    of([Yale], 'Her seat', 'mess-home', [Yale, 'There was one seat left on the boat out. Mum gave it to somebody’s kid.'], [Brack, 'Is she all right?'], [Yale, 'She’s in our galley. She’s found the good plates.']),
    of([], 'Page two', 'wray-reads', [Juno, 'Wray’s asked for a copy of page two. She wants it on her wall.'], [Brack, 'Send it.']),
  ],
  9: () => [
    of([Dutch, Vohn], 'The last pin', 'mess-home', [Vohn, 'I have a pin for your tin.'], [Dutch, 'That’s all of them, then.'], [Vohn, 'Two hundred and twelve. I counted as well.']),
    of([], 'Three fleets', 'bothsides', [Sira, 'They’re parked next to each other. Nobody’s shot anybody.'], [Juno, 'It’s been nine minutes.'], [Sira, 'It’s a start.']),
  ],
  10: () => [of([], 'Vance’s last recording', 'vance-recording', ['Vance, recorded', 'I used to practise what I’d say if you asked me about Forty. You never did.'], ['Vance, recorded', 'The little girl. Her name was Elsie.'])],
  11: () => [
    of([Moth, Dutch], 'Beans', 'mess', [Moth, 'Is this the last supper?'], [Dutch, 'Don’t call it that, love.'], [Moth, 'It’s beans.']),
    of([], 'Beans', 'mess', [Sira, 'What’s for supper?'], [munoz, 'Beans.'], [Sira, 'Good. I hate beans. I’ll want to come back for a better one.']),
  ],
}
const words = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const counted = (t: Tale) => words[t.watch?.rescued || 9]

export function moment(t: Tale, mission = t.mission): Moment | undefined {
  const away = absent(t)
  return scenes[mission]?.(t).find(({ cast }) => cast.every((id) => !away.has(id)))
}

// The four jobs before Mission 1. This is how everybody else gets aboard.
export const opening: Record<number, Moment & { text: string }> = {
  0: { title: 'Somebody was in', picture: 'yard-tin', text: 'Kestrel 9’s ours. There was a pilot asleep in the cabin. Her name’s Sira, and she wanted to be somewhere else as well.', lines: [[Brack, 'Can you fly this thing?'], [Sira, 'Can you?']] },
  1: { title: 'Emberley', picture: 'yard-dock', text: 'We got through, and the dockmaster paid. Then a patrol asked Brack for his papers. He’s been dead since Virilon, so he hasn’t got any.', lines: [[Sira, 'They’ve taken him. Your ship home goes tonight, Hask.'], [Hask, 'Yes. It does.']] },
  8: { title: 'Room for a few more', picture: 'yard-carried', text: 'Teller patched Brack up, and had to run for it with us. Munoz came to mend the engine. Grist, Dutch and Juno came because nobody told them not to.', lines: [[Teller, 'Which of these is the sickbay?'], [Brack, 'Pick one.'], [Juno, 'Captain, there’s somebody calling from the Reach. It’s only one voice.']] },
  7: { title: 'The ninth bunk', picture: 'moth1', text: 'The voice belonged to a raider called Moth. Hask had him in his sights, and didn’t shoot. We’ve painted a coyote on the wall. It looks like a dog.', lines: [[Moth, 'Am I a prisoner?'], [Hask, 'You are washing up.']] },
}
