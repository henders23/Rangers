import { cuts, drawn, pane, say, scene, wire, type Beat } from './pages.ts'

// The comics for Missions 7 to 9. missions.ts says when each one plays.
// Only the start of Mission 7 is drawn. The rest is two people talking, or a line over a picture.
// Swap a beat for a drawn page when there's one to swap it for. The words can stay as they are.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Juno = 9, Moth = 10, Yale = 12, Tally = 13, Vohn = 14
export const clement = 'Brother Clement', assessor = 'The Assessor', wray = 'Admiral Wray', pell = 'Major Pell', rusk = 'Captain Rusk', caretaker = 'The caretaker'

// Mission 7, on the way in.
export const forge: Beat[] = [
  { picture: 'forgewindow', caption: ['The Star-Forge.', 'It builds half the Synth navy.', 'This week it’s mostly on fire.'] },
  scene('scouts', 'Vohn and AX-4 face each other on the bridge. Between them, through a porthole, a broken black ship drifts towards the forge.',
    say(330, 35, 430, 'My scouts followed a black ship here. It went in broken.', [325, 340]),
    say(1000, 110, 380, 'And it came out mended?', [1300, 455]),
    say(575, 195, 370, 'It came out. My scouts did not.', [345, 360])),
  ...drawn([
    pane('clement', 'Brother Clement, scrubbed pink and smiling, holds up a scrubbing brush. His followers mop the deck behind him.', cuts.pair[0],
      say(50, 40, 700, 'Turn back! The Clean Hands will scrub this place out of the sky!', [424, 162]),
      wire(530, 185, 245, 'We only want a word with it.'),
      say(535, 325, 240, 'Then you’ll be scrubbed too!', [452, 365])),
    pane('assessor', 'The Assessor, a robot built like a filing cabinet with one lamp for a face, stands in front of its clerks.', cuts.pair[1],
      say(825, 40, 310, 'HUMAN VESSEL. LEAVE, OR YOU WILL BE MELTED DOWN.', [1165, 185]),
      wire(1290, 50, 270, 'We’re not with them.'),
      say(1285, 160, 275, 'THAT IS WHAT THEY WOULD SAY.', [1225, 195])),
  ]),
  { cast: [Sira, Brack], lines: [
    [Sira, 'So they’re both going to shoot at us.'],
    [Brack, 'Makes a change from taking turns.'],
  ] },
]

// The forge lets them in, and finds out why it's dying.
export const furnace: Beat[] = [
  { cast: [Juno, assessor], lines: [
    [Juno, 'Somebody’s bleeding your reactor. Look at the numbers.'],
    [assessor, 'WE HAVE LOOKED. THE NUMBERS ARE FINE.'],
    [Juno, 'It’s the numbers that are lying to you.'],
  ] },
  { cast: [Tally, assessor], lines: [
    [Tally, 'You have mended eleven ships that you never built. I have the invoices.'],
    [assessor, 'WHO IS THIS?'],
    [Tally, 'I used to work for you.'],
  ] },
  { cast: [assessor, Brack], lines: [
    [assessor, 'THERE IS SOMETHING IN THE CONTROLS.'],
    [Brack, 'Since when?'],
    [assessor, 'IT SAYS “SINCE ALWAYS”.'],
  ] },
]

// The first ally, and what it costs. Ends on who pays.
export const price: Beat[] = [
  { cast: [assessor, Brack], lines: [
    [assessor, 'THE COLLECTIVE WILL FIGHT BESIDE YOU.'],
    [Brack, 'Good.'],
    [assessor, 'THERE IS A FORM.'],
  ] },
  { cast: [assessor, Grist], lines: [
    [assessor, 'THAT UNIT HAS COUNTED EVERY WOUNDED PERSON IT EVER MET.'],
    [Grist, 'Yes. It is a long book.'],
    [assessor, 'WE HAVE NEVER COUNTED. WE WOULD LIKE TO BORROW IT.'],
  ] },
  { cast: [Teller, Brack], lines: [
    [Teller, 'They want to borrow Grist?'],
    [Brack, 'That, or a quarter of what we earn.'],
    [Teller, 'Grist isn’t a ladder, Captain.'],
  ] },
]

// Mission 8, on the way in.
export const ringcity: Beat[] = [
  { picture: 'world-ring', caption: ['Castigon Ring.', 'Two million people, forty guns and one very good hotel.'] },
  { cast: [Moth, Dutch], lines: [
    [Moth, 'Castigon? Isn’t that where our door’s from?'],
    [Dutch, 'Nobody mention the door, love.'],
  ] },
  { cast: [wray, Brack], lines: [
    [wray, 'I’ve buried eleven thousand people this year, Captain. I’m tired.'],
    [Brack, 'Then help me bury what did it.'],
    [wray, 'I’m eight minutes out. Get the kettle on.'],
  ] },
  { cast: [Juno, Yale], lines: [
    [Juno, 'The city’s guns are turning round. They’re pointing at Wray.'],
    [Yale, 'They can’t. Somebody’d need the grid key.'],
    [Juno, 'Who’s got the grid key?'],
  ] },
  { cast: [pell, Yale], lines: [
    [pell, 'Corporal Yale. You left your door.'],
    [Yale, 'Major Pell? What are you doing down there?'],
    [pell, 'Tidying.'],
  ] },
]

// The key's out. Two of the guns haven't noticed.
export const gridkey: Beat[] = [
  { cast: [pell, Brack], lines: [
    [pell, 'It never threatened me, you know. It only ever asked me to tidy up.'],
    [Brack, 'You pointed a city at your own fleet.'],
    [pell, 'Yes. It does look untidy, doesn’t it?'],
  ] },
  { cast: [Sira, Brack], lines: [
    [Sira, 'Two of the guns are still awake. They’ve seen us.'],
    [Brack, 'Good. Better us than her.'],
  ] },
]

// The second ally. Ends on what to do about Redline-9.
export const bargain: Beat[] = [
  { cast: [wray, Brack], lines: [
    [wray, 'You kept my city standing. You can have every cruiser I’ve got.'],
    [Brack, 'And what do you want?'],
    [wray, 'Tell everybody that Redline-9 wasn’t my fault.'],
  ] },
  { cast: [Vohn, wray], lines: [
    [Vohn, 'It was your fault. Six thousand of mine died there.'],
    [wray, 'They were leaving. I gave the order to fire.'],
    [Vohn, 'So we turned round. Four thousand of yours.'],
  ] },
  { cast: [Juno, Brack], lines: [
    [Juno, 'There’s a second page. Two people signed the order about Post Forty.'],
    [Brack, 'Vance. And who else?'],
    [Juno, 'She was only a captain then.'],
  ] },
]

// Mission 9, on the way in.
export const drift = (pact: 'shared' | 'lent'): Beat[] => [
  { picture: 'world-drift', caption: ['The Citadel-Drift.', 'The oldest Krell fortress there is.', 'Somebody’s playing a drum in it.'] },
  pact === 'lent'
    ? { cast: [Grist, Teller], lines: [
      [Grist, 'I am back. They asked me for the number.'],
      [Teller, 'And did you give it to them?'],
      [Grist, 'I read them the names instead. It took nine days. Nobody left.'],
    ] }
    : { cast: [assessor, Tally], lines: [
      [assessor, 'YOUR FIRST QUARTER HAS ARRIVED. IT IS FOUR CREDITS SHORT.'],
      [Tally, 'I know. I wished to see if you would check.'],
      [assessor, 'WE LIKE THIS ONE.'],
    ] },
  { cast: [rusk, Brack], lines: [
    [rusk, 'I’m your envoy to the Krell. They asked for volunteers.'],
    [Brack, 'And you volunteered?'],
    [rusk, 'I was at lunch.'],
  ] },
  { cast: [Vohn, Hask], lines: [
    [Vohn, 'Those are my own ships out there. They do not answer me.'],
    [Hask, 'They are listening to something else, War-Chief.'],
  ] },
]

// The door of the War-Hall.
export const warhall: Beat[] = [
  { cast: [Vohn, Brack], lines: [
    [Vohn, 'That is the war drum. It is only played when we are losing.'],
    [Brack, 'Who’s playing it?'],
    [Vohn, 'Nobody that I know.'],
  ] },
  { cast: [Hask, Teller], lines: [
    [Hask, 'I can hear it from here. It is telling me to shoot all of you.'],
    [Teller, 'Are you going to?'],
    [Hask, 'No. I have been told to shoot people before.'],
  ] },
]

// Three allies. Ends on which of them has to wait.
export const weaklink: Beat[] = [
  { picture: 'starsout', caption: ['The drum stops.', 'Then every radio in the galaxy comes on at once.'] },
  { cast: [caretaker, Brack], lines: [
    [caretaker, 'You’ve made three friends, Captain. In twenty years, nobody’s managed two.'],
    [Brack, 'We’re coming for you.'],
    [caretaker, 'No need. I’ve already set off.'],
  ] },
  { cast: [Juno, Sira], lines: [
    [Juno, 'It’s moving. All of it. We’ve got days.'],
    [Sira, 'We’ve got the fuel to get two of them ready.'],
    [Juno, 'There are three of them.'],
  ] },
]
