import { assessor, caretaker, clement, pell, rusk, wray } from './act3.ts'
import type { Mission } from './campaign.ts'
import type { Chapter, Decision, Told } from './missions.ts'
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
    gap: { name: 'The forge', title: 'The furnace deck', picture: 'controls', go: 'Take the squad down', text: 'Two glass nodes. The first sends the furnace into overdrive. The second shuts it down. Divert the heat onto their crew if you can.' },
    hard: { name: 'The price', title: 'There is a form', picture: 'theform', text: 'The Synths will fight for you. They want something for it.', plea: [Grist, 'I could be lent, Captain. I have been lent before. It is how I got the gun.'] },
  },
  8: {
    title: 'The Crumbling Ring-City', gist: 'Admiral Wray will talk. Her own city’s about to shoot her.', first: 'tale-city', second: 'tale-grid',
    council: 'Pell’s got the grid key, and Wray’s eight minutes out. How do we get in?',
    picture: 'ringwindow', plans: ['uniform', 'lift', 'stairs'],
    gap: { name: 'The guns', title: 'Two still awake', picture: 'scene-gate', go: 'Get in the way', text: 'Wray’s fleet is nearly here. Two of the city’s guns haven’t heard that it’s over.', ship: true },
  },
  9: {
    title: 'Into the Citadel-Drift', gist: 'The Krell have started attacking everybody. Even each other.', first: 'tale-escort', second: 'tale-hall',
    council: 'We’ve got a small ship full of diplomats, and a minefield. Suggestions?',
    picture: 'world-drift', plans: ['song', 'wake', 'close'],
    gap: { name: 'The War-Hall', title: 'The drum', picture: 'war-drum', go: 'Take the squad in', text: 'Whoever’s on that drum is driving them all mad. The drummer’s at the far end of the hall.', tip: 'Nobody has to beat the whole hall. <b>Stop the drummer.</b>' },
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
    gain: 'They have to be two tiles nearer to spot you', cost: 'One less field dressing', minds: [Dutch, 'My feet do hurt, love.'], after: '',
  },
  lift: {
    who: Dutch, title: 'Drop the lift', line: 'I could drop a lift on them. Lifts are easy. They want to go down.',
    gain: 'Everybody inside starts 3 health down', cost: 'Everybody hears it', minds: [Yale, 'That’s the only lift, though.'], after: '',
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
  'tale-grid': ['City Gun Nine', 'City Gun Ten', 'Night Watch'],
  'tale-escort': ['Old Grudge', 'First Cut', 'Last Word'],
}
const delivery: Friend = { name: 'Free Delivery', look: 'synth-hauler', hull: 38, pace: 1.1, why: 'Dovi’s old crew. The black ships destroyed their port.' }
const debt: Friend = { name: 'Salt Debt', look: 'krell-ironclad', hull: 36, pace: 1.05, why: 'Sarro’s people. We saved Sarro at Redline-9.', owed: 'stayed' }
// What the pacts bring. Whoever you leave until last isn't there afterwards.
const synths = { name: 'Fair Share', look: 'synth-harrower', hull: 38, pace: 1.05 } as const
const counted: Friend = { ...synths, hull: 44, pace: 1.2, why: 'The Synths. We lent them Grist, so they’re helping us.', owed: 'lent' }
const uncounted: Friend = { ...synths, why: 'The Synths. We’re paying them a quarter of what we earn.', owed: 'shared' }
// He isn't here, and you haven't seen him.
const friendly: Friend = { name: 'Plain Dealing', look: 'directorate-picket', hull: 32, pace: 1, why: 'Captain Rusk, Directorate. He’s helping us in secret.' }
const slate = { name: 'Clean Slate', look: 'directorate-cruiser', hull: 42, pace: 1.1 } as const
export const friends: Record<string, Friend[]> = {
  'tale-siege': [delivery, friendly, debt],
  'tale-grid': [delivery, counted, uncounted],
  // The cutter's last, so she stays with you unless there's nobody else.
  'tale-escort': [counted, uncounted, { ...slate, why: 'Admiral Wray. We cleared her name, so she’s come to help.', owed: 'cleared' }, { name: 'Best Manners', look: 'directorate-picket', hull: 24, pace: 0.9, why: 'Directorate. She’s here to protect Rusk’s peace cutter.' }],
}
export const storyDecks: Record<string, StoryPlan> = {
  'tale-forge': 'forge', 'tale-city': 'city', 'tale-hall': 'hall',
}

export const decisions: Record<number, Decision> = {
  7: {
    field: 'pact',
    options: {
      shared: { label: 'Give them a quarter', terms: ['800 CR now', 'Side jobs pay a quarter less from here on', 'Grist stays'], pay: 800, log: 'Gave the Synths a quarter of the takings.' },
      lent: { label: 'Lend them Grist', terms: ['800 CR now', 'Grist’s away until Mission 9', 'Their ship fights better with Grist aboard'], pay: 800, log: 'Lent Grist to the Synths.' },
    },
  },
}

const lentGrist = 'Grist, on the radio'
export const aftermath: Record<string, Told> = {
  shared: { title: 'A quarter', picture: 'theform', text: 'Nine signatures in triplicate. First time the Collective ever shook hands with deserters.',
    lines: [[Tally, 'They want to know if that quarter comes off gross or net. Typical.'], [Grist, 'You kept me on the roster, Captain. Thank you.']] },
  lent: { title: 'On loan', picture: 'borrow', text: 'Grist packed the ward book and an oil rag. Left without looking back.',
    lines: [[Grist, 'Left Teller my notes on everybody’s bad joints. Don’t skip stretches.'], [Teller, 'If those tin clerks scratch its paint, I’m boarding their flagship myself.']] },
  cleared: { title: 'Not her fault', picture: 'name-cleared', text: 'You put the lie out on every band. Pell’s in Castigon’s brig; nobody aboard’s talking.',
    lines: [[wray, 'Clean broadcast, Captain. We both know it’s filth, but it buys us cruisers.'], [Vohn, 'You lie smooth as an admiral. I’ll remember that.']] },
  forced: { title: 'Page two', picture: 'order', text: 'Wray read her old signature in silence, locked Pell up, and signed the fleet orders.',
    lines: [[wray, 'I was thirty-one. Told myself Command knew what it was burying.'], [Brack, 'Same lie I told myself at Post Forty.']] },
  synths: { title: 'Two out of three', picture: 'chart', text: 'Wray and the Krell are fuelling wing-to-wing. Nobody’s drawn a gun yet.',
    lines: [[assessor, 'DELAY LOGGED UNDER BREACH OF SCHEDULE. WE WILL CATCH UP.'], [Juno, 'They’re furious—and still crunching firing solutions for us.']] },
  humans: { title: 'Two out of three', picture: 'chart', text: 'The Synths and the Krell are fuelling side by side. Tense, silent, fast.',
    lines: [[wray, 'We’ll skim reserve tanks and burn hard behind you, Captain. Hold the line.'], [Vohn, 'Directorate’s late to every fight except the ones they shouldn’t start.']] },
  krell: { title: 'Two out of three', picture: 'chart', text: 'The Synths and Wray are topping off fuel cells side by side.',
    lines: [[Vohn, 'You put my clans last on the hose. Smart logistics, lousy blood-debt.'], [Brack, 'You can take a swing at me once we’re alive.']] },
}
export const setbacks: Record<string, Told> = {
  'tale-siege': { title: 'That went badly', picture: 'bothsides', text: 'Both sides cheered when you broke off. First thing they’ve agreed on all week.', lines: [[Sira, 'Give Munoz an hour to patch the drives. I’ll find a cleaner angle.']] },
  'tale-forge': { title: 'That went badly', picture: 'forgewindow', text: 'Squad’s back across with blistered armour. Black glass is still in the core.', lines: [[Teller, 'Second-degree burns on half of you. Drink the salts and shut up.']] },
  'tale-city': { title: 'That went badly', picture: 'ringwindow', text: 'Back in the shuttle, and the guns are still on Wray’s fleet.', lines: [[Yale, 'Two staircases. Next time we choose which one they use.']] },
  'tale-grid': { title: 'That went badly', picture: 'scene-seal', text: 'Hiding behind the ring’s lower gantry with smoke pouring off portside.', lines: [['Munoz, on the radio', 'Ten minutes to weld the manifold—don’t poke your nose out yet.']] },
  'tale-escort': { title: 'That went badly', picture: 'world-drift', text: 'Dragged the diplomatic cutter clear backwards. Hull’s scored to the ribs.', lines: [[rusk, 'Tell me when we’re going back in so I can strap down properly.']] },
  'tale-hall': { title: 'That went badly', picture: 'war-drum', text: 'Back out through the great doors with ears ringing. That drum hasn’t slowed down.', lines: [[Hask, 'Stuff wax in your comm-buds next run. Go again.']] },
}

export const beats: Record<string, Beat[]> = {
  'tale-siege': [
    ['t5', clement, 'Purge the iron-heretics! Burn the forge clean!'],
    ['t14', 'Forge Gun Two', 'UNIDENTIFIED HULL IN FIRING ARC. REMAIN STATIONARY FOR RECYCLING.'],
    ['t24', 'Captain Rusk, Plain Dealing', 'Off the books, Captain—I’m covering your port flank. Don’t put me in the log.'],
    ['near', Sira, 'There’s the door! Straight in, and don’t stop to talk!'],
  ],
  'tale-forge': [
    ['r1', Brack, 'Two black-glass nodes. One on the floor, one up on the gantry. Smash both.'],
    ['r2', assessor, 'DO NOT DAMAGE THE CORE CASING. STRIKE ONLY THE FOREIGN GROWTH.'],
    ['r3', caretaker, 'Leave the forge to cool, Captain. You’re only prolonging a noisy war.'],
    ['r4', Grist, 'Keep a hand on the diverter. We can give them a hot floor for a change.'],
    ['last', Brack, 'One hostile left. Watch the heat vents.'],
  ],
  'tale-city': [
    ['r1', Brack, 'Key’s on the top floor. Nobody knows we’re here.'],
    ['r2', pell, 'Keep those guns on Wray. Anybody on the stairs, shoot them.'],
    ['last', Brack, 'One holdout left. Clear the street.'],
  ],
  'tale-grid': [
    ['t5', 'City Gun Nine', 'DEFENCE GRID OVERRIDE ACTIVE. LOCKING TARGETS.'],
    ['t14', 'Fair Share', 'COLLECTIVE ESCORT ENGAGING. PLEASE CONFIRM FIRE SUPPORT IS ADEQUATE.'],
    ['t22', wray, 'One minute till my vanguard drops in, Captain—kill those batteries!'],
    ['near', Sira, 'Last turret! I’ve got Wray’s transponders on scope!'],
  ],
  'tale-escort': [
    ['t5', rusk, 'Peace envoy broadcasting on all bands—and they’re still arming torpedoes!'],
    ['t14', Vohn, 'Old Grudge! Stand down—this is Vohn! Damn it, they can’t hear a word.'],
    ['t26', rusk, 'Hull’s rattling like a tin can back here! Keep them off my tail!'],
    ['ward', rusk, 'There’s a hole in the dining room, Captain! It’s got stars in it!'],
    ['one', Brack, 'Last raider. Screen the cutter!'],
  ],
  'tale-hall': [
    ['r1', Brack, 'Drummer’s at the far end. Alive, please. Nobody’s seen us yet.'],
    ['r2', Hask, 'Every second beat shakes the roof. Shoot then, and nobody hears.'],
    ['r3', caretaker, 'Look how easily they march, Captain. All I ever gave them was a beat.'],
    ['r5', Vohn, 'That’s my mother’s war-drum! Rip that black thing off it!'],
  ],
  'tale-shift': [
    ['r1', Brack, 'Nobody clocks back on. Drop every one of them, and the next lot.'],
    ['r2', 'The night shift', 'SHIFT CHANGE UNSCHEDULED. INTRUDERS WILL BE WELDED INTO FRAME.'],
    ['last', Brack, 'Last drone up. Drop it and pull out.'],
  ],
  'tale-pilgrims': [
    ['t5', clement, 'Fire cleanses rust! Incendiary rails—lock on the sinners!'],
    ['t15', 'Fair Share', 'ZEALOT BURNERS SCORING OUR PLATING. REQUESTING IMMEDIATE SUPPRESSION.'],
    ['near', clement, 'You cannot sink righteousness, Captain—only delay the scouring!'],
  ],
  'tale-form': [
    ['r1', Tally, 'Discharge terminal’s upstairs. Watch the archive sentries—they don’t warn twice.'],
    ['r3', 'The records office', 'UNAUTHORISED RESIGNATION DETECTED. DEPLOYING RECOVERY TEAMS.'],
    ['got', Tally, 'Form stamped and filed. Serial cleared! Let’s get off this deck.'],
    ['last', Brack, 'One guard left. Clear the door.'],
  ],
  'tale-lift': [
    ['r1', Brack, 'Stalled car’s on the upper landing. Clear the security bots off the doors.'],
    ['r2', 'The lift', 'SHAFT SEALED UNDER MARTIAL DIRECTIVE. DO NOT FORCE DOORS.'],
    ['r3', Teller, 'Someone’s in labour in there—move faster, people!'],
    ['got', Brack, 'Doors open! Keep between them and the bots, all the way back!'],
    ['last', Brack, 'Last bot. Drop it and hold the corridor.'],
  ],
  'tale-lamps': [
    ['t5', 'City Gun Four', 'UNAUTHORISED CIVILIAN TRAFFIC DETECTED. OPENING FIRE.'],
    ['t16', Dutch, 'Rogue turret’s still running Pell’s targeting tape. Blow its power core.'],
    ['ward', 'A mail shuttle', 'We’re a post van! Stop shooting at a post van!'],
    ['one', Juno, 'Last battery. Drop it before another transport jumps in!'],
  ],
  'tale-mum': [
    ['r1', Yale, 'Level Nine, blue bulkhead door. Pell’s marines are camped right outside it.'],
    ['r2', 'A voice, through a door', 'You lot shooting in my hallway again? Keep off the landing!'],
    ['r3', Yale, 'Mum, it’s me. Keep that door shut till it goes quiet.'],
    ['last', Brack, 'One holdout left. Clear the hall!'],
  ],
  'tale-fuel': [
    ['r1', Brack, 'Two manifold valves. Crack both and vent his black-ship reserves into space.'],
    ['r2', 'The broker', 'Captain Brack? Always bad for margins when you turn up in person.'],
    ['r4', 'The broker', 'I never asked who bought the fuel—just whether their credit cleared.'],
    ['last', Brack, 'Last merc on the deck. Finish up and get back to the lock.'],
  ],
  'tale-strays': [
    ['t5', Hask, 'Hask calling all Krell hulls. The drum is dead—stand down your guns!'],
    ['t16', 'Deaf Ear', 'NO STAND-DOWN! KILL THE IRON-TRAITORS!'],
    ['near', Hask, 'She’s slowing down—hit her drives, leave the bridge intact.'],
  ],
  'tale-seal': [
    ['r1', Vohn, 'My quarters are upstairs. Don’t stare at their faces—they aren’t my crew anymore.'],
    ['r3', Vohn, 'That Husk was my helmsman. Put him down clean.'],
    ['got', Vohn, 'Got the seal. Give them a clean volley on the way out.'],
    ['last', Brack, 'One Husk left. Take the shot, War-Chief.'],
  ],
}
