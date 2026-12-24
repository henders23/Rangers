import type { Battle } from './battle.ts'
import { adrift, living, spotted, type Tactical } from './tactics.ts'
import type { Beat } from './radio.ts'

// What the crew tell you about the fight you're in: how to start, what's coming, what just went wrong.
// Each one is said once a fight, and never over the top of the story.
export const wordLimit = 9
export const munoz = 'Munoz, on the radio'
const Brack = 0, Hask = 1, Teller = 2, Sira = 4, Ax4 = 5, Juno = 9
type Notice = Beat
const first = (options: [boolean, Notice][], said: Set<string>) => options.find(([now, [id]]) => now && !said.has(id))?.[1]

export function shipNotice(b: Battle, id: string, said: Set<string>): Notice | undefined {
  const learning = id === 'tale-ambush'
  const heavy = b.enemies.some((e) => e.hp > 0 && e.big && e.to === 'p' && !e.captured)
  const enemy = b.enemies[b.index]
  return first([
    [learning && heavy && !b.dodging, ['heavy', Brack, 'Big one coming. Hit Dodge.']],
    [!learning && heavy && !b.dodging, ['heavy', Ax4, 'Heavy salvo. I recommend being elsewhere.']],
    [!!b.flee && !b.elapsed, ['hold', Sira, id === 'tale-ram' ? 'Can’t kill it. Just keep us in one piece.' : 'Can’t kill it. Keep us alive till the pulsar.']],
    [learning && !b.elapsed, ['flak', Brack, 'Flak first. Get her shields down.']],
    [learning && b.elapsed > 0 && !enemy.shield && enemy.hp > 0, ['rail', Brack, 'Shields down. Now the railgun.']],
    [b.deck.damage[0].kind === 'Fire' && !b.deck.teams.includes(0), ['guns', munoz, 'Guns are on fire. Click Weapons on our ship.']],
    [b.deck.damage.some((d, i) => d.kind && !b.deck.teams.includes(i)), ['crew', munoz, 'Something’s broken. Click it, and I’ll send somebody.']],
    [b.news?.kind === 'won', ['won' + b.news?.foe, Sira, b.news?.who + ' got theirs. They’re free.']],
    [b.news?.kind === 'lost', ['lost' + b.news?.who, Teller, b.news?.who + ' is out. Lifeboats away.']],
    [b.event.startsWith('Heavy salvo went wide'), ['wide', Sira, 'Missed. You’re welcome.']],
    [!b.flee && b.event.endsWith('working again.'), ['mended', Juno, 'They’ve fixed it. Break it again.']],
  ], said)
}

// The fight in a line or two. What the crew say out loud, and what you can see for yourself, stays out of it.
export function recap(log: string) {
  const all = log.split(/\s*·\s*/).filter((s) => /\s/.test(s) && !/^(Advance to|High ground|Momentum|Still moving|The spin’s|Mortar ranging)/.test(s))
  return (all.length > 2 ? all.filter((s) => /−\d|surrender/.test(s)) : all).slice(-2).join(' · ')
}

export function deckNotice(t: Tactical, id: string, said: Set<string>, sighted: boolean): Notice | undefined {
  const up = (who: number) => t.units.some((u) => !u.hostile && u.id === who && u.hp > 0)
  // If they're not here to say it, the Captain does.
  const by = (key: string, who: number, line: string, own: string): Notice => up(who) ? [key, who, line] : [key, Brack, own]
  const foes = living(t, true), inbound = t.units.some((u) => u.inbound)
  const mine = t.units.filter((u) => !u.hostile)
  const word = first([
    [mine.some((u) => !u.hp), by('fallen', Teller, 'One down. Cover me.', 'We’ve got one down. Cover them.')],
    [id === 'tale-hull' && t.round > 0 && sighted, ['sighted', Brack, 'There. Take the shot.']],
    [!!t.drift && !adrift(t), ['spin', Brack, 'Gravity goes next. Pick your spot.']],
    [t.wave > 0 && t.round >= t.wave && !inbound && foes.some((u) => spotted(t, u.pos)), by('wave', Hask, 'More of them. Naturally.', 'More of them. Of course there are.')],
    [mine.some((u) => t.log.includes(u.name + ' shocked')), by('shock', Teller, 'Stop standing on the cables.', 'Stay off the cables.')],
    [t.round > 1 && !foes.length && !inbound, ['clear', Brack, 'That’s all of them. Get moving.']],
  ], said)
  // Nobody gives advice from the floor.
  return word && up(word[1] as number) ? word : undefined
}
