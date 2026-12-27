import type { Campaign } from './campaign.ts'
import { canSail, jobs, unread, type Job, type Tale } from './tale.ts'
import { drawnFace, label, say, u, utter, type Speech } from './pages.ts'

// Who's asking, before anybody argues about how. The call comes up on the big
// screen on the bridge: a face, one line, what Brack says, and the job.
export type Brief = {
  // A listing or beacon has an image instead of a personnel file.
  signalArt?: string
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
  // Why you'd go, out of what you already know. It can't give away what's there.
  why: string
}
// Skarn's their broker: an old Krell who knows who's hiring. After Mission 6 it's the navies who ring.
// He isn't "the broker", who buys the black box and sells fuel to the wrong people.
export const briefs: Record<number, Brief> = {
  1: {
    who: 'Public contract board', signalArt: 'dead-convoy', asks: 'The Shattered Reach. Recover the convoy’s black box. Deliver unopened.', back: 'A thousand credits. Who posted it?',
    world: 'reach', job: 'Recover the convoy’s black box', where: 'The Shattered Reach', pays: '1,000 CR',
    why: 'Full pay means keeping the box sealed. The buyer’s anonymous.',
    tags: [label(826, 738, 104, 'Juno'), label(1450, 738, 116, 'Dutch')],
  },
  2: {
    who: 'Distress beacon', signalArt: 'beacon', asks: 'Redline-9. Survivors aboard. Directorate rescue code follows. Repeat.', back: 'I know that code. We used it in my unit.',
    world: 'redline', job: 'Find who’s calling', where: 'Redline-9', pays: 'Nothing',
    why: 'That code belonged to the man who saved Brack at Virilon.',
  },
  3: {
    who: 'Commander Vance, recorded', asks: 'Start at Listening Post 40, on the Ridge. After that, you’ll believe me.', back: 'That’s all there is?',
    world: 'ridge', job: 'Find out what happened there', where: 'The Ridge', pays: 'Whatever’s left',
    why: 'Vance’s slate points here. Who fired the first shot?',
  },
  4: {
    who: 'Skarn, Krell broker', hail: 'Hask says you know a quiet port.', asks: 'Skarn here. Open the slate at Halfway. Privacy costs extra.',
    world: 'halfway', job: 'Get the slate open', where: 'Halfway', pays: 'Nothing',
    why: 'Everything Vance found is on that slate, and it’s still locked.',
  },
  5: {
    who: 'Skarn', hail: 'Hey Skarn. You look worried.', asks: 'Somebody’s paying every port on the courier lane to look the other way.',
    world: 'lane', job: 'Stop what comes through', where: 'The courier lane', pays: 'Nobody’s said',
    why: 'Vance said the war’s no accident. This could be what feeds it.',
  },
  6: {
    who: 'Skarn', hail: 'Hey Skarn. How do you get two navies to turn up?', asks: 'Sit at Anchor-Point and tell them both you’re dying. You usually are.',
    world: 'anchor', job: 'See who turns up to watch', where: 'Anchor-Point', pays: '900 CR',
    why: 'Somebody’s arming both sides. Both sides should see who.',
  },
  7: {
    who: 'Captain Rusk', asks: 'Skarn went dark with Halfway. Need all three fleets—start at the Star-Forge.', back: 'Synths’ll want that in triplicate.',
    world: 'forge', job: 'Get the Synths on side', where: 'The Star-Forge', pays: 'Nothing',
    why: 'Halfway’s gone, and no one fleet can stop what did it.',
  },
  8: {
    who: 'Admiral Wray', asks: 'I’ll hear you out at Castigon Ring, Captain. Keep your guns cold.', back: 'No promises on cold.',
    world: 'ring', job: 'Bring Wray to the table', where: 'Castigon Ring', pays: 'Nothing',
    why: 'You can’t do this without the Directorate’s ships.',
  },
  9: {
    who: 'Captain Rusk', asks: 'Krell clans at the Citadel-Drift are firing on sight. Need an escort in.', back: 'Glad it’s you in the cutter.',
    world: 'drift', job: 'Bring the Krell in', where: 'The Citadel-Drift', pays: 'Nothing',
    why: 'The Krell are the last fleet you need.',
  },
  10: {
    who: 'Skarn', hail: 'Hey Skarn, what you got for us today?', asks: 'Me. I’m off Anchor-Point in a cattle boat, and there’s a moon chasing us.',
    world: 'heart', job: 'Get the refugees clear', where: 'Anchor-Point', pays: 'A goat',
    why: 'Two hundred boats are running, and it’s faster than they are.',
  },
  11: {
    who: 'Captain Rusk', asks: 'Everybody’s looking at the Harvester, and nobody wants to go first.', back: 'Tell them to keep up.',
    world: 'heart', job: 'Break it open', where: 'The Harvester', pays: 'Nothing',
    why: 'Our allies need a breach to get inside the Harvester.',
  },
  12: {
    who: 'Munoz', asks: 'The voice comes from the middle of the Harvester. It’s about a mile.', back: 'Keep the kettle on.',
    world: 'heart', job: 'Silence the voice at the core', where: 'The Harvester', pays: 'Nothing',
    why: 'It’s what’s kept the war going. This is where it stops.',
  },
}
// The mission somebody's ringing about: the next one, once you're between them, or the one you're on.
export const asked = (t: Tale) => t.step === 'home' ? (canSail(t) ? t.mission + 1 : 0) : t.mission
const mark = (t: Tale) => 'brief.' + asked(t)
// The call comes while you're still parked after the last mission, so there's a reason to go before there's
// anywhere to go. Whatever's left to read about the last one comes first. Mission 1, and a save that set off
// before calls came early, get theirs when they arrive, ahead of the comic and the council.
export const ringing = (t: Tale) => !t.founding && !t.news && !t.stop && !!briefs[asked(t)] && !t.heard.includes(mark(t)) &&
  (t.step === 'table' || (t.step === 'home' && !unread(t)))
export const takeCall = (t: Tale) => void (ringing(t) && t.heard.push(mark(t)))
// Then the crew, before he can go anywhere: everybody who wants a side job done, all at once.
// Dutch's hulk isn't one of them. It's only there for when you're broke, and it's wherever you are.
export const wants = (g: Campaign): Job[] => jobs(g).filter((j) => j.id !== 'tale-haul' && j.who !== g.tale!.watch?.prisoner)
const wanted = (t: Tale) => 'asks.' + t.mission
export function asking(g: Campaign) {
  const t = g.tale!
  return t.step === 'home' && !t.news && !t.trip && !t.stop && !unread(t) && !ringing(t) && !t.heard.includes(wanted(t)) && wants(g).length > 0
}
export const hearOut = (g: Campaign) => void (asking(g) && g.tale!.heard.push(wanted(g.tale!)))
export const caller = (b: Brief) => b.who.split(',')[0]
export const picturesOf = (b: Brief) => ['bridge', 'world-' + b.world, b.signalArt ?? drawnFace(b.who)!]

// The page is 1600 by 900. The bridge has a hole in it where the screen is.
export function briefPage(b: Brief, title: string, art: (name: string) => string, tools: string) {
  const [bridge, world, face] = picturesOf(b).map(art)
  const asks = say(1010, 60, 520, b.asks, [900, 285])
  const brack: Speech = { at: [50, 420], width: 320, text: b.hail ?? b.back!, tail: [[325, 434], [325, 470], [398, 460]] }
  const lines = b.hail ? [brack, asks] : [asks, brack]
  return `<main class="sheet strip spoken whole brief"><div class="page">
    <section class="frame" style="left:${u(20)};top:${u(23)};width:${u(1560)};height:${u(854)}"><div class="wall">
      <img class="planet" src="${world}" alt=""><b class="place">${b.where}</b>
      <div class="caller"><img src="${face}" alt="${b.who}, on the big screen"><b>${b.who}</b></div><i></i>
      <img class="bridge" src="${bridge}" alt="Sira, Brack, Juno and Dutch on the bridge, looking up at the screen"></div></section>
    <div class="lines now" aria-live="polite">${[...b.tags ?? [], ...lines].map(utter).join('')}</div>
    <section class="docket"><div><h1>${title}</h1><p>${b.why}</p></div><dl><div><dt>Job</dt><dd>${b.job}</dd></div><div><dt>Pays</dt><dd>${b.pays}</dd></div></dl><div class="openingTools">${tools}</div></section>
  </div></main>`
}
