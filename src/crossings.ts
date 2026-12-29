import { refuses } from './crane.ts'
import { closeQuarrel } from './quarrel.ts'
import { maxHull, type Campaign } from './campaign.ts'
import { ink, rigs } from './watch.ts'
import { profiles } from './roster.ts'
import { portrait } from './pages.ts'
import { decide } from './tale.ts'
import { answerCaller, callerOf, callers, callersDue, canGo } from './callers.ts'
import type { Beat } from './pages.ts'

// Sixteen signals. Two of them are people with a name, and callers.ts has everything about those.
// For the rest, the condition of the transmitting vessel changes the cost and outcome.
const calls = [
  [
    'The kettle',
    'The only thing transmitting from the wreck is a distress beacon wired to a kettle. Someone has just turned it off.',
    'wrecks',
  ],
  ['Half a wedding', 'A wedding party is stranded on a customs barge. The other half is already on honeymoon.', 'call-wedding'],
  ['The night shift', 'A mining tug asks for a tow. The pilot puts his daughter on the radio to negotiate.', 'scene-toll'],
  [
    'Return address',
    'A mail ship has a parcel for someone who died at Redline. The sender wants it back unopened.',
    'scene-ledger',
  ],
  ['Unscheduled stop', 'A hospital shuttle is burning its last fuel keeping three incubators warm.', 'call-incubators'],
  ['A minor fault', 'A Synth tender reports that its captain has become two captains. Both are requesting asylum.', 'scene-prize'],
  [
    'Warrant expired',
    'A Directorate patrol is stranded in neutral space. Their warrant for Brack expired at midnight.',
    'scene-line',
  ],
  [
    'House lights',
    'There’s a theatre in the hold. They’ve been playing to an empty room since the drive went out.',
    'call-theatre',
  ],
  ['The last ferry', 'There are fingerprints on the inside of the windows. Somebody has wiped a circle clear.', 'call-ferry'],
  ['Fresh bread', 'A bakery freighter needs a pressure seal. Grist has already told them yes.', 'call-bakery'],
  ['Three knocks', 'A survey pod taps out a distress call against the hull. Something inside knows naval code.', 'scene-scout'],
  [
    'Right of way',
    'A Krell funeral ship is leaking coolant. Under their rules, she has priority over the living.',
    'scene-sanctuary',
  ],
  [
    'Borrowed time',
    'An ore carrier has its reactor in a lifeboat. The chief engineer insists this is a temporary arrangement.',
    'scene-frigate',
  ],
  ['The collectors', 'Two salvagers have chained their ships together over a disputed find. Neither has the key.', 'scene-convoy'],
  ['Change of name', 'The tug is painted with our registration. Underneath it are six others.', 'call-tug'],
  [
    'A good listener',
    'A radio operator has kept a dead station on the air for three years. Tonight she wants to leave.',
    'scene-signal',
  ],
]
const variants = [
  ['Fuel leak', 'Give 1 fuel', 'A tug will answer when hull drops below a third.'],
  ['Hull breach', 'Give 10 hull', 'They offer a prototype in return.'],
  ['Impounded', 'Pay 90 CR', 'They know a shortcut. Gain up to 4 fuel.'],
  ['Medical emergency', 'Spend 2 fuel', 'Their engineer patches up to 15 hull and sends a spare rig.'],
]
// Somebody who's been stopped on the way doesn't get rung up as well. The call comes next time.
export function arrive(g: Campaign, quiet = false) {
  const m = g.tale!.watch
  if (!m || m.pending >= 0 || (quiet && m.visits % 2 === 0)) return
  m.visits++
  if (m.visits % 2 === 0 && m.upgrades.includes(2)) g.tale!.fuel = Math.min(12, g.tale!.fuel + 1)
  if (m.visits % 2 === 0 || m.seen.length >= 16) return
  const pick = (m.seed + Math.imul(m.visits, 2654435761)) >>> 0
  const heard = (i: number) => m.seen.some((v) => v % 16 === i)
  // The two with names ring first, so nobody finishes without hearing them.
  const due = callersDue(g, heard), free = due.length ? due.slice(0, 1) : calls.map((_, i) => i).filter((i) => !heard(i) && !callerOf(i))
  if (!free.length) return
  m.pending = free[pick % free.length] + 16 * ((pick >>> 16) % 4)
}
export function transmission(g: Campaign) {
  const t = g.tale!,
    m = t.watch!,
    i = m.pending
  const who = callerOf(i)
  const [title, story, picture] = who ? [callers[who].title, '', callers[who].picture] : calls[i % 16],
    v = i >> 4,
    [condition, action, reward] = variants[v]
  const ready = who ? canGo(g, who) : [t.fuel >= 1, g.hull > 10, g.credits >= 90, t.fuel >= 2][v]
  const rig = 1 + ((m.seed + i) % 5)
  return {
    who,
    title,
    story,
    picture,
    condition,
    action,
    ready,
    rig,
    reward: v % 2 ? reward + ' ' + (m.goods.includes(rig) ? 'Duplicate worth 180 CR.' : rigs[rig][0] + '.') : reward,
  }
}
// Hands back what's said next, if there's anything.
export function answer(g: Campaign, help: boolean): Beat[] | undefined {
  const t = g.tale!,
    m = t.watch!
  if (m.pending < 0) return
  const who = callerOf(m.pending)
  if (who) {
    const said = answerCaller(g, who, help)
    if (!said) return
    const c = callers[who]
    ink(g, help ? c.picture : c.dark, c.title, help ? 'We went.' : c.last)
    m.seen.push(m.pending)
    m.pending = -1
    return said
  }
  const c = transmission(g),
    v = m.pending >> 4
  if (help && !c.ready) return
  if (help) {
    if (v === 0) {
      t.fuel--
      m.favour = true
    }
    if (v === 1) g.hull -= 10
    if (v === 2) {
      g.credits -= 90
      t.fuel = Math.min(12, t.fuel + 4)
    }
    if (v === 3) {
      t.fuel -= 2
      g.hull = Math.min(maxHull(g), g.hull + 15)
    }
    if (v % 2) {
      if (m.goods.includes(c.rig)) g.credits += 180
      else m.goods.push(c.rig)
    }
  }
  ink(g, c.picture, c.title, help ? c.action + '. ' + c.reward : 'We passed them by. Juno left the radio on until the signal went.')
  m.seen.push(m.pending)
  m.pending = -1
}
export const upgrades = [
  ['Feed belt', 'One extra missile each battle.'],
  ['Field clinic', 'An extra dressing on every sortie.'],
  ['Fuel scoop', 'Recover a unit of fuel every second arrival.'],
  ['Scrap press', 'Recover 50 CR after a successful side job.'],
]
export function outfit(g: Campaign, cmd: string, i: number) {
  const t = g.tale!,
    m = t.watch!
  if (cmd === 'rig' && rigs[i]) {
    if (!m.goods.includes(i)) {
      if (g.credits < 350) return
      g.credits -= 350
      m.goods.push(i)
      ink(g, 'controls', rigs[i][0], 'Munoz found a place for it. Someone has lost a bunk.')
    }
    m.rig = i
  }
  if (cmd === 'build' && upgrades[i] && !m.upgrades.includes(i) && g.credits >= 250) {
    g.credits -= 250
    m.upgrades.push(i)
    ink(g, 'kestrel-above', upgrades[i][0], upgrades[i][1])
  }
  if (cmd === 'deal' && !refuses(g) && m.clashes >= 4 && !m.truce && g.credits >= 450) {
    m.truce = true
    g.credits -= 450
    ink(g, 'invoices', 'Account settled', 'The Adjuster stamped the file CLOSED. Then she asked if we were hiring.')
  }
  if (cmd === 'ransom' && m.prisoner >= 0 && g.credits >= 200) {
    g.credits -= 200
    release(g)
  }
}
export function release(g: Campaign) {
  const m = g.tale!.watch!,
    id = m.prisoner
  if (id < 0) return
  ink(g, portrait(id)!, profiles[id].name + ' came home', 'Nobody asked what happened inside. Somebody had kept a plate warm.')
  g.roster.members[id].returns = 0
  closeQuarrel(g, 'fetched')
  m.prisoner = -1
  m.rescues++
}
export const doors = [
  ['Sickbay', 4, 30],
  ['Forward bunks', 3, 15],
  ['Radio room', 2, 5],
] as const
export const boats = [
  ['Clinic launch', 'An extra dressing on future sorties.'],
  ['Ordnance lighter', 'One extra emergency order in every ship battle.'],
  ['Signal boat', 'Three rounds of delay when calling Kestrel inside the Harvester.'],
]
// A blast travels along the wreck. The exposed compartment changes every thirty seconds.
// Waiting for it to pass can save the plating, but the radio room shears off after the second docking.
export function redline(g: Campaign, i: number) {
  const m = g.tale!.watch!,
    turn = m.rescuedBy.length
  const exposed = (m.seed + turn) % 3 === i
  const gone = i === 2 && turn >= 2 && !m.rescuedBy.includes(2)
  const cost = doors[i][2] + (exposed ? 10 : 0)
  return { exposed, gone, cost, closed: gone || m.rescuedBy.includes(i) }
}
export function rescue(g: Campaign, i: number) {
  const t = g.tale!,
    m = t.watch!
  if (t.mission !== 2 || t.step !== 'offer') return
  if (i === 3 && m.rescued > 0) {
    const hull = g.hull
    decide(g, 'stayed')
    g.hull = t.news!.hull = hull
    ink(g, m.rescued === 9 ? 'nine-out' : 'scene-rescue', 'Ninety seconds', m.rescued + ' of nine made it through the airlock.')
    return
  }
  if (!doors[i] || redline(g, i).closed) return
  const [name, n] = doors[i],
    { cost } = redline(g, i)
  m.rescued += n
  m.rescuedBy.push(i)
  g.hull = Math.max(1, g.hull - cost)
  ink(
    g,
    'scene-frigate',
    name,
    n +
      ' aboard. ' +
      (m.rescuedBy.length === 1 ? 'Sarro was first through. He held the hatch for the others.' : 'Kestrel took another hit.'),
  )
}
export function escort(g: Campaign, i: number) {
  const t = g.tale!,
    m = t.watch!
  if (t.mission !== 6 || t.step !== 'home' || !boats[i] || m.boats.includes(i) || m.boats.length >= 2) return
  m.boats.push(i)
  ink(g, 'halfway-gone', boats[i][0], boats[i][1])
}
