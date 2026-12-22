import type { Campaign } from './campaign.ts'
import type { Tactical } from './tactics.ts'

// The charter has two pages that matter. Page one is search and rescue. Page
// nine lets a captain settle with whoever made the rescue necessary. Every
// hard call is written down on one side or the other, and the squad reads it.
type Effect = {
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
  deeds: {} as Record<string, string>,
  trust: [0, 0, 0, 0, 0, 0],
})
export type Conduct = ReturnType<typeof newConduct>
export const limit = 3
export const notorious = 4
export function validConduct(c: Conduct) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0
  return (
    !!c && [c.mercy, c.dread, c.prisoners, c.executions].every(nat) &&
    (c.open === '' || Object.hasOwn(reckonings, c.open)) &&
    !!c.deeds && typeof c.deeds === 'object' && !Array.isArray(c.deeds) &&
    Object.values(c.deeds).every((v) => typeof v === 'string') &&
    Array.isArray(c.trust) && c.trust.length === 6 &&
    c.trust.every((n) => Number.isInteger(n) && Math.abs(n) <= limit)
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
  reaper: ['Page Nine', 'Word is you don’t. Enemies lose 10 aim and strikes pay 25% more. Nobody surrenders to you.'],
  grey: ['Both Pages', 'They don’t know which Vanguard will turn up. Enemies lose 5 aim.'],
} as const
export const dismay = (c: Conduct) => ({ unproven: 0, rescuer: 0, reaper: 10, grey: 5 })[name(c)]
// The share of health at which a cut-off enemy throws down their weapon.
export const nerve = (c: Conduct) => ({ unproven: 0.5, rescuer: 0.75, reaper: 0, grey: 0.5 })[name(c)]
export const bounty = (c: Conduct, kind: 'rescue' | 'strike') =>
  (kind === 'rescue' ? name(c) === 'rescuer' : name(c) === 'reaper') ? 1.25 : 1
export const bonds = ['Won’t meet your eye', 'Has doubts', 'Uneasy', 'Follows orders', 'Listens', 'Trusts you', 'Would walk into fire']
export const bond = (n: number) => bonds[n + limit]
export const steadiness = (n: number) => n * 3

export function brace(g: Campaign, t: Tactical) {
  t.dismay = dismay(g.conduct)
  t.nerve = nerve(g.conduct)
  for (const u of t.units) if (!u.hostile) u.accuracy += steadiness(g.conduct.trust[u.id])
}

const V = 0, K = 1, X = 2, R = 3, S = 4, A = 5
export const reckonings: Record<string, Reckoning> = {
  echo: {
    heading: 'Man overboard',
    text: 'There’s one lifepod off the raider. Dace Morrow, skipper, forty minutes of air. He swears he never touched the convoy. He found the beacon, and he used it as bait, because bait pays.',
    speaker: R, line: 'Forty minutes. Took me longer than that to bury my brother. Your call, Captain.',
    options: [
      { id: 'pull', label: 'Bring him aboard', detail: 'It’s what the charter says.', mercy: 2, trust: [[X, 1], [S, 1], [R, -1]],
        after: 'Morrow weeps on the hangar floor, then asks what’s for dinner. He owes you a life and he knows it.' },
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
      { id: 'shield', label: 'Put Vanguard in the way', detail: 'She can shoot through you if she likes.', mercy: 2, hull: -10, standing: [0, -1], trust: [[S, 1], [K, 1]],
        after: 'She fires once, wide, to make a point. Then the boats come in. Some of the raiders are fifteen.' },
      { id: 'leave', label: 'Turn the ship around', detail: 'What you don’t see won’t be in the log.', dread: 1, standing: [0, 1], trust: [[S, -1]],
        after: 'You feel it through the deck plates, eleven small knocks. Mess hall is quiet that night.' },
      { id: 'join', label: 'Give her a hand', detail: 'The Patrol pays for hulls. A boat has a hull.', dread: 3, credits: 440, standing: [0, 1], trust: [[A, 1], [S, -2], [V, -1]],
        after: 'Forty credits a boat. The clerk counts them out twice, and he doesn’t look up either time.' },
    ],
  },
  relay: {
    heading: 'The thing in the wall',
    text: 'The relay’s core is still talking. It has the captain’s voice, and his kids’ names, and it wants to know if you’re going to switch it off. Patrol Intelligence will pay for it, sealed, no questions.',
    speaker: X, line: 'It is not a recording. It asked me if I was frightened too.',
    options: [
      { id: 'carry', label: 'Take it with us', detail: 'If it knows his kids’ names, it’s a passenger.', mercy: 2, standing: [2, 1], trust: [[X, 2], [R, -1]],
        after: 'You bolt it down in the sickbay. At night it tells IX-7 about a house by a lake.' },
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
      { id: 'home', label: 'Send her home', detail: 'The war’s over. Somebody has to act like it.', mercy: 2, standing: [1, 1], trust: [[K, 1], [S, 1], [R, -2]],
        after: 'Rook doesn’t say a word. He takes his tray to another table, and he keeps taking it there.' },
      { id: 'rook', label: 'Give Rook ten minutes', detail: 'The airlock camera has been faulty all week.', dread: 3, standing: [1, -1], trust: [[R, 2], [X, -1], [K, -2]],
        after: 'It takes him four. He washes his hands for a lot longer. The kid asks where the lady went.' },
    ],
  },
  prize: {
    heading: 'Twelve in the hold',
    text: 'The Warden’s hold has twelve survey crew in cold sleep. Four pods are failing, and there’s power for eight. The ship’s reactor could run all of them, but then there’s no salvage and the hull’s scrap.',
    speaker: V, line: 'I can do the sum. I just don’t want to be the one who says it.',
    options: [
      { id: 'all', label: 'Burn the reactor. Wake all twelve', detail: 'Lose your salvage money.', mercy: 2, credits: -300, trust: [[X, 1], [V, 1]],
        after: 'Twelve people throw up on your deck and thank you for it. The salvage crew bills you for the smell.' },
      { id: 'eight', label: 'Save eight', detail: 'Pick them by the manifest. Pilots first.', dread: 1, trust: [[A, 1], [X, -1]],
        after: 'You read four names out loud so that somebody has. One of the eight was married to one of the four.' },
      { id: 'strip', label: 'Sell the pods as they stand', detail: 'The Choir pays well for sleepers. Don’t ask why.', dread: 4, credits: 700, standing: [2, 1], trust: [[V, -2], [X, -2], [S, -1]],
        after: 'The buyer sends a clean white shuttle with no windows. Vale asks for a transfer. There’s nowhere to transfer to.' },
    ],
  },
  voices: {
    heading: 'Somebody’s mother',
    text: 'The archivist knows your childhood because it copied somebody who knew you. She’s in there. She asks whether you’re eating properly. It also has the gate codes, and it will trade them for being left alone.',
    speaker: S, line: 'My people would sing to her. Yours would file her. What do you do, Captain?',
    options: [
      { id: 'listen', label: 'Leave her running', detail: 'Take the codes it offers, and go.', mercy: 2, standing: [2, 1], trust: [[S, 1], [X, 1]],
        after: 'You stay longer than you meant to. On the way out she tells you to wear a scarf.' },
      { id: 'burn', label: 'Copy the codes and burn the spire', detail: 'Nobody gets to use her voice again.', dread: 2, credits: 250, trust: [[A, 1], [S, -1]],
        after: 'The spire goes up like paper. For a second every radio on the ship says your name.' },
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
        after: 'He offers you money, then his watch, then nothing. The proof dies with him. It felt better beforehand.' },
    ],
  },
  witness: {
    heading: 'Seventy years late',
    text: 'The engineer, Oona Brandt, built the first gate and then climbed into it. She wants to talk to the raiders you took off the wreck, because one of them is her great-grandson. He shot two of her crew.',
    speaker: X, line: 'She has asked me for his blood type. I do not think it is for a transfusion.',
    options: [
      { id: 'meet', label: 'Let them talk', detail: 'You keep the gun on your side of the table.', mercy: 2, trust: [[X, 1], [S, 1]],
        after: 'Four hours. He comes out holding a photograph of a farm. He tells you where the raiders refuel.' },
      { id: 'jail', label: 'Lock him up and tell her he’s dead', detail: 'She needs to work, not grieve.', dread: 1, credits: 200, trust: [[A, 1], [X, -1]],
        after: 'She nods and goes back to her drawings. It’s good work. The lines only shake a little.' },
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
        after: 'You sleep in the gun gallery for the rest of the campaign. The boy leaves a drawing of the ship on your bunk. It has too many guns.' },
      { id: 'boy', label: 'Take the boy', detail: 'A copy is a copy.', trust: [[X, -1], [A, -1], [R, 1]],
        after: 'She doesn’t scream. She sits down on the dock and turns the screen so it can see the ships go.' },
      { id: 'auction', label: 'Sell the seat', detail: 'There’s a grain broker who’ll pay six hundred.', dread: 3, credits: 600, trust: [[R, -2], [S, -1], [V, -1]],
        after: 'The broker complains about the legroom. All the way out. Rook has to be walked round the deck.' },
    ],
  },
  sanctuary: {
    heading: 'Renegades',
    text: 'The renegades who held the grove were conscripts. Their officers told them that the crystals eat the dead. There are nineteen left, on their knees, and the Accord’s law for this is an old one.',
    speaker: K, line: 'I knelt like that once. The officer had a cold. He sneezed, and I ran.',
    options: [
      { id: 'turn', label: 'Let them hear the crystals', detail: 'Some of their own dead are in there.', mercy: 2, trust: [[K, 2], [S, 1]],
        after: 'One by one they stop being soldiers. An old sergeant finds his wife, and he won’t be moved.' },
      { id: 'accord', label: 'Hand them to the Accord', detail: 'Their law, their hands.', dread: 1, standing: [1, 1], trust: [[K, -1]],
        after: 'The Accord thanks you for your respect. The singing goes on until dawn, and it’s one voice shorter each time.' },
      { id: 'nine', label: 'Page nine', detail: 'They were going to burn thousands.', dread: 3, trust: [[A, 1], [K, -2], [S, -2]],
        after: 'It’s quick. Afterwards the grove won’t sing. The technicians say it’s a fault. Kesh says it isn’t.' },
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
    text: 'Your own side has been jamming the distress call for six years. The post’s duty log has every message the twelve ever sent. The operators are Patrol kids on their first posting, and they stopped listening in week two.',
    speaker: V, line: 'I was that kid. Different post. I turned mine down too.',
    options: [
      { id: 'hear', label: 'Make them listen to all of it', detail: 'Six years. Start at the beginning.', mercy: 1, trust: [[V, 2]],
        after: 'They last eleven hours. Then one of them picks up the handset and says, sorry, sorry, we’re here, go ahead.' },
      { id: 'cover', label: 'Seal the log and bill the Patrol', detail: 'Silence is worth something. Ask anyone here.', dread: 2, credits: 600, standing: [0, 1], trust: [[V, -2]],
        after: 'It’s a very clean transaction. The kids get medals so they won’t talk. Vale throws a chair.' },
      { id: 'court', label: 'Arrest the commander', detail: 'He signed the order. He can carry it.', mercy: 1, standing: [0, -1], trust: [[R, 1], [V, 1]],
        after: 'He’s a tired man with a photo of his dog. He says he thought it would stop on its own. Everyone always does.' },
    ],
  },
  prisoners: {
    heading: 'Hands where we can see them',
    text: 'The deck’s gone quiet. You have prisoners kneeling in a row with their fingers laced, and nobody back home is expecting them.',
    speaker: K, line: 'They always look younger without the helmets. Yours do too.',
    options: [
      { id: 'brig', label: 'Feed them and take them in', detail: 'Charter rates. It’s not much.', mercy: 1, credits: 60, trust: [[X, 1]],
        after: 'The brig smells of soup for a week. One of them fixes the galley extractor and won’t say why.' },
      { id: 'strip', label: 'Take everything and put them off', detail: 'Boots, badges, teeth if they’re gold.', dread: 1, credits: 180, trust: [[A, 1]],
        after: 'They’ll be picked up in a day or two. Probably. You keep the boots.' },
      { id: 'wall', label: 'No prisoners', detail: 'Page nine. Make sure they hear about it.', dread: 2, trust: [[R, 1], [X, -1], [S, -1]],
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
        after: 'He weighs them like fish. Eight credits a head. Rook finds out, because Rook always finds out.' },
    ],
  },
  sabotage: {
    heading: 'The night shift',
    text: 'The foundry’s down, but the legion had station people working the line, and they weren’t all forced to. The militia has a list of nineteen names and a length of cable.',
    speaker: S, line: 'My mother smuggled for both sides. She’d be on that list. Twice.',
    options: [
      { id: 'escort', label: 'Walk them out', detail: 'Through the crowd, weapons up.', mercy: 1, morale: -3, trust: [[S, 2]],
        after: 'Someone throws a bolt and it opens Vale’s cheek. Nobody shoots. It’s the hardest thing you do all month.' },
      { id: 'list', label: 'It’s their station', detail: 'You came for the foundry. The foundry’s done.', dread: 1, credits: 150, trust: [[S, -2], [A, 1]],
        after: 'The militia chips in for a bonus. You don’t look back at the gantry on the way out. Sira does.' },
    ],
  },
  hostage: {
    heading: 'What the navigator said',
    text: 'Your navigator held out for two days, and then talked. Four people at a listening station died because of it. The navigator has worked that out. They’re asking you if the families need to know.',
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
      { id: 'back', label: 'Go back in', detail: 'You’ll take hull damage. Page one doesn’t say “most of them”.', mercy: 2, hull: -8, trust: [[X, 1], [V, 1], [S, 1]],
        after: 'You cut through three decks for a nineteen-year-old with a spanner. She hits Rook with it before she sees the badge.' },
      { id: 'gone', label: 'Take the money', detail: 'It could be the pipes.', dread: 2, credits: 260, trust: [[X, -2], [S, -1]],
        after: 'It could be. The engineer stops talking to anybody. You find out later that she’d learned the code. It wasn’t the pipes.' },
    ],
  },
}


// Contracts repeat, so each asks its question once. Prisoners can come up any time.
export function raise(g: Campaign, mission: string, captives: number) {
  const key = mission.startsWith('raid-') ? mission.split('-')[1] : mission.startsWith('lifeline-') ? 'lifeline' : mission
  if (reckonings[key] && key !== 'prisoners' && !(key in g.conduct.deeds)) g.conduct.open = key
  else if (captives) g.conduct.open = 'prisoners'
}
export function settle(g: Campaign, choice: string) {
  const c = g.conduct, matter = reckonings[c.open]
  const option = matter?.options.find((o) => o.id === choice)
  if (!option) return
  c.deeds[c.open] = option.id
  c.open = ''
  c.mercy += option.mercy ?? 0
  c.dread += option.dread ?? 0
  g.credits = Math.max(0, g.credits + (option.credits ?? 0))
  g.hull = Math.max(1, g.hull + (option.hull ?? 0))
  g.command.morale = Math.max(0, Math.min(100, g.command.morale + (option.morale ?? 0)))
  if (option.standing) {
    const [side, change] = option.standing
    g.frontier.standing[side] = Math.max(-3, Math.min(5, g.frontier.standing[side] + change))
  }
  for (const [id, change] of option.trust ?? []) sway(c, id, change)
  g.log.unshift('Day ' + g.day + '  /  ' + matter.heading + '. ' + option.label + '.')
  return option
}
function sway(c: Conduct, id: number, change: number) {
  c.trust[id] = Math.max(-limit, Math.min(limit, c.trust[id] + change))
}
// What the squad did on the deck counts as much as what the captain signs.
export function account(g: Campaign, t: Tactical) {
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
  return [
    ...(t.taken ? ['Prisoners taken · ' + t.taken + ' · +' + t.taken * ransom + ' CR'] : []),
    ...(t.executed ? ['Prisoners shot · ' + t.executed] : []),
  ]
}
export const ransom = 40

export function coda(g: Campaign) {
  const c = g.conduct, d = c.deeds
  const lines = [{
    unproven: 'The charter board files your report under miscellaneous.',
    rescuer: 'They paint a white number one on Vanguard’s bow, crooked, by hand. Nobody admits to it. Nobody paints over it.',
    reaper: 'The gate towns keep their shutters down when Vanguard docks. There has been no trouble on the roads since. There is not much of anything.',
    grey: 'Half the frontier wants to buy you a drink. The other half wants to know which half you think they are.',
  }[name(c)]]
  if (d.echo === 'pull') lines.push('Dace Morrow runs a lifeboat station off Echo Drift. He is terrible at it. He has saved sixty-one people.')
  if (d.echo === 'drift') lines.push('Every so often the array still picks up a pod that isn’t there. IX-7 always answers it.')
  if (d.rescue === 'rook') lines.push('The kid from the survey ship turns up when she’s grown, looking for Rook. He lets her in.')
  if (d.relay === 'carry') lines.push('The voice from Relay Seven meets its own children at the dock. They are older than it is.')
  const loyal = c.trust.filter((n, i) => g.roster.members[i].hired && n >= 2).length
  const lost = c.trust.filter((n, i) => g.roster.members[i].hired && n <= -2).length
  if (loyal > lost) lines.push('The squad re-enlists. Rook says it’s the food.')
  if (lost > loyal) lines.push('There are empty hooks in the armoury now. They left their jackets behind, folded.')
  return lines.join(' ')
}

// One Ranger speaks up at each briefing. They do not agree with each other.
const remarks: Record<string, [speaker: number, line: string]> = {
  echo: [R, 'I knew a skipper who did that trick with the distress code. Knew.'],
  line: [K, 'Palisade. I was on the other side of it last time. The view was better.'],
  relay: [X, 'I have listened to the tape forty times. He is not asking to be rescued. He is asking who is there.'],
  rescue: [S, 'They’ve gone quiet to save air. Or they’ve gone quiet. Let’s find out which.'],
  prize: [V, 'So we shoot it, but gently. Has anybody told the guns?'],
  gate: [R, 'Four thousand people and one door. I’ve seen how that goes. Let’s be quick.'],
  voices: [K, 'It told me about my father’s boat. I never told anyone about the boat.'],
  seal: [V, 'Somebody signed for them. I’d like to meet somebody.'],
  witness: [X, 'She has been awake for seventy years or for one hour. I have packed for both.'],
  vault: [A, 'I stood guard outside a room like that. They told me it was empty.'],
  convoy: [R, 'You put people on boats, and they look at you. Don’t look back, that’s my advice.'],
  sanctuary: [K, 'They’re scared of a rock. I’d laugh, but I was scared of you lot once.'],
  heir: [A, 'If it asks who I am, do not tell it. I would like to be the first to know.'],
  signal: [V, 'Six years on that post, and nobody picked up. How do you eat your dinner?'],
  dawn: [S, 'If we live, I’m sleeping for a week. If we don’t, same plan.'],
  sabotage: [R, 'Big machines, live floor, no exits. Smells like home.'],
  hunt: [K, 'You want it clean, or do you want it noticed?'],
  hostage: [X, 'Two days. Please be aware that they may not be pleased to see us.'],
  lifeline: [V, 'This is the job. The rest of it’s just what happens on the way.'],
}
export function remark(id: string) {
  const key = id.startsWith('raid-') ? id.split('-')[1] : id.split('-')[0]
  return remarks[key]
}
