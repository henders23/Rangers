import { cuts, drawn, focus, pane, say, scene, wire, type Beat } from './pages.ts'

// The comics for Missions 7 to 9. missions.ts says when each one plays.
// Mission 7 and the opening of Mission 8 are drawn. The rest is two people talking, or a line over a picture.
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
  scene('bothsides', 'Sira turns back from the helm and Brack leans on the rail while Clean Hands ships and Star-Forge turrets both open fire outside.',
    say(70, 50, 500, 'So they’re both going to shoot at us.', [405, 345]),
    say(930, 50, 520, 'Makes a change from taking turns.', [1175, 250])),
]

// The forge lets them in, and finds out why it's dying.
export const furnace: Beat[] = [
  ...drawn([
    pane('bleeding', 'Juno taps a cracked reactor terminal in the smoky Star-Forge control room while the towering Assessor watches motionless.', cuts.bigRight[0],
      say(30, 32, 330, 'Somebody’s bleeding your reactor. Look at the numbers.', [215, 165]),
      say(350, 342, 282, 'WE HAVE LOOKED. THE NUMBERS ARE FINE.', [452, 278]),
      say(30, 355, 295, 'It’s the numbers that are lying to you.', [195, 285])),
    pane('invoices', 'Little clerk robot Tally holds up a long ribbon of paper invoices, looking way up at the baffled Assessor.', cuts.bigRight[1],
      say(32, 472, 315, 'You have mended eleven ships that you never built. I have the invoices.', [205, 665]),
      say(468, 474, 164, 'WHO IS THIS?', [412, 548]),
      say(32, 795, 235, 'I used to work for you.', [195, 755])),
    pane('controls', 'Black alien glass creeps through the Star-Forge reactor console as the Assessor shines its lamp on it and Brack squints down.', cuts.bigRight[2],
      say(680, 38, 290, 'THERE IS SOMETHING IN THE CONTROLS.', [945, 190]),
      say(1305, 42, 240, 'Since when?', [1345, 285]),
      say(1035, 175, 260, 'IT SAYS “SINCE ALWAYS”.', [1000, 215])),
  ]),
]

// The first ally, and what it costs. Ends on who pays.
export const price: Beat[] = [
  ...drawn([
    pane('theform', 'The Assessor slides a thick brick of Collective paperwork out of its chest drawer toward a deadpan Brack.', cuts.bigRight[0],
      say(272, 30, 232, 'THE COLLECTIVE WILL FIGHT BESIDE YOU.', [245, 100]),
      say(512, 34, 120, 'Good.', [465, 132]),
      say(30, 360, 225, 'THERE IS A FORM.')),
    pane('borrow', 'The Assessor points inquisitively at Grist, who stands calmly in the forge gloom holding its battered ward book.', cuts.bigRight[1],
      say(268, 468, 360, 'THAT UNIT HAS COUNTED EVERY WOUNDED PERSON IT EVER MET.', [235, 530]),
      say(412, 792, 218, 'Yes. It is a long book.'),
      say(30, 770, 330, 'WE HAVE NEVER COUNTED. WE WOULD LIKE TO BORROW IT.')),
    pane('ladder', 'Teller steps up fiercely in front of Brack in Kestrel 9’s corridor while Grist waits quietly behind them with its book.', cuts.bigRight[2],
      say(683, 40, 350, 'They want to borrow Grist?', [915, 250]),
      say(1140, 40, 420, 'That, or a quarter of what we earn.', [1330, 245]),
      say(683, 780, 395, 'Grist isn’t a ladder, Captain.', [915, 620])),
  ]),
]

// Mission 8, on the way in.
export const ringcity: Beat[] = [
  { picture: 'ringwindow', caption: ['Castigon Ring.', 'Two million people, forty guns and one very good hotel.'] },
  ...drawn([
    focus('50% 35%', pane('castigondoor', 'Moth grins and thumbs at the wooden hotel door riveted into Kestrel 9’s bulkhead while Dutch shushes him fiercely.', cuts.zigzag[0],
      say(36, 34, 355, 'Castigon? Isn’t that where our door’s from?', [285, 160]),
      say(560, 34, 355, 'Nobody mention the door, love.', [570, 195]))),
    pane('kettle', 'Admiral Wray looks bone-tired on Kestrel 9’s scratched bridge screen while Brack listens with his tin mug.', cuts.zigzag[1],
      say(966, 28, 342, 'I’ve buried eleven thousand people this year, Captain. I’m tired.', [1170, 150]),
      say(1318, 32, 250, 'Then help me bury what did it.', [1415, 145]),
      say(972, 346, 325, 'I’m eight minutes out. Get the kettle on.', [1180, 280])),
    pane('turnguns', 'Juno points out the viewport in alarm beside Corporal Yale as Castigon Ring’s massive defence guns swivel outward.', cuts.zigzag[2],
      say(32, 470, 325, 'The city’s guns are turning round. They’re pointing at Wray.', [215, 610]),
      say(368, 470, 262, 'They can’t. Somebody’d need the grid key.', [445, 595]),
      say(32, 795, 250, 'Who’s got the grid key?', [215, 735])),
    focus('50% 35%', pane('tidying', 'Major Pell smiles faintly on the intercepted monitor as he turns the brass grid key while Corporal Yale stares in shock.', cuts.zigzag[3],
      say(680, 474, 315, 'Corporal Yale. You left your door.', [1010, 580]),
      say(1170, 474, 390, 'Major Pell? What are you doing down there?', [1335, 580]),
      { at: [710, 685], width: 165, text: 'Tidying.', tail: [[840, 696], [840, 720], [980, 615]] })),
  ]),
]

// The key's out. Two of the guns haven't noticed.
export const gridkey: Beat[] = [
  { cast: [pell, Brack], lines: [
    [pell, 'Never once threatened me, you know. Just asked me to keep order.'],
    [Brack, 'You aimed orbital guns at your own fleet, Pell.'],
    [pell, 'Mutineers and deserters, Captain. Someone had to sweep up.'],
  ] },
  { cast: [Sira, Brack], lines: [
    [Sira, 'Two gun platforms ignored the shutoff. They’re tracking us now.'],
    [Brack, 'Good. Draw their fire off Wray’s hull.'],
  ] },
]

// The second ally. Ends on what to do about Redline-9.
export const bargain: Beat[] = [
  { cast: [wray, Brack], lines: [
    [wray, 'You saved my docks. You can have every cruiser I can fuel.'],
    [Brack, 'What’s the catch?'],
    [wray, 'Clear my name on Redline-9. Put it on the open band.'],
  ] },
  { cast: [Vohn, wray], lines: [
    [Vohn, 'You ordered the volley! Six thousand of my blood burned there!'],
    [wray, 'Your frigates broke formation. I fired to hold the lane.'],
    [Vohn, 'So we turned back and bled four thousand of yours.'],
  ] },
  { cast: [Juno, Brack], lines: [
    [Juno, 'Hold on—there’s a second signature on the Post Forty bury order.'],
    [Brack, 'Vance signed it. Who else?'],
    [Juno, 'Wray. Back when she still had captain’s stripes.'],
  ] },
]

// Mission 9, on the way in.
export const drift = (pact: 'shared' | 'lent'): Beat[] => [
  { picture: 'world-drift', caption: ['The Citadel-Drift.', 'Oldest Krell stronghold on the rim.', 'Something inside is beating the war-drum.'] },
  pact === 'lent'
    ? { cast: [Grist, Teller], lines: [
      [Grist, 'I am back, Teller. The Collective asked for the final casualty count.'],
      [Teller, 'Did you hand it over?'],
      [Grist, 'No. I read them every name instead. Nine days straight.'],
    ] }
    : { cast: [assessor, Tally], lines: [
      [assessor, 'FIRST REMITTANCE RECEIVED. FOUR CREDITS SHORT.'],
      [Tally, 'Deliberate. Wanted to see if your auditors still checked the pennies.'],
      [assessor, 'NOTED. DO NOT DO IT AGAIN.'],
    ] },
  { cast: [rusk, Brack], lines: [
    [rusk, 'Directorate envoy to the Krell clans. They asked for a volunteer.'],
    [Brack, 'You put your hand up?'],
    [rusk, 'Missed the briefing. Came back from mess with orders on my desk.'],
  ] },
  { cast: [Vohn, Hask], lines: [
    [Vohn, 'Those are my old ironclads out there. Dead silent on every hail.'],
    [Hask, 'They’re not ignoring you, War-Chief. Something else has the channel.'],
  ] },
]

// The door of the War-Hall.
export const warhall: Beat[] = [
  { cast: [Vohn, Brack], lines: [
    [Vohn, 'The blood-drum. Clans only strike it when the hull’s already lost.'],
    [Brack, 'Who’s hammering it now?'],
    [Vohn, 'No Krell alive. Open the bulkhead.'],
  ] },
  { cast: [Hask, Teller], lines: [
    [Hask, 'Drum’s inside my skull. Telling me to turn the rifle on the squad.'],
    [Teller, 'Keep your safety on, Hask.'],
    [Hask, 'Relax. I’ve ignored worse orders than this.'],
  ] },
]

// Three allies. Ends on which of them has to wait.
export const weaklink: Beat[] = [
  { picture: 'starsout', caption: ['The drum cuts out.', 'Then every speaker in the sector bursts with static.'] },
  { cast: [caretaker, Brack], lines: [
    [caretaker, 'Three fleets under one roof, Captain. Nobody’s managed two in twenty years.'],
    [Brack, 'We’re coming to tear your wires out.'],
    [caretaker, 'Save the fuel. I’m already on my way to you.'],
  ] },
  { cast: [Juno, Sira], lines: [
    [Juno, 'Whole black mass just broke orbit. We’ve got days, tops.'],
    [Sira, 'Refinery’s dry. Only enough burn-fuel to get two fleets moving.'],
    [Juno, 'We brought three. Somebody stays behind.'],
  ] },
]
