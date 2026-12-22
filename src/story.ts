import type { Campaign, Mission } from './campaign.ts'
import { coda, name } from './conduct.ts'
import { profiles } from './roster.ts'
import { factions, reputation } from './frontier.ts'

export const shared = 'The convoy is home. All fleets share the gate.'
export const restricted = 'The convoy is home. The patrol holds the gate.'
export const chapters = ['The Silent Convoy', 'The First Signal', 'Borrowed Light']
export const actNumber = (n: number) => Math.ceil(n / 3)
export const actLabel = (n: number) =>
  'Act ' + ['I', 'II', 'III'][actNumber(n) - 1] + ' / ' + chapters[actNumber(n) - 1]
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
      'With the crossing open, a machine archivist at Choir Spire has sent you a present. It’s your own childhood, told in the voice of a missing pilot. The pilot is alive and says they never met you. Clear the machine legion and find out who’s been reading you.',
    report:
      'It’s a copy. Everyone who goes through a gate leaves one behind, and the network keeps them all. The oldest is a human engineer who vanished before the first gate opened. She’s still working.',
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
      'The manifests list one passenger twice, once in a cabin and once inside the gate. They’ve been copying people for years, and stamping the paperwork. The first name on the list is the engineer who built the first crossing.',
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
      'The Pioneer left on a one-hour crossing seventy years ago. It’s just come out. The engineer aboard is alive, she thinks it’s lunchtime, and there are raiders in the corridors. Reach the gold marker, pick her up and bring her back to the green airlock.',
    report:
      '“We needed a mind on both sides to hold it open. I said I’d do one trip.” Oona Brandt asks what year it is, and then she asks for a chair. The original orders are in a Warden that guards the copies.',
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
      'Twelve people volunteered. There are eleven million in there. Nobody asked the rest. Now somebody has sent an order to shut the whole network off with them inside. You can’t reach the source alone, so choose who you’re going to owe. Your ally sends a frigate and gives +2 standing.',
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
      'Every berth is full, and some have three in them. The files have been given a shelf, with a blanket over it. Your escorts have a course to the shutdown transmitter.',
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
      'The crystals wake up a few thousand at a time. It sounds like a station concourse. One of them is singing a navigation sequence, over and over. It leads to the transmitter.',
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
      'It takes on its first passengers one at a time, and asks each of them if that hurt. They vote in a dead surveyor as captain. She finds you the shutdown transmitter before breakfast.',
  },
  {
    id: 'signal',
    title: 'Dead Air',
    story: 8,
    port: 4,
    location: 'Listening post',
    enemies: [],
    reward: 1050,
    briefing:
      'It was never a shutdown order. It’s a distress call. The first twelve have been asking to come home for seventy years, and somebody has been jamming it the whole time. The latest somebody has a listening post out here with a Choir guard contract. Clear the post and give them a channel.',
    report:
      '“Is somebody there?” It takes you a while to answer. The twelve can come home if someone else will watch the road. Give the keys to your ally or teach every port to run its own gate. The guard fleet is coming to stop you either way.',
  },
  {
    id: 'dawn',
    title: 'Borrowed Light',
    story: 9,
    port: 5,
    location: 'The first gate',
    enemies: ['machine', 'alien'],
    reward: 1600,
    briefing:
      'Twelve people did one shift, and it’s lasted seventy years. Hold Far Beacon until they’re through. The guard fleet has never lost here. Break it with your allies, and then decide who gets the job.',
    report:
      'Twelve shuttles come out of the light. The last pilot down the ramp is twenty-six, and he left port on the same day as Oona Brandt, in the next ship along. She runs the whole length of the hangar. Then the network asks your bridge who’s next.',
  },
]
export function eligible(g: Campaign, m: Mission) {
  if (m.story <= 3) return true
  if (!g.ending) return false
  if (m.story === 4) return m.id === (g.ending === restricted ? 'seal' : 'voices')
  if (m.story < 7) return true
  if (g.alliance < 0) return false
  return m.story !== 7 || ['convoy', 'sanctuary', 'heir'][g.alliance] === m.id
}
export function pending(g: Campaign) {
  if (g.completed.includes('gate') && !g.ending) return 'gate'
  if (g.completed.includes('vault') && g.alliance === -1) return 'vault'
  if (g.completed.includes('dawn') && !g.finale) return 'dawn'
  return ''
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
    case 'dawn':
      return [
        ['charter', 'Give each port a key'],
        ['keeper', 'Entrust the ' + factions[g.alliance]],
        // Only a captain with a name gets offered the other two.
        ...(name(g.conduct) === 'reaper' ? [['shift', 'Put the twelve back on shift · +' + recall + ' CR'] as [string, string]] : []),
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
      return [1, 'Three offers. They all want the vault. Ask yourself which of them will still answer when it’s full.']
    default:
      return [2, 'Twelve people did this for seventy years. I have calculated how long the next ones will last. Would you like the number?']
  }
}
export function stakes(g: Campaign, choice: string) {
  const list: Record<string, string> = {
    open: 'Anyone can cross, including the ones you’re chasing. Machine Choir +2. The archivist at Choir Spire will talk to you.',
    patrol: 'Permits, queues, and guns to enforce them. Meridian Patrol +2. You’ll be sent to collect the orders somebody sealed.',
    ally0: 'They move the living first and argue about the rest later. +2 standing, and a frigate for the last battle.',
    ally1: 'They’ll plant the copies in crystal and guard them. Nobody’s sure what grows. +2 standing, and a frigate for the last battle.',
    ally2: 'They’ll give the copies ships of their own. Eleven million new captains. +2 standing, and a frigate for the last battle.',
    charter: 'Nobody runs it alone, so everybody argues. The twelve go home.',
    keeper: 'One hand on every gate in the sector. The twelve go home, and you hope you picked well.',
    shift: 'The lanes open on time. Twelve people go back in the chairs, and your squad watches you do it.',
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
    case 'dawn':
      g.finale = choice === 'volunteer' ? 'volunteer' + volunteer(g) : choice
      if (choice === 'shift') {
        g.credits += recall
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
// What the ports will pay for nothing to change.
const recall = 3000
export const watch = 14
// The Ranger who believes in you most is the one who'll take the chair.
export function volunteer(g: Campaign) {
  const { trust } = g.conduct, best = Math.max(...trust.map((n, id) => (id < 6 || g.roster.members[id].hired ? n : -3)))
  return best >= 2 ? trust.findIndex((n, id) => n === best && (id < 6 || g.roster.members[id].hired)) : -1
}
export const finales = ['', 'charter', 'keeper', 'shift', ...profiles.map((_, i) => 'volunteer' + i)]
export function epilogue(g: Campaign) {
  if (!g.finale) return ''
  const taken = g.finale.startsWith('volunteer') ? profiles[Number(g.finale.slice(9))] : undefined
  const end = taken
    ? taken.name + ' asks before you can. One shift, in the chair, with a door that opens from the inside and a relief on the way in the spring. The ports take turns after that, because nobody wants to be the one who left a Ranger waiting. There’s a kettle. You drop by whenever you’re passing, and you’re always passing.'
    : g.finale === 'shift'
    ? 'They’re still in the hangar when you tell them. It takes two squads and most of an afternoon. The last pilot goes up the ramp without being pushed, and that’s the one you’ll remember. The lanes open on time. The ports pay on time. On the gate channel, twelve voices ask if anybody’s there, and you’ve had the speaker taken out of the bridge.'
    : g.finale === 'charter'
    ? 'Every port gets a key and an argument about who holds it. The ' + factions[g.alliance] +
      ' signs first. The twelve get a pension, a street name, and a night’s sleep.'
    : [
        'The Patrol runs a rescue lane through every gate. You need a permit to be rescued now. The queue is very orderly.',
        'The Accord grows a crystal grove at every gate. You can leave a memory there on your way through. People leave the bad ones.',
        'The Choir gives every copy a ship and a vote. Eleven million new captains set out past the Veil. Not one of them has to breathe.',
      ][g.alliance]
  return end + ' ' + coda(g)
}
// The ending, cut into beats short enough to read while something burns behind them.
export function lastWords(g: Campaign) {
  const beats: string[] = []
  for (const line of epilogue(g).match(/[^.?!]+[.?!]+\s*/g) ?? []) {
    const last = beats.length - 1
    if (last >= 0 && (beats[last] + line).length < 175) beats[last] += line
    else beats.push(line)
  }
  return beats.map((b) => b.trim())
}
