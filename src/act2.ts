import { say, scene, wire, type Beat } from './pages.ts'

// The comics for Missions 4 to 6. missions.ts says when each one plays.
// Some of them change with what you chose, so those are functions.
const Brack = 0, Hask = 1, Sira = 4, AX4 = 5, Juno = 9, Moth = 10
const Vohn = 'War-Chief Vohn', Yale = 'Corporal Yale', Tally = 'Tally', Pell = 'Major Pell'
const Wray = 'Admiral Wray', Rusk = 'Captain Rusk', Dovi = 'Dovi', Herald = 'The caretaker'

// Mission 4, on the way in.
const cake = 'Dovi holds out a burnt cake. Moth is already eating it. Sira covers her eyes.'
export const halfway: Beat[] = [
  { picture: 'halfway', caption: ['Halfway.', 'Nobody’s flag and everybody’s prices.', 'It’s the nearest thing we’ve got to a home.'] },
  scene('bake', cake,
    say(480, 45, 560, 'For the crew! I baked it myself!', [425, 365]),
    say(1130, 60, 420, 'Don’t eat the cake.', [1340, 215])),
  scene('bake', cake,
    say(490, 45, 340, 'It’s all right.', [850, 200]),
    say(1130, 60, 420, 'It’s really not.', [1340, 215])),
  scene('climb', 'Grist stands very still on the dock while five children climb on it.',
    say(330, 45, 460, 'They asked if they could climb me. I have said yes.', [905, 165]),
    say(250, 210, 340, 'I am learning their names.')),
]

// Juno opens the slate, and the doors come down.
export const lockdown: Beat[] = [
  { cast: [Juno, Brack], lines: [[Juno, 'I’m in. Oh.'], [Juno, 'Brack, get everybody back to the ship.'], [Juno, 'Don’t run. Actually, run.']] },
  scene('lockdown', 'Dock doors slam down behind Major Pell and a rank of Directorate soldiers.',
    say(430, 60, 520, 'This port is closed, by order of the Directorate!', [1020, 235])),
  { cast: [Pell, Brack], lines: [[Pell, 'Captain Brack. I’d like Commander Vance’s slate, please.'], [Brack, 'Never met him.'], [Pell, 'He spoke of you very warmly.']] },
  { cast: [Brack, Yale], lines: [[Yale, 'I’m supposed to be guarding this door.'], [Yale, 'I’m going to go and guard that one. For about a minute.']] },
]

// What Vance signed. Ends on what to tell the crew.
export const signed: Beat[] = [
  scene('quarrel', 'The mess, with the table on its side. Krell on one side and humans on the other, shouting.',
    say(150, 45, 420, 'Your lot did Redline-9!', [490, 225]),
    say(1120, 60, 280, 'Your lot did!', [1095, 220])),
  { cast: [AX4, Moth], lines: [[AX4, 'The file supports both of you.']] },
  { cast: [Juno, Hask], lines: [[Juno, 'Vance knew about the black ships.'], [Juno, 'Somebody reported them eleven years ago, and he buried it.']] },
  { picture: 'order', caption: ['All vessels will disregard Post Forty.', 'Vance, commanding.'] },
  { cast: [Hask, Brack], lines: [[Hask, 'There is a name on it now.']] },
  { cast: [Hask, Brack], lines: [[Hask, 'What will you tell them?'], [Brack, 'He pulled me out of a fire.'], [Hask, 'That is not an answer.']] },
]

// Mission 5, on the way in.
export const convoy = (told: 'truth' | 'buried'): Beat[] => [
  { cast: [AX4, Juno], lines: [[AX4, 'A Synth convoy is carrying black glass to the front line.'], [AX4, 'It is not in their books. I know their books.']] },
  told === 'truth'
    ? { cast: [Moth, Brack], lines: [[Moth, 'Is that what Vance was hiding?'], [Brack, 'Some of it.'], [Moth, 'Right. Let’s go and get it, then.']] }
    : { cast: [Moth, Brack], lines: [[Moth, 'So what’s the bounty on this one?'], [Brack, 'Big.'], [Moth, 'You said that quickly.']] },
]

// What the ledger says. Ends on who gets to read it.
export const ledger: Beat[] = [
  scene('ledger', 'Tally, a small robot clerk with an account book, floats between two long rows of crates.',
    say(400, 45, 520, 'Those are for the Directorate. Those are for the Krell.', [1000, 185]),
    say(330, 175, 480, 'The same number to each. Every month. For nine years.')),
  { cast: [AX4, Tally], lines: [[Tally, 'I reported it as a mistake.'], [AX4, 'What did they say?'], [Tally, 'That it was not a mistake.']] },
  { cast: [Brack, Tally], lines: [[Brack, 'Can you prove any of this?'], [Tally, 'I have kept all of the receipts. Nobody has ever asked before.']] },
  { cast: [Juno, Brack], lines: [[Juno, 'I could put this on every channel there is, tonight.'], [Juno, 'Or there’s an admiral who’d pay a lot to read it first.']] },
]

// Mission 6, on the way in.
export const anchor = (book: 'leaked' | 'sold'): Beat[] => [
  { picture: 'anchor', caption: ['Anchor-Point.', 'Two navies, one distress call, and us.'] },
  { cast: [Rusk, Brack], lines: [[Rusk, 'Kestrel 9? You again. Was that your distress call?'], [Rusk, 'Are you in distress?'], [Brack, 'Give it a minute.']] },
  book === 'leaked'
    ? { cast: [Wray, Brack], lines: [[Wray, 'Half my captains think your ledger’s a hoax.'], [Brack, 'Which half did you bring?'], [Wray, 'Both.']] }
    : { cast: [Wray, Brack], lines: [[Wray, 'I paid you for that ledger, Captain. I didn’t pay for company.'], [Brack, 'You’ll want to see who’s been sending the crates.']] },
  { cast: [Hask, Vohn], lines: [[Vohn, 'You are Krell. Which side is that ship on?'], [Hask, 'Neither, War-Chief. It is very tiring.']] },
]

// Halfway through the battle.
export const arrival: Beat[] = [
  { cast: [Sira, Juno], lines: [[Sira, 'There’s stars going out.'], [Juno, 'Which ones?'], [Sira, 'All of the ones behind them.']] },
  scene('arrival', 'Huge black ships with no lights slide out of nowhere above both fleets.',
    wire(70, 60, 380, 'Good evening, everybody. Please carry on.')),
]

// What it cost. The War-Chief comes aboard at the end of it.
export const cost: Beat[] = [
  scene('quiet', 'Human and Krell warships drift side by side, burning, with their guns quiet.',
    wire(620, 60, 560, 'They’ve stopped shooting at each other. Every one of them.')),
  { cast: [Herald, Brack], lines: [[Herald, 'You made them look up. That was unkind.'], [Herald, 'I’d like you to see what it costs.']] },
  { cast: [Sira, Juno], lines: [[Sira, 'That’s Halfway’s beacon. Why’s he showing us Halfway?']] },
  { picture: 'halfway-gone', caption: [] },
  { cast: [Herald, Brack], lines: [[Herald, 'There. I did ask you to stop.']] },
  { picture: 'cake', caption: [] },
  scene('slice', 'Sira and Moth sit in the mess and eat the last of the cake.',
    say(680, 60, 330, 'It’s terrible.', [610, 320]),
    say(810, 215, 190, 'Yeah.', [1050, 365])),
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
