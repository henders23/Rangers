import type { Campaign, Mission } from './campaign.ts'
import { apply, coda, legacy, name, type Effect } from './conduct.ts'
import { profiles } from './roster.ts'
import { factions, reputation } from './frontier.ts'

export const shared = 'The convoy is home. All fleets share the gate.'
export const restricted = 'The convoy is home. The patrol holds the gate.'
export const chapters = ['Four Thousand', 'Eleven Million', 'Lot Sixty', 'Three Hundred and Twelve', 'Twelve']
export const length = 15
export const numerals = ['I', 'II', 'III', 'IV', 'V']
export const actNumber = (n: number) => Math.ceil(n / 3)
export const actLabel = (n: number) =>
  'Act ' + numerals[actNumber(n) - 1] + ' / ' + chapters[actNumber(n) - 1]
export const continuation: Mission[] = [
  {
    id: 'voices',
    title: 'A Voice in Glass',
    story: 4,
    port: 3,
    location: 'Resonance Hall',
    enemies: [],
    reward: 800,
    briefing:
      'With the crossing open, something at Choir Spire has sent you a present. It’s the sound of a kitchen. There’s a pan on, and a woman singing with her back to you, and she’s got the words wrong. You know the kitchen. The ferry’s coming over the hill. It’s supposed to be the harbour. You only ever knew one person who sang it like that. She’s been dead for twenty-one years. Clear the machine legion and find out who’s got her.',
    report:
      'It isn’t a recording. Every time somebody goes through a gate, the gate keeps a copy, and the copy goes on thinking. Your mother went through twice. The oldest one in there is an engineer who set out for a night shift seventy years ago. She’s still working. She’d like to know when she’s on her break.',
  },
  {
    id: 'seal',
    title: 'Orders Under Seal',
    story: 4,
    port: 2,
    location: 'Customs cordon',
    enemies: ['alien', 'raider'],
    reward: 800,
    briefing:
      'Your Patrol key opens a customs channel that it really shouldn’t. Two ships are running the Driftwatch blockade with recordings of the missing pilots, and somebody in uniform signed them through. Stop them before the evidence goes out of an airlock. A Patrol frigate is waiting.',
    report:
      'The manifests list every passenger twice, once in a cabin and once inside the gate. They’ve been copying people for years, and stamping the paperwork. You tell yourself you’re not looking for a name, and then you find it. Your mother, ward nurse, died in the third year of the war. Under “status” it says “in use”.',
  },
  {
    id: 'witness',
    title: 'The Last Witness',
    story: 5,
    port: 2,
    location: 'Pioneer wreck',
    enemies: [],
    reward: 900,
    briefing:
      'The Pioneer left on a one-hour crossing seventy years ago. It came out this morning, when you turned the key. The engineer aboard is alive, she thinks it’s lunchtime, and there are raiders in the corridors. Reach the gold marker, pick her up and bring her back to the green airlock.',
    report:
      '“I’m the relief,” she says. “Am I late?” Oona Brandt built the first gate. It’s a door. Somebody has to sit in it, awake, and hold it. The copies only do the steering. Twelve people took the first night, and a night’s all it is, so long as you’re relieved. If you’re not, it stays that night.|She was on her way to swap with them when a very nice young man called Tolliver asked her to sign for a short delay. They’d all be dead by now. She works that out in front of you, and then she asks for a chair.|The stone came off a hill at Palisade. Some Veyri used to sing at it. The original orders are in a Warden that guards the copies.',
  },
  {
    id: 'vault',
    title: 'A Thousand Names',
    story: 6,
    port: 3,
    location: 'The memory vault',
    enemies: ['machine'],
    capture: true,
    reward: 1050,
    briefing:
      'There’s a Warden sitting on the memory vault with the only record of who agreed to any of this. Take it whole. Kill its guns and shields, then seize the bridge. If it burns, so does every name in it.',
    report:
      'Twelve people volunteered. There are eleven million in there. Nobody asked the rest, and they’ve been doing the sums for every crossing since, day and night, for nothing.|Your mother’s on navigation. {her} Now somebody has sent an order to switch the whole lot of them off. You can’t reach the source alone, so choose who you’re going to owe. Your ally sends a frigate and gives +2 standing.',
  },
  {
    id: 'convoy',
    title: 'The Long Way Home',
    story: 7,
    port: 2,
    location: 'Driftwatch roads',
    enemies: ['raider', 'alien'],
    reward: 900,
    briefing:
      'The Patrol is evacuating Driftwatch, badly. There’s an interdiction line across the road and transports queuing behind it with their engines off to save fuel. Break the line. There’s a rumour that some of the passengers are only files, and that they’ve bought tickets.',
    report:
      'Every berth is full, and some have three in them. The files have been given a shelf, with a blanket over it. Your escorts have traced the shutdown order. It was sent from a toll booth.',
  },
  {
    id: 'sanctuary',
    title: 'A Place to Wake',
    story: 7,
    port: 4,
    location: 'The nursery',
    enemies: [],
    reward: 900,
    briefing:
      'The Veyri Accord has a dormant crystal grove that could hold all of them. Eleven million. Renegades have moved in with cutting charges, because somebody told them it eats the dead. Drive them out before the shutdown order reaches the grove.',
    report:
      'The crystals wake up a few thousand at a time. It sounds like a station concourse. The Veyri with you have taken their boots off. It’s the same stone as the gate, they say. It was always for this. One of the voices is singing a navigation sequence, over and over. It leads to a toll booth, which is where the shutdown order was sent from.',
  },
  {
    id: 'heir',
    title: 'The Unwritten Heir',
    story: 7,
    port: 5,
    location: 'Vault cradle',
    enemies: ['machine'],
    capture: true,
    reward: 900,
    briefing:
      'The Machine Choir will carry the copies in a new kind of Warden, one that asks first. The prototype still takes orders from the old network, and somebody has just told it that you’re a trespasser. Capture it. Don’t break it, there’s going to be people in there.',
    report:
      'It takes on its first passengers one at a time, and asks each of them if that hurt. They vote in a dead surveyor as captain. She asks the Choir how it knew the way to put a person into a machine, and the Choir says that it’s had practice. It won’t say any more. Before breakfast she’s traced the shutdown order to a toll booth.',
  },
  {
    id: 'toll',
    title: 'The Toll House',
    story: 8,
    port: 4,
    location: 'Toll House Four',
    enemies: [],
    plan: 'toll',
    reward: 1000,
    briefing:
      'The order to switch off eleven million people came from a toll booth. It’s got a barrier, a complaints box and two transmitters the size of a church. The guards are on contract, and none of them has ever asked what the second transmitter’s for. Cut the gold relay on the floor, climb the cyan stairs and cut the one upstairs. Then live through it.',
    report:
      'The order had a purchase number on it. A company called the Crossing Concession has leased every gate on the frontier for seventy years. Eleven million staff, no payroll. The lease runs until the first shift’s relieved. Brack laughs. They’d be a hundred by now.|You gave somebody else the key, so the Concession’s closing the books. A Comptroller Tolliver rings to say how sorry he is about the damage. He’d like to talk about your rates.',
  },
  {
    id: 'auction',
    title: 'Fair Market Value',
    story: 9,
    port: 2,
    location: 'Bonded anchorage',
    enemies: ['escort', 'raider', 'raider'],
    reward: 1150,
    briefing:
      'If it can’t switch them off, the Concession will sell them. Eleven million minds, in lots, as labour. You’ve got the originals. It kept a second set. It’s a company, it’s got a second set of everything. The sale’s today, off Driftwatch, with canapés. A Patrol frigate is guarding it on a private contract, next to a pair of Corsairs on the same contract, and they’ve been told not to talk to each other. Stop the sale. Try not to hit the stock.',
    report:
      'Lots one to eight are off the block. They keep asking where they are. The rest of the racks are under guard, and nobody’s buying today. The catalogue’s still on the rostrum. Lot thirty-one is your mother, reserve price eleven credits.|Lot sixty is a guard unit, AX pattern, and next to it somebody’s pencilled in a man’s name, and his age, and the town he was from. They’re all like that. The medics, the loaders, the Wardens. Nobody ever built a mind. They ran them off from people who’d bought a ticket.|Then Tolliver rings. He isn’t angry. He’s read your file, and he’d like an answer by close of business.',
  },
  {
    id: 'bounty',
    title: 'Price on the Bridge',
    story: 10,
    port: 2,
    location: 'Wreckers’ Reach',
    enemies: ['raider', 'raider'],
    reward: 1000,
    briefing:
      'You said no, so you’ve been written down as a liability. There’s a price on Kestrel 9 and a separate one on everybody aboard. Grist is worth more than you are. Two of the better hunters have been sitting in the wreckage off Driftwatch since Tuesday with their lights off. Go and find them first.',
    report:
      'The first hunter still had the contract on her desk, with a photograph of your bridge taken from inside it. On the back somebody has written an address on Vela where the Concession does its sums. The handwriting is neat, and very frightened.',
  },
  {
    id: 'errand',
    title: 'Notice to Quit',
    story: 10,
    port: 0,
    location: 'The liner Marigold',
    enemies: [],
    reward: 1000,
    briefing:
      'Your first job on the retainer. The Marigold’s a dead liner in Haven’s breaking yard. Three hundred people live in her, and the Concession owns her by Friday. They’ve got a barricade, some stolen rifles and a rota. You don’t have to shoot anybody. Get to the gold panel, post the notice and turn the power off.',
    report:
      'They come out with their bedding on their backs. One of them used to be a Concession clerk. She doesn’t spit at you. She gives you an address on Vela where they do the sums, and she says you’ll want to see what you’re working for.',
  },
  {
    id: 'ledger',
    title: 'Small Print',
    story: 11,
    port: 1,
    location: 'The counting house',
    enemies: [],
    reward: 1100,
    briefing:
      '{turn} Somebody in the counting house worked out how many people would die at the Meridian Gate, and wrote it down a week before it happened. The name on the sum is Wren Adair, actuary. The Concession’s auditors are machines, and they’re due to close Adair’s account tonight. Get in, get the actuary to the green airlock, get out.',
    report:
      'Adair’s got it all in a folder. On time, the convoy paid nine million. Late, it paid forty. So the Concession bought a raider, and a blockade, and a fortnight. Everything you’ve called bad luck since Echo Drift has got a receipt.|There were three hundred and eight berths behind the door that Captain Fenn shut. He’s thought it was his idea ever since. But three hundred and twelve people died there, and Adair can’t find the other four. Tolliver’s yacht leaves Choir Spire on Thursday.',
  },
  {
    id: 'ninth',
    title: 'Page Nine',
    story: 12,
    port: 3,
    location: 'The yacht Perpetuity',
    enemies: ['machine', 'alien'],
    plan: 'ninth',
    reward: 1400,
    briefing:
      'Page nine of the charter is four lines long. It says you can settle with whoever made the rescue necessary. The Comptroller is aboard the Perpetuity with a Warden and a Veyri mercenary either side of it. Break the escort. Then take four Rangers across, get upstairs and through the bodyguard with the gold star before the launch leaves.',
    report:
      'He’s in his office with the door open and his coat on. There’s a press in the cabinet behind him, still warm. He’s the fourth. When he dies they run off another, from a morning they’ve kept on ice for seventy years. It costs as much as a frigate, so they only do it for him, and for the people who bring him his supper.|He doesn’t remember doing it, so he’s had to read it in the file. “It was only going to be one day,” he says. “Miss Brandt’s ship. But the takings were very good, and it says here that I made it two.” He turns the page. He’d like to know if you’ve come about the retainer.',
  },
  {
    id: 'muster',
    title: 'Everybody We Ever Pulled Out',
    story: 13,
    port: 0,
    location: 'Haven roads',
    enemies: ['machine', 'escort', 'raider'],
    reward: 1300,
    briefing:
      'A company doesn’t stop because you’ve got the man. It has standing orders. The Concession’s guard fleet is on its way to Haven to repossess the station, the gates and you. {excuse} So Teller has put a call out on the lifeboat channel, to everybody you ever pulled out of anywhere. Let’s see who’s in.',
    report:
      'What turned up for you wasn’t a fleet. It was tugs, and a ferry, and a man who’d welded a gun to a fire tender. {face} They held. {amends}|There’s one line in Adair’s books that nobody could explain, seventy years of payments to a listening post for making noise. Grist has taken the noise away. There’s somebody underneath it.',
  },
  {
    id: 'signal',
    title: 'Dead Air',
    story: 14,
    port: 4,
    location: 'Listening post',
    enemies: [],
    reward: 1050,
    briefing:
      'There’s a voice under the static. It’s been there for seventy years, and the Concession has been paying to have it talked over. The post’s still running, with a Choir guard contract, and nobody’s told it that the money’s stopped. Clear it, and give whoever that is a channel.',
    report:
      'It’s the first shift. Twelve people sat down in that gate for one night, and it’s seventy years ago out here, and in there nobody’s ever come to end it. “Is that the relief?” they say. They’re tired. They’re not cross. They’d like to go home.|If they come home, the Concession’s lease is void, and the last of its guard fleet’s already on its way to stop you. But the copies can only steer. They can’t hold a door. That takes twelve people, awake, so somebody else would have to go in.|The one in chair seven gives her name for the log. Medic, Imogen Xu. I. X., chair seven. There’s a stencil under the rust on Grist’s back, and it says IX-7. Grist asks her to say that again, please. Then it sits down on the floor.',
  },
  {
    id: 'dawn',
    title: 'Borrowed Light',
    story: 15,
    port: 5,
    location: 'The first gate',
    enemies: ['machine', 'alien'],
    reward: 1600,
    briefing:
      'Twelve people did one shift, and it’s lasted seventy years. Hold Far Beacon until they’re through. The Concession’s last guard ships are all it’s got left, and they’ve been told that they can keep what they take. Oona Brandt’s in your hangar with her coat on and a flask. She’s been told to wait somewhere safe, and she’s told you that she’s waited. Break them with your allies, and then decide who sits down next.',
    report:
      'They come out of the light one at a time, twelve chairs, twelve shuttles. The last one down the ramp is twenty-six. He was going to marry Oona Brandt on the Saturday, and she runs the whole length of the hangar. “You’re late,” he says.|The medic from chair seven looks at Grist for a long time, and then she wipes the soot off its lens with her sleeve.|Your mother’s been on the speaker, doing the sums for the landing. There’s a hospital boat in the lane, and two liners behind her, nineteen hundred people. If the chairs are empty at midnight, the lane shuts on them. The network asks your bridge who’s next, and it’s her that breaks the silence. “Well, somebody’s got to, love,” she says. “It just can’t always be the same somebody.”',
  },
]
// Captains who were past the listening post before the Concession had a name carry on where they were.
const veteran = (g: Campaign) => !g.completed.includes('muster') && (g.completed.includes('signal') || g.completed.includes('dawn'))
export function eligible(g: Campaign, m: Mission) {
  if (m.story <= 3) return true
  if (!g.ending) return false
  if (m.story === 4) return m.id === (g.ending === restricted ? 'seal' : 'voices')
  if (m.story < 7) return true
  if (g.alliance < 0) return false
  if (m.story > 7 && m.story < 14 && veteran(g)) return false
  // Turn the Comptroller down and he sends hunters. Take his money and he sends you.
  if (m.story === 10) return m.id === (g.conduct.deeds.tender === 'refuse' ? 'bounty' : 'errand')
  return m.story !== 7 || ['convoy', 'sanctuary', 'heir'][g.alliance] === m.id
}
export function pending(g: Campaign) {
  const done = (id: string) => g.completed.includes(id)
  if (done('gate') && !g.ending) return 'gate'
  if (done('vault') && g.alliance === -1) return 'vault'
  if (done('dawn')) return g.finale ? '' : 'dawn'
  if (done('auction') && !g.conduct.deeds.tender) return 'auction'
  if (done('ninth') && !g.conduct.deeds.comptroller) return 'ninth'
  return ''
}
// What each answer to the Concession does the moment you give it.
export const terms: Record<string, Effect> = {
  refuse: { mercy: 1, morale: 6, trust: [[0, 1], [2, 1], [3, 1]] },
  retain: { dread: 2, credits: 1500, trust: [[0, -1], [2, -1], [5, 1]] },
  wire: { dread: 1, credits: 600, trust: [[1, 1], [4, 1], [3, -1]] },
  court: { mercy: 2, credits: -300, trust: [[0, 1], [3, 1], [2, -1]] },
  erase: { dread: 3, credits: 900, trust: [[2, 1], [1, 1], [3, -2]] },
  chair: { dread: 1, mercy: 1, trust: [[5, 1], [4, 1], [3, -1]] },
  renew: { dread: 4, credits: 2400, morale: -15, trust: [[0, -2], [3, -2], [2, -1]] },
}
export function options(g: Campaign): [string, string][] {
  switch (pending(g)) {
    case 'gate':
      return [
        ['open', 'Open to all · Choir access'],
        ['patrol', 'Patrol control · Customs access'],
      ]
    case 'vault':
      return factions.map((name, i) => ['ally' + i, name + ' · ' + ['Evacuate', 'Shelter', 'Transfer'][i]])
    case 'auction':
      return [
        ['refuse', 'Tell him where to file it'],
        ['retain', 'Take the retainer · +1,500 CR'],
        ['wire', 'Take it, and record everything · +600 CR'],
      ]
    case 'ninth':
      return [
        ['court', 'Put him on trial · −300 CR'],
        ['erase', 'Page nine. Him, and the file · +900 CR'],
        ['chair', 'Make him work a shift'],
        // Only somebody already on the books gets this one.
        ...(g.conduct.deeds.tender === 'retain' ? [['renew', 'Renew the contract · +2,400 CR'] as [string, string]] : []),
      ]
    case 'dawn':
      return [
        ['charter', 'Everybody takes a turn'],
        ['keeper', 'Entrust the ' + factions[g.alliance]],
        ...(g.conduct.deeds.comptroller === 'chair' ? [['tolliver', 'Tolliver has asked to stay'] as [string, string]] : []),
        // Everybody gets this offer. It’s a good one.
        ['shift', 'Put the twelve back, and get the 312 home'],
        // Only a captain with a name gets offered this.
        ...(name(g.conduct) === 'rescuer' && volunteer(g) >= 0 ? [['volunteer', profiles[volunteer(g)].name + ' is asking for the job'] as [string, string]] : []),
      ]
    default:
      return []
  }
}
// Who speaks up before you sign, and what each signature actually does.
export function counsel(g: Campaign): [number, string] {
  switch (pending(g)) {
    case 'gate':
      return [0, 'Somebody’s going to be standing at that gate with a list, Captain. You’re choosing who writes it.']
    case 'vault':
      return [1, 'That stone came off our hill. We buried people in it. We asked for it back for forty years, and then we stopped asking, and your side called that the war. So. Three offers. Ask yourself which of them will still answer when the vault is full.']
    case 'auction':
      return [2, 'I’ve been on a retainer. They’re very polite. They only ever ask you for one thing. You’ll know it when it comes.']
    case 'ninth':
      return [0, 'He had eleven million people working for him and he knew every one of their numbers. I checked. He never looked up a name.']
    default:
      return [3, 'She takes two sugars. I did not know that about myself. I would like you to have that before you sign.']
  }
}
export function stakes(g: Campaign, choice: string) {
  const list: Record<string, string> = {
    open: 'Anyone can cross, including the ones you’re chasing. Machine Choir +2. The archivist at Choir Spire will talk to you.',
    patrol: 'Permits, queues, and guns to enforce them. Meridian Patrol +2. You’ll be sent to collect the orders somebody sealed.',
    ally0: 'They move the living first and argue about the rest later. +2 standing, and a frigate for the last battle.',
    ally1: 'They’ll plant the copies in crystal and guard them. Nobody’s sure what grows. +2 standing, and a frigate for the last battle.',
    ally2: 'They’ll give the copies ships of their own. Eleven million new captains. +2 standing, and a frigate for the last battle.',
    refuse: 'He’ll put a price on the ship, and on everyone aboard. You’ll have hunters to deal with. The squad will like you for it.',
    retain: 'You work for the Concession now. There’s an eviction at Haven, and it’s your name on the notice. Brack and Teller won’t like it.',
    wire: 'You do his dirty work and you keep the receipts. The eviction’s still an eviction. The recordings will matter if he ever sees a courtroom.',
    court: 'Witnesses, a jury, and his own books read out loud. It’ll cost you, and it’ll take as long as he likes. The court sends a cutter to help at Haven.',
    erase: 'You shoot him, and then you burn the morning they print him from. His safe’s open. Nobody will ever hear him explain it.',
    chair: 'Somebody has to sit in a gate to hold it open. He’s been sending out the bills for seventy years. He can hold one for a week and see. It isn’t mercy, and it isn’t the other thing.',
    renew: 'He’s got the new terms in his pocket. He keeps the yacht, the office and the morning he’s printed from. You keep the money. Your squad came a long way to watch you shake his hand.',
    charter: 'One night each, once in your life. The twelve go home. But nobody’s signed anything, and the last lot were told it was one night. Somebody’s got to go first. If no relief turns up, it stays that night, with whoever’s in it.',
    keeper: 'Twelve people in the chairs by midnight, and every night after. Nobody else can promise you that. You asked how they’d pick them. They offered you tea. The twelve go home.',
    shift: 'The network’s got copies of all three hundred and twelve, and enough power to run them off once. Alive, by morning. They’d be copies, and they’d never know it unless you told them. It wants its twelve back for it, and that’s chair seven as well.',
    tolliver: 'He’ll do it for nothing. He’ll do it for ever, if you let him. The twelve go home, and you’ve left him the gate.',
    volunteer: 'One shift, with a relief on the way. You’d be sending someone who trusts you, and flying without them for ' + watch + ' days.',
  }
  return list[choice] ?? ''
}
export function decide(g: Campaign, choice: string) {
  if (!options(g).some(([id]) => id === choice)) return false
  let text = ''
  switch (pending(g)) {
    case 'gate':
      g.ending = choice === 'open' ? shared : restricted
      reputation(g, choice === 'open' ? 2 : 0, 2)
      text = g.ending
      break
    case 'vault':
      g.alliance = Number(choice.at(-1))
      reputation(g, g.alliance, 2)
      text = factions[g.alliance] + ' alliance signed.'
      break
    case 'auction':
      g.conduct.deeds.tender = choice
      apply(g, terms[choice])
      text = { refuse: 'Turned down the Crossing Concession. It took the news very politely.', retain: 'On retainer to the Crossing Concession.', wire: 'On retainer to the Crossing Concession, with a recorder running.' }[choice]!
      break
    case 'ninth':
      g.conduct.deeds.comptroller = choice
      apply(g, terms[choice])
      text = { court: 'Comptroller Tolliver handed over for trial.', erase: 'Comptroller Tolliver settled under page nine. The file’s been burned.', chair: 'Comptroller Tolliver has started his first shift.', renew: 'Contract renewed with the Crossing Concession. Comptroller Tolliver sends his thanks.' }[choice]!
      break
    case 'dawn':
      g.finale = choice === 'volunteer' ? 'volunteer' + volunteer(g) : choice
      if (choice === 'shift') {
        g.conduct.dread += 3
        g.conduct.trust = g.conduct.trust.map((n) => Math.max(-3, n - 2))
      }
      text = epilogue(g)
      // Somebody who takes the chair is gone until the relief turns up.
      if (choice === 'volunteer') g.roster.members[volunteer(g)].returns = g.day + watch
  }
  g.log.unshift('Day ' + g.day + '  /  ' + text)
  return true
}
export const watch = 14
// The Ranger who believes in you most is the one who'll take the chair.
export function volunteer(g: Campaign) {
  const { trust } = g.conduct, best = Math.max(...trust.map((n, id) => (id < 6 || g.roster.members[id].hired ? n : -3)))
  return best >= 2 ? trust.findIndex((n, id) => n === best && (id < 6 || g.roster.members[id].hired)) : -1
}
export const finales = ['', 'charter', 'keeper', 'shift', 'tolliver', ...profiles.map((_, i) => 'volunteer' + i)]
function finalShift(g: Campaign) {
  const taken = g.finale.startsWith('volunteer') ? profiles[Number(g.finale.slice(9))] : undefined
  const end = taken
    ? taken.name + ' asks before you can. One shift, in chair one, with eleven people from the ports in the others. There’s a door that opens from the inside, and another Ranger outside it to make sure of the relief. The ports take turns after that, because nobody wants to be the one who left a Ranger waiting. It’s a night, and then a fortnight in sickbay getting used to being one person again. You drop by whenever you’re passing, and you’re always passing.'
    : g.finale === 'shift'
    ? 'They’re still in the hangar when you tell them. It takes two squads and most of an afternoon. The last pilot goes up the ramp without being pushed. Oona Brandt walks him to the foot of it, and she never speaks to you again. Imogen Xu asks Grist if it’ll be all right. It says yes. It’s the only lie that it’s ever told. By morning the three hundred and twelve are on the dock at Meridian. They’ve been run off from the last gate they went through alive, and they’re asking what day it is. Somebody’s got to tell them, and it’s you. The lanes open on time. On the gate channel somebody asks if that’s the relief, and you’ve had the speaker taken out of the bridge.'
    : g.finale === 'tolliver'
    ? 'He’s delighted. He asks for a lamp and a better chair, and he starts that night. The lanes open to the second. By spring he’s got a form for it. By summer he’s got a fee. It’s a small one, and it’s very fair, and it’s every ship there is.'
    : g.finale === 'charter'
    ? 'Every port gets a key, a rota and an argument. The ' + factions[g.alliance] +
      ' signs first. It comes to one night each, once in your life.'
    : [
        'The Patrol fills the chairs with people who couldn’t pay a fine. They get relieved, mostly. You need a permit to be rescued now, and the queue is very orderly.',
        'The Accord plants a grove at every gate, and asks its elders to sit in the chairs. They go gladly, and they’re sung to. It’s a year before you notice that nobody’s asked them a second time.',
        'The Choir gives every copy a ship and a vote, and puts machines in the chairs. They don’t get tired. They don’t complain.',
      ][g.alliance]
  // The first twelve get to go home, unless you sent them back.
  return end + (g.finale === 'shift' ? '' : ' The twelve go home. Oona and the last pilot take a flat over a chip shop, and they’re both late for everything.')
}
export function epilogue(g: Campaign) {
  return g.finale ? finalShift(g) + ' ' + coda(g) : ''
}
// The ending, cut into beats short enough to read while something burns behind them.
const keepers = [
  'There’s a girl in chair four tonight, over a parking fine. She’s asked if anybody’s coming. The Patrol says that it’s looking into it.',
  'You rang the grove last week to ask who’s in chair four, and how long she’s been there. They sang to you.',
  'There’s a loader in chair four. It says that it doesn’t mind. Grist has asked it how it would know.',
]
const firstNight = [
  'You go first, with eleven people you’ve never met. You take chair one, with a flask, and a scarf on. Once it starts you can’t hear the others.',
  'You hold the door. That’s all it is. The hospital boat goes through, and then the liners, and you can feel every one of them.',
  'There aren’t any clocks. After a while you start to wonder if it’s been one night. That’s what the twelve thought, too.',
  'Nobody comes. You go on holding it. You find that you’re singing, and that you’ve got the words wrong.',
  'Then there’s a knock. It’s a girl from Echo Drift, with a lunchbox. She says she’s the relief.',
]
// Each thing you did gets a screen to itself, and only the ones that stuck.
export const lastThings = 11
export function lastWords(g: Campaign) {
  const beats: string[] = []
  for (const line of finalShift(g).match(/[^.?!]+[.?!]+\s*/g) ?? []) {
    const last = beats.length - 1
    if (last >= 0 && (beats[last] + line).length < 175) beats[last] += line
    else beats.push(line)
  }
  const { lines, from } = legacy(g)
  // Tolliver first, then the latest thing from each act, then whatever else there's room for. One from the mess.
  const act = (source: string) => source === 'mother' ? 12 : source === 'seven' ? 11 : source === 'four' ? 10 : source === 'captain' ? 9.5 : source === 'levy' ? 9.45 : source === 'forty' ? 9.4 : source === 'comptroller' ? 9 : source === 'quarters' || source.startsWith('side-') ? 0 : Math.ceil((continuation.find((m) => m.id === source)?.story ?? 1) / 3)
  const middle = lines.slice(1, -1).map((line, i) => ({ line, act: act(from[i + 1]) })).reverse()
  const heads = middle.filter((x, i) => middle.findIndex((y) => y.act === x.act) === i).sort((a, b) => b.act - a.act)
  const rest = middle.filter((x) => x.act && !heads.includes(x))
  const kept = new Set([...heads, ...rest].slice(0, lastThings - 2).map((x) => x.line))
  // Told in the order it happened, with what they call you, and then the two people you got back.
  const family = lines.filter((_, i) => from[i] === 'mother' || from[i] === 'seven')
  const told = [...beats, ...[...lines.slice(1).filter((l, i) => !family.includes(l) && (kept.has(l) || i === lines.length - 2)), lines[0]], ...family].map((b) => b.trim())
  // Your own night in the chair is the last thing anybody sees.
  if (g.finale === 'charter') told.push(...firstNight)
  // Somebody else’s problem, and there’s somebody in it.
  if (g.finale === 'keeper') told.push(keepers[g.alliance])
  return told
}

// The curtain between acts. Shown once, when the decision that ends one act is signed.
export type Curtain = { act: number; lines: string[] }
export function curtain(g: Campaign): Curtain | undefined {
  const last = g.completed.filter((id) => ['gate', 'vault', 'auction', 'ninth'].includes(id)).at(-1)
  switch (last) {
    case 'gate':
      return { act: 2, lines: [
        g.ending === shared ? 'You left the gate open. Eleven ships went through on the first morning, and nobody counted them.' : 'You gave the Patrol the gate. The first queue formed before the paint was dry.',
        'Three thousand six hundred and eighty-eight people came home. That should have been the end of it.',
        'You got a bill for the crossing, from a firm that you’d never heard of. It was very polite. It was signed with a T.',
        g.ending === shared ? 'Then somebody rang the bridge and played you your mother, singing.' : 'Then your new key opened a customs channel, and somebody in uniform had signed for four thousand people. Twice.'] }
    case 'vault':
      return { act: 3, lines: [
        'Eleven million people, copied without asking, working every hour there is. You’ve been through four hundred gates, and you never asked what steered.',
        'The ' + factions[g.alliance] + ' will help you. Everyone who’s ever helped you has wanted something.',
        'Somebody’s been renting those people out. One of them used to cut your hair.'] }
    case 'auction':
      return { act: 4, lines: [
        g.conduct.deeds.tender === 'refuse' ? 'You said no. The last person to do that didn’t see out the quarter.' : 'You’re on the books now. It’s the best money you’ve ever been paid, and nobody in the mess will sit with you.',
        'They always said the war stopped because everyone ran out of kids to send. It’s on page forty of the catalogue. They ran out in the ninth year. After that they sent the same ones again, in steel.',
        g.roster.members[5].hired ? 'AX-4 has read page forty. It’s asked if somebody could leave the light on.' : 'Grist has read page forty. It’s asked if it could have its own copy.',
        'And three hundred and twelve people died waiting at the Meridian Gate. You’ve been calling that bad luck.'] }
    case 'ninth':
      return { act: 5, lines: [
        { court: 'Tolliver’s in a cell at Haven with a clean towel. He’s asked for a pencil.', erase: 'There isn’t a Tolliver any more. There isn’t a morning they can print him from.', chair: 'Tolliver’s in the chair. On the second night he asked if anybody was there.', renew: 'You shook his hand. He says he’s sorry about the fleet. It was ordered last quarter, and it can’t be cancelled.' }[g.conduct.deeds.comptroller] ?? '',
        'One day, he said. Then two. Nobody ever decided on seventy years. They just never decided to stop.',
        'A company isn’t a man. It has standing orders, and it has a fleet.',
        'And there’s one line in Adair’s books with no name on it. Seventy years of payments, for static.'] }
  }
}
