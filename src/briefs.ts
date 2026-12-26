import type { Tale } from './tale.ts'
import { drawnFace, label, say, u, utter, type Speech } from './pages.ts'

// Who's asking, before anybody argues about how. The call comes up on the big
// screen on the bridge: a face, one line, what Brack says, and the job.
export type Brief = {
  // Whoever's on the screen. Their portrait's in `faces`, in pages.ts.
  who: string
  asks: string
  // What Brack says to open with, or what Brack says back.
  hail?: string
  back?: string
  world: string
  job: string
  where: string
  // Names for anybody on the bridge you've only just met, or not at all.
  tags?: Speech[]
  pays: string
}
// Skarn's their broker: an old Krell who knows who's hiring. After Mission 6 it's the navies who ring.
// He isn't "the broker", who buys the black box and sells fuel to the wrong people.
export const briefs: Record<number, Brief> = {
  1: {
    who: 'Skarn, who finds the work', hail: 'Hey Skarn, what you got for us today?', asks: 'A broker I’ve never met wants a black box out of the Shattered Reach.',
    world: 'reach', job: 'Search the dead convoy', where: 'The Shattered Reach', pays: '1,000 CR',
    tags: [label(826, 738, 104, 'Juno'), label(1450, 738, 116, 'Dutch')],
  },
  2: {
    who: 'Skarn', hail: 'Hey Skarn. Anything that pays?', asks: 'No. But there’s a beacon going off at Redline-9, on one of your old codes.',
    world: 'redline', job: 'Find who’s calling', where: 'Redline-9', pays: 'Nothing',
  },
  3: {
    who: 'Commander Vance, recorded', asks: 'Start at Listening Post 40, on the Ridge. After that, you’ll believe me.', back: 'That’s all there is?',
    world: 'ridge', job: 'Find out what happened there', where: 'The Ridge', pays: 'Whatever’s left',
  },
  4: {
    who: 'Skarn', hail: 'Hey Skarn. We need somewhere quiet.', asks: 'Open that slate at Halfway. Nobody there listens. They only charge you.',
    world: 'halfway', job: 'Get the slate open', where: 'Halfway', pays: 'Nothing',
  },
  5: {
    who: 'Skarn', hail: 'Hey Skarn. You look worried.', asks: 'Somebody’s paying every port on the courier lane to look the other way.',
    world: 'lane', job: 'Stop what comes through', where: 'The courier lane', pays: 'Nobody’s said',
  },
  6: {
    who: 'Skarn', hail: 'Hey Skarn. How do you get two navies to turn up?', asks: 'Sit at Anchor-Point and tell them both you’re dying. You usually are.',
    world: 'anchor', job: 'See who turns up to watch', where: 'Anchor-Point', pays: '900 CR',
  },
  7: {
    who: 'Captain Rusk', asks: 'Skarn went dark with Halfway. Need all three fleets—start at the Star-Forge.', back: 'Synths’ll want that in triplicate.',
    world: 'forge', job: 'Get the Synths on side', where: 'The Star-Forge', pays: 'Nothing',
  },
  8: {
    who: 'Admiral Wray', asks: 'I’ll hear you out at Castigon Ring, Captain. Keep your guns cold.', back: 'No promises on cold.',
    world: 'ring', job: 'Bring Wray to the table', where: 'Castigon Ring', pays: 'Nothing',
  },
  9: {
    who: 'Captain Rusk', asks: 'Krell clans at the Citadel-Drift are firing on sight. Need an escort in.', back: 'Glad it’s you in the cutter.',
    world: 'drift', job: 'Bring the Krell in', where: 'The Citadel-Drift', pays: 'Nothing',
  },
  10: {
    who: 'Skarn', hail: 'Hey Skarn, what you got for us today?', asks: 'Me. I’m off Anchor-Point in a cattle boat, and there’s a moon chasing us.',
    world: 'heart', job: 'Get the refugees clear', where: 'Anchor-Point', pays: 'A goat',
  },
  11: {
    who: 'Captain Rusk', asks: 'Everybody’s looking at the Harvester, and nobody wants to go first.', back: 'Tell them to keep up.',
    world: 'heart', job: 'Break it open', where: 'The Harvester', pays: 'Nothing',
  },
  12: {
    who: 'Munoz', asks: 'The voice comes from the middle of the Harvester. It’s about a mile.', back: 'Keep the kettle on.',
    world: 'heart', job: 'Put it out', where: 'The Harvester', pays: 'Nothing',
  },
}
const mark = (t: Tale) => 'brief.' + t.mission
// The call comes before the comic, and the comic before the council.
export const ringing = (t: Tale) => !t.news && t.step === 'table' && !!briefs[t.mission] && !t.heard.includes(mark(t))
export const takeCall = (t: Tale) => void (ringing(t) && t.heard.push(mark(t)))
export const picturesOf = (b: Brief) => ['bridge', 'world-' + b.world, drawnFace(b.who)!]

// The page is 1600 by 900. The bridge has a hole in it where the screen is.
export function briefPage(b: Brief, title: string, art: (name: string) => string, tools: string) {
  const [bridge, world, face] = picturesOf(b).map(art)
  const caller = say(1010, 60, 520, b.asks, [900, 285])
  const brack: Speech = { at: [50, 420], width: 320, text: b.hail ?? b.back!, tail: [[325, 434], [325, 470], [398, 460]] }
  const lines = b.hail ? [brack, caller] : [caller, brack]
  return `<main class="sheet strip spoken whole brief"><div class="page">
    <section class="frame" style="left:${u(20)};top:${u(23)};width:${u(1560)};height:${u(854)}"><div class="wall">
      <img class="planet" src="${world}" alt=""><b class="place">${b.where}</b>
      <div class="caller"><img src="${face}" alt="${b.who}, on the big screen"><b>${b.who}</b></div><i></i>
      <img class="bridge" src="${bridge}" alt="Sira, Brack, Juno and Dutch on the bridge, looking up at the screen"></div></section>
    <div class="lines now" aria-live="polite">${[...b.tags ?? [], ...lines].map(utter).join('')}</div>
    <section class="docket"><h1>${title}</h1><dl><div><dt>Job</dt><dd>${b.job}</dd></div><div><dt>Pays</dt><dd>${b.pays}</dd></div></dl><div class="openingTools">${tools}</div></section>
  </div></main>`
}
