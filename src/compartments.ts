import { plated, rusty } from './rust.ts'
import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { recovery, profiles } from './roster.ts'
import { goal, courses, cost } from './voyage.ts'
import { worlds } from './starmap.ts'
import { ink, rigs } from './watch.ts'
import { hasEngineer } from './tale.ts'
import { whereabouts, word } from './below.ts'
import { receiver } from './hollis.ts'
import { details } from './houseRules.ts'

// The rooms you can look round, from the ship page. The mess is the crew page. The posts are in src/posts.ts.
export const mess = 4
export const rooms: [id: number, name: string, picture: string][] = [
  [0, 'Bridge', 'room-bridge'], [1, 'Engineering', 'room-engine'], [2, 'Sickbay', 'room-ward'], [3, 'Cargo bay', 'room-hold'],
  [mess, 'Mess', 'mess'], [5, 'Signals', 'room-radio'], [6, 'Brig', 'room-brig'], [8, 'Captain’s cabin', 'room-cabin'], [9, 'Observation', 'room-glass'],
]

// The patrol's call survives a save between the two conversations.
export function funeral(g: Campaign) {
  const t = g.tale!
  if (!t.watch || t.step !== 'home' || t.trip || t.news || t.mission >= 12 || t.heard.includes('wake.end')) return
  const spoke = t.heard.includes('wake.voice')
  if (!spoke && !t.heard.includes('wake.light')) return {
    picture: 'room-radio', title: 'A voice from Virilon', text: '“Kestrel Nine, this is Patrol Six. I’d know that cough anywhere, Brack. I carried your coffin. What in heaven’s name did we bury?”',
    replies: [['voice', '“Sand, Ellis. Sorry. Was it far?”'], ['light', 'Keep radio silence. Flash the old company signal.']],
  }
  if (t.mission < 11 && t.heard.includes('wake.day.' + t.mission)) return
  return {
    picture: 'room-glass', title: 'Patrol Six', text: spoke
      ? 'A patrol boat drifts alongside. “Uphill. In the rain. And your mother made us go back for the flowers.” Ellis presses a faded paper poppy to the glass. “She knew, didn’t she?”'
      : 'Six short flashes from a patrol boat. The old signal for all present. Then a seventh, for the one they left behind. A gap opens in the formation, just wide enough for Kestrel 9.',
    replies: [['end', spoke ? '“Who do you think filled the box?”' : 'Take the empty place. Just for a minute.']],
  }
}

export function patients(g: Campaign) {
  return Object.entries(whereabouts(g)).filter(([, room]) => room === 'sickbay').map(([id]) => Number(id))
}
const visitKey = (g: Campaign, id: number) => 'visited.' + id + '.' + g.roster.members[id].returns
export const visited = (g: Campaign, id: number) => g.tale!.heard.includes(visitKey(g, id))

export function aboardAction(g: Campaign, action: string) {
  const t = g.tale
  if (!t?.watch || t.trip || t.news) return false
  const wake = funeral(g)
  const reply = wake?.replies.find(([key]) => key === action)
  if (wake && reply) {
    t.heard.push('wake.' + action)
    if (action !== 'end') t.heard.push('wake.day.' + t.mission)
    ink(g, wake.picture, wake.title, wake.text + ' ' + reply[1])
    return true
  }
  const id = patients(g).find(i => action === 'visit-' + i)
  if (id !== undefined && !visited(g, id)) {
    t.heard.push(visitKey(g, id))
    ink(g, 'room-ward', 'Visiting hours · ' + profiles[id].name, bedside(g, id))
    return true
  }
  if (action === 'plant' && !t.heard.includes('cutting')) {
    t.heard.push('cutting')
    ink(g, 'room-brig', 'Prison break', 'One tomato cutting transferred to the mess under armed escort. The escort wanted the pot.')
    return true
  }
  return false
}

export const sat = (g: Campaign, id: number) => recovery(g, id) > 1 ? 'We stayed until the corridor lights went out.' : 'We made plans for breakfast tomorrow.'
export const bedside = (g: Campaign, id: number) => '“' + (word(g, id)[0]?.[1] ?? 'You brought tea.') + '” ' + sat(g, id)

export type Detail = [label: string, line: string]
export function fittings(g: Campaign, room: number): Detail[] {
  const t = g.tale!, m = t.watch!, here = worlds[t.at], next = worlds[goal(t)]
  const cut = t.heard.includes('cutting'), finish = t.heard.includes('wake.end')
  switch (room) {
    case mess: return details(g) as Detail[]
    case 0: return [
      ['The chart', (here ? here.name + ' · ' + here.about : 'Between stations.')],
      ['Course', next && next !== here ? 'Next assignment · ' + next.name + '. ' + next.about : 'We’re on station. The navigator’s slipped a playing card under the compass to stop the rattle.'],
      ['Gunnery', m.upgrades.includes(0) ? 'The new belt feeds an extra missile into the rack. We had to move the umbrella stand.' : 'Two scratches on the firing key. One from a Krell claw. The other from a tin opener.'],
    ]
    case 1: return [
      ['Drive', rigs[m.rig][0] + ' · ' + rigs[m.rig][1]],
      ['Pipework', g.hull < maxHull(g) * .6 ? 'Steam whistles through the joints. Someone’s chalked the safe way across the floor.' : 'Someone’s chalked a C on the coolant and a W on the drinking water. The fitting in between is a recent and unpopular experiment.'],
      ['Workbench', m.patches?.length ? 'A rubbing of every repair plate. Munoz can put them in order with his eyes shut.' : 'Three toolkits. None of the navies agree about the size of a bolt.'],
    ]
    case 2: return [
      ['Lamp', m.upgrades.includes(1) ? 'The field clinic fits under the lamp. One more dressing goes out with every squad.' : 'Teller keeps the lamp pulled down low. Hask has walked into it twice.'],
      ['Bed ends', patients(g).length ? 'Names in chalk. The minute someone walks out, they get to rub their own name off.' : 'Clean sheets on every bunk. For once we’re ahead.'],
      ['Kettle', 'This one’s medical. The one in the mess isn’t. That’s the only difference. Allegedly.'],
    ]
    case 3: return [
      ['Launch', m.boats.length ? 'The launch crews have painted their own parking spaces on the deck.' : 'A launch with a better evacuation record than the ship it belongs to.'],
      ['Luggage', m.rescued ? 'Redline · ' + m.rescued + ' aboard. Every bag has a name tied on with surgical thread.' : 'The cases belong to the crew. Most of them came aboard with somebody else’s initials.'],
      ['Salvage', m.upgrades.includes(3) ? 'The press earns 50 credits on a successful side job. Somebody’s flattened the captain’s chair.' : 'In the crates · bent plates, a hotel door and the front half of a grandfather clock.'],
    ]
    case 5: return [
      ['Tape', t.heard.includes('wake.voice') ? 'Ellis wants his money back for the funeral flowers.' : t.heard.includes('dock.reply') ? 'Juno’s kept a copy of the East Dock list. The spool is still warm.' : 'An old company frequency. I turn it down before I cough.'],
      ['Receiver', (receiver(t) ?? m.seen.length + ' signals logged. Juno can tell a tug from a gunboat by the hum.')],
      ['Headset', 'The left ear’s stuffed with folded gauze. It keeps out the guns. The right one stays open.'],
    ]
    case 6: return [
      ['Tomatoes', cut ? 'One cutting short. Its descendants are off to a promising start in the mess.' : 'The only things we’ve ever locked up that asked for more sun.'],
      ['Bars', g.rival.fate === 'cell' ? 'Crane has submitted an invoice for accommodation.' : 'The lock is on the wrong side. That was a long afternoon.'],
      ['Bunk', m.prisoner >= 0 ? profiles[m.prisoner].name + ' is still out there. We’re keeping a blanket warm.' : 'A folded blanket. There’s a spoon stitched into the hem.'],
    ]
    case 8: return [
      ['Uniform', 'The name tape came off with a bread knife. On the inside the stitching still spells it out.'],
      ['Orders', t.truth ? 'Vance’s signature on two orders. One saved me. I still can’t bring myself to put them in the same drawer.' : 'Killed in action. Virilon Beta. The paper’s gone soft at the folds.'],
      ['Tin mug', finish ? (t.heard.includes('wake.voice') ? 'A paper poppy, pressed flat under the mug. From the funeral I missed.' : 'Seven tiny scratches round the rim. One for every flash of Patrol Six’s lamps.') : 'It’s the only thing on this ship I signed for under my own name.'],
    ]
    case 9: return [
      ['Bench', m.rescuer ? profiles[m.rescuer.from].name + ' and ' + profiles[m.rescuer.to].name + ' sat here after the rescue. Two hours. Neither said a word.' : 'Someone’s made room for two people here. It used to be a rack for torpedoes.'],
      ['Glass', finish ? 'Patrol Six is long gone. I still look for them.' : 'A pinprick of light in the glass. Stand a little to the left and it’s a star again.'],
      ['Rail', 'The rail is polished down to the brass. Everyone comes up here sooner or later.'],
    ]
    default: return []
  }
}

export function onDuty(g: Campaign, room: number) {
  const t = g.tale!, m = t.watch!, at = whereabouts(g)
  // Anybody round the table in the mess can't be in here as well.
  const available = (id: number) => ['bunks','post'].includes(at[id]) && !recovery(g, id)
  const voice = (id: number, line: string) => ({ id, name: profiles[id].name, line })
  switch (room) {
    case 0: if (available(4)) return voice(4, g.hull < maxHull(g) / 2 ? 'If you lean on that wall, lean inwards.' :
      t.fuel <= 3 ? 'We’re down to fumes. Pick a port before you pick a fight.' : 'The green line is our course. The other one’s where the chart thinks we ought to be.')
      break
    case 1: if (hasEngineer(t)) return { id: 'Munoz', name: 'Munoz', line: rusty(t) ? 'Hear that knocking? I’ve had her in bits. Can’t find it.' : plated(t) ? 'She’s heavier now. She hits like it, too.' : m.patches?.length ? 'If the new plate starts singing, give it a thump in the middle.' : 'You can have more power. Pick something to switch off.' }
      break
    case 2: {
      const patient = patients(g)[0]
      if (patient !== undefined) return voice(patient, word(g, patient)[0]?.[1] ?? 'Leave the door open a bit.')
      if (available(2)) return voice(2, 'The kettle’s on. Stay as long as you like.')
      break
    }
    case 3: if (at[5] === 'post') return voice(5, 'The airlock is locked. I asked it twice.')
      if (available(3)) return voice(3, m.rescued ? 'I counted the passengers. Then I counted the cups. We need more cups.' : 'I have left an aisle wide enough for a stretcher.')
      break
    case 5: if (available(9)) return voice(9, t.heard.includes('wake.end') ? 'Patrol Six has filed a report. No contact. I like Ellis.' : funeral(g)?.picture === 'room-radio' ? 'Someone’s been asking for a dead man. I put them through.' : 'I’ll leave that channel open a little longer.')
      break
    case 6: if (available(10)) return voice(10, 'My first cabin. The tomato had the top bunk.')
      break
    case 8: return voice(0, t.mission > 6 ? 'I keep meaning to write down how we got this far.' : 'I still knock before I come in.')
    case 9: {
      const free = [1, 3, 10, 4].filter(available)
      if (!free.length) break
      const who = free[t.mission % free.length]
      if (who !== undefined) return voice(who, who === 1 ? 'I can find Palisade on any chart. I know where not to look.' :
        who === 3 ? 'There is no glass on Ward Nine. I used to describe the stars to them.' :
        who === 4 ? 'I can fly by those stars. I’d forgotten how nice they are to look at.' : 'Can you see us from down there, do you think?')
    }
  }
}

// Small exchanges never advance time or spend a mission choice.
export function conversationAt(g: Campaign, room: number, id: number | string) {
  const t = g.tale!, m = t.watch!
  switch (room) {
    case 0: {
      const destination = goal(t), route = !t.founding && destination && worlds[destination] && destination !== t.at ? courses(t, destination) : []
      if (!route.length) return ['Any advice, Sira?', 'Keep your boots off the flight controls. Last time you put us into a roll.']
      const [quick, safe] = route
      return ['What course would you take?', cost(quick) > t.fuel ? 'We need fuel. Even the short way to ' + worlds[destination].name + ' takes ' + cost(quick) + '.' :
        safe && cost(safe) <= t.fuel ? 'Go round by ' + worlds[safe.way[1]].name + '. Costs ' + cost(safe) + ' fuel, but there’s nobody watching.' :
        quick.risk ? 'Via ' + worlds[quick.way[1]].name + '. ' + cost(quick) + ' fuel. Have the guns ready.' :
        'Head for ' + worlds[quick.way[1]].name + '. Clear all the way to ' + worlds[destination].name + '. ' + cost(quick) + ' fuel.']
    }
    case 1: return ['How long will she hold?', rusty(t) ? 'She’s mostly rust and my good shirt. Ask me tomorrow.' : g.hull < maxHull(g) * .6 ? 'How long did it take you to walk down here?' : 'Longer than you or me, if you let me finish.']
    case 2: return id === 2 && !recovery(g, 2) ? ['How are you, Teller?', 'I thought you were going to ask about the patients. Give me a minute.'] : undefined
    case 3: return id === 5 ? ['Do you want a chair?', 'Chairs have poor cover.'] : ['Still keeping that book?', m.rescued ? 'Yes. I leave a space beside each name for where they want to go.' : 'Yes. I have started putting birthdays in it.']
    case 5: return ['Anything else out there?', t.heard.includes('dock.reply') ? 'One of the families rings on Sundays. They only want to know how we are.' : 'Somebody’s teaching a little boy the shipping forecast. He’s very good at fog.']
    case 6: return ['You could have left us at the next port.', 'I know. I went halfway down the ramp three times.']
    case 9: return ['Mind if I sit here?', id === 1 ? 'You always ask. One day I shall say no, just to see what you do.' : id === 3 ? 'I have been keeping it warm. That is a side effect of the battery.' : id === 4 ? 'Only if you promise not to ask where we’re going.' : 'I was hoping you would.']
  }
}
