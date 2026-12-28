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
    gap: { name: 'The forge', title: 'The furnace deck', picture: 'controls', go: 'Take the squad down', text: 'Two glass nodes. The first sends the furnace into overdrive. The second shuts it down. Divert the heat onto their crew if you can.' },
    hard: { name: 'The price', title: 'There is a form', picture: 'theform', text: 'The Synths will fight for you. They want something for it.', plea: [Grist, 'I could be lent, Captain. I have been lent before. It is how I got the gun.'] },
  },
  8: {
    title: 'The Crumbling Ring-City', gist: 'Admiral Wray will talk. Her own city’s about to shoot her.', first: 'tale-city', second: 'tale-grid',
    council: 'Pell’s got the grid key, and Wray’s eight minutes out. How do we get in?',
    picture: 'ringwindow', plans: ['uniform', 'lift', 'stairs'],
    gap: { name: 'The guns', title: 'Two still awake', picture: 'scene-gate', go: 'Get in the way', text: 'Wray’s fleet is nearly here. Two of the city’s guns haven’t heard that it’s over.', ship: true },
    hard: { name: 'The bargain', title: 'Page two', picture: 'order', text: 'Wray wants her name cleared. Juno’s got the page with her name on it.', plea: [Vohn, 'Six thousand of mine. Choose your words with care, Captain.'] },
  },
  9: {
    title: 'Into the Citadel-Drift', gist: 'The Krell have started attacking everybody. Even each other.', first: 'tale-escort', second: 'tale-hall',
    council: 'We’ve got a small ship full of diplomats, and a minefield. Suggestions?',
    picture: 'world-drift', plans: ['song', 'wake', 'close'],
    gap: { name: 'The War-Hall', title: 'The drum', picture: 'war-drum', go: 'Take the squad in', text: 'Whoever’s on that drum is driving them all mad. The drummer’s upstairs.', tip: 'Nobody has to beat the whole hall. <b>Stop the drummer.</b>' },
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
  'tale-pilgrims': [delivery, counted, uncounted],
  'tale-grid': [delivery, counted, uncounted],
  'tale-lamps': [delivery, counted, uncounted],
  // The cutter's last, so she stays with you unless there's nobody else.
  'tale-escort': [counted, uncounted, { ...slate, why: 'Admiral Wray. We cleared her name, so she’s come to help.', owed: 'cleared' }, { name: 'Best Manners', look: 'directorate-picket', hull: 24, pace: 0.9, why: 'Directorate. She’s here to protect Rusk’s peace cutter.' }],
  'tale-strays': [{ ...synths, why: 'The Synths. We gave them fuel first, so they’re ready.', owed: 'fuel-synths' }, { ...slate, why: 'Admiral Wray. We gave her fuel first, so she’s ready.', owed: 'fuel-humans' }, { name: 'Grave Debt', look: 'krell-dread-fortress', hull: 44, pace: 1, why: 'Vohn’s Krell. We gave them fuel first, so they’re ready.', owed: 'fuel-krell' }],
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
    gist: 'Brother Clement’s zealots are back with burn-rails.',
    ask: 'Clean Hands just jumped back in—three ships, broadcast hymns, incendiary rails hot.',
    minds: [Teller, 'Fanatics never run short of volunteers.'], gain: '',
    thanks: 'Clement swore he forgave us right as his engines went. Good riddance.',
  },
  'tale-form': {
    ...base, id: 'tale-form', title: 'Notice', location: 'Collective records office', reward: 350, who: Tally, kind: 'Tally asks', art: 'scene-ledger', personal: true,
    gist: 'Tally wants to clear its desertion flag at the records office.',
    ask: 'My serial is still listed as stolen stock. File the discharge form and their hunters drop me.',
    minds: [Moth, 'We’re shooting our way in so you can resign?'], gain: '',
    report: 'Tally stamped both sides under fire and dropped it in the slot.',
    thanks: 'Under “reason for leaving” I put “Friday”. Felt earned.',
  },
  // After Mission 8.
  'tale-lift': {
    ...base, id: 'tale-lift', title: 'Going Down', location: 'Castigon Ring', reward: 850, who: Teller, kind: 'Paid work', art: 'scene-rescue',
    gist: 'Nineteen dockers are trapped in a dead lift shaft.',
    ask: 'Nineteen civilians stuck in shaft four since the guns went off. Security bots are shooting anyone near.',
    minds: [Dutch, 'Wasn’t my charges jammed that one—I checked.'], gain: '',
    thanks: 'Nineteen trapped, twenty carried out. One of them had her baby between floors.',
  },
  'tale-lamps': {
    ...base, id: 'tale-lamps', title: 'Lights Out', location: 'Off Castigon Ring', reward: 1050, enemies: ['machine', 'machine', 'raider'], looks: ['defence-satellite', 'defence-satellite', 'directorate-picket'],
    who: Dutch, kind: 'Paid work', art: 'scene-seal',
    gist: 'Keep two rogue defence guns off the mail shuttles.',
    ask: 'Two outer turrets ignored the stand-down and just blew a mail cutter to scrap.',
    minds: [Juno, 'Half the fleet’s casualty lists were on that boat.'], gain: '',
    thanks: 'Both batteries dark. Saved the rest of the traffic lane.',
  },
  'tale-mum': {
    ...base, id: 'tale-mum', title: 'Level Nine', location: 'Castigon Ring', reward: 300, who: Yale, kind: 'Yale asks', art: 'scene-prisoners', personal: true,
    gist: 'Pell’s loyalists sealed Yale’s mother inside Level Nine.',
    ask: 'My mum’s block on Level Nine is locked down by Pell’s holdouts. They know my name.',
    minds: [Moth, 'Then we go knock before they do.'], gain: '',
    report: 'She checked every bruise on Yale’s arms before letting anyone sit down.',
    thanks: 'She stitched my corporal stripes back on upside down. Said it was more honest.',
  },
  // After Mission 9.
  'tale-fuel': {
    ...base, id: 'tale-fuel', title: 'Kind Regards', location: 'The broker’s depot', reward: 1000, who: Juno, kind: 'Paid work', art: 'after-sold',
    gist: 'Drain the fuel out of the broker’s depot.',
    ask: 'Remember the broker who wanted that black box? He’s been fuelling the black ships.',
    minds: [Hask, 'Let me take point on the breach.'], gain: '',
    thanks: 'Left his tanks venting into vacuum. Doubt he’ll be sending another invoice.',
  },
  'tale-strays': {
    ...base, id: 'tale-strays', title: 'Strays', location: 'The Citadel-Drift', reward: 1150, enemies: ['alien', 'alien', 'alien'], looks: ['krell-blood-fang', 'krell-ironclad', 'krell-blood-fang'],
    who: Hask, kind: 'Paid work', art: 'world-drift',
    gist: 'Stop a Krell ship that’s still lost in the drum. Don’t sink her.',
    ask: 'The drum stopped, but three crews haven’t snapped out of it. Bring them down clean if we can.',
    minds: [Vohn, 'Or break their drives before they butcher a transport.'], gain: '',
    thanks: 'Pulled most of their bridge crews out alive. None remembered the last three days.',
  },
  'tale-seal': {
    ...base, id: 'tale-seal', title: 'The Other Half', location: 'Wreck of the Grave Oath', reward: 300, who: Vohn, kind: 'Vohn asks', art: 'scene-frigate', personal: true,
    gist: 'Half of Vohn’s war-seal is still aboard his dead flagship.',
    ask: 'My command seal split at Anchor-Point. The other half’s in my wreck—and my dead crew are still walking.',
    minds: [Teller, 'Black glass got into the pods, didn’t it?'], gain: '',
    report: 'Vohn called out every dead crewman’s rank as we cleared the corridor.',
    thanks: 'Halves don’t line up anymore. Suits me fine.',
  },
}
export const boards: Record<number, () => string[]> = {
  7: () => ['tale-shift', 'tale-pilgrims', 'tale-form'],
  8: () => ['tale-lift', 'tale-lamps', 'tale-mum'],
  9: () => ['tale-fuel', 'tale-strays', 'tale-seal'],
}
export const tricks: Record<string, string> = {
  'tale-shift': 'Stop all of them. More come on shift as you go.',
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
  'tale-city': { title: 'That went badly', picture: 'ringwindow', text: 'Pushed back to the lower stairwell while Wray’s fleet circles out of range.', lines: [[Yale, 'There’s a service duct up the back. Tight, dark, and probably mined.']] },
  'tale-grid': { title: 'That went badly', picture: 'scene-seal', text: 'Hiding behind the ring’s lower gantry with smoke pouring off portside.', lines: [['Munoz, on the radio', 'Ten minutes to weld the manifold—don’t poke your nose out yet.']] },
  'tale-escort': { title: 'That went badly', picture: 'world-drift', text: 'Dragged the diplomatic cutter clear backwards. Hull’s scored to the ribs.', lines: [[rusk, 'Tell me when we’re going back in so I can strap down properly.']] },
  'tale-hall': { title: 'That went badly', picture: 'war-drum', text: 'Pulled out through the breach with ears ringing. That drum hasn’t slowed down.', lines: [[Hask, 'Stuff wax in your comm-buds next run. Go again.']] },
}

export const talks: Record<number, Gap> = {
  7: {
    order: ['supper', Sira, Tally, Teller, Vohn, Yale], done: { [Tally]: 'tale-form' },
    scenes: {
      supper: ({ pact }) => pact === 'lent' ? {
        lines: [[Moth, 'Move the soup pot off Grist’s bench.'], [Dutch, 'Nobody’s sitting there, kid.'], [Moth, 'Not the point. Keep it clear till it gets back.']],
        replies: [
          { say: 'Grist’ll be back before the Drift.', back: [[Moth, 'Better be. Place is too quiet without that lens staring at us.']] },
          { say: 'It volunteered, Moth.', back: [[Teller, 'Grist always volunteers. That’s why the captain’s supposed to say no.']] },
        ],
      } : {
        lines: [[Moth, 'Synths are skimming a quarter off every job now?'], [Tally, 'Twenty-five percent off side jobs. The big ones stay intact.'], [Moth, 'Cheap price if they actually shoot straight.']],
        replies: [
          { say: 'Cheaper than trading away a crewmate.', back: [[Grist, 'My transfer value was zero credits, Captain.'], [Teller, 'Not to us, tin-head.']] },
          { say: 'We’ll make it back in salvage.', back: [[Dutch, 'Always do. Long as the hull holds together.']] },
        ],
      },
      [Sira]: () => ({
        lines: [[Sira, 'Halfway’s dockhands dragged Dovi’s tug out before the hull broke.'], [Sira, 'They’re flying Free Delivery on our wing till we burn that thing out of the sky.'], [Teller, 'They’re civilians in a cargo hauler, Sira.']],
        replies: [
          { say: 'They’ve got as much right to this fight as we do.', back: [[Sira, 'Damn right. Dovi’d be swearing at them for scratching the paint.']] },
          { say: 'Tell them to stay behind our shields.', back: [[Sira, 'I told them. They switched off their radio and loaded flak.']] },
        ],
      }),
      [Tally]: () => ({
        lines: [[Tally, 'The Assessor flagged my serial as unreturned depot hardware.'], [AX4, 'Standard Collective recovery protocol. Hunter-drones follow.'], [Tally, 'I never filed my discharge slip. It’s sitting in their records block.']],
        replies: [
          { say: 'We’ll hit the office and clear your tag.', back: [[Tally, 'Pinned the coordinates on the job board. Much obliged.']] },
          { say: 'Let them send drones—we’ve scrapped worse.', back: [[Tally, 'True, though paperwork is cheaper than railgun slugs.']] },
        ],
      }),
      [Teller]: ({ pact }) => pact === 'lent' ? {
        lines: [[Teller, 'Grist left me a full injury sheet before it boarded their shuttle.'], [Teller, '“Dutch: bad left knee. Moth: hides cracked ribs. Brack: hasn’t slept since Halfway.”']],
        replies: [
          { say: 'I sleep plenty.', back: [[Teller, 'Its margin note says you’d say that too.']] },
          { say: 'What did it put down for you?', back: [[Teller, '“Carries everyone else’s dead.” Cheeky bloody toaster.']] },
        ],
      } : {
        lines: [[Teller, 'I had a wrench in my coat if you’d signed Grist over.'], [Hask, 'I was backing her play, Captain.'], [Teller, 'Nobody gets traded off this ship like spare parts.']],
        replies: [
          { say: 'Fair. I’d expect the same if it were me.', back: [[Teller, 'Good. Keep it that way.']] },
          { say: 'Grist was ready to go.', back: [[Teller, 'That’s what scared me. It still thinks it’s property.']] },
        ],
      },
      [Vohn]: () => ({
        lines: [[Vohn, 'Nineteen years I shelled that Synth forge. Today its doors opened for us.'], [Dutch, 'Felt weird docking without flak chewing the hull, eh?'], [Vohn, 'Felt wrong. Useful, though.']],
        replies: [
          { say: 'Wray’s Directorate fleet is next.', back: [[Vohn, 'Keep her off my deck till we need her guns.']] },
          { say: 'Think your clans will listen when it’s their turn?', back: [[Vohn, 'Krell only listen when the enemy’s bigger than the grudge.']] },
        ],
      }),
      [Yale]: () => ({
        lines: [[Yale, 'Juno said our next jump’s Castigon Ring.'], [Moth, 'Thought you knew the docks there?'], [Yale, 'I grew up on Level Nine. My mum still thinks I’m a loyal marine.']],
        replies: [
          { say: 'Stay on the ship if you want, Yale.', back: [[Yale, 'No chance. Pell’s down there—I know how he deploys his squads.']] },
          { say: 'We’ll keep your head down till we clear Wray’s lane.', back: [[Yale, 'Too late for quiet. Half the garrison knows my face.']] },
        ],
      }),
    },
  },
  8: {
    order: ['supper', Yale, Hask, Moth, Vohn], done: { [Yale]: 'tale-mum' },
    scenes: {
      supper: ({ pact, ledger }) => ({
        lines: [
          ledger === 'sold'
            ? [Juno, 'Wray actually thanked me for selling her that ledger on the quiet.']
            : [Juno, 'Wray’s still spitting nails over us broadcasting that ledger to the whole sector.'],
          [Moth, 'Long as her cruisers show up, she can spit all week.'],
          pact === 'lent' ? [lentGrist, 'Signal’s breaking up—keep the mess comm open till I dock.'] : [Grist, 'The hotel manager on Castigon also billed us for one stolen door.'],
        ],
        replies: [
          { say: 'Tell the hotel to take it up with the caretaker.', back: [[Dutch, 'Already sent ’em a photo of the rivets.']] },
          { say: 'Pell’s locked up, Wray’s signed on. Get some rest.', back: [[Juno, 'Pell was still smiling when the MPs dragged him in. Gives me the creeps.']] },
        ],
      }),
      [Yale]: () => ({
        lines: [[Yale, 'Major Pell ran my basic training. Never raised his voice once.'], [Juno, 'That’s how the caretaker hooks officers—one neat little favour at a time.'], [Yale, 'How do you spot it before you’re turning keys on your own people?']],
        replies: [
          { say: 'You already did, Yale. You walked off your post at Halfway.', back: [[Yale, 'Guess so. Pell would’ve waited for a signed memo.']] },
          { say: 'You’ve got a crew who’ll call you out. Now go get your mum.', back: [[Yale, 'Pinned Level Nine to the board. Ready when you are.']] },
        ],
      }),
      // Two names to tell, or not: Vance’s to the crew, and Wray’s to everybody.
      [Hask]: ({ wray, truth }) => wray === 'cleared' ? {
        lines: [[Hask, 'You told six thousand Krell families Redline-9 was bad luck.'],
          [Teller, truth === 'buried' ? 'That’s twice, Captain. Vance’s name, and now hers.' : 'You told us straight about Vance, Captain. They were owed the same.'], [Hask, 'They pulled that same whitewash after Palisade. Doesn’t heal a thing.']],
        replies: [
          { say: 'We needed her cruisers on the Citadel run, Hask.', back: [[Hask, 'Command always needs the guns. Funny how the dead never get a vote.']] },
          { say: 'When this war’s over, Page Two goes public.', back: [[Hask, 'Hold onto it, then. I’ll remind you.']] },
        ],
      } : {
        lines: [[Hask, 'Wray signed it. Vance signed it. You killed the comm at Post Forty.'],
          [Teller, truth === 'buried' ? 'We had to find out about Vance on our own. Not this time.' : 'At least you told us, Captain. Both times.'], [Hask, 'And I held the trigger at Palisade. Whole sector’s knee-deep in it.']],
        replies: [
          { say: 'Only way out is finishing what we started.', back: [[Hask, 'Good. Rather die breaking the machine than hiding from it.']] },
          { say: 'At least Wray didn’t get to bury Redline-9 too.', back: [[Hask, 'Small mercy. Vohn noticed. That counts for something.']] },
        ],
      },
      [Moth]: () => ({
        lines: [[Moth, 'Wray’s marine sergeant saluted me on the gantry today.'], [Teller, 'Thought you were an officer in that scuffed coat?'], [Moth, 'No—he saw the coyote patch. Half those kids have heard what we did at Anchor-Point.']],
        replies: [
          { say: 'Don’t let it go to your head. You’re still on point.', back: [[Moth, 'Wouldn’t trade it. Beats rotting in a raider skiff.']] },
          { say: 'Tell ’em we’re not heroes, just stubborn.', back: [[Moth, 'That’s what they like about us, Captain.']] },
        ],
      }),
      [Vohn]: ({ wray }) => wray === 'cleared' ? {
        lines: [[Vohn, 'Move my bunk away from the starboard viewport. Tired of staring at Wray’s hulls.'], [Dutch, 'Take the forward locker bay. Loud pipes, no view.']],
        replies: [
          { say: 'If you want to swing at me over clearing her, swing.', back: [[Vohn, 'Save your jaw for the Drift. She owes us blood—make sure she spends it.']] },
          { say: 'Her cruisers are covering our flank into Krell space.', back: [[Vohn, 'She’d better hold her line. My clans won’t forget that broadcast.']] },
        ],
      } : {
        lines: [[Vohn, 'Passed Wray in the airlock tube. Neither of us stepped aside for a full minute.'], [Dutch, 'Who blinked first?'], [Vohn, 'She read off the Redline dead from memory. Mine before hers. Then she moved.']],
        replies: [
          { say: 'Square between you two now?', back: [[Vohn, 'Not in ten lifetimes. Enough to share a firing line, though.']] },
          { say: 'Glad nobody pulled a sidearm in the tube.', back: [[Vohn, 'Too narrow for a proper swing anyway.']] },
        ],
      },
    },
  },
  9: {
    order: ['supper', Vohn, Hask, Juno, Grist], done: { [Vohn]: 'tale-seal' },
    scenes: {
      supper: ({ late }) => ({
        lines: [[Dutch, 'Synth cruiser off port, Directorate off starboard, Krell clans dead astern.'], [Moth, 'Six months ago all three of ’em would’ve shelled us on sight.'], [Dutch, 'Don’t get misty yet—we haven’t killed the bastard in front of us.']],
        replies: [
          { say: 'Pour whatever’s left in the stores. Earned a drink tonight.', back: [[Moth, 'Last bottle’s half engine coolant, Captain.'], [late === 'krell' ? Hask : Teller, late === 'krell' ? 'My clans are still waiting on fuel—save the toast.' : 'One round each. Keep your wits for the jump.']] },
          { say: 'Check the seals and ammo racks. We move at dawn.', back: [[Dutch, 'That’s the Brack I know. All business.']] },
        ],
      }),
      [Vohn]: () => ({
        lines: [[Vohn, 'Clan elders offered me command of the dread-fortress back.'], [Moth, 'You taking it, War-Chief?'], [Vohn, 'No. My seal’s broken. Younger captain’s holding the flagship—let her earn it.']],
        replies: [
          { say: 'Glad you’re staying on Kestrel 9.', back: [[Vohn, 'This rust-bucket broke a twenty-year trap. I’m seeing the kill through here.']] },
          { say: 'Could use you on a bigger bridge when that thing arrives.', back: [[Vohn, 'Big bridges blind you. Better to see the whites of their eyes.']] },
        ],
      }),
      [Hask]: () => ({
        lines: [[Hask, 'That war-drum didn’t just shout in my head. It used Orrun’s exact cadence.'], [Teller, 'And you held your fire.'], [Hask, 'Means I never had an excuse at Palisade. Just took the easy order.']],
        replies: [
          { say: 'You’re here now, Hask. That’s what matters.', back: [[Hask, 'Doesn’t bring them back. Keeps me sharp, though.']] },
          { say: 'I’d put you on my flank any day of the week.', back: [[Hask, 'Good. Keep your head low when I clear the lane.']] },
        ],
      }),
      [Juno]: () => ({
        lines: [[Juno, 'Ran the long-range mass scan three times. Sensor crew thought the dish was cracked.'], [Sira, 'How big is the Harvester?'], [Juno, 'Stopped plotting it to scale. It’s bigger than the whole Drift.']],
        replies: [
          { say: 'If it bleeds black glass, it can burn.', back: [[Juno, 'We cracked three of its escorts at Anchor-Point. We’ll find a seam.']] },
          { say: 'Keep the scan off the mess screens till we’re fuelled.', back: [[Sira, 'Too late. Moth already saw it—and didn’t even blink.']] },
        ],
      }),
      [Grist]: ({ pact }) => pact === 'lent' ? {
        lines: [[Grist, 'The Collective offered me a clean repair berth and a full archive unit.'], [Teller, 'Why’d you turn it down?'], [Grist, 'Only had one chair in the room. Nobody there to argue over the soup.']],
        replies: [
          { say: 'Shouldn’t have loaned you out without asking, Grist.', back: [[Grist, 'Ask me next time, Captain. I’ll probably still say yes—just ask.']] },
          { say: 'Moth kept your bench clear the whole time.', back: [[Grist, 'I noticed. Left my oil rag right where I put it.']] },
        ],
      } : {
        lines: [[Grist, 'Last blank page of the ward book is full.'], [Moth, 'Take my scratch pad—hardly used it.'], [Grist, 'Thank you, Moth. Let’s try not to fill this one too fast.']],
        replies: [
          { say: 'Nobody on this deck goes in that book if I can help it.', back: [[Grist, 'Hold to that, Captain.']] },
          { say: 'How many names did you end up with?', back: [[Grist, 'Too many to read before the jump. Enough to keep fighting for.']] },
        ],
      },
    },
  },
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
    ['r1', Brack, 'Grid key’s upstairs with Pell. Breach clean and snatch it.'],
    ['r2', pell, 'Deserters tracking mud through Castigon control. Shoot them on the stairs.'],
    ['r4', Yale, 'Major! It’s Yale—stand your squad down before Wray’s cruisers eat it!'],
    ['got', Brack, 'Got the key! Back down the stairs, double time!'],
    ['last', Brack, 'One holdout left. Clear the exit.'],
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
    ['r1', Brack, 'Push through the hall! Get that drummer on the floor, and get them out alive!'],
    ['r2', Hask, 'Drum’s hammering my skull. Eyes on your sights—keep moving.'],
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
