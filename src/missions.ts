import { shot } from './cinematics.ts'
import { helm } from './dovi.ts'
import { wordOnTheLanes } from './standing.ts'
import { civilianScreen } from './responders.ts'
import { sceneAlt } from './sceneArt.ts'
import type { Mission } from './campaign.ts'
import type { Line, Scene } from './mess.ts'
import type { StoryPlan } from './operations.ts'
import { cuts, drawn, focus, note, pane, say, scene, wire, type Beat } from './pages.ts'
import type { Job, Plan, Tale } from './tale.ts'
import type { Friend } from './wing.ts'
import * as act2 from './act2.ts'
import * as act3 from './act3.ts'
import * as later from './missions456.ts'
import * as third from './missions789.ts'
import * as fourth from './missions1012.ts'
import * as act4 from './act4.ts'

// Everything that's written for Missions 2 and 3: the comics, the councils, the
// fights, the pages after them, and the jobs and conversations in the gaps.
// Missions 4 to 6 are in missions456.ts, 7 to 9 in missions789.ts,
// and 10 to 12 in missions1012.ts. They join the lists here.
// What it all does is in tale.ts. How it's laid out is in aboard.ts.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Juno = 9, Moth = 10

// Each mission runs the same way: a council, a fight, another fight, then home.
// Some of them stop for a decision on the way.
export type Chapter = {
  title: string
  // The line under it on the wall.
  gist: string
  first: string
  second: string
  // What the council's told, and whose ideas it hears.
  council: string
  picture: string
  plans: string[]
  // The page between the two fights.
  gap: { name: string; title: string; picture: string; text: string; go: string; tip?: string; ship?: boolean }
  // There's something to decide between the two fights, not after them.
  early?: boolean
  hard?: { name: string; title: string; picture: string; text: string; plea: Line }
}
export const chapters: Record<number, Chapter> = {
  1: {
    title: 'The Dead-Zone Contract', gist: '', first: 'tale-ambush', second: 'tale-hull',
    council: 'Scavengers got there first. There’s two of them. How do we do this?',
    picture: 'dead-convoy', plans: ['cold', 'drum', 'plain'],
    gap: { name: 'The wreck', title: 'The flagship', picture: 'flagship', go: 'Take the squad across', text: 'The black box is in the front half, over the gap and up the stairs. In, box, out. Don’t lick anything.', tip: 'Gravity goes every second round. Everybody moves <b>2 further</b>, loses <b>15 aim</b>, and can <b>jump the gap</b>.' },
  },
  2: {
    title: 'Aftermath at Redline-9', gist: 'Somebody’s calling on an old Directorate code.', first: 'tale-field', second: 'tale-prow',
    council: 'The beacon’s in half a frigate. There are two Krell ships picking over it.',
    picture: 'minefield', plans: ['greet', 'mines', 'move'],
    gap: { name: 'The frigate', title: 'Half a frigate', picture: 'scene-frigate', go: 'Take the squad across', text: 'The beacon’s behind a bolted door, up in the bow. The Krell are already inside.', tip: 'Get to the door and somebody inside starts on the bolts. <b>The first one wakes everybody up.</b>' },
    hard: { name: 'Ninety seconds', title: 'Ninety seconds', picture: 'scene-rescue', text: 'You’ve got the slate. There’s a door, and nine people behind it.', plea: [Teller, 'I can hear them knocking, Captain.'] },
  },
  3: {
    title: 'Quiet on the Ridge', gist: 'There’s one place on Vance’s slate. Post Forty.', first: 'tale-post', second: 'tale-chase',
    council: 'Listening Post 40’s on a ridge, in the snow. The lights are on, and nobody’s answering.',
    picture: 'scene-signal', plans: ['bag', 'knock', 'look'],
    gap: { name: 'The dark', title: 'Something out there', picture: 'scene-scout', go: 'Run for it', text: 'It’s sitting between you and the way home.', ship: true, tip: 'Nothing you’ve got will hurt it. Keep the ship alive until the <b>pulsar countdown</b> ends.' },
  },
  ...later.chapters,
  ...third.chapters,
  ...fourth.chapters,
}
export const last = 12

// Keep private conversations out of the reel if a speaker is in captivity.
const offDuty = (beats: Beat[]) => (t: Tale) => beats.filter(b =>
  !('cast' in b) || b.cast.every(id => typeof id !== 'number' || (!t.lost.includes(id) && t.watch?.prisoner !== id)))

export const comics: Record<string, { mission: number; step: string; button: string; beats: Beat[] | ((t: Tale) => Beat[]) }> = {
  closingTime: {
    mission: 1, step: 'home', button: 'Back to the ship',
    beats: offDuty([
      { illustration: 'halfway-tab', cast: ['Nell, Halfway bar', 0], lines: [
        ['Nell, Halfway bar', 'Kit made a little Kestrel. It’s hanging over the bar.'],
        [0, 'Put it on the Coyotes’ tab, Nell.'],
        ['Nell, Halfway bar', 'The who?'],
        [0, 'Mine, then.'],
      ] },
      { illustration: 'range-lesson', cast: [1, 10], lines: [
        [1, 'Aim for the shoulder.'], [10, 'That what you did with me?'], [1, 'I was aiming for the rifle.'],
      ] },
    ]),
  },
  redline: {
    mission: 2, step: 'table', button: 'Call the council',
    beats: [
      { illustration: 'hot-galley', cast: [9, 4], lines: [
        [9, 'That freighter’s asking us not to leave.'], [4, 'Put them through.'],
        [9, 'That’s my voice, Sira.'],
      ] },
      ...drawn([
        focus('82% 50%', pane('debris', 'Half a frigate drifts in a field of wreckage. One red light blinks on it.', cuts.bigLeft[0],
          note(38, 41, 180, 'Redline-9.'),
          note(38, 91, 260, 'Four days after.'),
          note(38, 141, 330, 'Directorate against Krell. Ten thousand dead.'))),
        pane('graves', sceneAlt('graves'), cuts.bigLeft[1],
          say(1347, 37, 215, 'I can’t tell who won.', [1250, 245]),
          say(1157, 353, 330, 'I can. Nobody came back for them.', [1134, 171])),
        pane('deskbrack', 'Juno looks round from her radio. Brack stands frozen in the doorway behind her.', cuts.bigLeft[2],
          say(971, 474, 350, 'There’s a beacon under all this. It’s an old Directorate code.', [1205, 580]),
          say(971, 750, 270, 'Brack, have you ever seen this one?'),
          say(1107, 816, 110, 'Brack?')),
      ]),
    ],
  },
  vance: {
    mission: 2, step: 'offer', button: 'Ninety seconds',
    beats: [
      scene('vance', 'Vance lies pinned in his captain’s chair, holding a slate. Brack kneels beside him.',
        { at: [60, 800], width: 300, text: 'Commander Vance', kind: 'label' },
        say(60, 45, 620, 'Brack? Who the hell sent you back?', [530, 335]),
        say(1150, 60, 400, 'Nobody, sir. I came anyway.', [1050, 330])),
      ...drawn([
        pane('scrap', 'Vance’s face, close, with a crooked smile.', cuts.zagzig[0],
          say(425, 37, 206, 'Kestrel 9… I signed the order to scrap her myself.', [444, 289])),
        focus('50% 30%', pane('fire', 'Virilon Beta. A grey-haired Vance drags a wounded soldier out of a burning corridor.', cuts.zagzig[1],
          note(677, 37, 390, 'I got you out of that fire. I thought I’d got you out of the war.'))),
        focus('50% 20%', pane('watchers', 'Brack kneels by the chair on the ruined bridge. Teller and Grist wait in the doorway.', cuts.zagzig[2],
          say(350, 474, 420, 'It’s too late for me now, Brack, but there’s something I need you to do…', [304, 726]))),
        pane('handover', 'Vance holds a glowing slate out to Brack.', cuts.zagzig[3],
          say(1207, 474, 300, 'This war… it isn’t a stalemate and it isn’t an accident.', [1196, 560])),
      ]),
      ...drawn([
        pane('slate', 'Brack stares at the slate. There’s a long black shape on it.', cuts.bigLeft[0],
          say(40, 43, 500, 'There’s another player behind everything. It’s all here…')),
        pane('promise', 'Vance pulls Brack close by the collar.', cuts.bigLeft[1],
          say(1147, 35, 400, 'Find out who or what this is, and end this war. Promise me…', [1268, 148]),
          say(977, 363, 120, 'I will.', [1155, 281])),
        pane('slack', 'Vance’s hand goes slack in Brack’s.', cuts.bigLeft[2],
          say(1077, 474, 380, 'You always were a good lad, even then.')),
      ]),
      scene('redline', 'Grist and Teller at a sealed door on a burning ship. There’s a hand on the glass.',
        wire(50, 45, 440, 'That reactor’s got ninety seconds!'),
        say(560, 45, 480, 'There are nine people behind this door, including Krell.', [600, 270]),
        say(1090, 130, 430, 'Brack! What do we do!', [1290, 320])),
    ],
  },
  forty: {
    mission: 3, step: 'table', button: 'Call the council',
    beats: [
      shot('outposts', { seconds: 4, score: '' }, 'Three outposts. One Directorate, one Krell, one Synth.', 'Nobody home.'),
      shot('post40', { seconds: 3, score: '', overlay: 'dust' }, 'Listening Post 40'),
      shot('forty-lights', { seconds: 3.6, score: '', cue: ['radio', 0.22, 0.88] }, '“They’ve put the lights on for us.”'),
      shot('forty-chair', { seconds: 3, score: '', cue: ['step', 0.28, 0.8] }),
      shot('forty-cup', { seconds: 5.5, score: '', overlay: 'signal' }, 'Last outgoing call  ·  11 years ago', '“Picket Three, we’ve got a little girl here. She’s…”'),
      shot('radio', { seconds: 4.5, score: '' }, '“Six on Tuesday.”', '“Brack, how did you know that?”'),
      shot('picket', { seconds: 5, score: '', overlay: 'signal', cue: ['radio', 0.3, 1] }, 'Eleven years earlier  ·  Picket Three', '“…six on Tuesday. Can you hear me?”'),
      shot('forty-switch', { seconds: 4.3, score: '', overlay: 'cut', cue: ['click', 0.4, 0.8] }, '“Orders, Brack. Switch it off.”'),
      shot('forty-chair', { seconds: 2.4, score: '', overlay: 'dark' }),
      shot('underice', { seconds: 4, score: '' }, '“Whose orders?”', '“There wasn’t a name on it.”'),
    ],
  },
  tape: {
    mission: 3, step: 'breach', button: 'Back to the ship',
    beats: [
      scene('glass', sceneAlt('glass'),
        say(60, 60, 440, 'That’s three people.', [225, 482]),
        say(60, 700, 480, 'It’s this black glass. It’s grown right through them.'),
        say(700, 45, 560, 'It is one now. I do not know how to count it.', [1520, 350])),
      focus('50% 20%', scene('tape', sceneAlt('tape'),
        wire(50, 643, 640, 'Whenever one side starts to win, something stops it. Every time.'),
        wire(50, 753, 520, 'We’ve checked. Is anybody getting this?'))),
      scene('nostars', 'Sira and Brack look out at a long black shape with no stars in it.',
        say(140, 75, 500, 'There’s something out there. I can’t see it.', [455, 400]),
        say(640, 400, 400, 'I can see what it’s in front of.', [560, 515])),
    ],
  },
  offWatch: {
    mission: 3, step: 'home', button: 'Back to the ship',
    beats: offDuty([
      { picture: 'home-repairs', caption: [] },
      { illustration: 'pulse-check', cast: [3, 'Munoz'], lines: [
        ['Munoz', 'Grist, what are you doing?'],
        [3, 'You said something in here was skipping a beat.'], ['Munoz', 'I meant the pump.'],
      ] },
      { picture: 'black-rim', caption: [] },
    ]),
  },
  mending: {
    mission: 5, step: 'home', button: 'Back to the ship',
    beats: offDuty([
      { illustration: 'mended-sleeve', cast: [6, 10], lines: [
        [10, 'You’ve sewn my sleeve to my shirt.'], [6, 'Then you’ll bring both back.'],
      ] },
      { illustration: 'traffic-joke', cast: [4, 9], lines: [
        [4, 'Do your Halfway traffic voice.'], [9, 'Kestrel 9, you are cleared to land. Once.'],
        [4, 'That’s Nell.'],
      ] },
    ]),
  },
  // Act 2. The panels and the words are in act2.ts.
  halfway: { mission: 4, step: 'table', button: 'Call the council', beats: t => [...act2.firstDock(wordOnTheLanes(t)?.source), ...act2.halfway, ...act2.lockdown] },
  signed: { mission: 4, step: 'offer', button: 'Tell them something', beats: act2.signed },
  convoy: { mission: 5, step: 'table', button: 'Call the council', beats: (t) => act2.convoy(t.truth || 'truth') },
  ledger: { mission: 5, step: 'offer', button: 'Decide', beats: act2.ledger },
  anchor: { mission: 6, step: 'table', button: 'Call the council', beats: (t) => act2.anchor(t.ledger || 'leaked') },
  arrival: { mission: 6, step: 'breach', button: 'Back to the ship', beats: act2.arrival },
  cost: { mission: 6, step: 'home', button: 'To the mess', beats: act2.costOf },
  // Act 3, in act3.ts.
  forge: { mission: 7, step: 'table', button: 'Call the council', beats: (t) => [...act3.forge, ...helm(t)] },
  furnace: { mission: 7, step: 'breach', button: 'Down to the furnace', beats: act3.furnace },
  price: { mission: 7, step: 'offer', button: 'Decide', beats: act3.price },
  ringcity: { mission: 8, step: 'table', button: 'Call the council', beats: t => {
    const word = wordOnTheLanes(t)
    if (!word) return act3.ringcity
    return [act3.ringcity[0], { illustration: 'room-radio', cast: ['Castigon Control', 0], lines: [
      ['Castigon Control', 'Coyotes, take berth one.'],
      [0, 'That’s the admiral’s berth.'],
      ['Castigon Control', 'I know. We’ve been talking to ' + word.source + '.'],
    ] }, ...act3.ringcity.slice(1)]
  } },
  gridkey: { mission: 8, step: 'breach', button: 'Back to the ship', beats: act3.gridkey },
  bargain: { mission: 8, step: 'offer', button: 'Decide', beats: act3.bargain },
  drift: { mission: 9, step: 'table', button: 'Call the council', beats: (t) => act3.drift(t.pact || 'shared') },
  warhall: { mission: 9, step: 'breach', button: 'Go in', beats: t => [...act3.thirdRecon(t), ...act3.warhall] },
  weaklink: { mission: 9, step: 'offer', button: 'Decide', beats: act3.weaklink },
  // Act 4, in act4.ts.
  dampening: { mission: 10, step: 'table', button: 'Call the council', beats: act4.dampening },
  relay: { mission: 10, step: 'breach', button: 'Down to the moonlet', beats: act4.relay },
  quiet: { mission: 10, step: 'home', button: 'To the mess', beats: act4.quietNight },
  muster: { mission: 11, step: 'table', button: 'Call the council', beats: (t) => act4.assembly(t.late || 'humans', civilianScreen(t)) },
  pods: { mission: 11, step: 'offer', button: 'Decide', beats: act4.pods },
  aground: { mission: 11, step: 'home', button: 'To the mess', beats: act4.aground },
  inside: { mission: 12, step: 'table', button: 'Call the council', beats: act4.inside },
  voices: { mission: 12, step: 'offer', button: 'Decide', beats: (t) => act4.voices(t) },
  end: { mission: 12, step: 'home', button: 'The end', beats: act4.ending },
}

export const councils: Record<string, Plan> = {
  ...later.councils,
  ...third.councils,
  ...fourth.councils,
  greet: {
    who: Hask, title: 'Say hello first',
    line: 'They are Krell. I will greet them in the old form. They have to answer it.',
    gain: 'Enemy guns start 10 seconds late', cost: 'Your missiles load late',
    minds: [Dutch, 'And if they weren’t brought up properly?'],
    after: 'The old form takes four minutes. Both ships say all of it.',
  },
  mines: {
    who: Dutch, title: 'Wake the mines',
    line: 'Half the mines out there are mine. I could wake a few up.',
    gain: 'Both ships start with no shields', cost: '15 hull off yours',
    minds: [Sira, 'I’m flying through those. I’d like that noted.'],
    after: 'Dutch says good morning to each of them by number.',
  },
  move: {
    who: Brack, title: 'Straight through',
    line: 'They’re robbing the dead. Go and move them.',
    gain: 'Nothing', cost: 'Nothing',
    minds: [Juno, 'That’s the same plan as last time, Captain.'],
    after: 'It is the same plan as last time.',
  },
  bag: {
    who: Teller, title: 'Take the big bag',
    line: 'Somebody might still be alive down there. We take the big bag.',
    gain: '2 more field dressings', cost: 'Everybody moves 1 slower',
    minds: [Dutch, 'It’s a very big bag, love.'],
    after: 'It takes two of them to get it down the ramp.',
  },
  knock: {
    who: Dutch, title: 'Knock',
    line: 'I’ll knock. It’s about four pounds of knock.',
    gain: 'Everything inside starts 3 health down', cost: 'The rest wake up a round early',
    minds: [Hask, 'Everything on that ridge will hear it.'],
    after: 'The door goes in. It’s a long time before it lands.',
  },
  look: {
    who: Brack, title: 'Just look',
    line: 'Up the ridge, look round, back down. Nobody touches the tea.',
    gain: 'Nothing', cost: 'Nothing',
    minds: [Moth, 'I’ve already touched the tea.'],
    after: 'It was still warm.',
  },
}

const base = { port: 0, story: 0, enemies: [] as Mission['enemies'], reward: 0, briefing: '', report: '' }
export const storyFights: Record<string, Mission> = {
  ...later.storyFights,
  ...third.storyFights,
  ...fourth.storyFights,
  'tale-field': { ...base, id: 'tale-field', story: 1, title: 'Aftermath at Redline-9', location: 'Redline-9', enemies: ['alien', 'alien'], looks: ['krell-ironclad', 'krell-blood-fang'] },
  'tale-prow': { ...base, id: 'tale-prow', story: 1, title: 'Aftermath at Redline-9', location: 'A split frigate' },
  'tale-post': { ...base, id: 'tale-post', story: 1, title: 'Quiet on the Ridge', location: 'Listening Post 40' },
  'tale-chase': { ...base, id: 'tale-chase', story: 1, title: 'Quiet on the Ridge', location: 'The pulsar', enemies: ['alien'], looks: ['architect-scout'], reward: 700 },
}
export const shipNames: Record<string, string[]> = {
  ...later.shipNames,
  ...third.shipNames,
  ...fourth.shipNames,
  'tale-field': ['Carrion Right', 'Seconds'],
  'tale-chase': ['No name on it'],
  'tale-safe': ['Due Process', 'Fair Warning', 'Small Print'],
  'tale-claim': ['Old Grievance', 'New Grievance'],
  'tale-water': ['Last Reminder', 'Arrears', 'Interest'],
}
// Who turns up on your side, if you've made any friends out there.
export const friends: Record<string, Friend[]> = {
  ...later.friends,
  ...third.friends,
  ...fourth.friends,
  'tale-toll': [{ name: 'Free Delivery', look: 'synth-hauler', hull: 28, pace: 0.95, why: 'Sira’s cousin. The raiders are charging his tugs.' }],
  'tale-safe': [{ name: 'Salt Debt', look: 'krell-ironclad', hull: 28, pace: 1, why: 'Sarro’s people. They’ve come to take Sarro home.' }],
  'tale-water': [{ name: 'Free Delivery', look: 'synth-hauler', hull: 32, pace: 1.05, why: 'Sira’s cousin. They’ve taken his port’s water.' }],
}
export const storyDecks: Record<string, StoryPlan> = {
  ...later.storyDecks,
  ...third.storyDecks,
  ...fourth.storyDecks,
  'tale-prow': 'prow', 'tale-post': 'post', 'tale-letters': 'letters', 'tale-vow': 'vow', 'tale-ring': 'ring', 'tale-hush': 'hush', 'tale-kit': 'kit',
}
// How long you have to stay alive in front of something you can't hurt.
export const pulsar = 80

export const moreJobs: Record<string, Job> = {
  ...later.moreJobs,
  ...third.moreJobs,
  ...fourth.moreJobs,
  // After Mission 2.
  'tale-letters': {
    ...base, id: 'tale-letters', title: 'Dead Letters', location: 'Mail ship, adrift', reward: 450, who: Juno, kind: 'Paid work', art: 'scene-ledger',
    gist: 'Fetch eleven years of post off a dead mail ship.',
    ask: 'There’s a mail ship adrift. Eleven years of post. Halfway pays by the sack.',
    briefing: 'Three sacks. Pick them up in any order.',
    minds: [Hask, 'Nobody has written to me there. I am only saying so now.'], gain: 'Money.',
    report: 'Halfway’s post office has one window. It’s never had a queue before.',
    thanks: 'One of them’s for you, Captain. It’s a library fine.',
  },
  'tale-safe': {
    ...base, id: 'tale-safe', title: 'Safe Conduct', location: 'The Redline picket', reward: 650, enemies: ['raider', 'raider', 'raider'], looks: ['directorate-picket', 'directorate-picket', 'directorate-picket'],
    who: Hask, kind: 'Because you stayed', art: 'scene-prisoners',
    gist: 'Get Sarro home, past three Directorate pickets.',
    ask: 'Sarro would like to go home. Three Directorate ships would prefer otherwise.',
    briefing: 'Three picket ships, sitting across the way to Krell space.',
    minds: [Dutch, 'We’re a ferry now, are we?'], gain: 'Money.',
    report: 'Sarro’s people were waiting. They paid in Krell coin, and it’s very heavy.',
    thanks: 'Sarro asked me to come home as well. I said that I was busy.',
  },
  'tale-claim': {
    ...base, id: 'tale-claim', title: 'Finders, Keepers', location: 'Off Redline-9', reward: 500, enemies: ['alien', 'raider'], looks: ['krell-blood-fang', undefined],
    who: Dutch, kind: 'Paid work', art: 'scene-prize',
    gist: 'A Krell picker wants your salvage. He’s brought a friend.',
    ask: 'Two pickers say that salvage was theirs. They’ve come to collect it.',
    briefing: 'Two pickers. One Krell, one not particular.',
    minds: [Teller, 'They’re not the ones we left there, Dutch.'], gain: 'Money.',
    report: 'There was a third share in their hold. Nobody’s come to collect that one.',
    thanks: 'It was theirs, to be fair. It isn’t now.',
  },
  'tale-vow': {
    ...base, id: 'tale-vow', title: 'The Order at Palisade', location: 'A yard on the Krell side', reward: 250, who: Hask, kind: 'Hask asks', art: 'scene-sanctuary', personal: true,
    gist: 'Find the officer who gave Hask an order.',
    ask: 'I shot who I was told to at Palisade. I have found the officer who told me.',
    briefing: 'Orrun’s upstairs. Hask can walk in at the front. The rest of us can’t.',
    minds: [Teller, 'Are we going there to talk?'], gain: 'Hask’s story, and what’s in the flag.',
    report: 'It’s done. Nobody said much on the way back.',
    thanks: 'He did not know my face.',
  },
  'tale-ring': {
    ...base, id: 'tale-ring', title: 'Second Place', location: 'A regimental ring', reward: 250, who: Ossa, joins: Ossa, kind: 'Ossa asks', art: 'scene-bounty',
    gist: 'Ossa offers his sword if you defeat his regiment’s champion.',
    briefing: 'Hurt him until he kneels, then cuff him. The bout ends after round eight.',
    ask: 'He is telling people that he beat me. I am not allowed in the ring. You are.',
    minds: [Dutch, 'Did he beat you, love?'], gain: '',
    thanks: 'He now says that he did not beat me. May I have a locker?',
  },
  // After Mission 3.
  'tale-hush': {
    ...base, id: 'tale-hush', title: 'Say It Again', location: 'Synth relay mast', reward: 600, who: AX4, joins: AX4, kind: 'Paid work', art: 'scene-relay',
    gist: 'Turn off a Synth mast that keeps saying your name.',
    ask: 'A Synth mast is transmitting our name. Nobody ordered it to. I would like it off.',
    briefing: 'Two relays, one on each deck. Then stay alive for two rounds.',
    minds: [Moth, 'What’s it saying about us?'], gain: 'Money. The Synths want it off as well.',
    report: 'It said “Kestrel 9” once more after the power went.',
    thanks: 'It knew every name on our watch bill. I’ll take a rifle next time.',
  },
  'tale-water': {
    ...base, id: 'tale-water', title: 'The Water Run', location: 'The Halfway lane', reward: 750, enemies: ['machine', 'raider', 'raider'], looks: ['synth-harrower', 'synth-salvager', 'synth-salvager'],
    who: Sira, kind: 'Paid work', art: 'scene-seal',
    gist: 'Get Halfway’s water back off three Synth bailiffs.',
    ask: 'Three Synths have impounded Halfway’s water. My cousin’s port, Captain. All of it.',
    briefing: 'Three Synth ships, and a water hauler behind them.',
    minds: [Grist, 'People can last for three days without water. It is day two.'], gain: 'The best money on the wall.',
    report: 'Halfway got its water back. They let the children turn the taps on.',
    thanks: 'My cousin’s named the tank after you. It leaks.',
  },
  'tale-kit': {
    ...base, id: 'tale-kit', title: 'His Last Patient', location: 'Aid post, abandoned', reward: 200, who: Teller, kind: 'Teller asks', art: 'scene-rescue', personal: true,
    gist: 'Fetch a cold box from his brother’s aid post.',
    ask: 'My brother put his last patient in a cold box, and never got back to it.',
    briefing: 'Carry the box back to the green airlock.',
    minds: [Dutch, 'That’s six years in a box, love.'], gain: 'Teller’s story, and his brother’s kit.',
    report: 'The box was still cold. He sat up with it all night.',
    thanks: 'He’s alive. He asked for my brother by name. So I opened the kit.',
  },
}
// What's on the wall in each gap. One for the squad, one for the ship, and one that's somebody's own.
export const boards: Record<number, (choice: string) => string[]> = {
  2: (choice) => ['tale-letters', choice === 'stayed' ? 'tale-safe' : 'tale-claim', 'tale-vow', 'tale-ring'],
  3: () => ['tale-hush', 'tale-water', 'tale-kit'],
  ...later.boards,
  ...third.boards,
  ...fourth.boards,
}

// The page after something that isn't on the wall. One picture, a line, and somebody on it.
export type Told = { title: string; picture: string; text: string; lines: Line[] }
export const aftermath: Record<string, Told> = {
  ...later.aftermath,
  ...third.aftermath,
  ...fourth.aftermath,
  stayed: { title: 'Nine', picture: 'nine-out', text: 'All nine of them got out. The frigate went up behind you.',
    lines: [[Teller, 'Nine. I’ve counted them twice. It’s a good number.'], [Hask, 'One of them is Krell. Sarro bet Vance ten credits that you would not stay.']] },
  left: { title: 'Clear', picture: 'scene-line', text: 'You were away with ten seconds to spare.',
    lines: [[Grist, 'I have written nine in the book. I do not have their names.'], [Brack, 'We got what he died for.']] },
  'tale-chase': { title: 'Blind', picture: 'scene-line', text: 'It went straight past you, looking for you. Halfway bought the post’s old code books.',
    lines: [[Sira, 'I’m going to go and sit down somewhere without windows.'], [Juno, 'It called itself a caretaker. So who’s it looking after?']] },
}
export const setbacks: Record<string, Told> = {
  ...later.setbacks,
  ...third.setbacks,
  ...fourth.setbacks,
  'tale-field': { title: 'That went badly', picture: 'minefield', text: 'Munoz put the fires out behind a dead cruiser. They’re still there.', lines: [[Sira, 'I’ve found all the mines, anyway.']] },
  'tale-prow': { title: 'That went badly', picture: 'scene-frigate', text: 'Everybody got back. The beacon’s still going.', lines: [[Brack, 'Somebody’s still pressing that button. We’re going back.']] },
  'tale-post': { title: 'That went badly', picture: 'scene-signal', text: 'Everybody’s aboard. Nothing followed you up the ramp.', lines: [[Teller, 'They don’t bleed. I looked. I wish I hadn’t.']] },
  'tale-chase': { title: 'That went badly', picture: 'scene-scout', text: 'Sira hid you in the pulsar’s shadow. It’s still out there.', lines: [[Sira, 'It isn’t looking for us. It’s waiting for us.']] },
}
// The decision a mission stops for: which part of the story remembers it, and the two ways it can go.
export type Decision = { field: 'choice' | 'truth' | 'ledger' | 'pact' | 'wray' | 'late' | 'pods' | 'heart'; options: Record<string, { label: string; terms: string[]; pay: number; log: string }> }
export const decisions: Record<number, Decision> = {
  2: {
    field: 'choice',
    options: {
      stayed: { label: 'Get that door open', terms: ['Nine people live', '600 CR', '50 off the hull'], pay: 600, log: 'Went back for nine people.' },
      left: { label: 'Take the slate and go', terms: ['1,000 CR of salvage', 'Not a scratch', 'Nine people don’t live'], pay: 1000, log: 'Took the slate and left.' },
    },
  },
  ...later.decisions,
  ...third.decisions,
  ...fourth.decisions,
}

// Only these choices have an unambiguous illustration. Rescue totals vary,
// so Redline keeps its separate check against the number who got out.
const illustratedDecisions = new Set(['buried', 'leaked', 'sold', 'cleared', 'covered', 'pushed'])
export function decisionArt(id: string) {
  if (illustratedDecisions.has(id)) return aftermath[id].picture
}

// What gets said in the mess in each gap, in the order they'll say it.
export type Gap = { order: (string | number)[]; done: Record<number, string>; scenes: Record<string, (t: Tale) => Scene> }
export const talks: Record<number, Gap> = {
  ...later.talks,
  ...third.talks,
  ...fourth.talks,
  2: {
    order: ['supper', Juno, Ossa, Dutch, Hask], done: { [Hask]: 'tale-vow', [Ossa]: 'tale-ring' },
    scenes: {
      supper: ({ choice, watch }) => choice === 'stayed' ? {
        lines: [[Moth, watch?.rescued&&watch.rescued<9?'There are '+watch.rescued+' more for supper.':'There’s nine more for supper. We’ve run out of chairs.'], [Dutch, 'Sit on the floor, love. It’s good for you.'], [Hask, 'Sarro has asked who is in charge of the salt.']],
        replies: [
          { say: 'They can have my chair.', back: [[Moth, 'It’s got tape on it.']] },
          { say: 'They’re off at Halfway.', back: [[Teller, 'Some of them can’t walk yet, Captain.']] },
        ],
      } : {
        lines: [[Moth, 'Nobody’s talking. Did I do something?'], [Teller, 'It wasn’t you, Moth.'], [Grist, 'I have put out nine extra cups.']],
        replies: [
          { say: 'I made the call. It’s on me.', back: [[Teller, 'Yes. It is.']] },
          { say: 'We’d have lost the ship.', back: [[Dutch, 'Maybe. We’ll never know now, will we?']] },
        ],
      },
      [Juno]: () => ({
        lines: [[Juno, 'Vance locked the slate. It’s a very good lock.'], [AX4, 'I could open it. It would take nineteen years.'], [Juno, 'I can read one line. It’s a place. Post Forty.']],
        replies: [
          { say: 'Say that again.', back: [[Juno, 'Post Forty. Captain? You’ve gone a funny colour.']] },
          { say: 'Keep working on the rest.', back: [[Juno, 'I’ll need somewhere quiet. Have we got somewhere quiet?'], [AX4, 'No.']] },
        ],
      }),
      [Ossa]: () => ({
        lines: [[Moth, 'Is it true you were a champion?'], [Ossa, 'I have been asked never to say so.'], [Moth, 'So that’s a yes.']],
        replies: [
          { say: 'Why did you stop?', back: [[Ossa, 'I won eleven. They asked me to lose the twelfth.']] },
          { say: 'I could use somebody with a sword.', back: [[Ossa, 'You won the bout. You have my sword.']] },
        ],
      }),
      [Dutch]: () => ({
        lines: [[Dutch, 'So who was he, this Vance?'], [Moth, 'Did he really drag you out of a fire?']],
        replies: [
          { say: 'He did. Then he went back for my boots.', back: [[Dutch, 'I’d have liked him, then.']] },
          { say: 'He’s also the one who scrapped this ship.', back: [[Moth, 'He wasn’t very good at it.']] },
        ],
      }),
      [Hask]: () => ({
        lines: [[Hask, 'An officer called Orrun gave the order at Palisade.'], [Teller, 'And you were the one who fired.'], [Hask, 'Yes. I have found out where he is.']],
        replies: [
          { say: 'What do you want to do?', back: [[Hask, 'I have put it on the map. You may rub it out.']] },
          { say: 'Let it lie, Hask.', back: [[Hask, 'It has not been lying, Captain. It follows me about.']] },
        ],
      }),
    },
  },
  3: {
    order: ['supper', Sira, AX4, Moth, Teller], done: { [Teller]: 'tale-kit', [AX4]: 'tale-hush' },
    scenes: {
      // Teller wrote “unknown” on forty-four forms after Mission 1. This is what goes in the gap.
      supper: ({ box }) => ({
        lines: [[Moth, 'So who’s the caretaker?'], [Juno, 'Somebody who’s kept a war going for twenty years.'],
          [Teller, box === 'sold' ? 'It killed the forty-four. That’s what was in the box we sold.' : 'It’s the quiet at the end of that recording. It killed the forty-four.']],
        replies: [
          { say: 'I promised Vance. We’re going to stop it.', back: [[Moth, 'We barely fill a lifeboat.'], [Dutch, 'And only one of them. That we’ve seen.']] },
          { say: 'We could just walk away from this.', back: [[Hask, 'I have tried that. It is further than it looks.']] },
        ],
      }),
      [Sira]: () => ({
        lines: [[Sira, 'We hit it with everything. It didn’t even turn round.'], [AX4, 'That ship is not on any list. I have all of the lists.']],
        replies: [
          { say: 'Could you find it again?', back: [[Sira, 'Find it? I’ve been trying not to.']] },
          { say: 'You got us out.', back: [[Sira, 'The star got us out. I just stood behind it.']] },
        ],
      }),
      [AX4]: () => ({
        lines: [[AX4, 'I’ve been standing watch outside your hatch since boarding. Nobody ordered me to.'], [Teller, 'We noticed. Thought your nav-loop was stuck.'], [AX4, 'Six years without a posting. Turns out a sentry still wants a doorway.']],
        replies: [
          { say: 'I won’t issue orders—you’re free to walk.', back: [[AX4, 'Acknowledged. Ask me instead.']] },
          { say: 'Come hold a real breach with the squad.', back: [[AX4, 'Shut down that relay mast saying our name first. Then ask again.']] },
        ],
      }),
      [Moth]: () => ({
        lines: [[Moth, 'That post called for help, and you were there.'], [Hask, 'He was told to leave it, Moth.']],
        replies: [
          { say: 'I’ve still got the message.', back: [[Moth, 'What does it say?'], [Hask, 'You do not ask that.']] },
          { say: 'I wouldn’t leave it now.', back: [[Moth, 'I know. You came back for me, and I’d shot at you.']] },
        ],
      }),
      [Teller]: () => ({
        lines: [[Teller, 'My brother had an aid post out past the ridge.'], [Moth, 'Is that his coat?'], [Teller, 'It is. I’ve got his kit as well. I’ve never opened it.']],
        replies: [
          { say: 'Why not?', back: [[Teller, 'Because then it’d be mine.']] },
          { say: 'Do you want to go out there?', back: [[Teller, 'It’s been on the map since we got in, Captain.']] },
        ],
      }),
    },
  },
}
