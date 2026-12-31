import { boatsOff } from './dovi.ts'
import type { Campaign } from './campaign.ts'
import { shot } from './cinematics.ts'
import type { Beat, Line } from './pages.ts'
import type { Tale } from './tale.ts'
import type { Frame } from './watch.ts'

// Hollis keeps Marker Six. She's on the radio every time you land, and she's the one who knows which lanes the
// raiders are on, so the red ones on the map are hers. After Mission 5 she needs somebody to come and get her.
// If nobody does, or they're too late, there's nobody on the radio and nothing on the map. The raiders are
// still there. Nobody ever sees her, so she hasn't got a face.
// The comics read this, so it mustn't import anything that reads the comics.
const Brack = 0, Sira = 4, Juno = 9
export const hollis = 'Hollis, Marker Six', home = 'Hollis, Low Tide'
export const rescue = 'tale-marker'
// saved: you went, and got there. late: you went, and you lost. off: you turned the radio off.
type Fate = 'saved' | 'late' | 'off'
export type Hollis = {
  // Which of her lines have been used, and what she's saying now.
  said: string[]
  now: string
  calling?: boolean
  how?: Fate
  // Whether you've had the quiet night afterwards, or the wet one.
  told?: boolean
}
export const validHollis = (h: Hollis | undefined) =>
  h === undefined || (!!h && Array.isArray(h.said) && h.said.length <= 60 && h.said.every((x) => typeof x === 'string') && typeof h.now === 'string' && h.now.length < 200 &&
    [undefined, true, false].includes(h.calling) && [undefined, true, false].includes(h.told) && [undefined, 'saved', 'late', 'off'].includes(h.how))

type Heard = Partial<Pick<Tale, 'watch'>>
const how = (t: Heard) => t.watch?.hollis?.how
// Nobody's saying where the raiders are.
export const silent = (t: Heard) => how(t) === 'late' || how(t) === 'off'
// Going for her leaves no time for anything else before Mission 6.
export const rushed = (t: Pick<Tale, 'mission' | 'step'> & Heard) =>
  ['saved', 'late'].includes(how(t) ?? '') && ((t.mission === 5 && t.step === 'home') || (t.mission === 6 && t.step === 'table'))

// The first time you look at the map.
export const meet = (t: Tale) => !!t.watch && !t.watch.hollis && t.mission < 5 && t.step === 'home'
export const hello: Beat[] = [
  { illustration: 'call-marker', cast: [hollis, Juno], lines: [
    [hollis, 'Good evening. This is Marker Six, with the time and the weather.'],
    [hollis, 'It’s eight o’clock. There isn’t any weather.'],
    [Juno, 'That’s Hollis. She’s on every night.'],
  ] },
  { illustration: 'room-radio', cast: [hollis, Juno], lines: [
    [hollis, 'Raiders tonight on the lane into Halfway, and out by the Ridge.'],
    [Juno, 'She’s got a window. She counts them. I’ve put hers on your map in red.'],
    [hollis, 'If anybody’s listening, mind how you go.'],
  ] },
]
export const met = (t: Tale) => void (t.watch!.hollis ??= { said: [], now: '' })

// What she says when you land. The newest ones come first, and any she hasn't got round to come up later,
// unless they'd have gone off by `to`.
type Said = { id: string; from: number; to?: number; line: string; when?: (t: Tale) => boolean }
const lines: Said[] = [
  { id: 'window', from: 1, line: 'That’s Kestrel 9 down safely. I’m not nosy. I’ve only got the one window.' },
  { id: 'weeks', from: 1, line: 'They sent me out here for six weeks. That was three years ago. The kettle’s still good.' },
  { id: 'back', from: 1, line: 'Your Juno said good evening back. I’d forgotten it goes both ways.' },
  { id: 'nine', from: 2, to: 2, when: (t) => t.choice === 'stayed', line: 'Nine people off Redline-9. I read it out to everybody. Twice. I hope that’s all right.' },
  { id: 'none', from: 2, to: 2, when: (t) => t.choice === 'left', line: 'I heard about Redline-9, Captain. I haven’t read it out.' },
  { id: 'rain', from: 2, line: 'I’m from Low Tide. It rains there. You can hear it coming over the roofs.' },
  { id: 'dark', from: 2, line: 'Two raiders went by with their lights off. They think I can’t count in the dark.' },
  { id: 'chair', from: 3, line: 'A raider rang up to ask how I always know. I said I’ve got a chair and a window.' },
  { id: 'draughts', from: 3, line: 'Juno and me are playing draughts. I think she’s moving my pieces.' },
  { id: 'name', from: 4, to: 5, line: 'That raider rang again. He knew my name. I’ve never told him my name.' },
  { id: 'friends', from: 4, line: 'Somebody asked if I knew the Coyotes. I said yes. I hope I wasn’t showing off.' },
  { id: 'lights', from: 5, to: 5, line: 'There’s been a ship outside since Tuesday, with no lights. I’ve put it on the list with the others.' },
  { id: 'biscuits', from: 5, to: 5, line: 'If you’re ever passing, I’ve got biscuits. I’ve had them three years. You’d be doing me a favour.' },
]
// Once she's home.
const later: Said[] = [
  { id: 'boats', from: 6, to: 6, line: 'Nineteen boats in from Halfway. I’ve read out names all night. Most of them got an answer.' },
  { id: 'paper', from: 6, line: 'Everybody rings me with what they’ve seen now. I’ve had to get a bigger bit of paper.' },
  { id: 'roof', from: 6, line: 'I still look for you out of the window. It’s only the harbour.' },
  { id: 'complaint', from: 7, line: 'It’s eight o’clock, and it’s raining. Somebody’s rung to complain. I told him I’d have a word.' },
  { id: 'navies', from: 8, line: 'Both navies listen to me now. They’ve each asked me not to tell the other one.' },
  { id: 'quiet', from: 9, line: 'It’s gone quiet out past the Drift. I don’t mean nobody’s about. I mean quiet.' },
  { id: 'night', from: 10, line: 'I’ll be on all night, Captain. If you need somebody, just say something.' },
]
// `red` is the name of a lane near here with raiders on it, for when she's got nothing else to say.
export function hear(g: Campaign, red?: [string, string]) {
  const t = g.tale!, h = t.watch?.hollis
  if (!h) return
  h.now = ''
  if (silent(t)) return
  const all = h.how === 'saved' ? later : t.mission < 6 ? lines : []
  const next = all.filter((x) => !h.said.includes(x.id) && x.from <= t.mission && (x.to ?? 12) >= t.mission && (x.when?.(t) ?? true)).sort((a, b) => b.from - a.from)[0]
  if (next) {
    h.said.push(next.id)
    h.now = next.line.replace('Nineteen boats', boatsOff(t) + ' boats')
  } else if (red) h.now = `Raiders tonight between ${red[0]} and ${red[1]}. Mind how you go.`
}
export const hush = (t: Heard) => void (t.watch?.hollis && (t.watch.hollis.now = ''))
export const speaking = (t: Heard) => {
  const h = t.watch?.hollis
  return h?.now ? { who: h.how === 'saved' ? home : hollis, line: h.now, picture: h.how === 'saved' ? 'world-lowtide' : 'call-marker' } : undefined
}

// You're at Anchor-Point, with both navies on their way, when she rings. Only if you've got to know her a bit.
export function ring(g: Campaign) {
  const t = g.tale!, h = t.watch?.hollis
  if (!h || h.how || t.mission !== 5 || t.step !== 'home' || h.said.length < 3) return false
  return (h.calling = true)
}
export const waiting = (t: Tale) => !!t.watch?.hollis?.calling && t.mission === 5 && t.step === 'home'
export const plea = {
  title: 'Marker Six', picture: 'call-marker', ask: 'Do we go?',
  said: [
    [hollis, 'Good evening. There are three ships outside, and they’ve put their lights on.'],
    [hollis, 'They’ve worked out who’s been telling you where they are.'],
    [Sira, 'We’ve got three hours before the navies get here. She’s two of them away.'],
  ] as Line[],
  go: 'Go and get her', terms: ['A ship fight, as we are', 'No repairs before Anchor-Point', 'No time to hide there, or lay mines'],
  stay: 'Turn the radio off',
}
// What's said on the way.
export const going: Beat[] = [{ cast: [hollis, Juno], lines: [
  [Juno, 'Marker Six, this is Kestrel 9. Stay by the window. We’re coming.'],
  [hollis, 'Oh.'],
  [hollis, 'I’ll put the kettle on, then.'],
] }]
export function decideHollis(t: Tale, fate: Fate) {
  const h = t.watch?.hollis
  if (!h || h.how) return
  h.how = fate
  h.now = ''
  delete h.calling
}
const quiet = (line: string) => shot('call-marker-dark', { seconds: 5, score: '', overlay: 'cut', cue: ['radio', 0.24, 0.9] }, line)
const last = quiet('“Nobody tonight, then. This is Marker Six. Good night.”')
// Whichever it was, it plays once and then you're straight into Mission 6.
export const settled = (t: Tale) => !!how(t) && t.mission === 5 && t.step === 'home' && !t.news && !t.trip && !t.report
export const afterwards: Record<Fate, Beat[]> = {
  saved: [
    { cast: [hollis, Juno], lines: [
      [Juno, 'It’s Juno. Off the radio.'],
      [hollis, 'You’re taller than I thought.'],
      [hollis, 'I’ve left a note on the door, in case they ever send somebody.'],
    ] },
    { cast: [hollis, Brack], lines: [
      [Brack, 'Where are we taking you?'],
      [hollis, 'Low Tide, please. When you’ve got a minute.'],
      [Brack, 'We’re late for something first. Hold on to that.'],
    ] },
  ],
  late: [
    quiet('“I can see you from the window. You did come. Good night, everybody.”'),
    { cast: [Juno, Brack], lines: [
      [Juno, 'Marker Six, this is Kestrel 9.'],
      [Juno, 'Hollis?'],
      [Brack, 'Turn us round, Sira.'],
    ] },
  ],
  off: [
    { illustration: 'night-dial', cast: [Juno, Brack], lines: [
      [Juno, 'You took the knob off that, Captain. So nobody could.'],
      [Brack, 'I know where I put it.'],
    ] },
    last,
  ],
}
// The first night after Mission 6.
export const nightDue = (t: Tale) => !!how(t) && !t.watch!.hollis!.told && t.mission >= 6 && t.step === 'home'
export const night = (t: Tale): Beat[] => how(t) === 'saved' ? [
  { picture: 'world-lowtide', caption: ['We took Hollis home.', 'Low Tide. Eight o’clock.'] },
  { cast: [home, Juno], lines: [
    [home, 'Good evening. This is Hollis, on a roof at Low Tide.'],
    [home, 'It’s raining. I’m standing in it.'],
    [Juno, 'What’s it like?'],
    [home, 'Wet!'],
  ] },
] : [{ illustration: 'room-radio', cast: [Juno, Brack], lines: [
  [Juno, 'It’s eight o’clock, Captain.'],
  [Brack, 'I know.'],
  [Juno, 'I’ve rubbed the raiders off your map. I don’t know where they are now.'],
] }]

// In the middle of the Harvester. It only has the ones nobody answered.
export const inTheWalls = (t: Heard): Beat[] => {
  const fate = how(t)
  if (!fate) return []
  return fate === 'off' ? [last, { cast: [Juno, Brack], lines: [[Juno, 'That’s Hollis.'], [Brack, 'Yes.']] }]
    : [{ cast: [Juno, Brack], lines: fate === 'saved' ? [[Juno, 'I can’t hear Hollis in here.'], [Brack, 'She’s at home. It’s raining.']]
      : [[Juno, 'Hollis isn’t in here, Captain.'], [Brack, 'No. She knew we were coming.']] }]
}
export const turnedOff = (t: Heard) => how(t) === 'off'
// Every radio's gone quiet. Then people start to answer, if there's anybody to.
export const roll = (t: Heard): Beat[] => {
  const fate = how(t)
  if (!fate) return []
  return [{ cast: fate === 'saved' ? [home, Juno] : [Juno, Brack], lines: fate === 'saved'
    ? [[home, 'This is Hollis. I can hear everybody. Good evening!']]
    : [[Juno, 'It’s eight o’clock, Captain.'], [Brack, 'Leave the channel open.']] }]
}
const codas: Record<Fate, Omit<Frame, 'act'>> = {
  saved: { picture: 'world-lowtide', title: 'Hollis', text: 'The time and the weather, every night at eight. There’s nearly always weather.' },
  late: { picture: 'call-marker-dark', title: 'Marker Six', text: 'Juno reads out the time at eight every night. Somebody has to.' },
  off: { picture: 'call-marker-dark', title: 'Marker Six', text: 'The knob’s back on the radio. Nobody touches it.' },
}
export const hollisCoda = (t: Heard): Frame[] => {
  const fate = how(t)
  return fate ? [{ act: 12, ...codas[fate] }] : []
}
export const receiver = (t: Heard) => {
  const h = t.watch?.hollis
  return !h ? undefined : silent(t) ? 'It’s still on Marker Six. It’s only the hiss.' : 'There’s a draughts board next to it, and a list of somebody else’s moves.'
}

// For ?after=5 and the rest of them, as if you'd known her all along.
export const known = (mission: number, fate?: string | null): Hollis => ({
  said: lines.filter((x) => x.from < mission && !x.when).map((x) => x.id), now: '',
  ...(mission > 5 ? { how: fate === 'off' || fate === 'late' ? fate : 'saved', told: mission > 6 } : {}),
})
