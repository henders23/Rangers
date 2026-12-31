import type { Line } from './mess.ts'

// The small side jobs. Nobody fights: you're told what the matter is, you pick one of two ways of dealing with
// it, and somebody goes and does it. What each way costs is on the page before you choose.
// `%` is whoever went. Anybody but the owner of a personal job might be dead by now, so nobody else is named.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Dutch = 6, Ossa = 7, Juno = 9, Moth = 10, Yale = 12, Tally = 13, Vohn = 14, AX4 = 5
export type Way = {
  how: string
  // Who'd be best at it, in order. The first one who's fit to go is who you're offered.
  who: number[]
  // What it pays, if that isn't what the job says.
  cr?: number
  // Whoever went is out for one job.
  hurt?: boolean
  hull?: number
  fuel?: number
  also?: string
  after: string
  // What's said about it, if it isn't what's usually said.
  line?: Line
}
// `art` is for when the job's own picture is of something else.
export type Favour = { text: string; art?: string; ways: [Way, Way] }
export const favours: Record<string, Favour> = {
  'tale-haul': {
    art: 'scene-witness',
    text: 'The power cell’s at the bottom of the hold. The floor above it is mostly rust.',
    ways: [
      { how: 'Climb down for it', who: [Dutch, Hask], hurt: true, after: 'The floor held % for nearly all of the way.' },
      { how: 'Lower a magnet', who: [Moth, Tally], cr: 80, after: '% brought up half a cell, a bucket and eleven spoons.', line: [Dutch, 'We’re keeping the spoons.'] },
    ],
  },
  'tale-ring': {
    art: 'scene-auction',
    text: 'The champion will fight anybody you send. The whole regiment’s come to watch.',
    ways: [
      { how: 'Fight him', who: [Dutch, Hask], hurt: true, after: 'It went eight rounds. % was the one still standing at the end of it.' },
      { how: 'Ask to see the score card', who: [Teller, Grist], cr: 150, after: '% read out the card from the last bout. Ossa had won it. Half the crowd wanted their money back, and got it.', line: [Ossa, 'I did not know that there was a card. May I have a locker?'] },
    ],
  },
  'tale-hush': {
    text: 'The mast reads out our name and then our crew list, every four minutes.',
    ways: [
      { how: 'Climb up and pull the valves', who: [Moth, Hask], hurt: true, after: 'It’s nine hundred rungs up. % fell off the last nine on the way down.' },
      { how: 'Give it something else to say', who: [Grist, Teller], cr: 350, after: '% taught it the weather. The Synths had paid for quiet, so they only paid for some of it.', line: [AX4, 'It said goodbye to each of us by name. I will take a rifle next time.'] },
    ],
  },
  'tale-chapel': {
    text: 'Four speakers are telling everybody to give up. There are still people in the pews, listening.',
    ways: [
      { how: 'Smash the speakers', who: [Dutch, Yale], hurt: true, after: 'The people in the pews tried to stop it. % was hit with a hymn book, and then with a pew.' },
      { how: 'Get the people out first', who: [Teller, Moth], cr: 250, after: '% talked to them until evening. Eleven people came out, and somebody had to pay their fares.' },
    ],
  },
  'tale-loader': {
    text: 'It’s been carrying the same boxes from one end of the hold to the other for nine years.',
    ways: [
      { how: 'Help it finish', who: [Grist, Tally], cr: 400, after: 'The boxes went out of the door as fast as % could carry them. When there weren’t any left, it stopped.' },
      { how: 'Stand in its way', who: [Yale, Dutch], hurt: true, after: 'It put % on the pile with the boxes. Then it looked again, and lifted % back down.' },
    ],
  },
  'tale-call': {
    text: 'She’s been calling for nine days. Something outside her door keeps knocking.',
    ways: [
      { how: 'Go in past it', who: [Hask, Dutch], hurt: true, after: '% held the door shut behind you while she got her coat. Something leaned on the other side.' },
      { how: 'Land on top of it', who: [Vohn, Yale], hull: -25, after: 'Sira put the ship down on whatever it was. % lifted her out through the roof.' },
    ],
  },
  'tale-lift': {
    text: 'The lift’s dead, and two security robots shoot at anybody near the doors.',
    ways: [
      { how: 'Bring them up the ladder', who: [Moth, Yale], hurt: true, after: '% went up and down nineteen times. The robots missed eighteen of them.' },
      { how: 'Run the lift off our reactor', who: [Dutch, Tally], hull: -30, after: '% ran the cable. The lift came up, and a piece of our reactor deck came off.' },
    ],
  },
  'tale-courier': {
    art: 'crane-away',
    text: 'Crane’s running for her launch. She’s left her folder on the desk.',
    ways: [
      { how: 'Go after Crane', who: [Hask, Yale], hurt: true, also: 'Nobody plates their ships against you again', after: '' },
      { how: 'Go for the folder', who: [Moth, Tally], cr: 0, also: 'Crane gets away, without her notes on you', after: '' },
    ],
  },
}
// The two from before Mission 1. It's their own numbers and names there, and nobody's hurt for long.
export const firstFavours: Record<number, [Omit<Way, 'who'> & { who: number; scrap: number }, Omit<Way, 'who'> & { who: number; scrap: number }]> = {
  3: [
    { how: 'Pull the wreck in close', who: Teller, scrap: 1, hull: -15, after: 'Sira brought the wreck in against our side, a bit fast. % walked across.' },
    { how: 'Climb across on a line', who: Hask, scrap: 0, after: '% went over on a rope, and there was only room to bring back what we came for.' },
  ],
  5: [
    { how: 'Buy them back', who: Teller, scrap: 0, cr: 200, after: 'The thieves had already tried one. They were very pleased to see %.' },
    { how: 'Take them back', who: Grist, scrap: 0, hull: -20, after: '% carried out every charge but one. The thieves threw that one after you.' },
  ],
}
export const named = (text: string, name: string) => text.replaceAll('%', name)
