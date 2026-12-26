import type { Battle } from './battle.ts'
import type { Campaign } from './campaign.ts'

// The three who never leave the ship: Sira flies her, Juno listens, Munoz fixes. They learn from ship fights
// the way the squad learns from jobs. Three things each, and every one's a choice of two.
export type Hand = { xp: number; picks: number[] }
type Knack = [key: string, name: string, does: string]
// `face` is a crew number, or the name of a drawing for somebody who isn't on the roster.
type Post = { who: string; face: number | string; job: string; deed: [one: string, many: string]; worth: number; knacks: [Knack, Knack][] }
export const hands: Post[] = [
  {
    who: 'Sira', face: 4, job: 'Flies her', deed: ['heavy salvo dodged', 'heavy salvos dodged'], worth: 4, knacks: [
      [['burn', 'Light on the stick', 'The thrusters are ready again a third sooner'],
        ['nose', 'Lined up', 'After you dodge a heavy salvo, the railgun’s next shot does double damage']],
      [['broken', 'Flies her broken', 'A damaged or burning reactor doesn’t stop you dodging, or slow the thrusters'],
        ['jink', 'Never where you left her', '1 in 10 more of their ordinary shots miss']],
      [['pocket', 'One in the pocket', 'The first dodge of every fight doesn’t use up the thrusters'],
        ['graze', 'Only a graze', 'Once a fight, a heavy salvo you don’t dodge does half damage and breaks nothing']],
    ],
  },
  {
    who: 'Juno', face: 9, job: 'Signals', deed: ['system jammed or attack stopped', 'systems jammed and attacks stopped'], worth: 1, knacks: [
      [['static', 'Turn it up', 'Your ion blast keeps a system shut for 4 more seconds'],
        ['echo', 'In their ears', 'Your ion blast holds up that ship’s next shot by 3 seconds, whatever it hits']],
      [['slow', 'Wrong frequency', 'Heavy salvos take 4 more seconds to load'],
        ['mole', 'Crossed orders', 'Their crews take a third longer to fix anything']],
      [['order', 'One more trick', 'One more emergency order every fight'],
        ['false', 'Hold your fire', 'The first heavy salvo of every fight is called off']],
    ],
  },
  {
    who: 'Munoz', face: 'Munoz', job: 'Repairs', deed: ['system fixed', 'systems fixed'], worth: 3, knacks: [
      [['quick', 'Both hands', 'Repair crews work a third faster'],
        ['limp', 'It’ll do', 'A damaged system runs at three-quarters speed, not half']],
      [['doors', 'Shut the doors', 'Fires aboard don’t burn through the hull'],
        ['spare', 'Got a spare', 'The first system knocked out in every fight is only damaged']],
      [['mattress', 'The other mattress', 'Once a fight, when the hull drops below a third, she gets 20 of it back'],
        ['wires', 'Rewired', 'Shields come back a third faster']],
    ],
  },
]
// About one fight in, then around Missions 4 and 8 if you stick to the story.
export const marks = [20, 90, 180]
const some = 24
export const known = (h: Hand) => marks.filter((n) => h.xp >= n).length
export const waiting = (h: Hand) => h.picks.length < known(h)
export const offered = (i: number, h: Hand) => waiting(h) ? hands[i].knacks[h.picks.length] : undefined
export const learned = (i: number, h: Hand) => h.picks.map((n, row) => hands[i].knacks[row][n])
export const greenHands = (clashes = 0): Hand[] => hands.map(() => ({ xp: clashes * some, picks: [] }))
// A flight from before anybody was counting gets credit for the fights it's had. Looking doesn't write it down.
export const handsOf = (g: Campaign): Hand[] => g.tale?.watch ? g.tale.watch.hands ?? greenHands(g.tale.watch.clashes) : []
const signedOn = (g: Campaign): Hand[] => g.tale?.watch ? g.tale.watch.hands = handsOf(g) : []
export function teach(g: Campaign, i: number, option: number) {
  const h = signedOn(g)[i]
  if (!h || !waiting(h) || (option !== 0 && option !== 1)) return false
  h.picks.push(option)
  return true
}
export function unteach(g: Campaign, i: number) {
  const h = signedOn(g)[i]
  if (h) h.picks = []
}
export const knackNames = (keys: string[]) => hands.flatMap((p) => p.knacks.flat()).filter(([key]) => keys.includes(key)).map(([, name]) => name)
export const knacksOf = (g: Campaign) => handsOf(g).flatMap((h, i) => learned(i, h).map(([key]) => key))
// What a fight taught them. Being there counts for most of it, and their own work for the rest.
export function drill(g: Campaign, won: boolean, b: Battle) {
  return signedOn(g).map((h, i) => {
    const deeds = b.deeds[i], gain = (won ? 18 : 10) + Math.min(10, deeds * hands[i].worth)
    h.xp += gain
    return { gain, deeds }
  })
}
export const validHands = (list: Hand[] | undefined) => list === undefined || (Array.isArray(list) && list.length === hands.length && list.every((h) =>
  !!h && Number.isSafeInteger(h.xp) && h.xp >= 0 && Array.isArray(h.picks) && h.picks.length <= known(h) && h.picks.every((n) => n === 0 || n === 1)))

type Tools = { btn: (action: string, label: string, cls?: string, disabled?: boolean) => string; face: (who: number | string) => string }
// One of them, on the page after a fight or on the ship plan. `gain` is what this fight was worth.
export function handCard(g: Campaign, i: number, { btn, face }: Tools, after?: { gain: number; deeds: number }) {
  const h = handsOf(g)[i], p = hands[i], next = marks.find((n) => h.xp < n), open = offered(i, h)
  const part = (xp: number) => (next ? Math.min(1, xp / next) : 1).toFixed(3)
  const has = learned(i, h)
  return `<article class="hand${open ? ' open' : ''}"><div class="who">${face(p.face)}<div><h2>${p.who}</h2><small>${p.job}</small></div>
      <div class="xp">${after ? `<b>+${after.gain} XP</b>` : ''}<small>${next ? h.xp + ' of ' + next : h.xp + ' in all'}</small><i style="--from:${part(Math.max(0, h.xp - (after?.gain ?? 0)))};--to:${part(h.xp)}"></i></div></div>
    ${after ? `<p class="tally">${after.deeds} ${p.deed[after.deeds === 1 ? 0 : 1]}</p>` : ''}
    ${has.length && !(after && open) ? `<ul class="knacks">${has.map(([, name, does]) => `<li><b>${name}</b>${after ? '' : `<small>${does}</small>`}</li>`).join('')}</ul>` : ''}
    ${open ? `<div class="learn">${open.map(([, name, does], n) => btn('t-hand:' + i + '-' + n, `<b>${name}</b><small>${does}</small>`, 'pick')).join('')}</div>` : ''}</article>`
}
