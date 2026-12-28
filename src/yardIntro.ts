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

// Hask gets to return the favour on the derelict.
export const gristReturns: Beat[] = [
  { picture: 'yard-grist', lowLines: 2, caption: [
    'Grist had a new gunner’s frame. Hask knew the voice.',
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
