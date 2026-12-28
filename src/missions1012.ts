import { caretaker, rusk, wray } from './act3.ts'
import { munoz } from './act4.ts'
import type { Mission } from './campaign.ts'
import type { Chapter, Decision, Gap, Told } from './missions.ts'
import type { StoryPlan } from './operations.ts'
import type { Beat } from './radio.ts'
import type { Job, Plan } from './tale.ts'
import type { Friend } from './wing.ts'

// Act 4, Missions 10 to 12: everything that's written for it except the comics, which are in act4.ts.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, Dutch = 6, Juno = 9, Moth = 10, Tally = 13, Vohn = 14
const sira = 'Sira, on the radio', juno = 'Juno, on the radio'

export const chapters: Record<number, Chapter> = {
  10: {
    title: 'The Dampening Field', gist: 'It’s here, Captain. It’s bigger than I drew it.', first: 'tale-rear', second: 'tale-relay',
    council: 'Two hundred boats in front of us, and three black ships behind. How do we slow them down?',
    picture: 'harvester', plans: ['crumbs', 'forecast', 'park'],
    gap: { name: 'The moonlet', title: 'The old relay', picture: 'scene-relay', go: 'Take the squad down', text: 'Two dials, one on each deck. Turn both of them up, and everybody can jump. There’s a black ship over it, and not much to hide behind.' },
  },
  11: {
    title: 'Breaking the Outer Shell', gist: 'Three navies are waiting for somebody to go first.', first: 'tale-shell', second: 'tale-ram',
    council: 'Four pylons keep it shut. Break all four and there’s a way in. Who’s got something?',
    picture: 'queue', plans: ['spear', 'sums', 'charge'],
    early: true,
    hard: { name: 'The pods', title: 'Sixty people', picture: 'rusk2', text: 'Rusk’s crew are in their pods, and the pods are being shot at.', plea: [Teller, 'You know what I’m going to say, Captain.'] },
    gap: { name: 'The door', title: 'Ram it', picture: 'ram', go: 'Full ahead', text: 'The way in is closing. Sira says that Kestrel 9 will fit. Once.', ship: true, tip: 'Nothing you’ve got will hurt it. <b>Stay alive until you hit the door.</b>' },
  },
  12: {
    title: 'The Heart of the Silence', gist: 'It’s a mile to the middle. We’re walking.', first: 'tale-heart', second: 'tale-stand',
    council: 'The middle’s a mile in, and the walls won’t stay put. How do we get there?',
    picture: 'corridor', plans: ['blank', 'bang', 'walkin'],
    early: true,
    hard: { name: 'The reactor', title: 'The ship, or the room', picture: 'middle', text: 'Burn the ship, and everybody goes home. Or hold this room, and keep her.', plea: [munoz, 'We rebuilt her from scrap. It’s up to you, Captain.'] },
    gap: { name: 'The room', title: 'Hold the room', picture: 'last-stand', go: 'Hold it', text: 'Munoz needs six rounds. Nothing stays down in here.', tip: '<b>Anybody who’s down at the end doesn’t come home.</b>' },
  },
}

export const councils: Record<string, Plan> = {
  crumbs: {
    who: Dutch, title: 'Leave them mines', line: 'I’ll drop mines out of the back as we go. Like breadcrumbs.',
    gain: 'Every ship starts a quarter down', cost: 'Your missiles load late', minds: [Sira, 'We don’t have to go back that way, do we?'], after: '',
  },
  forecast: {
    who: Juno, title: 'Play them the radio', line: 'They hunt by ear. I’ll play them the shipping forecast. All of it.',
    gain: 'Enemy guns start 10 seconds late', cost: 'Your shields start 1 down', minds: [Moth, 'I quite like the shipping forecast.'], after: '',
  },
  park: {
    who: Brack, title: 'Get in the way', line: 'We park her in front of them, and we don’t move.',
    gain: '', cost: '', minds: [Teller, 'That isn’t a plan, Captain. It’s a habit.'], after: '',
  },
  spear: {
    who: Vohn, title: 'All at one pylon', line: 'Everybody shoots one pylon. Then the next. It is how we hunt.',
    gain: 'The first pylon starts a third down', cost: 'Your shields start 1 down', minds: [Dutch, 'And what are the other three doing, love?'], after: '',
  },
  sums: {
    who: Tally, title: 'Wait for the gap', line: 'Each pylon stops for nine seconds to cool. I have made a table.',
    gain: 'Enemy guns start 10 seconds late', cost: 'Your missiles load late', minds: [Moth, 'What if they can’t count?'], after: '',
  },
  charge: {
    who: Brack, title: 'Straight at it', line: 'We go first. They come after. Nobody stops.',
    gain: '', cost: '', minds: [Sira, 'I’ll get my good goggles.'], after: '',
  },
  blank: {
    who: Hask, title: 'Think of nothing', line: 'It can hear us think. So think of nothing. Moth should go first.',
    gain: 'Their second team comes a round late', cost: 'Everybody moves 1 less', minds: [Moth, 'I was thinking about beans.'], after: '',
  },
  bang: {
    who: Dutch, title: 'Make a door', line: 'I’ve got nine kilos left, and nothing to save it for.',
    gain: 'Everybody inside starts 3 health down', cost: 'The rest wake up a round early', minds: [Teller, 'I’d like you to have something to save it for.'], after: '',
  },
  walkin: {
    who: Brack, title: 'Walk in', line: 'In. Up. Find whoever’s talking, and stop him.',
    gain: '', cost: '', minds: [Teller, 'You’ve left out “home” again.'], after: '',
  },
}

const base = { port: 0, story: 0, enemies: [] as Mission['enemies'], reward: 0, briefing: '', report: '' }
export const storyFights: Record<string, Mission> = {
  'tale-rear': { ...base, id: 'tale-rear', story: 1, title: 'The Dampening Field', location: 'Off Anchor-Point', enemies: ['alien', 'alien', 'alien'], looks: ['architect-reaper', 'architect-scout', 'architect-scout'] },
  'tale-relay': { ...base, id: 'tale-relay', story: 1, title: 'The Dampening Field', location: 'The moonlet' },
  'tale-shell': { ...base, id: 'tale-shell', story: 1, title: 'Breaking the Outer Shell', location: 'The Harvester', enemies: ['machine', 'machine', 'machine', 'machine'], looks: ['harvester-pylon', 'harvester-pylon', 'harvester-pylon', 'harvester-pylon'] },
  'tale-ram': { ...base, id: 'tale-ram', story: 1, title: 'Breaking the Outer Shell', location: 'The door', enemies: ['alien'], looks: ['harvester-core'] },
  'tale-heart': { ...base, id: 'tale-heart', story: 1, title: 'The Heart of the Silence', location: 'Inside the Harvester' },
  'tale-stand': { ...base, id: 'tale-stand', story: 1, title: 'The Heart of the Silence', location: 'The middle' },
}
// Seconds until she hits the door, on the fight's own clock.
export const ramming = 60
// What Munoz needs to run a cable.
export const stand = 6
export const shipNames: Record<string, string[]> = {
  'tale-rear': ['Quiet Four', 'Quiet Five', 'Quiet Six'],
  'tale-cattle': ['Quiet Seven', 'Quiet Eight', 'Quiet Nine'],
  'tale-shell': ['North Pylon', 'East Pylon', 'South Pylon', 'West Pylon'],
  'tale-ram': ['The Harvester'],
}
const delivery: Friend = { name: 'Free Delivery', look: 'synth-hauler', hull: 40, pace: 1.1, why: 'Dovi’s old crew. The black ships destroyed their port.' }
const friendly = { name: 'Plain Dealing', look: 'directorate-picket', hull: 34, pace: 1.05 } as const
// Whoever you left until last isn't here yet.
const ready: Friend[] = [
  { name: 'Fair Share', look: 'synth-harrower', hull: 42, pace: 1.1, why: 'The Synths. We gave them fuel first, so they’re ready.', owed: 'fuel-synths' },
  { name: 'Clean Slate', look: 'directorate-cruiser', hull: 42, pace: 1.1, why: 'Admiral Wray. We gave her fuel first, so she’s ready.', owed: 'fuel-humans' },
  { name: 'Grave Debt', look: 'krell-dread-fortress', hull: 44, pace: 1.05, why: 'Vohn’s Krell. We gave them fuel first, so they’re ready.', owed: 'fuel-krell' },
]
export const friends: Record<string, Friend[]> = {
  'tale-rear': [delivery, { ...friendly, why: 'Captain Rusk, Directorate. He’s guarding the slow boats.' }, { name: 'Salt Debt', look: 'krell-ironclad', hull: 38, pace: 1.05, why: 'Sarro’s people. We saved Sarro at Redline-9.', owed: 'stayed' }],
  'tale-cattle': ready,
  'tale-shell': [...ready, { ...friendly, why: 'Captain Rusk. He’s helping us break into the Harvester.' }],
  'tale-ram': [],
}
export const storyDecks: Record<string, StoryPlan> = { 'tale-relay': 'dials', 'tale-heart': 'heart', 'tale-stand': 'stand', 'tale-nose': 'nose', 'tale-beer': 'beer' }

export const moreJobs: Record<string, Job> = {
  // After Mission 10. There's nothing on the wall after that.
  'tale-nose': {
    ...base, id: 'tale-nose', title: 'Her Old Nose', location: 'The breakers’ yard, Virilon', reward: 950, who: Dutch, kind: 'Paid work', art: 'scrap',
    gist: 'The yard that should’ve scrapped Kestrel 9 still has her front end.',
    ask: 'They’d had her nose off before we nicked her. It’s still in the yard. It’s got spikes.',
    minds: [Sira, 'I’d like spikes.'], gain: '',
    thanks: 'It fits lovely. Munoz had a little cry. Don’t say that I said.',
  },
  'tale-cattle': {
    ...base, id: 'tale-cattle', title: 'Cattle Class', location: 'Off Anchor-Point', reward: 1250, enemies: ['alien', 'alien', 'alien'], looks: ['architect-reaper', 'architect-scout', 'architect-scout'],
    who: Sira, kind: 'Paid work', art: 'arrival',
    gist: 'Kill the black ship that’s hunting the slow boats.',
    ask: 'Some of the boats couldn’t keep up. Skarn’s is one. He’s sharing it with cows.',
    minds: [Hask, 'He will be complaining to the cows.'], gain: '',
    thanks: 'They’re all in. Skarn says thank you. So does a goat.',
  },
  'tale-beer': {
    ...base, id: 'tale-beer', title: 'Last Orders', location: 'The hotel, Castigon Ring', reward: 750, who: Moth, kind: 'Paid work', art: 'hoteldoor',
    gist: 'The hotel’s shut. The bar’s still full.',
    ask: 'Everybody’s left the hotel except the waiters. And all the beer. I’m just saying.',
    minds: [Teller, 'Get some for the sickbay. It’s medicinal.'], gain: '',
    thanks: 'They asked about the door. I said we’d bring it back after.',
  },
}
export const boards: Record<number, () => string[]> = {
  10: () => ['tale-nose', 'tale-cattle', 'tale-beer'],
  11: () => [],
  12: () => [],
}
export const tricks: Record<string, string> = {
  'tale-nose': 'Dutch needs seven rounds with nobody near her.',
}

export const decisions: Record<number, Decision> = {
  11: {
    field: 'pods',
    options: {
      covered: { label: 'Cover the pods', terms: ['50 hull off yours', 'Rusk and his crew live', 'Two more field dressings for Mission 12'], pay: 0, log: 'Went back for Rusk’s crew.' },
      pushed: { label: 'Go for the door', terms: ['No damage', 'A shorter run at the door', 'Nobody goes back for the pods'], pay: 0, log: 'Left Rusk’s crew, and went for the door.' },
    },
  },
  12: {
    field: 'heart',
    options: {
      ship: { label: 'Burn the ship', terms: ['Everybody gets out', 'Kestrel 9 is gone for good'], pay: 0, log: 'Gave up Kestrel 9.' },
      line: { label: 'Hold the room', terms: ['One more fight, and it’s a hard one', 'Some of them might not come home', 'You keep Kestrel 9'], pay: 0, log: 'Held the room.' },
    },
  },
}

export const aftermath: Record<string, Told> = {
  'tale-relay': { title: 'Now', picture: 'now', text: 'It worked for about a minute. That was enough for everybody.',
    lines: [[Juno, 'Two hundred boats and three navies. I shouted “now”, and they all went.'], [Dutch, 'We’ve been paid. It’s a goat.']] },
  covered: { title: 'All sixty', picture: 'pods-covered', text: 'Sira parked in front of them. The hotel door stopped the last one.',
    lines: [[rusk, 'I’d like to volunteer for something quieter next time.'], [Dutch, 'That was a good door.']] },
  pushed: { title: 'The door', picture: 'pods-gone', text: 'You went straight past. The radio was busy, and then it wasn’t.',
    lines: [[Teller, 'Sixty. I’ll need their names.'], [Brack, 'I’ll help you with them.']] },
  'tale-ram': { title: 'Parked', picture: 'rammed', text: 'You’ve lost the front of the ship. The rest of it’s inside.',
    lines: [[Sira, 'I’ve never hit a moon on purpose before.'], [Grist, 'Everybody is bruised. I have just written “everybody”.']] },
  ship: { title: 'Everybody out', picture: 'cover', text: 'Four shuttles, and nobody left behind. Munoz was the last one off.',
    lines: [[munoz, 'I left the kettle on. It seemed right.'], [Brack, 'She was a good ship. She was never on time.']] },
  'tale-stand': { title: 'Everybody up', picture: 'scene-voices', text: 'The lights went out, and then the voices did. You all walked back to the ship.',
    lines: [[munoz, 'That’s it! That’s it done! Is everybody still there?'], [Brack, 'Everybody’s here.']] },
  'tale-stand.lost': { title: 'It’s quiet now', picture: 'scene-voices', text: 'The lights went out, and then the voices did. Not everybody walked back.',
    lines: [[munoz, 'That’s it! That’s it done! Is everybody still there?'], [Brack, 'Start the engines, Munoz.']] },
}
export const setbacks: Record<string, Told> = {
  'tale-rear': { title: 'That went badly', picture: 'arrival', text: 'You’re hiding in among the haulers. Somebody’s passed you a sandwich.', lines: [[Sira, 'They’re still calling us. We should go again.']] },
  'tale-relay': { title: 'That went badly', picture: 'scene-signal', text: 'Everybody’s back in the shuttle. The dials are still on “low”.', lines: [[Juno, 'I can hold the line open for another go.']] },
  'tale-shell': { title: 'That went badly', picture: 'anchor', text: 'The whole queue’s backed up. Nobody’s gone home.', lines: [[rusk, 'After you, Captain. No, really.']] },
  'tale-ram': { title: 'That went badly', picture: 'debris', text: 'You bounced. Sira’s bringing her round for another go.', lines: [[munoz, 'Next time, a bit to the left.']] },
  'tale-heart': { title: 'That went badly', picture: 'corridor', text: 'You ran back the way you came. It wasn’t the way you came.', lines: [[Teller, 'Sit down, all of you. Ten minutes. Then we go again.']] },
  'tale-stand': { title: 'That went badly', picture: 'scene-rescue', text: 'They got you all out by the ankles. The cable didn’t reach.', lines: [[munoz, 'I can try it again. Or there’s the other way.']] },
}

export const talks: Record<number, Gap> = {
  10: {
    order: ['supper', Moth, Hask, Dutch, Grist], done: {},
    scenes: {
      supper: () => ({
        lines: [[Teller, 'We’re all writing home, Captain. Just in case.'], [Moth, 'Who do I write to? Everybody I know’s in this room.'], [Dutch, 'Write to me, love. I never get any.']],
        replies: [
          { say: 'Write to all of us.', back: [[Moth, '“Dear everybody. It’s me. I’m over here.”']] },
          { say: 'What would you say?', back: [[Moth, 'I’d say thank you for the chair.']] },
        ],
      }),
      [Moth]: () => ({
        lines: [[Moth, 'Captain? When the fighting stops, do I lose my bunk?'], [Teller, 'You’re on the washing-up rota, same as me.'], [Moth, 'I know. I never asked how long the offer was good for.']],
        replies: [
          { say: 'You’ve been free to leave since that first port.', back: [[Moth, 'Oh. Can I stay whenever I like?'], [Teller, 'That’s what the chair’s for.']] },
          { say: 'That bunk’s yours for life.', back: [[Moth, 'Brilliant!']] },
        ],
      }),
      [Hask]: () => ({
        lines: [[Hask, 'I have written to the families at Palisade.'], [Vohn, 'What did you say to them?'], [Hask, 'My name. I had never told them my name.']],
        replies: [
          { say: 'Will they write back?', back: [[Hask, 'I hope not. But they will know where to send it.']] },
          { say: 'That can’t have been easy.', back: [[Hask, 'It is one line long. It took me all night.']] },
        ],
      }),
      [Dutch]: () => ({
        lines: [[Dutch, 'I’ve been all round the ship with Munoz. Nothing’s rattling.'], [Juno, 'Isn’t that good?'], [Dutch, 'She always rattles, love. I think she’s holding her breath.']],
        replies: [
          { say: 'So am I.', back: [[Dutch, 'Well, let it out. You’ll only go blue, and then we’ll have three Krell.']] },
          { say: 'Try kicking something.', back: [[Dutch, 'I did. The kettle came on.']] },
        ],
      }),
      [Grist]: () => ({
        lines: [[Grist, 'I’ve checked the watch bill against the bunks.'], [Teller, 'And how many are hurt?'], [Grist, 'None. I counted twice. I would like to keep this page.']],
        replies: [
          { say: 'Keep it.', back: [[Grist, 'I have put the date on it. And a small sun.']] },
          { say: 'We might need another one.', back: [[Grist, 'I know. I have left it blank. I am being hopeful.']] },
        ],
      }),
    },
  },
  11: {
    order: ['supper', Teller, Sira], done: {},
    scenes: {
      supper: () => ({
        lines: [[Moth, 'Is this the last supper?'], [Dutch, 'Don’t call it that, love.'], [Moth, 'It’s beans.']],
        replies: [
          { say: 'You can have mine.', back: [[Moth, 'Aren’t you hungry?'], [Dutch, 'Eat your beans, Moth.']] },
          { say: 'There’ll be cake after.', back: [[Moth, 'Whose cake?'], [Sira, 'My cousin’s.']] },
        ],
      }),
      [Teller]: () => ({
        lines: [[Teller, 'Four of you are going in. I’ve packed for eight.'], [Hask, 'Who are the other four?'], [Teller, 'The same four, a bit later on.']],
        replies: [
          { say: 'Did you pack for the way home?', back: [[Teller, 'That’s the bottom layer. You’ll have to get through the rest first.']] },
          { say: 'We’ll be careful.', back: [[Teller, 'You’ve never been careful. You’ve been lucky, and I’ve been good.']] },
        ],
      }),
      [Sira]: () => ({
        lines: [[Sira, 'I’ve got nothing to fly. I keep looking out of the window.'], [Juno, 'What’s out there?'], [Sira, 'Everybody. They’re all still out there, holding the door for us.']],
        replies: [
          { say: 'Then we’d better be quick.', back: [[Sira, 'Take your time. No. Don’t. Don’t take your time.']] },
          { say: 'You got us in.', back: [[Sira, 'I did, didn’t I? I think I’m going to be sick.']] },
        ],
      }),
    },
  },
  12: { order: [], done: {}, scenes: {} },
}

// The last ones to get there, and when they do.
const relief: Record<string, Beat[]> = {
  synths: [['t26', 'Fair Share', 'WE ARE LATE. WE HAVE BROUGHT EVERYBODY.'], ['t33', 'Fair Share', 'SHOOT AT US INSTEAD. WE HAVE MADE A NOTE OF IT.']],
  humans: [['t26', wray, 'Sorry we’re late, Captain. We’ve brought all of them.'], ['t33', wray, 'Shoot at me, you great ugly lamp! Over here!']],
  krell: [['t26', 'Grave Debt', 'VOHN! WE ARE LATE! WE ARE VERY ANGRY!'], ['t33', 'Grave Debt', 'SHOOT AT US! WE LIKE IT!']],
}
const run = (late: string): Beat[] => [
  ['t4', sira, 'Everybody hold on to something that isn’t me.'],
  ['t11', caretaker, 'You’ll break her, you know. And you’re so fond of her.'],
  ['t18', munoz, 'I’ve taken the brakes off! It turns out we had brakes!'],
  ...relief[late],
  ['t40', caretaker, 'Oh. I hadn’t allowed for that.'],
  ['t46', sira, 'Brace! Brace brace brace!'],
]
export const beats: Record<string, Beat[]> = {
  'tale-rear': [
    ['t5', 'Skarn, Cattle Class', 'Captain! It’s right behind us! The cows can feel it!'],
    ['t14', caretaker, 'Do let them go, Captain. They won’t get far.'],
    ['t24', rusk, 'I’ve told the haulers to go round me. I’ve never felt so useful.'],
    ['ward', 'Skarn, Cattle Class', 'They’ve hit the hay, Captain! The hay’s on fire!'],
    ['near', Sira, 'The last boat’s nearly clear.'],
  ],
  'tale-relay': [
    ['r1', Brack, 'Two dials. All the way up. Then we run.'],
    ['r1', juno, 'That ship’s not shooting at the ice wagons. I’d walk behind those.'],
    ['r2', caretaker, 'That old thing? I kept meaning to take it down.'],
    ['r3', juno, 'I’ve got two hundred boats asking if it’s now yet.'],
    ['last', Brack, 'One left. Keep clear of the dish.'],
  ],
  'tale-shell': [
    ['t5', 'North Pylon', 'PLEASE KEEP YOUR DISTANCE.'],
    ['t14', rusk, 'It’s looking at me. Captain, it’s definitely looking at me.'],
    ['t24', caretaker, 'Three navies, all pointing the same way. I’m almost proud.'],
    ['one', Sira, 'One left! I can see a way in!'],
  ],
  'tale-ram': run('humans'),
  ...Object.fromEntries(Object.keys(relief).map((late) => ['tale-ram.' + late, run(late)])),
  'tale-heart': [
    ['r1', Brack, 'Follow the voice. It never shuts up.'],
    ['r2', caretaker, 'You haven’t wiped your feet. Nobody ever does.'],
    ['r4', caretaker, 'I’ve swept up after your war for twenty years.'],
    ['r6', caretaker, 'You’ll only start again without me.'],
  ],
  'tale-stand': [
    ['r1', Brack, 'Six rounds. Stay close, and stay on your feet.'],
    ['r2', munoz, 'That’s one end in. No. That’s the light switch.'],
    ['r3', caretaker, 'You could all just sit down, you know. It doesn’t hurt.'],
    ['r4', Grist, 'They keep getting up. I know how that feels.'],
    ['r5', munoz, 'Nearly! Nobody trip over the cable!'],
    ['r6', Brack, 'Last one. Everybody stay up.'],
  ],
  'tale-nose': [
    ['r1', Brack, 'Dutch cuts, we stand round her. Seven rounds, and she’s ours again.'],
    ['r2', 'The foreman', 'Oi! That’s booked in! That hull was due for cutting at dawn!'],
    ['last', Dutch, 'One left. Tell him we’ve lost the paperwork.'],
  ],
  'tale-cattle': [
    ['t5', 'Skarn, Cattle Class', 'It’s Skarn. If I die in here, tell nobody about the cows.'],
    ['t15', Hask, 'We can hear the cows, Skarn.'],
    ['near', Sira, 'She’s going! Mind the goat.'],
  ],
  'tale-beer': [
    ['r1', Moth, 'Bar’s upstairs. Be polite. They’re very proud.'],
    ['r2', 'The head waiter', 'DO YOU HAVE A RESERVATION?'],
    ['got', Brack, 'That’s the beer. Two hands, everybody.'],
    ['last', Brack, 'One left. Leave a tip.'],
  ],
}
