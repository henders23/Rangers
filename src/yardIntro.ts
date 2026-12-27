import type { Beat } from './pages.ts'

// Brack tells the story. Save Vance's part in it for the Redline-9 beacon.
export const yardIntro: Beat[] = [
  { picture: 'enemy-alive', lowLines: 2, caption: [
    'Virilon Beta. My last day in the human army.',
    'I found a wounded Krell in a trench. His rifle was steadier than he was.',
    '“Whose side are you on?”',
    '“Yours, if you’ll let go of that rifle.”',
  ] },
  { picture: 'first-spark', lowLines: 1, caption: [
    'His name was Hask. I carried him to the aid station.',
    'The only medic was a Synth with half its wiring out.',
    'I got Grist working. Grist got Hask breathing.',
  ] },
  { picture: 'yard-rifle', lowLines: 1, caption: [
    'Grist stayed with the wounded.',
    'I gave Hask his rifle back.',
  ] },
  { picture: 'yard-west', lowLines: 1, caption: [
    '“Your lines are east,” I told him. “I’m going west.”',
    '“I know, Brack. Slow down.”',
  ] },
  { illustration: 'yard-claim', cast: [0, 1], lines: [
    [0, 'Remember that trench? I’ve found us somewhere better to sleep.'],
    [1, 'Brack. That’s a scrapyard.'],
    [0, 'See the hull marked Kestrel 9? We own her. Until they cut her up at dawn.'],
  ] },
  { illustration: 'yard-relays', cast: ['Sira, on the radio', 'Munoz'], lines: [
    ['Sira, on the radio', 'Need a pilot? I’ll fly her out for two bunks. One’s for my engineer.'],
    ['Munoz', 'Munoz. You’ll need both power relays back online.'],
    ['Sira, on the radio', 'And watch the yard drones. They still work.'],
  ] },
]

export const yardLaunch: Beat[] = [
  { picture: 'yard-launch', lowLines: 1, caption: [
    'We got our bunks. Sira got us out.',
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

export const yearsAboard: Beat[] = [
  { picture: 'first-crew', lowLines: 2, caption: [
    'Dutch took the seventh bunk. We spent the next six years fitting more.',
    'We ran freight through blockades. Some passengers stayed to work the next run.',
    'The navies called us Coyotes. We painted it on the door.',
  ] },
  { picture: 'yard-juno', lowLines: 2, caption: [
    'The Shattered Reach · Six years after Virilon Beta',
    'Thirty-one aboard. Juno, our signals officer, was first to hear it.',
    '“Raider down, Captain. One life sign.”',
  ] },
]
