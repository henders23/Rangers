import type { Campaign } from './campaign.ts'
import type { Line } from './mess.ts'
import type { Tactical } from './tactics.ts'
import type { Tale } from './tale.ts'
import { ink, type Frame, type Manifest } from './watch.ts'

// Three pairs of the crew have something going on between them that lasts the whole campaign: a grudge, a friendship
// and a debt. It's told in the mess, two balloons at a time, and nobody's keeping score. Once each, they ask the
// Captain, and what he says changes who'll go with who and what they'll do for each other in a fight.
// Any of them can die. Then their story stops where it had got to, and whoever's left has one last thing to say.
const Hask = 1, Teller = 2, Grist = 3, Dutch = 6, Moth = 10, Vohn = 14
export type PairId = 'arm' | 'stitch' | 'pins'
type Answer = 'yes' | 'no'
export type Pairs = {
  // Which of the lines have been said.
  told: string[]
  // What Brack told them, and the mission he told them after.
  chose: Partial<Record<PairId, { how: Answer; at: number }>>
  // Hask and Moth have come home from a job together since, and Hask's shot back at somebody for him.
  squared?: boolean
  avenged?: boolean
}
// How long ago he told them, in missions, and whether they've put it behind them.
type State = { mission: number; how?: Answer; since: number; settled: boolean; told: (id: string) => boolean; avenged: boolean }
type Beat = { id: string; from: number; to?: number; when?: (s: State) => boolean; lines: [Line, Line] }
type Pair = {
  id: PairId; who: [number, number]
  // From when they'll ask. Nobody's asked after Mission 11.
  asks: number; title: string; picture: string; said: Line[]; ask: string
  answers: Record<Answer, { label: string; terms: string[]; log: string }>
  beats: Beat[]
  // What the one who's left says. Nothing, if there was nothing between them yet.
  left: (survivor: number, s: State) => string
  coda: (s: State) => string
}
const yes = (since = 0) => (s: State) => s.how === 'yes' && s.since >= since
const no = (since = 0) => (s: State) => s.how === 'no' && s.since >= since

export const pairs: Pair[] = [
  {
    // Hask shot him in the arm the day they met. Moth hasn't forgotten which arm.
    id: 'arm', who: [Hask, Moth], asks: 3, title: 'Who stands behind Moth?', picture: 'range-lesson',
    said: [[Moth, 'Every time Hask fires, I duck. I nearly fell down the ladder.'], [Hask, 'I shot him once. I have not made a habit of it.']],
    ask: 'Do they go in together?',
    answers: {
      yes: { label: '“Hask does. Until you stop ducking.”', terms: ['Win a squad job with both of them standing', 'After that, Hask shoots back when Moth’s hit'], log: 'Hask stands behind Moth from now on. Moth isn’t keen.' },
      no: { label: '“Keep them apart.”', terms: ['They won’t go on the same squad job', 'Moth gets +10 aim'], log: 'Hask and Moth don’t go on the same job.' },
    },
    beats: [
      { id: 'rain', from: 1, to: 2, lines: [[Moth, 'My arm aches when it’s going to rain.'], [Hask, 'We are in space.']] },
      { id: 'chair', from: 2, to: 3, lines: [[Hask, 'You have moved your chair.'], [Moth, 'I like to see your hands.']] },
      { id: 'ducks', from: 3, when: (s) => yes()(s) && !s.settled, lines: [[Moth, 'I only ducked twice today.'], [Hask, 'Three times. I was counting for you.']] },
      { id: 'square', from: 3, when: (s) => s.settled, lines: [[Moth, 'You fired right over my head.'], [Hask, 'You did not duck.']] },
      { id: 'avenged', from: 3, when: (s) => s.settled && s.avenged, lines: [[Moth, 'You shot the one who shot me!'], [Hask, 'I was aiming for the rifle.']] },
      { id: 'quiet', from: 3, when: no(), lines: [[Hask, 'I hear that you shoot well when I am not there.'], [Moth, 'I can hear myself think.']] },
      { id: 'table', from: 7, when: no(2), lines: [[Hask, 'I have stopped cleaning the rifle at the table.'], [Moth, 'I’d noticed.']] },
      { id: 'dry', from: 10, when: (s) => s.settled, lines: [[Moth, 'My arm’s stopped aching.'], [Hask, 'Then it will stay dry.']] },
      { id: 'outside', from: 10, when: no(2), lines: [[Moth, 'If I got stuck in there, would you come?'], [Hask, 'I would be outside. That was what we decided.']] },
    ],
    left: (survivor, s) => survivor === Hask
      ? s.settled ? 'He did not duck. I had told him not to.' : 'I shot him once. I never said that I was sorry.'
      : s.settled ? 'Who’s behind me now?' : 'Hask never said sorry. I never said it was all right.',
    coda: (s) => s.settled ? 'Moth’s arm aches when it’s going to rain. Hask carries the umbrella.' : 'They write to each other. Moth says it’s easier from there.',
  },
  {
    // Two medics, one pair of hands. They gave the other one guns.
    id: 'stitch', who: [Teller, Grist], asks: 5, title: 'A steadier hand', picture: 'crew-grist',
    said: [[Teller, 'I can steady its hands. I’d have to take a motor out of the gun.'], [Grist, 'I would like to sew somebody who is not a sausage.']],
    ask: 'What does Grist need more?',
    answers: {
      yes: { label: '“Take the motor out.”', terms: ['Grist can get people who are down back on their feet', 'Grist’s gun does 1 less damage'], log: 'Teller took a motor out of Grist’s gun and put it in Grist’s hands.' },
      no: { label: '“We need the gun.”', terms: ['Grist’s gun does 1 more damage', 'Grist still can’t sew'], log: 'Grist keeps the gun as it is. Teller tuned it.' },
    },
    beats: [
      { id: 'lamp', from: 1, to: 2, lines: [[Grist, 'I used to do nine stitches to the inch.'], [Teller, 'You had smaller hands then. Hold the lamp.']] },
      { id: 'sausage', from: 2, to: 4, lines: [[Teller, 'Why has that sausage got stitches in it?'], [Grist, 'I am practising. It is stable.']] },
      { id: 'names', from: 4, to: 5, when: (s) => s.told('sausage'), lines: [[Grist, 'I have now saved nine sausages.'], [Teller, 'Nobody’ll eat them. They’ve got names.']] },
      { id: 'still', from: 5, when: yes(), lines: [[Grist, 'Hold still, Teller. You are bleeding.'], [Teller, 'Nine to the inch. Show-off.']] },
      { id: 'needle', from: 5, when: no(), lines: [[Grist, 'I have put the needle away. It is a good gun.'], [Teller, 'I’ll look after it for you.']] },
      { id: 'door', from: 9, when: yes(1), lines: [[Teller, 'I’ve put your name on the sickbay door.'], [Grist, 'It is under yours. I measured.']] },
      { id: 'after', from: 9, when: no(1), lines: [[Teller, 'When this is over, that motor’s coming out.'], [Grist, 'I have kept one sausage.']] },
    ],
    left: (survivor, s) => survivor === Teller
      ? s.how === 'yes' ? s.told('still') ? 'Nine to the inch. I’m leaving them in.' : 'I’d only just got its hands steady.'
        : s.told('sausage') ? 'There’s a row of sausages in my sickbay. All sewn up.' : 'I’ve got nobody to hold the lamp.'
      : s.how === 'yes' ? 'My stitches held. It was not the stitches.' : 'I held the lamp. I did not know what else to hold.',
    coda: (s) => s.how === 'yes' ? 'There are two names on the sickbay door. The queue’s always longer for Grist.' : 'Teller took the motor out on the first day of peace. Grist sewed on a button, and wouldn’t let anybody wear it.',
  },
  {
    // She's got a pin for every mine she ever made safe. There's one she didn't get to in time.
    id: 'pins', who: [Dutch, Vohn], asks: 7, title: 'Two hundred and twelve', picture: 'crew-dutch',
    said: [[Dutch, 'The mine that killed Vohn’s son. Number 212. It’s one of mine.'], [Dutch, 'He’s asked me to help him find out who laid it.']],
    ask: 'Does Vohn get told?',
    answers: {
      yes: { label: '“Tell him. I’ll come with you.”', terms: ['He won’t go on a job with her until the next mission’s over', 'If he comes round, they’ll both carry an extra grenade'], log: 'Dutch told Vohn whose mine it was. Brack stood next to her.' },
      no: { label: '“He doesn’t need to know.”', terms: ['Nothing changes today', 'He’ll go on looking'], log: 'Dutch hasn’t told Vohn whose mine it was. Brack told her not to.' },
    },
    beats: [
      { id: 'missing', from: 3, to: 5, lines: [[Moth, 'There’s a pin missing from your tin.'], [Dutch, 'That’s 212, love. Somebody found it before I did.']] },
      { id: 'number', from: 6, lines: [[Vohn, 'This came out of my son’s ship. It says 212.'], [Dutch, 'So it does.']] },
      { id: 'owe', from: 7, when: (s) => yes()(s) && !s.settled, lines: [[Vohn, 'Then you owe me a son.'], [Dutch, 'I know what I owe.']] },
      { id: 'looking', from: 7, when: (s) => no()(s) && !s.since, lines: [[Vohn, 'Have you found out who laid it?'], [Dutch, 'Not yet, love.']] },
      { id: 'field', from: 8, when: (s) => s.settled, lines: [[Dutch, 'I’ve cleared the rest of that field. You can go and see him.'], [Vohn, 'You will come with me.']] },
      { id: 'list', from: 8, when: no(1), lines: [[Vohn, 'I have the yard’s list. There is one name on it.'], [Dutch, 'I was going to tell you.']] },
      { id: 'pin', from: 9, when: (s) => s.settled && s.since > 1, lines: [[Vohn, 'I have a pin for your tin.'], [Dutch, 'That’s all of them, then.']] },
      { id: 'seen', from: 9, when: no(2), lines: [[Dutch, 'I’ve left the tin out for you.'], [Vohn, 'I have seen it.']] },
    ],
    left: (survivor, s) => survivor === Dutch
      ? s.settled ? 'I took him to see his boy. I’m glad I did.' : s.how === 'yes' ? 'I never got to pay him back.' : s.how === 'no' && s.since ? 'He knew. He never even shouted at me.' : s.told('number') ? 'He never found out it was me.' : ''
      : s.settled ? 'The tin is full. I counted the pins.' : s.how === 'yes' ? 'She owed me a son. I would sooner have kept her.' : s.how === 'no' && s.since ? 'I was still angry with her. I still am.' : 'She was helping me to look for somebody.',
    coda: (s) => s.settled ? 'They go out to the field once a year. Dutch brings a flask. There’s nothing left there to clear.' : 'There’s one pin missing from Dutch’s tin. Vohn knows where it is.',
  },
]

const of = (t: Tale) => t.watch?.pairs
const fresh = (): Pairs => ({ told: [], chose: {} })
function state(t: Tale, p: Pair): State {
  const s = of(t), chose = s?.chose[p.id], since = chose ? t.mission - chose.at : 0
  // Vohn needs a mission to think about it.
  const settled = chose?.how === 'yes' && (p.id === 'arm' ? !!s!.squared : p.id === 'stitch' || since > 1 || (since === 1 && t.step === 'home'))
  return { mission: t.mission, how: chose?.how, since, settled, told: (id) => !!s?.told.includes(p.id + '.' + id), avenged: !!s?.avenged }
}
const pairOf = (id: string) => pairs.find((p) => p.id === id)
const here = (t: Tale, id: number) => !t.lost.includes(id) && t.watch?.prisoner !== id && (id !== Grist || t.pact !== 'lent' || t.mission >= 9) && (id !== Vohn || t.mission > 6 || (t.mission === 6 && t.step === 'home'))
const both = (t: Tale, p: Pair) => p.who.every((id) => here(t, id))
const ashore = (t: Tale) => !!t.watch && t.step === 'home' && t.mission < 12

// Whatever the two of them, or the one who's left, will say in the mess tonight. The newest comes first.
// It stays until the next job, so nobody has to catch it.
export function due(g: Campaign): { key: string; says: Line[]; pair: Pair; last?: boolean } | undefined {
  const t = g.tale!
  if (!ashore(t)) return
  const said = (key: string) => !!of(t)?.told.includes(key)
  for (const p of pairs) {
    const alone = p.who.filter((id) => !t.lost.includes(id))
    if (alone.length !== 1 || said(p.id + '.left') || !here(t, alone[0])) continue
    const line = p.left(alone[0], state(t, p))
    if (line) return { key: p.id + '.left', says: [[alone[0], line]], pair: p, last: true }
  }
  return pairs.flatMap((p) => p.who.some((id) => t.lost.includes(id)) ? [] : p.beats
    .filter((b) => b.from <= t.mission && (b.to ?? 11) >= t.mission && !said(p.id + '.' + b.id) && (b.when?.(state(t, p)) ?? true) && b.lines.every(([who]) => here(t, who as number)))
    .map((b) => ({ key: p.id + '.' + b.id, says: b.lines as Line[], pair: p, from: b.from }))).sort((a, b) => b.from - a.from)[0]
}
// They've said it, and everybody's gone off to do something else.
export function moveOn(g: Campaign) {
  const now = due(g)
  if (now) (g.tale!.watch!.pairs ??= fresh()).told.push(now.key)
}

// The one time they ask.
export const asking = (g: Campaign) => {
  const t = g.tale!
  return ashore(t) && !t.news && !t.trip ? pairs.filter((p) => t.mission >= p.asks && !of(t)?.chose[p.id] && both(t, p)) : []
}
export function tell(g: Campaign, id: string, how: string) {
  const p = asking(g).find((x) => x.id === id), t = g.tale!
  if (!p || (how !== 'yes' && how !== 'no')) return false
  ;(t.watch!.pairs ??= fresh()).chose[p.id] = { how, at: t.mission }
  ink(g, p.picture, p.title, p.answers[how].log)
  return true
}
// Both of them back on their feet from a job that was won, with both of them on it.
export function homeTogether(g: Campaign, deck: Tactical | undefined, won: boolean) {
  const t = g.tale!, s = of(t)
  if (!s || !deck) return
  if (deck.detail?.backed) s.avenged = true
  if (!won || s.squared || s.chose.arm?.how !== 'yes') return
  if (![Hask, Moth].every((id) => deck.units.some((u) => !u.hostile && u.id === id && u.hp > 0))) return
  s.squared = true
  ink(g, 'range-lesson', 'Hask and Moth', 'Hask fired right over Moth’s head, and Moth didn’t duck. Hask shoots back now when Moth’s hit.')
}

// Who won't go on a job with who. Nobody has to go with somebody they can't look at.
export function feuds(t: Tale): [number, number][] {
  return pairs.filter((p) => {
    if (p.who.some((id) => t.lost.includes(id))) return false
    const s = state(t, p)
    if (p.id === 'arm') return s.how === 'no'
    if (p.id !== 'pins') return false
    return s.how === 'yes' ? !s.settled : s.how === 'no' && (s.since > 1 || (s.since === 1 && t.step === 'home'))
  }).map((p) => p.who)
}
export const refuses = (t: Tale, id: number, team: number[]) =>
  feuds(t).map(([a, b]) => (a === id ? b : b === id ? a : -1)).find((other) => team.includes(other)) ?? -1

// What it does in a fight. The numbers go on when they land, and the rest is read off the deck by tactics.ts and bleeding.ts.
export type Gift = 'cover' | 'hands'
export function giftsOf(t: Tale): Gift[] {
  const s = of(t)
  return s ? [...(s.squared ? ['cover' as const] : []), ...(s.chose.stitch?.how === 'yes' ? ['hands' as const] : [])] : []
}
export function outfitPairs(t: Tale, deck: Tactical) {
  const s = of(t)
  if (!s) return
  const settled = state(t, pairOf('pins')!).settled
  for (const u of deck.units) {
    if (u.hostile) continue
    if (u.id === Moth && s.chose.arm?.how === 'no') u.accuracy += 10
    if (u.id === Grist && s.chose.stitch) u.power += s.chose.stitch.how === 'yes' ? -1 : 1
    if (settled && (u.id === Dutch || u.id === Vohn)) u.spare++
  }
}
// The same, in words, for their own page.
export function between(g: Campaign, id: number): string[] {
  const t = g.tale!, s = of(t)
  if (!s) return []
  const list: string[] = [], clash = feuds(t).find((p) => p.includes(id))
  const alive = (who: number) => !t.lost.includes(who)
  if (id === Hask || id === Moth) {
    if (s.chose.arm?.how === 'yes' && alive(Hask) && alive(Moth)) list.push(s.squared ? 'Hask shoots back when Moth’s hit, once a round.' : 'Win a squad job with Hask and Moth both standing, and they’ll be square.')
    if (id === Moth && s.chose.arm?.how === 'no') list.push('+10 aim, without Hask behind him.')
  }
  if (id === Grist && s.chose.stitch) list.push(s.chose.stitch.how === 'yes' ? 'Gets people who are down back on their feet. The gun does 1 less damage.' : 'The gun does 1 more damage.')
  if ((id === Dutch || id === Vohn) && state(t, pairOf('pins')!).settled) list.push('Carries an extra grenade.')
  if (clash) list.push(names[clash[0]] + ' and ' + names[clash[1]] + ' won’t go on the same squad job' + (clash[0] === Dutch && s.chose.pins?.how === 'yes' ? ' until the next mission’s over.' : '.'))
  return list
}
const names: Record<number, string> = { [Hask]: 'Hask', [Teller]: 'Teller', [Grist]: 'Grist', [Dutch]: 'Dutch', [Moth]: 'Moth', [Vohn]: 'Vohn' }
export const together = (p: Pair) => names[p.who[0]] + ' and ' + names[p.who[1]]
// Told apart at the table: as far away as they can get, or side by side.
export const seating = (t: Tale) => {
  const s = state(t, pairs[0])
  return { who: pairs[0].who, near: s.settled }
}

export const chosen = (t: Tale) => pairs.flatMap((p) => { const c = of(t)?.chose[p.id]; return c ? [p.answers[c.how].log] : [] })
// What became of them, if they both came home and you had a hand in it.
export const pairCodas = (t: Tale): Frame[] => pairs.filter((p) => of(t)?.chose[p.id] && p.who.every((id) => !t.lost.includes(id)))
  .map((p) => ({ act: 12, picture: p.picture, title: together(p), text: p.coda(state(t, p)) }))

export function validPairs(s: Manifest['pairs']) {
  return s === undefined || (!!s && Array.isArray(s.told) && s.told.length <= 60 && s.told.every((x) => typeof x === 'string') &&
    !!s.chose && typeof s.chose === 'object' && Object.entries(s.chose).every(([id, c]) => !!pairOf(id) && !!c && ['yes', 'no'].includes(c.how) && Number.isInteger(c.at) && c.at > 0 && c.at < 12) &&
    [s.squared, s.avenged].every((x) => x === undefined || typeof x === 'boolean'))
}
// For ?after=5 and the rest: everything that would have been said by now, and what you'd have told them.
export function sofar(mission: number, how: Answer = 'yes'): Pairs {
  const chose = Object.fromEntries(pairs.filter((p) => p.asks < mission).map((p) => [p.id, { how, at: p.asks }]))
  return {
    told: pairs.flatMap((p) => p.beats.filter((b) => b.from < mission && b.id !== 'avenged').map((b) => p.id + '.' + b.id)),
    chose, ...(how === 'yes' && mission > 3 ? { squared: true } : {}),
  }
}
