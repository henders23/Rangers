import { siege } from './refit.ts'
import { jammed } from './rust.ts'
import { stations } from './duel/combat.ts'
import { fieldWidth, heightAt } from './battlefield.ts'
import { holder, jumping, liftHere } from './onward.ts'
import type { Battle } from './battle.ts'
import { adrift, distance, living, spotted, type Tactical } from './tactics.ts'
import { pairThreat } from './spotting.ts'
import { threat } from './manoeuvres.ts'
import { reminder } from './quarrel.ts'
import { failing } from './rupture.ts'
import { deckPlan } from './operations.ts'
import { stopped } from './berth.ts'
import { seconds } from './tasks.ts'
import { onRails, riders } from './wagons.ts'
import { atRelay, floored, loud, wobbly } from './shout.ts'
import { isOld, passes } from './order.ts'
import { camNext, cuffable, holstered, isGate, minder } from './brig.ts'
import { airless, choking } from './air.ts'
import { adrift as adriftDoor, unanswered, wander } from './silence.ts'
import { inTheWay } from './freight.ts'
import { nextOut } from './lights.ts'
import { stirring } from './risen.ts'
import { callable, drumming, freed, inKitchen, onBeat, stopped as silent, upstairsRound } from './drum.ts'
import { atCity, indoors, unkeyed } from './tower.ts'
import type { Beat } from './radio.ts'

export const munoz = 'Munoz, on the radio'
const Dutch = 6
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, Ax4 = 5, Juno = 9, Moth = 10, Yale = 12
type Notice = Beat
// What each of them says when they're badly hit, when they put the big one down, and when it's one of the others.
export const reactions: Record<number, { hurt: string; proud: string; fallen: string }> = {
  0: { hurt: 'I’m fine. Eyes front.', proud: 'Next.', fallen: 'We’ve got one down. Cover them.' },
  1: { hurt: 'I have been shot by better.', proud: 'That one will not get up.', fallen: 'Get them behind something. I will cover.' },
  2: { hurt: 'I’ll stitch it later. Keep moving.', proud: 'I’m a doctor. Don’t make me do that.', fallen: 'One down. Cover me.' },
  3: { hurt: 'Damage logged. I am still counting.', proud: 'I have adjusted the count.', fallen: 'One of ours is down. I counted.' },
  5: { hurt: 'I have a hole. It is not important.', proud: 'Target closed. I recommend the next one.', fallen: 'One of us has stopped. I object.' },
  6: { hurt: 'Ow. Right. Who wants a grenade?', proud: 'Big ones fall over just the same.', fallen: 'One down! Somebody get to them!' },
  7: { hurt: 'A fair hit. I will return it.', proud: 'A good opponent. Past tense.', fallen: 'Stand over them. Nobody touches them.' },
  8: { hurt: 'It hurts. I was told it would.', proud: 'Forgive me. Or do not.', fallen: 'One has fallen. Stand close to me.' },
  10: { hurt: 'I’m hit! Is it bad? Don’t say.', proud: 'Did you see that? Did anybody see that?', fallen: 'They’re down! Somebody do something!' },
  11: { hurt: 'DENT. CARRYING ON.', proud: 'HEAVY ITEM PUT DOWN.', fallen: 'FRIEND ON FLOOR. HANDLE WITH CARE.' },
  12: { hurt: 'Took one. Still on the door.', proud: 'They should’ve sent two.', fallen: 'One down! Get behind me!' },
  13: { hurt: 'That is an expense. I noted it.', proud: 'Account closed.', fallen: 'We are one short. Please correct this.' },
  14: { hurt: 'I have lost ships. This is nothing.', proud: 'I have sunk bigger.', fallen: 'We do not leave them there.' },
}
// What they say when they're the one with their hands on the lever and the lift's open.
export const stays: Record<number, string> = {
  0: 'Go on. I’ve got it.', 1: 'Go. I have held worse doors than this.', 2: 'Hurt ones first. I’ll be right behind you.', 3: 'I’ll hold. I’ll count you all in.',
  5: 'I will hold it. I do not get tired.', 6: 'Go on, loves. I’ve lifted heavier than this.', 7: 'I will stand here. It is a good place.', 8: 'Go. Somebody always holds the door.',
  10: 'I’ve got it! Please don’t go without me.', 11: 'LEVER IS HEAVY. MULE IS HEAVIER.', 12: 'On the door. Off you go.', 13: 'I will hold it. This goes on the bill.', 14: 'Last one off. That is how it’s done.',
}
const first = (options: [boolean, Notice][], said: Set<string>) => options.find(([now, [id]]) => now && !said.has(id))?.[1]

export function shipNotice(b: Battle, id: string, said: Set<string>, aboard: (who: number) => boolean = () => true): Notice | undefined {
  const founding = id.startsWith('founding-')
  const learning = id === 'tale-ambush'
  const heavy = b.enemies.some((e) => e.hp > 0 && e.big && e.to === 'p' && !e.captured)
  const enemy = b.enemies[b.index]
  const fire = b.deck.damage.findIndex((room, i) => room.kind === 'Fire' && !said.has('deck-fire-' + i))
  const hole = b.deck.damage.findIndex((room, i) => room.kind === 'Breach' && !said.has('deck-breach-' + i))
  const gun = b.battery?.d
  const w = b.watchPlan
  // There's enough being said beside the star. This is only what you have to act on.
  if (b.star) return first([
    [heavy && !b.dodging && b.star.state === 'hunted', ['heavy', Sira, 'Big one coming. Dodge it.']],
    [fire >= 0 && !b.deck.teams.includes(fire), ['deck-fire-' + fire, munoz, 'Fire in ' + stations[fire] + '. Send a crew!']],
  ], said)
  const line = first([
    [learning && heavy && !b.dodging, ['heavy', Brack, 'Big one coming. Hit Dodge.']],
    [!learning && heavy && !b.dodging, ['heavy', founding ? Sira : Ax4, 'Heavy salvo. I recommend being elsewhere.']],
    [!!b.plate?.held, aboard(14) ? ['plate', 14, 'Those were my ships. They still hold.'] : ['plate', munoz, 'Krell plate held! Now they’ll get it back.']],
    [jammed(b), ['jam', munoz, 'Railgun’s jammed! Kick it!']],
    [!!b.flee && !b.elapsed, ['hold', Sira, 'Can’t kill it. Just keep us in one piece.']],
    [b.aim?.kind === 'guard' && !b.aim.cover && b.enemies.some((e) => e.hp > 0 && e.big && e.to === 'w'), ['cover', Sira, 'Big one’s going at them. Hit Cover, or stop it.']],
    [b.aim?.kind === 'take' && !b.elapsed, ['gentle', Brack, 'Weapons, shields, reactor. Stop all three, and mind the paint.']],
    [b.aim?.kind === 'through' && !b.elapsed, ['through', Sira, b.firstFlight ? 'One hit on their reactor and I can slip past.' : 'I only need a gap. Hit their reactors.']],
    [learning && !b.elapsed, ['flak', Brack, 'Flak first. Get her shields down.']],
    [learning && b.elapsed > 0 && !enemy.shield && enemy.hp > 0, ['rail', Brack, w?.guns[0] === siege ? 'Shields down. Fire the siege cannon.' : 'Shields down. Now the railgun.']],
    [fire === 0 && !b.deck.teams.includes(0), ['deck-fire-0', munoz, 'Guns are on fire. Click Weapons on our ship.']],
    [b.elapsed > 0 && b.hp <= b.full / 4, ['critical-hull', munoz, 'Hull at ' + Math.ceil(100 * b.hp / b.full) + ' percent. She’s coming apart.']],
    [fire >= 0, ['deck-fire-' + fire, munoz, 'Fire in ' + stations[fire] + (b.deck.teams.includes(fire) ? '. Crew on it.' : '. Send a crew!')]],
    [!!w?.signal && w.ack === 'vent', ['vent-ack', munoz, 'Fires out. We’re welding the seams.']],
    [hole >= 0, ['deck-breach-' + hole, munoz, 'Breach in ' + stations[hole] + (b.deck.teams.includes(hole) ? '. Sealing it now.' : '. Send a crew!')]],
    [!!b.doors, ['brace-ack', Sira, 'Bulkheads sealed. Hold on to something.']],
    [!!w?.boost, ['boost-ack', munoz, 'Running hot. Make those shots count.']],
    [!!w?.signal && w.ack === 'divert', ['divert-ack', 3, 'Main gun charged. Give me a target.']],
    [b.elapsed > 0 && b.cap > 0 && !b.shield, ['bare-hull', Sira, 'Shields gone. Next one hits the hull.']],
    [!!gun?.fired && !!enemy.rooms[0].out, ['disarmed', 3, 'Their guns are silent. Keep them that way.']],
    [!!w && !!gun?.fired && !enemy.shield && !!enemy.cap && !learning, ['opening', 3, 'Their shields are down. Hit the hull.']],
    [!!w && !!gun && gun.charges[0] >= 0.8 && gun.charges[0] < 1 && !!gun.locks[0] && !w.silent && !b.deck.damage[0].kind, ['gun-ready', 3, 'Main gun nearly charged. Holding on ' + gun?.locks[0] + '.']],
    [b.deeds[2] > 0 && !b.deck.damage.some(r => r.kind), ['all-clear', munoz, 'Last seal’s holding. All stations back online.']],
    [b.news?.kind === 'won', ['won' + b.news?.foe, Sira, b.news?.who + ' got theirs. They’re free.']],
    [b.news?.kind === 'lost', ['lost' + b.news?.who, Teller, b.news?.who + ' is out. Lifeboats away.']],
    [b.event.startsWith('Heavy salvo went wide'), ['wide', Sira, 'Missed. You’re welcome.']],
    [!b.flee && b.event.endsWith('working again.'), ['mended', founding ? Sira : Juno, 'They’ve fixed it. Break it again.']],
  ], said)
  if (line && b.firstFlight && line[1] === munoz) line[1] = Brack
  if (line && typeof line[1] === 'number' && !aboard(line[1])) {
    line[1] = line[1] === Ax4 && aboard(Sira) ? Sira : Brack
  }
  return line
}

// The fight in a line or two. What the crew say out loud, and what you can see for yourself, stays out of it.
export function recap(log: string) {
  const all = log.split(/\s*·\s*/).filter((s) => /\s/.test(s) && !/^(Advance to|High ground|Momentum|Still moving|The spin’s|Mortar ranging)/.test(s))
  return (all.length > 2 ? all.filter((s) => /−\d|surrender/.test(s)) : all).slice(-2).join(' · ')
}

// The first time each of the odd ones turns up in a fight: what it does, and what to do about it.
const advice: [role: string, who: number, line: string, own: string][] = [
  ['Warden', Hask, 'That one is waiting for somebody to move. Keep their head down first.', 'That one’s waiting for us to move. Pin them, then go.'],
  ['Mortar', Dutch, 'Tube on their back. When the floor goes red, don’t be on it.', 'They’ve got a mortar. When the floor goes red, get off it.'],
  ['Bulwark', Hask, 'A shield faces one way. There are more of us than that.', 'It only faces one way. Shoot from two sides, or get in close.'],
  ['Brute', Teller, 'Don’t let the big one reach you. I haven’t enough thread.', 'Keep back from the big one. It’s slow.'],
  ['Howler', Hask, 'Shoot the horn. I know what it does to people.', 'Shut that horn up, or stay away from it.'],
  ['Burster', Dutch, 'That’s a bomb with legs. Pop it while it’s next to them.', 'That’s a bomb with legs. Shoot it before it gets here.'],
  ['Aegis', Dutch, 'That one’s covering for the rest. Do it first.', 'That one’s covering the others. Drop it first.'],
  ['Turret', Dutch, 'It’s bolted down, love. Walk round it.', 'It can’t move. We can. Go round.'],
]
export function deckNotice(t: Tactical, id: string, said: Set<string>, sighted: boolean): Notice | undefined {
  const up = (who: number) => t.units.some((u) => !u.hostile && u.id === who && u.hp > 0)
  // If they're not here to say it, the Captain does.
  const by = (key: string, who: number, line: string, own: string): Notice => up(who) ? [key, who, line] : [key, Brack, own]
  const foes = living(t, true), inbound = t.units.some((u) => u.inbound)
  const mine = t.units.filter((u) => !u.hostile), down = mine.filter((u) => !u.hp && !u.gone && !u.held)
  const able = mine.filter((u) => u.hp && reactions[u.id])
  // Teller sees to the first of them. After that it's whoever's still up.
  const witness = down.length === 1 ? able.find((u) => u.id === Teller) ?? able[0] : able.at(-1)
  const old = reminder(t)
  const word = first([
    ...down.map((u): [boolean, Notice] => [!!witness, ['fallen' + u.id, witness?.id ?? Brack, witness ? reactions[witness.id].fallen : '']]),
    [id === 'tale-hull' && t.round > 0 && sighted, ['sighted', Brack, 'There. Take the shot.']],
    [!!t.drift && !adrift(t), ['spin', Brack, deckPlan(t)?.leap ? 'Gravity goes next. Then we can jump that gap.' : 'Gravity goes next. Pick your spot.']],
    [!!t.drift && adrift(t) && !!deckPlan(t)?.leap && t.carrier >= 0, ['jump', Brack, 'Forget the girders. Jump for it.']],
    [!!failing(t) && !!deckPlan(t)?.leap, by('girders', Hask, 'Middle girders are going. Run, or shore them up.', 'Middle girders are going. Run, or shore them up.')],
    [!!pairThreat(t) && !pairThreat(t)!.stopped, by('marked', Hask, 'The small one is marking for the big gun. Blind it.', 'The small one’s marking for the big gun. Pin it, or get out of its sight.')],
    [threat(t)?.kind === 'pincer' && !threat(t)!.stopped, by('pincer', Hask, 'One keeps your head down, the other goes round. We should not let them.', 'One’s keeping our heads down while the other goes round. Stop either one.')],
    [!!t.task?.clock && !t.task.got && t.task.left < t.task.rounds!, by('bolt', Hask, 'That was loud. They will come from both sides now.', 'That was loud. Watch both doors, and behind us.')],
    [!!t.task?.clock && !!t.task.got && seconds(t) <= 30, ['thirty', Brack, 'Thirty seconds. Everybody, move.']],
    [!!t.task?.clock && !!t.task.got, by('nine', Teller, 'Nine. Stay between them and the Krell.', 'Nine of them. Stay between them and the Krell.')],
    [t.brig?.state === 'ask', by('board', Dutch, 'One switch each. And a big one, love.', 'One switch each. And a big one.')],
    [t.brig?.state === 'all' && !!t.crossing?.groups.some((g) => g.shy), by('saton', Moth, 'They’re sitting on him! All of them!', 'They’re sitting on a warder. Let them.')],
    [t.brig?.state === 'all' && !minder(t), by('everybody', Grist, 'Seven doors. That is a lot of people.', 'That’s every door. Get them to the airlock.')],
    [t.brig?.state === 'one' && !!t.sneak && !minder(t), by('theyheard', Teller, 'The others heard that. Nobody’s shouting. They could.', 'The others heard that. Nobody’s shouting.')],
    [!!t.brig?.count && t.brig.count - t.round <= 2, ['counting', Brack, 'They’ll count the cells soon. Keep moving.']],
    [t.brig?.state === 'quiet' && !t.sneak, ['coats', Brack, 'So much for the coats. Get to that desk.']],
    [holstered(t) && mine.some((u) => cuffable(t, u)), by('behind', Hask, 'He has not turned round. Use his own cuffs.', 'They haven’t turned round. Use their own cuffs.')],
    [holstered(t) && mine.some((u) => u.hp && camNext(t, u.pos)), by('swings', Dutch, 'That camera’s coming round. Don’t be there.', 'That camera’s coming round. Don’t be there.')],
    [holstered(t) && mine.some((u) => u.hp && u.id === Moth && Math.floor(u.pos / fieldWidth) < 4 && u.pos % fieldWidth > 6), by('teddy', Moth, 'This box says teddy. Captain, it’s got a teddy.', '')],
    [holstered(t) && t.round > 1 && mine.some((u) => u.hp && t.field!.doors.some((p) => isGate(t, p) && distance(u.pos, p, t.field) <= 2)), by('bars', Teller, 'They’re all looking at us. Nobody’s said a word.', 'They’ve seen us. Nobody’s said a word.')],
    [!!t.order && t.order.state === 'offer', by('order', Hask, 'My name will be on the back of that.', 'That’s it. That’s his name on it.')],
    [t.order?.state === 'deal', by('backpage', Hask, 'It is the back page they want. Keep moving.', 'They want their names back. Keep moving.')],
    [t.order?.state === 'run' && t.order.paper === 'fire', by('burning', Moth, 'He’s burning it! Somebody grab it!', 'It’s on the fire! Somebody grab it!')],
    [t.order?.state === 'run' && t.order.paper === 'ours', by('legible', Hask, 'It is hot. You can still read it.', 'Got it. You can still read the name.')],
    [t.order?.state === 'run' && t.order.paper === 'ash', by('ash', Hask, 'Then it is my word and his. Stop him.', 'That’s the order gone. Don’t lose him too.')],
    [t.order?.state === 'run' && t.order.warm - t.round <= 2, by('engines', Dutch, 'Hear that? His engines are warm.', 'That’s his engines. Cut him off.')],
    [!!t.order && passes(t, mine.find((u) => u.id === Hask)) && foes.some((e) => isOld(t, e) && spotted(t, e.pos) && distance(e.pos, mine.find((u) => u.id === Hask)!.pos, t.field) <= 6), by('knowsme', Hask, 'That one was there. They would know me.', '')],
    [!!t.order?.sent.length, by('tobed', Teller, 'You told them to go to bed, and they went.', 'They went to bed. Keep walking.')],
    [!!t.order && !t.order.sent.length && !!t.sneak && t.round > 1, by('salute', Hask, 'They salute the coat. Nobody looks at the face.', 'Nobody’s looked twice. Keep walking.')],
    [!!t.order && !!t.sneak && mine.some((u) => u.hp && u.id !== Hask && [2, 3].some((y) => distance(u.pos, y * fieldWidth + 4, t.field) <= 1)), by('gap', Grist, 'A shell came through here. Nobody’s mended it.', 'That’s a shell hole. In we go.')],
    [!!t.order && mine.some((u) => u.hp && distance(u.pos, 13 * fieldWidth + 15, t.field) <= 3), by('lamps', Hask, 'One lamp for each of them. He counted, then.', 'That’s a lamp for each of them.')],
    [!!t.air && t.crossing!.groups.some((g) => g.state === 'taken'), by('lostsome', Teller, 'We’ve lost two. Keep the others close.', 'We’ve lost two. Keep the others close.')],
    [choking(t).length > 0, by('choking', Teller, 'They’ve no air! Somebody get next to them!', 'They’re out of air! Somebody get next to them!')],
    [!!t.air && !!t.task!.got, by('share', Teller, 'No suits. Stand close, they can breathe yours.', 'They’ve no suits. Stand close and share your air.')],
    [!!t.air && t.air.to === 'tug' && t.crossing!.groups.some((g) => g.state === 'aboard'), ['kit', 'Kit, on the tug', 'One engine out of two. I’ve flown worse.']],
    [!!t.air?.out, by('thin', Dutch, 'Hear that? No. That’s the hall gone.', 'That’s the air gone in the hall. Keep them moving.')],
    [!!t.air && stopped(t), by('pickerstop', Teller, 'That picker’s stopped them. Move him, please.', 'A picker’s stopped them. Pin that one.')],
    [!!t.air && !!t.sneak && foes.some((e) => spotted(t, e.pos) && airless(t, e.pos)) && mine.some((u) => u.hp && airless(t, u.pos)) && t.round > 1, by('noair', Hask, 'No air, no noise. Finish them quickly.', 'No air, no noise. Finish them before they radio.')],
    [!!t.air && mine.some((u) => u.hp && heightAt(t.field, u.pos) > 0.5), by('tearoom', Dutch, 'I had tea up here. Somebody’s still got my change.', 'This was the tea house. Good view, anyway.')],
    [!!t.air && t.round > 2, by('buns', Moth, 'That was the bun stall. I liked the bun stall.', 'This was the market. Mind where you tread.')],
    [stopped(t), by('stopped', Teller, 'They’ve stopped some of ours. Get that gun off them.', 'They’ve stopped some of them. Pin that marine.')],
    [onRails(t).length > 0, by('ore', Hask, 'You are on the rails. Ice does not brake.', 'Get off the rails. That ice doesn’t stop.')],
    [!!wander(t), by('calling', Teller, 'That’s ' + (wander(t)?.call.who ?? 'nobody') + '’s voice. Hold on to each other.', 'Don’t go. Somebody stand next to them.')],
    [!!t.calls && t.round > 1 && t.calls.some((c) => c.done) && !unanswered(t).length, by('hushed', Moth, 'They’ve all stopped. I think they heard us.', 'That’s all of them answered. Listen.')],
    [!!t.calls?.some((c) => c.done), by('answered', Teller, 'It’s gone quiet. Good. That’s one less.', 'That one’s stopped. Keep answering them.')],
    [adriftDoor(t) && !t.holding, by('door', Dutch, 'There was a door there. I came in by it.', 'That door’s moved. Keep an eye on the next.')],
    [!!t.sneak && !!t.calls && !t.holding && t.round > 2, by('sweeping', Hask, 'Something is sweeping the floor. Go softly.', 'Hear that? Something’s sweeping up.')],
    [loud(t) && wobbly(t).length > 0, by('shout', Teller, 'It’s going to shout. Get down, or get aboard.', 'It’s going to shout. Brace, or get aboard.')],
    [!!t.shout && foes.some((e) => floored(t, e) && spotted(t, e.pos)), by('flat', Hask, 'They fell over as well. Quickly, now.', 'They’re down as well. Go, go.')],
    [riders(t).length > 1, by('ride', Dutch, 'First train I’ve caught in eleven years.', 'Hold on to something. Not the ice.')],
    [atRelay(t) && !t.sneak && !t.shout, by('miners', Teller, 'They’re still in their mining boots.', 'They worked here, once. Keep moving.')],
    [inTheWay(t).length > 0, by('freight', Hask, 'You are on the rails. The container does not brake.', 'You’re on the rails. Get off, they don’t stop for people.')],
    [stirring(t).length > 0, by('rings', Teller, 'They’re moving. Red rings get up in the dark.', 'Red rings get up in the dark. Find that fuse box.')],
    [!!nextOut(t), by('lights', Dutch, 'There go the lights. Don’t run, and don’t shoot at anything.', 'Lights are going. Go quiet, or find the fuse box.')],
    [liftHere(t) && !!holder(t) && !!stays[holder(t)!.id], ['stays', holder(t)?.id ?? Brack, stays[holder(t)?.id ?? 0]]],
    [jumping(t).length > 0, ['jumping', Brack, 'That lift won’t wait. Get in, or grab the lever.']],
    [!!t.slip && !liftHere(t) && !holder(t) && mine.some((u) => u.hp && heightAt(t.field, u.pos) > 1.5), by('lever', Dutch, 'Lift won’t stay up by itself. Who’s got the lever?', 'Lift won’t stay up by itself. Somebody hold that lever.')],
    [!!t.slip, by('slip', Dutch, 'Floor’s going, loves. Keep walking.', 'Floor’s going. Everybody up the stairs.')],
    [liftHere(t), ['lift', Brack, 'That’s the lift. Hurt first, and nobody argues.']],
    [!!failing(t)?.heavy, by('climb', Dutch, 'Let them get on the stairs first, loves.', 'Off the stairs. Let them have it.')],
    [atCity(t) && t.rupture?.state === 'gone', by('gone', Dutch, 'Mind the gap.', 'That’s the stairs. We go round.')],
    [unkeyed(t), by('lit', Yale, 'They’ve got their lights back. All of them.', 'Look up. They’ve got their lights back.')],
    [atCity(t) && !t.sneak && !unkeyed(t), by('pell', Yale, 'Major! It’s Yale. Stand your people down!', 'They’ve seen us. Somebody get to that key.')],
    [atCity(t) && indoors(t), by('dinner', Teller, 'Somebody’s dinner is still warm.', 'Somebody’s dinner is still warm.')],
    [atCity(t) && t.round > 1, by('washing', Hask, 'People hang washing here. Mind your fire.', 'There’s washing out. People live here.')],
    [silent(t) && mine.some((u) => u.id === Hask && callable(t, u)), by('words', Hask, 'Let me talk to that one. I have the words.', '')],
    [silent(t) && freed(t) > 0, by('freed', Teller, 'That one’s put it down. Don’t shoot them.', 'That one’s put it down. Leave them be.')],
    [silent(t), by('silent', Hask, 'Listen. They can hear themselves again.', 'It’s stopped. Hold on till they come round.')],
    [drumming(t) && !!t.sneak && onBeat(t) && foes.some((u) => spotted(t, u.pos)), by('onbeat', Hask, 'On the beat. Nobody hears you now.', 'On the beat. Nobody hears us now.')],
    [drumming(t) && !t.sneak && onBeat(t), by('swing', Teller, 'They hit harder on the beat. Heads down.', 'They hit harder on the beat. Heads down.')],
    [mine.some((u) => u.hp && inKitchen(t, u.pos)), by('soup', Dutch, 'Soup’s burnt dry. Nobody’s stopped to eat.', 'Soup’s burnt dry. Nobody’s stopped to eat.')],
    [mine.some((u) => u.hp && upstairsRound(t, u.pos)), by('shields', Hask, 'My grandfather’s shield is up here. Do not lean.', 'Some of this came off our side.')],
    [!!failing(t) && !t.slip && !failing(t)?.heavy && !deckPlan(t)?.leap, by('failing', Yale, 'West stairs won’t last. Somebody shore them up, or come round by the east.', 'West stairs are going. Shore them up, or come round by the east.')],
    // Somebody's met one of these before.
    ...advice.map(([role, who, line, own]): [boolean, Notice] => [foes.some((u) => u.role === role && !u.inbound && spotted(t, u.pos)), by('met' + role, who, line, own)]),
    [t.wave > 0 && t.round >= t.wave && !inbound && foes.some((u) => spotted(t, u.pos)), by('wave', Hask, 'More of them. Naturally.', 'More of them. Of course there are.')],
    [mine.some((u) => t.log.includes(u.name + ' shocked')), by('shock', Teller, 'Stop standing on the cables.', 'Stay off the cables.')],
    ...able.map((u): [boolean, Notice] => [u.trophy, ['proud' + u.id, u.id, reactions[u.id].proud]]),
    ...able.map((u): [boolean, Notice] => [u.wounds > 0 && u.hp <= u.max / 2, ['hurt' + u.id, u.id, reactions[u.id].hurt]]),
    [t.round > 1 && !!old, ['reminder', old?.q.who ?? Brack, old?.line ?? '']],
    [t.round > 1 && !foes.length && !inbound, ['clear', Brack, 'That’s all of them. Get moving.']],
  ], said)
  // Nobody gives advice from the floor.
  return word && up(word[1] as number) ? word : undefined
}
