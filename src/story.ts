import type { Campaign, Mission } from './campaign.ts'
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
      'With the crossing open, a machine archivist has sent you a childhood memory in the voice of a missing pilot. The pilot is still alive. Disable the machine legion at Choir Spire and compare the recordings.',
    report:
      'The voice is a copy. Each passage leaves an imprint in the network. The oldest memory belongs to a human engineer who vanished before the first gate opened.',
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
      'Your Patrol key opens the Driftwatch customs channel. Two ships are running the blockade with recordings of the missing pilots. Intercept them before the evidence disappears. A Patrol frigate is waiting.',
    report:
      'The manifests list a passenger twice, once in a cabin and once in the gate itself. The earliest duplicate was a human engineer who built the first crossing.',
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
      'The Pioneer has emerged from a crossing that lasted seventy years. Its engineer is alive. Reach the gold marker, pick up the engineer and return to the green airlock. Human raiders have already boarded the wreck.',
    report:
      '“We needed a mind on both sides to hold the passage open. I volunteered for one trip.” The engineer points you to a Warden guarding the copies. Its memory core holds the original orders.',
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
      'Capture the Warden intact. Disable its systems and seize the bridge. The memory vault inside contains the only record of who agreed to stay behind.',
    report:
      'Only twelve people volunteered. Millions now hold gates open without their consent. A shutdown order is spreading across the network. Choose a partner to reach the source. Your ally sends a frigate and grants +2 standing.',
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
      'The Human Patrol has ordered an evacuation. Buy the transports a clear launch corridor by breaking the interdiction line. One captain insists that the copy of her daughter counts as a passenger.',
    report:
      'Every berth is full. The captain has stored her daughter in a lifeboat computer. Your escorts recover a course to the shutdown transmitter.',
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
      'The Veyri Accord can shelter the imprints in a dormant grove of navigation crystals. Drive out the Veyri renegades before the shutdown order reaches the grove.',
    report:
      'Thousands of voices wake in the crystal. One sings a navigation sequence. It leads to the shutdown transmitter.',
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
      'The Machine Choir offers to carry the imprints in a new generation of Wardens. Capture the prototype. Its bridge still answers to the old network.',
    report:
      'The prototype accepts its first passengers. They elect a former surveyor as captain. She identifies the shutdown transmitter.',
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
      'The shutdown order is a distress signal. The first twelve volunteers are trying to go home. Clear the listening post and give them a channel to your ship.',
    report:
      'The twelve can leave if someone else watches the crossings. They offer two options. Give the keys to your ally or teach each port to run its own gate. The ancient guard fleet is moving to stop you.',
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
      'Hold Far Beacon long enough for the first twelve to cross back. Break the guard fleet with your allies. Then decide who will guide the ships that follow.',
    report:
      'Twelve shuttles emerge at dawn. The engineer recognizes the last pilot and runs across the hangar. On your bridge, the network asks for its next keeper.',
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
      ]
    default:
      return []
  }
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
      g.finale = choice === 'charter' ? 'charter' : 'keeper'
      text = epilogue(g)
  }
  g.log.unshift('Day ' + g.day + '  /  ' + text)
  return true
}
export function epilogue(g: Campaign) {
  if (!g.finale) return ''
  if (g.finale === 'charter')
    return (
      'Each port elects its own navigator. The ' + factions[g.alliance] + ' signs the first free charter.'
    )
  return [
    'The Patrol opens a rescue lane through every gate. Crossing now requires a human transit permit.',
    'The Accord grows a crystal refuge at every gate. Travellers choose which memories to leave behind.',
    'The Choir grants each imprint a ship and a vote. The first elected Warden sets a course beyond the Veil.',
  ][g.alliance]
}
