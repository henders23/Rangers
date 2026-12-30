import { chosenPath, stories } from './crewStories.ts'
import { ruleOf } from './houseRules.ts'
import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { lockers, waiting, type Line } from './mess.ts'
import { profiles, recovery } from './roster.ts'
import { boarders, company, type Tale } from './tale.ts'
import { isRecruit, recruit } from './recruits.ts'
import { about } from './without.ts'

// Everybody is in exactly one of these. Anything that says where somebody is should ask here.
export type Room = 'mess' | 'post' | 'bunks' | 'sickbay' | 'taken' | 'lent' | 'lost'
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Psalm = 8, Juno = 9, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14
const seats = 5

// The mess belongs to the boarding party. Whoever works the ship is at their post instead, where you can always
// find them, and AX-4 guards the airlock until it signs on to fight.
export const posted = (t: Tale, id: number) => id === Sira || id === Juno || (id === AX4 && !boarders(t).includes(AX4))

export function whereabouts(g: Campaign): Record<number, Room> {
  const t = g.tale!
  const all = company(t)
  const gone = (i: number): Room | undefined =>
    t.lost.includes(i) ? 'lost' : i === t.watch?.prisoner ? 'taken' : i === Grist && !boarders(t).includes(Grist) ? 'lent' : undefined
  // Whoever's got something to say has got up to say it, even with a drip in.
  const saying = t.step === 'home' ? waiting(t).filter((id) => id !== 'supper').map(Number) : []
  const up = all.filter((i) => !gone(i) && !posted(t, i) && saying.includes(i))
  const rest = all.filter((i) => i !== Brack && !gone(i) && !posted(t, i) && !up.includes(i) && !recovery(g, i))
  // A different few are having a cup of tea each time.
  const turn = (i: number) => (i * 7 + t.mission * 4) % 15
  const sat = [...up, ...rest.sort((a, b) => turn(a) - turn(b))].slice(0, Math.max(seats, up.length))
  return Object.fromEntries(all.map((i) => [i, gone(i) ?? (posted(t, i) ? 'post' : sat.includes(i) ? 'mess' : recovery(g, i) ? 'sickbay' : 'bunks')]))
}

// The worst thing you can see from here, and it goes when it's been mended.
export function damage(g: Campaign): { level: 0 | 1 | 2 | 3; room: 'mess' | 'bunks'; text: string } {
  const left = g.hull / maxHull(g), full = Object.keys(whereabouts(g)).length > 14
  const room = g.tale!.mission % 2 && !full ? 'bunks' : 'mess'
  if (left >= 0.9) return { level: 0, room, text: 'Nothing’s leaking.' }
  if (left >= 0.6) return { level: 1, room, text: 'There’s a new scorch on the wall. Somebody’s hung a towel near it.' }
  if (left >= 0.35) return { level: 2, room, text: 'There’s a hole, and there’s a mattress in it.' }
  return { level: 3, room, text: 'That’s two holes. The red light’s been on so long that nobody looks at it.' }
}

// Something to say when there's nothing to say. None of it changes anything.
// Two each, and they take turns with the missions.
const small: Record<number, [Line[], Line[]]> = {
  [Hask]: [
    [[Hask, 'I have the bunk nearest the door.'], [Brack, 'So you can get out?'], [Hask, 'So that I would have to climb over all of you.']],
    [[Hask, 'Moth snores in Krell.'], [Brack, 'What does he say?'], [Hask, 'He would like some more soup.']],
  ],
  [Teller]: [
    [[Teller, 'When did you last sleep?'], [Brack, 'What day is it?'], [Teller, 'That’s not an answer, it’s a symptom.']],
    [[Teller, 'I’ve relabelled the painkillers as laxatives.'], [Brack, 'Has it worked?'], [Teller, 'We’ve got plenty of painkillers. Moth’s not very well.']],
  ],
  [Grist]: [
    [[Grist, 'I do not sleep. I have a bunk because everybody else has one.'], [Brack, 'Is it comfortable?'], [Grist, 'I do not fit in it. I like it very much.']],
    [[Grist, 'I have counted everybody twice.'], [Brack, 'How many did you get?'], [Grist, 'The same number both times. It is my favourite part of the day.']],
  ],
  [Sira]: [
    [[Sira, 'If anybody asks, that noise is normal.'], [Brack, 'What noise?'], [Sira, 'Good. Say it just like that.']],
    [[Sira, 'I’m up forty credits on AX-4.'], [Brack, 'Are you cheating?'], [Sira, 'It knows I am. It says it’s good practice.']],
  ],
  [AX4]: [
    [[AX4, 'This table has one exit and poor cover.'], [Brack, 'It’s for eating at.'], [AX4, 'That is when I would attack it.']],
    [[AX4, 'I have locked the biscuits.'], [Brack, 'Who from?'], [AX4, 'I was not given a list. Everyone.']],
  ],
  [Dutch]: [
    [[Dutch, 'Pass me that spring, love. Slowly.'], [Brack, 'Is it live?'], [Dutch, 'It’s a toaster. Slowly, though.']],
    [[Dutch, 'Thirty years, and I’ve never lost a finger.'], [Brack, 'You’ve lost an eyebrow.'], [Dutch, 'Nobody pays you by the eyebrow.']],
  ],
  [Ossa]: [
    [[Ossa, 'Your cook has insulted this fish.'], [Brack, 'It isn’t fish.'], [Ossa, 'Then he has insulted me.']],
    [[Ossa, 'The boy asked me to teach him the sword.'], [Brack, 'Is he any good?'], [Ossa, 'He has hit the lamp. The lamp was behind him.']],
  ],
  [Psalm]: [
    [[Psalm, 'I still do a service on Sundays.'], [Brack, 'Does anybody come?'], [Psalm, 'Grist does. Grist asks very good questions.']],
    [[Psalm, 'Somebody has confessed to the biscuits.'], [Brack, 'Who?'], [Psalm, 'I can’t tell you. There were six of them.']],
  ],
  [Juno]: [
    [[Juno, 'Somebody out there’s reading the shipping forecast.'], [Brack, 'There’s no shipping.'], [Juno, 'I know. He’s very calm about it.']],
    [[Juno, 'I wrote home.'], [Brack, 'What did you say?'], [Juno, 'That you’re all taller than you are.']],
  ],
  [Moth]: [
    [[Moth, 'Which shelf’s mine?'], [Brack, 'The one with your hat on it.'], [Moth, 'I put it there to see if anybody’d move it.']],
    [[Moth, 'When I was a raider we never had a table.'], [Brack, 'What did you eat off?'], [Moth, 'Whoever was nearest the wall.']],
  ],
  [Mule]: [
    [[Mule, 'THIS UNIT HAS BEEN GIVEN A PILLOW.'], [Brack, 'Do you like it?'], [Mule, 'IT WEIGHS NOTHING. THIS UNIT IS CARRYING IT ANYWAY.']],
    [[Mule, 'QUERY. WHAT IS A DAY OFF.'], [Brack, 'It’s when you don’t lift anything.'], [Mule, 'UNDERSTOOD. WHEN DOES IT STOP.']],
  ],
  [Yale]: [
    [[Yale, 'I’ve made my bunk, sir. Captain.'], [Brack, 'We don’t do inspections.'], [Yale, 'I know. I did one anyway. I passed.']],
    [[Yale, 'Is there a rota for the washing up?'], [Brack, 'There’s Grist.'], [Yale, 'I’ve drawn one up. Grist’s on it every day. It asked me to.']],
  ],
  [Tally]: [
    [[Tally, 'You own eleven spoons, Captain.'], [Brack, 'Is that good?'], [Tally, 'You owned twelve on Tuesday.']],
    [[Tally, 'I’ve costed the tea.'], [Brack, 'Please don’t tell me.'], [Tally, 'I’ve put it under ammunition.']],
  ],
  [Vohn]: [
    [[Vohn, 'I had a chair on my flagship. Nobody else could sit in it.'], [Brack, 'Do you miss it?'], [Vohn, 'It was a terrible chair.']],
    [[Vohn, 'The small one beat me at cards.'], [Brack, 'Sira cheats.'], [Vohn, 'So did I. That’s what troubles me.']],
  ],
}
const sore: Record<number, string> = {
  [Hask]: 'I am resting. It is an order, and I do not like it.', [Teller]: 'I’m a very bad patient. I’ve told myself so.', [Grist]: 'I have put my own name in the book. In pencil.',
  [AX4]: 'Damage noted. The hatch is unguarded. That is the part I mind.', [Dutch]: 'I’ve had worse off a kettle, love.', [Ossa]: 'The other one looks worse. I made certain of it.',
  [Psalm]: 'I’m told I’ll mend. I’ve told people that. It’s different from this end.', [Moth]: 'I’ve got my own chart! It says “stop getting up”.', [Mule]: 'UNIT UNDER REPAIR. PLEASE LIFT SOMETHING FOR IT.',
  [Yale]: 'I’m fine to go, Captain. I can’t feel the leg at all.', [Tally]: 'I’ve itemised the bandages. You’ve been overcharged.', [Vohn]: 'I’ve been shot by better. I was hoping you wouldn’t ask who.',
}
export function word(g: Campaign, id: number): Line[] {
  const t = g.tale!, at = whereabouts(g), m = t.watch
  if (at[id] === 'sickbay' && sore[id]) return [[id, sore[id]]]
  // Somebody who trusts them has been taken.
  const missing = m && m.prisoner >= 0 && m.bonds.some((k) => k.split(':').map(Number).sort().join() === [id, m.prisoner].sort().join())
  if (isRecruit(id) && !missing) return [[id, recruit(id)!.says], [Brack, 'So you said.']]
  if (missing && id !== Mule) return [[id, profiles[m.prisoner].name + '’s cup is still out.'], [Brack, 'Leave it there.'], [id, 'Nobody was going to move it.']]
  if (t.heard.includes('draughts.done') && t.mission % 2 && !t.lost.includes(Hask) && !t.lost.includes(Teller)) {
    if (id === Hask) return [[Hask, 'I have taught the board to survive a direct hit.'], [Brack, 'And the pieces?'], [Hask, 'Two are missing. I suspect the medic.']]
    if (id === Teller) return [[Teller, 'Two of the pieces are in my pocket.'], [Brack, 'Why?'], [Teller, 'So there’s a reason to come and see me.']]
  }
  // Nobody jokes about somebody who's just died.
  const chats = small[id] ?? [], fits = (chat?: Line[]) => chat && !chat.some(([, line]) => about(line, t.lost))
  return [chats[t.mission % 2], chats[(t.mission + 1) % 2]].find(fits) ?? []
}

const keeps: Record<number, [string, string]> = {
  [Sira]: ['A pack of cards', 'There are five queens in it. She says that’s how many it came with.'],
  [Juno]: ['A reel of tape', 'It’s labelled “nobody”. It’s forty minutes long, and she’s listened to all of it.'],
}
// What's on somebody's shelf. The bold part of the locker text is for the locker.
export function keepsake(g: Campaign, id: number) {
  const t = g.tale!
  if (id === Juno && t.heard.includes('dock.reply')) return {
    name: 'A reel of tape', picture: '',
    text: t.heard.includes('dock.private') ? 'A photograph of a kitchen door is tucked into the case. Juno can point to every screw.' : 'She’s spliced three navies into a single roll. On the box, in pencil, “People still looking”.',
  }
  let extra = ''
  if ((id === Hask || id === Teller) && ruleOf(g)) {
    const fixed = t.heard.includes('draughts.done')
    const note = id === Hask ? (fixed ? 'A spare peg for Teller’s board.' : 'A washer from the mess table. Teller’s been looking for that.')
      : (fixed ? 'A paper pattern for a travel board. Two bunks wide.' : ruleOf(g) === 'tea' ? 'A sketch of a kettle with a much shorter fuse.' : 'A tracing of Hask’s hand. Evidence, apparently.')
    extra = ' ' + note
  }
  const story = stories.find((a) => a.who === id && t.heard.includes('crew.' + a.job + '.read'))
  if (story) extra += ' ' + (chosenPath(g, story)?.item ?? '')
  if (keeps[id]) return { name: keeps[id][0], text: keeps[id][1] + extra, picture: '' }
  if (!lockers[id]) return { name: 'One bag', text: 'It’s still packed.', picture: '' }
  const [name, before, after] = lockers[id].keep
  return { name, text: (t.keepsakes.includes(id) && after ? after : before).replace(/ <b>.*<\/b>/, '') + extra, picture: 'item-keep' + id }
}

const drawn: Record<number, string> = {
  [Sira]: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c0907" stroke-width="3"><rect x="12" y="14" width="26" height="38" rx="3" fill="#d8c8a4" transform="rotate(-14 25 33)"/><rect x="27" y="14" width="26" height="38" rx="3" fill="#efe0bd" transform="rotate(10 40 33)"/></g><path d="M41 25l7 9-8 9-6-10z" fill="#a4321c"/></svg>',
  [Juno]: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c0907" stroke-width="3"><circle cx="31" cy="31" r="22" fill="#8d8069"/><path d="M50 41q8 8 4 17l-9-3q3-6-2-9z" fill="#4a3423"/><circle cx="31" cy="17" r="5" fill="#1a1410"/><circle cx="19" cy="38" r="5" fill="#1a1410"/><circle cx="43" cy="38" r="5" fill="#1a1410"/><circle cx="31" cy="31" r="4" fill="#d8c8a4"/></g></svg>',
}
// The thing itself, drawn here if nobody's painted it.
export const keepIcon = (g: Campaign, id: number, art: (name: string) => string) => {
  const { picture } = keepsake(g, id)
  return picture ? `<img src="${art(picture)}" alt="">` : drawn[id] ?? ''
}
