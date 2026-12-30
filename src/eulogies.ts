import { firstRecruit, isRecruit, recruit } from './recruits.ts'

// What's said about somebody who didn't come home: who speaks up first, and the two things Brack could say.
// Whichever he picks is what's read out at the end. This file only has the words. farewell.ts puts them on the screen.
type Said = [who: number, line: string]
export type Eulogy = { by: Said[]; words: [string, string] }
const Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Psalm = 8, Juno = 9, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14

// The last one in each list is Sira or Juno, who never leave the ship, so there's always somebody to say something.
export const crew: Record<number, Eulogy> = {
  [Hask]: {
    by: [[Moth, 'He had the bunk nearest the door. Nobody wants it.'], [Sira, 'His mug’s on the hook. I’ve told everybody it stays there.']],
    words: ['You ran from one war, Hask. You never ran from us.', 'Rest easy. That’s an order, and you can ignore it.'],
  },
  [Teller]: {
    by: [[Grist, 'I counted the painkillers for Teller. They are all there.'], [Juno, 'There’s a list in the lid of the medical bag. It’s all things for us to do.']],
    words: ['You patched up every one of us. I’m sorry we were late.', 'Nobody write “unknown” on that form. We know exactly who it was.'],
  },
  [Grist]: {
    by: [[Teller, 'I keep finding clean cups. It must’ve washed them all before we left.'], [Sira, 'There’s one cup too many on the rack. Grist would’ve noticed before I did.']],
    words: ['Put Grist down as a medic. Never mind the gun.', 'You kept count of everybody. We’ll keep count of you.'],
  },
  [AX4]: {
    by: [[Dutch, 'The biscuits are still locked. I could open them. I’m not going to.'], [Juno, 'There’s nobody on the hatch, Captain. I keep looking at it.']],
    words: ['Stand down, AX-4. The hatch is shut.', 'Nobody gave you that post. You picked it.'],
  },
  [Dutch]: {
    by: [[Moth, 'There’s something in bits on the table. I don’t know which bits.'], [Sira, 'She left something in bits on the table. We’re all walking round it.']],
    words: ['Thirty years of mines, and not one of them got her.', 'Nobody lean on anything. She’d hate that.'],
  },
  [Ossa]: {
    by: [[Moth, 'He was teaching me the sword. I’d only got as far as dropping it.'], [Juno, 'His old regiment’s sent a flag. They said not to say it was them.']],
    words: ['Champion. I’ll say it, if they won’t.', 'He never took a step back. Write that down.'],
  },
  [Psalm]: {
    by: [[Grist, 'I rang the bell for supper. It does not ring. Everybody came.'], [Sira, 'Somebody ought to say something. It was always Psalm who did.']],
    words: ['I’m no good at this, Psalm. You’d have kept it short.', 'They stopped the faith. They never stopped you.'],
  },
  [Moth]: {
    by: [[Dutch, 'His chair still wobbles. I could mend it. I don’t want to.'], [Juno, 'He left his hat on the shelf, to see if anybody’d move it. Nobody has.']],
    words: ['That was his chair. It still is.', 'We took him prisoner. Best thing we ever stole.'],
  },
  [Mule]: {
    by: [[Grist, 'I looked in the box marked 87. It is eighty-six name plates. I have added one.'], [Sira, 'It took six of us to carry Mule in. It’d have told us that was too many.']],
    words: ['You carried all of us. It was our turn.', 'It had a name. Nobody say eighty-seven.'],
  },
  [Yale]: {
    by: [[Moth, 'Her bunk’s made. She did an inspection before we left. She passed.'], [Juno, 'I’ve written to her mum. It took me all day.']],
    words: ['They told you to guard a door, Corporal. You picked the right one.', 'Dismissed, Yale. With honours.'],
  },
  [Tally]: {
    by: [[Dutch, 'Somebody’s put the twelfth spoon back.'], [Juno, 'The last line in the ledger’s us. It says “paid up”.']],
    words: ['Put the pen down, Tally. It all adds up.', 'Both sides paid you to count. You’re the one who told somebody.'],
  },
  [Vohn]: {
    by: [[Hask, 'I have lit one lamp for each ship in that fleet. It took a while.'], [Sira, 'Every Krell radio went quiet for a minute. Nobody told them to.']],
    words: ['You lost a fleet. You didn’t lose a crew.', 'It was a terrible chair, Vohn. You can have mine.'],
  },
}

// Soldiers. Everybody told us one thing about themselves when they signed on, and this is the answer to it.
const J = Juno, S = Sira
const soldiers: Record<string, [who: number, line: string, words: string]> = {
  Corrigan: [J, 'I’ve sent the wages on. On time.', 'Paid in full, marine.'],
  Adeyo: [S, 'There’s nothing in the locker but a very clean lens.', 'One eye, and you still saw it before we did.'],
  Lune: [J, 'I wrote to the medical school. What’s left of it. They’re sending the certificate.', 'Goodnight, Doctor.'],
  Baptiste: [J, 'I rang the daughter, on St Agnes. She asked if you were there. I said yes.', 'The money still goes to her. All of it, and mine.'],
  Marrable: [S, 'The pension came through this morning.', 'You didn’t care for retiring. You never had to.'],
  Ishi: [J, 'There was a notebook. It’s nothing but distances.', 'Too far, this time.'],
  Doyle: [S, 'We opened the locker very slowly.', 'You still are, Doyle. Really.'],
  Skael: [J, 'There’s nobody to write to. It says “clan”, and then it says us.', 'You had a clan. We’re standing here.'],
  Gorrem: [S, 'Nobody can lift that gun. It’s staying where it is.', 'You can put the heavy one down now.'],
  Vessa: [J, 'Three people aboard have got Vessa’s stitches in them.', 'You taught yourself the rest. It was the better half.'],
  Drizh: [J, 'Drizh told everybody that story, Captain. The one where you lived.', 'I’m glad you missed. I’m sorry they didn’t.'],
  Thurk: [S, 'There’s a new ring in the locker. It’s for our door.', 'One more ring. For the last one.'],
  Ilka: [S, 'I was teaching Ilka the stars. We’d got as far as nine.', 'It isn’t always this loud.'],
  Hadrak: [J, 'The chair by the heater’s free. Nobody’s cold.', 'You never did run.'],
  Zeth: [S, 'I’ve got the night watch now. It’s very long, isn’t it?', 'Get some sleep, Zeth. We’ve got the watch.'],
  Crossing: [S, 'I told every ship in range. All of them stopped.', 'They stopped for you this time.'],
  Bellows: [J, 'Bellows left the heating on for us. It’ll last till spring.', 'It was nice to see you too.'],
  Wicket: [J, 'Forty years on one gate, and no time at all on ours. It said ours was better.', 'Nobody got past you.'],
  Plumb: [J, 'There’s a roll of stickers here. They say “very brave”.', 'Somebody give Plumb a sticker.'],
  Hinge: [S, 'I’d found that jaw in a shop. I’d put a deposit down.', 'They never did shut you up.'],
  Latch: [S, 'The mess door sticks. I hadn’t noticed somebody was always holding it.', 'We’ll get the door, Latch.'],
  Dial: [J, 'I looked it up, Captain. There wasn’t any wind.', 'Wind, none. Range, any.'],
  Gantry: [J, 'Dock Seven rang. The rope snapped. They wanted Gantry back.', 'They can’t have you. You’re ours.'],
  Tavita: [S, 'He was teaching me how to ask somebody nicely. We’d done the left hand.', 'You asked nicely, Tavita. They should’ve said yes.'],
  Crake: [J, 'I keep listening for him on the stairs. I never once heard him.', 'Quietly, then. He’d want that.'],
  Harjit: [J, 'He never cashed a single pay packet. They’re all in the drawer.', 'His grandfather held a bridge for nothing. So did he.'],
  Pym: [S, 'I’ve measured it twice, Captain. It wasn’t his fault.', 'You had it right, Pym. We were the ones who got it wrong.'],
  Okoro: [J, 'He left you a note. It says you’re due a check-up.', 'Sit down, Doctor. You’ve earned it.'],
  Rooney: [S, 'Eleven wins, it says on his locker. I’ve made it twelve.', 'Twelve, out of thirty-one.'],
  Baek: [S, 'It’s too quiet without the rattle.', 'Nobody’s cross now, Baek.'],
  Quispe: [S, 'I’ve put the silver boat on the chart. I’ll keep looking.', 'If I ever meet that man, I’ll say you sent me.'],
  Brodd: [S, 'We’ve still got a door with his head in it. The shape of it, I mean.', 'The door always broke first.'],
  Serrin: [J, 'He never got to wash the white off. He’s left us the tin.', 'We’ll wash it off when we win. For you as well.'],
  Ulmek: [J, 'He knew everybody by their hands. He said yours shake.', 'You saw us better than most.'],
  Durrok: [S, 'He picked every lock on this ship. Then he locked them again, to be polite.', 'No more locks, Durrok.'],
  Niv: [S, 'I keep thinking he’s only being quiet.', 'We saw you, Niv.'],
  Gask: [J, 'He’s left the boots to whoever they fit. They’re terrible boots.', 'Half an ear, and you listened better than I do.'],
  Tarsk: [J, 'His whole regiment’s written. He was the one who told them not to fire.', 'You were right to refuse, Colonel.'],
  Hobb: [S, 'There’s one left in the packet. It’s nowhere near the ammunition.', 'Light it for him. Not very near.'],
  Porthole: [J, 'I blew the whistle, Captain. Three times. It means everybody out of the water.', 'You only ever lost one, Porthole. He was very rude.'],
  Beacon: [S, 'I’ve left the outside light on. It’s not for anybody.', 'We can see the rocks from here. Thank you.'],
  Pitprop: [S, 'That’s twenty roof falls, then.', 'That one wasn’t your fault.'],
  Clinker: [S, 'It’s cold in the mess tonight.', 'Everybody move up. Leave the warm spot.'],
  Dugout: [J, 'I never did say which war this was.', 'This one’s the last one. I promise.'],
  Salver: [J, 'All the napkins are starched. We haven’t even got a tablecloth.', 'Sixty years in service. Thank you, sir.'],
  Furrow: [S, 'There’s a scarecrow in hold two. I don’t know how long it’s been there.', 'No crows up here, Furrow. You did your job.'],
  Canvas: [J, 'I kept waiting for Canvas to get up and take a bow.', 'Nobody paid you to fall this time.'],
}
// And one that'd do for any of them. They take turns, so two in a row don't get the same.
const plain = ['One of us. That’s all anybody needs to know.', 'I should’ve got to you sooner.', 'We’ll drink to that name tonight. Properly.', 'That’s one I owe you.', 'Leave the chair where it is.']
export function eulogy(id: number): Eulogy {
  if (!isRecruit(id)) return crew[id]
  const [who, line, words] = soldiers[recruit(id)!.name]
  return { by: [[who, line]], words: [words, plain[(id - firstRecruit) % plain.length]] }
}
// What was said for them. If there wasn't time, it's what he'd have said.
export const saidFor = (id: number, fallen?: Record<number, { said?: number }>) => eulogy(id).words[fallen?.[id]?.said ?? 0]
