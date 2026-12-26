import { maxHull, type Campaign } from './campaign.ts'
import type { Tale } from './tale.ts'
import { ink } from './watch.ts'

// Things that happen on the way. One long trip in three has one of these in the middle of it, at a world
// you were only going past. The buttons say what everything costs, because they're written from the numbers.
export type Deal = { label: string; cr?: number; fuel?: number; hull?: number; lane?: 'clear' | 'busy'; after: string }
type Stop = {
  title: string
  picture: string
  // `@` is where it happens.
  text: string
  from?: number
  until?: number
  when?: (g: Campaign) => boolean
  // Nobody's letting you go past without one of these.
  held?: boolean
  deals: Deal[]
}
// The same as the tank in voyage.ts, which can't be read from here because it reads this.
const full = 12
export const stops: Record<string, Stop> = {
  tanker: {
    title: 'Half a tanker',
    picture: 'still-running',
    text: 'There’s a tanker stopped off @. Her contract ends at midnight and she’s got more fuel than her paperwork has. “I’m not selling it,” says the skipper. “I’m getting rid of it.”',
    when: (g) => g.tale!.fuel <= 9,
    deals: [{ label: 'Get rid of some of it', cr: -40, fuel: 3, after: 'The skipper wrote it down as evaporation.' }],
  },
  welders: {
    title: 'Four welders and a kettle',
    picture: 'plate-weld',
    text: 'Four welders are sitting on their tool boxes in the waiting room at @. Their lift went without them on Tuesday. They’ve been looking at your hull since you came into view, and one of them’s had to turn round.',
    when: (g) => g.hull <= maxHull(g) - 20,
    deals: [{ label: 'Give them a lift', fuel: -1, hull: 40, after: 'They did it on the way. Munoz checked every seam and didn’t find anything, which annoyed her.' }],
  },
  pilot: {
    title: 'The other direction',
    picture: 'moving',
    text: 'A mail pilot has just come the other way and stopped at @ to change her trousers. She knows where the raiders are, because they were behind her. She’ll put it on your map for the price of the trousers.',
    when: (g) => g.tale!.met % 2 === 0,
    deals: [{ label: 'Buy the trousers', cr: -30, lane: 'clear', after: 'Sira marked it on the map. Under it she’s written “trousers”.' }],
  },
  picket: {
    title: 'Papers',
    picture: 'picket',
    text: 'There’s a Directorate picket at @, and a lieutenant who’d like to see your manifest. You haven’t got a manifest. The lieutenant hasn’t had anybody to talk to for nine weeks and isn’t in a hurry.',
    until: 6,
    held: true,
    deals: [
      { label: 'Pay the fee for not having one', cr: -60, after: 'You got a receipt, a stamp and a leaflet about manifests.' },
      { label: 'Leave while they’re finding the form', hull: -12, after: 'They found the form. Then they found the guns.' },
    ],
  },
  freighter: {
    title: 'Nobody’s freighter',
    picture: 'debris',
    text: 'There’s half a freighter going round @. It’s on nobody’s chart and nobody’s answered the radio since the war. The cargo doors are open. It’s a tight fit, and there are bits of the other half.',
    deals: [{ label: 'Go in and have a look', cr: 110, hull: -12, after: 'Ninety crates of door handles. Somebody bought them.' }],
  },
  mine: {
    title: 'Left over',
    picture: 'minefield',
    text: 'There’s a mine in the middle of the lane at @. It’s been there so long that ships have worn a way round it. The harbour office will pay anybody who gets rid of it, and has been offering for six years.',
    deals: [{ label: 'Get rid of it', cr: 80, hull: -8, after: 'The harbour office asked whether you’d kept the mine. They needed it to do the form.' }],
  },
  race: {
    title: 'A sporting offer',
    picture: 'drinks',
    text: 'A Krell captain calls from off @. He’s seen your ship and he’d like to race it to the next beacon, for money. He’s laughing. Sira has stopped doing what she was doing.',
    deals: [{ label: 'Let Sira race him', cr: 130, fuel: -2, after: 'She won by a minute and a half. She hasn’t mentioned it. She’s waiting to be asked.' }],
  },
  refund: {
    title: 'Money back',
    picture: 'receipts',
    text: 'The toll office at @ has been through its books. It’s been charging you for a ship twice the size, and it’s found every receipt. You can have it as money, or you can have it out of the pump.',
    deals: [
      { label: 'Have the money', cr: 70, after: 'You had to sign for it in eleven places.' },
      { label: 'Have the fuel', fuel: 3, after: 'You had to sign for it in eleven places, with the engine running.' },
    ],
  },
  shadow: {
    title: 'The same two lights',
    picture: 'scouts',
    text: 'There are two lights behind you at @. Juno says they’re the same two lights that were behind you at the last place. They aren’t doing anything. They’re finding out which way you go.',
    from: 3,
    when: (g) => g.tale!.met % 2 === 1,
    held: true,
    deals: [
      { label: 'Lose them', fuel: -1, after: 'Sira went round a moon twice and out the wrong side. They’re probably still there.' },
      { label: 'Let them watch', lane: 'busy', after: 'They watched. Then they went to tell somebody.' },
    ],
  },
  counting: {
    title: 'A star short',
    picture: 'starsout',
    text: 'Sira’s been steering by the same star since @ and it’s just gone out. An observatory’s paying ships to stay where they are and write down the next one. They’ve stopped asking for more than one.',
    from: 7,
    deals: [{ label: 'Stay and write it down', cr: 140, fuel: -1, after: 'It took eleven minutes. Sira wrote down the time and then the name.' }],
  },
  convoy: {
    title: 'Three ships, one pod',
    picture: 'dead-convoy',
    text: 'There were three ships off @ and all of them are on fire. There’s one pod in the middle, still talking. It’s asking for its position. It hasn’t asked for anything else, because it doesn’t think there’s anybody there.',
    from: 7,
    deals: [{ label: 'Go in and get it', hull: -15, fuel: 4, after: 'Two people and a dog. They showed Munoz which of the tanks weren’t burning yet.' }],
  },
}
export type StopId = keyof typeof stops
export const validStop = (t: Tale) =>
  (t.stop === undefined || (typeof t.stop === 'string' && Object.hasOwn(stops, t.stop) && !!t.trip)) &&
  (t.hauls === undefined || (Number.isInteger(t.hauls) && t.hauls >= 0)) &&
  (t.stopped === undefined || (Array.isArray(t.stopped) && t.stopped.every((id) => Object.hasOwn(stops, id))))

const mix = (seed: number, n: number) => {
  let x = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b)
  x ^= x >>> 13
  x = Math.imul(x, 0xc2b2ae35)
  return (x ^ (x >>> 16)) >>> 0
}
// ?stop=race puts that one on the next long trip, for trying it out.
const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('stop')
// Long trips go in threes, and either the second or the third has somebody on it. So the first never does,
// it's never two running, and it's never more than four apart.
export function due(g: Campaign, lanes: number): { id: string; at: number } | undefined {
  const t = g.tale!, n = t.hauls ?? 0, seed = t.watch?.seed ?? 0
  if (lanes > 1 && asked && Object.hasOwn(stops, asked) && !t.stopped?.includes(asked)) return { id: asked, at: 1 }
  if (lanes < 2 || n % 3 !== 1 + (mix(seed, Math.floor(n / 3)) & 1)) return
  const open = Object.keys(stops).filter((id) => {
    const s = stops[id]
    return !t.stopped?.includes(id) && t.mission >= (s.from ?? 1) && t.mission <= (s.until ?? 12) && (s.when?.(g) ?? true)
  })
  if (!open.length) return
  const roll = mix(seed ^ 0x5bd1e995, n)
  return { id: open[roll % open.length], at: 1 + ((roll >>> 8) % (lanes - 1)) }
}
// What it says on the button.
export const terms = (d: Deal) =>
  [
    d.cr && (d.cr > 0 ? '+' : '−') + Math.abs(d.cr) + ' CR',
    d.fuel && (d.fuel > 0 ? 'Up to ' : '−') + Math.abs(d.fuel) + ' fuel',
    d.hull && (d.hull > 0 ? 'Up to ' + d.hull + ' hull mended' : '−' + -d.hull + ' hull'),
    d.lane === 'clear' ? 'The next red lane will be empty' : d.lane === 'busy' && 'There’ll be raiders on the next red lane',
  ].filter(Boolean).join(' · ')
// You have to have it, and still be able to get where you're going.
export const short = (g: Campaign, d: Deal) => {
  const t = g.tale!, left = (t.trip?.length ?? 1) - 1
  return g.credits + (d.cr ?? 0) < 0 || ((d.fuel ?? 0) < 0 && t.fuel + d.fuel! < left) || ((d.hull ?? 0) < 0 && g.hull + d.hull! < 1)
}
export function strike(g: Campaign, n: number): string | undefined {
  const t = g.tale!, s = t.stop === undefined ? undefined : stops[t.stop], d = s?.deals[n]
  if (!s || !d || short(g, d)) return
  g.credits += d.cr ?? 0
  t.fuel = Math.min(full, t.fuel + (d.fuel ?? 0))
  g.hull = Math.min(maxHull(g), g.hull + (d.hull ?? 0))
  // Every other bad lane has somebody on it, counting from the first.
  if (d.lane && t.met % 2 !== Number(d.lane === 'clear')) t.met++
  ink(g, s.picture, s.title, d.after)
  return d.after
}
