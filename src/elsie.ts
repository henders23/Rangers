import { shot } from './cinematics.ts'
import type { Beat } from './pages.ts'
import type { Tale } from './tale.ts'
import type { Tactical } from './tactics.ts'
import type { Frame } from './watch.ts'

// The last thing in the game. It won't burn while there's one line open, and the line's Post Forty: the little
// girl that Brack switched off eleven years ago. He can do it again, or he can stay on until she says good night.
// Hold the room and staying's another round. Burn the ship and there's no time to fetch anything off her.
// Nobody says her name before Vance does, after Mission 10.
// The comics read this, so it mustn't import anything that reads the comics.
const Brack = 0, Juno = 9
export const elsie = 'Elsie', munoz = 'Munoz, on the radio'
export type Elsie = 'on' | 'off'
export const validElsie = (e: Elsie | undefined) => e === undefined || e === 'on' || e === 'off'
type Heard = Partial<Pick<Tale, 'watch'>>
export const stayed = (t: Heard) => t.watch?.elsie === 'on'
export const switched = (t: Heard) => t.watch?.elsie === 'off'
// No photographs and no badge. They were on the ship.
export const leftAboard = (t: Partial<Pick<Tale, 'watch' | 'heart'>>) => t.heart === 'ship' && stayed(t)

export const calling: Beat[] = [
  { illustration: 'every-call', cast: [munoz, Juno], lines: [
    [munoz, 'It won’t burn! There’s still a line open!'],
    [Juno, 'Just the one. It’s Post Forty, Captain.'],
  ] },
  shot('picket', { seconds: 5.5, score: '', overlay: 'signal', cue: ['radio', 0.3, 1] }, '“Hello? I’m six on Tuesday.”', '“Can you hear me?”'),
  { illustration: 'radio-on', cast: [elsie, Juno], lines: [
    [elsie, 'My dad says somebody always answers.'],
    [Juno, 'You’ve still got the knob. Switch her off, and it’s done.'],
  ] },
]
export const answers = { off: 'Switch it off', on: 'Stay on the line' }
export const price = { ship: 'There’s no time to fetch anything off the ship', line: 'One more round. Anybody down at the end dies' }
export const click: Beat[] = [
  shot('forty-switch', { seconds: 3.4, score: '', overlay: 'cut', cue: ['click', 0.5, 0.8] }, '“Can you hear—”'),
]
export const hello: Beat[] = [
  { cast: [elsie, Brack], lines: [
    [Brack, 'I can hear you, Elsie.'],
    [elsie, 'Oh! Are you coming to my party?'],
    [Brack, 'Tell me about it.'],
  ] },
]
// While they hold the room for one more round.
export const chat: [key: string, who: number | string, line: string][] = [
  ['elsie1', elsie, 'What’s that banging? Is it the party?'],
  ['elsie2', Brack, 'They’re moving the chairs. What sort of cake?'],
]
export const goodnight: Beat[] = [
  { cast: [elsie, Brack], lines: [
    [elsie, 'There’s a cake. It’s got a rocket on it.'],
    [Brack, 'Who else is coming?'],
    [elsie, 'Just you.'],
  ] },
  { cast: [elsie, Brack], lines: [
    [elsie, 'Are you still there?'],
    [Brack, 'I’m still here.'],
    [elsie, 'All right. Night night.'],
  ] },
  shot('forty-cup', { seconds: 4, score: '', overlay: 'dark' }),
]

// When the cable's in and they've held for six rounds. Asked once a try.
export const interrupts = (t: Tactical, saved: Tale | undefined) => !!saved?.watch && t.holding && !t.line && !!t.fuse && t.round === t.fuse - 1
export function stay(t: Tactical, how: Elsie) {
  t.line = how
  if (how === 'on') t.fuse++
}
export const settle = (g: { tale?: Tale }, t: Tactical | undefined, won: boolean) => {
  if (won && t?.line && g.tale?.watch) g.tale.watch.elsie = t.line
}
// Burn the ship and she rings once you've decided. Not in a campaign that had already finished.
const over = (t: Tale) => t.mission === 12 && t.step === 'home' && !!t.watch && !t.heard.includes('end')
export const due = (t: Tale) => over(t) && t.heart === 'ship' && !t.watch!.elsie
export const saying = (t: Tale) => over(t) && stayed(t) && !t.heard.includes('night-night')

// The last page of all.
export const quiet = (t: Heard): Beat[] => stayed(t) ? [
  { cast: [Juno, Brack], lines: [[Juno, 'It’s Tuesday, Captain.'], [Brack, 'I know.']] },
] : switched(t) ? [shot('forty-cup', { seconds: 6, score: '', overlay: 'dark' }, 'It’s quiet at night now.')] : []
export const elsieCoda = (t: Heard): Frame[] => stayed(t)
  ? [{ act: 12, picture: 'forty-cup', title: 'Six on Tuesday', text: 'There’s a cake every year. It’s got a rocket on it. Nobody asks whose it is.' }]
  : switched(t) ? [{ act: 12, picture: 'forty-switch', title: 'Post Forty', text: 'Nobody’s calling from there any more. Brack still sits up and listens.' }] : []
