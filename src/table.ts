import { whereabouts } from './below.ts'
import type { Campaign } from './campaign.ts'
import type { Line } from './mess.ts'
import { portrait } from './pages.ts'
import { isRecruit, recruit } from './recruits.ts'
import { profiles, recovery } from './roster.ts'
import { due, seating } from './pairs.ts'
import { figures } from './figures.ts'
import { plated, rusty } from './rust.ts'
import { saidFor } from './eulogies.ts'

// Who's round the table in the mess, and what two of them are saying about whatever's just happened.
// Nothing here is saved. It all comes from who's aboard, who's hurt and who isn't coming back.
const Hask = 1, Teller = 2, Grist = 3, AX4 = 5, Dutch = 6, Ossa = 7, Psalm = 8, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14
export const seats = 5, wall = 6
const name = (id: number) => profiles[id].name

// A chair stays empty for as long as a wound would have taken to mend. After that, somebody has to sit in it.
export const missed = (g: Campaign) => g.tale!.lost.filter((id) => recovery(g, id)).slice(-2)
// Everybody who's died, the latest first, for the photographs on the way out.
export const remembered = (g: Campaign) => g.tale!.lost.slice(-wall).reverse()
const joined: Record<number, number> = { [Yale]: 4, [Tally]: 5, [Vohn]: 6 }
// New until they've been on a job with the rest of them.
export const isNew = (g: Campaign, id: number) => !g.roster.members[id].missions && (isRecruit(id) || joined[id] === g.tale!.mission)
export const isHurt = (g: Campaign, id: number) => recovery(g, id) > 0

// Everybody has their own side of the table, so they don't change places every time you look.
const side = (id: number) => (id * 5) % 17
export type Seat = { id: number; empty?: boolean; hurt?: boolean; standing?: boolean; behind?: boolean }
export function table(g: Campaign): { seats: Seat[]; says: Line[] } {
  // Two of them with something going on between them get a seat each, and the floor.
  const at = whereabouts(g), gone = missed(g), now = due(g), theirs = now && (!gone.length || now.last) ? now.says : undefined, pair = theirs?.map(([who]) => who as number) ?? []
  const here = Object.keys(at).map(Number).filter((id) => id && ['mess', 'sickbay', 'bunks'].includes(at[id]))
  const hurt = here.filter((id) => isHurt(g, id)).sort((a, b) => recovery(g, b) - recovery(g, a)).slice(0, 2)
  const fresh = here.filter((id) => isNew(g, id) && !hurt.includes(id) && !pair.includes(id)).slice(gone.length ? -1 : -2)
  const rest = here.filter((id) => at[id] === 'mess' && !hurt.includes(id) && !fresh.includes(id))
  // An empty chair takes up more room than anybody in one.
  const room = seats - (gone.length ? 2 * gone.length : fresh.length)
  const seated = [...new Set([...pair, ...hurt, ...rest])].slice(0, room)
  const says = theirs ?? talk(g, gone, hurt, fresh, seated)
  // Whoever's new is still on their feet. If there's an empty chair, they're behind it.
  const list: Seat[] = [...seated, ...(gone.length ? [] : fresh)].sort((a, b) => side(a) - side(b)).map((id) => ({ id, hurt: hurt.includes(id) || isHurt(g, id), standing: fresh.includes(id) }))
  apart(g.tale!, list)
  // The gap's always between two people.
  gone.forEach((id, i) => list.splice(Math.min(list.length, (gone.length > 1 ? 1 : 2) + i), 0, { id, empty: true }))
  // Whoever speaks first sits on the left, so the balloons read the right way round.
  const swap = (a: number, b: number) => { [list[a], list[b]] = [list[b], list[a]] }
  const [first, then] = says.map(([who]) => list.findIndex((s) => s.id === who))
  if (first >= 0 && then >= 0 && first > then) swap(first, then)
  // Somebody asking about the chair gets their answer from the far side of it.
  if (first < 0 && then >= 0) swap(then, list.length - 1)
  return { seats: [...list, ...(gone.length ? fresh.map((id) => ({ id, standing: true, behind: true })) : [])], says }
}

// Hask and Moth sit as far away from each other as they can, until they don't.
function apart(t: Campaign['tale'], list: Seat[]) {
  const { who: [a, b], near } = seating(t!), from = list.findIndex((s) => s.id === a), to = list.findIndex((s) => s.id === b)
  if (from < 0 || to < 0) return
  const [moth] = list.splice(to, 1), [hask] = list.splice(list.findIndex((s) => s.id === a), 1)
  if (near) list.splice(Math.floor(list.length / 2), 0, hask, moth)
  else list.unshift(hask), list.push(moth)
}

const sore: Record<number, string> = {
  [Hask]: 'I am resting. It is an order.', [Teller]: 'I’m a very bad patient.', [Grist]: 'I have put my own name in the book. In pencil.',
  [AX4]: 'The hatch is unguarded. That is the part I mind.', [Dutch]: 'I’ve had worse off a kettle, love.', [Ossa]: 'The other one looks worse.',
  [Psalm]: 'I’ve told people it’ll mend. It’s different from this end.', [Moth]: 'I’m fine! Which one’s the floor?', [Mule]: 'UNIT UNDER REPAIR.',
  [Yale]: 'I’m fine to go. I can’t feel the leg at all.', [Tally]: 'I’ve itemised the bandages.', [Vohn]: 'I’ve been shot by better.',
}
const ache = { Human: 'I’ll be all right when the room stops.', Krell: 'It is a scratch. It goes right through.', Synth: 'Some of it still works. I’ve checked.' }
const groan = (id: number) => sore[id] ?? ache[recruit(id)!.from]

// Somebody and their line, and somebody else's answer. Both of them have to be in the room.
type Pair = [Line, Line]
function talk(g: Campaign, gone: number[], hurt: number[], fresh: number[], seated: number[]): Line[] {
  const t = g.tale!, room = [...seated, ...fresh]
  const pick = (pairs: Pair[]) => {
    const can = pairs.filter(([[a], [b]]) => a !== b && room.includes(a as number) && room.includes(b as number))
    return can[(t.mission * 3 + t.done.length + g.day) % can.length]
  }
  const old = seated.filter((id) => !isRecruit(id))
  // Before Mission 1 there aren't many of them, and it's a big table.
  if (t.founding && t.founding.stage < 6 && !hurt.length) {
    const said = pick([
      [[Teller, 'Who does the cooking?'], [Hask, 'There is a tin.']],
      [[Grist, 'I have counted everybody. It did not take long.'], [Teller, 'Give it time.']],
      [[Dutch, 'Every bunk on this ship’s too short.'], [Hask, 'I did measure.']],
    ])
    return said ?? (seated.includes(Hask) ? [[Hask, 'It is a large table for one.']] : [])
  }
  if (gone.length) {
    const who = gone.map(name).join(' and '), d = name(gone.at(-1)!), n = fresh.at(-1)
    if (n !== undefined && old.length) return [[n, 'Is anybody sitting there?'], [old[0], `${d} was.`]]
    const said = pick([
      [[Grist, `I washed ${d}’s cup. I did not know where to put it.`], [Dutch, 'Leave it out, love.']],
      [[Grist, `I washed ${d}’s cup. I did not know where to put it.`], [Teller, 'Where it was.']],
      [[Teller, `${d} owed me a hand of cards.`], [Hask, 'Then leave them as they were dealt.']],
      [[Moth, `Nobody’s sat in ${d}’s chair.`], [Hask, 'Nobody is going to.']],
      [[Moth, `Nobody’s sat in ${d}’s chair.`], [Dutch, 'Give it a day or two.']],
      [[Dutch, `I keep laying a place for ${d}.`], [Teller, 'So do I.']],
      [[Dutch, `I dealt ${d} in. Force of habit.`], [Hask, 'Play it for them.']],
      [[Yale, `Who writes to ${d}’s family?`], [Teller, 'I do. I’ve started it four times.']],
      [[Psalm, `I’ll say a few words for ${d}.`], [Grist, 'Please use the short ones.']],
      [[Tally, `I’ve taken ${d} off the wages.`], [Teller, 'Put it back till Friday.']],
      [[Vohn, `In my fleet we burned the chair.`], [Hask, 'Here we keep it.']],
    ])
    return said ?? (seated.length ? [[seated[0], `${who}. ${gone.length > 1 ? 'Those are their chairs' : 'That’s their chair'}.`]] : [])
  }
  if (hurt.length) {
    const h = hurt[0], n = name(h)
    const nurse = [[Teller, `Sit still, ${n}.`], [Grist, `Your blanket has slipped, ${n}.`], [Dutch, `You look terrible, ${n}.`], [Moth, `Does it hurt, ${n}?`], [Hask, `Drink that, ${n}. All of it.`]] as Line[]
    const by = nurse.filter(([id]) => id !== h && room.includes(id as number))
    const first = by[0]?.[0] === Teller ? by[0] : by[g.day % (by.length || 1)]
    return first ? [first, [h, groan(h)]] : [[h, groan(h)]]
  }
  if (fresh.length) {
    const f = fresh.at(-1)!, n = name(f)
    const said = pick([
      [[f, 'Which chair’s mine?'], [Moth, 'Pick one. They all wobble.']],
      [[Dutch, `You’ll be ${n}. Don’t lean on that.`], [f, 'What is it?']],
      [[Dutch, `Do you play cards, ${n}?`], [f, 'Not with you. I was warned.']],
      [[Grist, `I have made up a bunk for you, ${n}.`], [f, 'There’s a name scratched on it.']],
      [[Teller, `Any allergies, ${n}?`], [f, 'Bullets.']],
      [[Hask, `You are ${n}. I am Hask. That is my mug.`], [f, 'Understood.']],
      [[AX4, `State your business, ${n}.`], [f, 'Supper.']],
      [[f, 'Is the food always like this?'], [Teller, 'No. It’s Sunday.']],
    ])
    return said ?? [[f, 'Which chair’s mine?']]
  }
  const chat: Pair[] = [
    [[Dutch, 'AX-4, have you been letting me win?'], [AX4, 'Since Tuesday.']],
    [[Hask, 'Somebody has been at my mug.'], [Moth, 'It was me or the plant.']],
    [[Dutch, 'Pass us that spring. Slowly.'], [Moth, 'Is it live?']],
    [[AX4, 'I have changed the lock on the biscuits.'], [Dutch, 'I know, love. I’m eating one.']],
    [[Teller, 'Who’s been sleeping in my sickbay?'], [Grist, 'I was keeping a bed warm.']],
    [[Moth, 'What’s in the stew?'], [Teller, 'I’ve decided not to ask.']],
    [[Hask, 'It is quiet.'], [Teller, 'Don’t.']],
    [[Grist, 'There are the right number of cups tonight.'], [Teller, 'I noticed that too.']],
    [[Yale, 'Permission to sit, Captain?'], [Dutch, 'He’s not listening. Sit down.']],
    [[Tally, 'Somebody has eaten eleven days of sugar.'], [Moth, 'Define somebody.']],
    [[Vohn, 'On my flagship this was a cupboard.'], [Hask, 'On this ship it is also a cupboard.']],
    [[Yale, 'Who made this? It’s nice.'], [Teller, 'It’s antiseptic. Put it down.']],
    [[Moth, 'Vohn. Pick a card.'], [Vohn, 'I have lost ships that way.']],
    [[Moth, 'Teller, does this look infected?'], [Teller, 'That’s jam.']],
    [[Teller, 'Tally, how much gauze have we got?'], [Tally, 'Four hundred and six feet. You’re sitting on some.']],
    [[AX4, 'I have counted the exits.'], [Moth, 'There’s one.']],
    [[Yale, 'Is that chair safe?'], [Dutch, 'It’s safer than the bench.']],
    [[Ossa, 'This knife is for bread?'], [Dutch, 'It is now.']],
    [[Psalm, 'Shall I say grace?'], [Dutch, 'Say it quick. It’s getting away.']],
    [[Mule, 'THIS UNIT HAS WASHED THE TABLE.'], [Grist, 'The plates were on it.']],
  ]
  // Every other night it's the ship they're on about.
  const state: Pair[] = [
    [[Teller, 'That knocking kept me up again.'], [Hask, 'I worry when it stops.']],
    [[Moth, 'Is it meant to drip there?'], [Dutch, 'It’s meant to drip less, love.']],
    [[Moth, 'I leaned on the wall. It moved.'], [Dutch, 'Don’t lean on that one.']],
    [[Grist, 'The lights went out nine times today.'], [Teller, 'I’d stopped counting.']],
    [[Hask, 'There is rust in my soup.'], [Teller, 'Call it iron.']],
  ]
  const clad: Pair[] = [
    [[Moth, 'The walls are singing again.'], [Vohn, 'They are Krell. They know the words.']],
    [[Hask, 'I read the names. I knew two.'], [Vohn, 'I knew all of them.']],
    [[Teller, 'She doesn’t shake when we turn now.'], [Dutch, 'I miss it a bit.']],
    [[Grist, 'I painted over a hole. It is somebody’s door.'], [Hask, 'Leave the handle on.']],
    [[Moth, 'A freighter saw us and turned round.'], [Hask, 'Good.']],
  ]
  return ((g.day + t.done.length) % 2 && (rusty(t) || plated(t)) ? pick(rusty(t) ? state : clad) : undefined) ?? pick(chat) ?? []
}

// Supper has everybody who's got a line in it, and whoever else is about.
function supper(g: Campaign, guests: number[]): Seat[] {
  const at = whereabouts(g), others = Object.keys(at).map(Number).filter((id) => id && at[id] === 'mess' && !guests.includes(id))
  return [...guests, ...others].slice(0, seats).sort((a, b) => side(a) - side(b)).map((id) => ({ id, hurt: isHurt(g, id) }))
}

// The picture itself. Every measure is a pixel on the 1600 by 900 drawing. The panel covers the right of it.
const places = [272, 448, 628, 806, 978], parted = [[], [268, 446, 662, 896], [262, 478, 706, 930]]
// Where the back of the table is, under each chair. It's been knocked crooked in the third one.
const edge: Record<string, number[]> = { mess: [588, 578, 566, 556, 552], 'mess-home': [574, 560, 554, 548, 546], 'mess-hit': [652, 630, 598, 566, 542] }
export const figure = (id: number) => { const p = portrait(id)!; return { who1: 'hask1', who2: 'teller1', who3: 'grist1', who9: 'juno1', who10: 'moth1' }[p] ?? p }
type Look = { art: (name: string) => string; picture: string; alt: string; on?: number; quiet?: boolean; guests?: number[]; act: (id: number) => string; wants: (id: number) => boolean }
export function messRoom(g: Campaign, { art, picture, alt, on, quiet, guests, act, wants }: Look) {
  const worn = rusty(g.tale!), { seats: list, says } = guests ? { seats: supper(g, guests), says: [] } : table(g), floor = edge[picture] ?? edge.mess
  const box = (x: number, y: number, w: number, h: number) => `style="left:${x / 16}%;top:${y / 9}%;width:${w / 16}%;height:${h / 9}%"`
  let chair = 0
  const tops = new Map<number, [number, number]>()
  const gaps = list.filter((s) => s.empty).length, spots = gaps ? parted[gaps] : places
  const skip = !gaps && list.length < 4 ? 1 : 0
  const people = list.map(({ id, empty, hurt, standing, behind }) => {
    const i = behind ? 2 : skip + chair++, x = spots[i], y = floor[i] + (behind ? -70 : standing ? -30 : 14)
    if (empty) return { deep: 1, html: `<img class="r-chair" src="${art('mess-chair')}" alt="${name(id)}’s empty chair" ${box(x - 104, y - 137, 208, 151)}>` }
    const [w, h, cx, chin] = figures[figure(id)], size = behind ? 0.9 : 1, left = x - cx * size, top = Math.max(8, y - Math.min(h, 268) * size)
    tops.set(id, [x, top])
    const wrap = hurt ? (() => { const q = (w * 1.2) / 940, bw = 940 * q; return `<img src="${art('mess-blanket')}" alt="" style="left:${((cx - 450 * q) / w) * 100}%;top:${((chin - 66 * q) / h) * 100}%;width:${(bw / w) * 100}%">` })() : ''
    const label = name(id) + (hurt ? ', hurt' : standing ? ', new' : '')
    return { deep: behind ? 0 : standing ? 1 : 2, html: `<button type="button" class="r-who${behind ? ' back' : ''}${on === id ? ' on' : ''}" data-act="${act(id)}"${guests ? ' disabled' : ''} aria-label="${label}" ${box(left, top, w * size, h * size)}><span style="--lit:${(0.84 + 0.18 * Math.min(1, x / 880)).toFixed(2)}"><img src="${art('sat-' + figure(id))}" alt="">${wrap}</span>${quiet || says.some(([who]) => who === id) || !wants(id) ? '' : `<i aria-hidden="true" style="left:${(100 * cx) / w + 15}%">…</i>`}<em>${name(id)}</em></button>` }
  }).sort((a, b) => a.deep - b.deep).map((p) => p.html).join('')
  const photos = remembered(g).map((id, i) => `<figure title="${name(id)}. “${saidFor(id, g.tale!.fallen)}”" ${box(16 + (i % 2) * 77, 176 + Math.floor(i / 2) * 100, 72, 90)}><img src="${art(portrait(id)!)}" alt="${name(id)}"><figcaption>${name(id)}</figcaption></figure>`).join('')
  const cups = list.map((s, i) => (s.empty ? `<img class="r-cup" src="${art('mess-cup')}" alt="" ${box(spots[skip + i] - 40, floor[skip + i] - 6, 80, 82)}>` : '')).join('')
  // Two balloons at most, side by side over whoever's talking, and never over anybody's face.
  const wide = 344, said = quiet ? [] : says.map(([who, line]) => ({ x: tops.get(who as number)![0], y: tops.get(who as number)![1], text: `<b>${name(who as number)}</b>${line}`, left: 0 }))
  const roof = Math.max(200, Math.min(...said.map((b) => b.y)) - 24)
  const row = [...said].sort((l, r) => l.x - r.x)
  // Nor over the photographs.
  const from = photos ? 180 : 26
  for (const b of row) b.left = Math.max(from, Math.min(1080 - wide, b.x - wide / 2))
  const lap = row.length > 1 ? row[0].left + wide + 14 - row[1].left : 0
  if (lap > 0) {
    row[0].left = Math.max(from, Math.min(row[0].left - lap / 2, 1080 - 2 * wide - 14))
    row[1].left = row[0].left + wide + 14
  }
  const talk = said.map((b, i) => `<p class="r-says${i ? ' then' : ''}" style="left:${b.left / 16}%;bottom:${(900 - roof) / 9}%;width:${wide / 16}%;--at:${Math.max(8, Math.min(92, ((b.x - b.left) / wide) * 100))}%">${b.text}</p>`).join('')
  return `<div class="r-room ${picture}${worn ? ' rusty' : ''}"><img class="r-back" src="${art(picture)}" alt="${alt}"><i class="r-glow"></i>${photos ? `<section class="r-photos" aria-label="In memory of">${photos}</section>` : ''}${people}<img class="r-front" src="${art('top-' + picture)}" alt="">${cups}${worn ? `${picture === 'mess' ? '<i class="r-drip" aria-hidden="true"></i>' : ''}<i class="r-dim" aria-hidden="true"></i>` : ''}${talk}</div>`
}
// Every picture the room needs, so nobody pops in late.
export const cast = (g: Campaign) => [...table(g).seats.filter((s) => !s.empty).map((s) => 'sat-' + figure(s.id)), ...remembered(g).map((id) => portrait(id)!), 'mess-blanket', 'mess-chair', 'mess-cup']
