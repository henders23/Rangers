import type { Beat, Line } from './pages.ts'
import type { Tale } from './tale.ts'
import type { Frame } from './watch.ts'

// Three people who ring up for help, once each, when you land somewhere. Whatever you tell them, something in
// the game is different afterwards, and you hear about it. Hollis is in hollis.ts.
// watch.ts reads this, so it mustn't import anything that runs.
const Brack = 0, Munoz = 'Munoz', Juno = 9
export type Caller = 'tug' | 'bride' | 'nurse'
// `at` is the mission it was after, and `lost` is how many you'd lost by then. `saved` is who the nurse brought back.
type Answer = { did: boolean; at: number; lost: number; saved?: number; told?: true }
export type Strangers = Partial<Record<Caller, Answer>>
type Heard = Partial<Pick<Tale, 'watch'>>
const said = (t: Heard, who: Caller) => t.watch?.strangers?.[who]

type Call = {
  // Its number in a save. There used to be sixteen of these.
  n: number
  from: number
  to: number
  title: string
  picture: string
  said: Line[]
  ask: string
  yes: { label: string; terms: string[]; after: string }
  no: { label: string; terms: string[]; after: string }
  cost: { fuel?: number; credits?: number; hull?: number }
}
export const calls: Record<Caller, Call> = {
  tug: {
    n: 14, from: 2, to: 3, title: 'Change of name', picture: 'call-tug', ask: 'What do we tell them?', cost: { credits: 90 },
    said: [
      ['The tug', 'Kestrel 9, this is Kestrel 9. I can explain.'],
      ['The tug', 'I painted your name on so the raiders would leave me alone. They’ve stopped leaving me alone.'],
    ],
    yes: { label: 'Pay for a new coat of paint', terms: ['−90 CR', 'They’ll patch us up once, in a ship fight that’s going badly'], after: 'We bought the tug some paint. They’ve picked a different name.' },
    no: { label: 'Tell them it suits them', terms: ['The raiders chase them instead of us', 'No raiders on any lane for two missions'], after: 'We left our name on the tug. The raiders have gone after it.' },
  },
  bride: {
    n: 1, from: 6, to: 7, title: 'Half a wedding', picture: 'call-wedding', ask: 'Do we tow them?', cost: { hull: 15 },
    said: [
      ['The bride', 'He went on ahead with the rings. Then our engine stopped.'],
      ['The bride', 'I’ve got sixty guests on a customs barge. Dad’s offering to shoot something.'],
    ],
    yes: { label: 'Tow them to the church', terms: ['−15 hull. She’s a heavy barge', 'Dad and his guns turn up when we need them'], after: 'We towed the wedding in. Sixty people waved, and one saluted.' },
    no: { label: 'Keep flying', terms: ['We’ll be on our own out there'], after: 'We left the wedding where it was.' },
  },
  nurse: {
    n: 4, from: 3, to: 10, title: 'Unscheduled stop', picture: 'call-incubators', ask: 'Do we stop?', cost: { fuel: 3 },
    said: [
      ['The nurse', 'I’ve got three babies here, and an hour of heat.'],
      ['The nurse', 'I’ve put my coat round them. I haven’t got another coat.'],
    ],
    yes: { label: 'Give them our fuel', terms: ['−3 fuel', 'Next time one of us would die, she gets there first. Once'], after: 'We gave the hospital shuttle our fuel. The nurse took our number.' },
    no: { label: 'Keep flying', terms: ['We keep the fuel', 'If one of us goes down, there’s no nurse'], after: 'We passed the hospital shuttle. Juno left the radio on until it stopped.' },
  },
}
const order = Object.keys(calls) as Caller[]
export const callerOf = (pending: number) => order.find((who) => calls[who].n === pending)
export const affords = (g: { credits: number; hull: number; tale?: Tale }, { cost }: Call) =>
  g.credits >= (cost.credits ?? 0) && g.hull > (cost.hull ?? 0) + 10 && g.tale!.fuel >= (cost.fuel ?? 0)
// Whoever's next. One between missions, never while Hollis needs you, and only if you could say yes.
export function ringing(g: Parameters<typeof affords>[0]) {
  const t = g.tale!, done = t.watch!.strangers ?? {}
  if (t.mission === 5 || t.step !== 'home' || Object.values(done).some((a) => a.at === t.mission)) return
  return order.find((who) => !done[who] && calls[who].from <= t.mission && t.mission <= calls[who].to && affords(g, calls[who]))
}

// The raiders are all after somebody else.
export const decoyed = (t: Pick<Tale, 'mission'> & Heard) => {
  const tug = said(t, 'tug')
  return !!tug && !tug.did && t.mission <= tug.at + 1
}
export const married = (t: Heard) => !!said(t, 'bride')?.did
// Once, and not inside the Harvester, where she can't get to you.
export function nursed(t: Tale, id: number) {
  const nurse = said(t, 'nurse')
  if (!nurse?.did || nurse.saved !== undefined || t.mission > 10) return false
  nurse.saved = id
  return true
}

// What comes of it. Each one plays once, the next time you're in the mess.
const scenes: Record<Caller, { due: (t: Tale, a: Answer) => boolean; beats: (a: Answer) => Beat[] }> = {
  tug: {
    due: (t, a) => !a.did && t.mission > a.at + 1,
    beats: () => [{ cast: [Juno, Brack], lines: [
      [Juno, 'They’ve read us out on the lost list, Captain. Kestrel 9, one aboard.'],
      [Brack, 'That’s not us.'],
      [Juno, 'No. The raiders have worked that out as well.'],
    ] }],
  },
  bride: {
    due: (t, a) => !a.did && t.mission > a.at,
    beats: () => [{ cast: [Juno, Munoz], lines: [
      [Juno, 'There’s a man asking every ship if they’ve seen a customs barge.'],
      [Munoz, 'What did you tell him?'],
      [Juno, 'I said I’d ask.'],
    ] }],
  },
  nurse: {
    due: (t, a) => (a.did ? a.saved !== undefined && !t.lost.includes(a.saved) : t.lost.length > a.lost),
    beats: (a) => a.did ? [{ cast: ['The nurse', a.saved!], lines: [
      ['The nurse', 'You were dead for four minutes. I’ve written it down, in case you want to argue.'],
      [a.saved!, 'How are the babies?'],
      ['The nurse', 'Loud.'],
    ] }] : [{ cast: [Juno, Brack], lines: [
      [Juno, 'I rang round for a nurse, Captain. There was only one this far out.'],
      [Brack, 'And?'],
      [Juno, 'She’s the one we flew past.'],
    ] }],
  },
}
export function followUp(t: Tale) {
  if (t.step !== 'home') return
  const who = order.find((who) => { const a = said(t, who); return !!a && !a.told && scenes[who].due(t, a) })
  if (!who) return
  const a = said(t, who)!
  return { beats: scenes[who].beats(a), then: () => void (a.told = true) }
}
export const answering = (t: Heard): Line[] => [
  ...(said(t, 'tug')?.did ? [['The tug', 'It’s the other Kestrel 9. We kept a bit of the paint.'] as Line] : []),
  ...(said(t, 'nurse')?.did ? [['The nurse', 'All three of them are walking. I’ve got beds, if you need them.'] as Line] : []),
]
const codas: Record<Caller, [yes: string, no: string]> = {
  tug: ['The tug’s called Not Kestrel 9 now. It’s painted on both sides.', 'There’s another Kestrel 9 on the lost list. Brack won’t have it corrected.'],
  bride: ['They’re very happy. Her father has asked if we’ve got any other enemies.', 'He’s still got the rings. He rings Juno on Thursdays.'],
  nurse: ['Three children at a school on Emberley have the same middle name. It’s Kestrel.', 'Juno rings the hospital every spring. She hasn’t told anybody why.'],
}
export const strangerCodas = (t: Heard): Frame[] => order.flatMap((who) => {
  const a = said(t, who)
  return a ? [{ act: 12, picture: calls[who].picture, title: calls[who].title, text: codas[who][a.did ? 0 : 1] }] : []
})

export const validStrangers = (s: Strangers | undefined) => s === undefined || (!!s && typeof s === 'object' && !Array.isArray(s) &&
  Object.entries(s).every(([who, a]) => Object.hasOwn(calls, who) && !!a && typeof a.did === 'boolean' &&
    [a.at, a.lost, a.saved ?? 0].every((n) => Number.isSafeInteger(n) && n >= 0) && (a.told === undefined || a.told === true)))
// A save from when there were sixteen may have one waiting that's gone since, or that was asking for something else.
export function upgradeCalls(m: { pending: number }) {
  if (Number.isInteger(m.pending) && m.pending >= 0 && m.pending < 64 && !callerOf(m.pending)) m.pending = -1
}
// For ?after=8&calls=yes, as if they'd all rung already. &calls=back is the same, with somebody just brought back.
export const rung = (mission: number, did: boolean, back = false): Strangers =>
  Object.fromEntries(order.filter((who) => calls[who].from < mission).map((who) => [who, { did, at: calls[who].from, lost: 0, ...(back && who === 'nurse' ? { saved: 1 } : {}) }]))
