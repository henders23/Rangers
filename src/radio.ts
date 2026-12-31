import type { Battle } from './battle.ts'
import { along } from './aims.ts'
import { beats as later } from './missions456.ts'
import { beats as third } from './missions789.ts'
import { beats as fourth } from './missions1012.ts'
import type { Tactical } from './tactics.ts'

// What gets said while it's happening. Each line waits for its moment, and is said once a try.
//   r2    the start of round two           got    you've picked up who you came for, and got+1 the round after
//   last  one enemy left on the deck       down   one of yours goes down
//   run, deal  Orrun's running, or you've taken what he offered
//   half  the first of two jobs is done, and half+1 straight after
//   d7    seven seconds after the lights go off beside the pulsar, and away once you're round it
//   t12   twelve seconds into a battle     half   the first ship you met is under half
//   one   one ship left to fight           hurt   your own hull's under 40%
//   near  the job's nearly done            ward   whoever you're looking after is under half
export type Beat = [when: string, who: number | string, line: string]
export const beats: Record<string, Beat[]> = {
  ...later,
  ...third,
  ...fourth,
  'founding-0': [
    ['r1', 0, 'Two relays, Hask. I’ll take the near one.'],
    ['r2', 1, 'The yard drones have opinions about that.'],
  ],
  'founding-1': [
    ['t4', 4, 'Keep the engines clear. I can get us to the pumps.'],
  ],
  'founding-12': [
    ['t5', 2, 'That tender has six beds and no armour. Stay close.'],
    ['t12', 'Munoz, on the pipe', 'Try the flak. I spent all night getting that feed straight.'],
    ['ward', 4, 'Bring us alongside. We can take the next one.'],
  ],
  'founding-8': [
    ['r1', 'Dock radio', 'Krell. The power board’s in the stores. It runs the lights, and the cell. I never said that.'],
    ['r01', 1, 'Brack. If you can hear me, make a noise.'],
    ['got', 'Dock radio', 'Krell freighter, you’re clear to leave. One passenger short.'],
    ['got2', 1, 'Two more, by the east door. They’ve brought torches.'],
  ],
  'founding-2': [
    ['r1', 1, 'One patient. I’m getting used to carrying people.'],
    ['got', 0, 'We’ve got them. Back to the airlock.'],
  ],
  'founding-3': [
    ['r1', 1, 'I know that voice. Leave the channel open.'],
    ['got', 2, 'Keep that cell away from the live cables.'],
  ],
  'founding-5': [
    ['r1', 0, 'Dutch wants the charges back in one piece. Mind your fire.'],
    ['got', 1, 'I had hoped the box would be smaller.'],
  ],
  'founding-7': [
    ['t3', 9, 'I can hear him breathing. He can’t hear us.'],
    ['near', 0, 'Teller, bring your bag. Hask, you’re with me.'],
  ],
  'tale-ambush': [
    ['t5', 'Scavenger, Gleaner', 'THIS WRECK IS CLAIMED. YOU ARE ALSO A WRECK. YOU ARE ALSO CLAIMED.'],
    ['t20', 3, 'Their orders are looping. They’re trying to salvage us.'],
    ['half', 0, 'She’s coming apart. Keep hitting her.'],
    ['one', 9, 'One left. It’s still trying to weigh us.'],
  ],
  'tale-hull': [
    ['r1', 0, 'Blue to move. Red to shoot. Box is upstairs.'],
    ['r2', 10, 'Captain? I’m on the ceiling.'],
    ['r2', 3, 'Captain. I am on the ceiling.'],
    ['r2', 0, 'Boots on. We’re floating.'],
    ['r3', 3, 'I have counted the crew. I will count again.'],
    ['got', 2, 'Forty-four of them. Locked in. Not a mark on them.'],
    ['got', 0, 'Forty-four of them. Locked in. Not a mark on them.'],
    ['got+1', 0, 'We’ve got the box. Look at your boots and walk.'],
    ['last', 1, 'One drone left. It is trying to weld the wall back on. I am almost sorry.'],
  ],
  'tale-scrap': [
    ['r1', 'Somebody on the dock', 'Is that Moth? Moth! You owe me forty credits!'],
    ['r2', 10, 'I do owe him forty credits.'],
    ['r2', 0, 'He does owe him forty credits.'],
    ['last', 0, 'Last one. Somebody ask him if he wants his forty credits.'],
  ],
  'tale-toll': [
    ['t5', 'Lucky Penny', 'It’s a hundred to come through. Two hundred if you’re ugly. That’s three hundred, that is.'],
    ['one', 4, 'My cousin’s listening in. He says could you do it louder.'],
  ],
  'tale-notice': [
    ['t5', 'Final Notice', 'Good evening, Captain Brack. We do apologise for the hour. It’s about a box.'],
    ['half', 'Final Notice', 'I’m afraid I’ll have to put that in writing.'],
    ['one', 9, 'The other one’s asking if we’d consider instalments.'],
  ],
  'tale-ward': [
    ['r1', 'Ward Nine', 'WELCOME TO WARD NINE. PLEASE TAKE A SEAT. YOU WILL BE SEEN SHORTLY.'],
    ['r2', 3, 'They believe we are patients. They are not wrong for very long.'],
    ['got', 3, 'This is my writing. I had forgotten that I had writing.'],
    ['last', 'Ward Nine', 'VISITING HOURS ARE NOW OVER.'],
  ],
  'tale-haul': [['r1', 0, 'One cell. In and out. Kettle’s on.']],
  // From here on, a line from somebody who might not have come has one of Brack's behind it.
  'tale-field': [
    ['t5', 'Carrion Right', 'This is our grave, humans. Go and find your own.'],
    ['t20', 4, 'Mine on the left. Mine on the right. I’ll go up, then.'],
    ['half', 1, 'They are not soldiers. They have forgotten how to stop, that is all.'],
    ['one', 0, 'One left. Give them room to run, if they’ve got the sense.'],
  ],
  'tale-prow': [
    ['r1', 0, 'That code’s eleven years old. Find me who’s sending it.'],
    ['r2', 1, 'They are going through her pockets. My own people. I know that song.'],
    ['r4', 2, 'Clean bandages, on the floor. Somebody’s still aboard.'],
    ['r4', 0, 'Clean bandages, on the floor. Somebody’s still aboard.'],
    ['got', 'Krell foreman', 'It’s full of people! Nobody said that it was full of people!'],
    ['last', 1, 'I have told the last one to go home. He is thinking about it.'],
    ['last', 0, 'One left. Hurry up. This deck’s getting warm.'],
  ],
  'tale-letters': [
    ['r1', 'Head picker', 'Finders keepers! There’s birthday money in some of these!'],
    ['r3', 0, 'Mind the parcels. Some of them are addressed.'],
    ['got', 0, 'That’s the sack. It’s heavier than you’d think.'],
    ['last', 'A picker', 'All right, all right! You can have the postcards!'],
  ],
  'tale-safe': [
    ['t5', 'Due Process', 'Kestrel 9, you’re carrying a Krell. Hand it over and we’ll say no more.'],
    ['t18', 'Sarro', 'I can hear them. I would like to say that I am not an “it”.'],
    ['near', 0, 'Nearly there. Tell them the Krell’s got a name.'],
  ],
  'tale-claim': [
    ['t5', 'Old Grievance', 'That was our salvage! We saw it first, and we shouted!'],
    ['near', 6, 'The other one hasn’t even shouted. He’s just here with his friend.'],
  ],
  'tale-vow': [
    ['r1', 1, 'He used to stand at the back. He will be at the back.'],
    ['run', 'Captain Orrun', 'Which of you is it? I gave an order. You pulled the trigger.'],
    ['run2', 1, 'Yes. I know which one I am.'],
    ['deal', 'Third Recon', 'That’s our names you’ve got there, Hask. Put it down.'],
  ],
  'tale-ring': [
    ['r1', 0, 'Champion’s down in the ring. Nobody bow.'],
    ['r2', 'The champion', 'Ossa sends humans? He was never any good!'],
    ['r3', 'Ossa, on the radio', 'His left foot. Watch his left foot.'],
    ['r5', 'The champion', 'I beat him! I beat him in eleven seconds!'],
    ['r6', 'Ossa, on the radio', 'I was at breakfast.'],
  ],
  'tale-post': [
    ['r1', 0, 'Lights are on. Kettle’s warm. Shout if you see anybody.'],
    ['r2', 10, 'Captain? I’ve seen somebody. I think it’s two people.'],
    ['r2', 0, 'There’s somebody there. No. That’s not somebody.'],
    ['r4', 3, 'They have pulses. Some of them have more than one.'],
    ['r4', 0, 'That was a uniform once. One of ours.'],
    ['got', 0, 'There’s a tape still running. Bring it.'],
    ['last', 0, 'One more. Do it quickly. They’d want you to.'],
  ],
  'tale-chase': [
    ['t1', 4, 'Black on black. I can’t see a thing.'],
    ['t3', 4, 'Star’s coming round. Fire when it flashes.'],
    ['t9', 'A voice', 'Good evening, Kestrel 9. You have something of Commander Vance’s.'],
    ['t14', 'A voice', 'Please don’t be frightened. It never helps.'],
    ['t18', 0, 'Who’s this?'],
    ['t21', 'The caretaker', 'A caretaker. We keep your war level.'],
    ['t28', 4, 'Nearly at the star. It’s going to blind us.'],
    // Nobody answers it from here on. They daren't.
    ['d1', 4, 'Run the engines when it flashes. It’s louder than we are.'],
    ['d7', 'The caretaker', 'Any of you could have ended it by putting down a gun.'],
    ['d16', 'The caretaker', 'We’ve been waiting twenty years to see who would.'],
    ['d24', 'The caretaker', 'Are you still there, Kestrel 9?'],
    ['away', 0, 'Will it blind them?'],
    ['away2', 4, 'Them first.'],
  ],
  'tale-hush': [
    ['r1', 'The mast', 'KESTREL 9. KESTREL 9. KESTREL 9.'],
    ['r3', 'The mast', 'KESTREL 9. ALL HANDS IDENTIFIED. KESTREL 9.'],
    ['r5', 0, 'Who gave it the watch bill?'],
    ['last', 0, 'One left. Then I want it quiet.'],
  ],
  'tale-water': [
    ['t5', 'Last Reminder', 'THIS WATER IS OVERDUE. PLEASE RETURN IT TO THE COLLECTIVE.'],
    ['t18', 4, 'They drank it, you tin bucket! It’s water!'],
    ['near', 'Last Reminder', 'YOUR ACCOUNT HAS BEEN PASSED TO A COLLEAGUE.'],
  ],
  'tale-kit': [
    ['r1', 2, 'He’d have put it upstairs. He always put things upstairs.'],
    ['r3', 'A stretcher', 'PLEASE LIE DOWN. PLEASE LIE DOWN. PLEASE LIE DOWN.'],
    ['got', 2, 'It’s still cold. Don’t anybody drop it. Don’t anybody breathe on it.'],
    ['last', 0, 'One left. Get her and that box out of here.'],
  ],
}

// Has its moment come? `got` is the round you picked them up in, or 0.
export function moment(when: string, at: { battle?: Battle; tactical?: Tactical; got?: number }) {
  const { battle: b, tactical: t, got = 0 } = at
  if (t) {
    // Orrun's answer to yours.
    if (when.startsWith('run') || when === 'deal') return t.order?.state === when.replace('2', '')
    if (t.brig && ['one', 'all', 'loud'].includes(when)) return when === 'loud' ? !t.sneak && t.brig.state === 'quiet' : t.brig.state === when
    if (when[0] === 'r') return t.round >= Number(when.slice(1))
    if (when.startsWith('got')) return got > 0 && t.round >= got + Number(when.slice(4) || 0)
    // One of two things done, and then whatever's said about it.
    if (when.startsWith('half')) return t.recorder < 0
    if (when === 'down') return t.units.some((u) => !u.hostile && !u.hp)
    const foes = t.units.filter((u) => u.hostile && u.hp && !u.yielded)
    return when === 'last' && t.round > 1 && foes.length === 1
  }
  if (!b || b.elapsed <= 0) return false
  if (b.star) {
    const s = b.star.state
    if (when.startsWith('away')) return s === 'away'
    if (when[0] === 'd') return (s === 'dark' || s === 'found') && b.star.clock >= Number(when.slice(1))
    if (s !== 'hunted') return false
  }
  if (when[0] === 't') return b.elapsed >= Number(when.slice(1))
  if (when === 'half') return b.enemies[0].hp > 0 && b.enemies[0].hp < b.enemies[0].max / 2
  if (when === 'hurt') return b.hp < b.full * 0.4
  if (when === 'near') return along(b) >= 0.65
  if (when === 'ward') return b.aim?.kind === 'guard' && b.aim.hp * 2 <= b.aim.max
  return when === 'one' && b.enemies.length > 1 && b.enemies.filter((e) => e.hp > 0 && !e.captured).length === 1
}
// Long enough to read it twice.
export const airtime = (line: string) => 3.2 + line.length / 15

export type Airwaves = { said: Set<string>; got: number; line?: Beat; until: number; urgent: Beat[] }
export const newAirwaves = (): Airwaves => ({ said: new Set(), got: 0, until: 0, urgent: [] })
// Something that can't wait for the script. Said once.
export function interrupt(a: Airwaves, beat: Beat) {
  if (a.said.has(beat[0])) return
  a.said.add(beat[0])
  a.urgent.push(beat)
}
// One at a time, in the order they're written. Two people never talk over each other.
export function listen(a: Airwaves, id: string, at: { battle?: Battle; tactical?: Tactical }, now: number, aboard: (ranger: number) => boolean = () => true) {
  if (at.tactical && (at.tactical.carrier >= 0 || at.tactical.task?.got) && !a.got) a.got = at.tactical.round
  if (now < a.until) return false
  const had = a.line
  a.line = undefined
  const next = a.urgent.shift() ?? (Object.hasOwn(beats, id) ? beats[id] : []).find((b) => !a.said.has(b[0]) && (typeof b[1] !== 'number' || aboard(b[1])) && moment(b[0], { ...at, got: a.got }))
  if (next) {
    a.said.add(next[0])
    a.line = next
    a.until = now + airtime(next[2])
  }
  return !!had || !!next
}
