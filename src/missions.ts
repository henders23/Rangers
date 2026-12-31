import { shot } from './cinematics.ts'
import { helm } from './dovi.ts'
import { sceneAlt } from './sceneArt.ts'
import type { Mission } from './campaign.ts'
import type { StoryPlan } from './operations.ts'
import { cuts, drawn, focus, note, pane, say, scene, wire, type Beat, type Line } from './pages.ts'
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
    gap: { name: 'The dark', title: 'Something out there', picture: 'scene-scout', go: 'Run for it', text: 'It’s sitting between you and the way home. There’s a pulsar behind it.', ship: true, tip: 'It’s black on black. <b>You can only hit it when the star flashes.</b> It can’t see you then, either.' },
  },
  ...later.chapters,
  ...third.chapters,
  ...fourth.chapters,
}
export const last = 12

export const comics: Record<string, { mission: number; step: string; button: string; beats: Beat[] | ((t: Tale) => Beat[]) }> = {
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
  // The end of Act 1: what Brack did at Post Forty.
  forty: {
    mission: 3, step: 'home', button: 'Carry on',
    beats: [
      shot('forty-chair', { seconds: 3, score: '', cue: ['step', 0.28, 0.8] }, 'Listening Post 40. One chair, one cup.'),
      shot('forty-cup', { seconds: 5.5, score: '', overlay: 'signal' }, 'Last outgoing call  ·  11 years ago', '“Picket Three, we’ve got a little girl here. She’s…”'),
      shot('radio', { seconds: 4.5, score: '' }, '“Six on Tuesday.”', '“Brack, how did you know that?”'),
      shot('picket', { seconds: 5, score: '', overlay: 'signal', cue: ['radio', 0.3, 1] }, 'Eleven years earlier  ·  Picket Three', '“…six on Tuesday. Can you hear me?”'),
      shot('forty-switch', { seconds: 4.3, score: '', overlay: 'cut', cue: ['click', 0.4, 0.8] }, '“Orders, Brack. Switch it off.”'),
      shot('forty-chair', { seconds: 2.4, score: '', overlay: 'dark' }),
      shot('underice', { seconds: 4, score: '' }, '“Whose orders?”', '“There wasn’t a name on it.”'),
    ],
  },
  // The end of Act 2, and of Halfway. The end of Act 3, when he says he's coming.
  cost: { mission: 6, step: 'home', button: 'Carry on', beats: act2.costOf },
  weaklink: { mission: 9, step: 'home', button: 'Carry on', beats: act3.weaklink },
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
}
// Who turns up on your side, if you've made any friends out there.
export const friends: Record<string, Friend[]> = {
  ...later.friends,
  ...third.friends,
  ...fourth.friends,
}
export const storyDecks: Record<string, StoryPlan> = {
  ...later.storyDecks,
  ...third.storyDecks,
  ...fourth.storyDecks,
  'tale-prow': 'prow', 'tale-post': 'post', 'tale-vow': 'vow',
}

// Three, and each of them is somebody's own.
export const sideJobs: Record<string, Job> = {
  ...later.sideJobs,
  'tale-vow': {
    ...base, id: 'tale-vow', title: 'The Order at Palisade', location: 'A yard on the Krell side', reward: 350, who: Hask, kind: 'Hask asks', art: 'scene-sanctuary', personal: true,
    gist: 'Find the officer who gave Hask an order.',
    ask: 'I shot who I was told to at Palisade. I have found the officer who told me.',
    briefing: 'Orrun’s upstairs. Hask can walk in at the front. The rest of us can’t.',
    minds: [Teller, 'Are we going there to talk?'], gain: 'Hask’s story, and what’s in the flag.',
    report: 'It’s done. Nobody said much on the way back.',
    thanks: 'He did not know my face.',
  },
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
  ...third.decisions,
  ...fourth.decisions,
}

