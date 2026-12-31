import { canSail, type Tale } from './tale.ts'

// Who's asking, before anybody says how: a face, one line, what Brack says, and the job.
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
  // Why you'd go, out of what you already know. It can't give away what's there.
  why: string
}
// Skarn's their broker: an old Krell who knows who's hiring. After Mission 6 it's the navies who ring.
// He isn't "the broker", who buys the black box and sells fuel to the wrong people.
export const briefs: Record<number, Brief> = {
  1: {
    who: 'Public contract board', signalArt: 'dead-convoy', asks: 'The Shattered Reach. Recover the convoy’s black box. Deliver unopened.', back: 'Nobody’s signed it. Juno, you’re opening that box.',
    world: 'reach', job: 'Recover the convoy’s black box', where: 'The Shattered Reach',
    why: 'Forty-four people were on that convoy. Somebody only wants the box.',
  },
  2: {
    who: 'Distress beacon', signalArt: 'beacon', asks: 'Redline-9. Survivors aboard. Directorate rescue code follows. Repeat.', back: 'I know that code. We used it in my unit.',
    world: 'redline', job: 'Find who’s calling', where: 'Redline-9',
    why: 'That code belonged to the man who saved Brack at Virilon.',
  },
  3: {
    who: 'Commander Vance, recorded', asks: 'Start at Listening Post 40, on the Ridge. After that, you’ll believe me.', back: 'That’s all there is?',
    world: 'ridge', job: 'Find out what happened there', where: 'The Ridge',
    why: 'Vance’s slate points here. Who fired the first shot?',
  },
  4: {
    who: 'Skarn, Krell broker', hail: 'Hask says you know a quiet port.', asks: 'Skarn here. Open the slate at Halfway. Privacy costs extra.',
    world: 'halfway', job: 'Get the slate open', where: 'Halfway',
    why: 'Everything Vance found is on that slate, and it’s still locked.',
  },
  5: {
    who: 'Skarn', hail: 'Hey Skarn. You look worried.', asks: 'Somebody’s paying every port on the courier lane to look the other way.',
    world: 'lane', job: 'Stop what comes through', where: 'The courier lane',
    why: 'Vance said the war’s no accident. This could be what feeds it.',
  },
  6: {
    who: 'Skarn', hail: 'Hey Skarn. How do you get two navies to turn up?', asks: 'Sit at Anchor-Point and tell them both you’re dying. You usually are.',
    world: 'anchor', job: 'See who turns up to watch', where: 'Anchor-Point',
    why: 'Somebody’s arming both sides. Both sides should see who.',
  },
  7: {
    who: 'Captain Rusk', asks: 'Halfway’s gone. We need all three fleets. Start with the Synths, at the Star-Forge.', back: 'Synths’ll want that in triplicate.',
    world: 'forge', job: 'Get the Synths on side', where: 'The Star-Forge',
    why: 'Halfway’s gone, and no one fleet can stop what did it.',
  },
  8: {
    who: 'Admiral Wray', asks: 'I’ll hear you out at Castigon Ring, Captain. Keep your guns cold.', back: 'No promises on cold.',
    world: 'ring', job: 'Bring Wray to the table', where: 'Castigon Ring',
    why: 'You can’t do this without the Directorate’s ships.',
  },
  9: {
    who: 'Captain Rusk', asks: 'Krell clans at the Citadel-Drift are firing on sight. Need an escort in.', back: 'Glad it’s you in the cutter.',
    world: 'drift', job: 'Bring the Krell in', where: 'The Citadel-Drift',
    why: 'The Krell are the last fleet you need.',
  },
  10: {
    who: 'Skarn', hail: 'Hey Skarn, what you got for us today?', asks: 'Me. I’m off Anchor-Point in a cattle boat, and there’s a moon chasing us.',
    world: 'heart', job: 'Get the refugees clear', where: 'Anchor-Point',
    why: 'Two hundred boats are running, and it’s faster than they are.',
  },
  11: {
    who: 'Captain Rusk', asks: 'Everybody’s looking at the Harvester, and nobody wants to go first.', back: 'Tell them to keep up.',
    world: 'heart', job: 'Break it open', where: 'The Harvester',
    why: 'Our allies need a breach to get inside the Harvester.',
  },
  12: {
    who: 'Munoz', asks: 'The voice comes from the middle of the Harvester. It’s about a mile.', back: 'Keep the kettle on.',
    world: 'heart', job: 'Silence the voice at the core', where: 'The Harvester',
    why: 'It’s what’s kept the war going. This is where it stops.',
  },
}
// The mission that's next, once you're between them, or the one you're on.
export const asked = (t: Tale) => t.step === 'home' ? (canSail(t) ? t.mission + 1 : 0) : t.mission
export const caller = (b: Brief) => b.who.split(',')[0]
