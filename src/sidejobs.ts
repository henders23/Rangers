import type { Effect } from './conduct.ts'

// The job you were sent on is never the only one down there. Each of the late decks has somebody
// else on it, a clock of their own, and two ways to settle it. One of them's on page nine.
// Nothing in here imports anything that runs, because the tactics read it.
export type Trick = 'draw' | 'blast' | 'flinch' | 'yield' | 'jam' | 'wait'
type Way = Effect & {
  label: string
  // What it does, on the button.
  detail: string
  // What the ticker says when it's done, and what the report says when you get home.
  log: string
  after: string
  trick?: Trick
}
export type SideJob = {
  name: string; plea: string; by: number; good: Way; bad: Way; lost: string; missed: string
}
// A call for help on a story deck: where the room is, who's on the radio, what the page before says,
// what's running out, and how many rounds they need if you tell them no.
export type Call = SideJob & { at: number; from: string; tip: string; clock: string; notice: number; picture: string; alarm?: true }
export const sideJobs: Record<string, SideJob> = {
  sanctuary: {
    name: 'The live charge',
    plea: 'They’ve already set one of the cutting charges. There are nine thousand people asleep on that branch.',
    by: 5,
    good: {
      label: 'Defuse the charge', detail: '', mercy: 1, morale: 8,
      log: 'The charge is dead. Whoever wired it was in a hurry.',
      after: 'You pulled the charge off the branch. The nine thousand never stirred. One of them was snoring.',
    },
    bad: {
      label: 'Turn it on them', detail: 'Every enemy −4 HP', dread: 2, morale: -4, trick: 'blast', trust: [[3, -1]],
      log: 'Four metres to the left, and facing the other way. It takes some of them, and it takes the branch.',
      after: 'You turned the charge round. It did what it was made for. So did the nine thousand behind it, for about a second.',
    },
    lost: 'The charge goes. A branch comes down, with nine thousand people on it.',
    missed: 'The charge went off while you were busy. They’ve read out the nine thousand names. It took a night and a day.',
  },
  toll: {
    name: 'The night shift',
    plea: 'Six cleaners are locked in the bunk room, next to the line you’re about to blow.',
    by: 5,
    good: {
      label: 'Let them out', detail: '', mercy: 1, morale: 8,
      log: 'Six cleaners run for the shuttle in their socks. One goes back for her good shoes.',
      after: 'Six cleaners came home with you. They’ve asked who’s paying them for tonight.',
    },
    bad: {
      label: 'Walk them out in front', detail: 'Enemies −15 aim', dread: 2, morale: -6, trick: 'flinch', trust: [[2, -1]],
      log: 'You put the cleaners between you and the guns. The guards know all of them by name.',
      after: 'The cleaners lived, most of them. You’d stood behind them. Teller won’t stand anywhere near you.',
    },
    lost: 'Somebody bangs on the bunk room door for a while, and then they don’t.',
    missed: 'Nobody unlocked the bunk room. There were six of them. The Concession has docked their pay for leaving early.',
  },
  errand: {
    name: 'Cabin 41',
    plea: 'There’s a man in cabin 41 on a ventilator. It runs off the panel you’ve come to switch off.',
    by: 6,
    good: {
      label: 'Leave him a battery', detail: '', mercy: 1, morale: 8,
      log: 'He’s got forty hours now. He asks who sent you, and nobody wants to say.',
      after: 'You left the man in cabin 41 a rifle battery. He sent it back a week later, charged, with a note.',
    },
    bad: {
      label: 'Hold the plug on the tannoy', detail: 'Everyone in sight surrenders, bar their leader', dread: 2, morale: -6, trick: 'yield', trust: [[4, -1]],
      log: 'You let the whole ship listen to him breathe, and you tell them what happens next.',
      after: 'They put their rifles down for the man in cabin 41. He’s alive. Wherever he sleeps next, he’s asked for a lock.',
    },
    lost: 'The noise from cabin 41 stops.',
    missed: 'The man in cabin 41 was called Arno Achterberg. He was on the rota for Thursday.',
  },
  ledger: {
    name: 'The claim files',
    plea: 'The auditors are burning the gate claims. Three hundred and twelve files, and the strongroom’s open beside them.',
    by: 7,
    good: {
      label: 'Save the files', detail: '', mercy: 1, morale: 8,
      log: 'Three hundred and twelve files, a bit singed. Somebody’s underlined the ages.',
      after: 'You brought the claim files out. Three hundred and twelve families can prove it now. Adair’s started writing to them.',
    },
    bad: {
      label: 'Empty the strongroom', detail: '', dread: 1, credits: 900,
      log: 'Bearer bonds. The files were in the way, so they’re on the fire.',
      after: 'The strongroom paid 900 CR. You stepped over the claim files to get at it. Adair saw you do it.',
    },
    lost: 'The last of the claim files goes up the flue.',
    missed: 'The claim files burned. Three hundred and twelve families have got your word for it.',
  },
  ninth: {
    name: 'The clerks',
    plea: 'Tolliver’s locked four clerks in the purser’s office. They’ve seen the books. The cash box is in there with them.',
    by: 5,
    good: {
      label: 'Unlock the office', detail: 'The launch leaves a round later', mercy: 1, trick: 'wait',
      log: 'Four clerks come out. The oldest has the launch’s fuel cap in her handbag.',
      after: 'The clerks got home. The oldest had been taking the launch’s fuel cap to bed with her for eleven years, just in case.',
    },
    bad: {
      label: 'Just take the cash box', detail: '', dread: 1, credits: 1100,
      log: 'Eleven hundred, in small notes. The clerks watch you count it through the glass.',
      after: 'You did the cash box and left the door. The stewards found the clerks on Sunday. They were hungry, and they’d describe you to anybody.',
    },
    lost: 'There’s smoke under the purser’s door. The knocking’s stopped.',
    missed: 'There were four clerks in the purser’s office. The Concession had them down as stationery.',
  },
  signal: {
    name: 'The first tape',
    plea: 'The post is wiping its archive. The twelve recorded messages home, seventy years ago, and nobody sent them.',
    by: 6,
    good: {
      label: 'Save the messages', detail: '', mercy: 1, morale: 8,
      log: 'You’ve got them. The first one starts, “Hello, love. It’s only the one night.”',
      after: 'You sent the messages. Eleven had nobody left to go to. The twelfth was answered in four minutes.',
    },
    bad: {
      label: 'Use the power for a jammer', detail: 'Every enemy pinned this round, −10 aim after', dread: 1, trick: 'jam',
      log: 'The archive goes blank. So does every radio on the post.',
      after: 'You needed the power more than they needed the messages. You haven’t told the twelve, and they haven’t asked. Grist says they will.',
    },
    lost: 'The archive finishes wiping. Archive empty, it says. Have a nice day.',
    missed: 'The messages home are gone. The twelve have asked if anybody ever wrote back.',
  },
}

// Calls for help on the new campaign's decks. The rules for them are in distress.ts.
export const calls: Record<string, Call> = {
  forge: {
    name: 'The coolant room', from: 'Coolant room', at: 30, notice: 2, by: 4, clock: 'Air until', alarm: true, picture: 'face-tamm',
    tip: 'Three stokers are shut in the coolant room, and they’re short of air. It’s the opposite way from the first node.',
    plea: 'There’s three of us in the coolant room. The door’s stuck from this side, and the air’s going.',
    good: {
      label: 'Open the door', detail: 'Ends this Ranger’s turn. All three get out',
      log: 'Three stokers come out coughing and go down the service lift. One of them has brought her kettle.',
      after: 'We got the coolant room open. Three stokers, all breathing. One said she’d find us.',
    },
    bad: {
      label: 'Tell them you’re not coming', detail: 'They’ll try the duct. It’s narrow',
      log: '“Right,” she says. “Thanks for saying.” You can hear them pulling the grating off.',
      after: 'We told the coolant room nobody was coming, while they still had air to try the duct.',
    },
    lost: 'The coolant room’s stopped answering.',
    missed: 'Three stokers ran out of air in the coolant room. We’d heard them ask.',
  },
  hall: {
    name: 'The armoury', from: 'The armoury', at: 19 * 32 + 16, notice: 1, by: 9, clock: 'Door holds until', picture: 'drumdoor',
    tip: 'Nine recruits are shut in the armoury, the other way.',
    plea: 'Nine recruits, in the armoury. We can’t hear the drum in here. They’re breaking the door down so we can.',
    good: {
      label: 'Get them out', detail: 'Ends this Ranger’s turn. All nine get out, and pin the two nearest guards', trick: 'draw',
      log: 'Nine recruits come out all at once and go straight through the guards, with their hands over each other’s ears.',
      after: 'We got nine recruits out of the armoury. The youngest saluted Hask, then asked if that was allowed.',
    },
    bad: {
      label: 'Tell them to run for it', detail: 'Pins the two guards nearest the armoury this turn. Most of the nine won’t make it', trick: 'draw',
      log: 'The armoury door opens and nine recruits run for it. The guards turn round.',
      after: 'We told the recruits to run, and the guards went after them instead of us. Three got out.',
    },
    lost: 'The armoury door’s down. You can hear nine more people keeping time.',
    missed: 'The guards broke down the armoury door. We’d heard the recruits ask. By the end they were drumming too.',
  },
}
export const callFor = (id: string): SideJob => sideJobs[id] ?? calls[id]

// Somebody else is out there in the big ship fights too, and they're not built for it.
export type Plight = { who: string; at: number; plea: string; cover: string; ram: string; saved: string; lost: string; rammed: string; quiet: string }
export const plights: Record<string, Plight> = {
  echo: {
    who: 'The Kittiwake', at: 34,
    plea: 'You’re not the only one who heard that distress code. A fishing boat’s come to help. It’s two brothers, sixteen and nineteen, and they’ve brought soup.',
    cover: 'You’re between them and the Kittiwake. Take what comes.',
    ram: 'You tell the Kittiwake which way to steer. They say “Yes, Captain.” They’re thrilled.',
    saved: 'The Kittiwake’s fine. You’ve got eleven litres of soup, and the younger one’s asked how you join.',
    lost: 'The Kittiwake was hit. They’d only come to help. There’s soup all over the lane, frozen.',
    rammed: 'The Kittiwake went where you sent her. Morrow only pretended that people would die out here.',
    quiet: 'Is somebody there? My brother’s not answering. We only brought soup.',
  },
  auction: {
    who: 'Lot Four', at: 24,
    plea: 'Lot Four’s slipped her mooring, with eleven hundred minds aboard, and she’s drifting into the line of fire.',
    cover: 'You’re between them and Lot Four. Take what comes.',
    ram: 'You put a tow line on Lot Four and let go of it at the right moment.',
    saved: 'Lot Four is safe. Eleven hundred people have sent you one very long thank-you letter.',
    lost: 'Lot Four was hit, and the bidding on her closed.',
    rammed: 'You used Lot Four as a hammer. There were eleven hundred people in it. AX-4 has counted them twice.',
    quiet: 'We wrote to you, Captain. Did the letter not',
  },
  muster: {
    who: 'The pilot boat', at: 20,
    plea: 'Haven’s pilot boat is dead in the water. There’s a man and his two daughters aboard, and he’s apologising for the trouble.',
    cover: 'You’re between them and the pilot boat. Take what comes.',
    ram: 'You ask the pilot for one more thing. He asks if the girls can get off first. You haven’t the time.',
    saved: 'The pilot boat limped in under your guns. He’s still apologising.',
    lost: 'The pilot boat is gone. Nobody’s sat in his chair at the harbour office.',
    rammed: 'The pilot did as he was asked. The harbour office has asked for his last orders in writing.',
    quiet: 'Sorry about this, Captain. Girls, hold on to me. Sorry.',
  },
  dawn: {
    who: 'Small Mercy', at: 26,
    plea: 'The hospital boat Small Mercy came out early to meet the twelve. She’s lit up like a fairground, and they can see her too.',
    cover: 'You’re between them and Small Mercy. Take what comes.',
    ram: 'You give Small Mercy a heading. She’s a hospital boat, so she trusts you.',
    saved: 'Small Mercy had blankets ready for all twelve. She’d brought thirteen, in case.',
    lost: 'Small Mercy was hit. The twelve had to be met by somebody else.',
    rammed: 'Small Mercy followed your heading to the end. There were nineteen aboard, and you’ve still got the blankets.',
    quiet: 'Kestrel 9, we can see your lights. Are you coming, or shall we',
  },
}
// How long they'll keep asking, how long it takes to see them clear, and what a boat does to a hull.
export const patienceTime = 14
export const coverTime = 12
export const ramDamage = 8
