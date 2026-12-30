import { talks } from './missions.ts'
import { about } from './without.ts'
import type { Tale } from './tale.ts'

// What gets said aboard, between jobs. A few of them at a time, and nobody's keeping score.
// A number is one of the crew. A name is somebody with no portrait yet.
export type Line = [who: number | string, says: string]
type Reply = { say: string; back: Line[] }
export type Scene = { lines: Line[]; replies: Reply[] }
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Psalm = 8, Juno = 9, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14

// What they're up to when you go and sit with them.
export const doing: Record<number, string> = {
  1: 'Hask’s cleaning a rifle that was clean already.', 2: 'Teller’s counting the bandages again.', 3: 'Grist’s washing up. It’s very careful with the cups.',
  4: 'Sira’s gone quiet. It’s not like her.', 5: 'AX-4’s reading the fire safety notice.', 6: 'Dutch has got something in bits on the table.', 7: 'Ossa’s eating with a very long knife.', 8: 'Psalm’s ringing the bell that doesn’t ring.', 9: 'Juno’s only got one ear on the radio.',
  10: 'Moth’s in his usual chair. It wobbles.', 12: 'Yale’s sitting up very straight.', 13: 'Tally’s counting the spoons.', 14: 'Vohn’s taking up most of a bench.',
}
const scenes: Record<string, (sold: boolean) => Scene> = {
  // The first supper after the convoy. It always plays first.
  supper: (sold) => ({
    lines: [
      [Moth, 'Which chair’s mine? Prisoners didn’t get one.'],
      sold ? [Juno, 'That one. And don’t ask what was in the box. We sold it.'] : [Juno, 'That one. The box is a man reading out cargo weights. Then it’s nobody.'],
      [Grist, 'I have put out forty-four extra cups. I know. I will put them away in a minute.'],
    ],
    replies: [
      { say: 'Sit down, Moth. That one’s yours now.', back: [[Moth, 'It wobbles.'], [Dutch, 'They all wobble, love.']] },
      { say: 'Don’t get comfortable. We’re in port in two days.', back: [[Moth, 'What if I’ve already got comfortable?'], [Dutch, 'Then it’s your turn to wash up.']] },
    ],
  }),
  [Hask]: (sold) => ({
    lines: [
      [Hask, 'The breaks in that hull go inwards, Captain. I have seen ships shot, and I have seen ships rammed.'],
      [Dutch, 'It wasn’t a mine either. I’d have been proud of it.'],
      [Hask, sold ? 'You did not ask the broker what was in the box.' : 'I know that place on the recording. On our charts it was a hole. Somebody had drawn the edges very carefully.'],
    ],
    replies: [
      { say: 'Could the Krell do that?', back: [[Hask, 'If we could, the war would be nineteen years shorter.']] },
      { say: 'Keep it to yourself for now.', back: [[Hask, 'I ran from Palisade and told nobody. I do not recommend it.']] },
    ],
  }),
  [Teller]: (sold) => ({
    lines: [
      [Teller, 'Forty-four of them. No burns, no blast, no holes. I’ve written “unknown” forty-four times.'],
      [Juno, 'Who are the forms for?'],
      [Teller, sold ? 'Nobody. Whoever bought that box knows what goes in the gap, and they paid us so that we wouldn’t.' : 'Nobody. We don’t send them anywhere. I just think somebody should’ve filled one in.'],
    ],
    replies: [
      { say: 'Give me half.', back: [[Teller, 'There’s only one R in “torn”, Captain.']] },
      { say: 'Get some sleep.', back: [[Teller, 'You first. I can see your hands from here.']] },
    ],
  }),
  [Grist]: () => ({
    lines: [
      [Grist, 'I got the beds ready before we boarded. There was one for each of them.'],
      [Moth, 'We’ve only got three beds.'],
      [Grist, 'I was being hopeful. I was a medic on Ward Nine, before the gun. We had two hundred beds, and I kept the book.'],
    ],
    replies: [
      { say: 'What’s in the book?', back: [[Grist, 'Everyone. I believe that I missed one. It has been a long time to believe that.']] },
      { say: 'Do you want to go and get it?', back: [[Grist, 'It would not pay well, Captain. I have put it on the map in small letters.']] },
    ],
  }),
}
// The same suppers with somebody dead who'd have been talking. Sira and Juno never leave the ship, so they're always there.
const quiet: Record<number, Scene> = {
  1: { lines: [[Sira, 'I’ve put too many plates out.'], [Juno, 'Leave them. We’ll say they’re for the washing up.']], replies: [
    { say: 'Leave them out.', back: [[Sira, 'All of them?'], [Juno, 'All of them.']] }, { say: 'We’re in port in two days.', back: [[Juno, 'Then we’ll have an early night, twice.']] }] },
  2: { lines: [[Juno, 'I keep hearing them knock.'], [Sira, 'They’ve stopped, Juno.'], [Juno, 'I know they’ve stopped.']], replies: [
    { say: 'Turn the radio up.', back: [[Juno, 'It is up.']] }, { say: 'So do I.', back: [[Sira, 'Eat something. Both of you.']] }] },
  3: { lines: [[Sira, 'So who’s the caretaker?'], [Juno, 'Somebody who’s kept a war going for twenty years.']], replies: [
    { say: 'I promised Vance. We’re going to stop it.', back: [[Sira, 'What with? There’s more chairs than people.']] }, { say: 'We could just walk away from this.', back: [[Juno, 'You first, Captain. No? Pass the bread, then.']] }] },
  4: { lines: [[Sira, 'It’s loud in here.'], [Juno, 'Nobody’s said anything.'], [Sira, 'That’s what I mean.']], replies: [
    { say: 'I should have told you sooner.', back: [[Juno, 'You told us, Captain. Eat something.']] }, { say: 'Eat up. There’s work.', back: [[Sira, 'There’s always work.']] }] },
  5: { lines: [[Juno, 'Twenty years of the dead, in columns. I can’t stop thinking about it.'], [Sira, 'Are ours in it?'], [Juno, 'Not yet.']], replies: [
    { say: 'They won’t be.', back: [[Juno, 'I’ll hold you to that.']] }, { say: 'Think about something else.', back: [[Sira, 'I tried her on cards. She counted them.']] }] },
  6: { lines: [[Sira, 'I keep plotting the way back to Halfway.'], [Juno, 'I know. I keep calling it.']], replies: [
    { say: 'That black ship burned them because of us.', back: [[Juno, 'It pulled the trigger, Captain. You didn’t.']] }, { say: 'Anyone wants off at the next beacon, say so now.', back: [[Sira, 'And go where?']] }] },
  7: { lines: [[Juno, 'The Synths have signed. They all used the same pen.'], [Sira, 'Are we winning?'], [Juno, 'We’re eating. It’s a start.']], replies: [
    { say: 'We’ll need everybody we can get.', back: [[Sira, 'We needed the ones we had.']] }, { say: 'Get some rest.', back: [[Juno, 'You’ve been standing there for an hour, Captain.']] }] },
  8: { lines: [[Juno, 'Pell’s locked up. Wray’s signed on. That’s two good things.'], [Sira, 'Why does it feel like we lost?']], replies: [
    { say: 'I can count chairs too.', back: [[Sira, 'I’ll leave them where they are, then.']] }, { say: 'We didn’t. Eat.', back: [[Juno, 'That’s an order, Sira. It’s nearly food.']] }] },
  9: { lines: [[Sira, 'Three fleets out there, and nobody’s shooting.'], [Juno, 'They keep asking how many of us there are.']], replies: [
    { say: 'Tell them enough.', back: [[Juno, 'I have been.']] }, { say: 'Tell them the truth.', back: [[Juno, 'I did. They went quiet. Then they asked where to park.']] }] },
  10: { lines: [[Juno, 'I’ve written the letters home, Captain. They only want signing.'], [Sira, 'What do they say?'], [Juno, 'That they weren’t on their own.']], replies: [
    { say: 'Give me the pen.', back: [[Juno, 'It’s the one that works. Don’t lose it.']] }, { say: 'I’ll write them myself.', back: [[Juno, 'I thought you might. I left the tops blank.']] }] },
  11: { lines: [[Juno, 'Is this the last supper?'], [Sira, 'It’s the last beans.']], replies: [
    { say: 'You can have mine.', back: [[Juno, 'Eat them, Captain.']] }, { say: 'There’ll be cake after.', back: [[Sira, 'It’ll be terrible. I’ve got the recipe.']] }] },
}
// Whether somebody who's died would be in it, or be talked about as if they hadn't.
const haunted = (chat: Scene, t: Tale) => t.lost.length > 0 && [...chat.lines, ...chat.replies.flatMap((r) => [[Brack, r.say] as Line, ...r.back])]
  .some(([who, line]) => t.lost.includes(who as number) || about(line, t.lost))
export function scene(id: string, t: Tale): Scene | undefined {
  const chat = t.mission > 1 ? talks[t.mission].scenes[id]?.(t) : scenes[id]?.(t.box === 'sold')
  return chat && id === 'supper' && haunted(chat, t) ? quiet[t.mission] : chat
}
// What's remembered is which thing Brack said back: 'supper-0', '1-1', and '2.1-1' after Mission 2.
export const topic = (id: string, t: Tale) => (t.mission > 1 ? t.mission + '.' : '') + id
// Nobody can be in here and in somebody's brig. Anything they'd have a line in waits till they're back.
// Supper doesn't, because the story's in it.
function held(id: string, t: Tale) {
  const who = t.watch?.prisoner ?? -1, chat = scene(id, t)
  if (chat && haunted(chat, t)) return true
  return who >= 0 && (id === String(who) || !!chat && [...chat.lines, ...chat.replies.flatMap((r) => r.back)].some(([i]) => i === who))
}
// Who still has something to say, in the order they'll say it. If it's about a job, it goes when the job's done.
export function waiting(t: Tale) {
  const { order, done }: { order: (string | number)[]; done: Record<string, string> } = talks[t.mission] ?? { order: ['supper', Hask, Teller, Grist], done: { [Grist]: 'tale-ward' } }
  return order.map(String).filter(id => {
    if (t.lost.includes(Number(id)) || t.heard.some(h => h.split('-')[0] === topic(id, t))) return false
    const recruited = Number(id) === Ossa || Number(id) === Psalm
    if (recruited ? !t.done.includes(done[id]) || t.heard.includes('shore.' + done[id]) : t.done.includes(done[id])) return false
    return id === 'supper' || !held(id, t)
  })
}
export const talkers = [Hask, Teller, Grist, Sira, AX4, Dutch, Ossa, Psalm, Juno, Moth, Yale, Tally, Vohn]

// The last three are the thing in the bottom of the locker: its name, and what's said about it before and after it's earned.
type Locker = { past: string; greeting: string; quips: Record<number, string>; keep: [string, string, string] }
export const lockers: Record<number, Locker> = {
  [Brack]: {
    past: 'Killed in action at Virilon Beta, on paper. Turned a distress call down once. Hasn’t since.',
    greeting: 'My own locker. I know what’s in it. It’s mostly socks.',
    quips: {
      1: 'Plate for the Captain. That’ll look good to the ones without any.', 2: 'It beeps when I’m wrong. We’ve already got Teller for that.',
      3: 'My knees are going to write to somebody about this.', 4: 'I’ve been hit by doors that were gentler.',
      5: 'I like to be near enough to hear them swear.', 6: 'How do I sit down?',
    },
    keep: ['A distress flimsy', 'Folded very small. It’s a receipt. Leave it.', 'There are two in there now. The second one says “thank you”. <b>+2 health and +1 move.</b>'],
  },
  [Hask]: {
    past: 'Ran from Palisade. At Virilon Beta, Brack gave him his rifle back. Hask followed him west.',
    greeting: 'You may look. Please put things back where they were.',
    quips: {
      1: 'It is heavy. So was the last one, and I was glad of it.', 2: 'It has told me where to aim. I have told it to be quiet.',
      3: 'Boots? You think that I plan to run again? Fine. Buy the boots.', 4: 'This is a loud way to say what I was already saying.',
      5: 'Good. Now they can be further away from everybody.', 6: 'Nobody will see me in this. They will see the wall I am standing in.',
    },
    keep: ['Something in a flag', 'It’s long, it’s heavy, and it’s none of your business yet.',
      'It’s the rifle from Palisade. Hask has taken the flag off it, and cleaned it. <b>+1 range and +10 aim.</b>'],
  },
  [Teller]: {
    past: 'Buried a brother in this job. Wears his coat. The hole was in it when he got it.',
    greeting: 'If you’re after painkillers, they’re counted.',
    quips: {
      1: 'The coat goes over the top. That’s not a discussion.', 2: 'I’ve spent years learning where not to put holes. This does it backwards.',
      3: 'So I can get to you quicker. You could just get shot nearer.', 4: 'I’m only going to have to sew them up again.',
      5: 'It won’t fit in the bag. Everything has to fit in the bag.', 6: 'I can’t feel my hands in this. I need my hands.',
    },
    keep: ['His brother’s kit', 'It’s a field kit with a name on it, and the name isn’t his. He’s never opened it.',
      'It’s open now. There’s a list in the lid of everything he’d run out of. <b>+1 move, and one more field dressing for the party.</b>'],
  },
  [Grist]: {
    past: 'Saved Hask at Virilon Beta. They put its medic’s mind in a siege frame. Hask brought it home.',
    greeting: 'Hello, Captain. Are you hurt? You can just visit. That is allowed.',
    quips: {
      1: 'Thank you. I have painted a small cross on it.', 2: 'It counts targets. I have asked if it can count patients.',
      3: 'They make these in my size. Somebody had to think about that.', 4: 'This will make more work for me. Both of my jobs.',
      5: 'Longer reach means I can pin them before they hit the squad.', 6: 'Heavy plating. Good—stops shrapnel from wrecking the ward book.',
    },
    keep: ['The ward book', 'It isn’t here. It’s on Ward Nine, with everybody Grist ever patched up. Money won’t fetch it.',
      'It’s got four hundred and seven names in it now. Grist carries it inside the chest plate. <b>+3 health, and one more field dressing for the party.</b>'],
  },
  [Dutch]: {
    past: 'Thirty years clearing mines. She laid most of them.',
    greeting: 'Don’t lean on that. Or that.',
    quips: {
      1: 'I’ve got all my fingers. In this trade that’s the whole CV.', 2: 'I don’t bother aiming. I drop charges where they’re about to step.',
      3: 'Handy. Trick with mines is always being three bulkheads away.', 4: 'Now that’s got kick. Burns hot on the breach.',
      5: 'Extra range! Somebody finally listened to the sapper.', 6: 'Seen what blast rigs look like after a detonation. Ugly, but you walk out.',
    },
    keep: ['A tin of pins', 'There’s one for every mine she’s cleared. It rattles when she laughs.', 'It’s full. The last pin’s from the first mine she ever laid. <b>+1 health, and one more grenade.</b>'],
  },
  [Moth]: {
    past: 'Raider. You took him alive, and he’s still working out why. Took the ninth bunk.',
    greeting: 'Is this one mine? It’s got a door and everything.',
    quips: {
      1: 'Wait—actual fresh plate? Nobody’s bled in it yet?', 2: 'Optic says I’ve been pulling low-left for four years. Rude.',
      3: 'Watch this! No, hang on—watch this!', 4: 'Nearly dislocated my shoulder. Love it.',
      5: 'Barrel keeps snagging on hatches. Worth it for the punch.', 6: 'Feels like wearing a forklift. Somebody’ll have to winch me up.',
    },
    keep: ['Nothing yet', 'He’s had a locker for two days. He’s put a hat in it.', 'It’s a receipt for forty credits. He keeps it in the hat. <b>+2 health and +5 aim.</b>'],
  },
  [AX4]: {
    past: 'Somebody wiped its command chain and left the sentry core running. Still guards hatches out of habit.',
    greeting: 'Locked it myself. Step inside if you need inventory.',
    quips: {
      1: 'Additional ceramic layers. Servos can carry the weight.', 2: 'Ballistic solution matches mine to two decimals. Acceptable.',
      3: 'Jump thrusters on a sentry rig. Unusual, yet tactically sound.', 4: 'Higher muzzle velocity. Clears a choke point faster.',
      5: 'Extends kill-zone to the far bulkhead.', 6: 'Maximum armour density. Nothing gets past my corner.',
    },
    keep: ['A blank order form', 'It’s in a frame. AX-4 says that it’s the best one it has had.', ''],
  },
  [Ossa]: {
    past: 'Champion of a regiment that has asked him never to say so.',
    greeting: 'Touch the blade and you’ll leave a finger behind.',
    quips: {
      1: 'Won eleven ring-bouts in lighter mail. War’s dirtier than the ring.', 2: 'Sights are for gunners. Still—useful for spotting flanks.',
      3: 'Good. Cowards always break sprint when they see steel.', 4: 'Loud sidearm. Draws their eyes while I close.',
      5: 'Long barrel? Insulting, Captain—though handy across a gap.', 6: 'Too stiff for a proper lunge. Stops a rail-slug, though.',
    },
    keep: ['A broken fin', 'It’s his. He snapped it off himself. It’s how you leave a Krell regiment.', ''],
  },
  [Psalm]: {
    past: 'A chaplain unit. The faith was discontinued. The chaplain wasn’t.',
    greeting: 'Step in, Captain. Quiet’s free.',
    quips: {
      1: 'More plate means more time holding the doorway for the living.', 2: 'Prefer to miss. Prefer you alive more.',
      3: 'Gets me between the gun and the wounded a second sooner.', 4: 'Harsh muzzle blast. Still, better theirs than ours.',
      5: 'Covers the squad from down the corridor.', 6: 'Broad shoulders—room for two Coyotes behind my shield.',
    },
    keep: ['A bell with no clapper', 'Psalm rings it before supper. Everybody comes anyway.', ''],
  },
  [Mule]: {
    past: 'Cargo loader, serial 87. Nobody told it what happened to the other 86.',
    greeting: 'LOCKER ASSIGNED. CRATE SECURED BEHIND BULKHEAD.',
    quips: {
      1: 'EXTRA CHASSIS PLATE BOLTED. LOAD CAPACITY NOMINAL.', 2: 'TARGETING OPTIC CALIBRATED FOR MOVING HAZARDS.',
      3: 'THRUSTER BOOTS FITTED. HEAVY LANDINGS EXPECTED.', 4: 'COIL OUTPUT RAISED. RECOIL WITHIN HYDRAULIC LIMITS.',
      5: 'EXTENDED BARREL CLEARS LOADING BAY LENGTH.', 6: 'FULL BULKHEAD-GRADE ARMOUR. READY FOR HEAVY LIFTING.',
    },
    keep: ['A box marked 87', 'It won’t say what’s in it. It’s carried it a very long way.', ''],
  },
  [Yale]: {
    past: 'Dock marine. Told to guard a door, and guarded a different one.',
    greeting: 'Inspection, sir? Captain—sorry. Force of habit.',
    quips: {
      1: 'Actual Directorate-spec plate! Thought everything aboard was scavenged.', 2: 'Issued these in boot camp. Always drifted two clicks left.',
      3: 'Sergeants said jump rigs were for recon show-offs. Wrong as usual.', 4: 'Pretty sure this booster’s illegal in four sectors. Bolt it on.',
      5: 'Good—stops their snipers pinning us at the airlock.', 6: 'Heavy breach rig. Slow on stairs, great when the hallway’s hot.',
    },
    keep: ['Two shoulder badges', 'She unpicked them herself. She hasn’t thrown them out.', 'They’re back on, upside down. Her mum does very small stitches. <b>+2 health and +5 aim.</b>'],
  },
  [Tally]: {
    past: 'Kept the books for both sides of a war. Reported it as a mistake.',
    greeting: 'Locker opened nineteen times, Captain. Everything’s itemised.',
    quips: {
      1: 'Composite vest logged and fitted. Receipt filed.', 2: 'Reduces ballistic variance by eight percent. Clean maths.',
      3: 'Nine years behind a ledger desk—jump boots are a steep learning curve.', 4: 'Minus ten accuracy, plus one damage. Risky margin, noted.',
      5: 'One extra tile of firing envelope. Worth the invoice.', 6: 'Bulky chassis. Cuts transit speed, lowers repair bills.',
    },
    keep: ['The ledger', 'It’s the original. Everybody else has a copy.', 'There’s a carbon copy tucked in the back. “Reason for leaving: Friday.” <b>+1 move and +10 aim.</b>'],
  },
  [Vohn]: {
    past: 'Commanded a Krell fleet until there wasn’t one.',
    greeting: 'My old flagship cabin was six times this size. Fewer leaks, too.',
    quips: {
      1: 'Directorate plate. Shot enough holes through it to know the weak seams.', 2: 'Optic marks the target. I’d rather smell the cordite.',
      3: 'Faster boots. Good—hate crossing open ground slow.', 4: 'Kicks like a breaching ram. Means it hits hard.',
      5: 'Longer barrel keeps them off the boarding ramp.', 6: 'Survived a flagship break-up without this. Still, smart iron for a breach.',
    },
    keep: ['A fleet seal', 'It’s broken in half. The other half’s at Anchor-Point.', 'Both halves, on one bit of string. They don’t fit. <b>+3 health and +5 aim.</b>'],
  },
}
// They've all got an opinion about what you buy them.
const secondhand: Record<number, string> = {
  1: 'It’s got somebody else’s initials in it.', 2: 'I can see everything. I’m not sure I wanted to.', 3: 'These were worth the shuttle fare.',
  4: 'It kicks. So do I.', 5: 'It won’t fit in my bunk. I’ll manage.', 6: 'Now you’ll get your money’s worth out of me.',
  7: 'Get me close and stand back.', 8: 'I’ll be over there, a long way over there.', 9: 'It weighs nothing. I keep checking I’ve still got it.',
  10: 'Everybody’s going to know where I am.', 11: 'It’s for hull plates. It’ll do for doors, and whoever’s behind them.', 12: 'Somebody made this out of a sink.',
  13: 'There’s still a marine’s name on the stock.', 14: 'I’m not asking where the hook’s been.', 15: 'It holds steady. That makes one of us.', 16: 'Good for tins as well.',
  17: 'It’s warm. Why is it warm?', 18: 'If you can’t see me, that’s the idea.', 19: 'Everybody’s going to be very nice to me now.', 20: 'Don’t slap me on the back.',
  21: 'It’s got a window. I’ve gone up in the world.', 22: 'Short throw. Very short throw.', 23: 'It makes your teeth hum.', 24: 'Nobody ever got shot by somebody who couldn’t see them. Much.',
  25: 'Breathe in, it’s good for you.', 26: 'Pink. Lovely.',
}
export const quip = (who: number, item: number) => lockers[who]?.quips[item] ?? secondhand[item]
export const folk = { Human: 'Human', Veyri: 'Krell', Synthetic: 'Synth' } as Record<string, string>
