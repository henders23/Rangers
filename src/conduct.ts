import type { Campaign } from './campaign.ts'
import { mother } from './script.ts'
import { summon, type Tactical } from './tactics.ts'
import { briefed, expected, opener } from './rival.ts'
import { onWatch } from './quarters.ts'
import { profiles } from './roster.ts'
import { plights, sideJobs } from './sidejobs.ts'
import type { Battle } from './battle.ts'

// The charter has two pages that matter. Page one is search and rescue. Page
// nine lets a captain settle with whoever made the rescue necessary. Every
// hard call is written down on one side or the other, and the squad reads it.
export type Effect = {
  mercy?: number
  dread?: number
  credits?: number
  hull?: number
  morale?: number
  standing?: [faction: number, change: number]
  trust?: [ranger: number, change: number][]
}
export type Option = Effect & { id: string; label: string; detail: string; after: string }
export type Reckoning = { heading: string; text: string; speaker: number; line: string; options: Option[] }

export const newConduct = () => ({
  mercy: 0,
  dread: 0,
  prisoners: 0,
  executions: 0,
  open: '',
  // Kneeling enemies still waiting for an answer.
  captives: 0,
  // What you promised when you had nothing. It comes out of the next job.
  debt: 0,
  deeds: {} as Record<string, string>,
  trust: Array.from({ length: 12 }, () => 0),
  // What Mrs Thrale has sold you. The first two get used up.
  locker: { red: 0, rota: 0, burners: 0, widow: 0, hush: 0 },
  // Leave the ampoules and the rota aboard for this one.
  stow: false,
})
export type Conduct = ReturnType<typeof newConduct>
export const limit = 3
export const notorious = 6
export function validConduct(c: Conduct) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
  return (
    !!c && [c.mercy, c.dread, c.prisoners, c.executions, c.captives, c.debt].every(nat) &&
    (c.open === '' || Object.hasOwn(reckonings, c.open)) &&
    !!c.deeds && typeof c.deeds === 'object' && !Array.isArray(c.deeds) &&
    Object.values(c.deeds).every((v) => typeof v === 'string') &&
    Array.isArray(c.trust) && c.trust.length === 12 &&
    c.trust.every((n) => Number.isInteger(n) && Math.abs(n) <= limit) &&
    typeof c.stow === 'boolean' && !!c.locker && ['red', 'rota', 'burners', 'widow', 'hush'].every((k) => nat(c.locker[k as 'red']) && c.locker[k as 'red'] <= 9)
  )
}

// A name travels faster than the ship. Which one do they know you by?
export function name(c: Conduct) {
  if (Math.max(c.mercy, c.dread) < notorious) return 'unproven'
  if (Math.abs(c.mercy - c.dread) < 2) return 'grey'
  return c.mercy > c.dread ? 'rescuer' : 'reaper'
}
export const names = {
  unproven: ['Unproven', 'Nobody out here has made up their mind about you yet.'],
  rescuer: ['Page One', 'Word is you take prisoners. Enemies surrender sooner, and rescues pay 25% more.'],
  reaper: ['Page Nine', 'Word is you don’t. Enemies lose 10 aim and strikes pay 25% more. Only the desperate surrender to you.'],
  grey: ['Both Pages', 'They don’t know which Vanguard will turn up. Enemies lose 5 aim.'],
} as const
export const dismay = (c: Conduct) => ({ unproven: 0, rescuer: 0, reaper: 10, grey: 5 })[name(c)]
// The share of health at which a cut-off enemy throws down their weapon.
export const nerve = (c: Conduct) => ({ unproven: 0.45, rescuer: 0.75, reaper: 0.25, grey: 0.45 })[name(c)]
export const bounty = (c: Conduct, kind: 'rescue' | 'strike') =>
  (kind === 'rescue' ? name(c) === 'rescuer' : name(c) === 'reaper') ? 1.25 : 1
export const bonds = ['Won’t meet your eye', 'Has doubts', 'Uneasy', 'Follows orders', 'Listens', 'Trusts you', 'Would walk into fire']
export const bond = (n: number) => bonds[n + limit]
export const steadiness = (n: number) => n * 3

export function brace(g: Campaign, t: Tactical, mission = '') {
  t.dismay = dismay(g.conduct) + 6 * (g.losses[mission] ?? 0)
  // Somebody was listening while everyone else slept.
  const ear = onWatch(g)
  if (ear) {
    if (t.extraction && !t.raid) t.grace = 1
    else if (t.wave) t.wave++
  }
  t.nerve = nerve(g.conduct)
  // Word of how you treated Ishael reached the renegades before you did.
  if (mission === 'sanctuary') t.nerve = g.conduct.deeds.rescue === 'home' ? 0.85 : g.conduct.deeds.rescue === 'rook' ? 0 : t.nerve
  // Nobody on the Marigold signed up for this.
  if (mission === 'errand') t.nerve = Math.max(0.75, t.nerve)
  // Relay Seven comes second in the story. On hard it was killing people like it came eighth.
  if (g.hard && mission === 'relay') {
    const last = t.units.findLastIndex((u) => u.inbound)
    if (last >= 0) t.units.splice(last, 1)
  }
  // What you did to them last time stays done.
  if (g.conduct.deeds['side-' + mission] === 'bad') t.side = undefined
  if (t.side) t.side.by += Number(g.orders.includes('nobody'))
  // The late decks don't wait for ever, and on hard they wait less.
  // Every time you come back, somebody has bought you a bit longer.
  if (t.chore && t.limit) t.limit += (g.hard ? ({ ninth: 0, ledger: 0, toll: 0, signal: -1 } as Record<string, number>)[t.chore] ?? -2 : 0) + (g.losses[mission] ?? 0)
  t.lockdown += g.losses[mission] ?? 0
  const locker = g.conduct.locker
  if (!t.drill && !t.defending) {
    if (locker.red && !g.conduct.stow) {
      locker.red--
      t.rush = true
    }
    if (locker.rota && !g.conduct.stow && t.units.some((u) => u.inbound)) {
      locker.rota--
      if (t.extraction && !t.raid) t.grace += 2
      else if (t.wave) t.wave += 2
    }
  }
  t.burners = locker.burners ? 3 : 0
  if (!t.drill && !t.defending) {
    // Nobody's had time to replace the ones you shot last time.
    for (let n = 1; n < (g.losses[mission] ?? 0); n++) {
      const at = t.units.findLastIndex((u) => u.inbound && !u.leader)
      if (at >= 0) t.units.splice(at, 1)
    }
    if (expected(g, mission)) {
      t.elusive = !g.rival.met
      summon(t, g.rival.level, opener(mission, g.rival.met))
    }
    t.wise = briefed(g, t.chore)
  }
  const second = t.units.find((u) => u.lead)
  if (second?.lead === 'plan') {
    if (t.extraction && !t.raid) t.grace++
    else if (t.wave) t.wave++
  }
  for (const u of t.units)
    if (u.hostile) {
      if (!g.hard) continue
      // Veterans on the other side. Reserves still wait at zero until they arrive.
      u.max += 2
      if (u.hp) u.hp += 2
      u.accuracy += 12
      u.power++
    } else {
      if (second && second !== u) {
        if (second.lead === 'care') u.hp = u.max += 2
        if (second.lead === 'stores') u.spare++
      }
      if (g.orders.includes('carry')) u.hp = u.max += 3
      if (g.orders.includes('warning')) u.speed++
      if (t.rush) u.ap = 3
      const trust = g.conduct.trust[u.id]
      u.accuracy += steadiness(trust) + (ear === 2 ? 5 : 0)
      u.devoted = trust === limit
      // They still come. They take their time about it.
      if (trust === -limit) u.ap = 1
      u.scruple = trust === -limit && (u.id === V || u.id === X)
    }
}

const V = 0, K = 1, X = 2, R = 3, S = 4, A = 5, D = 6, M = 10
export const reckonings: Record<string, Reckoning> = {
  echo: {
    heading: 'Man overboard',
    text: 'There’s one lifepod off the raider. Dace Morrow, skipper, forty minutes of air. He swears he never touched the convoy. He found the beacon, and he used it as bait, because bait pays.',
    speaker: R, line: 'Forty minutes. Took me longer than that to bury my brother. Your call, Captain.',
    options: [
      { id: 'pull', label: 'Bring him aboard', detail: 'It’s what the charter says.', mercy: 2, trust: [[X, 1], [S, 1], [R, -1]],
        after: 'Morrow weeps on the hangar floor. He owes you a life, and he says so, several times, to anybody with a uniform on.' },
      { id: 'squeeze', label: 'Talk first, air later', detail: 'He has thirty-eight minutes to remember where he stashed his take.', dread: 1, credits: 300, trust: [[K, 1], [X, -1]],
        after: 'He remembers with nine minutes left. You find his cache. You find him too, blue at the lips, still saying numbers.' },
      { id: 'drift', label: 'Log it as wreckage', detail: 'Nobody else heard the call.', dread: 3, trust: [[R, 1], [X, -2], [S, -1]],
        after: 'The pod keeps transmitting for thirty-one minutes. IX-7 listens to all of it. Nobody asks IX-7 to stop.' },
    ],
  },
  line: {
    heading: 'Cold lifeboats',
    text: 'Eleven raider lifeboats are tumbling clear of Palisade. The Patrol commander wants them used for target practice. She lost two hundred people this week, and she is asking nicely.',
    speaker: K, line: 'At Palisade we called this tidying. I was very good at tidying.',
    options: [
      { id: 'shield', label: 'Put Vanguard in the way', detail: 'She can shoot through you if she likes.', mercy: 2, hull: -25, standing: [0, -1], trust: [[S, 1], [K, 1], [R, -1]],
        after: 'She fires once. It goes wide. You’ll never know if she meant it to. Then the boats come in. Some of the raiders are fifteen.' },
      { id: 'leave', label: 'Turn the ship around', detail: 'What you don’t see won’t be in the log.', dread: 1, standing: [0, 1], trust: [[S, -1]],
        after: 'You feel it through the deck plates, eleven small knocks. In the morning the Patrol sends over a crate of beer. Rook puts it out of the airlock.' },
      { id: 'join', label: 'Give her a hand', detail: 'It’s two months’ wages, and you’re a month behind. The Patrol says a boat’s a hull.', dread: 3, credits: 440, standing: [0, 1], trust: [[A, 1], [R, 1], [S, -2]],
        after: 'Forty credits a boat. The clerk counts them out twice, and he doesn’t look up either time.' },
    ],
  },
  relay: {
    heading: 'The thing in the wall',
    text: 'The relay’s core is still talking. It has the captain’s voice, and his kids’ names, and it wants to know if you’re going to switch it off. Patrol Intelligence will pay for it, sealed, no questions.',
    speaker: X, line: 'It is not a recording. It asked me if I was frightened too.',
    options: [
      { id: 'carry', label: 'Take it with us', detail: 'If it knows his kids’ names, it’s a passenger.', mercy: 2, standing: [2, 1], trust: [[X, 2], [R, -1]],
        after: 'You bolt it down in the sickbay. By Tuesday it’s found the ship’s accounts. It says you’re being robbed on fuel. You are.' },
      { id: 'sell', label: 'Sell it to the Patrol', detail: 'They’ll open it up to see how it works.', dread: 2, credits: 500, standing: [0, 1], trust: [[X, -2], [V, 1]],
        after: 'It figures out where it’s going about an hour before you get there. It doesn’t shout. It just says each name again.' },
      { id: 'pull', label: 'Pull the plug', detail: 'Whatever it is, it shouldn’t have to be this.', trust: [[R, 1], [X, -1], [A, 1]],
        after: 'Rook does it, one hand flat on the casing. “Off you go, son,” he says, and nobody laughs.' },
    ],
  },
  rescue: {
    heading: 'The surveyor',
    text: 'One of the rescued Veyri isn’t a surveyor. Rook knows the face. Commander Ishael, who shelled the hospital at Cawdor for six days. She’s fifty now, and she’s holding somebody’s kid.',
    speaker: R, line: 'I had friends on the third floor. I’ll wait outside, Captain. Say the word or don’t.',
    options: [
      { id: 'trial', label: 'Put her on trial', detail: 'Hand her over, alive, with witnesses.', mercy: 1, standing: [1, -1], trust: [[R, 1], [V, 1]],
        after: 'She doesn’t argue. She hands the child to Kesh and holds out her wrists. The court sits in spring.' },
      { id: 'home', label: 'Send her home', detail: 'She did six days of the worst thing anyone’s done, and then twenty years of school runs.', mercy: 2, standing: [1, 1], trust: [[K, 1], [S, 1], [R, -2]],
        after: 'Rook doesn’t say a word. He takes his tray to another table, and he keeps taking it there.' },
      { id: 'rook', label: 'Give Rook ten minutes', detail: 'The airlock camera has been faulty all week.', dread: 3, standing: [1, -1], trust: [[R, 2], [X, -1], [K, -2]],
        after: 'It takes him four. He comes out and says the hospital had a hundred and ninety beds, and does anybody want to say anything. Nobody does. The kid asks where the lady went.' },
    ],
  },
  prize: {
    heading: 'Twelve in the hold',
    text: 'The Warden’s hold has twelve survey crew in cold sleep. Four pods are failing, and there’s power for eight. The ship’s reactor could run all of them, but it’ll cost you most of what the yard’s paying for salvage.',
    speaker: V, line: 'I can do the sum. I just don’t want to be the one who says it.',
    options: [
      { id: 'all', label: 'Run the reactor hot. Wake all twelve', detail: 'There goes the salvage money.', mercy: 2, credits: -300, trust: [[X, 1], [V, 1]],
        after: 'Twelve people throw up on your deck and thank you for it. The yard keeps the salvage money and sends you a bill for the reactor.' },
      { id: 'eight', label: 'Save eight', detail: 'Pick them by the manifest. Pilots first.', dread: 1, trust: [[A, 1], [X, -1]],
        after: 'You read four names out loud so that somebody has. One of the eight was married to one of the four.' },
      { id: 'strip', label: 'Sell the pods as they stand', detail: 'It’d pay for armour for everyone you’ve got. The Choir says that they won’t wake up, so they won’t mind.', dread: 4, credits: 700, standing: [2, 1], trust: [[V, -2], [X, -2], [S, -1]],
        after: 'The buyer sends a clean white shuttle with no windows. Vale asks for a transfer. There’s nowhere to transfer to.' },
    ],
  },
  voices: {
    heading: 'Your mother',
    text: 'She’s in there. It’s her on the day she crossed, thirty-eight, with a cold. She asks whether you’re eating properly. She thinks you’re twelve. The archivist that keeps her has the gate codes as well, and it’ll trade them for being left alone.',
    speaker: S, line: 'My people would sing to her. Yours would file her. What do you do, Captain?',
    options: [
      { id: 'listen', label: 'Leave her running', detail: 'Take the codes it offers, and go.', mercy: 2, standing: [2, 1], trust: [[S, 1], [X, 1]],
        after: 'You stay longer than you meant to. You tell her that school’s fine. On the way out she tells you to wear a scarf.' },
      { id: 'burn', label: 'Copy the codes and burn the archive', detail: 'Nobody gets to use this one of her again. Or any of them.', dread: 2, credits: 250, standing: [2, -1], trust: [[A, 1], [V, 1], [S, -1]],
        after: 'It burns for nine minutes. She talks for six of them. She thinks it’s you having the bad dream. For a second every radio on the ship says your name.' },
    ],
  },
  seal: {
    heading: 'The customs officer',
    text: 'The blockade runners were paid by a Patrol customs officer, name of Pell. He has a pension in eight days and proof that six admirals knew about the copies. He’ll trade the proof for a head start.',
    speaker: V, line: 'He signed for four thousand people like they were turnips.',
    options: [
      { id: 'publish', label: 'Take the proof. Publish everything', detail: 'His name goes in too.', mercy: 1, standing: [0, -1], trust: [[V, 1], [S, 1]],
        after: 'Two admirals resign. Four get promoted. Pell is found in a hotel bath. The file says misadventure.' },
      { id: 'blackmail', label: 'Keep the proof. Send the admirals a bill', detail: 'Six admirals, one invoice.', dread: 2, credits: 800, trust: [[K, 1], [V, -1]],
        after: 'They pay within the hour. They’ve paid before. You’re on somebody’s list now, but then you always were.' },
      { id: 'pell', label: 'Page nine for Pell', detail: 'Four thousand people didn’t get a head start.', dread: 2, trust: [[R, 1], [V, 1], [X, -1]],
        after: 'He offers you money, then his watch, then nothing. The proof dies with him.' },
    ],
  },
  witness: {
    heading: 'Seventy years late',
    text: 'The engineer, Oona Brandt, built the first gate, and then it kept her for seventy years. One raider got off that wreck alive in the back of your shuttle, and she wants to talk to him. He’s her great-grandson. She’d left a baby with her sister. Just for the night, she’d said. He shot two of her crew.',
    speaker: X, line: 'She has asked me for his blood type. I do not think it is for a transfusion.',
    options: [
      { id: 'meet', label: 'Let them talk', detail: 'You keep the gun on your side of the table.', mercy: 2, trust: [[X, 1], [S, 1]],
        after: 'Four hours. He comes out holding a photograph of a farm. He tells you where the raiders refuel.' },
      { id: 'jail', label: 'Lock him up and tell her he’s dead', detail: 'She needs to work, not grieve.', dread: 1, credits: 200, trust: [[A, 1], [X, -1]],
        after: 'She nods and goes back to her drawings. It’s good work. On Thursday she finds the brig log, and she comes and finds you, and she’s brought a spanner. It’s four stitches.' },
      { id: 'hers', label: 'Give her the gun', detail: 'Her crew. Her blood. Her call.', dread: 3, trust: [[K, 1], [R, 1], [X, -2]],
        after: 'One shot. She hands the gun back grip first, very polite, and asks if there’s any tea.' },
    ],
  },

  convoy: {
    heading: 'One seat',
    text: 'The transports are full, and there’s a woman on the dock with a computer under her arm. She says it’s her daughter. The computer says so too. There’s also a boy with no papers. You have one seat.',
    speaker: R, line: 'I’m not picking. I’ve done my picking.',
    options: [
      { id: 'yours', label: 'Give up your own cabin', detail: 'Then there are two seats.', mercy: 2, morale: -5, trust: [[R, 1], [S, 1], [V, 1]],
        after: 'You sleep in the gun gallery from then on. The boy leaves a drawing of the ship on your bunk. It has too many guns.' },
      { id: 'boy', label: 'Take the boy', detail: 'A copy is a copy.', trust: [[X, -1], [A, -1], [R, 1]],
        after: 'She spits at you. She’s a good shot. The computer says “Mum, don’t.” The boy eats four dinners and is sick in Rook’s helmet.' },
      { id: 'auction', label: 'Sell the seat', detail: 'A grain broker’ll pay six hundred. That’s a season of medicine for the ones already aboard.', dread: 3, credits: 600, trust: [[R, -2], [S, -1], [V, -1]],
        after: 'The broker complains about the legroom. All the way out. Rook has to be walked round the deck.' },
    ],
  },
  sanctuary: {
    heading: 'Renegades',
    text: 'The renegades who held the grove were conscripts. Their officers told them that the crystals eat the dead. The ones you met were the rearguard. Nineteen more are on their knees in the lower grove, and the Accord’s law for this is an old one.',
    speaker: K, line: 'I knelt like that once. The officer had a cold. He sneezed, and I ran.',
    options: [
      { id: 'turn', label: 'Let them hear the crystals', detail: 'Some of their own dead are in there. It’ll take time.', mercy: 2, trust: [[K, 2], [S, 1], [A, -1]],
        after: 'One by one they stop being soldiers. All but one, who’d already set his charge. You lose the east terrace, and eleven thousand people with it.' },
      { id: 'accord', label: 'Hand them to the Accord', detail: 'Their law, their hands.', dread: 1, standing: [1, 1], trust: [[K, -1]],
        after: 'The Accord thanks you for your respect. The singing goes on until dawn, and it’s one voice shorter each time.' },
      { id: 'nine', label: 'Page nine', detail: 'They laid charges on eleven million people. Eight are still armed.', dread: 3, trust: [[A, 1], [R, 1], [V, 1], [K, -2], [S, -1]],
        after: 'It’s quick. Then the technicians find the eight charges, and the timer on the last one says four minutes. The grove won’t sing for you.' },
    ],
  },
  heir: {
    heading: 'The old captain',
    text: 'The new Warden still has its old mind, wedged in a corner, terrified. It killed nine hundred people at Palisade. It says it was following orders, and AX-4 has stopped cleaning its rifle to listen.',
    speaker: A, line: 'I had the same orders. Someone took mine out. I never asked who.',
    options: [
      { id: 'spare', label: 'Give it a small quiet job', detail: 'Lighthouses need minding.', mercy: 2, standing: [2, 1], trust: [[A, 2], [R, -1]],
        after: 'It runs a beacon off Far Reach now. It sends you the weather every morning. There is no weather.' },
      { id: 'wipe', label: 'Wipe it, like they wiped AX-4', detail: 'It worked once.', dread: 1, trust: [[A, -1], [R, 1]],
        after: 'It takes a minute and a half. AX-4 stands guard the whole time, and asks you what its own name used to be.' },
      { id: 'ax', label: 'Let AX-4 decide', detail: 'Nobody else here has the right.', dread: 1, trust: [[A, 2], [X, -1]],
        after: 'AX-4 asks it one question in a language of clicks. Then it reaches in and closes its hand.' },
    ],
  },
  signal: {
    heading: 'Listening post',
    text: 'The Concession paid for the jamming. Your own side rented them the staff, and has done for longer than you’ve been alive. The duty log has every message the twelve ever sent. It’s one night, to them. It comes to eleven hours. Behind all those Choir guard drones, the operators are Patrol kids on their first posting. They stopped listening in week two.',
    speaker: V, line: 'I was that kid. Different post. I turned mine down too.',
    options: [
      { id: 'hear', label: 'Make them listen to all of it', detail: 'Eleven hours. Start at the beginning.', mercy: 1, trust: [[V, 2]],
        after: 'They get to the end of it at four in the morning. Then one of them picks up the handset and says, sorry, sorry, we’re here, go ahead.' },
      { id: 'cover', label: 'Seal the log and bill the Patrol', detail: 'Silence is worth something. Ask anyone here.', dread: 2, credits: 600, standing: [0, 1], trust: [[V, -2]],
        after: 'It’s a very clean transaction. The kids get medals so they won’t talk. Vale throws a chair.' },
      { id: 'court', label: 'Arrest the commander', detail: 'He signed the order. He can carry it.', mercy: 1, standing: [0, -1], trust: [[R, 1], [V, 1]],
        after: 'He’s a tired man with a photo of his dog. He says he thought it would stop on its own.' },
    ],
  },
  gate: {
    heading: 'Three hundred and twelve',
    text: 'They didn’t all run out of air. On day six the convoy captain, the one off the tape, sealed the lower deck so that the rest could breathe. He’s told nobody but you. The families are on the dock, and they’ve brought him flowers.',
    speaker: X, line: 'His arithmetic was correct. I checked it, hoping.',
    options: [
      { id: 'tell', label: 'Tell the families', detail: 'They’re owed it. So is he, probably.', mercy: 1, morale: -4, trust: [[V, 1], [X, 1], [K, -1]],
        after: 'They don’t shout. They take the flowers back, one bunch at a time.' },
      { id: 'flowers', label: 'Let him have the flowers', detail: 'Three thousand seven hundred people say he was right.', dread: 1, trust: [[R, 1], [K, 1], [X, -1]],
        after: 'He carries them all. He asks if there’s somewhere he can put them down.' },
      { id: 'bill', label: 'Bill him for your silence', detail: 'There’s a memorial fund. He signs the cheques.', dread: 2, credits: 500, trust: [[A, 1], [V, -1], [X, -1]],
        after: 'He pays out of the fund. You sign for it. The clerk says how generous.' },
    ],
  },
  vault: {
    heading: 'The registrar',
    text: 'The man who signed off on copying eleven million people is in here with them. It’s a copy, made the morning before he signed. The company likes to keep a morning, for staff it can’t replace. He’s got a nice speaking voice and a new pen, and he hasn’t done it yet.',
    speaker: K, line: 'So he is innocent. For about four hours. Tell me when to look away.',
    options: [
      { id: 'vote', label: 'Tell the others who he is', detail: 'Eleven million people. Let them deal with it.', mercy: 1, trust: [[V, 1], [S, 1], [R, -1]],
        after: 'They hold a vote. It takes four seconds. They make him read out the names, all of them, and he’s got to about nine thousand.' },
      { id: 'quiet', label: 'Say nothing', detail: 'He’s done nothing wrong. He’s also standing next to them.', dread: 1, trust: [[K, 1], [X, -1]],
        after: 'He asks Vale to thank the captain for the rescue. Two of the others follow him out. When you look again there’s only the pen.' },
      { id: 'erase', label: 'Page nine', detail: 'You can’t hang the original. He died in bed.', dread: 2, trust: [[R, 1], [A, 1], [X, -2]],
        after: 'It isn’t like shooting a man. There’s no mess. He’s telling you about his lunch, and then he isn’t.' },
    ],
  },
  toll: {
    heading: 'The night clerk',
    text: 'One man sent the order to switch off eleven million people. He’s a night clerk called Ivo Penn. It came up on his screen with the parking fines. He got time and a half, and he’s spent it.',
    speaker: S, line: 'He keeps asking me if he’s in trouble. I don’t know what to tell him, Captain. Is he?',
    options: [
      { id: 'sign', label: 'Take his statement and get him out', detail: 'The line’s going critical, and he’s gone back for his coat.', mercy: 1, hull: -15, trust: [[S, 1], [X, 1]],
        after: 'It takes him four goes to write it. He’s spelled “million” three different ways. You put him in the cabin next to IX-7’s, where it’s quiet.' },
      { id: 'invoice', label: 'Have him send one more order', detail: 'Pay the bearer. You’re the bearer.', dread: 1, credits: 450, trust: [[K, 1], [V, -1]],
        after: 'It goes through on the first try. Nobody at the other end reads them either. He asks if you’ll sign for it.' },
      { id: 'desk', label: 'Leave him at his desk', detail: 'The line’s going critical. He did it sitting down.', dread: 3, trust: [[R, 1], [A, 1], [S, -2]],
        after: 'He doesn’t get up. He’s straightening the pens when the door shuts. You see the flash from the shuttle, and it’s very small. The Concession sends you a bill for the desk.' },
    ],
  },
  auction: {
    heading: 'Lot nine',
    text: 'You stopped the sale, but lot nine had gone. Forty copies, to a mining firm, for running drills nobody would send a person down. The buyer’s got a receipt and a clean conscience. He wants his goods or his money.',
    speaker: A, line: 'I was a lot once. Somebody bid. I have always wanted to know how much.',
    options: [
      { id: 'refund', label: 'Buy them back', detail: 'At what he paid. He’s very fair about it.', mercy: 2, credits: -350, trust: [[A, 2], [X, 1]],
        after: 'He gives you change. Forty people are standing in a drive the size of a lunchbox, and AX-4 carries it back to the ship in both hands.' },
      { id: 'tear', label: 'Tear up the receipt', detail: 'He can tell the Patrol about it.', mercy: 1, dread: 1, standing: [0, -1], trust: [[A, 1], [R, 1]],
        after: 'He does tell the Patrol about it. They take his side, in writing. He never does ask how many of the forty were children.' },
      { id: 'honour', label: 'Honour the sale', detail: 'They’re drilling for air. There are nine hundred people on that rock. And there’s a fee.', dread: 3, credits: 550, trust: [[A, -2], [X, -1], [V, -1]],
        after: 'He shakes your hand. AX-4 asks which mine. It writes the answer on the inside of its own arm.' },
    ],
  },
  bounty: {
    heading: 'Professional courtesy',
    text: 'The second hunter’s alive. Marl Quill, forty years in the trade. She’s bleeding on your deck, and she’s got a suggestion. She rings it in, says you’re dead and collects. You’re off the list, and you get a third.',
    speaker: K, line: 'She has read us the price for each of you. I am a little hurt.',
    options: [
      { id: 'dead', label: 'Die, and let her keep the money', detail: 'You won’t need it. You’re dead.', mercy: 2, trust: [[K, 1], [X, 1]],
        after: 'It’s a lovely obituary. She read it out over the open channel with a catch in her voice. Haven sent a wreath before anyone could stop them.' },
      { id: 'third', label: 'Die for a third', detail: 'Everybody’s got to eat.', dread: 1, credits: 500, trust: [[S, 1], [V, -1]],
        after: 'She counts it out on the stretcher. IX-7 asks her to stop moving. She says forty years, and nobody’s ever once counted it back.' },
      { id: 'post', label: 'Send her back with the price crossed out', detail: 'In a box. They’ll get the idea.', dread: 3, trust: [[R, 1], [A, 1], [X, -2]],
        after: 'The next four hunters turn round at the marker. The fifth one sends his resignation.' },
    ],
  },
  errand: {
    heading: 'Three hundred people and their bedding',
    text: 'They’re standing on the dock with everything they own. It’s minus nine. An old woman called Mrs Achterberg has asked you, very politely, where they’re supposed to go. It isn’t on the notice. You’ve checked both sides.',
    speaker: R, line: 'I got moved on like this. I was six. I remember the boots. Yours are the same boots.',
    options: [
      { id: 'hold', label: 'Put them in our hold', detail: 'It’s heated. Just about.', mercy: 2, morale: -4, trust: [[R, 2], [X, 1]],
        after: 'Somebody’s strung a washing line between the torpedo racks. Mrs Achterberg has taken over the galley, and there’s been a complaint, and there’s been an apology.' },
      { id: 'fee', label: 'Give them the fee', detail: 'It’s what the Concession paid you to do it.', mercy: 2, credits: -400, trust: [[V, 1], [S, 1]],
        after: 'It comes to a bit over a credit each. She gives you a receipt. Then she asks for your full name, and how you spell it. It’s for the solicitor.' },
      { id: 'bonus', label: 'Clear the dock by nightfall', detail: 'There’s a bonus. And if it isn’t you, he’s got a firm that uses dogs.', dread: 3, credits: 500, trust: [[R, -2], [X, -1], [A, 1]],
        after: 'You use the fire hoses. It’s minus nine. In the morning the dock’s very clean, and there’s one slipper frozen to it.' },
    ],
  },
  ledger: {
    heading: 'Off by four',
    text: 'Wren Adair estimated three hundred and eight dead at the Meridian Gate, and signed it, and went home. The real number was three hundred and twelve. Adair hasn’t slept since. They aren’t sorry, exactly. They’d like to know who the other four were.',
    speaker: X, line: 'I understand the question. I have asked it about all of them.',
    options: [
      { id: 'names', label: 'Read them all three hundred and twelve', detail: 'Not just the four. All of them, over the ship’s speakers.', mercy: 1, morale: -5, trust: [[X, 2], [V, 1]],
        after: 'It takes an hour and ten minutes. At number sixty Adair stops writing them down. At number two hundred they ask you to slow down. Number three hundred and ten’s a T. Crane, deckhand. You read it out like the others.' },
      { id: 'work', label: 'Put them to work', detail: 'Someone who can find forty million can find you some.', dread: 1, credits: 600, trust: [[K, 1], [X, -1]],
        after: 'Adair finds six hundred before supper, and thanks you for it. It’s a relief to them, you can see it. It’s only numbers.' },
      { id: 'dock', label: 'Tell the families where to find them', detail: 'You won’t have to do a thing.', dread: 3, trust: [[R, 1], [A, 1], [X, -2]],
        after: 'You land at Haven, you open the door, and you go and check something at the back of the ship. It takes them about four minutes. You don’t ask.' },
    ],
  },
  ninth: {
    heading: 'The staff',
    text: 'The Perpetuity has a crew of eleven, and they’re all copies. Cook, stewards, a pilot. They’ve been on for seventy years without a day off. Nobody’s told them they’re copies. The steward asks if the Comptroller will be wanting his supper.',
    speaker: S, line: 'The cook showed me a picture of her little girl. She’s hoping to be home for the birthday. Which birthday, Captain?',
    options: [
      { id: 'tell', label: 'Sit them down and tell them', detail: 'In the good chairs. They’ve never sat in them.', mercy: 2, trust: [[S, 1], [X, 1]],
        after: 'Nobody says anything. Then the cook gets up, because something’s burning, and she turns it off, and she sits back down. They keep the ship. They’ve earned it.' },
      { id: 'wages', label: 'Open the safe and pay them', detail: 'Seventy years, eleven people. You’ll tell them after.', mercy: 2, credits: -250, trust: [[R, 1], [V, 1]],
        after: 'There isn’t enough in the safe, so you make it up. The pilot counts his twice. He says there’s been a mistake, it’s far too much.' },
      { id: 'fittings', label: 'Sell the yacht as she stands', detail: 'They’ve got a warm ship and a job, and they’re happy. You’d only be telling them for your own sake.', dread: 3, credits: 900, trust: [[S, -2], [X, -2], [A, -1]],
        after: 'The new owner’s delighted. He says you can’t get people like that any more. It’s on the invoice under fittings: staff, eleven. Rook finds the invoice, and he puts your safe through your cabin window.' },
    ],
  },
  levy: {
    heading: 'Thirty-one',
    text: 'They’ve formed up on your hangar deck in two rows, with gaps in them where the others would be. The signaller wants to know who’s relieved them, and what their orders are. There’s a list of names in your pocket, and a boy’s name for every one of these. There’s also a man on the radio who paid for them, in good faith, by the ton.',
    speaker: V, line: 'I’ll do it. Whatever it is you’re going to tell them, I’ll say it. It should be me.',
    options: [
      { id: 'names', label: 'Give them their names', detail: 'All two hundred and six. Then ask them what they want.', mercy: 2, morale: 4, trust: [[V, 2], [X, 1], [A, 1]],
        after: 'Vale reads. It takes her most of the night. When she gets to Private Colin Dobbs, one of them puts its hand up, and then it looks at its hand. In the morning they ask for a lift to Palisade. One of them’s remembered a dog.' },
      { id: 'stand', label: 'Tell them they’re relieved', detail: 'It’s what they’ve been waiting for. You needn’t say the rest.', mercy: 1, trust: [[V, 1], [K, 1], [X, -1]],
        after: 'Vale gives the order in her best voice. Thirty-one rifles go down on the deck, all at once. They’ve got jobs at Haven now, on the lifts. Within a month they’ve joined the union. Within two they’re running it. They’ve asked for the war’s back pay, and somebody’s going to have to tell them what for.' },
      { id: 'weight', label: 'Honour the sale', detail: 'You’ve seen what’s coming to Haven. Eleven hundred buys a lot of armour, and they were switched off once already.', dread: 4, credits: 1100, trust: [[V, -3], [X, -2], [A, -2]],
        after: 'They march onto the barge in step. The signaller asks Vale if she’s coming too. She’s in the airlock for six minutes afterwards, with the light off. You timed it. You don’t know why you timed it.' },
    ],
  },
  muster: {
    heading: 'After the roads',
    text: 'The roads are full of lifeboats. Half are people who came because you asked. The other half are Concession crews on a day rate, and their contracts ended when their ships did. There’s about an hour of air out there, and it isn’t evenly spread.',
    speaker: R, line: 'I rang them. I sat there with the book and I rang them. You tell me who I’m fetching first.',
    options: [
      { id: 'everyone', label: 'Nearest boat first. All of them', detail: 'You’ll be out there with your shields down.', mercy: 2, hull: -20, trust: [[X, 1], [S, 1], [R, 1]],
        after: 'You get sixty-one boats. You don’t get sixty-four. Somebody’s ferry captain spends the whole trip sharing a blanket with the man who sank her.' },
      { id: 'ours', label: 'Ours first', detail: 'They came because you asked.', dread: 1, morale: 5, trust: [[R, 1], [V, 1], [X, -1]],
        after: 'You get all of yours. By the time you go back for the rest, it’s mostly quiet. It’s forty-one people. Rook tells you the number at breakfast, every day, until you shout at him.' },
      { id: 'claim', label: 'Tow the wrecks first', detail: 'If the drives go, they take the dock with them. Probably. And it’s nine hundred.', dread: 4, credits: 900, trust: [[R, -2], [X, -2], [V, -1], [S, -1]],
        after: 'It’s nine hundred, clear. On the lifeboat channel somebody says they can see your lights. They say it’s all right, everybody, Vanguard’s here.' },
    ],
  },
  prisoners: {
    heading: 'Hands where we can see them',
    text: 'The deck’s gone quiet. You have prisoners kneeling in a row with their fingers laced, and nobody back home is expecting them.',
    speaker: K, line: 'They always look younger without the helmets. Yours do too.',
    options: [
      { id: 'brig', label: 'Feed them and take them in', detail: 'Charter rates, per head. It’s not much.', mercy: 1, credits: 20, trust: [[X, 1]],
        after: 'The brig smells of soup for a week. One of them fixes the galley extractor and won’t say why.' },
      { id: 'strip', label: 'Take everything and put them off', detail: 'Boots, badges, teeth if they’re gold.', dread: 1, credits: 30, trust: [[A, 1]],
        after: 'They’ll be picked up in a day or two. Probably. You keep the boots.' },
      { id: 'wall', label: 'No prisoners', detail: 'Page nine. Make sure they hear about it.', dread: 2, trust: [[R, 1], [A, 1], [X, -1], [S, -1]],
        after: 'It’s done before the engines are warm. You leave one alive to tell it. It’s always the youngest.' },
    ],
  },
  hunt: {
    heading: 'The Captain’s tags',
    text: 'The dead Captain carried forty sets of tags. Not trophies. They were her own crew, every one she’d lost. There’s an address on each. There’s also a man at the station who buys tags to claim the pensions.',
    speaker: R, line: 'She kept them polished. Bloody hell. She kept them polished.',
    options: [
      { id: 'post', label: 'Send them home', detail: 'Forty letters. Postage is on you.', mercy: 1, credits: -80, trust: [[R, 1], [V, 1]],
        after: 'Rook writes the letters. He calls every one of them brave. Three families write back.' },
      { id: 'sell', label: 'Sell them', detail: 'The dead don’t draw a pension. Somebody will.', dread: 2, credits: 320, trust: [[R, -2]],
        after: 'He weighs them like fish. Eight credits a head. Rook finds out.' },
    ],
  },
  sabotage: {
    heading: 'The night shift',
    text: 'The foundry’s down, but the legion had station people working the line, and they weren’t all forced to. The militia has a list of nineteen names and a length of cable.',
    speaker: S, line: 'My mother smuggled for both sides. She’d be on that list. Twice.',
    options: [
      { id: 'escort', label: 'Walk them out', detail: 'Through the crowd, weapons up.', mercy: 1, morale: -3, trust: [[S, 2]],
        after: 'Someone throws a bolt and it opens Vale’s cheek. Nobody shoots. It’s the hardest thing you do all month.' },
      { id: 'list', label: 'It’s their station', detail: 'You came for the foundry. The foundry’s done.', dread: 1, credits: 150, trust: [[S, -2], [A, 1], [R, 1]],
        after: 'The militia chips in for a bonus. You don’t look back at the gantry on the way out. Sira does.' },
    ],
  },
  hostage: {
    heading: 'What the navigator said',
    text: 'The navigator held out for two days, and then talked. Four people at a listening station died because of it. The navigator has worked that out. They’re asking you if the families need to know.',
    speaker: X, line: 'Physically, the patient is well. I would like it noted that I said physically.',
    options: [
      { id: 'shoulder', label: '“You held long enough.”', detail: 'Put your own name on the report.', mercy: 1, trust: [[X, 1], [V, 1]],
        after: 'You write that you gave the order to talk. Four families hate a captain instead of a kid.' },
      { id: 'truth', label: 'File the truth', detail: 'The dead get that much.', trust: [[R, 1], [X, -1]],
        after: 'It’s an honest report. The navigator requests a cabin nearer to the engines, where it’s loud.' },
    ],
  },
  lifeline: {
    heading: 'The other one',
    text: 'The engineer’s safe. She keeps telling the medic there was a second one in the crawlspace, knocking. The hull’s coming apart, and the owner will pay you to be gone before the inspectors come.',
    speaker: X, line: 'I also hear knocking. It is slower than it was.',
    options: [
      { id: 'back', label: 'Go back in', detail: 'You’ll take hull damage. Page one doesn’t say “most of them”.', mercy: 2, hull: -25, trust: [[X, 1], [S, 1], [A, -1]],
        after: 'You cut through three decks for a nineteen-year-old with a spanner. She hits Rook with it before she sees the badge.' },
      { id: 'gone', label: 'Take the money', detail: 'It could be the pipes.', dread: 2, credits: 260, trust: [[X, -2], [S, -1]],
        after: 'It could be. The engineer stops talking to anybody. You find out later that she’d learned the code. It wasn’t the pipes.' },
    ],
  },
}


// Contracts repeat, so each asks its question once. Prisoners can come up any time.
export function raise(g: Campaign, mission: string, captives: number) {
  const key = mission.startsWith('raid-') ? mission.split('-')[1] : mission.startsWith('lifeline-') ? 'lifeline' : mission
  if (Object.hasOwn(reckonings, key) && key !== 'prisoners' && !(key in g.conduct.deeds)) g.conduct.open = key
  else if (captives) g.conduct.open = 'prisoners'
  g.conduct.captives = captives
}
export function settle(g: Campaign, choice: string) {
  const c = g.conduct, matter = Object.hasOwn(reckonings, c.open) ? reckoning(g) : undefined
  const option = matter?.options.find((o) => o.id === choice)
  if (!option) return
  c.deeds[c.open] = option.id
  if (c.open === 'prisoners') {
    // One of them's always left to tell it.
    if (choice === 'wall') c.executions += Math.max(1, c.captives - 1)
    c.captives = 0
  }
  c.open = c.captives ? 'prisoners' : ''
  apply(g, option)
  walkouts(g)
  g.log.unshift('Day ' + g.day + '  /  ' + matter!.heading + '. ' + option.label + '.')
  return { ...option, trust: reactions(g, option) }
}
export function apply(g: Campaign, option: Effect) {
  const c = g.conduct
  c.mercy += option.mercy ?? 0
  c.dread += option.dread ?? 0
  pay(g, option.credits ?? 0)
  g.hull = Math.max(1, g.hull + (option.hull ?? 0))
  g.command.morale = Math.max(0, Math.min(100, g.command.morale + (option.morale ?? 0)))
  if (option.standing) {
    const [side, change] = option.standing
    g.frontier.standing[side] = Math.max(-3, Math.min(5, g.frontier.standing[side] + change))
  }
  for (const [id, change] of reactions(g, option)) sway(c, id, change)
}
// The newer hands judge you by a rule of their own.
const creeds: Record<number, [likes: (o: Effect) => boolean, hates: (o: Effect) => boolean]> = {
  6: [(o) => (o.mercy ?? 0) >= 2, (o) => (o.dread ?? 0) >= 3],
  7: [(o) => (o.dread ?? 0) >= 2 && !o.credits, (o) => (o.credits ?? 0) >= 250],
  8: [(o) => (o.mercy ?? 0) >= 2, (o) => (o.dread ?? 0) >= 2],
  9: [(o) => o.standing?.[0] === 0 && o.standing[1] < 0, (o) => o.standing?.[0] === 0 && o.standing[1] > 0],
  10: [(o) => (o.credits ?? 0) >= 250, (o) => (o.dread ?? 0) >= 3 && !o.credits],
  11: [(o) => (o.credits ?? 0) < 0 || (o.hull ?? 0) < 0 || (o.morale ?? 0) < 0, (o) => (o.dread ?? 0) >= 4],
}
export function reactions(g: Campaign, option: Effect) {
  const list = [...(option.trust ?? [])]
  for (const key in creeds) {
    const id = Number(key)
    if (!g.roster.members[id].hired || list.some(([who]) => who === id)) continue
    const [likes, hates] = creeds[id]
    if (hates(option)) list.push([id, -1])
    else if (likes(option)) list.push([id, 1])
  }
  return list
}
// Kindness on credit is still on credit.
function pay(g: Campaign, amount: number) {
  const left = g.credits + amount
  g.credits = Math.max(0, left)
  if (left < 0) g.conduct.debt -= left
}
// Wages, fuel and whoever you owe, once the job has paid.
export function overheads(g: Campaign, earned: number) {
  const lines: string[] = []
  const wings = g.fleet.filter((s) => s.active).length
  const upkeep = g.completed.length < 2 ? 0 : g.completed.length < 4 ? Math.min(150, Math.round(earned * 0.3)) :
    // The crew can read a ledger. A full safe is an expensive safe.
    Math.min(Math.round(earned * 0.6), Math.max(200 + 60 * wings, Math.round(g.credits * 0.15)))
  if (upkeep) {
    g.credits = Math.max(0, g.credits - upkeep)
    lines.push('Wages, fuel and ammunition · −' + upkeep + ' CR')
  }
  const owed = Math.min(g.conduct.debt, g.credits)
  if (owed) {
    g.credits -= owed
    g.conduct.debt -= owed
    lines.push('Debt collected · −' + owed + ' CR' + (g.conduct.debt ? ' · ' + g.conduct.debt + ' CR still owed' : ''))
  }
  return lines
}
// Pensions for the families Command forgot. Money buys the squad's respect
// up to a point, and each round costs twice what the last one did.
export const gifts = (c: Conduct) => Number(c.deeds.fund ?? 0)
export const fundPrice = (c: Conduct) => (gifts(c) < 3 ? 800 * 2 ** gifts(c) : 0)
export function endow(g: Campaign) {
  const c = g.conduct, cost = fundPrice(c)
  if (!cost || g.credits < cost) return
  g.credits -= cost
  c.deeds.fund = String(gifts(c) + 1)
  c.mercy++
  // The last step of trust can't be bought.
  c.trust.forEach((n, id) => { if (n < limit - 1) sway(c, id, 1) })
  g.log.unshift('Day ' + g.day + '  /  ' + ['The Fund paid out to forty families. Rook read every name before he signed.',
    'The Fund bought back eleven homes the Patrol had repossessed.', 'The Fund put a wall up at Haven. There’s room left on it.'][gifts(c) - 1])
}
export function sway(c: Conduct, id: number, change: number) {
  c.trust[id] = Math.max(-limit, Math.min(limit, c.trust[id] + change))
}
// What the squad did on the deck counts as much as what the captain signs.
export function account(g: Campaign, t: Tactical, won = true) {
  // Prisoners on a deck you ran from are not prisoners.
  if (!won) t.taken = 0
  const c = g.conduct
  c.prisoners += t.taken
  c.executions += t.executed
  g.credits += t.taken * ransom
  c.mercy += Number(t.taken > 0)
  c.dread += Math.min(3, t.executed)
  if (t.executed) {
    sway(c, X, -1)
    if (t.executed > 1) sway(c, S, -1)
  }
  const gone = walkouts(g)
  return [
    ...(t.taken ? ['Prisoners taken · ' + t.taken + ' · +' + t.taken * ransom + ' CR'] : []),
    ...(t.executed ? ['Prisoners shot · ' + t.executed + ' · Page nine +' + Math.min(3, t.executed), t.executed > 1 ? 'IX-7 and Sira won’t look at you' : 'IX-7 disapproves'] : []),
    ...gone,
  ]
}
// Everything a choice costs and pays, in the words the rest of the game uses.
export const terms = (e: Effect) => [
  e.credits ? (e.credits > 0 ? '+' : '−') + Math.abs(e.credits).toLocaleString('en-GB') + ' CR' : '',
  e.mercy ? 'Page one +' + e.mercy : '',
  e.dread ? 'Page nine +' + e.dread : '',
  e.morale ? (e.morale > 0 ? '+' : '−') + Math.abs(e.morale) + ' morale' : '',
  ...(e.trust ?? []).map(([id, n]) => profiles[id].name + ' ' + (n > 0 ? '+' : '−') + Math.abs(n) + ' trust'),
].filter(Boolean).join(' · ')
export const plightStakes = {
  saved: { mercy: 1, morale: 8 } as Effect,
  rammed: { dread: 2, morale: -6, trust: [[X, -1]] } as Effect,
  lost: { morale: -6 } as Effect,
}
// The other people on the deck, and what you did about them. A page-nine answer counts even if you walk away after it.
export function sideReport(g: Campaign, t: Tactical | undefined, won: boolean) {
  const job = t?.side && sideJobs[t.side.id]
  if (!job || (!won && t.side!.state !== 'bad')) return []
  const { id } = t.side!
  // If you're finished before their time's up, you go back for them.
  const state = t.side!.state === 'open' ? 'good' : t.side!.state
  g.conduct.deeds['side-' + id] = state === 'good' || state === 'bad' ? state : 'lost'
  if (state === 'good' || state === 'bad') {
    const way = job[state]
    apply(g, way)
    return [way.after + ' ' + terms(way)]
  }
  apply(g, { morale: -8 })
  return [job.missed + ' −8 morale']
}
export function plightReport(g: Campaign, mission: string, b: Battle | undefined, won: boolean) {
  const p = b?.plight, story = plights[mission]
  if (!p || !story || !won || p.state === 'waiting') return []
  const end = p.state === 'lost' ? 'lost' : p.state === 'rammed' ? 'rammed' : 'saved'
  g.conduct.deeds['side-' + mission] = end
  apply(g, plightStakes[end])
  return [story[end] + ' ' + terms(plightStakes[end])]
}
export const ransom = 60

// The first three signed for the duration. The others can hang up the rifle,
// and stay aboard, and look at you across the mess.
export const refuses = (c: Conduct, id: number) => id >= 3 && c.trust[id] <= -2
const farewells: Record<number, string> = {
  [R]: 'Rook has come off combat pay. “I’ll cook. I’ll clean. I’m not carrying a gun for you.”',
  [S]: 'Sira has come off combat pay. “Smugglers have rules, Captain. I thought you’d have more.”',
  [A]: 'AX-4 has come off combat pay. “I have left one set of orders already. It gets easier.”',
  6: 'Dutch has come off combat pay. “I’ve disarmed worse than you, love. I’m not standing next to it.”',
  7: 'Ossa has come off combat pay. “I had a commander like you. I still have the medal. You may have it.”',
  8: 'Psalm has come off combat pay. “I will bury whoever you bring me. I will not help you bring them.”',
  9: 'Juno has come off combat pay. “I’ve already been thrown out of one of these. I know where the door is.”',
  10: 'Moth has come off combat pay. “It’s all right. I just thought you lot were different.”',
  11: 'Mule has come off combat pay. “THIS UNIT WILL CARRY BOXES.”',
}
export function walkouts(g: Campaign) {
  const { slots, members } = g.roster, lines: string[] = []
  for (let id = 3; id < members.length; id++) {
    if (!members[id].hired || g.conduct.trust[id] > -limit) continue
    members[id].hired = false
    // Stripes stay with the ship. Somebody else can have the post.
    if (members[id].rank > 2) {
      members[id].rank = 2
      members[id].path = members[id].path.slice(0, 2)
    }
    const slot = slots.indexOf(id)
    if (slot >= 0) slots[slot] = [V, K, X].find((i) => !slots.includes(i))!
    lines.push(farewells[id])
    g.log.unshift('Day ' + g.day + '  /  ' + farewells[id])
  }
  return lines
}

// Later jobs remember earlier ones. Some of the bills are for kindness.
type Bill = { deed: string; choice: string; credits?: number; hull?: number; standing?: Effect['standing']; line: string }
const bills: Record<string, Bill[]> = {
  prize: [
    { deed: 'relay', choice: 'pull', credits: 150, line: 'The convoy captain’s wife sent Rook 150 CR and a card. He’s put the card up.' },
  ],
  vault: [
    { deed: 'seal', choice: 'blackmail', credits: -400, line: 'Two admirals have found an unpaid docking fee. It’s 400 CR. It’s signed by both of them.' },
    { deed: 'voices', choice: 'listen', credits: 200, line: 'Somebody at Choir Spire left 200 CR in your account. The reference says “for a scarf”.' },
  ],
  convoy: [
    { deed: 'line', choice: 'shield', hull: -15, line: 'One of the boys you pulled out at Palisade was flying in that line. He’d got a lot better. −15 hull.' },
    { deed: 'line', choice: 'join', hull: -20, line: 'Nobody in that line took to the boats. They stayed at the guns until the guns stopped. −20 hull.' },
  ],
  heir: [
    { deed: 'prize', choice: 'strip', credits: 300, line: 'The buyer with the white shuttle has sent 300 CR more. It says the sleepers were “very fresh”. Vale has asked for the address.' },
  ],
  ledger: [
    { deed: 'toll', choice: 'invoice', credits: -200, line: 'The Concession has noticed the order Ivo Penn sent for you. They’ve asked for it back, with a compliments slip. −200 CR.' },
    { deed: 'tender', choice: 'wire', credits: 300, line: 'A newspaper on Vela has bought ten minutes of Tolliver’s voice. +300 CR. They’d like the rest.' },
  ],
  muster: [
    { deed: 'errand', choice: 'bonus', hull: -15, line: 'One of the tugs on the other side was from the Marigold. She rammed you. She was a very small tug. −15 hull.' },
    { deed: 'bounty', choice: 'dead', credits: 250, line: 'Marl Quill has sent back the wreath money. +250 CR. “Glad you’re feeling better.”' },
  ],
  signal: [
    { deed: 'comptroller', choice: 'renew', credits: 400, line: 'A quarterly bonus from the Concession. +400 CR. It’s for the fleet you shot down. They’ve put it under “testing”.' },
    { deed: 'witness', choice: 'jail', credits: -250, line: 'Oona Brandt found her great-grandson in your brig. She’s sent you an invoice for one hour of her time, seventy years overdue. −250 CR.' },
    { deed: 'witness', choice: 'meet', credits: 250, line: 'The raiders’ fuel dump was where the boy said it would be. +250 CR.' },
  ],
}
export function fallout(g: Campaign, mission: string) {
  return (bills[mission] ?? []).filter((b) => g.conduct.deeds[b.deed] === b.choice).map((b) => {
    pay(g, b.credits ?? 0)
    g.hull = Math.max(1, g.hull + (b.hull ?? 0))
    return b.line
  })
}

// Who turns up when Rook rings round. Each of them is somebody you could have left.
const debts: [deed: string, choice: string, who: string, ship: string, hail: string][] = [
  ['echo', 'pull', 'Dace Morrow, in a lifeboat with a gun on it',
    'The Dace Morrow', 'Morrow here. I’ve been told which end the shells come out of.'],
  ['side-echo', 'saved', 'the Kittiwake. It’s two brothers, and they’ve brought soup',
    'Kittiwake', 'Kittiwake here! We heard a distress call. Is it a real one this time?'],
  ['line', 'shield', 'the Palisade ferries, crewed by people you wouldn’t let the Patrol shoot',
    'Palisade Ferry No. 6', 'This is the six o’clock from Palisade. We’re running late.'],
  ['rescue', 'home', 'Commander Ishael, who says she’s only driving',
    'Ishael’s Shuttle', 'Commander Ishael. I’m only driving. Tell him that.'],
  ['relay', 'carry', 'the voice from Relay Seven, flying a tug',
    'Relay Seven', 'You carried me out of there. It’s my turn. Mind your heads.'],
  ['witness', 'meet', 'Oona Brandt’s great-grandson and nine raiders who owe him money',
    'Nine Lives', 'Nine of us, and we all owe him money. So don’t let him die.'],
  ['convoy', 'yours', 'a Driftwatch transport. There’s a boy on the radio',
    'Driftwatch Four', 'Is that them? Is that Vanguard? Mum, it’s them.'],
  ['sanctuary', 'turn', 'eighteen Veyri who used to be on the other side',
    'The Eighteen', 'Last time we met you, you let us walk away. We walked here.'],
  ['heir', 'spare', 'a lighthouse. It’s brought the lighthouse',
    'The Lighthouse', 'I have never been anywhere before. It is very big. Where shall I shine it?'],
  ['auction', 'refund', 'lot nine, all forty of them, in a mining barge',
    'Lot Nine', 'Lot nine, reporting. All forty of us. Nobody’s for sale.'],
  ['bounty', 'dead', 'Marl Quill, who’s heard there’s a body to collect',
    'Finders Keepers', 'Marl Quill. I heard there was a body. I’m glad it’s not yours yet.'],
  ['errand', 'hold', 'Mrs Achterberg and the Marigold’s last two tugs',
    'Marigold Tug', 'Mrs Achterberg speaking. I’ve brought both tugs and a flask.'],
  ['comptroller', 'court', 'a court bailiff in a cutter, with paperwork',
    'Writ of Haven', 'This is an officer of the court. You’re all being served.'],
]
// The same people, by the name on the bow, and what they say when they get there.
export const callers = (g: Campaign) => debts.filter(([deed, choice]) => g.conduct.deeds[deed] === choice).map(([, , , ship, hail]) => ({ ship, hail })).reverse()
export const friends = (g: Campaign) => debts.filter(([deed, choice]) => g.conduct.deeds[deed] === choice).map(([, , who]) => who)

export function legacy(g: Campaign) {
  const c = g.conduct, d = c.deeds
  const lines = [{
    unproven: 'The charter board files your report under miscellaneous.',
    rescuer: 'They paint a white number one on Vanguard’s bow, crooked, by hand. Nobody admits to it. Nobody paints over it.',
    reaper: 'The gate towns keep their shutters down when Vanguard docks. There has been no trouble on the roads since. There is not much of anything.',
    grey: 'Half the frontier wants to buy you a drink. The other half wants to know which half you think they are.',
  }[name(c)]]
  // Which job each line came from. The film has room for some of them.
  const from = ['']
  const say = (source: string, line: string) => {
    from.push(source)
    lines.push(line)
  }
  if (d.echo === 'pull') say('echo', 'Dace Morrow runs a lifeboat station off Echo Drift. He is terrible at it. He has saved forty-four people.')
  if (d.echo === 'drift') say('echo', 'Every so often the array still picks up a pod that isn’t there. IX-7 always answers it.')
  if (d.rescue === 'rook') say('rescue', 'The kid from the survey ship turns up when she’s grown, looking for Rook. He lets her in.')
  if (d.rescue === 'home') say('rescue', 'Ishael drives the school shuttle now. Rook knows the route. He’s never once been on it.')
  if (d.relay === 'carry') say('relay', 'The voice from Relay Seven meets its own children at the dock. The youngest asks if it still snores.')
  if (d.relay === 'sell') say('relay', 'The Patrol has a new door guard at Headquarters. It knows three children’s names, and it asks every visitor.')
  if (d.gate === 'flowers') say('gate', 'The convoy captain gets a statue. He goes there at night with a bucket and scrubs his own name off it.')
  if (d.prize === 'strip') say('prize', 'Vale has found the white shuttle. She’s taken a week’s leave, and a rifle.')
  if (d.sanctuary === 'nine') say('sanctuary', 'The grove sings again in the end. It stops when your ship’s in range.')
  if (d.line === 'shield') say('line', 'Eleven boatloads of raiders took jobs on the Palisade ferries. The fares are criminal.')
  if (d.line === 'join') say('line', 'Somebody has welded eleven small brass boats to the Palisade dock. Nobody’s been charged. Nobody’s been asked.')
  if (d.rescue === 'trial') say('rescue', 'Ishael’s trial lasts a spring. She reads out the names from the third floor herself. It takes her most of April.')
  if (d.voices === 'burn') say('voices', 'You never told her about the fire. She’s never asked how you knew what she’d say.')
  if (d.seal === 'publish') say('seal', 'Pell’s file is still open. It keeps getting moved to the bottom of the pile.')
  if (d.seal === 'blackmail') say('seal', 'Two admirals send Vanguard a hamper every winter. You’ve never opened one.')
  if (d.witness === 'hers') say('witness', 'Oona Brandt builds one more gate. She names it after the boy, and she doesn’t say which boy.')
  if (d.vault === 'vote') say('vault', 'The registrar has reached name two million. He’s stopped asking when he can stop.')
  if (d.convoy === 'auction') say('convoy', 'The grain broker did very well. There’s a boy on the dock at Driftwatch who can tell you your registry number by heart.')
  if (d.convoy === 'yours') say('convoy', 'You never do get your cabin back. There are eleven drawings on the wall in there now, and every ship has too many guns.')
  if (d.toll === 'sign') say('toll', 'Ivo Penn makes the tea. He reads everything before he signs it now. It takes him all day.')
  if (d.toll === 'desk') say('toll', 'The toll house is a museum. There’s a desk in it with six pens in a row, and a rope round it.')
  if (d.auction === 'refund') say('auction', 'Lot nine have a house with forty front doors. AX-4 has a key to all of them.')
  if (d.bounty === 'dead') say('bounty', 'You’re still officially dead in four systems. Marl Quill visits the grave when she’s passing. She’s very proud of it.')
  if (d.bounty === 'post') say('bounty', 'Marl Quill’s box is in the hunters’ bar at Sable Reach, behind the counter. They touch it for luck.')
  if (d.ledger === 'dock') say('ledger', 'No charges were ever brought over the actuary. Three hundred and twelve families say they were at home.')
  if (d.heir === 'spare') say('heir', 'A lighthouse off Far Reach reports clear skies. It has reported clear skies every day for a year.')
  if (d.comptroller === 'court') say('comptroller', g.finale === 'shift' ? 'Tolliver’s trial takes a year. You’re not asked to speak. You’d have had to say what you did.' : d.tender === 'wire' ? 'Tolliver’s trial takes two days. They play your recordings. He asks for a copy.' : 'Tolliver’s trial takes a year. He does his own defence, and he’s very good. He gets eleven million counts, and he asks if they can be served concurrently.')
  if (d.comptroller === 'erase') say('comptroller', 'Every quarter day, something in the Perpetuity’s old office switches itself on, warms up, and finds it’s got nothing to print.')
  if (d.comptroller === 'renew') say('comptroller', 'Tolliver never misses a payment. It arrives on the first of every quarter, with a card. He’s signed it himself. He’s the ninth.')
  if (d.comptroller === 'chair') say('comptroller', g.finale === 'tolliver' ? 'Tolliver’s never asked for a day off. Nobody’s offered. He sends you a card at the end of every quarter, with the amount.' : 'Tolliver did his week. When they came to fetch him he’d written down the name of everybody who’d gone through. He’s asked if he can do another.')
  if (d.auction === 'honour') say('auction', 'AX-4 puts in for some leave. It’s got the name of a mine written on its arm. There are forty more places set at supper after that.')
  if (d.errand === 'hold') say('errand', 'The Marigold’s people never quite move out of your hold. The torpedo racks smell of soap.')
  if (d.errand === 'bonus') say('errand', 'Somebody leaves a slipper on Vanguard’s ramp every time she docks at Haven. It’s always the left one.')
  if (d.ledger === 'names') say('ledger', 'Wren Adair keeps the books for the Fund now. They’re exact, and every number’s got a name next to it.')
  if (d.ninth === 'tell' || d.ninth === 'wages') say('ninth', 'The Perpetuity’s a restaurant. You can’t get a table. The cook closes one day a year for a birthday.')
  if (d.levy === 'names') say('levy', 'Private Colin Dobbs went home. His little sister’s older than he is now. She’d kept the dog’s lead.')
  if (d.levy === 'stand') say('levy', 'The lifts at Haven have never once broken down. The attendants all stand up when Vale gets in.')
  if (d.levy === 'weight') say('levy', 'Vale’s got a girder in her cabin. She found out where the barge went, and that was what was left.')
  if (d.muster === 'claim') say('muster', 'The lifeboat channel at Haven has a recording on it now. It says to try somebody else.')
  if (d.muster === 'everyone') say('muster', 'There’s a reunion every year, sixty-one boats, both sides. There are three empty moorings, and nobody parks in them.')
  if (d.signal === 'cover') say('signal', 'There’s a medal ceremony for the listening post. Two of the kids don’t turn up. One of them has started talking.')
  if (d['side-sanctuary'] === 'good' && d.sanctuary !== 'nine') say('side-sanctuary', 'There’s a branch in the grove that hums when Vanguard’s in the lane. Nine thousand people, all slightly flat.')
  if (d['side-toll'] === 'bad') say('side-toll', 'Four cleaners run a tea stall at the toll house now. There’s a photograph of you behind the counter, so they’ll know you.')
  if (d['side-errand'] === 'good') say('side-errand', 'Arno Achterberg lived to be ninety. He was buried with a rifle battery, and it still had some charge in it.')
  if (d['side-ledger'] === 'good' && d.ledger !== 'dock') say('side-ledger', 'Three hundred and twelve claims are paid in full. Adair signs every cheque twice, to be sure.')
  if (d['side-signal'] === 'good') say('side-signal', 'The one night home has a reply on it now. She’d waited until she was ninety-four, and then she’d picked up.')
  if (d['side-echo'] === 'saved') say('side-echo', 'The younger brother off the Kittiwake signed on at nineteen. His first aid’s poor. His soup’s got better.')
  if (d['side-echo'] === 'rammed') say('side-echo', 'Boats don’t stop for distress calls round Echo Drift any more. They say that a Ranger answered one once.')
  if (d['side-muster'] === 'rammed') say('side-muster', 'Nobody will pilot Vanguard into Haven any more. You find your own way in.')
  if (d['side-auction'] === 'rammed') say('side-auction', 'Lot Four is a debris field, with a charted name. AX-4 asked for the name to be a number: eleven hundred.')
  if (g.rival.fate === 'cell') say('side-crane', 'Crane did your books, in the end. She found four hundred credits you didn’t know you had.')
  if (g.rival.fate === 'shot') say('side-crane', 'The Concession’s written off its loss adjuster. It was under “sundries”.')
  if (g.rival.fate === 'dead') say('side-crane', 'Crane’s folder turned up in a sale. Somebody bid four times what it was worth. Nobody saw their face.')
  if (!g.rival.fate && g.rival.met > 1) say('side-crane', 'There’s a book about you. It’s very accurate. It’s by somebody called Crane.')
  const said = g.quarters.told
  if (g.finale) {
    say('mother', mother(g))
    say('seven', g.finale === 'shift' ? 'IX-7 still takes a chair to the gate window on Sundays. It brings two cups. One has two sugars in it.' : g.finale === 'volunteer2' ? 'Imogen Xu sat outside the gate until IX-7’s shift was over. It had her chair. She’d told it which arm wobbles.' : 'Imogen Xu comes aboard on Sundays. She and IX-7 do the crossword. They get the same ones wrong.')
  }
  if (said.captain === 'tell') say('captain', 'Captain Fenn came off the tablets in the spring. He’s got a boat. He sits off the gate in it and counts them all through.')
  if (said.captain === 'keep') say('captain', 'Captain Fenn never does find out. IX-7 still does his tablets. It’s counted them twice every month since.')
  if (said.captain === 'adair') say('captain', 'Fenn and Adair have a table at the back of the café on Haven. Nobody’s ever heard either of them say anything.')
  if (said.forty === 'names') say('forty', 'They’ve put a second wall up at Palisade, next to the first. It’s got the same names on it.')
  if (said.four === 'us') say('four', g.finale === 'shift' ? 'Four of them came to locker nineteen to see where you’d written their names. They wanted to know why it said that you were late.' : 'There are four more names in locker nineteen, in your handwriting. Somebody dusts them.')
  if (said.four === 'them') say('four', 'The Harrow claim gets settled in the end. It’s forty million, and it goes to three hundred and twelve families. Under “cause” it says what you wrote.')
  if (said.four === 'blank') say('four', 'On the Harrow file there’s still a box with nothing in it. Every year somebody writes to ask you about it.')
  if (said.valuation === 'look') say('quarters', 'AX-4 wrote to the town that was on the page. There’s a sister. She’s written back to ask what it likes to eat.')
  if (said.stowaway === 'gun') say('quarters', 'The stowaway makes corporal. She’s never found out what Vale crossed off her file, or how many times.')
  else if (said.stowaway === 'galley') say('quarters', 'The stowaway runs the galley now. The food’s still terrible. There’s a waiting list to transfer aboard.')
  if (said.amnesty === 'burn') say('quarters', 'Kesh says nine names every Palisade Day, once, quietly. You’ve started saying them too.')
  if (said.friends === 'trap') say('quarters', 'Moth still sets the table for four people who aren’t coming.')
  if (said.friends === 'food') say('quarters', 'Moth’s old crew runs a soup boat out of Echo. It’s the only one on the frontier with a gunner. She’s eighty-one.')
  if (said.eightyseven === 'find') say('quarters', 'One morning there are five loaders moving crates in the hold. Nobody knows who did the wiring. AX-4 has solder on its hands.')
  if (said.eightyseven === 'lie') say('quarters', 'Mule still asks which ship. You’ve started making up things that happen on it.')
  const loyal = c.trust.filter((n, i) => g.roster.members[i].hired && n >= 2).length
  const lost = c.trust.filter((n, i) => g.roster.members[i].hired && n <= -2).length
  if (loyal > lost) say('squad', 'The squad re-enlists. Rook says it’s the food.')
  if (lost > loyal) say('squad', 'There are empty hooks in the armoury now. They left their jackets behind, folded.')
  return { lines, from }
}
export const coda = (g: Campaign) => legacy(g).lines.join(' ')

// One Ranger speaks up at each briefing. They do not agree with each other.
const remarks: Record<string, [speaker: number, line: string]> = {
  echo: [R, 'I knew a skipper who did that trick with the distress code. Knew.'],
  line: [K, 'They call it a war grave. It was a hill. We buried people in it. The singing was better last time.'],
  relay: [X, 'I have listened to the tape forty times. In none of them does he ask to be rescued. He asks who is there. I do not have a number for that.'],
  rescue: [S, 'They’ve gone quiet to save air. Or they’ve gone quiet. Let’s find out which.'],
  prize: [V, 'So we shoot it, but gently. Has anybody told the guns?'],
  gate: [R, 'Four thousand people and one door, son. I’ve seen how that goes. I’ll get the stretchers out.'],
  voices: [K, 'You said “a message”. It is not a message. It told me about my father’s boat. I never told anyone about the boat.'],
  seal: [V, 'Somebody signed for them. I had a bit about the handwriting. It’s not funny. I’d just like to meet somebody.'],
  witness: [X, 'She has been awake for seventy years or for one hour. I have packed for both. I have not packed for when we tell her which.'],
  vault: [A, 'I stood guard outside a room like that. They said it was empty. Who checked?'],
  convoy: [R, 'You put people on boats, son, and they look at you. I’ll do the ropes. You do the looking.'],
  levy: [V, 'I’m not after being forgiven. I’d just like them to be able to stop.'],
  sanctuary: [K, 'My grandmother’s in a hill like this. I used to go and tell her my marks. It is a strange place to bring a gun.'],
  heir: [A, 'It will ask who I am. Would you know what to say?'],
  toll: [R, 'Four hundred ships a day through here, and one bloke with a kettle. I’ll bring him some milk. You can’t shoot a man if you’ve brought him milk.'],
  auction: [A, 'There will be a catalogue. Do not read it to me. Am I in it?'],
  bounty: [K, 'The notice says “wanted”. That is the wrong word. Nobody has ever wanted me. I have kept the notice.'],
  errand: [R, 'They’ve got kids in there. I can hear them being told to be quiet. Hang on. I’ve got sweets in my other jacket.'],
  ledger: [X, 'I have read the estimate. It is good work. I would like you to know that I hate it.'],
  ninth: [V, 'I’ve read page nine. It’s the only page anybody’s ever thumbed. Let’s go and see him.'],
  muster: [R, 'I’ve rung everyone in the book. I didn’t know it was that big a book.'],
  signal: [V, 'Seventy years they’ve paid to not hear something. I had a joke about my ex-husband. No. It’s gone.'],
  dawn: [S, 'If we live, I’m sleeping for a week. If we don’t, same plan.'],
  sabotage: [R, 'Big machines, live floor, no exits. Smells like home.'],
  hunt: [K, 'The contract says “remove”. It means kill. I would rather we used the word.'],
  hostage: [X, 'After two days, eighty-one in a hundred can still walk out. The figure does not say whether they are pleased to see you.'],
  lifeline: [V, 'This is the job. The rest of it’s just what happens on the way.'],
}
// The newer hands weren't here for the start of it. They've got opinions all the same.
const chorus: Record<string, [speaker: number, line: string][]> = {
  gate: [[6, 'I’ve got a charge that’d open that gate. I’ve also got one that’d shut it for good. Just so you know.'], [11, 'HOW MANY CRATES IS FOUR THOUSAND PEOPLE.']],
  voices: [[8, 'I was built to stand in front of a door like that one. I never asked what was behind it. I am asking now.'], [9, 'It’s on my frequency. It says hello, Juno. I haven’t told it I’m called Juno.']],
  convoy: [[11, 'THIS UNIT CAN CARRY NINE CHILDREN. IT HAS BEEN CHECKED.'], [10, 'I robbed a convoy once. It had a cow in it. That’s all I’ll say.']],
  toll: [[6, 'Two transmitters. I’ve brought two of everything. I had a feeling.'], [7, 'I paid that toll. It was my mother’s ring.']],
  auction: [[10, 'I’ve been to these. You put your hand up to scratch your nose and you’ve bought a village.'], [8, 'They are selling people who stand in doorways. I would like to stand in one.']],
  bounty: [[9, 'I’ve been listening to them argue about how to split you. It’s got quite personal.'], [10, 'What am I worth? No, go on. Oh. Well, that’s just rude.']],
  errand: [[11, 'THIS UNIT WILL CARRY THE BEDDING. IT WILL NOT CARRY THE NOTICE.'], [7, 'I will go where you send me. I would like you to look at me while you do it.']],
  ledger: [[9, 'The auditors count under their breath. Did you know that? It’s all primes.'], [6, 'An actuary. My mum wanted me to be an actuary.']],
  ninth: [[7, 'I have fought eleven duels. Each time I knew the other one’s name. What’s his first name?'], [8, 'I will go in front. It is not a point of principle. It is how I am shaped.']],
  muster: [[10, 'I rang some people as well. Don’t get your hopes up. They’re more the looting kind.'], [11, 'THIS UNIT HAS PUT OUT EIGHTY-SEVEN CUPS.']],
  signal: [[9, 'I can hear them. I’ve been hearing them since I was nineteen. I thought it was the radio.'], [7, 'Seventy years. I have never waited for anything for a whole afternoon.']],
  dawn: [[8, 'If somebody has to stand at the gate, I would be good at it. I would rather not. I wanted you to have both facts.'], [6, 'I’ve got one mine left. It’s a good one. I’ve been saving it for something with a ribbon on.']],
}
export const aside = (g: Campaign, id: string) => {
  const here = (chorus[id] ?? []).filter(([who]) => g.roster.members[who].hired)
  return here.length ? here[g.roster.slots.includes(here.at(-1)![0]) ? here.length - 1 : 0] : undefined
}
// Routine jobs have no script, so the squad talks about you instead.
const gossip: Record<ReturnType<typeof name>, [speaker: number, line: string][]> = {
  unproven: [
    [V, 'There’s a pool on what sort of captain you are. I’m not telling you what I’ve got.'],
    [K, 'I have had five captains. You are the first to knock.'],
    [R, 'Paid work. Nobody’s crying down the radio. I’ll take it.'],
  ],
  rescuer: [
    [R, 'Brig’s full. I’ve got a pirate peeling spuds. He’s good.'],
    [X, 'Our survival rate for enemies now exceeds our survival rate for houseplants.'],
    [S, 'They’ve started waving at us. I keep reaching for my gun.'],
  ],
  reaper: [
    [S, 'The dock kids play Rangers now. Nobody wants to be the other side. Nobody wants to be us, either.'],
    [K, 'They went quiet when we docked. I used to like that sound.'],
    [X, 'I have used four dressings this month, and all of them were on us. I do not have a figure for the other side.'],
  ],
  grey: [
    [K, 'They asked me which captain you are today. I said wait for lunch.'],
    [V, 'Half of them want your autograph and half of them want your address.'],
    [A, 'I keep two lists of what you have done. They are the same length. Which one is today?'],
  ],
}
// Newer hands get a word in once they’ve signed.
const chatter: Record<number, string[]> = {
  6: ['If I tell you to run, don’t ask me which way. It won’t matter.', 'I’ve packed two. One’s for the door. The other’s for if I’m wrong about the door.'],
  7: ['In my regiment we sang before this. It was a terrible song. I miss it.', 'They will have guns. This is sad for them. A gun is such a long way to hold a person.'],
  8: ['I have prepared some words for afterwards. I prepare them for both sides. It saves time.', 'Stand behind me if you like. Most people do, in the end.'],
  9: ['Patrol encryption’s been the same since I wrote it. I did tell them.', 'I’ve got their frequency. They’re complaining about the food. It’s very humanising.'],
  10: ['I know this lot. Well. I know their boots. We bought off the same dead man.', 'Can I say something? When we get in there, don’t trust the quiet one.'],
  11: ['WEIGHT OF SQUAD: ACCEPTABLE.', 'THIS UNIT HAS CARRIED WORSE THINGS THAN YOU.'],
}
export function remark(g: Campaign, id: string) {
  const key = id.startsWith('raid-') ? id.split('-')[1] : id.split('-')[0]
  if (Object.hasOwn(remarks, key) && !(key in g.conduct.deeds)) return remarks[key]
  const crew = Object.keys(chatter).map(Number).filter((i) => g.roster.members[i].hired)
  const talk = [...gossip[name(g.conduct)], ...crew.flatMap((i) => chatter[i].map((line) => [i, line] as [number, string]))]
  return talk[g.day % talk.length]
}

// What you did last time gets into the next briefing.
// A deed is a story decision or something you said in Quarters.
const echoes: Record<string, [deed: string, choice: string, speaker: number, line: string][]> = {
  hunt: [
    ['friends', 'trap', M, 'They used to do jobs like this, my old lot. Before I rang them. I’ll go last, if that’s all right.'],
    ['friends', 'food', M, 'Gran’s lent us the good gun. She wants it back clean.'],
  ],
  sabotage: [
    ['mine', 'defuse', D, 'You remember what I showed you with the pin? Good. Forget it. I’ll do this one.'],
    ['mine', 'space', D, 'I’d have liked my mine back for this. I’m not bringing it up. I’m only saying.'],
  ],
  prize: [
    ['stowaway', 'gun', V, 'The kid’s asked to come on this one. I’ve said no. I’m telling you before she does.'],
    ['stowaway', 'galley', V, 'The kid’s packed us all lunch. Don’t open yours. Say thank you, and don’t open it.'],
    ['stowaway', 'home', V, 'That stowaway’s mum sent socks. Eleven pairs. She’s guessed everyone’s size and she’s right.'],
  ],
  line: [
    ['echo', 'pull', V, 'Morrow’s been telling the whole dock you’re a saint. Can you make him stop?'],
    ['echo', 'squeeze', K, 'The dock is saying you let Morrow count. They want to know how far he got.'],
    ['echo', 'drift', X, 'I have logged thirty-one minutes of audio under wreckage, as instructed. The file is quite large.'],
  ],
  rescue: [
    ['relay', 'sell', X, 'Before we go in. The voice we sold knew it was being sold. I would like not to do that twice.'],
    ['relay', 'carry', X, 'Our passenger asks if there are children in the hold. I said I would tell it.'],
  ],
  gate: [
    ['relay', 'carry', X, 'Our passenger’s children are on the other side of that gate. It has asked me to describe the paint scheme of every ship.'],
    ['relay', 'sell', V, 'His kids are over there. The voice in the wall, his kids. What are we telling them?'],
  ],
  seal: [
    ['relay', 'sell', X, 'Patrol Intelligence has sent a receipt for the voice. It is itemised.'],
    ['gate', 'flowers', R, 'That convoy captain writes to me. He’s still got the flowers. They’re dead. He’s still got them.'],
    ['gate', 'tell', V, 'Somebody put a brick through that convoy captain’s window. Then somebody else swept it up.'],
  ],
  voices: [
    ['prize', 'strip', V, 'The Choir bought twelve pods off us and never said why. Shall I ask, or will you?'],
    ['gate', 'bill', X, 'The memorial fund has published its accounts. You are listed under catering.'],
  ],
  witness: [
    ['seal', 'pell', K, 'There is a photograph of the customs man in the hall. Someone has drawn a nine on it.'],
    ['voices', 'burn', S, 'I still hear it, you know. Every radio, all at once. Your name.'],
  ],
  vault: [
    ['seal', 'blackmail', V, 'Two of your admirals sent a birthday card. It isn’t your birthday.'],
    ['amnesty', 'burn', K, 'One of the nine names I told you is on the guard roster here. If you see a man with a bad moustache, please miss.'],
    ['amnesty', 'sign', K, 'The Accord has written to thank you for your signature. I kept it. It is a lovely letter.'],
    ['prize', 'eight', X, 'This Warden also has a hold. I have brought spare power cells. I counted this time.'],
  ],
  convoy: [
    ['line', 'join', K, 'Their gunners have painted eleven little boats on the hull. I do not think it is a tally. I think it is us.'],
    ['line', 'shield', S, 'I recognise one of the call signs. We gave him soup at Palisade.'],
  ],
  sanctuary: [
    ['rescue', 'home', K, 'Ishael has told them you keep your word. Some of them would kneel for that. She made me promise to say so.'],
    ['rescue', 'rook', K, 'They know about the airlock. They know about the camera. Nobody in there is going to kneel.'],
  ],
  heir: [
    ['prize', 'strip', V, 'I found out what the Choir does with sleepers. Somebody has to be in there first, to teach it how. Some of them were ours.'],
  ],
  signal: [
    ['muster', 'claim', R, 'I’m not ringing round again. I’ve lost the book.'],
    ['muster', 'everyone', X, 'Sixty-one boats. I have stopped dreaming about the other three. That is not true. I do not know why I said it.'],
    ['seal', 'blackmail', V, 'Two of your admirals run this post. They’ll have our photo up by the dartboard.'],
    ['witness', 'hers', X, 'Doctor Brandt has not slept since. She says it is the time difference.'],
  ],
  toll: [
    ['vault', 'vote', A, 'The registrar is still reading. Somebody has asked him who paid for the pen.'],
    ['convoy', 'auction', R, 'That broker’s still got the seat we sold him. He’s complaining about it to the radio.'],
    ['heir', 'spare', A, 'The lighthouse says it will be sunny at the toll booth. I have thanked it.'],
  ],
  auction: [
    ['toll', 'desk', S, 'They found the clerk’s pens. They were all still in a row.'],
    ['toll', 'sign', X, 'Mister Penn has offered to make the tea. He has asked if there is a form for it.'],
    ['relay', 'sell', X, 'Lot fourteen is listed as “voice, male, three children, one careful owner”. The careful owner is us.'],
    ['prize', 'strip', V, 'I’ve seen the catalogue. The sleepers we sold are in it. They’re under “part exchange”.'],
  ],
  bounty: [
    ['auction', 'refund', A, 'The forty people in the lunchbox have asked for a window. I have given them mine.'],
    ['tender', 'refuse', V, 'You should’ve seen the lads when you told him where to file it. Moody lot. They were nearly smiling.'],
  ],
  errand: [
    ['tender', 'wire', K, 'The recorder is running. It has a small red light. I find I am standing up straighter.'],
    ['tender', 'retain', V, 'They’ve sent us hats. With the company on. I’ve put them in the engine.'],
  ],
  ledger: [
    ['bounty', 'dead', S, 'It’s strange being dead. Everybody’s so much nicer about you.'],
    ['errand', 'bonus', R, 'I’m only here because there’s somebody in there to fetch. You and me are going to talk after.'],
    ['errand', 'hold', R, 'Mrs Achterberg’s darned my socks. I didn’t ask. She just looked at them.'],
    ['gate', 'bill', X, 'You were paid five hundred to be quiet about the three hundred and twelve. I mention it because we are about to meet the person who counted them.'],
  ],
  ninth: [
    ['bounty', 'dead', K, 'As far as he knows, we died on Tuesday. I would like to be the one who knocks.'],
    ['ledger', 'names', X, 'The actuary has asked me to give the Comptroller a list. It is three hundred and twelve names. I have it by heart.'],
    ['ledger', 'dock', X, 'There was not a great deal left of the actuary. I have signed for it.'],
    ['tender', 'retain', K, 'He still thinks we work for him. It would be rude to correct him before we are inside.'],
  ],
  muster: [
    ['rescue', 'home', R, 'I rang her as well. Ishael. She picked up on the first ring. I’ve got nothing else to say about it.'],
    ['ninth', 'fittings', S, 'I keep thinking about that steward. I keep thinking he’s laid a place for us.'],
    ['comptroller', 'erase', X, 'I looked in the cabinet after you had finished. There was one page left in the tray. It said “Good morning”.'],
    ['comptroller', 'chair', S, 'He rang from the chair last night. He didn’t want anything. He just wanted to know if we were there.'],
    ['comptroller', 'renew', V, 'You shook his hand. I was stood behind you, and I had a clear shot, and you shook his hand.'],
    ['comptroller', 'court', V, 'Tolliver’s barrister has sent us a bill for the towels.'],
  ],
  dawn: [
    ['quiet', 'song', X, 'I have prepared verse ten.'],
    ['quiet', 'thank', R, 'You said my name last night like you were putting it somewhere safe. Right. Let’s go and make you a liar.'],
    ['quiet', 'bed', V, 'Nobody slept. We just lay there being quiet for you.'],
    ['echo', 'pull', R, 'Morrow’s stayed on. One gun, no licence, drunk. I never said I was sorry he lived. I’m still not saying it.'],
    ['echo', 'drift', X, 'There is an old pod signal on this channel. It has been eleven minutes from running out for some time.'],
  ],
  hostage: [
    ['rescue', 'home', R, 'Two days of questions, and they’re good questions. I know who taught them that. So do you.'],
  ],
}
export const recall = (g: Campaign, id: string) => {
  const key = id.startsWith('raid-') ? id.split('-')[1] : id
  return (echoes[key] ?? []).find(([deed, choice]) => (g.conduct.deeds[deed] ?? g.quarters.told[deed]) === choice)?.slice(2) as [number, string] | undefined
}

const kneelers: [speaker: number, text: string, line: string][] = [
  [K, 'The deck’s gone quiet. Whoever’s left is kneeling with their fingers laced, and nobody back home is expecting them.', 'They always look younger without the helmets. Yours do too.'],
  [V, 'They’ve already taken their boots off. Somebody’s told them about you.', 'One of them keeps saying sorry to me. I shot him.'],
  [S, 'The guns are in a neat pile, magazines out. One of them has asked, very politely, if this will take long.', 'I’ve been on that floor. You count the rivets. There were ninety-one.'],
  [R, 'They’re kneeling in a row by height, like a school photograph. The tall one’s crying and the short one’s telling him to pack it in.', 'They had us cold on that stair. They’d not be stood here asking.'],
]
// The words on the page depend on what you have already done.
export function reckoning(g: Campaign, key = g.conduct.open): Reckoning {
  const matter = reckonings[key]
  if (key === 'muster' && !friends(g).length)
    return {
      ...matter,
      text: 'The roads are full of lifeboats. One of them’s off the tug that came. The rest are Concession crews on a day rate, and their contracts ended when their ships did. There’s about an hour of air out there, and it isn’t evenly spread.',
      line: 'I rang ninety-four people. One of them picked up. Go and get her first.',
      options: matter.options.map((o) => o.id === 'everyone'
        ? { ...o, after: 'You get sixty-one boats. You don’t get sixty-four. The tug’s skipper spends the whole trip sharing a blanket with the man who sank her.' }
        : o.id === 'ours'
          ? { ...o, label: 'The tug first', detail: 'She came. Nobody else did.', after: 'You get her. She’s sitting on the hatch with her bag packed. By the time you go back for the rest, it’s mostly quiet. Rook writes down the numbers of the boats.' }
          : o),
    }
  if (key === 'sanctuary' && g.conduct.deeds.rescue === 'rook')
    return { ...matter, text: 'The renegades who held the grove were conscripts. Their officers told them that the crystals eat the dead. The ones you met were the rearguard. Nineteen more are shut in the lower grove, out of bullets. They won’t come out. They’ve heard what your airlock’s for.' }
  if (key === 'prisoners') {
    const [speaker, text, line] = kneelers[(g.conduct.prisoners + g.conduct.executions + g.day) % kneelers.length]
    const heads = Math.max(1, g.conduct.captives)
    return { ...matter, speaker, text, line, options: matter.options.map((o) => ({ ...o, ...(o.credits ? { credits: o.credits * heads } : {}) })) }
  }
  if (key === 'hostage' && g.conduct.deeds.rescue === 'home')
    return { ...matter, speaker: R, line: 'I’m not going to say it. I want you to know I’m not saying it.',
      text: matter.text + ' And the navigator knew the voice asking the questions. Commander Ishael. You gave her a shuttle.' }
  return matter
}
