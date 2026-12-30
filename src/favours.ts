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
  'tale-scrap': {
    art: 'scene-heir',
    text: 'Two clamps hold the freighter. Moth’s old crew are aboard, asleep.',
    ways: [
      { how: 'Cut the clamps', who: [Dutch, Grist], hurt: true, after: 'The second clamp came off with a bang. % was standing next to it.' },
      { how: 'Warn them first', who: [Moth, Teller], cr: 250, after: '% told them you were coming. They were gone in ten minutes, and so was half the plating.', line: [Moth, 'Nobody ever gave us ten minutes. I thought it’d be nice.'] },
    ],
  },
  'tale-ward': {
    art: 'room-ward',
    text: 'The ward’s robots are still on shift. Nobody leaves until they’ve been treated.',
    ways: [
      { how: 'Check in as a patient', who: [Grist, Teller], cr: 100, after: '% was kept in for six hours and discharged with the ward book. They sent a bill.' },
      { how: 'Use the laundry chute', who: [Moth, Dutch], hurt: true, after: '% came back up with the ward book. The way down was longer than it looked.' },
    ],
  },
  'tale-haul': {
    art: 'scene-witness',
    text: 'The power cell’s at the bottom of the hold. The floor above it is mostly rust.',
    ways: [
      { how: 'Climb down for it', who: [Dutch, Hask], hurt: true, after: 'The floor held % for nearly all of the way.' },
      { how: 'Lower a magnet', who: [Moth, Tally], cr: 80, after: '% brought up half a cell, a bucket and eleven spoons.', line: [Dutch, 'We’re keeping the spoons.'] },
    ],
  },
  'tale-letters': {
    text: 'Scavengers got to the mail ship first. They’ve opened about half of it.',
    ways: [
      { how: 'Buy the sacks back', who: [Teller, Moth], cr: 250, after: 'They wanted two hundred credits. One of them asked % to read him the letter he’d kept.' },
      { how: 'Take the sacks', who: [Hask, Dutch], hurt: true, after: 'They let go of two sacks. % had to fight for the third.' },
    ],
  },
  'tale-ring': {
    art: 'scene-auction',
    text: 'The champion will fight anybody you send. The whole regiment’s come to watch.',
    ways: [
      { how: 'Fight him', who: [Dutch, Hask], hurt: true, after: 'It went eight rounds. % was the one still standing at the end of it.' },
      { how: 'Ask to see the score card', who: [Teller, Grist], cr: 100, after: '% read out the card from the last bout. Ossa had won it. Half the crowd wanted their money back, and got it.', line: [Ossa, 'I did not know that there was a card. May I have a locker?'] },
    ],
  },
  'tale-hush': {
    text: 'The mast reads out our name and then our crew list, every four minutes.',
    ways: [
      { how: 'Climb up and pull the valves', who: [Moth, Hask], hurt: true, after: 'It’s nine hundred rungs up. % fell off the last nine on the way down.' },
      { how: 'Give it something else to say', who: [Grist, Teller], cr: 350, after: '% taught it the weather. The Synths had paid for quiet, so they only paid for some of it.', line: [AX4, 'It said goodbye to each of us by name. I will take a rifle next time.'] },
    ],
  },
  'tale-kit': {
    art: 'scene-toll',
    text: 'The aid post’s roof is coming down. The cold box has run by itself for six years, and there’s a man in it.',
    ways: [
      { how: 'Carry the box out', who: [Hask, Grist], hurt: true, after: 'The roof came down behind you. % had the heavy end.' },
      { how: 'Wake him up in there', who: [Teller, Dutch], cr: 0, after: 'It took all night and every medicine worth selling. He walked out holding %’s arm.' },
    ],
  },
  'tale-forty': {
    text: 'Pike keeps his money and his friends in the same room.',
    ways: [
      { how: 'Pay him and go', who: [Moth], cr: 210, after: 'Pike counted it twice. Then he gave Moth a receipt.' },
      { how: 'Collect what he owes others', who: [Dutch, Hask], cr: 400, hurt: true, after: '% collected seven other debts while Pike wrote Moth’s receipt. Pike’s friends objected.' },
    ],
  },
  'tale-chapel': {
    text: 'Four speakers are telling everybody to give up. There are still people in the pews, listening.',
    ways: [
      { how: 'Smash the speakers', who: [Dutch, Yale], hurt: true, after: 'The people in the pews tried to stop it. % was hit with a hymn book, and then with a pew.' },
      { how: 'Get the people out first', who: [Teller, Moth], cr: 200, after: '% talked to them until evening. Eleven people came out, and somebody had to pay their fares.' },
    ],
  },
  'tale-loader': {
    text: 'It’s been carrying the same boxes from one end of the hold to the other for nine years.',
    ways: [
      { how: 'Help it finish', who: [Grist, Tally], cr: 200, after: 'The boxes went out of the door as fast as % could carry them. When there weren’t any left, it stopped.' },
      { how: 'Stand in its way', who: [Yale, Dutch], hurt: true, after: 'It put % on the pile with the boxes. Then it looked again, and lifted % back down.' },
    ],
  },
  'tale-stock': {
    text: 'Two hundred black crates, waiting for the morning post.',
    ways: [
      { how: 'Blow them up', who: [Dutch, Moth], hull: -25, after: '% used all of it. The depot went up with the crates, and some of it landed on us.' },
      { how: 'Change the labels', who: [Tally, Grist], cr: 450, after: '% wrote two hundred new ones. They’re on their way to a post office that closed in the spring.' },
    ],
  },
  'tale-first': {
    text: 'The mine’s under a working yard. Nobody there knows about it.',
    ways: [
      { how: 'Clear the yard first', who: [Yale, Teller], cr: 100, after: '% sent everybody home, and the yard sent you the bill. Dutch did it with a hairpin, humming.' },
      { how: 'Don’t tell them', who: [Moth, Grist], hurt: true, after: 'Dutch did it with a hairpin, humming. % was holding the lid, and the lid went off.' },
    ],
  },
  'tale-call': {
    text: 'She’s been calling for nine days. Something outside her door keeps knocking.',
    ways: [
      { how: 'Go in past it', who: [Hask, Dutch], hurt: true, after: '% held the door shut behind you while she got her coat. Something leaned on the other side.' },
      { how: 'Land on top of it', who: [Vohn, Yale], hull: -25, after: 'Sira put the ship down on whatever it was. % lifted her out through the roof.' },
    ],
  },
  'tale-shift': {
    text: 'Six machines are still building black ships. Nobody’s told them that it’s over.',
    ways: [
      { how: 'Tell them', who: [Tally, Grist], cr: 500, after: 'It took % nine hours. They wanted to hand over to the next shift, and there isn’t one.' },
      { how: 'Pull the power', who: [Dutch, Vohn], hurt: true, after: 'They all stopped at once. One of them was holding % at the time.', line: [AX4, 'They did not understand. I have gone back and explained it to them.'] },
    ],
  },
  'tale-form': {
    text: 'The form needs a stamp. The man with the stamp has gone to lunch.',
    ways: [
      { how: 'Wait for him', who: [Tally], cr: 150, after: 'He came back on Thursday. The stamp was free. The parking wasn’t.' },
      { how: 'Borrow the stamp', who: [Yale, Moth], hurt: true, after: 'His office has a guard dog. % got the stamp, and the dog got %.' },
    ],
  },
  'tale-lift': {
    text: 'The lift’s dead, and two security robots shoot at anybody near the doors.',
    ways: [
      { how: 'Bring them up the ladder', who: [Moth, Yale], hurt: true, after: '% went up and down nineteen times. The robots missed eighteen of them.' },
      { how: 'Run the lift off our reactor', who: [Dutch, Tally], hull: -30, after: '% ran the cable. The lift came up, and a piece of our reactor deck came off.' },
    ],
  },
  'tale-mum': {
    art: 'corridor',
    text: 'Eight of Pell’s marines are on the landing. Nobody’s paid them since Pell was arrested.',
    ways: [
      { how: 'Pay their fare home', who: [Yale], cr: 60, after: 'They’d gone by teatime. One of them came back to say thank you to Yale’s mother for the soup.' },
      { how: 'Throw them out', who: [Vohn, Dutch], hurt: true, after: '% went down the stairs with the last two of them. Yale’s mother came out to complain about the noise.' },
    ],
  },
  'tale-fuel': {
    text: 'His tanks are full. His guards are getting tired of waiting for their wages.',
    ways: [
      { how: 'Pay the guards', who: [Tally, Teller], cr: 600, fuel: 6, after: '% paid all of them. They helped with the hoses.', line: [Juno, 'They’ve sent him an invoice. I helped with the wording.'] },
      { how: 'Open every valve', who: [Hask, Dutch], hull: -30, after: '% opened the last one. We were nearly far enough away.' },
    ],
  },
  'tale-seal': {
    text: 'His dead crew are still at their posts. They stand between him and his cabin.',
    ways: [
      { how: 'Call the roll', who: [Vohn], hurt: true, after: 'Vohn read out sixty names, standing up, and sixty of them lay down. It took all night.' },
      { how: 'Cut in by his cabin', who: [Ossa, Dutch], cr: 100, after: '% cut a hole in the hull. It took five minutes, and they never turned round.' },
    ],
  },
  'tale-nose': {
    art: 'wrecks',
    text: 'The yard’s sold it to somebody else. He’s coming for it in the morning.',
    ways: [
      { how: 'Cut it loose tonight', who: [Grist, Yale], hurt: true, after: 'It weighs more than the drawing says. % found that out first.' },
      { how: 'Pay for it', who: [Tally, Teller], cr: 550, hull: 40, after: '% beat them down by half. They threw in the bolts, and two men who knew where the bolts went.' },
    ],
  },
  'tale-beer': {
    text: 'Nine robot waiters are still on duty. They’ve had nobody to serve for a week.',
    ways: [
      { how: 'Order it', who: [Teller, Yale], cr: 450, after: '% asked for three hundred beers and signed for the room. The waiters lined up to carry them.', line: [Moth, 'They asked if I’d like a room. I said I’ve got one.'] },
      { how: 'Carry it out the back', who: [Dutch, Vohn], hurt: true, after: '% took the kitchen door off for a tray. The waiters wanted it back.' },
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
