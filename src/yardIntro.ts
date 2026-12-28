import { virilon, warHistory, type Beat } from './pages.ts'

export const yardIntro: Beat[] = [
  ...warHistory,
  ...virilon,
  { picture: 'first-spark', lowLines: 1, caption: [
    'His name was Hask. Bleeding, we stumbled to an aid station',
    'and found a broken medic Synth with half its wiring out.',
    'We got it working enough to patch us up.',
  ] },
  { picture: 'yard-rifle', lowLines: 1, caption: [
    'Grist stayed to look for other wounded.',
    'I gave Hask his rifle back.',
  ] },
  { picture: 'yard-west', lowLines: 1, caption: [
    '“Your lines are east,” I told him. “I’m going west.”',
    '“I know, Brack. Slow down.”',
    'Like me, he’d had enough of this war…',
  ] },
  { picture: 'yard-claim', lowLines: 1, caption: [
    'West, we found a scrapyard and a way off planet.',
    'An abandoned rustbucket with enough juice for one last launch…',
    'The Kestrel 9.',
  ] },
  { picture: 'yard-relays', lowLines: 2, caption: [
    'We called two old friends to bring us and our clunker to port.',
    '“Sira here. I’ll fly her. Munoz, can you get her started?”',
    '“Get both power relays online and I can.”',
  ] },
]

export const yardLaunch: Beat[] = [
  { picture: 'yard-launch', lowLines: 1, caption: [
    'They loved the old bird — and decided to stay.',
    '“Enjoy it, Captain. We’ve got fuel for one run.”',
  ] },
]

// The first station. Hask could go home from here.
export const emberley: Beat[] = [
  { picture: 'yard-dock', lowLines: 1, caption: [
    'Emberley Station. Six hundred miners, one hospital, one fuel pump.',
    'Corrigan, the dockmaster, paid us and asked how long we were staying.',
    'Everybody else just stared at a human and a Krell walking together.',
  ] },
  { picture: 'crew-hask', lowLines: 2, caption: [
    'There was a Krell ship on the far dock, leaving for home that night.',
    '“You don’t owe me anything,” I told Hask. “Go home.”',
    '“I know I don’t,” he said. He didn’t say he was staying.',
  ] },
  { picture: 'yard-caught', lowLines: 1, caption: [
    'I went to pay for the berth, and signed with my own name.',
    'Corrigan had this week’s casualty list. Commander Vance had put me on it.',
    'A dead man was standing at his counter, and there was a patrol on the dock.',
  ] },
]
// The same rescue as the trench, the other way round.
export const carried: Beat[] = [
  { picture: 'yard-carried', lowLines: 1, caption: [
    'They shot me at the airlock. Hask carried me across the station.',
    '“Whose side are you on?” I asked him.',
    '“Yours. Let go of the rifle.”',
  ] },
  { picture: 'crew-teller', lowLines: 2, caption: [
    'The Krell ship left without him.',
    'Teller, the station surgeon, didn’t ask what a Krell was doing in her ward.',
    '“Put him on the table,” she said.',
  ] },
  { picture: 'room-ward', lowLines: 2, caption: [
    'I was back on my feet when the quarantine alarm went.',
    '“There’s one patient still in there,” Teller said. “I’m not leaving him.”',
    'She’d just saved my life. Hask and I went in to get him.',
  ] },
]
// So the voice on the wreck is one you’re waiting for.
export const quietNight: Beat[] = [
  { picture: 'first-spark', lowLines: 2, caption: [
    'That night Teller asked Hask who had stitched him up on Virilon Beta.',
    '“A broken Synth called Grist. It saved me, then stayed to look for others.”',
    '“Then I’d like to meet it,” she said.',
  ] },
  { picture: 'scene-frigate', lowLines: 2, caption: [
    'Before morning we picked up a distress call from a wrecked hauler.',
    'Hask knew the voice.',
    '“That’s Grist,” he said. “My turn.”',
  ] },
]

// Hask gets to return the favour on the derelict.
export const gristReturns: Beat[] = [
  { picture: 'yard-grist', lowLines: 2, caption: [
    'The Synths had built Grist into a gunner. Hask knew the voice.',
    '“They needed gunners. It took them an afternoon.”',
    '“I told you to keep the weight off that leg.”',
    '“I did. Now give me the cell. You’re coming home.”',
  ] },
]

export const firstSignal: Beat[] = [
  { picture: 'first-crew', lowLines: 2, caption: [
    'Dutch took the seventh bunk. She brought us a radio with a loose wire.',
    'Juno, the dock operator, fixed it. Then she heard what the patrol called us.',
    '“Coyotes. I like it. Need a signals officer?”',
  ] },
  { picture: 'yard-juno', lowLines: 2, caption: [
    'The Shattered Reach · Juno’s first watch',
    'Eight aboard. Juno found a faint pulse under the patrol chatter.',
    '“Raider down, Captain. One life sign.”',
  ] },
]
