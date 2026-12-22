import type { Campaign, Mission, Ship } from './campaign.ts'
import { apply, type Effect } from './conduct.ts'
import { commend, officers, rankOf, skillOf } from './command.ts'
import { ports, stations } from './chart.ts'
import { callSign, commission } from './fleet.ts'

// Things out there that aren't on anybody's list. One turns up every few days,
// stays for a few more, and goes. Nobody makes you look.
export type Outcome = Effect & {
  text: string
  data?: number
  crew?: number
  // A hull worth keeping joins the reserve.
  prize?: Exclude<Ship, 'vanguard'>
  // Carry on to another page of the same contact, or go over there with rifles.
  next?: string
  deck?: string
  fight?: Ship[]
}
export type Choice = {
  id: string
  label: string
  detail: string
  // Department whose head makes this possible, and how senior they have to be.
  needs?: [dept: number, rank: number]
  // Chance out of 100 before anyone good at it is standing there. No chance means no risk.
  odds?: number
  dept?: number
  good: Outcome
  bad?: Outcome
}
export type Page = { text: string; line?: [dept: number, one: string, other: string]; choices: Choice[] }
export type Contact = {
  name: string
  kind: 'Derelict' | 'Unknown vessel' | 'Signal'
  ship: Ship | 'vanguard'
  // What long range makes of it.
  trace: string
  after?: string
  when?: (g: Campaign) => boolean
  pages: Record<string, Page>
}
const E = 0, M = 1, W = 2, S = 3, F = 4
const V = 0, K = 1, X = 2, R = 3, SI = 4, A = 5
const walk: Choice = { id: 'leave', label: 'Leave it where it is', detail: 'Log it, and go.', good: { text: 'You put a number on it and a marker buoy, and you go. Nobody says anything on the bridge for a bit.' } }

export const contacts: Record<string, Contact> = {
  halfway: {
    name: 'The Halfway Kitty', kind: 'Derelict', ship: 'escort', trace: 'Dead hull. One light on.',
    pages: {
      start: {
        text: 'A bulk hauler, engines cold, turning over about once a minute. No hull damage. Every lifeboat’s still in its cradle. There’s one light on, in the galley, and it goes off when you point the big lamp at it.',
        line: [S, 'There are forty minutes of air in that hull and it has been there for two years. Somebody is being very careful.',
          'Forty minutes of air, two years old. Either that’s a very small person, or it’s somebody who’s good at sums.'],
        choices: [
          { id: 'knock', label: 'Knock', detail: 'Tap on the hull. Wait. Tap again.', odds: 70, dept: F,
            good: { text: 'Something taps back. It takes three hours to talk her out. She’s the ship’s cook. The rest walked out of the airlock one at a time, following a voice, and she’d had her headphones on. She’d like to work.', mercy: 1, crew: 1, morale: 6 },
            bad: { text: 'The light never comes back on. When you cut in, the galley’s warm and the kettle’s wet, and there’s nobody aboard. You check twice. Then you leave, quite quickly.', morale: -3, data: 1 } },
          { id: 'strip', label: 'Strip the hold', detail: 'There are machine parts in there. She isn’t using them.', odds: 75, dept: E,
            good: { text: 'Four hundred credits of machine parts. On the last trip somebody’s written THANK YOU FOR SHOPPING WITH US in the frost on the galley window, from the inside.', credits: 400, dread: 1 },
            bad: { text: 'The hold’s been wired by someone who expected you. The blast takes out a cutting team’s sled and opens the galley to space. The light goes off for good.', hull: -14, crew: -2, dread: 1, morale: -4 } },
          walk,
        ],
      },
    },
  },
  choirboy: {
    name: 'Unit 0', kind: 'Signal', ship: 'machine', trace: 'Somebody is counting down.',
    pages: {
      start: {
        text: 'A single machine voice on an open band, counting backwards. It’s at nine million and something. The Choir say it isn’t one of theirs, much too quickly.',
        line: [S, 'It has been counting since before the Choir had a word for itself. I would like very much to hear what comes after zero.',
          'It’s counting down. I’ve never met a countdown that finished with cake, but I’m willing to be wrong.'],
        choices: [
          { id: 'ask', label: 'Ask what it’s counting', detail: 'Politely. On its own frequency.', needs: [S, 1], odds: 80, dept: S,
            good: { text: '“People,” it says. “I was asked to stop when there were none left to bring.” It’s a lifeboat beacon, from the first evacuation. Nobody told it the war had ended, or started again. You read it the names of everyone you’ve brought in. It takes them off the total and thanks you.', mercy: 2, data: 2, standing: [2, 1] },
            bad: { text: 'It stops counting. It’s quiet for eleven seconds. Then it starts again from the top, louder.', morale: -4 } },
          { id: 'record', label: 'Record it and sell it', detail: 'There’s a collector on Sable Reach who’ll weep.', good: { text: 'He does weep. He also pays. Someone tells you later that it counts slower now, as if it knows there’s an audience.', credits: 350 } },
          { id: 'zero', label: 'Tell it zero', detail: 'Let the poor thing stop.', good: { text: 'You send it a zero. It says, “Thank you. Were they all right?” You say yes. It switches itself off.', mercy: 1, morale: 2, dread: 1 } },
        ],
      },
    },
  },
  ark: {
    name: 'The Good Intention', kind: 'Unknown vessel', ship: 'alien', trace: 'Large. Alive. Not answering.', when: (g) => g.completed.length >= 3,
    pages: {
      start: {
        text: 'It’s the size of a station and it’s grown, not built. The skin opens as you come alongside. Inside there’s a warm, wet corridor with lights at human head height. There’s a rail. Somebody’s gone to a lot of trouble to make it look like a hospital.',
        line: [M, 'It’s got the red cross on the door, Captain. It’s got it upside down.',
          'My people don’t paint a cross on a healer’s door. We don’t need to be told. Who’s being told?'],
        choices: [
          { id: 'send', label: 'Send your wounded in', detail: 'It might be exactly what it looks like.', odds: 55, dept: M,
            good: { text: 'They come out six hours later, mended, holding hands and unable to say why. The surgeon has found an old bullet that wasn’t on anyone’s chart. It’s been polished.', morale: 10, crew: 4, data: 1 },
            bad: { text: 'It’s very sorry. It had only ever seen drawings. You get most of them back.', crew: -5, morale: -8 } },
          { id: 'sample', label: 'Take a sample from the wall', detail: 'A small one. Gloves on.', needs: [S, 1], good: { text: 'The wall lets go of a piece before the knife gets there. It’s been left out for you, on a little tray, with a label. The label’s blank, but it’s the right shape.', data: 3 } },
          { id: 'burn', label: 'Burn it out', detail: 'You’ve seen one of these before. Or you’ve seen a film.', good: { text: 'It doesn’t scream. The lights at head height go out one by one, from the far end, as if somebody was walking back towards the door. The Veyri pay you for it, and don’t ask you to stay for the meal.', credits: 500, dread: 3, standing: [1, 1], trust: [[X, -1]] } },
          walk,
        ],
      },
    },
  },
  picket: {
    name: 'Picket Nineteen', kind: 'Unknown vessel', ship: 'escort', trace: 'Human transponder. Expired.', when: (g) => g.completed.length >= 2,
    pages: {
      start: {
        text: 'A Patrol picket, guns hot, holding a line that was abandoned four years ago. The lieutenant’s twenty-six. She was twenty-two when they posted her. She challenges you for a code word that belongs to a government that isn’t there any more.',
        line: [W, 'She’s got us locked, and she’s done it properly. I’d hire her.',
          'She’s locked on. She hasn’t fired. I like her already.'],
        choices: [
          { id: 'relieve', label: 'Relieve her', detail: 'Full dress. Read the order out loud.', odds: 75, dept: F,
            good: { text: 'You put on the good jacket and relieve her of her post. She salutes, hands you the log, and sits down on the deck. Eleven of them want to go home. The ship’s still sound, and it’s still got its guns.', mercy: 2, prize: 'escort', morale: 5 },
            bad: { text: 'She asks for the countersign. You haven’t got one. She fires across your bow, and then she apologises, and then she fires again. You back off. She’s still there.', hull: -12, morale: -2 } },
          { id: 'orders', label: 'Give her new orders', detail: 'She’ll hold any line you point at. You need a line held.', good: { text: 'You make up an order number. She writes it down. She’ll sit off Driftwatch now until somebody tells her to stop, and it won’t be you, because you’ll have forgotten.', dread: 2, standing: [0, 1], credits: 300, trust: [[V, -1]] } },
          { id: 'fight', label: 'Take the ship', detail: 'It’s a good ship, wasted out here.', good: { text: 'She sees your ports open. She sounds almost relieved.', dread: 1, fight: ['escort'] } },
          walk,
        ],
      },
      won: {
        text: 'It takes longer than it should have. She’d drilled them every day for four years. The survivors are lined up in the lock in clean uniforms, in order of height.',
        choices: [
          { id: 'home', label: 'Send them home', detail: 'With the log.', good: { text: 'You send them home with the log and a letter. You write the letter three times.', mercy: 1, morale: -2 } },
          { id: 'sign', label: 'Offer them a job', detail: 'They’re very good.', good: { text: 'Six say yes. They want to know what the line is. You tell them there isn’t one. That takes them a while.', crew: 6 } },
        ],
      },
    },
  },
  wedding: {
    name: 'The Second Honeymoon', kind: 'Derelict', ship: 'escort', trace: 'Music.', when: (g) => g.completed.length >= 4,
    pages: {
      start: {
        text: 'A pleasure boat with the band still playing. It’s a recording. There are sixty places laid and the food’s a year old. All the clocks have been stopped at ten to nine, and there’s a deck below that isn’t on the plans.',
        line: [E, 'The deck below’s drawing more power than the engines did. Somebody’s got the heating on.',
          'There’s a heater running downstairs. I know what it’s for. It’s what I’d do, if I had something to keep warm.'],
        choices: [
          { id: 'below', label: 'Send the squad below', detail: 'Three Rangers, on foot. Bring back whatever’s warm.', good: { text: 'The band’s louder on the stairs.', deck: 'machine' } },
          { id: 'cut', label: 'Cut the power and wait', detail: 'Whatever it is, it can come up to you.', odds: 60, dept: E,
            good: { text: 'An hour later the hatch opens and nine waiters come up with their hands raised. They’re service units. They’d been told to keep the party going until the guests came back. One of them asks if you’d like the fish.', data: 2, mercy: 1, standing: [2, 1] },
            bad: { text: 'It comes up. It doesn’t use the hatch.', hull: -16, crew: -3 } },
          { id: 'silver', label: 'Take the silver', detail: 'Sixty places. Good plate.', good: { text: 'Three hundred credits of forks. The band changes to something slower while you’re carrying them out.', credits: 300 } },
          walk,
        ],
      },
      won: {
        text: 'The guests are down there, all sixty, asleep in the cold in their good clothes. They’d paid to be woken when things got better. The sentries were part of the package.',
        choices: [
          { id: 'wake', label: 'Wake them', detail: 'And tell them.', good: { text: 'You wake them. You tell them it’s not better. There’s a long silence, and then an old man in a paper hat asks if there’s anything he can do to help.', mercy: 2, crew: 5, morale: 4 } },
          { id: 'leave', label: 'Let them sleep', detail: 'They paid for it. It might get better.', good: { text: 'You reset the timer. Ten years. You turn the music down a bit on the way out.', morale: 3, data: 1 } },
          { id: 'bill', label: 'Wake them and charge them', detail: 'Rescue, transport, storage.', good: { text: 'They pay. People in good clothes generally do. The bride asks you to spell your name.', credits: 700, dread: 2 } },
        ],
      },
    },
  },
  bait: {
    name: 'Mayday, Mayday', kind: 'Signal', ship: 'raider', trace: 'A child’s voice, asking for help.',
    pages: {
      start: {
        text: 'It’s a kid. She’s giving a position and a hull number, and she’s doing it well. She says her dad’s asleep and won’t wake up. She says please at the end of every line.',
        line: [S, 'The background noise repeats every ninety-one seconds. I am sorry. I thought that you should know before you decided.',
          'It’s on a loop. Ninety-one seconds. You can hear somebody cough at the join. It’s a good cough. I’d have kept it too.'],
        choices: [
          { id: 'go', label: 'Go in anyway', detail: 'It might be a recording of something true.', good: { text: 'It’s a recording. Two Corsairs come out from behind the wreck with their lights off. But somebody recorded it, once, somewhere.', mercy: 1, fight: ['raider', 'raider'] } },
          { id: 'trace', label: 'Trace where it’s being played from', detail: 'Come at them from behind the speaker.', needs: [S, 1], odds: 75, dept: S,
            good: { text: 'They’re facing the wrong way, with the volume up. You take them at the dock without a shot. The tape’s got a name on the label. You find her, eventually. She’s nineteen and she runs a tug. She’d wondered.', credits: 500, mercy: 1, data: 1 },
            bad: { text: 'They hear you coming, and leave the tape running to slow you down. It does.', morale: -5 } },
          { id: 'shoot', label: 'Shell the position', detail: 'Ninety-one seconds is long enough to be sure.', odds: 85, dept: W,
            good: { text: 'Two Corsairs come apart behind the wreck before they’ve lit their engines. The voice carries on for a while. It’s got its own battery.', credits: 350, dread: 1 },
            bad: { text: 'The wreck goes up. There’s no Corsair. There was a speaker, and next to the speaker there was a man asleep with a bottle. He’d been using it for company.', dread: 3, morale: -6 } },
          walk,
        ],
      },
      won: {
        text: 'The tape player’s bolted to a chair in the flagship’s hold. There’s a rack of others behind it. Somebody’s been collecting.',
        choices: [
          { id: 'keep', label: 'Send the tapes home', detail: 'To whoever’s left to get them.', good: { text: 'There are forty-three. You find addresses for nineteen. You don’t listen to them first. Vale does, all of them, so that you don’t have to.', mercy: 2, trust: [[V, 1]] } },
          { id: 'use', label: 'Keep the rack', detail: 'It works, doesn’t it?', good: { text: 'It works on raiders too, it turns out. They’ve got kids. The Corsairs give you a wide berth and a good price from now on.', credits: 600, dread: 3, trust: [[R, -1]] } },
        ],
      },
    },
  },
  seedship: {
    name: 'The Long Patience', kind: 'Unknown vessel', ship: 'alien', trace: 'Older than the lanes.', when: (g) => g.completed.length >= 5,
    pages: {
      start: {
        text: 'It was launched before anyone out here had a word for ‘ship’. It’s been decelerating for nine hundred years and it’ll arrive on Tuesday. It’s going to Vela. There’s been a city on Vela for a century and a half.',
        line: [S, 'It is asking whether the planet is empty. It has asked every year. I think this is the first time that anybody was in to answer.',
          'It’s asking if anybody’s home. It’s asked once a year, like an aunt. I think we’re the first ones to pick up.'],
        choices: [
          { id: 'truth', label: 'Tell it the truth', detail: 'Somebody got there first.', odds: 65, dept: S,
            good: { text: 'It’s quiet for a day. Then it asks where else there is. You send it every chart you’ve got. It’ll be another three hundred years. “We are good at this part,” it says. It sends you its own charts, for the trouble.', mercy: 2, data: 4 },
            bad: { text: 'It’s quiet for a day. Then it asks how many there are, and how they’re armed. You don’t answer. It says that it’ll look for itself.', morale: -6, standing: [1, -1] } },
          { id: 'lie', label: 'Tell it Vela’s poisoned', detail: 'A kind lie. Probably.', good: { text: 'It believes you. It turns, very slowly, and it thanks you for the warning. You’ve sent nine thousand sleepers into the dark because it was easier.', dread: 2, credits: 400, standing: [1, 2] } },
          { id: 'greet', label: 'Tell Vela to put the kettle on', detail: 'It’s a big planet.', needs: [F, 1], good: { text: 'The council argues for a week. Then somebody’s grandmother stands up and asks what all these spare rooms are for. The first shuttle comes down on the Tuesday, exactly on time.', mercy: 3, morale: 6, standing: [1, 1] } },
        ],
      },
    },
  },
  auditor: {
    name: 'Revenue Cutter 4471', kind: 'Derelict', ship: 'raider', trace: 'Company markings. No company.', when: (g) => g.completed.includes('toll'),
    pages: {
      start: {
        text: 'A Concession tax cutter with a hole in it the exact size of a cargo tractor. The safe’s aboard. So is the crew, in their chairs, belts on. There’s a receipt on the door for one tractor.',
        line: [E, 'I can have that safe open in an hour. I can have it open in a minute if you don’t mind what’s in it.',
          'That’s a nine-pin lock. I’ve got one in my knee. Give me the hour.'],
        choices: [
          { id: 'safe', label: 'Open the safe', detail: 'Carefully.', odds: 65, dept: E,
            good: { text: 'Nine hundred credits and a list of farms. You keep one and burn the other.', credits: 900 },
            bad: { text: 'The safe’s got opinions. It files a report as it burns, to somebody, somewhere, with a picture of your engineer’s face in it.', hull: -10, credits: 200 } },
          { id: 'farms', label: 'Take the list to the farms', detail: 'They’ll want to know who’s been asking.', good: { text: 'There’s a tractor in the third barn with some new paint on it. Nobody mentions it. They fill your hold with potatoes, and they won’t take anything for them.', mercy: 2, morale: 8, crew: 2 } },
          { id: 'report', label: 'Report the tractor', detail: 'There’ll be a reward. There’s always a reward.', good: { text: 'The reward’s twelve hundred credits. It comes with a form asking if you’d recommend the service. On the news a week later there’s a fire at a farm.', credits: 1200, dread: 3, trust: [[R, -1]] } },
          walk,
        ],
      },
    },
  },
  // The other one. Four sightings, weeks apart.
  echo1: {
    name: 'Contact Nine-Zero-Nine', kind: 'Signal', ship: 'vanguard', trace: 'Your own transponder.', when: (g) => g.completed.length >= 3,
    pages: {
      start: {
        text: 'There’s a Ranger dreadnought on the long scope, dark, four hours out. It’s using your transponder code. Not a copy of it. When your operator changes yours, that one changes too.',
        line: [S, 'It is not an echo. An echo would be late.',
          'That’s us. That’s our number. I’ve changed ours twice, and it’s quicker at it than I am.'],
        choices: [
          { id: 'hail', label: 'Hail it', detail: 'Ship to ship. Captain to captain.', good: { text: 'Somebody opens the channel. There’s breathing on it, and a bridge with your bridge’s bad fan. Then a voice that you’ve only ever heard on recordings says, “Not yet.” It’s yours.', data: 1, morale: -3 } },
          { id: 'chase', label: 'Chase it', detail: 'Full burn.', odds: 45, dept: E,
            good: { text: 'You gain on it for an hour. Close enough to see the hull. The paint’s wrong. There’s a repair on the port side, a good one, over a wound you haven’t had. Then it isn’t there.', data: 2 },
            bad: { text: 'You burn for six hours and never close the distance. It does everything that you do, a moment before you do it.', hull: -6, morale: -4 } },
          { id: 'silent', label: 'Go dark and watch', detail: 'See what it does when it thinks you’re not looking.', good: { text: 'It goes dark. You both sit there. At four in the morning, one light comes on aboard, in the window of your cabin.', morale: -2, data: 1 } },
        ],
      },
    },
  },
  echo2: {
    name: 'Contact Nine-Zero-Nine', kind: 'Derelict', ship: 'vanguard', trace: 'A lifeboat from your own ship.', after: 'echo1', when: (g) => g.completed.length >= 6,
    pages: {
      start: {
        text: 'A lifeboat, RNS Vanguard stencilled on the side, number six. You go down and check. Number six is in its cradle, on your ship, where it’s always been. This one’s got scorch marks on it and a date inside that hasn’t happened yet.',
        line: [M, 'There’s somebody in it. There was. I’d rather you heard this from me, and sitting down.',
          'There was somebody in it. It wasn’t quick, and they weren’t alone. That’s all I’ll say with the door open.'],
        choices: [
          { id: 'look', label: 'Look', detail: 'You’re the captain.', good: { text: 'It’s Vale. She’s older, and she’s been dead about a month. She’s got a captain’s bars on. The real one, your one, stands next to you for a while, and says, “Well. I got promoted.”', morale: -4, trust: [[V, 1]], data: 1 } },
          { id: 'log', label: 'Take the log and seal it', detail: 'Read it alone. Tell nobody.', good: { text: 'It’s your handwriting for the first nine pages and hers after that. The gate keeps a copy of everyone who goes through, and one time it kept the ship. Page nine’s been torn out.', data: 3, trust: [[V, -1]] } },
          { id: 'fire', label: 'Put it into the sun', detail: 'Some things aren’t for finding.', good: { text: 'You watch it all the way in. Nobody asks. Vale asks who was in it, a week later, in the lift, and you say nobody, and she says, “Right.”', dread: 1 } },
        ],
      },
    },
  },
  echo3: {
    name: 'Contact Nine-Zero-Nine', kind: 'Derelict', ship: 'vanguard', trace: 'RNS Vanguard. Drifting. Open to space.', after: 'echo2', when: (g) => g.completed.length >= 9,
    pages: {
      start: {
        text: 'She’s here, and this time she isn’t running. RNS Vanguard, fifty years older, with her back broken. The lights are on in the hangar. It’s your hangar. There’s a mug on the bench where you left one this morning.',
        line: [F, 'I’ve walked round her on the scope. She fought something, Captain, and she was winning. Then she stopped.',
          'I’ve been round her twice. She was winning, and then she stopped. Nobody stops when they’re winning. I’d like to know who asked her to.'],
        choices: [
          { id: 'board', label: 'Board her', detail: 'Three Rangers. Find out how it ends.', good: { text: 'The airlock knows your code. It says welcome home.', deck: 'machine' } },
          { id: 'salvage', label: 'Take her guns', detail: 'She’d want you to. You’d want you to.', odds: 70, dept: E,
            good: { text: 'They fit. Of course they fit. Somebody’s scratched a count into the breech, and it goes up a lot higher than yours does.', credits: 1100, dread: 1 },
            bad: { text: 'The magazine’s been wired to stop anyone doing exactly this. You recognise the knots.', hull: -20, crew: -3 } },
          { id: 'leave', label: 'Leave her alone', detail: 'You don’t have to know.', good: { text: 'You leave a wreath. It’s a coil of wire with a mug on it. When you look back, the hangar lights are off.', morale: 4, mercy: 1 } },
        ],
      },
      won: {
        text: 'Her sentries were still guarding the captain’s chair. There’s somebody in it. They’re very old, and they’re wearing your jacket, and they aren’t quite dead. “You took your time,” you say, to you. “Do you want to know which of them you lose?”',
        choices: [
          { id: 'yes', label: 'Ask', detail: 'You can plan for it.', good: { text: 'They tell you. Then they tell you what you did about it, and what that cost, and why the ship stopped. You don’t write any of it down. Your people get very good, very quickly, and none of them knows why you’re shouting.', data: 3, dread: 1, morale: -4 } },
          { id: 'no', label: 'Don’t ask', detail: 'You’ve got people to look after.', good: { text: '“Good,” they say. “I asked.” They give you the jacket. It’s got a page in the pocket. It isn’t page nine. It’s page one, and it’s been folded and unfolded so often that you can’t read it.', mercy: 2, morale: 8 } },
          { id: 'end', label: 'Finish it', detail: 'It’s what you’d want.', good: { text: 'They nod. They’d have done the same. They did do the same, they tell you, sitting where you’re standing, a long time ago.', dread: 2, morale: -2, trust: [[X, -1], [K, 1]] } },
        ],
      },
    },
  },
  echo4: {
    name: 'Contact Nine-Zero-Nine', kind: 'Signal', ship: 'vanguard', trace: 'A ship you know, coming the other way.', after: 'echo3', when: (g) => g.completed.length >= 12,
    pages: {
      start: {
        text: 'A Ranger dreadnought on the long scope, four hours out, young, with her paint still good. She’s seen you. She’s changing her transponder, and yours is changing with it. Then your own voice comes up on the hail, sounding very sure of itself, and asks who you are.',
        line: [F, 'We could tell them. I’ve thought about how I’d put it. I’ve got as far as “hello”.',
          'You could tell them. I would very much like to hear what you would say.'],
        choices: [
          { id: 'notyet', label: '“Not yet.”', detail: 'You know how this goes.', good: { text: 'You say it, and you close the channel. Four hours later there’s nothing there. You go to your cabin and put the light on, for whoever’s watching.', morale: 6, data: 2 } },
          { id: 'warn', label: 'Tell them everything', detail: 'All of it. Every name.', odds: 50, dept: S,
            good: { text: 'You talk for an hour. They don’t interrupt. When you’ve finished there’s a long breath, and then they say, “All right. We’ll do it differently.” The scope’s empty. That evening there’s a mug on the bench in the hangar. It’s nobody’s. It’s still warm.', mercy: 2, morale: 10, data: 2 },
            bad: { text: 'You talk for an hour. The channel was never open. You did it on your own, to a dead scope, with the whole bridge watching. Nobody ever brings it up.', morale: -5 } },
          { id: 'guns', label: 'Open fire', detail: 'Stop it before it starts.', good: { text: 'The shells go through where she was. That night your chief finds a repair on the port side. It’s a good one, an old one, over a wound you don’t remember having.', dread: 2, hull: -10, data: 1 } },
        ],
      },
    },
  },
  // When there's nothing stranger about, there's always scrap.
  hulk: {
    name: 'Drifting hulk', kind: 'Derelict', ship: 'machine', trace: 'Cold metal. Nobody’s claimed it.',
    pages: {
      start: {
        text: 'Whoever she was, somebody’s had the name off already, and the engines, and the seats. That leaves the walls, and whatever was behind the walls.',
        line: [E, 'I’ve made dinner out of worse. Give me six hours and a cutting crew.',
          'I know this class. I’m partly this class. I’d want it done with a clean saw.'],
        choices: [
          { id: 'cut', label: 'Cut her up', detail: 'Slow, dull and worth it. Usually.', odds: 70, dept: E,
            good: { text: 'Copper, two good pumps and a box of somebody’s letters. You sell the copper.', credits: 260 },
            bad: { text: 'There was still something in one of the tanks.', hull: -10, crew: -1, credits: 80 } },
          { id: 'read', label: 'Read her computer', detail: 'Find out where she’d been.', odds: 65, dept: S,
            good: { text: 'Eleven years of somebody’s routine, and one jump that shouldn’t have been possible. The lab’s delighted.', data: 1 },
            bad: { text: 'It’s wiped. Whoever did it left a drawing of a hand.', morale: -2 } },
          { id: 'board', label: 'Send the squad through her', detail: 'Something’s moving in there. Things that move are worth money.', good: { text: 'You can hear it from the airlock.', deck: 'machine' } },
          walk,
        ],
      },
      won: {
        text: 'Three sentries, a sealed locker and a bunk with the blankets folded. The locker’s got a payroll in it. It’s from a company that went under in the war.',
        choices: [
          { id: 'take', label: 'Take the payroll', detail: 'They’re not coming back for it.', good: { text: 'Six hundred credits, in envelopes, with names on. You leave the envelopes.', credits: 600 } },
          { id: 'post', label: 'Find the families', detail: 'It’s got names on.', good: { text: 'It takes your signals officer nine days. Most of them had stopped expecting anything. One of them sends you a cake.', mercy: 2, morale: 6 } },
        ],
      },
    },
  },
}
export const newContacts = (day = 1) => ({
  open: '',
  port: -1,
  // The last day it's still there, and the first day anything else can be.
  until: 0,
  next: day + 2,
  page: 'start',
  // What's waiting for the squad or the guns to finish.
  job: null as null | { deck?: string; fight?: Ship[] },
  told: {} as Record<string, string>,
  hulks: 0,
})
export type Contacts = ReturnType<typeof newContacts>
export function validContacts(c: Contacts) {
  const nat = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0
  if (!c || !nat(c.until) || !nat(c.next) || !nat(c.hulks)) return false
  if (!c.told || typeof c.told !== 'object' || Array.isArray(c.told) || !Object.values(c.told).every((v) => typeof v === 'string')) return false
  if (c.open === '') return c.job === null
  if (!Object.hasOwn(contacts, c.open) || !Object.hasOwn(contacts[c.open].pages, c.page) || !(Number.isInteger(c.port) && ports[c.port])) return false
  if (c.job === null) return true
  const models = ['raider', 'escort', 'alien', 'machine']
  return typeof c.job === 'object' && (c.job.fight ? Array.isArray(c.job.fight) && c.job.fight.length > 0 && c.job.fight.length < 4 && c.job.fight.every((s) => models.includes(s)) : c.job.deck === 'machine')
}
// The same throw every time you load. Reloading isn't a plan.
function roll(g: Campaign, key: string, sides: number) {
  let h = (2166136261 ^ g.survey.seed) >>> 0
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
  return ((h ^ (h >>> 13)) >>> 0) % sides
}
function note(g: Campaign, line: string) {
  g.log.unshift('Day ' + g.day + '  /  ' + line)
}
const patience = (g: Campaign) => 4 + Math.max(0, skillOf(g.command, 9))
export function eligibleContacts(g: Campaign) {
  const c = g.contacts
  return Object.keys(contacts).filter((id) => {
    const it = contacts[id]
    return id !== 'hulk' && !(id in c.told) && (!it.after || it.after in c.told) && (it.when?.(g) ?? true)
  })
}
// Called as each day begins.
export function drift(g: Campaign) {
  const c = g.contacts
  if (c.open) {
    if (c.job || g.day <= c.until) return
    note(g, contacts[c.open].name + ' dropped off the scope before anyone got there.')
    shut(g, 2)
  }
  if (!g.completed.length || g.day < c.next) return
  const strange = eligibleContacts(g), turn = Object.keys(c.told).length + c.hulks
  // Every third one is only scrap. It makes you look harder at the others.
  const id = !strange.length || turn % 3 === 2 ? 'hulk' : strange[roll(g, 'which' + turn, strange.length)]
  const open = stations.map((_, i) => i).filter((i) => !g.frontier.occupied.includes(i) && i !== g.port)
  c.open = id
  c.page = 'start'
  c.port = open[roll(g, 'where' + g.day, open.length)]
  c.until = g.day + patience(g)
  note(g, 'Unidentified contact near ' + ports[c.port] + '. ' + contacts[id].trace)
}
function shut(g: Campaign, rest: number) {
  const c = g.contacts
  c.open = ''
  c.port = -1
  c.page = 'start'
  c.job = null
  c.next = g.day + rest
}
export const inReach = (g: Campaign) => !!g.contacts.open && g.contacts.port === g.port
export const page = (g: Campaign): Page | undefined => g.contacts.open ? contacts[g.contacts.open].pages[g.contacts.page] : undefined
// Whoever runs the department, and what they're worth to you in the room.
export function chance(g: Campaign, choice: Choice) {
  if (choice.odds === undefined) return 100
  const lead = choice.dept === undefined ? 0 : headBonus(g, choice.dept)
  return Math.min(95, choice.odds + lead + (skillOf(g.command, 9) >= 0 ? 5 : 0))
}
export const headBonus = (g: Campaign, dept: number) => {
  const id = g.command.heads[dept]
  return id < 0 ? 0 : 6 + 6 * rankOf(g.command, id)
}
export function barred(g: Campaign, choice: Choice) {
  if (!choice.needs) return ''
  const [dept, rank] = choice.needs, id = g.command.heads[dept]
  if (id >= 0 && rankOf(g.command, id) >= rank - 1) return ''
  return dept
}
export type Answer = { choice: Choice; outcome: Outcome; won: boolean; lines: string[] }
export function answerContact(g: Campaign, choiceId: string): Answer | undefined {
  const c = g.contacts, here = page(g), choice = here?.choices.find((o) => o.id === choiceId)
  if (!choice || !inReach(g) || c.job || barred(g, choice) !== '') return
  const won = !choice.bad || roll(g, c.open + c.page + choice.id + c.hulks, 100) < chance(g, choice)
  const outcome = won ? choice.good : choice.bad!
  const lines: string[] = []
  apply(g, outcome)
  if (outcome.data) {
    g.survey.extra += outcome.data
    lines.push('+' + outcome.data + ' research data')
  }
  if (outcome.crew) {
    const before = g.command.crew
    g.command.crew = Math.max(30, Math.min(120, before + outcome.crew))
    const change = g.command.crew - before
    if (change < 0) g.command.casualties -= change
    if (change) lines.push(change > 0 ? '+' + change + ' crew' : -change + ' crew lost')
  }
  if (outcome.prize) lines.push(callSign(commission(g, outcome.prize, 0.6)) + ' joins the fleet')
  // A department that pulled it off gets the credit.
  const credit = (dept: number, n: number) => {
    const line = commend(g, dept, n)
    if (line) lines.push(line)
  }
  if (choice.id !== 'leave') {
    if (won && choice.dept !== undefined) credit(choice.dept, 2)
    if (choice.needs && choice.needs[0] !== choice.dept) credit(choice.needs[0], 1)
    if (choice.dept !== F) credit(F, 1)
  }
  note(g, contacts[c.open].name + ' · ' + choice.label + '.')
  if (outcome.deck || outcome.fight) c.job = outcome.fight ? { fight: outcome.fight } : { deck: outcome.deck }
  else if (outcome.next) c.page = outcome.next
  else settle(g, choice.id)
  return { choice, outcome, won, lines }
}
function settle(g: Campaign, how: string) {
  const c = g.contacts
  if (c.open === 'hulk') c.hulks++
  else c.told[c.open] = how
  shut(g, 3)
}
export function contactJob(g: Campaign): Mission | undefined {
  const c = g.contacts
  if (!c.open || !c.job) return
  const it = contacts[c.open], fight = c.job.fight
  return {
    id: 'contact-' + c.open + '-' + g.day,
    title: it.name,
    location: 'Deep space',
    port: c.port,
    story: 0,
    reward: fight ? 350 + 150 * fight.length : 350,
    enemies: fight ? [...fight] : [],
    briefing: fight
      ? 'They’ve seen you, and they’re coming round. Nobody knows you’re out here. Nobody’ll hear about it either, whichever way it goes.'
      : 'Three Rangers, one airlock. The sentries are still walking their rounds. Read the gold console to find what they’re guarding, then get to it. You can leave them alive, if they’ll let you.',
    report: fight ? 'It’s quiet again. You send a boat across to see what’s left.' : 'The last sentry stops halfway through a step. You go and see what it was looking after.',
  }
}
// Back from the airlock or the gun deck. Losing means it's gone.
export function closeJob(g: Campaign, win: boolean) {
  const c = g.contacts
  if (!c.open || !c.job) return
  c.job = null
  if (win && contacts[c.open].pages.won) {
    c.page = 'won'
    c.until = Math.max(c.until, g.day + 3)
  }
  else {
    note(g, contacts[c.open].name + ' was gone by the time anyone looked back.')
    settle(g, win ? 'won' : 'lost')
  }
}
export const officerName = (g: Campaign, dept: number) => {
  const id = g.command.heads[dept]
  return id < 0 ? '' : officers[id].name
}
