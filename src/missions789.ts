import { assessor, caretaker, clement, pell, rusk, wray } from './act3.ts'
import type { Mission } from './campaign.ts'
import type { Chapter, Decision, Gap, Told } from './missions.ts'
import type { StoryPlan } from './operations.ts'
import type { Beat } from './radio.ts'
import type { Job, Plan } from './tale.ts'
import type { Friend } from './wing.ts'

// Act 3, Missions 7 to 9: everything that's written for it except the comics, which are in act3.ts.
// Three old enemies, and what each of them wants for turning up.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Juno = 9, Moth = 10, Yale = 12, Tally = 13, Vohn = 14

export const chapters: Record<number, Chapter> = {
  7: {
    title: 'The Dying Star-Forge', gist: 'Vohn knows where the black ships go to be mended.', first: 'tale-siege', second: 'tale-forge',
    council: 'One lot’s inside, one lot’s outside, and we need to knock on the door.',
    picture: 'forgewindow', plans: ['aloud', 'thread', 'sheet'],
    gap: { name: 'The forge', title: 'The furnace deck', picture: 'assessor', go: 'Take the squad down', text: 'There’s black glass in the reactor controls. Break it before the whole place goes up.' },
    hard: { name: 'The price', title: 'There is a form', picture: 'assessor', text: 'The Synths will fight for you. They want something for it.', plea: [Grist, 'I could be lent, Captain. I have been lent before. It is how I got the gun.'] },
  },
  8: {
    title: 'The Crumbling Ring-City', gist: 'Admiral Wray will talk. Her own city’s about to shoot her.', first: 'tale-city', second: 'tale-grid',
    council: 'Pell’s got the grid key, and Wray’s eight minutes out. How do we get in?',
    picture: 'world-ring', plans: ['uniform', 'lift', 'stairs'],
    gap: { name: 'The guns', title: 'Two still awake', picture: 'scene-gate', go: 'Get in the way', text: 'Wray’s fleet is nearly here. Two of the city’s guns haven’t heard that it’s over.', ship: true },
    hard: { name: 'The bargain', title: 'Page two', picture: 'order', text: 'Wray wants her name cleared. Juno’s got the page with her name on it.', plea: [Vohn, 'Six thousand of mine. Choose your words with care, Captain.'] },
  },
  9: {
    title: 'Into the Citadel-Drift', gist: 'The Krell have started attacking everybody. Even each other.', first: 'tale-escort', second: 'tale-hall',
    council: 'We’ve got a small ship full of diplomats, and a minefield. Suggestions?',
    picture: 'world-drift', plans: ['song', 'wake', 'close'],
    gap: { name: 'The War-Hall', title: 'The drum', picture: 'scene-voices', go: 'Take the squad in', text: 'Whoever’s on that drum is driving them all mad. The drummer’s upstairs.', tip: 'Nobody has to beat the whole hall. <b>Stop the drummer.</b>' },
    hard: { name: 'The weak link', title: 'Fuel for two', picture: 'chart', text: 'You can get two of them ready in time. The third one will turn up late.', plea: [Sira, 'I’ve done it four ways. It never comes out at three.'] },
  },
}

export const councils: Record<string, Plan> = {
  aloud: {
    who: Juno, title: 'Read them the ledger', line: 'I’ll read both sides the ledger. Loudly. Nobody can shoot and listen.',
    gain: 'Enemy guns start 10 seconds late', cost: 'Your missiles load late', minds: [AX4, 'Synths can shoot and listen.'], after: '',
  },
  thread: {
    who: Sira, title: 'Fly between them', line: 'I’ll fly right between them. They’ll mostly hit each other.',
    gain: 'Every ship starts a quarter down', cost: '20 hull off yours', minds: [Vohn, 'I have tried this. I used to have forty ships.'], after: '',
  },
  sheet: {
    who: Brack, title: 'Fly a white flag', line: 'White flag. Big one. Somebody find me a bedsheet.',
    gain: '', cost: '', minds: [Moth, 'Mine’s got a duck on it.'], after: '',
  },
  uniform: {
    who: Yale, title: 'Walk in like marines', line: 'I’ve still got the uniform. You just have to walk like your feet hurt.',
    gain: 'Their second team comes a round late', cost: 'One less field dressing', minds: [Dutch, 'My feet do hurt, love.'], after: '',
  },
  lift: {
    who: Dutch, title: 'Drop the lift', line: 'I could drop a lift on them. Lifts are easy. They want to go down.',
    gain: 'Everybody inside starts 3 health down', cost: 'The rest wake up a round early', minds: [Yale, 'That’s the only lift, though.'], after: '',
  },
  stairs: {
    who: Brack, title: 'Take the stairs', line: 'Four hundred steps. Nobody ever guards the stairs.',
    gain: '', cost: '', minds: [Teller, 'There’s a reason for that, Captain.'], after: '',
  },
  song: {
    who: Hask, title: 'Sing to them', line: 'There is an old song that calls a ship home. Some of them may know it.',
    gain: 'The first ship starts a third down', cost: 'Your shields start 1 down', minds: [Sira, 'Hask, you can’t sing.'], after: '',
  },
  wake: {
    who: Vohn, title: 'Go through the mines', line: 'I laid this minefield. Stay behind me, and do not stop.',
    gain: 'They start with no shields', cost: '15 hull off yours', minds: [Dutch, 'You’ve laid them crooked, love.'], after: '',
  },
  close: {
    who: Brack, title: 'Stay together', line: 'Cutter in the middle, everybody else round it. Nobody be clever.',
    gain: '', cost: '', minds: [rusk, 'I’m in the cutter. I like this one.'], after: '',
  },
}

const base = { port: 0, story: 0, enemies: [] as Mission['enemies'], reward: 0, briefing: '', report: '' }
export const storyFights: Record<string, Mission> = {
  // One of these is the forge's own gun. It isn't sure whose side you're on.
  'tale-siege': { ...base, id: 'tale-siege', story: 1, title: 'The Dying Star-Forge', location: 'The Star-Forge', enemies: ['raider', 'raider', 'machine'], looks: ['directorate-cruiser', 'directorate-picket', 'defence-satellite'] },
  'tale-forge': { ...base, id: 'tale-forge', story: 1, title: 'The Dying Star-Forge', location: 'The furnace deck' },
  'tale-city': { ...base, id: 'tale-city', story: 1, title: 'The Crumbling Ring-City', location: 'Castigon Ring' },
  'tale-grid': { ...base, id: 'tale-grid', story: 1, title: 'The Crumbling Ring-City', location: 'Off Castigon Ring', enemies: ['machine', 'machine', 'raider'], looks: ['defence-satellite', 'defence-satellite', 'directorate-picket'] },
  'tale-escort': { ...base, id: 'tale-escort', story: 1, title: 'Into the Citadel-Drift', location: 'The Citadel-Drift', enemies: ['alien', 'alien', 'alien'], looks: ['krell-ironclad', 'krell-blood-fang', 'krell-ironclad'] },
  'tale-hall': { ...base, id: 'tale-hall', story: 1, title: 'Into the Citadel-Drift', location: 'The War-Hall' },
}
export const shipNames: Record<string, string[]> = {
  'tale-siege': ['Soap', 'Hot Water', 'Forge Gun Two'],
  'tale-pilgrims': ['Elbow Grease', 'Stain', 'Rinse'],
  'tale-grid': ['City Gun Nine', 'City Gun Ten', 'Night Watch'],
  'tale-lamps': ['City Gun Four', 'City Gun Five', 'Lost Dog'],
  'tale-escort': ['Old Grudge', 'First Cut', 'Last Word'],
  'tale-strays': ['Deaf Ear', 'Loud Mouth', 'Bad Temper'],
}
const delivery: Friend = { name: 'Free Delivery', look: 'synth-hauler', hull: 38, pace: 1.1 }
const debt: Friend = { name: 'Salt Debt', look: 'krell-ironclad', hull: 36, pace: 1.05, owed: 'stayed' }
// What the pacts bring. Whoever you leave until last isn't there afterwards.
const synths: Friend = { name: 'Fair Share', look: 'synth-harrower', hull: 38, pace: 1.05 }
const counted: Friend = { ...synths, hull: 44, pace: 1.2, owed: 'lent' }
const uncounted: Friend = { ...synths, owed: 'shared' }
// He isn't here, and you haven't seen him.
const friendly: Friend = { name: 'Plain Dealing', look: 'directorate-picket', hull: 32, pace: 1 }
const slate: Friend = { name: 'Clean Slate', look: 'directorate-cruiser', hull: 42, pace: 1.1 }
export const friends: Record<string, Friend[]> = {
  'tale-siege': [delivery, friendly, debt],
  'tale-pilgrims': [delivery, counted, uncounted],
  'tale-grid': [delivery, counted, uncounted],
  'tale-lamps': [delivery, counted, uncounted],
  // The cutter's last, so she stays with you unless there's nobody else.
  'tale-escort': [counted, uncounted, { ...slate, owed: 'cleared' }, { name: 'Best Manners', look: 'directorate-picket', hull: 24, pace: 0.9 }],
  'tale-strays': [{ ...synths, owed: 'fuel-synths' }, { ...slate, owed: 'fuel-humans' }, { name: 'Grave Debt', look: 'krell-dread-fortress', hull: 44, pace: 1, owed: 'fuel-krell' }],
}
export const storyDecks: Record<string, StoryPlan> = {
  'tale-forge': 'forge', 'tale-city': 'city', 'tale-hall': 'hall',
  'tale-shift': 'shift', 'tale-form': 'form', 'tale-lift': 'lift', 'tale-mum': 'mum', 'tale-fuel': 'fuel', 'tale-seal': 'seal',
}

export const moreJobs: Record<string, Job> = {
  // After Mission 7.
  'tale-shift': {
    ...base, id: 'tale-shift', title: 'Night Shift', location: 'The Star-Forge', reward: 800, who: AX4, kind: 'Paid work', art: 'forgewindow',
    gist: 'The forge’s night shift is still building black ships.',
    ask: 'The night shift has not been told that it is over. They are very keen. I respect that.',
    minds: [Moth, 'Can’t we just tell them?'], gain: '',
    thanks: 'I told them that they could stop. One of them asked what stopping was.',
  },
  'tale-pilgrims': {
    ...base, id: 'tale-pilgrims', title: 'Clean Hands', location: 'Off the Star-Forge', reward: 1000, enemies: ['raider', 'raider', 'raider'], looks: ['directorate-cruiser', 'directorate-picket', 'directorate-picket'],
    who: Sira, kind: 'Paid work', art: 'clement',
    gist: 'Brother Clement’s lot have come back with soap.',
    ask: 'The Clean Hands are back. They’ve got three ships, and they’re singing. I hate the singing.',
    minds: [Teller, 'I like a hymn.'], gain: '',
    thanks: 'He says he forgives us. I said we’d send him the bill.',
  },
  'tale-form': {
    ...base, id: 'tale-form', title: 'Notice', location: 'Collective records office', reward: 350, who: Tally, kind: 'Tally asks', art: 'scene-ledger', personal: true,
    gist: 'Tally wants to leave its old job properly.',
    ask: 'I left without giving notice. There is a form for it. The form is in a building.',
    minds: [Moth, 'You want to break in, to resign?'], gain: '',
    report: 'Tally filled it in on the spot. It took both sides.',
    thanks: 'Under “reason for leaving” I wrote “Friday”. I have always wanted to.',
  },
  // After Mission 8.
  'tale-lift': {
    ...base, id: 'tale-lift', title: 'Going Down', location: 'Castigon Ring', reward: 850, who: Teller, kind: 'Paid work', art: 'scene-rescue',
    gist: 'There are nineteen people stuck in a lift.',
    ask: 'Nineteen people in a lift since the shooting. The door robots won’t let anybody near it.',
    minds: [Dutch, 'I never touched that one, love.'], gain: '',
    thanks: 'Nineteen went in, and twenty came out. They’ve called her Lift.',
  },
  'tale-lamps': {
    ...base, id: 'tale-lamps', title: 'Lights Out', location: 'Off Castigon Ring', reward: 1050, enemies: ['machine', 'machine', 'raider'], looks: ['defence-satellite', 'defence-satellite', 'directorate-picket'],
    who: Dutch, kind: 'Paid work', art: 'scene-seal',
    gist: 'Two more city guns have started shooting at the post.',
    ask: 'Two of the guns have gone feral. They got the post boat. Not on my watch, they don’t.',
    minds: [Juno, 'I had a letter on that boat.'], gain: '',
    thanks: 'They went out one, two. Like switching off the landing light.',
  },
  'tale-mum': {
    ...base, id: 'tale-mum', title: 'Level Nine', location: 'Castigon Ring', reward: 300, who: Yale, kind: 'Yale asks', art: 'scene-prisoners', personal: true,
    gist: 'Yale’s mum lives here. Pell’s marines have shut her in.',
    ask: 'My mum’s on level nine. She thinks I’m either dead or a criminal.',
    minds: [Moth, 'You are a criminal.'], gain: '',
    report: 'She made everybody take their boots off first.',
    thanks: 'She’s sewn my badges back on. Upside down, so that it isn’t a lie.',
  },
  // After Mission 9.
  'tale-fuel': {
    ...base, id: 'tale-fuel', title: 'Kind Regards', location: 'The broker’s depot', reward: 1000, who: Juno, kind: 'Paid work', art: 'after-sold',
    gist: 'The broker’s been selling fuel to the caretaker.',
    ask: 'I’ve found the broker. Remember the box? Guess who’s been filling up the black ships.',
    minds: [Hask, 'I would like to be the one who knocks.'], gain: '',
    thanks: 'I left a note. “Kind regards.” I’ve been saving that since the first job.',
  },
  'tale-strays': {
    ...base, id: 'tale-strays', title: 'Strays', location: 'The Citadel-Drift', reward: 1150, enemies: ['alien', 'alien', 'alien'], looks: ['krell-blood-fang', 'krell-ironclad', 'krell-blood-fang'],
    who: Hask, kind: 'Paid work', art: 'world-drift',
    gist: 'Three Krell ships can still hear the drum.',
    ask: 'The drum has stopped. Three ships are still marching to it. Somebody should stop them kindly.',
    minds: [Vohn, 'Or quickly.'], gain: '',
    thanks: 'We got most of them out alive. They asked what day it was. I did not know either.',
  },
  'tale-seal': {
    ...base, id: 'tale-seal', title: 'The Other Half', location: 'Wreck of the Grave Oath', reward: 300, who: Vohn, kind: 'Vohn asks', art: 'scene-frigate', personal: true,
    gist: 'Half of Vohn’s seal is still at Anchor-Point.',
    ask: 'My seal is in two pieces. One is in my old ship, with my old crew. They are still walking about.',
    minds: [Teller, 'Walking about how?'], gain: '',
    report: 'Vohn said every name on the way out. It was a long way out.',
    thanks: 'It does not fit together any more. I find that I like it better.',
  },
}
export const boards: Record<number, () => string[]> = {
  7: () => ['tale-shift', 'tale-pilgrims', 'tale-form'],
  8: () => ['tale-lift', 'tale-lamps', 'tale-mum'],
  9: () => ['tale-fuel', 'tale-strays', 'tale-seal'],
}
export const tricks: Record<string, string> = {
  'tale-shift': 'Two switches, one on each deck. Then last two rounds.',
  'tale-fuel': 'Two valves, one on each deck. Then last two rounds.',
  'tale-seal': 'Gravity goes every second round.',
}

export const decisions: Record<number, Decision> = {
  7: {
    field: 'pact',
    options: {
      shared: { label: 'Give them a quarter', terms: ['800 CR now', 'Side jobs pay a quarter less from here on', 'Grist stays'], pay: 800, log: 'Gave the Synths a quarter of the takings.' },
      lent: { label: 'Lend them Grist', terms: ['800 CR now', 'Grist’s away until Mission 9', 'Their ship fights better with Grist aboard'], pay: 800, log: 'Lent Grist to the Synths.' },
    },
  },
  8: {
    field: 'wray',
    options: {
      cleared: { label: 'Clear her name', terms: ['500 CR', 'Wray fights beside you in Mission 9', 'The Krell hear it, and shoot faster'], pay: 500, log: 'Told everybody that Redline-9 wasn’t Wray’s fault.' },
      forced: { label: 'Show her page two', terms: ['1,500 CR', 'She’ll come, but not for Mission 9', 'Nobody lies about Redline-9'], pay: 1500, log: 'Showed Wray what she signed.' },
    },
  },
  9: {
    field: 'late',
    options: {
      synths: { label: 'The Synths wait', terms: ['1,000 CR', 'Wray and the Krell are ready'], pay: 1000, log: 'Left the Synths until last.' },
      humans: { label: 'Wray waits', terms: ['1,000 CR', 'The Synths and the Krell are ready'], pay: 1000, log: 'Left Admiral Wray until last.' },
      krell: { label: 'The Krell wait', terms: ['1,000 CR', 'The Synths and Wray are ready'], pay: 1000, log: 'Left the Krell until last.' },
    },
  },
}

const lentGrist = 'Grist, on the radio'
export const aftermath: Record<string, Told> = {
  shared: { title: 'A quarter', picture: 'assessor', text: 'You signed in nine places. The Synths have never had a partner before.',
    lines: [[Tally, 'They have asked if it is a quarter before wages, or after. I am so proud.'], [Grist, 'You could have lent me. Thank you for not lending me.']] },
  lent: { title: 'On loan', picture: 'assessor', text: 'Grist packed the ward book and a clean cloth. It didn’t take long.',
    lines: [[Grist, 'I have left you a list of who limps. Please look after them.'], [Teller, 'If they put so much as a scratch on it, I’m going over there.']] },
  cleared: { title: 'Not her fault', picture: 'scene-relay', text: 'You read it out on every channel. Nobody aboard has said much since.',
    lines: [[wray, 'Thank you, Captain. It wasn’t true, was it? No. Thank you anyway.'], [Vohn, 'You lied well. I will remember that you can.']] },
  forced: { title: 'Page two', picture: 'order', text: 'Wray read it standing up. Then she asked where you wanted the cruisers.',
    lines: [[wray, 'I was thirty-one. I thought somebody else would look into it.'], [Brack, 'So did I. It was my radio.']] },
  synths: { title: 'Two out of three', picture: 'chart', text: 'Wray and the Krell are filling up side by side. Nobody’s been shot yet.',
    lines: [[assessor, 'WE HAVE BEEN LEFT UNTIL LAST. WE HAVE MADE A NOTE.'], [Juno, 'It’s quite a long note.']] },
  humans: { title: 'Two out of three', picture: 'chart', text: 'The Synths and the Krell are filling up side by side. Nobody’s been shot yet.',
    lines: [[wray, 'We’ll come when we can, Captain. I’ve told them to bring sandwiches.'], [Vohn, 'She is late to everything. She was late to Redline-9.']] },
  krell: { title: 'Two out of three', picture: 'chart', text: 'The Synths and Wray are filling up side by side. Nobody’s been shot yet.',
    lines: [[Vohn, 'You left my people until last. I would have done the same. I am still angry.'], [Brack, 'You’re allowed to be.']] },
}
export const setbacks: Record<string, Told> = {
  'tale-siege': { title: 'That went badly', picture: 'scene-gate', text: 'Both sides cheered when you left. It’s the first thing they’ve agreed on.', lines: [[Sira, 'Give me an hour. I’ll find a better gap.']] },
  'tale-forge': { title: 'That went badly', picture: 'forgewindow', text: 'Everybody’s out, and lightly cooked. The glass is still in there.', lines: [[Teller, 'Burns on all of you. Drink that. Now drink the other one.']] },
  'tale-city': { title: 'That went badly', picture: 'world-ring', text: 'You’re back at the bottom of the stairs. Wray’s going round again.', lines: [[Yale, 'I know another way up. It’s worse.']] },
  'tale-grid': { title: 'That went badly', picture: 'scene-seal', text: 'You’re behind the hotel, on fire. The guns are looking for you.', lines: [['Munoz, on the radio', 'I need ten minutes and another door.']] },
  'tale-escort': { title: 'That went badly', picture: 'world-drift', text: 'You pulled the cutter out backwards. The diplomats have been sick.', lines: [[rusk, 'I’d like it noted that I’m still volunteering.']] },
  'tale-hall': { title: 'That went badly', picture: 'scene-voices', text: 'Everybody got out. The drum hasn’t missed a beat.', lines: [[Hask, 'Cotton wool, Captain. In both ears. Then we go again.']] },
}

export const talks: Record<number, Gap> = {
  7: {
    order: ['supper', Tally, Teller, Vohn, Yale], done: { [Tally]: 'tale-form' },
    scenes: {
      supper: ({ pact }) => pact === 'lent' ? {
        lines: [[Moth, 'Somebody’s sat in Grist’s place.'], [Dutch, 'That’s the soup, love.'], [Moth, 'Well, can the soup move?']],
        replies: [
          { say: 'It’s coming back, Moth.', back: [[Moth, 'I know. I’m just keeping the place.']] },
          { say: 'It offered to go.', back: [[Teller, 'It always offers. That’s why you’re meant to say no.']] },
        ],
      } : {
        lines: [[Moth, 'So the Synths get a quarter of everything?'], [Tally, 'Yes. I have cut your bun into four.'], [Moth, 'That’s my BUN.']],
        replies: [
          { say: 'It’s cheaper than Grist.', back: [[Grist, 'I would have been free, Captain.'], [Teller, 'That’s not what it means, Grist.']] },
          { say: 'You can have mine.', back: [[Tally, 'I will need to cut that as well.']] },
        ],
      },
      [Tally]: () => ({
        lines: [[Tally, 'The Assessor remembered me. It called me “a gap in the rota”.'], [AX4, 'That is nearly warm.'], [Tally, 'I left without giving notice. It has been bothering me.']],
        replies: [
          { say: 'You can just leave, you know.', back: [[Tally, 'I do not think that I can. I have put it on the wall.']] },
          { say: 'What does the notice say?', back: [[Tally, 'I have not seen it. They keep it somewhere safe. From us.']] },
        ],
      }),
      [Teller]: ({ pact }) => pact === 'lent' ? {
        lines: [[Teller, 'Grist left me a list. “Dutch, left knee. Moth, says he is fine.”'], [Teller, '“The Captain, does not sleep. Do not tell him that I know.”']],
        replies: [
          { say: 'I sleep.', back: [[Teller, 'It says you’d say that as well.']] },
          { say: 'What does it say about you?', back: [[Teller, 'It says I should let somebody else hold the torch.']] },
        ],
      } : {
        lines: [[Teller, 'I’d have fought you, if you’d lent it.'], [Hask, 'She had a spanner. I was holding her coat.']],
        replies: [
          { say: 'I know. I saw the spanner.', back: [[Teller, 'Good. It was meant to be seen.']] },
          { say: 'It would’ve gone.', back: [[Teller, 'I know. That’s what I couldn’t stand.']] },
        ],
      },
      [Vohn]: () => ({
        lines: [[Vohn, 'I have fought that forge for nineteen years. Today it said thank you.'], [Dutch, 'What did you say back?'], [Vohn, 'I did not know the words. I saluted the door.']],
        replies: [
          { say: 'That’ll do for now.', back: [[Vohn, 'It opened. I think that is how it salutes.']] },
          { say: 'Your people next?', back: [[Vohn, 'My people are last. They shout. You will want some practice first.']] },
        ],
      }),
      [Yale]: () => ({
        lines: [[Yale, 'Where are we going next, Captain? Only somebody said Castigon.'], [Moth, 'Have you been?'], [Yale, 'I’m from there. My mum’s still there. Could we go somewhere else?']],
        replies: [
          { say: 'No. Sorry.', back: [[Yale, 'No. I didn’t think so. I’ll iron something.']] },
          { say: 'What’s she like?', back: [[Yale, 'You know Major Pell? She once made him cry about a hedge.']] },
        ],
      }),
    },
  },
  8: {
    order: ['supper', Yale, Hask, Moth, Vohn], done: { [Yale]: 'tale-mum' },
    scenes: {
      supper: ({ pact }) => ({
        lines: [[Dutch, 'The hotel’s written to us. They want their door back.'], [Moth, 'What did we say?'], pact === 'lent' ? [lentGrist, 'I can hear supper. Please leave the radio on.'] : [Grist, 'I have said that the door is happy here.']],
        replies: [
          { say: 'It’s holding the ship together.', back: [[Dutch, 'That’s what I put. They’ve sent an invoice.']] },
          { say: 'Send them a door.', back: [[Dutch, 'Which one?'], [Moth, 'Not mine!']] },
        ],
      }),
      [Yale]: () => ({
        lines: [[Yale, 'Major Pell taught me to march. He used to bring in cake on Fridays.'], [Juno, 'It got to him slowly. One favour at a time.'], [Yale, 'How would I know? If it was getting to me?']],
        replies: [
          { say: 'You walked away from a door.', back: [[Yale, 'That’s true. He never would’ve. He’d have asked who said so.']] },
          { say: 'We’d tell you.', back: [[Juno, 'At length.'], [Yale, 'My mum would tell me. She’s on level nine. It’s on the wall.']] },
        ],
      }),
      [Hask]: ({ wray }) => wray === 'cleared' ? {
        lines: [[Hask, 'You told six thousand families that it was nobody’s fault.'], [Hask, 'I have had that said to me. It is not a kindness, Captain.']],
        replies: [
          { say: 'We need her ships.', back: [[Hask, 'Yes. That is what they always needed.']] },
          { say: 'I’ll put it right after.', back: [[Hask, 'Then we had better have an after.']] },
        ],
      } : {
        lines: [[Hask, 'She signed it, and Vance signed it, and you turned off the radio.'], [Hask, 'And I fired. It takes a lot of people to do something that bad.']],
        replies: [
          { say: 'It takes a lot to undo it.', back: [[Hask, 'Then it is as well that we have made some friends.']] },
          { say: 'I could have left it on.', back: [[Hask, 'You have left it on ever since. I hear it at night.']] },
        ],
      },
      [Moth]: () => ({
        lines: [[Moth, 'An admiral called me “sir” today.'], [Teller, 'She was talking to the man behind you.'], [Moth, 'I know. I said “carry on”.']],
        replies: [
          { say: 'And did she?', back: [[Moth, 'She did! I could’ve said anything!']] },
          { say: 'Don’t do that again.', back: [[Moth, 'No, sir.'], [Teller, 'He’s been doing it all day.']] },
        ],
      }),
      [Vohn]: ({ wray }) => wray === 'cleared' ? {
        lines: [[Vohn, 'I have asked for a different bunk. That one faces her ships.'], [Dutch, 'You can have mine. It faces the boiler.']],
        replies: [
          { say: 'You could shout at me.', back: [[Vohn, 'I am. This is how I do it now. Teller says it is better for me.']] },
          { say: 'She’ll fight for your people.', back: [[Vohn, 'She had better. I have told her where the front is.']] },
        ],
      } : {
        lines: [[Vohn, 'I met her on the stairs. The admiral. We stood there for some time.'], [Dutch, 'What did she say?'], [Vohn, 'She said how many. She knew the number. Hers and mine.']],
        replies: [
          { say: 'Does that help?', back: [[Vohn, 'No. But I moved over, and she went past.']] },
          { say: 'And you didn’t hit her?', back: [[Vohn, 'It was a narrow stair.']] },
        ],
      },
    },
  },
  9: {
    order: ['supper', Vohn, Hask, Juno, Grist], done: { [Vohn]: 'tale-seal' },
    scenes: {
      supper: ({ late }) => ({
        lines: [[Dutch, 'There’s a Synth, a Krell and an admiral at the door. They all want sugar.'], [Moth, 'Is that a joke?'], [Dutch, 'It was, last month.']],
        replies: [
          { say: 'Let them all in.', back: [[Moth, 'We’ve only got nine chairs!'], [late === 'krell' ? Hask : Teller, late === 'krell' ? 'My people will stand. They are used to it, this week.' : 'Then they can take turns. It’ll be good for them.']] },
          { say: 'Who’s doing the washing up?', back: [[Dutch, 'Whoever we left until last.']] },
        ],
      }),
      [Vohn]: () => ({
        lines: [[Vohn, 'They have offered me my fleet back.'], [Moth, 'Are you going to take it?'], [Vohn, 'It comes with a cabin. The cabin has no duck.']],
        replies: [
          { say: 'You can take the duck.', back: [[Vohn, 'No. It lives here. So I have decided that I do as well.']] },
          { say: 'They’ll need somebody.', back: [[Vohn, 'They have somebody. She is younger, and she has both halves of her seal.']] },
        ],
      }),
      [Hask]: () => ({
        lines: [[Hask, 'The drum told me to fire. It used Orrun’s voice.'], [Teller, 'And you didn’t.'], [Hask, 'No. It turns out that I could always have just not.']],
        replies: [
          { say: 'That’s a hard thing to find out.', back: [[Hask, 'Yes. I am going to sit here with it for a while.']] },
          { say: 'I’d have trusted you either way.', back: [[Hask, 'That was unwise. Thank you.']] },
        ],
      }),
      [Juno]: () => ({
        lines: [[Juno, 'I’ve measured the thing that’s coming. I did it again, in case I’d slipped.'], [Sira, 'How big is it?'], [Juno, 'I’ve stopped drawing it to scale. I ran out of table.']],
        replies: [
          { say: 'Can it be hurt?', back: [[Juno, 'Everything can be hurt. That’s the one thing I’ve learned here.']] },
          { say: 'Don’t tell Moth.', back: [[Sira, 'Moth’s drawn a hat on it.']] },
        ],
      }),
      [Grist]: ({ pact }) => pact === 'lent' ? {
        lines: [[Grist, 'They asked me to stay. They had made me a room.'], [Teller, 'What was it like?'], [Grist, 'It had one chair. I asked where everybody else would sit.']],
        replies: [
          { say: 'I shouldn’t have lent you.', back: [[Grist, 'I would like to be asked, next time. I would say yes. But I would like it.']] },
          { say: 'We kept your place.', back: [[Grist, 'I saw. Somebody had put soup in it.']] },
        ],
      } : {
        lines: [[Grist, 'I have finished the ward book. There are no more pages.'], [Moth, 'You can have mine. I’ve only used it for the hat.'], [Grist, 'Thank you, Moth. I hope that I do not need it.']],
        replies: [
          { say: 'So do I.', back: [[Grist, 'I have written that on page one.']] },
          { say: 'How many, in the end?', back: [[Grist, 'All of them, Captain. That was always the number.']] },
        ],
      },
    },
  },
}

export const beats: Record<string, Beat[]> = {
  'tale-siege': [
    ['t5', clement, 'Scrub, brothers! Scrub!'],
    ['t14', 'Forge Gun Two', 'PLEASE STAND STILL. YOU ARE BEING MISTAKEN FOR SOMEBODY ELSE.'],
    ['t24', 'Captain Rusk, Plain Dealing', 'I’m not here, Captain. You haven’t seen me. Mind your left.'],
    ['one', Sira, 'One left. Then we knock.'],
  ],
  'tale-forge': [
    ['r1', Brack, 'Two lumps of black glass. One down here, one up there.'],
    ['r2', assessor, 'PLEASE DO NOT TOUCH THE REACTOR. PLEASE TOUCH ONLY THE GLASS.'],
    ['r3', caretaker, 'Oh, leave it. It was going to stop by itself quite soon.'],
    ['r4', Grist, 'The floor is ninety degrees. Please do not sit down.'],
    ['last', Brack, 'One left. Mind the floor.'],
  ],
  'tale-city': [
    ['r1', Brack, 'The key’s upstairs, and so’s Pell. Get the key.'],
    ['r2', pell, 'Do wipe your feet, Captain. Somebody has to clean this.'],
    ['r4', Yale, 'Sir? It’s Yale. You can stop now, sir.'],
    ['got', Brack, 'That’s the key. Down the stairs, everybody.'],
    ['last', Brack, 'One left. Ask them nicely.'],
  ],
  'tale-grid': [
    ['t5', 'City Gun Nine', 'WELCOME TO CASTIGON RING. PLEASE ENJOY YOUR STAY.'],
    ['t14', 'Fair Share', 'WE ARE HELPING. PLEASE CONFIRM THAT THIS IS HELPING.'],
    ['t26', wray, 'Two minutes, Captain. Don’t you dare let them scratch my hotel.'],
    ['one', Sira, 'One more! I can see her lights!'],
  ],
  'tale-escort': [
    ['t5', rusk, 'Hello! We’ve come about the peace. They’re not slowing down, are they?'],
    ['t14', Vohn, 'Old Grudge! It is Vohn! Look at me! They do not hear me.'],
    ['t26', rusk, 'I’m just going to lie on the floor for a bit.'],
    ['one', Brack, 'One left. Keep the cutter behind us.'],
  ],
  'tale-hall': [
    ['r1', Brack, 'Follow the noise. Stop the drummer.'],
    ['r2', Hask, 'It is saying my name. Keep walking.'],
    ['r3', caretaker, 'They were always going to do this, Captain. I only gave them the beat.'],
    ['r5', Vohn, 'That was my mother’s drum. Get that thing’s hands off it.'],
  ],
  'tale-shift': [
    ['r1', Brack, 'Two switches. Off and off. Don’t get built into anything.'],
    ['r2', 'The night shift', 'NEW STARTERS. WELCOME. YOU ARE LATE.'],
    ['last', Brack, 'One left. Tell it to go home.'],
  ],
  'tale-pilgrims': [
    ['t5', clement, 'We have brought more soap!'],
    ['t15', 'Fair Share', 'THEY ARE CLEANING US. MAKE THEM STOP.'],
    ['one', clement, 'I forgive you! I forgive you, but I’m very cross!'],
  ],
  'tale-form': [
    ['r1', Tally, 'It will be under N, for Notice. Or L, for Loss.'],
    ['r3', 'The records office', 'PLEASE TAKE A SEAT. THERE ARE NO SEATS.'],
    ['got', Tally, 'This is it. It is beautiful. It has a box for “other”.'],
    ['last', Brack, 'One left. Has anybody got a pen?'],
  ],
  'tale-lift': [
    ['r1', Brack, 'Lift’s upstairs. Which is where it stopped.'],
    ['r2', 'The lift', 'THIS LIFT IS OUT OF ORDER. PLEASE USE THE OTHER LIFT.'],
    ['r3', Teller, 'There’s somebody having a baby in there. I can hear it.'],
    ['got', Brack, 'That’s all of them. Slowly. Mind the mother.'],
    ['last', Brack, 'One left. Hold the door.'],
  ],
  'tale-lamps': [
    ['t5', 'City Gun Four', 'YOUR POST IS IMPORTANT TO US.'],
    ['t16', Dutch, 'Good dog. Sit. No? Right, then.'],
    ['one', Juno, 'One left. That one’s got my letter.'],
  ],
  'tale-mum': [
    ['r1', Yale, 'Level nine. Blue door. She’ll be cross about the noise.'],
    ['r2', 'A voice, through a door', 'I can hear you lot stamping! There’s people sleeping!'],
    ['got', Yale, 'Mum? It’s me. These are my, um. These are my friends.'],
    ['last', Brack, 'One left. Try not to do it on the carpet.'],
  ],
  'tale-fuel': [
    ['r1', Brack, 'Two valves. Open them both, and don’t light anything.'],
    ['r2', 'The broker', 'Captain. How lovely. Might we discuss this over the phone?'],
    ['r4', 'The broker', 'I never knew who they were. One doesn’t ask. You didn’t.'],
    ['last', Brack, 'One left. Then we send the bill.'],
  ],
  'tale-strays': [
    ['t5', Hask, 'This is Hask. The drum has stopped. You may stop as well.'],
    ['t16', 'Deaf Ear', 'WHO SAID STOP? NOBODY SAID STOP!'],
    ['one', Hask, 'One left. I think that it is listening.'],
  ],
  'tale-seal': [
    ['r1', Vohn, 'My cabin is upstairs. Do not look at their faces. I will do that.'],
    ['r3', Vohn, 'That one was my cook.'],
    ['got', Vohn, 'I have it. Now I will say goodbye to them. Keep shooting.'],
    ['last', Brack, 'One left. That one’s yours, War-Chief, if you want it.'],
  ],
}
