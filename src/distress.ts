import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { callFor } from './sidejobs.ts'
import type { Tactical, Unit } from './tactics.ts'
import { port, tank } from './voyage.ts'
import { ink } from './watch.ts'

// Somebody calls for help in the middle of a job. You can go, you can tell them you're not coming,
// or you can say nothing. Each of those is remembered once and comes back at the next port.
const decks = ['tale-forge']
export type Fate = 'safe' | 'warned' | 'lost'
export type Hail = { how: Fate; told: boolean }
export const validHail = (h: Hail | null | undefined) =>
  h === undefined || h === null || (typeof h === 'object' && ['safe', 'warned', 'lost'].includes(h.how) && typeof h.told === 'boolean')

const unanswered = (g: Campaign, id: string) => decks.includes(id) && !!g.tale?.watch && !g.tale.watch.hail
// What's on the page before you go down.
export const hailTip = (g: Campaign, id: string) => (unanswered(g, id) ? callFor('forge').tip : undefined)

export function hail(g: Campaign, t: Tactical, id: string) {
  if (!unanswered(g, id)) return
  const call = callFor('forge'), { mode } = g.tale!.watch!
  t.side = { id: 'forge', pos: call.at!, by: call.by + Number(mode === 'Story'), state: 'open' }
}
export const calling = (t: Tactical) => (t.side?.state === 'open' && callFor(t.side.id)?.duct ? t.side : undefined)
// The duct takes them a while, so a no has to come early to be worth anything.
export const canRefuse = (t: Tactical) => !!calling(t) && t.side!.by - t.round >= callFor(t.side!.id).duct!
export function refuse(t: Tactical) {
  if (!canRefuse(t)) return false
  t.side!.state = 'bad'
  t.log = callFor(t.side!.id).bad.log
  return true
}

// The round somebody could have the door open, if nothing gets in the way. `far` is how far every tile is
// from the room, `doors` is how many shut ones they'd have to stop at.
export function soonest(t: Tactical, u: Unit, steps: number, stride: number, doors: number) {
  const need = Math.ceil(Math.max(0, steps - 1) / stride) + doors
  // Opening up takes a whole turn, so it can't share one with the walk.
  if (!need) return t.round + Number(u.ap < 2)
  return t.round + 1 + Math.ceil(Math.max(0, need - u.ap) / 2)
}

// Written down the first time it's settled, win or lose. A fight you leave while they're still
// breathing settles nothing, and they'll be there next time.
export function settleHail(g: Campaign, t: Tactical, id: string, won: boolean) {
  const m = g.tale?.watch, s = t.side
  if (!m || !unanswered(g, id) || !s) return
  const how: Fate | undefined = s.state === 'good' || (s.state === 'open' && won) ? 'safe' : s.state === 'bad' ? 'warned' : s.state === 'lost' ? 'lost' : undefined
  if (!how) return
  m.hail = { how, told: false }
  const call = callFor(s.id)
  ink(g, 'forgewindow', call.name, how === 'safe' ? call.good.after : how === 'warned' ? call.bad.after : call.missed)
}

const letters: Record<Fate, { title: string; picture: string; text: string[]; button: string }> = {
  safe: {
    title: 'Dorrie Tamm',
    picture: 'scene-errand',
    text: [
      'There’s a woman on the dock with two old men and a fuel hose. “You opened the door,” she says. “I’m Dorrie. That’s Wick, that’s Fen. We do engines.”',
      'They’ve already started. Munoz has been told to sit down.',
    ],
    button: 'Let them get on with it<small>Full tank. Up to 60 hull mended.</small>',
  },
  warned: {
    title: 'A message from Wick',
    picture: 'mug',
    text: [
      '“You said no and you said it quick, so we tried the duct. I’m the thin one. Dorrie pushed me up and told me to keep going.”',
      '“She wasn’t angry. She said at least somebody had told us. I thought you’d want to know which of us it was.”',
    ],
    button: 'Keep the message',
  },
  lost: {
    title: 'Forty minutes of tape',
    picture: 'listening',
    text: [
      'The harbour office has a tape from the forge’s coolant room. It’s addressed to whoever was on the radio that day.',
      'It’s mostly Dorrie Tamm telling the other two that you’re probably on your way.',
    ],
    button: 'Keep the tape',
  },
}
export function letter(g: Campaign) {
  const t = g.tale, h = t?.watch?.hail
  return t && h && !h.told && t.step === 'home' && !t.news && !t.trip && port(t) ? letters[h.how] : undefined
}
export function readLetter(g: Campaign) {
  const l = letter(g), t = g.tale
  if (!l || !t) return false
  t.watch!.hail!.told = true
  if (t.watch!.hail!.how === 'safe') {
    t.fuel = tank
    g.hull = Math.min(maxHull(g), g.hull + 60)
  }
  ink(g, l.picture, l.title, l.text.at(-1)!)
  return true
}
