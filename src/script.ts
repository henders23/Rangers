import type { Campaign } from './campaign.ts'

// The lines that depend on who you've sworn to, and what you did about her.
// Whoever signed with you isn't there when Haven's attacked. They've each got a reason, and it's always the same reason.
const excuses = [
  'You’ve got a treaty with the Patrol. The Patrol regrets that it’s busy.',
  'You’ve got a treaty with the Accord. The Accord is voting on whether you’ve still got it.',
  'You’ve got a treaty with the Choir. It also rents that fleet its guards, and it’s checking which contract’s older.',
]
const amends = [
  'The Patrol turned up on the Thursday, with a band. Its admiral used to have shares.',
  'The Accord’s vote came in on the Thursday. It was yes, by two. They’ve asked you not to tell people it was two.',
  'The Choir decided on the Thursday that yours was the older contract. It’s opened its own books as well, the ones about where the first machine minds came from. It says that it’s ashamed. It’s had to look up how.',
]
// Whoever you'd least like to have left behind.
const faces = [
  ['levy', 'names', 'Thirty-one machines held the hangar door. When it was over they fell in and called their own names out.'],
  ['convoy', 'yours', 'The boy who used to sleep in your cabin read out the ranges on the radio, and he didn’t get one wrong.'],
  ['echo', 'pull', 'Dace Morrow put his lifeboat between you and a cruiser. He’d shut his eyes, he says.'],
  ['rescue', 'home', 'Ishael drove her shuttle straight through the middle of it, twice, for other people’s wounded.'],
  ['line', 'shield', 'The six o’clock from Palisade went in first, with its lights on and its bell going.'],
  ['errand', 'hold', 'Mrs Achterberg towed a burning ferry clear with a tug that’s older than you are.'],
  ['relay', 'carry', 'The voice from Relay Seven talked eleven strangers through it, one at a time, by name.'],
  ['auction', 'refund', 'Lot nine rammed a frigate. They’d taken a vote.'],
]
export function tell(g: Campaign, text: string) {
  return text
    .replace('{excuse}', excuses[g.alliance] ?? 'Everybody you’ve ever signed anything with regrets that they’re busy.')
    .replace('{face}', faces.find(([deed, choice]) => g.conduct.deeds[deed] === choice)?.[2] ?? 'Teller knew all of them by their first names.')
    .replace('{turn}', g.conduct.deeds.tender === 'retain' ? 'You’re still on the Concession’s payroll. Last night somebody pushed a page of its books under your door, and that’s the end of that.' : '')
    .replace('{amends}', amends[g.alliance] ?? '')
    .replace('{her}', g.conduct.deeds.voices === 'burn' ? 'She doesn’t remember the fire. That was a different one of her.' : 'She says she’s fine. She always says that she’s fine.')
    .replace(/ {2,}/g, ' ')
    .trim()
}
// Where she ends up. She was only ever going through.
export function mother(g: Campaign) {
  if (g.finale === 'shift') return 'Your mother still does the sums for the gate. She hasn’t said your name since.'
  return [
    'Your mother’s on the Driftwatch run. She does the announcements. She tells six hundred passengers a day to wrap up warm.',
    'There’s a branch in the grove with your mother in it. You go every spring. You’ve told her how old you are now. She’d guessed.',
    'Your mother’s got a ship of her own. She rings to ask if you’re eating. You can usually hear shooting.',
  ][g.alliance]
}
