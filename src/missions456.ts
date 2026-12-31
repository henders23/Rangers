import type { Mission } from './campaign.ts'
import { mess as doviMess } from './dovi.ts'
import type { Chapter, Decision, Gap, Told } from './missions.ts'
import type { StoryPlan } from './operations.ts'
import type { Beat } from './radio.ts'
import type { Job, Plan } from './tale.ts'
import type { Friend } from './wing.ts'

// Act 2, Missions 4 to 6: everything that's written for it except the comics, which are in act2.ts.
// The port that hides them, the ledger that proves it, and what it costs to be right.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Psalm = 8, Juno = 9, Moth = 10, Mule = 11
export const Yale = 12, Tally = 13, Vohn = 14

export const chapters: Record<number, Chapter> = {
  4: {
    title: 'The Neutral Port Shakedown', gist: 'Juno needs somewhere quiet to open Vance’s slate.', first: 'tale-docks', second: 'tale-blockade',
    council: 'The Directorate’s shut the port to get at that slate. We’re leaving. Ideas?',
    picture: 'halfway', plans: ['vents', 'lights', 'walk'],
    gap: { name: 'The way out', title: 'Berth nine', picture: 'scene-line', go: 'Cast off', text: 'You’re loose, and Corporal Yale’s come too. There are two pickets and a port gun in the way.' },
    hard: { name: 'The slate', title: 'What Vance signed', picture: 'order', text: 'Your crew are asking what’s on it.', plea: [Juno, 'I can tell them. Or I can say it’s still locked.'] },
  },
  5: {
    title: 'Baiting the Bear', gist: 'There’s a Synth convoy that isn’t in anybody’s books.', first: 'tale-convoy', second: 'tale-carrier',
    council: 'Black glass, on its way to the front. I want to know who ordered it.',
    picture: 'synth-convoy', plans: ['limp', 'codes', 'stop'],
    gap: { name: 'The carrier', title: 'Carriage Paid', picture: 'scene-prize', go: 'Take the squad across', text: 'She’s dead in the water. The ledger’s in three volumes, and it’s still being kept.', tip: 'The hold’s still sorting its cargo. Containers <b>slide along when you end the turn</b>, and take your cover with them.' },
    hard: { name: 'The ledger', title: 'Both sides', picture: 'ledger', text: 'Every crate, every date, both navies. Admiral Wray would like to buy it.', plea: [Tally, 'I would prefer it to be read. That is what a ledger is for.'] },
  },
  6: {
    title: 'Crossfire at Anchor-Point', gist: 'Call both navies to one rock, and see who else turns up.', first: 'tale-lure', second: 'tale-black',
    council: 'They’ve both come running. Now we see who’s watching.',
    picture: 'anchor', plans: ['rock', 'pins', 'bell'],
    gap: { name: 'The third side', title: 'They’re here', picture: 'arrival', go: 'Turn her round', text: 'Both navies have stopped shooting at you. They’ve got something else to shoot at.', ship: true, tip: 'The fleets have cracked their armour. <b>These ones can be hurt.</b>' },
  },
}

export const councils: Record<string, Plan> = {
  vents: {
    who: Sira, title: 'Through the bakery', line: 'My cousin’s oven backs on to the vents. Mind the trays.',
    gain: 'Their second team comes a round late', cost: 'One less field dressing', minds: [Teller, 'I’m not leaving the big bag. Fine. I’m leaving the big bag.'], after: '',
  },
  lights: {
    who: Dutch, title: 'Do the lights', line: 'I could do the lights. And the heating. And most of level four.',
    gain: 'The enemy loses 10 aim', cost: 'So do you, by 5', minds: [Hask, 'I liked the lights.'], after: '',
  },
  walk: {
    who: Brack, title: 'Walk out', line: 'It’s our ship. We walk to it. Anybody in the way can move.',
    gain: '', cost: '', minds: [Juno, 'They’ve got a megaphone, Captain.'], after: '',
  },
  limp: {
    who: Sira, title: 'Limp', line: 'I’ll fly like something’s fallen off. They’ll come and see what.',
    gain: 'The first ship starts a quarter down', cost: 'Your shields start 1 down', minds: [Dutch, 'Something has fallen off.'], after: '',
  },
  codes: {
    who: AX4, title: 'Use the old codes', line: 'I know their shield codes. They were mine, when I had orders.',
    gain: 'They start with no shields', cost: 'Your missiles load late', minds: [Grist, 'Will they know that it is you?'], after: '',
  },
  stop: {
    who: Brack, title: 'Stop and search', line: 'We park in front of them and ask nicely. With the guns out.',
    gain: '', cost: '', minds: [Moth, 'That’s just robbery. I used to do robbery.'], after: '',
  },
  rock: {
    who: Sira, title: 'Hide behind the rock', line: 'Engines off, behind the big rock. Let them start without us.',
    gain: 'Both ships start a quarter down', cost: 'Your missiles load late', minds: [Hask, 'We are to hide, while they die. Very well.'], after: '',
  },
  pins: {
    who: Dutch, title: 'Mind the mines', line: 'I’ve been saving six mines for something nice.',
    gain: 'Both ships start with no shields', cost: '15 hull off yours', minds: ['Munoz, on the pipe', 'She’s been saving them WHERE?'], after: '',
  },
  bell: {
    who: Brack, title: 'Look harmless', line: 'We stand still, and we look harmless. We’ve had the practice.',
    gain: '', cost: '', minds: [AX4, 'We have never once looked harmless.'], after: '',
  },
}

const base = { port: 0, story: 0, enemies: [] as Mission['enemies'], reward: 0, briefing: '', report: '' }
export const storyFights: Record<string, Mission> = {
  'tale-docks': { ...base, id: 'tale-docks', story: 1, title: 'The Neutral Port Shakedown', location: 'Halfway docks' },
  'tale-blockade': { ...base, id: 'tale-blockade', story: 1, title: 'The Neutral Port Shakedown', location: 'Off Halfway', enemies: ['raider', 'raider', 'raider'], looks: ['directorate-picket', 'directorate-picket', 'defence-satellite'] },
  'tale-convoy': { ...base, id: 'tale-convoy', story: 1, title: 'Baiting the Bear', location: 'The courier lane', enemies: ['machine', 'machine', 'raider'], looks: ['synth-harrower', 'synth-hauler', 'synth-salvager'] },
  'tale-carrier': { ...base, id: 'tale-carrier', story: 1, title: 'Baiting the Bear', location: 'Carriage Paid' },
  'tale-lure': { ...base, id: 'tale-lure', story: 1, title: 'Crossfire at Anchor-Point', location: 'Anchor-Point', enemies: ['raider', 'alien'], looks: ['directorate-cruiser', 'krell-blood-fang'] },
  'tale-black': { ...base, id: 'tale-black', story: 1, title: 'Crossfire at Anchor-Point', location: 'Anchor-Point', enemies: ['alien', 'alien', 'alien'], looks: ['architect-reaper', 'architect-scout', 'architect-scout'], reward: 900 },
}
export const shipNames: Record<string, string[]> = {
  'tale-blockade': ['Plain Dealing', 'Good Order', 'Port Gun Six'],
  'tale-convoy': ['Audit', 'Carriage Paid', 'Enclosed'],
  'tale-lure': ['Firm Hand', 'Old Blood'],
  'tale-black': ['Quiet One', 'Quiet Two', 'Quiet Three'],
  'tale-fine': ['Exact Change', 'No Returns', 'Fixed Penalty'],
  'tale-repo': ['Reclaim', 'Recall', 'Refund'],
  'tale-marker': ['Nosy Neighbour', 'Lights Out', 'Shut It'],
  'tale-bread': ['Finders', 'Keepers', 'Losers'],
}
const delivery = { name: 'Free Delivery', look: 'synth-hauler', hull: 32, pace: 1.05 } as const
// Sarro's people. They only come if somebody went back for Sarro.
const debt: Friend = { name: 'Salt Debt', look: 'krell-ironclad', hull: 30, pace: 1, why: 'Sarro’s people. We saved Sarro at Redline-9.', owed: 'stayed' }
export const friends: Record<string, Friend[]> = {
  'tale-blockade': [{ ...delivery, why: 'Sira’s cousin Dovi. He’s helping us get out of his port.' }],
  'tale-convoy': [{ ...delivery, why: 'Sira’s cousin Dovi. He’s come to help us take the convoy.' }],
  'tale-black': [
    { name: 'Clean Slate', look: 'directorate-cruiser', hull: 36, pace: 1.1, why: 'Admiral Wray’s cruiser. The black ships attacked her fleet too.' },
    { name: 'Grave Debt', look: 'krell-dread-fortress', hull: 40, pace: 1, why: 'War-Chief Vohn’s Krell. The black ships attacked them too.' },
    debt,
  ],
  'tale-fine': [{ ...delivery, why: 'Sira’s cousin Dovi. They’re fining him at his own port.' }],
  'tale-repo': [{ ...delivery, why: 'Sira’s cousin Dovi. He’s come to help us keep Tally.' }, debt],
  'tale-bread': [{ ...delivery, why: 'Dovi’s old crew. They’re bringing flour to the boats.' }],
}
export const storyDecks: Record<string, StoryPlan> = {
  'tale-docks': 'docks', 'tale-carrier': 'carrier', 'tale-brig': 'brig', 'tale-forty': 'forty',
  'tale-chapel': 'chapel', 'tale-loader': 'loader', 'tale-stock': 'stock', 'tale-first': 'first', 'tale-ash': 'ash', 'tale-call': 'call',
}

export const moreJobs: Record<string, Job> = {
  // After Mission 4.
  'tale-brig': {
    ...base, id: 'tale-brig', title: 'Lost Property', location: 'Directorate brig tender', reward: 600, who: Yale, kind: 'Paid work', art: 'scene-prisoners',
    gist: 'Walk Yale’s old sergeant out of a floating prison.',
    ask: 'Sergeant Cobb let us past as well. They’ve got him for it. I’d like him back.',
    minds: [AX4, 'We are stealing a sergeant.'], gain: '',
    thanks: 'He says you’re all under arrest. Then he asked what was for tea.',
  },
  'tale-fine': {
    ...base, id: 'tale-fine', title: 'Parking Fine', location: 'The Halfway lane', reward: 800, enemies: ['raider', 'raider', 'raider'], looks: ['directorate-cruiser', 'directorate-picket', 'defence-satellite'],
    who: Sira, kind: 'Paid work', art: 'scene-toll',
    gist: 'Two pickets are fining everybody who leaves Halfway.',
    ask: 'They’re charging my cousin to park at his own port. He’d like a word. So would I.',
    minds: [Dutch, 'How much is it for blowing up a gun?'], gain: '',
    thanks: 'Dovi’s framed the ticket. He’s put it up next to the cake.',
  },
  'tale-forty': {
    ...base, id: 'tale-forty', title: 'Forty Credits', location: 'A raider den', reward: 250, who: Moth, kind: 'Moth asks', art: 'scene-bounty', personal: true,
    gist: 'Moth wants to pay back what he owes.',
    ask: 'I owe Pike forty credits. I want to pay him. In person. With you lot behind me.',
    minds: [Teller, 'We’re doing all this for forty credits?'], gain: '',
    report: 'Pike counted it twice. Then he gave Moth a receipt.',
    thanks: 'I’ve never had a receipt before. I’m going to keep it in my hat.',
  },
  'tale-chapel': {
    ...base, id: 'tale-chapel', title: 'Last Service', location: 'A chapel ship, adrift', reward: 350, who: Psalm, joins: Psalm, kind: 'Psalm asks', art: 'scene-sanctuary',
    gist: 'Psalm’s old church is still telling people to give up.',
    ask: 'My church was discontinued. Nobody has told the church. I would like it to be quiet.',
    minds: [Moth, 'Are we allowed to shoot in there?'], gain: '',
    thanks: 'I have no god to recommend, Captain. But I can stand in front of you.',
  },
  // After Mission 5.
  'tale-loader': {
    ...base, id: 'tale-loader', title: 'Serial 87', location: 'A freighter, adrift', reward: 350, who: Tally, joins: Mule, kind: 'Paid work', art: 'scene-prize',
    gist: 'There’s one loader left on Tally’s books.',
    ask: 'I have eighty-seven loaders on my books. Eighty-six are crossed out. I would like to meet the other one.',
    minds: [Moth, 'Is it friendly?'], gain: '',
    thanks: 'It asked where the boxes go. I said that it could choose. It is still thinking.',
  },
  'tale-stock': {
    ...base, id: 'tale-stock', title: 'Stock Check', location: 'Collective depot', reward: 700, who: Tally, kind: 'Paid work', art: 'scene-ledger',
    gist: 'Destroy four stacks of black crates before they’re posted.',
    ask: 'There is a depot. It holds two hundred crates. I would like the number to be none.',
    minds: [Dutch, 'I like this one. Can we keep it?'], gain: '',
    thanks: 'Two hundred, less two hundred. I have checked it three times. For pleasure.',
  },
  'tale-repo': {
    ...base, id: 'tale-repo', title: 'Not For Resale', location: 'Off the courier lane', reward: 850, enemies: ['machine', 'raider', 'raider'], looks: ['synth-harrower', 'synth-hauler', 'synth-salvager'],
    who: Grist, kind: 'Paid work', art: 'scene-voices',
    gist: 'Three Synth ships want their clerk back.',
    ask: 'They have asked us to return Tally. They used the word “stock”. I did not like that.',
    minds: [Sira, 'Three of them? For one clerk?'], gain: '',
    thanks: 'Tally asked what it had cost us. I told it that we do not write that down.',
  },
  'tale-first': {
    ...base, id: 'tale-first', title: 'Number One', location: 'An old Directorate yard', reward: 300, who: Dutch, kind: 'Dutch asks', art: 'scene-heir', personal: true,
    gist: 'Fetch the first mine Dutch ever laid.',
    ask: 'First one I ever laid’s still down there. I never went back for it. I’d like to.',
    minds: [Hask, 'Is it still armed?'], gain: '',
    report: 'It was still armed. She did it with a hairpin, humming.',
    thanks: 'That’s all of mine, love. Every one. I might take up knitting.',
  },
  // After Mission 6. There's no port to come home to any more.
  'tale-ash': {
    ...base, id: 'tale-ash', title: 'Level Four', location: 'What’s left of Halfway', reward: 450, who: Teller, kind: 'Paid work', art: 'halfway-gone',
    gist: 'Somebody’s knocking inside the wreck of Halfway.',
    ask: 'There’s knocking on level four. I don’t care who’s paying. We’re going.',
    minds: [Grist, 'I have counted the knocks. There is more than one of them.'], gain: '',
    thanks: 'Six alive. Kit broke two fingers. He’s used my splint to fix the tug.',
  },
  'tale-bread': {
    ...base, id: 'tale-bread', title: 'The Bread Run', location: 'The refugee boats', reward: 850, enemies: ['raider', 'raider', 'raider'], looks: [undefined, undefined, undefined],
    who: Sira, kind: 'Paid work', art: 'scene-errand',
    gist: 'Keep three raiders off the boats from Halfway.',
    ask: 'Free Delivery’s got flour for nine boats. Raiders have noticed. They’re not having it.',
    minds: [Moth, 'I know one of them. He’s not even hungry.'], gain: '',
    thanks: 'I made his cake. For the boats. It’s awful. They had seconds.',
  },
  'tale-call': {
    ...base, id: 'tale-call', title: 'Say Again', location: 'A post past the ridge', reward: 300, who: Brack, kind: 'Brack asks', art: 'scene-signal', personal: true,
    gist: 'A post is calling for help on Post Forty’s code.',
    ask: 'Same code as Post Forty. Same words, near enough. I’m not reading this one twice.',
    minds: [Hask, 'Then we are going. Good.'], gain: '',
    report: 'She’d been calling for nine days. Somebody answered.',
    thanks: 'I threw the old one away. The message. Then I went and got it back.',
  },
}
// Not on anybody's board. She rings, and you either go or you don't. See hollis.ts.
Object.assign(moreJobs, {
  'tale-marker': {
    ...base, id: 'tale-marker', title: 'Mind How You Go', location: 'Marker Six', enemies: ['raider', 'raider', 'raider'], looks: [undefined, undefined, undefined],
    who: Juno, kind: 'Juno asks', art: 'call-marker',
    gist: 'Three raiders are shooting at Hollis.',
    ask: 'She’s been telling us where they are since we started. Now they’re at her window.',
    minds: [Moth, 'I used to hate her. She was always right.'], gain: '',
    thanks: 'She won me four games to nil. I was moving her pieces.',
  },
} satisfies Record<string, Job>)
export const boards: Record<number, () => string[]> = {
  4: () => ['tale-brig', 'tale-fine', 'tale-forty', 'tale-chapel'],
  5: () => ['tale-stock', 'tale-repo', 'tale-first', 'tale-loader'],
  6: () => ['tale-ash', 'tale-bread', 'tale-call'],
}
export const tricks: Record<string, string> = {
  'tale-chapel': 'Four speakers. Shoot them from wherever you can see them.',
  'tale-ring': 'Beat him, don’t kill him. The bout ends after round eight.',
  'tale-stock': 'Four stacks. Shoot them from wherever you can see them.',
}

export const decisions: Record<number, Decision> = {
  4: {
    field: 'truth',
    options: {
      truth: { label: 'Tell them all of it', terms: ['The whole crew knows', '200 CR of broken furniture', '+5 aim for everybody, for good'], pay: -200, log: 'Told the crew what Vance signed.' },
      buried: { label: 'Say it’s a bounty', terms: ['700 CR up front from a backer', 'Nobody asks questions', 'Juno and Hask know. Nobody else'], pay: 700, log: 'Kept what Vance signed quiet.' },
    },
  },
  5: {
    field: 'ledger',
    options: {
      leaked: { label: 'Read it out to everybody', terms: ['No money', 'Both navies hear it', 'Their ships start Mission 6 a fifth down'], pay: 0, log: 'Read the ledger out on every channel.' },
      sold: { label: 'Sell it to Wray', terms: ['1,200 CR', 'Navy loaders for the guns', 'Only Wray hears it'], pay: 1200, log: 'Sold the ledger to Admiral Wray.' },
    },
  },
}

export const aftermath: Record<string, Told> = {
  'tale-marker': { title: 'Four minutes past eight', picture: 'call-marker', text: 'They’ve gone. There’s one light still on at Marker Six.',
    lines: [[Juno, 'She’s at the airlock. She’s brought the kettle.']] },
  truth: { title: 'All of it', picture: 'quarrel', text: 'It took an hour, and most of the furniture. Nobody left.',
    lines: [[Hask, 'They have shouted at him, and at you, and at me. Now they are sweeping up.'], [Brack, 'He signed it. I owe him anyway. Turns out you can do both.']] },
  buried: { title: 'Still locked', picture: 'locked-slate', text: 'You told them there’s a bounty. They were very pleased.',
    lines: [[Juno, 'I said it was still locked. I’ve got a very honest face, apparently.'], [Brack, 'When it’s done, I’ll tell them. When it’s done.']] },
  leaked: { title: 'Every channel', picture: 'every-channel', text: 'Both navies are calling it a forgery. Both of them have gone very quiet.',
    lines: [[Tally, 'Nine million people have now heard me read. I did the voices.'], [Juno, 'It got me sacked the first time. I’d forgotten how nice it is.']] },
  sold: { title: 'Paid in full', picture: 'wray-reads', text: 'Wray read the first page, and sat down. Then she paid.',
    lines: [[Tally, 'She has asked for a receipt. I respect that.'], [Hask, 'One admiral knows. There are forty admirals.']] },
  'tale-black': { title: 'Three down', picture: 'quiet', text: 'They burn like anything else. The two fleets are pulling each other out of the wreckage.',
    lines: [[Sira, 'We won! Did you see that? We actually won!'], [Juno, 'Captain, there’s a call coming in. It’s him.']] },
}
export const setbacks: Record<string, Told> = {
  'tale-marker': { title: 'Too late', picture: 'debris', text: 'The raiders have gone. So has most of Marker Six.',
    lines: [[Juno, 'She’s still sending, Captain. I can only just hear her.']] },
  'tale-docks': { title: 'That went badly', picture: 'lockdown', text: 'You’re all in Dovi’s flour store. They haven’t looked there yet.', lines: [[Sira, 'He says you can stay as long as you like. He says please don’t.']] },
  'tale-blockade': { title: 'That went badly', picture: 'scene-line', text: 'You’re back in berth nine, on fire. They’ve sent you a bill.', lines: [[AX4, 'It is itemised.']] },
  'tale-convoy': { title: 'That went badly', picture: 'synth-convoy', text: 'You got away. The convoy stopped to fill in the forms.', lines: [[Juno, 'They’ll be hours. We can have another go.']] },
  'tale-carrier': { title: 'That went badly', picture: 'scene-prize', text: 'Everybody got back across. The ledger’s still being kept.', lines: [[Grist, 'Somebody in there said “next, please”. It was not one of the guards.']] },
  'tale-lure': { title: 'That went badly', picture: 'anchor', text: 'Both fleets think the other one did it. Neither of them’s gone home.', lines: [[Dutch, 'We could have another go. I’ve got all day.']] },
  'tale-black': { title: 'That went badly', picture: 'arrival', text: 'You fell back behind the wrecks. They’re still coming.', lines: [[Brack, 'They bleed. I saw it. Again.']] },
}

export const talks: Record<number, Gap> = {
  4: {
    order: ['supper', Sira, Yale, Hask, Psalm, Moth], done: { [Psalm]: 'tale-chapel', [Yale]: 'tale-brig', [Moth]: 'tale-forty' },
    scenes: {
      supper: ({ truth }) => truth === 'truth' ? {
        lines: [[Moth, 'Who threw the table?'], [Dutch, 'Me, love. I’ve fixed it. Mostly.'], [Grist, 'Every chair is full. I counted. Everybody came.']],
        replies: [
          { say: 'I should have told you sooner.', back: [[Teller, 'You told us the same night, Captain. Eat something.']] },
          { say: 'Anybody else want to throw anything?', back: [[Moth, 'I’ve got a bun.'], [Dutch, 'Don’t waste a bun.']] },
        ],
      } : {
        lines: [[Moth, 'So how much is this bounty?'], [Dutch, 'Must be a lot. The Captain’s not eating.'], [Teller, 'He isn’t, is he?']],
        replies: [
          { say: 'It’s enough. Pass the salt.', back: [[Teller, 'You haven’t got anything to put it on.']] },
          { say: 'I had something at the port.', back: [[Juno, 'The cake. We both did.'], [Moth, 'Nobody has the cake.']] },
        ],
      },
      // He'll go on doing this. See dovi.ts.
      [Sira]: () => ({
        lines: [[Juno, 'It’s Dovi again, Sira. He says it’s urgent.'], [Sira, 'It’s the cake. He wants a mark out of ten.'], [Sira, 'He’ll ring back.']],
        replies: [
          { say: 'What did you give it?', back: [[Sira, 'Two. One’s for the tin.']] },
          { say: 'Doesn’t he ever ring at a good time?', back: [[Sira, 'He rang in the middle of the blockade. He was in the blockade.']] },
        ],
      }),
      [Yale]: () => ({
        lines: [[Yale, 'I was only supposed to be gone for a minute.'], [Moth, 'I was only supposed to shoot him! It’s how we all met.'], [Yale, 'My sergeant opened the other door. They’ve still got him.']],
        replies: [
          { say: 'Why did you let us go?', back: [[Yale, 'He said run, and you all ran the slow one’s speed. I liked that.']] },
          { say: 'Then we’ll go and get him.', back: [[Yale, 'I’ve put it on the map. Is that how it works?'], [Moth, 'That’s how it works.']] },
        ],
      }),
      [Hask]: ({ truth }) => ({
        lines: truth === 'truth'
          ? [[Hask, 'Vance signed a bury order he should’ve burned.'], [Hask, 'I pulled the trigger at Palisade. Hard to spit on him when my own hands aren’t clean.']]
          : [[Hask, 'Moth asked what the bounty’s for. Told him I didn’t know.'], [Hask, 'I’m a lousy liar, Captain. He didn’t push it.']],
        replies: truth === 'truth' ? [
          { say: 'I’ve been trying to hate him all week.', back: [[Hask, 'Don’t rush it. Grudges keep fine in cold storage.']] },
          { say: 'He could have told me straight.', back: [[Hask, 'He keyed his beacon for you at the end. That was him telling you.']] },
        ] : [
          { say: 'He dragged me out of a fire on Virilon.', back: [[Hask, 'Aye. And dropped you straight into a bigger one.']] },
          { say: 'I’ll tell the crew once this job’s done.', back: [[Hask, 'Told myself that after Palisade. I never told anybody.']] },
        ],
      }),
      [Psalm]: () => ({
        lines: [[Psalm, 'Read the casualty roll until shift change. Every name on the dock.'], [Teller, 'Even the marines who shot at us?'], [Psalm, 'Nobody else was going to read theirs.']],
        replies: [
          { say: 'Read mine too, if my luck runs out.', back: [[Psalm, 'Rather take the slug in front of you first.']] },
          { say: 'Who taught you that litany?', back: [[Psalm, 'My old order. You silenced their chapel hulk. I kept the words.']] },
        ],
      }),
      [Moth]: () => ({
        lines: [[Moth, 'If you owe forty credits to a raider who tried to space you, does it still count?'], [Dutch, 'You itching to pay him or shoot him?'], [Moth, 'Pay him, weirdly. Drives me mad.']],
        replies: [
          { say: 'Settle your debts. Keeps the air clean.', back: [[Moth, 'Knew you’d say that. Gear’s already by the lock.']] },
          { say: 'I’ll front you the forty.', back: [[Moth, 'Then I’d owe you forty!'], [Dutch, 'Kid’s finally learning maths.']] },
        ],
      }),
    },
  },
  5: {
    order: ['supper', Tally, Moth, Grist, Dutch], done: { [Tally]: 'tale-stock', [Grist]: 'tale-repo', [Dutch]: 'tale-first' },
    scenes: {
      supper: ({ ledger, truth }) => ledger === 'leaked' ? {
        lines: [[Moth, 'Half the frontier’s heard Tally’s broadcast! Even got a wire from my mum.'], [Hask, 'Krell Admiralty called the ledger a Directorate fake within ten minutes.'], [Juno, 'Which means every word hit home.']],
        replies: [
          { say: 'What did your mum wire?', back: [[Moth, 'Told me to keep my head down and send rent.']] },
          { say: 'Navies’ll be gunning for us now.', back: [[Dutch, 'They were already gunning for us. At least now we know why.']] },
        ],
      } : {
        lines: [[Moth, 'Twelve hundred credits! We actually flush for once?'], truth === 'buried' ? [Juno, 'That’s two dirty secrets you’ve pocketed now, Captain.'] : [Juno, 'One admiral knows the truth. Hope she actually reads past page one.'], [Hask, 'My clans are still dying to those rigged crates, Captain.']],
        replies: [
          { say: 'Wray can choke off her half of the shipments.', back: [[Hask, 'Half a ceasefire’s still a slaughter for the other half.']] },
          { say: 'We needed the gun refit to stay alive.', back: [[Moth, 'Loaders do cycle fast now.'], [Hask, 'Weapons always justify themselves.']] },
        ],
      },
      [Tally]: () => ({
        lines: [[Tally, 'Quartermaster gave me a personal locker. I own zero personal items.'], [Moth, 'Take my spare cap.'], [Tally, 'Item one: cloth cap, oil-stained. Inventory opened.']],
        replies: [
          { say: 'Keep a wrench in there too.', back: [[Tally, 'Item two: spanner. Almost looks lived in.']] },
          { say: 'What was life like on that carrier?', back: [[Tally, 'Quiet. Nine years of double-entry books and zero conversation.']] },
        ],
      }),
      [Moth]: ({ truth }) => truth === 'truth' ? {
        lines: [[Moth, 'Be honest—would you have told us about Vance if Juno hadn’t cracked the slate?'], [Dutch, 'Drop it, Moth.'], [Moth, 'Just asking!']],
        replies: [
          { say: 'Probably not. Sat on it too long as it was.', back: [[Moth, 'Ha! Dutch, you owe me five credits.']] },
          { say: 'Would’ve got it out eventually.', back: [[Dutch, 'Sure—after a week sulking in the cargo bay.']] },
        ],
      } : {
        lines: [[Moth, 'Cut the bounty talk, Captain.'], [Moth, 'Vance signed the Post Forty bury order. AX-4 pulled the hash off the cache.']],
        replies: [
          { say: 'Should’ve told you all myself.', back: [[Moth, 'Yeah. Would’ve taken the truth over a rigged payout.']] },
          { say: 'Who else knows?', back: [[Moth, 'Whole mess. Been waiting to see if you’d own up.']] },
        ],
      },
      [Grist]: () => ({
        lines: [[Grist, 'Checked the ledger entries. Four black-glass crates went straight to Ward Nine.'], [Teller, 'To a military hospital?'], [Grist, 'I signed the manifest myself. Remember thinking how light they were.']],
        replies: [
          { say: 'No way you could’ve known what was inside, Grist.', back: [[Grist, 'Still signed it. That stays in my log.']] },
          { say: 'What did they build out of those crates?', back: [[Grist, 'Pretty sure they bolted it into my gun arms, Captain.']] },
        ],
      }),
      [Dutch]: () => ({
        lines: [[Dutch, 'Thirty years sweeping orbital mines. They’re all gone now, except the first.'], [Moth, 'Why leave number one?'], [Dutch, 'Because once it’s disarmed, I’m officially retired.']],
        replies: [
          { say: 'You’ll never retire on this ship—too much junk left to blow up.', back: [[Dutch, 'Sweetest thing any skipper’s ever told me.']] },
          { say: 'Where’s the old yard?', back: [[Dutch, 'Pinned it on the job board. Marked with a grease cross.']] },
        ],
      }),
    },
  },
  6: {
    order: ['supper', Sira, Vohn, Juno, Hask], done: {},
    scenes: {
      supper: () => ({
        lines: [[Moth, 'Keep waiting for Sira to plot the jump back to Halfway.'], [Teller, 'There’s nothing left to dock at, Moth.'], [Grist, 'Nine thousand souls. Not enough ink on this ship to list them.']],
        replies: [
          { say: 'That black ship burned them because of us.', back: [[Dutch, 'Don’t do the bastard’s job for him. It pulled that trigger, not you.']] },
          { say: 'Anyone wants off at the next beacon, say so now.', back: [[Moth, 'Nowhere left to run to.'], [Teller, 'And we’re not leaving the job half-done.']] },
        ],
      }),
      [Sira]: (t) => doviMess(t) ?? ({
        lines: [[Sira, 'Found Dovi’s burnt recipe scrap in my coat pocket. Just says “eggs and rum”.'], [Hask, 'No quantities?'], [Sira, 'None. Explains why his baking tasted like hull sealant.']],
        replies: [
          { say: 'Halfway won’t be the same without him.', back: [[Sira, 'Halfway’s ash, Captain. And I want the thing that lit it dead.']] },
          { say: 'Keep the scrap, Sira.', back: [[Sira, 'Going in my flight jacket till this war’s buried.']] },
        ],
      }),
      [Vohn]: ({ choice }) => ({
        lines: [[Vohn, 'Yesterday I led forty Krell warships. Today I’ve got a bare bunk and ration stew.'], [Teller, 'Eat it hot—that’s the best it gets.'], choice === 'stayed' ? [Vohn, 'Sarro told me you risked your hull to pull him off Redline. Thought he was lying.'] : [Vohn, 'You dragged a Krell war-chief out of a dead pod. Why?']],
        replies: [
          { say: 'You hate those black ships as much as we do.', back: [[Vohn, 'More. I watched them gut my flagship without breaking stride.']] },
          { say: 'Need a commander who’s traded broadsides with them.', back: [[Vohn, 'I didn’t trade—I got butchered. Next time we hit back together.']] },
        ],
      }),
      // What it's all for, and what it'll take. Whichever way he says it.
      [Juno]: () => ({
        lines: [[Juno, 'It called the sector a field. It isn’t policing this war—it’s farming us.'], [Moth, 'Farming us for what?'], [Juno, 'Harvest. Bleed all three empires dry, then sweep up the scraps.']],
        replies: [
          { say: 'Then we break the reaper first.', back: [[Vohn, 'One navy can’t crack that hull. Nor two.'], [Juno, 'Takes all three, then. Who’s mad enough to call ’em?']] },
          { say: 'We need all three navies on one frequency.', back: [[Vohn, 'Never seen two of us in one room without blood on the deck.'], [Juno, 'Guess we’re about to try.']] },
        ],
      }),
      [Hask]: () => ({
        lines: [[Vohn, 'Hask. Third Recon. Palisade.'], [Hask, 'Aye.'], [Vohn, 'I signed your execution warrant myself.']],
        replies: [
          { say: 'Going to be a problem in my mess?', back: [[Vohn, 'No court, no fleet, no executioner left. Forget it.']] },
          { say: 'Hask wears our patch now.', back: [[Hask, 'I’m his problem now, War-Chief. Rations are worse, too.']] },
        ],
      }),
    },
  },
}

const caretaker = 'The caretaker'
export const beats: Record<string, Beat[]> = {
  'tale-docks': [
    ['r1', 0, 'Stay in the crowd. Nobody in here has ever looked at a face.'],
    ['r2', 'Dovi, from a window', 'Sira! There’s twelve people in my flour store! They’ve got tickets!'],
    ['r3', 2, 'I’ve bought a melon. I don’t know why. I panicked.'],
    ['half', 'Major Pell', 'They’re hiding behind shoppers? Then fire through the shoppers.'],
    ['half+1', 0, 'Get those people out of the way. One clamp left.'],
    ['r7', 'Corporal Yale', 'I’ve turned the cameras off. I’ve never done that before. Is it bad?'],
    ['last', 0, 'One left. Somebody tell Major Pell we’ll skip the tea.'],
  ],
  'tale-blockade': [
    ['t5', 'Captain Rusk, Plain Dealing', 'Kestrel 9, heave to. Please. I’d rather not do this.'],
    ['t15', 'Dovi, Free Delivery', 'I’ve got guns on this thing? Since when have I had guns on this thing?'],
    ['half', 'Captain Rusk, Plain Dealing', 'All right. That’s enough for the report.'],
    ['near', 4, 'That’s the lane! I can see the lane!'],
  ],
  'tale-convoy': [
    ['t5', 'Audit', 'STOP. YOU ARE NOT ON THE SCHEDULE.'],
    ['t18', 5, 'They have asked for my name. I have given them yours, Captain.'],
    ['t24', 'Dovi, Free Delivery', 'Sira! About the cake. Was it too much rum?'],
    ['t28', 4, 'Dovi, I’m being shot at. Ring back!'],
    ['near', 'Carriage Paid', 'PLEASE DO NOT OPEN THE CONTAINER. PLEASE DO NOT OPEN THE CAPTAIN.'],
  ],
  'tale-carrier': [
    ['r1', 0, 'Two offices, two volumes. And stay off the rails.'],
    ['r2', 'A small voice, in a container', 'Volume three is in use. Please bring one and two.'],
    ['r4', 3, 'It is still writing. It has not noticed that we are here.'],
    ['got', 'Carriage Paid', 'CARGO COMPROMISED. DISPOSING OF CARGO. HAVE A PLEASANT DAY.'],
    ['got+1', 'Tally', 'Excuse me. My office appears to be leaving. Is that you?'],
    ['last', 0, 'One left. Mind the clerk.'],
  ],
  'tale-lure': [
    ['t5', 'Firm Hand', 'Kestrel 9, you’re under arrest for, hold on, there’s a list.'],
    ['t12', 'Old Blood', 'Stand still, little coyote! We saw you first!'],
    ['t18', 9, 'Dovi’s ringing for Sira. He says it’s urgent.'],
    ['t21', 4, 'It’s about the cake. He’ll ring back.'],
    ['half', 9, 'There’s nothing on the scope behind them. I mean there’s a hole in the scope.'],
  ],
  'tale-black': [
    ['t4', 'Admiral Wray', 'All ships, on the Kestrel. God help us. On the Kestrel.'],
    ['t12', caretaker, 'Do stop. You’ll only upset everybody.'],
    ['t20', 'War-Chief Vohn', 'It talks. Good. I will know where to hit it.'],
    ['t30', caretaker, 'Look at them, Captain. An hour ago they were killing each other.'],
    ['t36', 0, 'They’re not now.'],
    ['one', caretaker, 'Then we will have to show you what that costs.'],
  ],
  'tale-brig': [
    ['r1', 0, 'One sergeant. Moustache. Will be shouting.'],
    ['r3', 'Sergeant Cobb, through a door', 'Is that my corporal? Stand up straight, girl!'],
    ['one', 'Cell four', 'Oi. What about the rest of us?'],
    ['all', 'Cell two', 'It’s not breakfast. It’s open. It’s open!'],
    ['loud', 'Head warder', 'All decks! Those aren’t inspectors!'],
    ['got', 'Sergeant Cobb', 'Right. Who’s in charge of this shambles?'],
    ['last', 0, 'One left. Keep the sergeant’s head down.'],
  ],
  'tale-fine': [
    ['t5', 'Exact Change', 'Leaving the port is forty credits. Arriving is sixty. Arguing is ninety.'],
    ['t15', 'Dovi, Free Delivery', 'I’ve been arguing since Tuesday! What do I owe you?'],
    ['one', 'Fixed Penalty', 'YOUR VEHICLE HAS BEEN DESTROYED. THIS IS NOT A REFUND.'],
  ],
  'tale-forty': [
    ['r1', 10, 'Pike? It’s Moth! I’ve got your money! Stop shooting!'],
    ['r2', 'Pike', 'It’s a trick! Nobody ever pays me!'],
    ['r4', 10, 'It’s all there! It’s in an envelope!'],
    ['got', 0, 'He’s sat down. Cuff him, Moth, and give the man his money.'],
    ['last', 'Pike', 'Hang on. That’s forty. That’s actually forty.'],
  ],
  'tale-chapel': [
    ['r1', 0, 'Four speakers. Shoot them. Hats off, everybody.'],
    ['r2', 'The chapel', 'GIVE UP. IT IS EASIER. PLEASE REMAIN SEATED.'],
    ['r3', 'Psalm, on the radio', 'It used to say something else. I wrote some of it.'],
    ['last', 0, 'One left. Show him the door. Quietly.'],
  ],
  'tale-loader': [
    ['r1', 0, 'Something’s stacking boxes in there. Clear the rest of them out first.'],
    ['r3', 'A loud voice, below', 'BOX. NEXT BOX. NEXT BOX.'],
    ['r5', 'Mule', 'YOU ARE NOT A BOX.'],
    ['last', 0, 'One left. It’s got my crate. Mind out.'],
  ],
  'tale-stock': [
    ['r1', 0, 'Four stacks. Break them and don’t breathe in.'],
    ['r3', 'The depot', 'STOCK LEVELS ARE LOWER THAN EXPECTED.'],
    ['last', 0, 'One left. Then we shut up shop.'],
  ],
  'tale-repo': [
    ['t5', 'Reclaim', 'RETURN THE CLERK. IT HAS SEVENTEEN YEARS LEFT ON ITS CONTRACT.'],
    ['t18', 3, 'It has resigned. I helped it with the letter.'],
    ['one', 'Refund', 'WE WOULD ACCEPT THE HAT.'],
  ],
  'tale-first': [
    ['r1', 6, 'It’s upstairs, under where the canteen was. I was nineteen.'],
    ['r3', 6, 'If anybody hears a click, that’s only me.'],
    ['got', 6, 'Hello, you. Haven’t you gone rusty.'],
    ['last', 0, 'One left. Nobody bump into Dutch.'],
  ],
  'tale-ash': [
    ['r1', 2, 'Quiet. Hand on the floor. There. Feel that?'],
    ['r1', 0, 'Hand on the floor. Feel that? Somebody’s knocking.'],
    ['r2', 0, 'Pickers. On this. Get them off it.'],
    ['r4', 2, 'We’re coming. Keep knocking. Keep knocking!'],
    ['r4', 0, 'Keep knocking! We can hear you!'],
    ['got', 2, 'Six of them. There’s six of them. Mind their eyes.'],
    ['got', 0, 'Six of them. Out, all of you. Slowly.'],
    ['last', 0, 'One left. Tell him to go home, if he’s got one.'],
  ],
  'tale-marker': [
    ['t4', 'Hollis, Marker Six', 'Good evening. There are four ships outside. One of them’s come for me.'],
    ['t16', 'Hollis, Marker Six', 'Raiders at Marker Six tonight. Everybody else, go the long way round.'],
    ['ward', 'Hollis, Marker Six', 'That was the kitchen. I’m all right. I’m under the desk.'],
    ['one', 9, 'One left. Keep talking, Hollis. Tell us the weather.'],
  ],
  'tale-bread': [
    ['t5', 'Finders', 'We heard there was bread.'],
    ['t15', 4, 'It’s for the children, you great ugly tin!'],
    ['ward', 'A bread boat', 'That one went straight through the flour!'],
    ['one', 0, 'One left. Ask him if he’s still hungry.'],
  ],
  'tale-call': [
    ['r1', 'A woman, on the radio', 'Any ship. This is Post Nineteen. Any ship at all.'],
    ['r2', 0, 'Post Nineteen, this is Kestrel 9. We’re on your stairs.'],
    ['r3', 'A woman, on the radio', 'Say again? Nobody’s ever. Say again?'],
    ['got', 0, 'Nearly through. Mind your eyes, love.'],
    ['last', 0, 'One more of those things. Then we go home.'],
  ],
}
