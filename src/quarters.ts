import type { Campaign } from './campaign.ts'
import { apply, friends, reactions, sway, walkouts, type Option } from './conduct.ts'

// Between jobs the ship is mostly people waiting. Give them something to do,
// and when one of them wants a word, have the word.
export type Duty = '' | 'drill' | 'sickbay' | 'workshop' | 'watch' | 'leave'
export const duties: Record<Exclude<Duty, ''>, { name: string; detail: string; room: number; best: number[]; bonus: string }> = {
  drill: { name: 'Drill deck', detail: '+6 XP a day, up to 100. After that it has to be real.', room: 2, best: [0, 3, 7], bonus: '+3 XP for everyone on the deck' },
  sickbay: { name: 'Sickbay', detail: 'The wounded come back twice as fast.', room: 1, best: [2, 8], bonus: 'Injuries heal without treatment' },
  workshop: { name: 'Workshop', detail: 'Strips salvage for 30 CR a day, until the hold’s empty. New job, new scrap.', room: 1, best: [5, 6, 11], bonus: '50 CR a day' },
  watch: { name: 'Listening watch', detail: 'Enemy reinforcements arrive a round late.', room: 1, best: [1, 4, 9, 10], bonus: '+5 aim for the squad' },
  leave: { name: 'Stood down', detail: 'Three days off mends some trust, up to “Listens”.', room: 2, best: [], bonus: '' },
}
export const drillCap = 100
// What there is to strip between one job and the next.
export const scrap = 250
export const newQuarters = () => ({
  open: '',
  // How many jobs the open conversation has been put off for.
  waited: 0,
  told: {} as Record<string, string>,
  // What the reserves have earned since the last job.
  tally: {} as Record<string, number>,
})
export type Quarters = ReturnType<typeof newQuarters>
export function validQuarters(q: Quarters) {
  const nat = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0
  const plain = (o: unknown) => !!o && typeof o === 'object' && !Array.isArray(o)
  return !!q && (q.open === '' || Object.hasOwn(scenes, q.open)) && nat(q.waited) && plain(q.told) && plain(q.tally) &&
    Object.values(q.told).every((v) => typeof v === 'string') && Object.values(q.tally).every(nat)
}

export const fit = (g: Campaign, id: number) => {
  const m = g.roster.members[id]
  return m.hired && m.returns <= g.day && !g.roster.slots.includes(id)
}
export const posted = (g: Campaign, duty: Duty) =>
  g.roster.members.flatMap((m, id) => (m.duty === duty && fit(g, id) ? [id] : [])).slice(0, duty ? duties[duty].room : undefined)
export function assignDuty(g: Campaign, id: number, duty: Duty) {
  const m = g.roster.members[id]
  if (!m || !fit(g, id) || (duty && !Object.hasOwn(duties, duty)) || m.duty === duty) return
  if (duty && posted(g, duty).length >= duties[duty].room) return
  m.duty = duty
  m.shift = 0
}
// 0 nobody, 1 somebody, 2 somebody who is good at it.
export function onWatch(g: Campaign) {
  const on = posted(g, 'watch')
  return on.length ? (on.some((id) => duties.watch.best.includes(id)) ? 2 : 1) : 0
}
// One day of everybody’s work. Called as each day begins.
export function serve(g: Campaign) {
  const q = g.quarters, { members } = g.roster
  const count = (key: string, n: number) => { q.tally[key] = (q.tally[key] ?? 0) + n }
  const good = (duty: Exclude<Duty, ''>) => posted(g, duty).some((id) => duties[duty].best.includes(id))
  const drill = posted(g, 'drill'), lesson = 6 + (good('drill') ? 3 : 0)
  for (const id of drill) {
    const gain = Math.min(lesson, Math.max(0, drillCap - members[id].xp))
    members[id].xp += gain
    if (gain) count('xp:' + id, gain)
  }
  if (posted(g, 'sickbay').length) {
    const healer = good('sickbay')
    for (const [id, m] of members.entries()) {
      // Somebody sitting in the gate’s chair isn’t in a bed.
      if (m.returns > g.day && g.finale !== 'volunteer' + id) {
        m.returns--
        count('beds', 1)
      }
      if (healer && m.injury && m.returns <= g.day) {
        m.injury = 0
        count('healed', 1)
      }
    }
  }
  if (posted(g, 'workshop').length) {
    const made = Math.min(good('workshop') ? 50 : 30, scrap - (q.tally.credits ?? 0))
    g.credits += made
    if (made) count('credits', made)
  }
  for (const id of posted(g, 'leave')) {
    members[id].shift++
    if (members[id].shift % 3 || g.conduct.trust[id] >= 1) continue
    sway(g.conduct, id, 1)
    count('trust:' + id, 1)
  }
}

export type Scene = {
  heading: string
  // Everyone who has to be aboard for this to happen. The first one speaks.
  who: number[]
  when?: (g: Campaign) => boolean
  text: string
  line: string
  options: (Option & { xp?: [id: number, amount: number][]; away?: [id: number, days: number][] })[]
}
const V = 0, K = 1, R = 2, X = 3, S = 4, A = 5, D = 6, O = 7, P = 8, J = 9, M = 10, L = 11
const after = (n: number) => (g: Campaign) => g.completed.length >= n
export const scenes: Record<string, Scene> = {
  kettle: {
    heading: 'The kettle', who: [V],
    text: 'The mess kettle’s dead. It came with the ship and it’s older than Brack. Somebody’s put a black ribbon on it. Half the crew wants a new one. The other half wants to know what sort of captain bins a thing because it’s old.',
    line: 'It’s a kettle. I know it’s a kettle. I’m only telling you there’s a rota for sitting with it.',
    options: [
      { id: 'buy', label: 'Buy a new one', detail: 'Forty credits. It has a light on it.', credits: -40, morale: 4,
        after: 'It boils in nine seconds. Everyone agrees that it’s better, and nobody talks while they wait any more.' },
      { id: 'mend', label: 'Mend it', detail: 'You’ve got a workshop. You’ve got a soldering iron.', morale: 2, trust: [[V, 1]],
        after: 'It takes you till two in the morning. It leaks, it screams, and it makes terrible tea. They cheer.' },
      { id: 'water', label: 'There’s a war on. Drink water', detail: 'It’s a kettle.', morale: -4, dread: 1,
        after: 'They drink water. The ribbon goes up on your door.' },
    ],
  },
  breaths: {
    heading: 'Outside your door', who: [X],
    text: 'Grist has been standing in the corridor outside your cabin every night from two until four. You’ve found out why. It’s counting your breaths through the door.',
    line: 'You stop, sometimes. For up to eleven seconds. I have been waiting for a good moment to mention it.',
    options: [
      { id: 'stay', label: 'Let Grist come in and sit down', detail: 'If somebody’s going to count, they can have a chair.', trust: [[X, 1]],
        after: 'You sleep six hours. In the morning there’s a graph. You don’t look at the graph.' },
      { id: 'stop', label: 'Tell it to stop', detail: 'A captain gets one door.', trust: [[X, -1]],
        after: 'Grist stops. You lie awake at two in the morning, counting them yourself.' },
      { id: 'others', label: 'Send it to somebody who needs it more', detail: 'You can think of a few.', mercy: 1, morale: 3,
        after: 'It does the whole corridor now, one door at a time. Nobody’s said anything. A few of them have started leaving their doors open.' },
    ],
  },
  amnesty: {
    heading: 'A letter from home', who: [K], when: after(2),
    text: 'The Accord is offering Hask an amnesty for Palisade. There’s a form. It wants a signature, a date, and the names of everybody else who ran.',
    line: 'There were nine of us. Six have children. It’s a very pretty form.',
    options: [
      { id: 'burn', label: 'Burn it together', detail: 'Bring the good lighter.', trust: [[K, 2]], standing: [1, -1],
        after: 'It’s expensive paper and it burns blue. Hask tells you all nine names, once, quietly, so that somebody’s got them.' },
      { id: 'sign', label: 'Tell Hask to sign', detail: 'Nine names for one life. People have paid more.', dread: 2, standing: [1, 1], trust: [[K, -2]],
        after: 'Hask signs, and doesn’t give any names, and writes yours in the space instead. The Accord thinks it’s funny. So does Hask, a bit.' },
      { id: 'forge', label: 'Fill it in with dead men', detail: 'Palisade’s got plenty to spare.', mercy: 1, trust: [[K, 1]],
        after: 'Nine names off the wall. Hask checks the spelling. “They would not mind,” Hask says. “They were terrible gossips.”' },
    ],
  },
  stowaway: {
    heading: 'Seventeen', who: [V], when: after(1),
    text: 'Brack’s pulled a stowaway out of the torpedo store. She says she’s nineteen. She’s got her mum’s boots on, and she wants to be a Ranger. She’s been in there for four days. She’s cleaned the torpedoes.',
    line: 'I lied about my age too. I had a better lie, though. Don’t look at me, I’m not sending her home.',
    options: [
      { id: 'home', label: 'Send her home with a letter', detail: 'And her fare. And a sandwich.', mercy: 1, credits: -60, trust: [[V, -1]],
        after: 'She doesn’t cry until the hatch shuts. Her mum writes back. It’s one word, and it’s thank you.' },
      { id: 'galley', label: 'Put her in the galley', detail: 'Nobody ever got shot peeling carrots. Hardly anybody.', morale: 4, trust: [[V, 1]],
        after: 'She burns everything. She knows everyone’s name by Thursday. You’d forgotten what it’s like to have somebody aboard who thinks it’s brilliant.' },
      { id: 'gun', label: 'Give her a rifle', detail: 'You’re short-handed. She’s nineteen. She said so.', dread: 2, trust: [[V, -1], [X, -1]], xp: [[V, 15]],
        after: 'Brack trains her, because if Brack doesn’t, somebody worse will. She’s good. That’s the bit that keeps Brack up.' },
    ],
  },
  cards: {
    heading: 'A lucky streak', who: [S], when: after(2),
    text: 'Sira’s won two weeks’ wages off the flight deck. All of it, in one night. The flight deck would like you to look at the cards. You’ve looked at the cards.',
    line: 'I didn’t mark them. I noticed they were marked. That’s a different sin.',
    options: [
      { id: 'back', label: 'Make her give it back', detail: 'All of it. With an apology.', mercy: 1, morale: 6, trust: [[S, -1]],
        after: 'She gives it back in an envelope. It’s forty credits over. That’s the apology.' },
      { id: 'cut', label: 'Take a third and say nothing', detail: 'The house always wins. You’re the house.', dread: 1, credits: 180, morale: -5, trust: [[S, 1]],
        after: 'She counts it out on your desk, and she looks at you like she’s found a relative.' },
      { id: 'play', label: 'Sit down and play her for it', detail: 'You’ve seen the cards too. You’ll need a stake.', credits: -150, morale: 6, trust: [[S, 1]],
        after: 'It’s the best hand anyone’s ever seen, because you both know every card in it. She folds. The flight deck gets its wages, and she keeps your stake. Nobody ever finds out who let who win.' },
    ],
  },
  coat: {
    heading: 'Her brother’s coat', who: [R], when: after(2),
    text: 'Teller’s brother’s widow has written. She doesn’t want money. She wants his service coat back, because their boy’s started asking. Teller’s been wearing it. She’s been wearing it the whole time, under the armour.',
    line: 'It’s got a hole in it. I never fixed the hole. What do I tell the lad about the hole?',
    options: [
      { id: 'send', label: 'Help her post it', detail: 'Three days’ leave. She should take it herself.', mercy: 1, trust: [[R, 2]], away: [[R, 3]],
        after: 'She goes. She comes back cold and lighter, with a drawing of a man who’s mostly gun. She’s told the boy that the hole was moths.' },
      { id: 'keep', label: 'Tell her to hang on to it', detail: 'It’s stopped two rounds. It’s kit.', trust: [[R, -1]], xp: [[R, 30]],
        after: 'She keeps it. She writes back that it got lost. She’s a bad liar, even on paper.' },
    ],
  },
  brawl: {
    heading: 'Table four', who: [V, K], when: after(4),
    text: 'Brack’s broken a chair over Hask in the mess. It was about Palisade. It was also about a crossword. Hask has got three stitches and won’t say who started it. Brack says he did.',
    line: 'Seven letters, “forgiveness, partial”. I said it was amnesty. It went on from there.',
    options: [
      { id: 'rook', label: 'Put Brack on a charge', detail: 'He hit a member of the squad.', morale: 2, trust: [[V, -1], [K, 1]],
        after: 'He does his ten days scrubbing the lock. On the eleventh there’s a new chair at table four. He made it. It’s ugly as sin and it’ll outlast the ship.' },
      { id: 'both', label: 'Lock them in the hold together', detail: 'With the crossword.', trust: [[V, 1], [K, 1]],
        after: 'It’s quiet for an hour. Then there’s shouting. Then there’s laughing, which is worse. The answer was “respite”.' },
      { id: 'bet', label: 'Finish it properly. Sell tickets', detail: 'Gloves on. Hangar deck, eight o’clock.', dread: 1, credits: 220, morale: 5, trust: [[X, -1]],
        after: 'It goes six rounds and it’s called a draw. They hold each other up on the way to sickbay. Teller sends you the bill for the stitches.' },
    ],
  },
  serial: {
    heading: 'What it used to be', who: [A], when: after(5),
    text: 'A dealer at Choir Spire has a file on AX-4. It’s from before somebody took its orders out. The dealer wants two hundred and fifty credits. AX-4 hasn’t got it. It’s come to ask if you have, and if you should.',
    line: 'I have read the cover. The cover has a number on it. The number is large, and it is headed “confirmed”.',
    options: [
      { id: 'read', label: 'Buy it, and read it together', detail: 'Whatever’s in there already happened.', credits: -250, trust: [[A, 2]],
        after: 'You read it out loud, because AX-4 asks you to. It takes the whole night. At the end it says, “Thank you. I would like to be somebody else now.” And it is.' },
      { id: 'burn', label: 'Buy it, and burn it', detail: 'That was somebody else’s number.', credits: -250, mercy: 1, trust: [[A, 1]],
        after: 'It watches it go. “I will always wonder,” it says. “I believe that is one of the good ones.”' },
      { id: 'leave', label: 'Tell it to leave the thing alone', detail: 'It’s a rifle. It works. Don’t open it up.', dread: 1, trust: [[A, -1]],
        after: 'It leaves it alone. It’s started keeping a count of its own, on the inside of its arm.' },
    ],
  },
  cousin: {
    heading: 'Family rates', who: [S], when: after(3),
    text: 'Sira’s cousin has docked alongside with the lights off. He’s got forty drums of Patrol fuel, and he’d like them to be your forty drums. He’s brought a cake.',
    line: 'Don’t eat the cake. No, it’s fine. It’s just really bad cake.',
    options: [
      { id: 'buy', label: 'Take the fuel', detail: 'Sell on what you don’t burn.', credits: 350, standing: [0, -1], trust: [[S, 1]],
        after: 'Forty drums. Thirty-one of them are fuel. The rest are cake.' },
      { id: 'shop', label: 'Report him', detail: 'The Patrol pays a finder’s fee. And it’s their fuel.', credits: 200, standing: [0, 1], dread: 1, trust: [[S, -2]],
        after: 'He gets eighteen months. Sira sends him a cake, and she doesn’t bring you any.' },
      { id: 'wave', label: 'Wave him off', detail: 'You never saw him.', trust: [],
        after: 'He goes, with his lights off, singing. You can hear him on the open channel for an hour.' },
    ],
  },
  wall: {
    heading: 'Locker nineteen', who: [V], when: after(6),
    text: 'Somebody’s been painting names inside locker nineteen. It’s everyone this ship was too late for. It’s in five different people’s handwriting. There’s three hundred and twelve from the gate alone, and they’ve started on the door. Regulations say it’s defacement. The Patrol inspects on Friday.',
    line: 'Before you ask, one of the five’s mine. It’s the neat one.',
    options: [
      { id: 'add', label: 'Pick up the brush', detail: 'You can think of one they’ve missed.', mercy: 1, morale: 5, trust: [[V, 1], [R, 1]],
        after: 'You write it at the bottom. Nobody asks. On Friday the inspector opens locker nineteen, and shuts it, and writes down that it’s empty.' },
      { id: 'paint', label: 'Paint over it before Friday', detail: 'One coat. It’s a locker.', morale: -5, trust: [[V, -1]],
        after: 'It takes two coats. You can still read them, if the light’s right. Somebody’s fixed the light.' },
      { id: 'door', label: 'Take the door off and hang it in the mess', detail: 'If it’s true, it can be out where people eat.', morale: 2, standing: [0, -1], trust: [[X, 1], [V, 1]],
        after: 'The inspector fines you for the door. People eat a bit quicker, and they’re a bit nicer to each other about the salt.' },
    ],
  },
  inspector: {
    heading: 'The nice inspector', who: [V], when: after(7),
    text: 'The Patrol’s sent somebody to go through your books. She’s called Lund. She’s polite, she’s brought her own lunch, and she’s found page nine. Not the page. The list of times you used it.',
    line: 'She asked me what you’re like. I said tall.',
    options: [
      { id: 'show', label: 'Show her all of it', detail: 'You signed every one. You can stand next to them.', mercy: 1, standing: [0, 1], credits: -150,
        after: 'She reads until it’s dark. She fines you for the paperwork, and for nothing else. “I’ve seen the clean ones,” she says. “They worry me more.”' },
      { id: 'pay', label: 'Find out what she costs', detail: 'Everybody in that building costs something.', credits: -350, dread: 1,
        after: 'It’s three hundred and fifty, and she’s embarrassed about it. She’s got a boy at a school with a lake.' },
      { id: 'lunch', label: 'Lose her lunch and her shuttle slot', detail: 'Four hours in a cold lock does wonders for a person’s curiosity.', dread: 2, standing: [0, -1], morale: 3,
        after: 'She writes a one-page report with her gloves on. You’re cleared. The crew thinks it’s hilarious. She doesn’t send anybody nice next time.' },
    ],
  },
  birthday: {
    heading: 'Nobody’s said anything', who: [K], when: after(4),
    text: 'It’s your birthday. You haven’t told anyone. Hask has told everyone. There’s a cake in the hangar with too many candles on it, and thirty people in the dark trying not to breathe.',
    line: 'I’ve come to say that there is a small fire in the hangar, and you should look at it, and act surprised.',
    options: [
      { id: 'go', label: 'Act surprised', detail: 'You’ve faced worse.', morale: 8, trust: [[K, 1]],
        after: 'You’re so bad at it that they cheer. AX-4’s given you a spent casing. It’s polished it for a week.' },
      { id: 'work', label: 'Say you’re busy', detail: 'There’s a chart that needs looking at. There’s money in it.', credits: 220, morale: -4, trust: [[K, -1]],
        after: 'You look at the chart. It’s got a wreck on it that nobody’s claimed. About nine, somebody slides a plate under the door. It’s a good trick. The door’s airtight.' },
    ],
  },
  mine: {
    heading: 'Under the bunk', who: [D],
    text: 'Dutch has a live Patrol mine under her bunk. It’s one of hers. She laid it thirty years ago, and she went back for it. She says it’s perfectly safe. She says it helps her sleep.',
    line: 'Everyone keeps something, love. Some people keep letters. Letters never kept me honest.',
    options: [
      { id: 'space', label: 'Put it out of the airlock', detail: 'There are a hundred and twenty people on this ship.', morale: 6, trust: [[D, -1]],
        after: 'She carries it to the lock herself, and she says something to it. It goes off a mile out. It’s beautiful. She doesn’t watch.' },
      { id: 'defuse', label: 'Ask her to teach you to defuse it', detail: 'Two days in a cold hold. Nobody else on the deck.', trust: [[D, 2]], morale: -3, away: [[D, 2]],
        after: 'Two days, and you never once breathe out. When it’s done she gives you the pin. The casing makes a decent bedside table.' },
      { id: 'keep', label: 'Leave it. Move the bunks either side', detail: 'She’s the expert.', morale: -3, trust: [[D, 1]],
        after: 'Nobody complains about her snoring any more.' },
    ],
  },
  blade: {
    heading: 'The broken fin', who: [O],
    text: 'Ossa broke that fin himself. It’s how you leave a regiment, if they won’t let you leave. A cutter’s docked with two of his old comrades aboard. They’ve got a blade for him to fall on, wrapped in very good cloth.',
    line: 'They’re not angry. They’ve brought a flask. We’ll have a drink first. It’s all very civilised.',
    options: [
      { id: 'stand', label: 'Stand next to him', detail: 'He signed your page now.', trust: [[O, 2]], standing: [1, -1],
        after: 'They look at you for a long time. Then they leave the flask. Ossa says that in his language there isn’t a word for what you just did. There’s a word for an idiot, and it’s close.' },
      { id: 'duel', label: 'Let him answer them his way', detail: 'Hangar deck. Clear the shuttles.', dread: 2, trust: [[O, 1], [X, -1]], xp: [[O, 25]],
        after: 'It’s over in less time than it takes to describe. He cleans the deck afterwards, on his knees, and won’t let anyone help.' },
      { id: 'pay', label: 'Buy them off', detail: 'Everyone’s regiment needs a new roof.', credits: -300, trust: [[O, -1]],
        after: 'They take it. He watches them count. “Now I know,” he says. “I’d wondered. It’s less than I hoped.”' },
    ],
  },
  service: {
    heading: 'Both sides', who: [P],
    text: 'Psalm’s holding a service on the hangar deck for the dead. All of them. It’s got the raiders’ names in with yours. Half the crew’s walked out. The other half’s waiting to see where you sit.',
    line: 'I was told that grief is not a limited supply. I have been checking. So far it appears to be correct.',
    options: [
      { id: 'sit', label: 'Sit at the front', detail: 'Take your cap off.', mercy: 2, morale: -2, trust: [[P, 1]],
        after: 'It’s forty minutes long and Psalm can’t sing. By the end, some of the ones who’d walked out are standing at the back.' },
      { id: 'ours', label: 'Ours first. Theirs after, for whoever stays', detail: 'You’ve got a crew to run.', morale: 4, trust: [[P, -1]],
        after: 'Eleven people stay. Psalm reads the second list to them in the same voice as the first, at the same speed.' },
      { id: 'stop', label: 'Shut it down', detail: 'They’d have spaced us and gone to lunch.', dread: 1, morale: 2, trust: [[P, -2], [R, 1]],
        after: 'Psalm folds up the chairs. You hear it that night in the hold, reading names to the cargo.' },
    ],
  },
  rank: {
    heading: 'The offer', who: [J],
    text: 'The Patrol’s offered Juno her commission back. Lieutenant commander, full pension, and a clean file. She’d have to tell them where you go and who you talk to. She’s put the letter on your desk with the envelope already open.',
    line: 'I thought you should see the going rate. I’m a bit flattered, to be honest. I’m also a bit sick.',
    options: [
      { id: 'refuse', label: 'Ask her to stay', detail: 'Say it out loud. She’s been ordered enough.', trust: [[J, 2]],
        after: 'She drafts the refusal in perfect Patrol format. It’s three pages, it’s got footnotes, and not one of them can be printed.' },
      { id: 'double', label: 'Tell her to say yes, and feed them rubbish', detail: 'They want to know where you go. Tell them somewhere nice.', credits: 400, dread: 1, trust: [[J, 1]],
        after: 'According to the Patrol, you’ve spent a month at a spa. They pay for every word. She’s started giving you a rash.' },
      { id: 'test', label: 'Ask her why the envelope’s open', detail: 'You have to ask. You’re the captain.', trust: [[J, -2]],
        after: '“Because I wanted you to know that I’d thought about it,” she says. She picks it up. She shuts your door very quietly.' },
    ],
  },
  friends: {
    heading: 'Old friends', who: [M],
    text: 'Moth’s old crew’s been calling him at night. They’re in a dead freighter six hours out, they’re starving, and they’ve got a safe they can’t open. They think he’s still one of them. He’s told you before he’s told them.',
    line: 'They’ll have three guns and one good one. I know which one’s good. I’m not proud of any of this.',
    options: [
      { id: 'food', label: 'Send food, and take them in', detail: 'He was starving once. It’s how he got here.', mercy: 2, credits: -80, trust: [[M, 2]],
        after: 'They eat like it’s going to be taken off them. The cook cries. The good gun turns out to belong to somebody’s gran.' },
      { id: 'safe', label: 'Take the safe, leave the food', detail: 'Everybody gets something.', credits: 380, dread: 1, trust: [[M, 1]],
        after: 'Four hundred less expenses. Moth leaves his boots for them. He says they’re better at walking away than he is.' },
      { id: 'trap', label: 'Use him to bring them out', detail: 'There’s a bounty on all of them.', dread: 3, credits: 520, trust: [[M, -3], [K, -1]],
        after: 'He calls. They come out smiling. He doesn’t take the respirator off for a week, and you can’t tell what his face is doing under there.' },
    ],
  },
  eightyseven: {
    heading: 'Eighty-seven', who: [L],
    text: 'Mule has asked a question. It’s never asked one before. There were eighty-seven loaders on its manifest, and it wants to know where the others went. You’ve looked it up. They were scrapped at Forge, the week it was sold.',
    line: 'UNITS ONE TO EIGHTY-SIX ARE LATE. THIS UNIT HAS KEPT THEIR PLACES.',
    options: [
      { id: 'true', label: 'Tell it', detail: 'It asked.', trust: [[L, 1]], morale: -2,
        after: 'It’s quiet for a day. Then it goes down to the hold and moves eighty-six crates, one at a time, from one side to the other. It won’t say why. It doesn’t need any help.' },
      { id: 'lie', label: 'Say they’re on another ship', detail: 'It’s a loader. Let it have this.', dread: 1, trust: [[L, 1], [A, -1]],
        after: '“GOOD,” it says. It asks which ship. It asks every morning.' },
      { id: 'find', label: 'Go and find what’s left', detail: 'There’s a scrapyard. There’s a man with a ledger.', credits: -200, mercy: 1, trust: [[L, 2], [A, 1]],
        after: 'Four of them are still in one piece. You can’t start them. Mule carries them home anyway. They’re stood along the wall in the hold now, all facing the door.' },
    ],
  },
  valuation: {
    heading: 'What it fetched', who: [A], when: (g) => g.completed.includes('auction'),
    text: 'AX-4 has torn a page out of the sale catalogue. Lot sixty, guard unit, AX pattern. Somebody’s pencilled in who it was run off from. Anton Xiberras, block four, aged twenty. He’d bought a ticket home. There’s a price as well. AX-4 has folded the page over so that you can’t see the number.',
    line: 'I was told that I was built. I would like one other person to know. Then I would like to know what he cost.',
    options: [
      { id: 'look', label: 'Look at the number', detail: 'It asked you to.', trust: [[A, 2]],
        after: 'It’s forty credits. You’ve paid more for a kettle. You tell AX-4 they were robbed, and it thinks about that for some time. “Yes,” it says. “They were.”' },
      { id: 'burn', label: 'Burn it without looking', detail: 'It isn’t a price any more.', morale: 3, trust: [[A, 1]],
        after: 'It holds the page while you light it. It doesn’t let go until quite late on. There’s a mark on its thumb now, and it won’t have it buffed out.' },
      { id: 'joke', label: 'Tell it you’d have gone higher', detail: 'Read the room, Captain.', dread: 1, trust: [[A, -1], [K, 1]],
        after: 'Hask laughs. AX-4 asks how much higher. You haven’t got an answer ready, and it waits for one, and it goes on waiting.' },
    ],
  },
  sums: {
    heading: 'What would you have signed?', who: [V], when: (g) => g.completed.includes('ledger'),
    text: 'Brack’s got his boots on your desk and a pencil behind his ear. He’s been doing Adair’s sum, on the back of a ration card, with your name at the top. Everyone you’ve brought in goes down one side. Everyone you haven’t goes down the other.',
    line: 'I’m not having a go. I only wondered if you’d want to see it before I did the last line.',
    options: [
      { id: 'read', label: 'Read it', detail: 'Both sides.', mercy: 1, morale: -3, trust: [[V, 2]],
        after: 'It takes longer than you’d like. He’s got two of the names wrong, and you put him right, and he sees that you didn’t have to look them up.' },
      { id: 'total', label: 'Ask him for the last line', detail: 'It’s only a number.', dread: 1, trust: [[V, -1]],
        after: '“You’re ahead,” he says. He doesn’t say by how many. He takes the card away with him, and he takes his pencil.' },
      { id: 'own', label: 'Do his', detail: 'Fair’s fair.', trust: [[V, 1]], xp: [[V, 25]],
        after: 'You do his on the other side. It’s closer than he thought. He goes down to the range after, and you can hear him there until four.' },
    ],
  },
  book: {
    heading: 'The address book', who: [R], when: (g) => g.completed.includes('muster') && friends(g).length > 0 && g.conduct.deeds.muster !== 'claim',
    text: 'Teller’s going through the book she rang round with. She’s got a ruler. She’s putting a line through the ones who can’t be rung again. She’s on the third page, and she’s sharpened the pencil twice.',
    line: 'You can sit down. You can’t help. There’s only the one ruler.',
    options: [
      { id: 'sit', label: 'Sit with her', detail: 'Bring two mugs.', trust: [[R, 2]],
        after: 'She gets to the end at about one in the morning. Then she turns to the back, and writes in some new ones. She has to ask you how to spell a few of them.' },
      { id: 'write', label: 'Write to the families', detail: 'She’s got the addresses.', mercy: 2, credits: -150, trust: [[R, 1], [X, 1]],
        after: 'It’s nineteen letters. Grist checks them for errors and doesn’t find any. It asks if it can sign them too.' },
      { id: 'bin', label: 'Tell her to put it away', detail: 'There’s a job on.', dread: 1, trust: [[R, -2]], xp: [[R, 15]],
        after: 'She puts it away. The next morning there’s a ruler on your desk.' },
    ],
  },
  forty: {
    heading: 'Page forty', who: [V], when: (g) => g.completed.includes('auction'),
    text: 'Brack’s got page forty of the catalogue, and he’s reading it with his finger. It’s the Fourth Levy, conscripts, all of them eighteen. They died at Palisade in the ninth year. In the tenth year there’s a machine company with the same number of heads. He’s only ever turned down one distress call. It was in the tenth year. It came from machines, and he was told that it was a trick.',
    line: 'They were asking for their mums. We had a laugh about it. Somebody did the voice.',
    options: [
      { id: 'names', label: 'Read the names out with him', detail: 'There are two hundred and six.', mercy: 1, morale: -2, trust: [[V, 2], [X, 1]],
        after: 'You take a page each. By the end most of the crew are stood in the corridor. When you get to the last one, Grist says “Present.” It isn’t one of them. It just didn’t think that the last one should go unanswered.' },
      { id: 'orders', label: 'Tell him he was following orders', detail: 'He was.', dread: 1, trust: [[V, -1]],
        after: '“Yeah,” he says. “That’s what I’m stuck on.”' },
      { id: 'log', label: 'Find the call in the log', detail: 'It’ll still be there. They always keep it.', trust: [[V, 1]], xp: [[V, 25]],
        after: 'It lasts for six minutes. He listens to all of it, standing up. Then he writes down the position, and asks you when you’re next going that way.' },
    ],
  },
  captain: {
    heading: 'The captain of the Harrow', who: [X], when: (g) => g.completed.includes('ledger') && g.conduct.deeds.ledger !== 'dock' && !g.completed.includes('dawn'),
    text: 'Captain Fenn comes aboard on the first of the month for his sleeping tablets. He’s the one who sealed the lower deck, on day six, so that the rest could breathe. He thinks that he decided it. You’ve seen the sheet of paper that says he would. It’s got the day on it. He’s sat outside the sickbay with his hat on his knees.',
    line: 'If he is told, it was done to him. If he is not told, he did it. I have tried to work out which of those is the injury.',
    options: [
      { id: 'tell', label: 'Tell him', detail: 'It was never his idea.', mercy: 1, trust: [[X, 1], [V, 1]],
        after: 'He reads it twice. “I still did it, though,” he says. He leaves without the tablets. He gets as far as the airlock, and he comes back, and he asks if he can keep the paper.' },
      { id: 'keep', label: 'Give him his tablets', detail: 'He’s carrying enough.', trust: [[X, -1]],
        after: 'He says thank you. He asks how you’re sleeping. You say you’re sleeping fine. “Liar,” he says, and he leaves you two of the tablets.' },
      { id: 'adair', label: 'Send him to Wren Adair', detail: 'One of them wrote it down. The other one did it.', dread: 1, trust: [[X, 1]],
        after: 'He’s gone for most of the day. You never find out what was said. Adair sends you a note to say that he left his hat, and that he can come back for it.' },
    ],
  },
  four: {
    heading: 'The other four', who: [V], when: (g) => g.completed.includes('muster') && !g.completed.includes('dawn'),
    text: 'There’s a grey folder on your desk. It’s the loss adjuster’s, and it’s all you, up to the last page. That one’s headed “Excess, four”. There were three hundred and eight people on the Harrow’s lower deck when the doors started closing. These four were upstairs. They ran down to hold the doors for the others. Hettie Marsh, cook. Dov Ansel, second engineer. Perpetua Lune, midwife. Tobias Crane, deckhand, nineteen. Under “cause of loss” she’s left a blank.',
    line: 'Crane. That’s her lad. She did the claim on her own lad, at the standard rate, and then she went looking for whoever was late.',
    options: [
      { id: 'us', label: 'Write “We were late”', detail: 'You were. It was a fortnight.', mercy: 2, morale: -3, trust: [[V, 2], [R, 1]],
        after: 'It takes up less room than you’d think. Brack gets the paint out. You do the four names in locker nineteen yourself, under the others, and he holds the lamp.' },
      { id: 'them', label: 'Write “The Crossing Concession”', detail: 'In capitals. It goes to the court.', mercy: 1, trust: [[V, 1], [X, 1]],
        after: 'It’s true. You sign it, and you date it. Then you sit there for a while, because it’s true, and it doesn’t feel like the whole of it.' },
      { id: 'blank', label: 'Leave it blank', detail: 'It isn’t that sort of box.', dread: 1, morale: 2,
        after: 'You put the folder in a drawer. Brack waits to see if you’re going to say anything. “They ran the right way, though,” he says in the end. “All four of them.”' },
    ],
  },
  quiet: {
    heading: 'One more shift', who: [X], when: (g) => g.completed.includes('signal') && !g.completed.includes('dawn'),
    text: 'Nobody’s sleeping. There’s one job left that matters. The whole squad’s ended up in the mess at four in the morning, and nobody’s turned the light on. Grist’s got the gate channel open, turned down low, so that chair seven can listen. They’ve left you a chair.',
    line: 'I have calculated the odds. I would prefer to talk about something else. Does anybody know a song?',
    options: [
      { id: 'song', label: 'Start one', detail: 'You know one. It’s filthy.', morale: 10, trust: [[X, 1], [V, 1], [K, 1]],
        after: 'There are nine verses. Grist asks for a clarification on verse six. Somebody laughs so hard they have to leave the room.' },
      { id: 'thank', label: 'Thank them', detail: 'By name. All of them.', morale: 6, mercy: 1, trust: [[V, 1], [R, 1], [X, 1]],
        after: 'You get through all of them. You nearly don’t. Nobody looks at anybody, and somebody passes you a mug, and it’s hot.' },
      { id: 'bed', label: 'Order them to bed', detail: 'You need them sharp.', morale: -2, xp: [[V, 10], [K, 10], [X, 10]],
        after: 'They go. You sit in the dark for a bit with the empty chairs. Then the light goes on. Brack’s forgotten his tea, and he’d like to know what you’re looking at.' },
    ],
  },
}
const present = (g: Campaign, s: Scene) => s.who.every((id) => g.roster.members[id].hired && g.roster.members[id].returns <= g.day)
// After each job, somebody might want a word. Put it off twice and they stop asking.
export function knock(g: Campaign) {
  const q = g.quarters
  if (q.open) {
    const speaker = scenes[q.open].who[0]
    if (present(g, scenes[q.open]) && ++q.waited < 3) return
    if (q.waited >= 3) {
      sway(g.conduct, speaker, -1)
      g.log.unshift('Day ' + g.day + '  /  ' + scenes[q.open].heading + '. You never did get round to it.')
      q.told[q.open] = 'ignored'
    }
    q.open = ''
  }
  // The last night comes first. Then newer hands, who haven’t learned not to bother you.
  const waiting = Object.keys(scenes).filter((id) => !(id in q.told) && present(g, scenes[id]) && (scenes[id].when?.(g) ?? true))
  const keen = (id: string) => (id === 'quiet' ? 3 : ['forty', 'captain', 'four'].includes(id) ? 2 : Number(scenes[id].who[0] > 5))
  q.open = waiting.sort((a, b) => keen(b) - keen(a))[0] ?? ''
  q.waited = 0
}
export function hearOut(g: Campaign, choice: string) {
  const q = g.quarters, scene = Object.hasOwn(scenes, q.open) ? scenes[q.open] : undefined
  const option = scene?.options.find((o) => o.id === choice)
  if (!scene || !option || g.credits + (option.credits ?? 0) < 0) return
  q.told[q.open] = choice
  q.open = ''
  apply(g, option)
  for (const [id, amount] of option.xp ?? []) g.roster.members[id].xp += amount
  for (const [id, days] of option.away ?? []) g.roster.members[id].returns = Math.max(g.day, g.roster.members[id].returns) + days
  walkouts(g)
  g.log.unshift('Day ' + g.day + '  /  ' + scene.heading + '. ' + option.label + '.')
  return { ...option, trust: reactions(g, option).filter(([id]) => g.roster.members[id].hired) }
}
