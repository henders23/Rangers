import type { Battle } from './battle.ts'
import { beats as later } from './missions456.ts'
import { beats as third } from './missions789.ts'
import { beats as fourth } from './missions1012.ts'
import type { Tactical } from './tactics.ts'

// What gets said while it's happening. Each line waits for its moment, and is said once a try.
//   r2    the start of round two           got    you've picked up who you came for, and got+1 the round after
//   last  one enemy left on the deck       down   one of yours goes down
//   t12   twelve seconds into a battle     half   the first ship you met is under half
//   one   one ship left to fight           hurt   your own hull's under 40%
export type Beat = [when: string, who: number | string, line: string]
const V = 0, K = 1, R = 2, X = 3
const mum = 'A woman, singing', harrow = 'The Harrow'
export const beats: Record<string, Beat[]> = {
  ...later,
  ...third,
  ...fourth,
  'tale-ambush': [
    ['t5', 'Scavenger, Gleaner', 'THIS WRECK IS CLAIMED. YOU ARE ALSO A WRECK. YOU ARE ALSO CLAIMED.'],
    ['t20', 5, 'They have stopped taking orders. I did that. I did not do it like this.'],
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
    ['r2', 'Krell foreman', 'It’s still full of people! Nobody said that it was full of people!'],
    ['r4', 2, 'Somebody’s been bandaging people in here. Recently.'],
    ['r4', 0, 'Somebody’s been bandaging people in here. Recently.'],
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
    ['one', 0, 'One left. Tell them the Krell’s got a name.'],
  ],
  'tale-claim': [
    ['t5', 'Old Grievance', 'That was our salvage! We saw it first, and we shouted!'],
    ['one', 6, 'That one didn’t even shout. He’s just here with his friend.'],
  ],
  'tale-vow': [
    ['r1', 1, 'He used to stand at the back. He will be at the back.'],
    ['r2', 'Captain Orrun', 'Which of you is it? There were so many of you at Palisade.'],
    ['r4', 'Captain Orrun', 'I gave an order. You are the one who pulled the trigger.'],
    ['r5', 1, 'Yes. I know which one I am.'],
  ],
  'tale-ring': [
    ['r1', 0, 'Champion’s upstairs. Nobody bow.'],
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
    ['t5', 'Munoz, on the pipe', 'That was our best one!'],
    ['t11', 'A voice', 'Good evening, Kestrel 9. You have something of Commander Vance’s.'],
    ['t20', 'A voice', 'Please don’t be frightened. It never helps.'],
    ['t27', 0, 'Who’s this?'],
    ['t31', 'The caretaker', 'A caretaker. We keep your war level.'],
    ['t38', 'The caretaker', 'Any of you could have ended it by putting down a gun.'],
    ['t46', 'The caretaker', 'We’ve been waiting twenty years to see who would.'],
    ['t56', 4, 'That pulsar’s going to blind us.'],
    ['t62', 0, 'Will it blind them?'],
    ['t67', 4, 'Them first.'],
  ],
  'tale-hush': [
    ['r1', 'The mast', 'KESTREL 9. KESTREL 9. KESTREL 9.'],
    ['r3', 'The mast', 'KESTREL 9. THIRTY-TWO ABOARD. KESTREL 9.'],
    ['r5', 0, 'Who told it that?'],
    ['last', 0, 'One left. Then I want it quiet.'],
  ],
  'tale-water': [
    ['t5', 'Last Reminder', 'THIS WATER IS OVERDUE. PLEASE RETURN IT TO THE COLLECTIVE.'],
    ['t18', 4, 'They drank it, you tin bucket! It’s water!'],
    ['one', 'Arrears', 'YOUR ACCOUNT HAS BEEN PASSED TO A COLLEAGUE.'],
  ],
  'tale-kit': [
    ['r1', 2, 'He’d have put it upstairs. He always put things upstairs.'],
    ['r3', 'A stretcher', 'PLEASE LIE DOWN. PLEASE LIE DOWN. PLEASE LIE DOWN.'],
    ['got', 2, 'It’s still cold. Don’t anybody drop it. Don’t anybody breathe on it.'],
    ['last', 0, 'One left. Get her and that box out of here.'],
  ],
  echo: [
    ['t5', 'Dace Morrow', 'Kestrel 9, is it? Lovely. I’d like it noted that I was only playing a tape.'],
    ['t24', K, 'Listen underneath it. Under the captains. There is a woman singing about a ferry, and she has got the words wrong.'],
    ['half', 'Dace Morrow', 'All right! Somebody pays me. Every Friday. I’ve never met them. They’ve got ever such nice handwriting.'],
  ],
  line: [
    ['t8', 'Patrol frigate', 'Kestrel 9, we’ve been told not to expect you. So we didn’t. Please don’t go away again.'],
    ['one', K, 'That hill is where they dug the stone out. I used to know what the stone was for.'],
  ],
  relay: [
    ['r1', harrow, 'This is the Harrow. We are holding. Is somebody coming?'],
    ['r2', harrow, 'This is the Harrow. We are holding. Is somebody coming?'],
    ['r3', X, 'It is not talking to us. It has said that nineteen thousand times. It says it exactly as hopefully every time.'],
    ['last', 'The Warden', 'THE DOOR IS SHUT. NOBODY ELSE WILL BE HURT.'],
  ],
  rescue: [
    ['r1', 'The flight surgeon', 'There are eleven of us and we have stopped talking to save the air. I am spending some on you. Please hurry.'],
    ['r4', 'The flight surgeon', 'They are through the first bolt. The child has asked if that is you. I have said yes.'],
    ['last', 'The flight surgeon', 'It has gone quiet. Is that good? Somebody tell me if that is good.'],
  ],
  gate: [
    ['t5', 'Captain Fenn, the Harrow', 'Kestrel 9, this is Fenn. I can see your lights. I’m not going to tell them yet. I’ve told them twice before.'],
    ['t22', 'The Warden', 'PLEASE MOVE AWAY FROM THE DOOR. THERE ARE PEOPLE BEHIND IT.'],
    ['half', K, 'It thinks that we are the fleet it was warned about. It has been guarding them from us.'],
    ['one', 'Captain Fenn, the Harrow', 'There’s a deck I don’t want to talk about on an open channel. Just come on. Please. Just come on.'],
  ],
  prize: [['t7', 'Somebody in the hold', 'We can hear you shooting. Could you, um. Could you do it a bit further along?']],
  voices: [
    ['r1', mum, 'Hush, love, the ferry’s coming over the hill…'],
    ['r2', V, 'Ferries don’t go over hills.'],
    ['r4', 'Your mother', 'Is there somebody there? Mind the step. I’ve only just done it.'],
    ['last', X, 'Captain, your pulse is a hundred and forty. I am not asking. I am only letting you know that I noticed.'],
  ],
  seal: [
    ['t6', 'Customs Officer Pell', 'You are in a restricted lane, Captain! I have a form here that says so, and it’s been countersigned!'],
    ['half', 'Customs Officer Pell', 'Do you know whose name’s on this? Do you? Six of them! Six! I had to buy a bigger folder!'],
  ],
  witness: [
    ['r1', 'A raider, quite young', 'Whoever that is, we were here first! It’s a family wreck! I can prove it!'],
    ['r2', 'Dr Oona Brandt', 'Engine control to anyone sensible. There are men with guns in my corridor, and they’re leaning on things.'],
    ['got', 'Dr Oona Brandt', 'You’re the relief for the relief, are you? Good. I’m due on at six. What do you mean, what year?'],
    ['got+1', 'Dr Oona Brandt', 'That door panel’s a Mark Nine. I haven’t designed the Mark Two.'],
    ['got+2', 'Dr Oona Brandt', 'He’ll be wondering where I’ve got to.'],
  ],
  vault: [
    ['t6', 'The Warden', 'THIS VESSEL CONTAINS ELEVEN MILLION PERSONS. PLEASE LOWER YOUR VOICE.'],
    ['half', X, 'I can hear them. They are not frightened. They are working. They have not been told to stop.'],
  ],
  convoy: [
    ['t6', 'A boy on the transport', 'Are you the Rangers? My mum says that you’re not real. Can you do something so she can see?'],
    ['one', 'A boy on the transport', 'She saw.'],
  ],
  sanctuary: [
    ['r1', K, 'You will hear singing. It is not for us. Do not join in.'],
    ['r3', 'A conscript, shouting', 'It eats the dead! They told us! They showed us a film!'],
    ['last', K, 'I know that boy’s accent. That is forty minutes from my mother’s house.'],
  ],
  heir: [['t6', 'The unfinished ship', 'HELLO. I AM NOT READY YET. PLEASE DO NOT LET THEM START ME ANGRY.']],
  toll: [
    ['r1', 'Ivo Penn, clerk', 'Oh! Hello. Um. Have you got an appointment? Only nobody’s, nobody’s ever actually come before.'],
    ['r3', 'Ivo Penn, clerk', 'I just stamp them. I don’t, I’m not supposed to read them. Is it bad? It’s bad, isn’t it. I’ve stamped quite a lot of them.'],
    ['last', V, 'Seventy years, and it’s a bloke with a stamp. I wanted it to be somebody I could hate.'],
  ],
  auction: [
    ['t5', 'The auctioneer', 'Lot six, ladies and gentlemen. A schoolteacher. Very patient. Do I hear forty?'],
    ['t19', 'The auctioneer', 'Lot thirty-one. Navigation. Female, thirty-eight, sings a little. Do I hear eleven? Eleven credits, anywhere?'],
    ['t27', V, 'Captain? You’ve stopped talking. Captain. Tell us what to shoot.'],
    ['one', 'The auctioneer', 'Ladies and gentlemen, there’ll be a short delay. Do stay for the fish.'],
  ],
  bounty: [
    ['t5', 'Marl Quill', 'Morning! Marl Quill, Finders Keepers. I’ve got you down as dead or alive, and I’ll be honest with you, there’s a lot less paperwork in dead.'],
    ['half', 'Marl Quill', 'Ooh, that’s good. That’s very good. Who’s that on your guns? Are they happy where they are?'],
    ['hurt', 'Marl Quill', 'Don’t take it personally, sweetheart. I send flowers. I’ve got an account.'],
  ],
  errand: [
    ['r1', 'Mrs Achterberg', 'Whoever has come aboard my ship will wipe their feet.'],
    ['r3', 'Mrs Achterberg', 'I have three hundred people and one boiler. I have buried two husbands and sat through a war. You may have the ship when the washing is dry.'],
    ['last', R, 'She’s right, you know. We’re the ones they’d ring us about.'],
  ],
  ledger: [
    ['r1', 'An auditor', 'YOUR VISIT IS IMPORTANT TO US. PLEASE TAKE A NUMBER.'],
    ['r2', 'Wren Adair, actuary', 'Rangers? You are eleven minutes ahead of my estimate. Nobody has ever been ahead of my estimate.'],
    ['got', 'Wren Adair, actuary', 'The gate was not bad luck. I priced it. The convoy was worth more late than on time. Four point four times more. So somebody made it late.'],
    ['got+1', 'Wren Adair, actuary', 'The raider was four hundred a week. The blockade was two million. It is all itemised. I was quite pleased with the layout.'],
    ['got+2', 'Wren Adair, actuary', 'I wrote that the captain would shut the lower deck on day six. He shut it on day six. I have never met him. Is he all right?'],
  ],
  ninth: [
    ['t6', 'Comptroller Tolliver', 'Captain. I did hope that it would be you. We’re just sitting down to supper, so do forgive the gunnery.'],
    ['r1', 'Comptroller Tolliver', 'Do mind the carpet, if you would. It’s an original. One can’t say that of everybody aboard.'],
    ['r3', 'Comptroller Tolliver', 'I’ve died three times, you know. One doesn’t remember it. One’s simply told, at breakfast, and one says “Oh dear.”'],
    ['last', 'The steward', 'Will the Comptroller be wanting his supper kept warm, sir?'],
  ],
  levy: [
    ['r1', 'The signaller', 'THIS IS FOURTH LEVY AT POSITION NINE. WE ARE STILL HERE. IS ANYBODY COMING. OVER.'],
    ['r2', V, 'That’s it. That’s the call. That’s the same one. It’s even got the same crackle.'],
    ['r3', 'The salvage foreman', 'It’s scrap, mate! It’s all got a ticket on! I’ve got four kids and a lorry on hire!'],
    ['got', 'The signaller', 'I KNOW YOUR VOICE. YOU ARE THE ONE WHO LAUGHED.'],
    ['got+1', V, 'Yeah. That was me.'],
    ['got+2', 'The signaller', 'ALL RIGHT. IT IS GOOD THAT YOU CAME. MIND THAT STEP, IT IS LOOSE.'],
  ],
  muster: [
    ['t5', 'Concession guard fleet', 'Kestrel 9, your account is in arrears. Please stop where you are and have your ship ready for collection.'],
    ['t20', 'Haven traffic control', 'Haven to all boats. I’m going to read your names out. It isn’t for anything. I’d just like somebody to have said them.'],
    ['one', 'Concession guard fleet', 'We’re, look, we’re on a day rate. Is there somebody we can talk to?'],
  ],
  signal: [
    ['r1', 'Something under the static', '…lo? …anybody th…'],
    ['r3', 'An operator, about nineteen', 'We just play the noise! It’s only noise! Is there, hang on, is there somebody in it?'],
    ['r5', 'Something under the static', '…is it morning yet? Only nobody’s said…'],
    ['last', X, 'I would like to turn the noise off now, Captain. I would like to do it myself, please.'],
  ],
  dawn: [
    ['t5', 'Dr Oona Brandt', 'I’m not under your feet. I’m near them. Carry on.'],
    ['t16', 'Your mother', 'That’s one. Mind how you go, love. That’s two.'],
    ['half', 'Your mother', 'Seven. Oh, you’ve left your cup. Never mind, somebody’ll fetch it. Eight.'],
    ['one', 'Your mother', 'And twelve. There they are. Look at that. The ferry’s coming over the hill.'],
  ],
}

// Has its moment come? `got` is the round you picked them up in, or 0.
export function moment(when: string, at: { battle?: Battle; tactical?: Tactical; got?: number }) {
  const { battle: b, tactical: t, got = 0 } = at
  if (t) {
    if (when[0] === 'r') return t.round >= Number(when.slice(1))
    if (when.startsWith('got')) return got > 0 && t.round >= got + Number(when.slice(4) || 0)
    if (when === 'down') return t.units.some((u) => !u.hostile && !u.hp)
    const foes = t.units.filter((u) => u.hostile && u.hp && !u.yielded)
    return when === 'last' && t.round > 1 && foes.length === 1
  }
  if (!b || b.elapsed <= 0) return false
  if (when[0] === 't') return b.elapsed >= Number(when.slice(1))
  if (when === 'half') return b.enemies[0].hp > 0 && b.enemies[0].hp < b.enemies[0].max / 2
  if (when === 'hurt') return b.hp < b.full * 0.4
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
  if (at.tactical && at.tactical.carrier >= 0 && !a.got) a.got = at.tactical.round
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
