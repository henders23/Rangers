import type { Campaign } from './campaign.ts'
import { shot } from './cinematics.ts'
import type { Beat, Line } from './pages.ts'
import type { Tale } from './tale.ts'
import type { Frame } from './watch.ts'

// People who ring up and ask for help. You go and get them, or you turn the radio off while they're still
// talking. Either way you hear about it later, and again in the middle of the Harvester, and again at the end.
// These are the first two of the sixteen signals in crossings.ts to be done like this.
// The comics read this, so it mustn't import anything that reads the comics.
const Brack = 0, Sira = 4, Juno = 9
export type CallerId = 'ferry' | 'marker'
// `at` is how many worlds you'd been to by then. `told` is once you've heard what became of them.
export type Caller = { how: 'went' | 'off'; at: number; told: boolean }
export type Callers = Partial<Record<CallerId, Caller>>
type Letter = { title: string; picture: string; text: string[]; button: string; ask?: string }
type Person = {
  // Which of the sixteen it is. Those numbers are in people's saves.
  signal: number
  title: string
  picture: string
  // How Juno would say it.
  short: string
  said: Line[]
  go: string
  costs: string
  fuel: number
  hull: number
  // What's heard if you go, and what's heard if you don't. `last` is the last thing they said to you.
  went: Beat[]
  off: Beat[]
  dark: string
  last: string
  letters: Record<Caller['how'], Letter>
  answers: Line
  coda: Record<Caller['how'], Omit<Frame, 'act'>>
}
const ferry = 'Edie, Low Tide ferry', marker = 'Hollis, Marker Six'
export const callers: Record<CallerId, Person> = {
  ferry: {
    signal: 8, title: 'The last ferry', picture: 'call-ferry', short: 'the ferry',
    said: [
      [ferry, 'I take the tickets. There are nineteen of us, and the heating’s gone.'],
      [ferry, 'I’ve wiped a bit of window, so I can look out. Is that you?'],
      [Sira, 'It’s two fuel, there and back.'],
    ],
    go: 'Go and get them', costs: '2 fuel', fuel: 2, hull: 0,
    went: [{ cast: [ferry, Brack], lines: [
      [Brack, 'This is Kestrel 9. We can see you waving.'],
      [ferry, 'Can you? Everybody, they can see us!'],
    ] }],
    off: [{ illustration: 'night-dial', cast: [Juno, Brack], lines: [
      [Juno, 'You took the knob off that, Captain. So nobody could.'],
      [Brack, 'I know where I put it.'],
    ] }],
    dark: 'call-ferry-dark', last: '“I can see your lights. You’re ever so close.”',
    letters: {
      went: {
        title: 'Nineteen tickets', picture: 'mug',
        text: ['Edie’s on the dock with a biscuit tin and a mug. “Everybody put something in the tin,” she says. “The mug’s for when I visit.”'],
        button: 'Take them both<small>260 CR. Her mug goes on the shelf in the mess.</small>',
      },
      off: {
        title: 'Lost property', picture: 'mug',
        text: ['The harbour office has a box off the Low Tide ferry, and nobody to give it to. It’s nineteen tickets and a mug.', 'One of the tickets has writing on the back. “A ship went past. We all waved.”'],
        button: 'Keep the mug',
      },
    },
    answers: [ferry, 'Low Tide ferry here. All nineteen of us, Captain.'],
    coda: {
      went: { picture: 'mug', title: 'Edie', text: 'She visits on Thursdays. Nobody else is allowed to use the mug.' },
      off: { picture: 'call-ferry-dark', title: 'Nineteen tickets', text: 'Brack keeps them in a drawer. The knob off the radio is in there too.' },
    },
  },
  marker: {
    signal: 15, title: 'A good listener', picture: 'call-marker', short: 'Marker Six',
    said: [
      [marker, 'Good evening. This is Marker Six with the time and the weather. There isn’t any weather.'],
      [marker, 'That’s three years now. If anybody’s listening, I’d like to go home, please.'],
      [Juno, 'I’m listening. There are mines all round her, Captain.'],
    ],
    go: 'Go and get her', costs: '20 off the hull', fuel: 0, hull: 20,
    went: [{ cast: [marker, Juno], lines: [
      [Juno, 'Marker Six, this is Kestrel 9. I’ve listened to you every night for a year.'],
      [marker, 'Oh.'],
      [marker, 'What did you think?'],
    ] }],
    off: [{ cast: [Juno, Brack], lines: [
      [Juno, 'I’ve listened to her every night for a year. She doesn’t know.'],
      [Brack, 'Turn it off, Juno.'],
    ] }],
    dark: 'call-marker-dark', last: '“Nobody tonight, then. This is Marker Six. Good night.”',
    letters: {
      went: {
        title: 'The time and the weather', picture: 'juno1', ask: 'On the harbour channel',
        text: ['There’s a new voice on the harbour channel. It’s Hollis, and there’s weather here, and she’s very pleased about it.', '“Good evening, Kestrel 9. I’m still listening. If you’re ever in trouble, I’ll find somebody.”'],
        button: 'Say good evening<small>One tug will come and patch you up when the hull gets low in a fight.</small>',
      },
      off: {
        title: 'Marker Six', picture: 'juno', ask: 'In the radio room',
        text: ['Juno still puts Marker Six on every night. It isn’t the time and the weather any more. It’s just the hiss.', '“She always said good night,” says Juno. “Even when she thought there was nobody there.”'],
        button: 'Sit with her for a bit',
      },
    },
    answers: [marker, 'This is Marker Six. I can hear everybody. Good evening!'],
    coda: {
      went: { picture: 'call-marker', title: 'Marker Six', text: 'The time and the weather, every night at eight. She does the voices now.' },
      off: { picture: 'call-marker-dark', title: 'Marker Six', text: 'Juno checks the channel before she goes to bed. She says good night to it.' },
    },
  },
}
const ids = Object.keys(callers) as CallerId[]
export const validCallers = (all: Callers | undefined) =>
  all === undefined || (!!all && typeof all === 'object' && !Array.isArray(all) &&
    Object.entries(all).every(([id, c]) => Object.hasOwn(callers, id) && !!c && ['went', 'off'].includes(c.how) && Number.isSafeInteger(c.at) && c.at >= 0 && typeof c.told === 'boolean'))

export const callerOf = (signal: number) => ids.find((id) => callers[id].signal === signal % 16)
export const canGo = (g: Campaign, id: CallerId) => g.tale!.fuel >= callers[id].fuel && g.hull > callers[id].hull
// They only ring when you could go, and still have something left afterwards. Otherwise it isn't a choice.
export const spare = (g: Campaign, id: CallerId) => g.tale!.fuel >= callers[id].fuel + 2 && g.hull >= callers[id].hull + 40
export const callersDue = (g: Campaign, heard: (signal: number) => boolean) => ids.filter((id) => !heard(callers[id].signal) && spare(g, id)).map((id) => callers[id].signal)

// What plays when you've answered.
export function answerCaller(g: Campaign, id: CallerId, help: boolean): Beat[] | undefined {
  const t = g.tale!, m = t.watch!, c = callers[id]
  if (help && !canGo(g, id)) return
  if (help) {
    t.fuel -= c.fuel
    g.hull -= c.hull
  }
  m.callers = { ...m.callers, [id]: { how: help ? 'went' : 'off', at: m.visits, told: false } }
  return help ? c.went : [...c.off, lastWords(c)]
}
const lastWords = (c: Person) => shot(c.dark, { seconds: 5, score: '', overlay: 'cut', cue: ['radio', 0.24, 0.9] }, c.last)

// News of them, at the next port but not the one you were flying to at the time. One at a time.
const news = (g: Campaign) => {
  const m = g.tale?.watch
  return ids.find((id) => m?.callers?.[id] && !m.callers[id].told && m.visits > m.callers[id].at)
}
export function callerLetter(g: Campaign): Letter | undefined {
  const id = news(g)
  return id && callers[id].letters[g.tale!.watch!.callers![id]!.how]
}
export function readCaller(g: Campaign) {
  const id = news(g)
  if (!id) return false
  const m = g.tale!.watch!, c = m.callers![id]!
  c.told = true
  if (c.how === 'went') {
    if (id === 'ferry') g.credits += 260
    else m.favour = true
  }
  return true
}

type Heard = Partial<Pick<Tale, 'watch'>>
const those = (t: Heard, how: Caller['how']) => ids.filter((id) => t.watch?.callers?.[id]?.how === how).map((id) => callers[id])
// In the middle of the Harvester, the ones you turned off say it again. The ones you went for aren't there.
export const inTheWalls = (t: Heard): Beat[] => {
  const went = those(t, 'went')
  return [
    ...those(t, 'off').map(lastWords),
    ...(went.length ? [{ cast: [Juno, Brack], lines: [
      [Juno, 'I can’t hear ' + went.map((c) => c.short).join(' or ') + '.'], [Brack, 'You won’t. We went.'],
    ] }] satisfies Beat[] : []),
  ]
}
export const turnedOff = (t: Heard) => those(t, 'off').length
// Every radio's gone quiet. Then people start to answer, if there's anybody to.
export const roll = (t: Heard): Beat[] => {
  const went = those(t, 'went'), off = those(t, 'off')
  return [
    ...(went.length ? [{ cast: [went[0].answers[0], went[1]?.answers[0] ?? Juno], lines: went.map((c) => c.answers) }] satisfies Beat[] : []),
    ...(off.length ? [{ cast: [Juno, Brack], lines: [
      [Juno, off.map((c) => 'Nothing from ' + c.short + '.').join(' ')], [Brack, 'Leave the channel open.'],
    ] }] satisfies Beat[] : []),
  ]
}
export const callerCodas = (g: Campaign): Frame[] => ids.flatMap((id) => {
  const c = g.tale!.watch?.callers?.[id]
  return c ? [{ act: 12, ...callers[id].coda[c.how] }] : []
})
// Edie's mug is on the shelf whichever way it got there.
export const mug = (g: Campaign) => {
  const c = g.tale?.watch?.callers?.ferry
  return c?.told ? { name: 'Edie’s mug', shape: 'cup' as const, line: c.how === 'went' ? 'It’s hers. It’s for when she visits.' : 'From the Low Tide ferry. Nobody drinks out of it.' } : undefined
}

// For ?calls. Skips the flying: the next news of somebody, or the next one to ring. False once there's neither.
export function nextCaller(g: Campaign) {
  const m = g.tale!.watch!, next = ids.find((id) => !m.callers?.[id])
  m.visits++
  if (news(g)) return true
  if (next) m.pending = callers[next].signal
  return !!next
}
