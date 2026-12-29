import { shot } from './cinematics.ts'
import type { Tale } from './tale.ts'
import { sceneAlt } from './sceneArt.ts'
import { cuts, drawn, focus, pane, say, scene, wire, type Beat } from './pages.ts'

// The comics for Missions 7 to 9. missions.ts says when each one plays.
// Missions 7 and 8, and Mission 9, are drawn.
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
    pane('bleeding', sceneAlt('bleeding'), cuts.bigRight[0],
      say(298, 35, 330, 'Somebody’s bleeding your reactor. Look at the numbers.', [141, 181]),
      wire(350, 342, 282, 'WE HAVE LOOKED. THE NUMBERS ARE FINE.'),
      say(30, 355, 295, 'It’s the numbers that are lying to you.', [140, 187])),
    pane('invoices', sceneAlt('invoices'), cuts.bigRight[1],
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
    pane('ladder', sceneAlt('ladder'), cuts.bigRight[2],
      say(682, 393, 273, 'They want to borrow Grist?', [935, 321]),
      say(1170, 452, 380, 'That, or a quarter of what we earn.', [1344, 271]),
      say(873, 666, 395, 'Grist isn’t a ladder, Captain.', [972, 333])),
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
  ...drawn([
    pane('pellcuffed', sceneAlt('pellcuffed'), cuts.pair[0],
      say(36, 36, 350, 'Never once threatened me, you know. Just asked me to keep order.', [211, 329]),
      say(420, 36, 355, 'You aimed orbital guns at your own fleet, Pell.', [464, 327]),
      say(36, 678, 355, 'Mutineers and deserters, Captain. Someone had to sweep up.', [213, 333])),
    pane('twoguns', 'From inside Kestrel 9’s cockpit past Sira and Brack, two colossal Castigon Ring orbital guns swivel round with red targeting lamps aimed straight at the windscreen.', cuts.pair[1],
      say(828, 38, 370, 'Two gun platforms ignored the shutoff. They’re tracking us now.', [1005, 385]),
      say(1225, 38, 340, 'Good. Draw their fire off Wray’s hull.', [1395, 395])),
  ]),
]

// The second ally. Ends on what to do about Redline-9.
export const bargain: Beat[] = [
  scene('wraydeal', 'Inside Castigon Ring’s sandbagged hotel ballroom with cruisers outside the arched windows, Admiral Wray pours Captain Brack a cup of tea across a long bare table.',
    say(52, 40, 475, 'You saved my docks. You can have every cruiser I can fuel.', [455, 370]),
    say(1080, 40, 310, 'What’s the catch?', [1145, 395]),
    say(465, 165, 465, 'Clear my name on Redline-9. Put it on the open band.', [525, 375])),
  scene('facing', 'War-Chief Vohn leans across the bare ballroom table facing Admiral Wray, Krell warriors behind him and Directorate officers behind her, with Captain Brack watching between them.',
    say(52, 36, 505, 'You ordered the volley! Six thousand of my blood burned there!', [535, 255]),
    say(960, 36, 500, 'They were leaving. I gave the order to fire anyway.', [1135, 275]),
    say(52, 182, 415, 'So we turned back and bled four thousand of yours.', [495, 310])),
  scene('secondpage', 'Juno leans in close to show Captain Brack a glowing slate in the dim ballroom while Admiral Wray stands alone at the sandbagged window behind them.',
    say(52, 38, 520, 'Hold on—there’s a second signature on the Post Forty bury order.', [765, 395]),
    say(1135, 38, 390, 'Vance signed it. Who else?', [1180, 305]),
    say(52, 174, 445, 'Wray. Back when she still had captain’s stripes.', [735, 440])),
]

// Mission 9, on the way in.
export const drift = (pact: 'shared' | 'lent'): Beat[] => [
  { picture: 'citadel', caption: ['The Citadel-Drift.', 'Oldest Krell stronghold on the rim.', 'Something inside is beating the war-drum.'] },
  pact === 'lent'
    ? focus('50% 42%', scene('namesread', 'Grist sits hunched on a crate in Kestrel 9’s medbay holding its tattered ward notebook while Teller rests a quiet hand on Grist’s battered metal arm.',
      say(48, 36, 520, 'I am back, Teller. The Collective asked for the final casualty count.', [535, 225]),
      say(1070, 42, 365, 'Did you hand it over?', [970, 260]),
      say(48, 172, 425, 'No. I read them every name instead. Nine days straight.', [520, 265])))
    : scene('quarter', 'The Assessor blazes indignantly on a bulkhead monitor while little robot clerk Tally stands proudly beside a ledger and an open chest of coins.',
      say(48, 36, 510, 'FIRST REMITTANCE RECEIVED. FOUR CREDITS SHORT.', [495, 305]),
      say(1005, 40, 535, 'Deliberate. Wanted to see if your auditors still checked the pennies.', [985, 335]),
      say(48, 166, 395, 'NOTED. DO NOT DO IT AGAIN.', [480, 330])),
  { illustration: 'lunch', cast: [rusk, Brack], lines: [
    [rusk, 'Directorate envoy to the Krell clans. They asked for a volunteer.'],
    [Brack, 'You put your hand up?'],
    [rusk, 'Missed the briefing. Came back from mess with orders on my desk.'],
  ] },
  { illustration: 'ownships', cast: [Vohn, Hask], lines: [
    [Vohn, 'Those are my old ironclads out there. Dead silent on every hail.'],
    [Hask, 'They’re not ignoring you, War-Chief. Something else has the channel.'],
  ] },
]

// The old regiment offers a way back before the drum tests his obedience.
export function thirdRecon(t: Tale): Beat[] {
  let reply = '“I fired on families at Palisade. You can’t pin that over it.”'
  if (t.heard.includes('crew.tale-vow.0')) {
    reply = t.heard.includes('crew.tale-vow.read')
      ? '“We’re still writing down the names of the people we shot.”'
      : '“I just put my name on the record. Leave it there.”'
  } else if (t.heard.includes('crew.tale-vow.1')) {
    reply = t.heard.includes('crew.tale-vow.read')
      ? '“A family at Palisade put their daughter’s name where that badge goes.”'
      : '“The families at Palisade get to speak first. I’ll wait.”'
  }
  return [
    shot('hask-salute', { seconds: 3.4, score: '', cue: ['step-heavy', 0.25, 0.85] }, '“Third Recon. Officer on deck.”'),
    shot('hask-rank', { seconds: 7, score: '' }, '“Hask, why’s he saluting you?”', '“He was my corporal.”', '“He outranks you.”', '“He does now.”'),
    shot('hask-pin', { seconds: 5, score: '' }, '“The elders will tear up the warrant. Take the Third home, sir.”'),
    shot('hask-pin', { seconds: 5, score: '' }, reply),
    shot('hask-ramp', { seconds: 5, score: '', cue: ['step', 0.22, 0.9] }, '“What shall I tell them, sir?”', '“I’ll come home. I’ll stand at the hearing.”'),
  ]
}

// The door of the War-Hall.
export const warhall: Beat[] = [
  ...drawn([
    pane('drumdoor', sceneAlt('drumdoor'), cuts.pair[0],
      say(230, 36, 365, 'The blood-drum. Clans only strike it when the hull’s already lost.', [325, 216]),
      say(440, 415, 325, 'Who’s hammering it now?', [120, 375]),
      say(36, 724, 320, 'No Krell alive. Open the bulkhead.', [320, 252])),
    pane('hears', sceneAlt('hears'), cuts.pair[1],
      say(828, 353, 338, 'Drum’s inside my skull. Telling me to turn the rifle on the squad.', [1050, 290]),
      say(1235, 373, 325, 'Keep your safety on, Hask.', [1330, 283]),
      say(828, 728, 370, 'Relax. I’ve ignored worse orders than this.', [1062, 317])),
  ]),
]

// Three allies. Ends on which of them has to wait.
export const weaklink: Beat[] = [
  { picture: 'drumstops', caption: ['The drum cuts out.', 'Then every speaker in the sector bursts with static.'] },
  scene('allradios', sceneAlt('allradios'),
    wire(45, 36, 520, 'Three fleets under one roof, Captain. Nobody’s managed two in twenty years.'),
    say(595, 40, 410, 'We’re coming to tear your wires out.', [625, 400]),
    wire(1045, 36, 505, 'Save the fuel. I’m already on my way to you.')),
  scene('moving', sceneAlt('moving'),
    say(65, 535, 490, 'Whole black mass just broke orbit. We’ve got days, tops.', [355, 343]),
    say(1010, 455, 510, 'Refinery’s dry. Only enough burn-fuel to get two fleets moving.', [1168, 280]),
    say(45, 737, 375, 'We brought three. Somebody stays behind.')),
]
