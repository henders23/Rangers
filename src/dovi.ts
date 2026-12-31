import type { Battle } from './battle.ts'
import { shot } from './cinematics.ts'
import type { Beat } from './pages.ts'
import type { Tale } from './tale.ts'
import type { Frame } from './watch.ts'

// Sira's cousin Dovi rings her at bad moments. It's always about the cake, and she always says he'll ring back.
// Then he rings in the middle of the battle at Anchor-Point, and it isn't. Put him through and Sira's not flying
// while she talks, but Halfway gets a warning. Let it ring, and nobody hears what he wanted until it's over.
// The comics read this, so it mustn't import anything that reads the comics.
const Brack = 0, Sira = 4, Juno = 9
// Nobody sees him this time. His picture's always got a cake in it.
export const dovi = 'Dovi on the phone'
export const during = 'tale-black'
export type Dovi = 'through' | 'left'
export const validDovi = (d: Dovi | undefined) => d === undefined || d === 'through' || d === 'left'
type Heard = Partial<Pick<Tale, 'watch'>>
export const warned = (t: Heard) => t.watch?.dovi === 'through'
export const missed = (t: Heard) => t.watch?.dovi === 'left'
export const boatsOff = (t: Heard) => (warned(t) ? 'Forty-one' : 'Nineteen')

// Once there's one ship left, and time to hear what the caretaker's got to say about it. If she's nearly done for, straight away.
export const pause = 3
export function rings(b: Battle, id: string, t: Tale | undefined, since: number) {
  if (id !== during || !t?.watch || t.watch.dovi || b.hp <= 0) return false
  const left = b.enemies.filter((e) => e.hp > 0 && !e.captured)
  return left.length === 1 && (b.elapsed - since >= pause || left[0].hp <= left[0].max * 0.4)
}
// What it costs to have nobody at the helm. It won't finish you by itself.
export const blocks = 4
const floor = 3
export const cost = (b: Battle) => Math.max(0, Math.min(blocks, b.hp - floor))
export function answerDovi(t: Tale, b: Battle, how: Dovi) {
  if (t.watch!.dovi) return
  t.watch!.dovi = how
  if (how === 'left') return
  const off = cost(b)
  b.hp -= off
  b.event = 'Nobody was flying. −' + off + ' hull.'
}

export const ringing: Beat[] = [
  { illustration: 'juno-answers', cast: [Juno, Sira], lines: [
    [Juno, 'It’s Dovi, for Sira. He says it’s urgent.'],
    [Sira, 'He always says it’s urgent.'],
  ] },
]
export const answers = { through: 'Put him through', left: '“He’ll ring back.”' }
export const through: Beat[] = [
  { cast: [dovi, Sira], lines: [
    [Sira, 'Dovi, if this is about the cake.'],
    [dovi, 'Sira? All the stars have gone out.'],
  ] },
  { cast: [dovi, Sira], lines: [
    [Sira, 'Ring the bell. Get everybody to the boats.'],
    [dovi, 'What, everybody?'],
    [Sira, 'Everybody. Don’t stop ringing it.'],
  ] },
  { cast: [dovi, Sira], lines: [
    [dovi, 'Are you coming?'],
    [Sira, 'Keep ringing it, Dovi.'],
  ] },
]
// Back in the fight.
export const after: Record<Dovi, [key: string, who: number, line: string][]> = {
  through: [['dovi1', Sira, 'I’ve got her. I’ve got the helm.']],
  left: [['dovi1', Sira, 'Not now. He’ll ring back.'], ['dovi2', Juno, 'He’s stopped ringing.']],
}

// What the caretaker does to Halfway, and what's different about it.
export const nell = (t: Heard) => (warned(t) ? '“Brack? It’s Nell. Somebody’s ringing the bell. About that tab…”' : '“Brack? It’s Nell. About that tab of yours…”')
export const bell = (t: Heard): Beat[] => warned(t) ? [
  { cast: [Juno, Sira], lines: [[Juno, 'Forty-one boats got off. They all heard a bell.'], [Sira, 'I can’t hear it now.']] },
] : []
export const tape = (t: Heard): Beat[] => missed(t) ? [
  { cast: [Juno, Brack], lines: [
    [Juno, 'He did ring back, Captain. I was busy.'],
    [Juno, 'I’ve got eleven seconds of him on tape.'],
    [Brack, 'Does she know?'],
  ] },
] : []
// In the mess that night. Nothing if he never rang.
export const mess = (t: Heard) => missed(t) ? {
  lines: [[Sira, 'Did Dovi ring again?'], [Juno, 'Once.'], [Sira, 'Was it about the cake?']] as [number, string][],
  replies: [
    { say: 'No.', back: [[Sira, 'Oh.']] as [number, string][] },
    { say: 'I should have put him through.', back: [[Sira, 'I’m the one who said he’d ring back.']] as [number, string][] },
  ],
} : warned(t) ? {
  lines: [[Juno, 'One of the boats has got a bell on it.'], [Sira, 'It isn’t his.']] as [number, string][],
  replies: [
    { say: 'Forty-one boats, Sira. That was him.', back: [[Sira, 'He thought I was coming.']] as [number, string][] },
    { say: 'What did he say, at the end?', back: [[Sira, '“Is this loud enough?”']] as [number, string][] },
  ],
} : undefined
// On the way into Mission 7. Either she's got no plan, or she's got nothing to say.
export const helm = (t: Heard): Beat[] => missed(t) ? [
  { cast: [Brack, Sira], lines: [
    [Brack, 'You’ve usually got a plan, Sira.'],
    [Sira, 'I’ve played the tape. It wasn’t about the cake.'],
  ] },
  { cast: [Brack, Sira], lines: [
    [Sira, 'Then he says, “It’s all right. I’ll ring back.”'],
    [Sira, 'Ask somebody else for a plan.'],
  ] },
] : warned(t) ? [
  { cast: [Brack, Sira], lines: [[Brack, 'You’ve not said a word since Halfway.'], [Brack, 'You don’t have to.']] },
] : []
// She flies all of Mission 7 without a word.
export const silent = (t: Pick<Tale, 'mission'> & Heard) => warned(t) && t.mission === 7
export const noPlan = (t: Pick<Tale, 'mission'> & Heard) => missed(t) && t.mission === 7

// The Harvester's got every call that nobody answered.
export const inThere = (t: Heard): Beat[] => missed(t) ? [
  shot('every-call', { seconds: 4.5, score: '', overlay: 'signal', cue: ['radio', 0.24, 1] }, '“It’s all right. I’ll ring back.”'),
  { cast: [Juno, Brack], lines: [[Juno, 'That’s Dovi.'], [Brack, 'Don’t tell Sira.']] },
] : []
export const doviCoda = (t: Heard): Frame[] => missed(t)
  ? [{ act: 12, picture: 'juno-answers', title: 'Eleven seconds', text: 'Sira picks up on the first ring now. It’s usually somebody selling insurance.' }]
  : warned(t) ? [{ act: 12, picture: 'market-close', title: 'Forty-one boats', text: 'Every one of them’s got a bell on it now. Sira paid for the bells.' }] : []
