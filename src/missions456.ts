import type { Mission } from './campaign.ts'
import { mess as doviMess } from './dovi.ts'
import type { Chapter, Decision, Told } from './missions.ts'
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
  },
  5: {
    title: 'Baiting the Bear', gist: 'There’s a Synth convoy that isn’t in anybody’s books.', first: 'tale-convoy', second: 'tale-carrier',
    council: 'Black glass, on its way to the front. I want to know who ordered it.',
    picture: 'synth-convoy', plans: ['limp', 'codes', 'stop'],
    gap: { name: 'The carrier', title: 'Carriage Paid', picture: 'scene-prize', go: 'Take the squad across', text: 'She’s dead in the water. The ledger’s in three volumes, and it’s still being kept.', tip: 'The hold’s still sorting its cargo. Containers <b>slide along when you end the turn</b>, and take your cover with them.' },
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
}
export const storyDecks: Record<string, StoryPlan> = {
  'tale-docks': 'docks', 'tale-carrier': 'carrier', 'tale-brig': 'brig', 'tale-ash': 'ash',
}

export const sideJobs: Record<string, Job> = {
  // After Mission 4.
  'tale-brig': {
    ...base, id: 'tale-brig', title: 'Lost Property', location: 'Directorate brig tender', reward: 750, who: Yale, kind: 'Paid work', art: 'scene-prisoners',
    gist: 'Walk Yale’s old sergeant out of a floating prison.',
    ask: 'Sergeant Cobb let us past as well. They’ve got him for it. I’d like him back.',
    minds: [AX4, 'We are stealing a sergeant.'], gain: '',
    thanks: 'He says you’re all under arrest. Then he asked what was for tea.',
  },
  // After Mission 6. There's no port to come home to any more.
  'tale-ash': {
    ...base, id: 'tale-ash', title: 'Level Four', location: 'What’s left of Halfway', reward: 700, who: Teller, kind: 'Paid work', art: 'halfway-gone',
    gist: 'Somebody’s knocking inside the wreck of Halfway.',
    ask: 'There’s knocking on level four. I don’t care who’s paying. We’re going.',
    minds: [Grist, 'I have counted the knocks. There is more than one of them.'], gain: '',
    thanks: 'Six alive. Kit broke two fingers. He’s used my splint to fix the tug.',
  },
}
export const aftermath: Record<string, Told> = {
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
  'tale-docks': { title: 'That went badly', picture: 'lockdown', text: 'You’re all in Dovi’s flour store. They haven’t looked there yet.', lines: [[Sira, 'He says you can stay as long as you like. He says please don’t.']] },
  'tale-blockade': { title: 'That went badly', picture: 'scene-line', text: 'You’re back in berth nine, on fire. They’ve sent you a bill.', lines: [[AX4, 'It is itemised.']] },
  'tale-convoy': { title: 'That went badly', picture: 'synth-convoy', text: 'You got away. The convoy stopped to fill in the forms.', lines: [[Juno, 'They’ll be hours. We can have another go.']] },
  'tale-carrier': { title: 'That went badly', picture: 'scene-prize', text: 'Everybody got back across. The ledger’s still being kept.', lines: [[Grist, 'Somebody in there said “next, please”. It was not one of the guards.']] },
  'tale-lure': { title: 'That went badly', picture: 'anchor', text: 'Both fleets think the other one did it. Neither of them’s gone home.', lines: [[Dutch, 'We could have another go. I’ve got all day.']] },
  'tale-black': { title: 'That went badly', picture: 'arrival', text: 'You fell back behind the wrecks. They’re still coming.', lines: [[Brack, 'They bleed. I saw it. Again.']] },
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
