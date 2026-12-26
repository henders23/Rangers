import { role as adjuster } from './rival.ts'
import type { Cue, Tactical, Unit } from './tactics.ts'

// What the other side shout at each other while it's going on. Nobody in here changes anything:
// it's all read off things that have already happened.
type Kind = 'seen' | 'chief' | 'runs' | 'steady' | 'flank' | 'hurt' | 'loss' | 'cover' | 'pinned' | 'last'
type Side = 'krell' | 'glass' | 'machine' | 'human'
const lines: Record<Side, Partial<Record<Kind, string[]>>> = {
  human: {
    seen: ['Contact!', 'There! By the crates!', 'They’re in here!'], chief: ['The boss is down!', 'Who’s in charge? Who’s in charge?'], steady: ['Stand still! Stand still!', 'Nobody’s going anywhere!'], runs: ['Not for this money!', 'I’m off!', 'Sod this!'],
    flank: ['I’m round the side!', 'Got a clear one!'], hurt: ['I’m hit!', 'That’s my good arm!'], loss: ['They got him!', 'We’re losing people!'],
    cover: ['There goes my crate!', 'I was behind that!'], pinned: ['Can’t move!', 'Keep them off me!'], last: ['Lads? Lads?', 'Is it just me?'],
  },
  krell: {
    seen: ['Little ones! There!', 'Good. They came.'], chief: ['The chief has fallen!', 'Who leads? Who leads?'], steady: ['Your mother is watching!', 'Krell do not run!'], runs: ['I have a mother!', 'Live, then fight!'],
    flank: ['Their side is open!', 'Round! Round!'], hurt: ['Ha! Again!', 'It is a scratch!'], loss: ['Remember that name!', 'He died facing them!'],
    cover: ['The wall is gone!', 'I did not need it!'], pinned: ['Come and stand up!', 'Cowards’ work!'], last: ['Then it is me.', 'All of you, then!'],
  },
  machine: {
    seen: ['VISITORS NOTED.', 'YOU ARE NOT ON THE LIST.'], chief: ['SUPERVISOR ABSENT.', 'AWAITING INSTRUCTIONS.'], flank: ['ALTERNATIVE ANGLE FOUND.', 'REPOSITIONED.'],
    hurt: ['DAMAGE LOGGED.', 'THIS WILL BE BILLED.'], loss: ['UNIT WRITTEN OFF.', 'STAFFING REDUCED.'], cover: ['FIXTURE LOST.', 'SHELTER DISCONTINUED.'], pinned: ['MOVEMENT SUSPENDED.'], last: ['MINIMUM STAFFING REACHED.'],
  },
  glass: { seen: ['We see you.', 'There you are.'], flank: ['Turn round.'], hurt: ['Again.', 'We kept that.'], loss: ['One less. Still us.'], cover: ['Nothing holds.'], pinned: ['We can wait.'], last: ['One is enough.'] },
}
// The glass ones are whoever used to be somebody else. Everybody else in that army is Krell.
export const sideOf = (t: Tactical, u: Unit): Side => u.husk || /husk|glass|caretaker/i.test(u.name) ? 'glass'
  : u.body === 'drone' || u.body === 'walker' ? 'machine' : u.body === 'veyri' ? 'krell' : 'human'
export type Shout = { who: number; text: string; cue: number }
// One a turn, or two if it's going badly. More than that and nobody's listening.
export class Overheard {
  private said = new Map<string, number>()
  private met = false
  private count = 0
  private last = -9
  listen(t: Tactical, cues: Cue[], seen: (p: number) => boolean): Shout[] {
    const wants: (Shout & { kind: Kind; worth: number })[] = []
    const want = (who: number, kind: Kind, cue: number, worth: number) => {
      const u = t.units[who]
      if (!u?.hostile || !u.hp || u.yielded || u.gone || u.role === adjuster || !seen(u.pos)) return
      const said = lines[sideOf(t, u)][kind]
      if (said) wants.push({ who, kind, cue, worth, text: said[(this.said.get(sideOf(t, u) + kind) ?? t.landSeed) % said.length] })
    }
    const about = t.units.flatMap((u, i) => u.hostile && u.hp && !u.yielded && !u.inbound && seen(u.pos) ? i : [])
    if (!this.met && about.length) {
      this.met = true
      want(about[0], 'seen', 0, 5)
    }
    cues.forEach((cue, n) => {
      if (cue.kind !== 'fire') return
      const { actor, target } = cue, v = t.units[target], u = t.units[actor]
      if (v.hostile && cue.down) {
        const near = about.find((i) => i !== target) ?? -1
        want(near, v.leader ? 'chief' : about.length === 1 ? 'last' : 'loss', n, v.leader ? 9 : about.length === 1 ? 7 : 3)
      } else if (v.hostile && cue.gone) want(target, 'cover', n, 6)
      else if (v.hostile && cue.attack === 'suppress') want(target, 'pinned', n, 4)
      else if (v.hostile && cue.hit) want(target, 'hurt', n, 2)
      else if (u.hostile && cue.hit && cue.struck === 'body') want(actor, 'flank', n, 1)
    })
    t.units.forEach((u, i) => {
      if (u.hostile && u.ran && !this.said.has('ran' + i)) {
        this.said.set('ran' + i, 1)
        want(i, 'runs', Math.max(0, cues.findIndex((c) => c.kind === 'step' && c.actor === i)), 8)
      }
    })
    // Whoever's in charge is the one doing the shouting.
    const still = t.units.findIndex((u, i) => u.steadied && !this.said.has('kept' + i))
    if (still >= 0) {
      this.said.set('kept' + still, 1)
      want(t.units.findIndex((u) => u.leader && u.hp), 'steady', 0, 8)
    }
    const best = wants.sort((a, b) => b.worth - a.worth)[0]
    this.count++
    // The big ones always get said. The rest wait their turn.
    if (!best || (best.worth < 5 && this.count - this.last < 4)) return []
    this.last = this.count
    const key = sideOf(t, t.units[best.who]) + best.kind
    this.said.set(key, (this.said.get(key) ?? t.landSeed) + 1)
    return [{ who: best.who, text: best.text, cue: best.cue }]
  }
}
