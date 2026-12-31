import { shot } from './cinematics.ts'
import { leftAboard, quiet } from './elsie.ts'
import { focus, label, note, pane, portrait, together, type Beat,  } from './pages.ts'
import { saidFor } from './eulogies.ts'
import { profiles } from './roster.ts'
import type { Tale } from './tale.ts'
import { assessor, rusk, wray } from './act3.ts'

// The comics for Missions 10 to 12, and the end. missions.ts says when each one plays.
const Brack = 0, Sira = 4, Juno = 9, Moth = 10, Vohn = 14
export const munoz = 'Munoz, on the radio', skarn = 'Skarn'

// Everybody who died, in the order they did, with what the Captain said for them. Four to a page.
const row = 4
export function rollCall(lost: number[], fallen?: Tale['fallen']): Beat[] {
  return Array.from({ length: Math.ceil(lost.length / row) }, (_, n) => {
    const some = lost.slice(n * row, n * row + row), alone = some.length === 1
    const wide = alone ? 770 : (1560 - 20 * (some.length - 1)) / some.length
    const panels = some.map((id, i) => {
      const x = 20 + (i + Number(alone)) * (wide + 20), { name } = profiles[id]
      return focus('50% 12%', pane(portrait(id)!, name + '.', [x, 23, wide, 854], label(x + 18, 41, Math.min(wide - 36, 60 + name.length * 17), name), note(x + 18, 690, wide - 36, saidFor(id, fallen))))
    })
    return together(alone ? [focus('18% 50%', pane('list', 'Juno reads out the last name on the list.', [20, 23, 770, 854])), ...panels] : panels)
  })
}
// There wasn't time to go back for the photographs, so there's only the names.
export const bareWall = (lost: number[]): Beat[] => [
  { picture: 'list', caption: ['The photographs were on the mess wall.', 'Nobody had time to go back for them.'] },
  ...Array.from({ length: Math.ceil(lost.length / 6) }, (_, n): Beat => shot('', { seconds: 5, score: '' }, lost.slice(n * 6, n * 6 + 6).map((id) => profiles[id].name + '.').join(' '))),
]
// The end. Who's in it depends on who's left.
export const ending = (t: Pick<Tale, 'heart' | 'lost' | 'pods'> & Partial<Pick<Tale, 'watch' | 'fallen'>>): Beat[] => {
  const witness = t.lost.includes(Moth) ? Sira : Moth
  return [
    { picture: 'secondsun', caption: ['The Harvester goes up like a second sun.', 'Every radio in the galaxy goes quiet.', 'Then, one at a time, people start to answer.'] },
    ...(t.lost.length ? [
      { illustration: 'list', cast: [Juno, Brack], lines: [[Juno, 'I’ve got the list, Captain.'], [Brack, 'Read it out.']] },
      ...(leftAboard(t) ? bareWall(t.lost) : rollCall(t.lost, t.fallen)),
    ] satisfies Beat[] : []),
    t.heart === 'line'
      ? { illustration: 'sheout', cast: [munoz, Sira], lines: [
        [munoz, 'She’s out! Backwards, and on fire, but she’s out!'],
        [Sira, 'You’re welcome.'],
      ] }
      : { illustration: witness === Moth ? 'shelost' : 'secondsun', cast: [witness, munoz], lines: [
        [witness, 'So that’s it? She’s gone?'],
        [munoz, 'They were due to cut her up at dawn.'],
        [witness, 'So she was late.'],
      ] },
    { illustration: 'they-just-stopped', cast: [wray, Brack], lines: [
      [wray, 'The war’s over, Captain. Nobody signed anything. They just stopped.'],
      [Brack, 'Who stopped first?'],
      [wray, 'Nobody will say. I think they’re embarrassed.'],
    ] },
    ...(t.pods === 'covered' ? [{ illustration: 'peace-talks', cast: [rusk, Brack], lines: [
      [rusk, 'They’ve asked me to run the peace talks.'],
      [Brack, 'Did you volunteer?'],
      [rusk, 'I was at lunch.'],
    ] }] satisfies Beat[] : []),
    leftAboard(t) ? { picture: 'waiting', caption: ['Vance’s badge was on the ship too. Brack said it anyway.', '“That’s it done, sir.”'] } : { picture: 'farewell', caption: ['Brack let Vance’s badge go, where the Harvester used to be.', '“That’s it done, sir.”'] },
    t.heart === 'line'
      ? { illustration: 'drinks', cast: [skarn, Brack], lines: [
        [Brack, 'Hey Skarn, what you got for us today?'],
        [skarn, 'A small job. It pays very badly.'],
        [Brack, 'We’ll take it. Drinks first.'],
      ] }
      : { illustration: 'drinks', cast: [skarn, Brack], lines: [
        [Brack, 'Hey Skarn, what you got for us today?'],
        [skarn, 'A small job. It comes with a ship. The ship’s terrible.'],
        [Brack, 'We’ll take it. Drinks first.'],
      ] },
    ...quiet(t),
  ]
}
