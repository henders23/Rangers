import { result, type Cue, type Tactical } from './tactics.ts'

// The few times in a fight when everything ought to stop for a second. If it happened every
// time somebody was shot it'd be a tic, so each kind only comes round once a fight, and most fights see none.
export type Moment = { kind: 'fallen' | 'saved' | 'last' | 'whisker'; who: number; say: string; title: string; cue: number }

// What each of them says when somebody else goes down.
const fallen: Record<number, string[]> = {
  0: ['No. No, no. Stay with me.', 'I’ve got you. I’m coming.'],
  1: ['Not that one. Take me instead.', 'Stay awake. That is an order.'],
  2: ['I can fix it. Keep them off me and I can fix it.', 'Nobody move them.'],
  3: ['GET UP. PLEASE GET UP.', 'I will carry them. Move.'],
  4: ['They’ve stopped answering. Captain, they’ve stopped answering.', 'I heard that. I felt that.'],
  5: ['Crew member offline. I do not accept this.', 'Recalculating. No. Recalculating.'],
  6: ['Oh, you daft beggar. Hold on.', 'Somebody get over there!'],
  7: ['Up! You are not finished! Up!', 'Who did that? Which one of you did that?'],
  8: ['I was meant to be standing there.', 'My shield was on the wrong side.'],
  9: ['Man down. Man down. Oh, please.', 'I had them on the channel a second ago.'],
  10: ['They’ve gone quiet. I don’t like them quiet.', 'Cover me. Somebody cover me.'],
  11: ['THIS ONE IS NOT CARGO.', 'I will lift them. Clear a path.'],
  12: ['Shift over. I’ll stand in front of them.', 'Not on my watch. Not again.'],
  13: ['That isn’t in the budget. That was never in the budget.', 'Get them up. I’ll find the money.'],
  14: ['Remember who did this. I shall.', 'On your feet, small one.'],
}
const saves = ['I had a plan for that. That wasn’t it.', 'You owe me a drink. A big one.', 'Don’t make me do that twice.']
const lasts = ['That’s it. That’s all of them.', 'Listen. Nothing. Lovely.', 'Is that everybody? That’s everybody.']
const whiskers = ['One more minute and that was us.', 'I’m going to sit down now.', 'Nobody tell anyone how close that was.']
const pick = (list: string[], t: Tactical) => list[t.landSeed % list.length]
// `had` is every kind this fight's already used up.
export function moment(t: Tactical, cues: Cue[], had: Set<string>): Moment | undefined {
  if (!t.field || t.drill) return
  const mates = t.units.filter((u) => !u.hostile && u.hp > 0)
  if (!mates.length) return
  const nearest = (to: number) => mates.find((u) => u.id === 0 && t.units[to] !== u) ?? mates.find((u) => t.units[to] !== u)
  const hit = (cue: Cue, who: (i: number) => boolean) => cue.kind === 'fire' ? cue.down && who(cue.target) : cue.kind === 'blast' && cue.down.some(who)
  const down = cues.findIndex((c) => hit(c, (i) => !t.units[i].hostile && !t.units[i].hp))
  if (down >= 0 && !had.has('fallen')) {
    const cue = cues[down], who = cue.kind === 'fire' ? cue.target : cue.kind === 'blast' ? cue.down.find((i) => !t.units[i].hostile && !t.units[i].hp)! : 0
    const by = nearest(who)
    if (by) return { kind: 'fallen', who: by.id, title: t.units[who].name + '’s down', say: pick(fallen[by.id] ?? fallen[0], t), cue: down }
  }
  // Somebody stepped in front of one.
  const step = t.detail?.intervened
  if (step && !had.has('saved')) {
    const at = Math.max(0, cues.findIndex((c) => c.kind === 'heal'))
    return { kind: 'saved', who: step.from, title: 'Not today', say: pick(saves, t), cue: at }
  }
  const won = result(t) === 'won'
  // Out with no time left, or with hardly anybody on their feet.
  const ragged = mates.length <= 1 || mates.every((u) => u.hp * 3 <= u.max)
  if (won && !had.has('whisker') && ((t.limit > 0 && t.round >= t.limit) || ragged)) return { kind: 'whisker', who: mates[0].id, title: 'By a whisker', say: pick(whiskers, t), cue: cues.length - 1 }
  // The last of them, if it took some doing.
  const clear = !t.units.some((u) => u.hostile && !u.yielded && !u.gone && (u.hp > 0 || u.inbound))
  const end = cues.findLastIndex((c) => hit(c, (i) => t.units[i].hostile))
  if (clear && end >= 0 && !had.has('last') && t.round >= 5) {
    const cue = cues[end], by = !t.units[cue.actor].hostile && t.units[cue.actor].hp ? t.units[cue.actor] : mates[0]
    return { kind: 'last', who: by.id, title: 'The last one', say: pick(lasts, t), cue: end }
  }
}
// The same for the ship: home with next to nothing left of her.
export const scraped = (left: number, whole: number) => left > 0 && left <= whole * 0.15
