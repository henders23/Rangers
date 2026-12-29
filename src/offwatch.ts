import { sceneAlt } from './sceneArt.ts'
import type { Campaign } from './campaign.ts'
import { boarders } from './tale.ts'
import { profiles } from './roster.ts'
import { ink } from './watch.ts'

export const promises = {
  lift: {
    reply: '“If one of you falls, go back.”',
    effect: 'Spend 1 AP and a dressing to revive your partner within two tiles at 3 HP, braced.',
    after: 'They stitched a handle into the back of each other’s jacket.',
  },
  pass: {
    reply: '“Give each other time to finish the job.”',
    effect: 'Spend 1 AP to give your partner 2 AP within four tiles, even after their turn.',
    after: 'They agreed on a signal. Two taps on the radio and the corridor was yours.',
  },
}
export type PromiseKind = keyof typeof promises

// The relationship is earned in the field. The conversation can wait until both crew are aboard.
export function offWatch(g: Campaign) {
  const t = g.tale!,
    m = t.watch
  if (!m || t.step !== 'home' || t.mission === 12 || t.news || t.trip) return
  const present = boarders(t).filter((i) => i !== m.prisoner)
  const key = m.bonds.find((k) => !m.promises?.[k] && k.split(':').every((i) => present.includes(Number(i))))
  if (key) return conversation(key)
}

function strip(title: string, art: string) {
  const alt: [string, string, string] = [sceneAlt(art + '-0'), sceneAlt(art + '-1'), sceneAlt(art + '-2')]
  return { title, art, alt }
}

// Each strip has three unlettered panels. Other bonds retain the portrait layout.
const strips: Record<string, { title: string; art: string; alt: [string, string, string] }> = {
  '0:1': strip('Counted twice', 'counted-twice'),
  '0:2': strip('Make the tea', 'make-the-tea'),
  '0:3': strip('To the second', 'to-the-second'),
  '1:3': strip('Left shoulder', 'left-shoulder'),
  '2:3': strip('Down for two', 'down-for-two'),
  '2:6': strip('Still warm', 'still-warm'),
  '2:10': strip('Last clean shirt', 'last-clean-shirt'),
  '6:10': strip('Door was clear', 'door-was-clear'),
  '1:2': {
    title: 'Four seconds',
    art: 'four-seconds',
    alt: [
      'Under a sickbay lamp, Teller wraps a dressing around Hask’s arm.',
      'Teller glances up, a roll of gauze in his hand.',
      'Hask looks down at the fresh bandage with the slightest smile.',
    ],
  },
}

export function conversation(key: string) {
  const [a, b] = key.split(':').map(Number)
  const lines: Record<string, string[]> = {
    '0:1': ['You waited for me at the hatch.', 'I was counting heads.', 'You counted mine twice.'],
    '0:2': ['Your hands were shaking, Teller.', 'They do that afterwards.', 'I’ll make the tea, then.'],
    '0:3': ['Grist, what’s that in the book?', 'The time you came back for me.', 'You’ve written it down to the second.'],
    '1:2': ['How long did you consider leaving me?', 'Three seconds.', 'I make it four.'],
    '1:3': [
      'You fired six hundred rounds over my left shoulder.',
      'Six hundred and eight.',
      'I used to hear quite well on that side.',
    ],
    '2:3': [
      'That dressing was supposed to last till we got back.',
      'It did. I got back twice.',
      'I’ll put you down for two, then.',
    ],
    '2:6': ['Did you have to bring the grenade into sickbay?', 'It was still warm.', 'So was the patient.'],
    '2:10': ['That was my last clean shirt.', 'You cut it up yourself.', 'You were bleeding through the first one.'],
    '6:10': ['You said the door was clear.', 'It was, once you’d finished.', 'That’s a perfectly good point.'],
  }
  const other = [
    ['Found this in my sleeve.', 'That was supposed to hit me.', 'I know. You can have it back.'],
    ['You still owe me a drink.', 'I carried you up two flights.', 'That was the trip down.'],
    ['I thought you’d left.', 'I went to fetch a stretcher.', 'It was a door.'],
    ['You were singing on the way out.', 'You said to keep talking.', 'I did. Very specifically.'],
  ]
  return { key, a, b, strip: strips[key], lines: lines[key] ?? other[(a + b) % other.length] }
}
export function commitPromise(g: Campaign, index: number, kind: string) {
  const scene = offWatch(g),
    m = g.tale!.watch!
  if (!scene || m.bonds[index] !== scene.key || (kind !== 'lift' && kind !== 'pass')) return false
  m.promises ??= {}
  m.promises[scene.key] = kind
  ink(
    g,
    scene.strip ? scene.strip.art + '-0' : 'cards',
    profiles[scene.a].name + ' & ' + profiles[scene.b].name,
    promises[kind].reply + ' ' + promises[kind].after,
  )
  return true
}
