import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { calls, type Call } from './sidejobs.ts'
import type { Tactical, Unit } from './tactics.ts'
import { port, tank } from './voyage.ts'
import { ink } from './watch.ts'
import { callerLetter, readCaller } from './callers.ts'
import { berthLetter, readBerth } from './berth.ts'

// Somebody calls for help in the middle of a job. You can go, you can tell them you're not coming,
// or you can say nothing. Each of those is remembered once and comes back at the next port.
const decks: Record<string, string> = { 'tale-forge': 'forge', 'tale-hall': 'hall' }
export type Fate = 'safe' | 'warned' | 'lost'
export type Hail = { how: Fate; told: boolean }
export type Hails = Record<string, Hail>
export const validHails = (all: Hails | undefined) =>
  all === undefined ||
  (!!all && typeof all === 'object' && !Array.isArray(all) &&
    Object.entries(all).every(([id, h]) => Object.hasOwn(calls, id) && !!h && ['safe', 'warned', 'lost'].includes(h.how) && typeof h.told === 'boolean'))
// The first one was kept on its own, before there were two.
export function upgradeHails(m: { hail?: Hail | null; hails?: Hails }) {
  if (m.hail && !m.hails?.forge) m.hails = { ...m.hails, forge: m.hail }
  delete m.hail
}

const unanswered = (g: Campaign, id: string) => {
  const name = decks[id], m = g.tale?.watch
  return name && m && !m.hails?.[name] ? name : undefined
}
// What's on the page before you go down.
export function hailTip(g: Campaign, id: string) {
  const name = unanswered(g, id)
  return name && calls[name].tip
}
export function hail(g: Campaign, t: Tactical, id: string) {
  const name = unanswered(g, id)
  if (!name) return
  t.side = { id: name, pos: calls[name].at, by: calls[name].by + Number(g.tale!.watch!.mode === 'Story'), state: 'open' }
}
export const call = (t: Tactical): Call | undefined => (t.side ? calls[t.side.id] : undefined)
export const calling = (t: Tactical) => (t.side?.state === 'open' && call(t) ? t.side : undefined)
// On Coyote some of the doors are wired.
export const wired = (t: Tactical) => !!call(t)?.alarm && t.detail?.mode === 'Coyote'
export const price = (t: Tactical) => (wired(t) ? ' · Sets off an alarm. One more of them, next round' : '')
// Whatever they try instead takes a while, so a no has to come early to be worth anything.
export const canRefuse = (t: Tactical) => !!calling(t) && t.side!.by - t.round >= call(t)!.notice

// The round somebody could have the door open, if nothing gets in the way. `far` is how far every tile is
// from the room, `doors` is how many shut ones they'd have to stop at.
export function soonest(t: Tactical, u: Unit, steps: number, stride: number, doors: number) {
  const need = Math.ceil(Math.max(0, steps - 1) / stride) + doors
  // Opening up takes a whole turn, so it can't share one with the walk.
  if (!need) return t.round + Number(u.ap < 2)
  return t.round + 1 + Math.ceil(Math.max(0, need - u.ap) / 2)
}

// Written down the first time it's settled, win or lose. A fight you leave while they're still
// waiting settles nothing, and they'll be there next time.
export function settleHail(g: Campaign, t: Tactical, id: string, won: boolean) {
  const name = unanswered(g, id), s = t.side
  if (!name || !s) return
  const how: Fate | undefined = s.state === 'good' || (s.state === 'open' && won) ? 'safe' : s.state === 'bad' ? 'warned' : s.state === 'lost' ? 'lost' : undefined
  if (!how) return
  const m = g.tale!.watch!, c = calls[name]
  m.hails = { ...m.hails, [name]: { how, told: false } }
  ink(g, c.picture, c.name, how === 'safe' ? c.good.after : how === 'warned' ? c.bad.after : c.missed)
}

type Letter = { title: string; picture: string; text: string[]; button: string; ask?: string }
const letters: Record<string, Record<Fate, Letter>> = {
  forge: {
    safe: {
      title: 'Dorrie Tamm',
      picture: 'coolant-door',
      text: [
        'There’s a woman on the dock with two old men and a fuel hose. “You opened the door,” she says. “I’m Dorrie. That’s Wick, that’s Fen. We do engines.”',
        'They’ve already started. Munoz has been told to sit down.',
      ],
      button: 'Let them get on with it<small>Full tank. Up to 60 hull mended.</small>',
    },
    warned: {
      title: 'A message from Wick',
      picture: 'wick-duct',
      text: [
        '“You said no and you said it quick, so we tried the duct. I’m the thin one. Dorrie pushed me up and told me to keep going.”',
        '“She wasn’t angry. She said at least somebody had told us. I thought you’d want to know which of us it was.”',
      ],
      button: 'Keep the message',
    },
    lost: {
      title: 'Forty minutes of tape',
      picture: 'face-tamm',
      text: [
        'The harbour office has a tape from the forge’s coolant room. It’s addressed to whoever was on the radio that day.',
        'It’s mostly Dorrie Tamm telling the other two that you’re probably on your way.',
      ],
      button: 'Keep the tape',
    },
  },
  hall: {
    safe: {
      title: 'Nine recruits',
      picture: 'nine-recruits',
      text: [
        'There’s a crate of Krell hull plate on the dock, and nine recruits sitting on it. The oldest is about nineteen.',
        '“It’s ours,” she says. “We took it with us. We’d like it to be on a ship that stops.”',
      ],
      button: 'Take the plate<small>One level of armour. 400 CR instead, if there’s no room for more.</small>',
    },
    warned: {
      title: 'Three recruits',
      picture: 'three-recruits',
      text: [
        'Three of the nine from the armoury are waiting at the dock. They want to know what it was for.',
        'You tell them it worked. They write that down, to take to six families.',
      ],
      button: 'Tell them the names were read out',
    },
    lost: {
      title: 'A recording from the hall',
      picture: 'listening',
      text: [
        'Somebody’s sold the harbour office a recording from the War-Hall. It’s the drum, and then it’s the drum with nine more people on it.',
        'Hask listens to all of it. One of them’s slightly late every time. “That one was trying,” Hask says.',
      ],
      button: 'Turn it off',
    },
  },
}
// Oldest first, one at a time.
const waiting = (g: Campaign) => Object.entries(g.tale?.watch?.hails ?? {}).find(([, h]) => !h.told)
export function letter(g: Campaign): Letter | undefined {
  const t = g.tale, next = waiting(g)
  if (!t || t.step !== 'home' || t.news || t.trip || !port(t)) return
  return berthLetter(g) ?? callerLetter(g) ?? (next && letters[next[0]][next[1].how])
}
export function readLetter(g: Campaign) {
  const l = letter(g), t = g.tale
  if (!l || !t) return false
  if (readBerth(g)) return true
  if (readCaller(g)) {
    ink(g, l.picture, l.title, l.text.at(-1)!)
    return true
  }
  const [name, h] = waiting(g)!
  h.told = true
  if (h.how === 'safe' && name === 'forge') {
    t.fuel = tank
    g.hull = Math.min(maxHull(g), g.hull + 60)
  }
  if (h.how === 'safe' && name === 'hall') {
    if (g.level.armor < 3) g.level.armor++
    else g.credits += 400
  }
  ink(g, l.picture, l.title, l.text.at(-1)!)
  return true
}
