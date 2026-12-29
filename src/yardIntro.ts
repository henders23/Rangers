import { virilon, warHistory, type Beat } from './pages.ts'

// An empty caption holds the picture for one beat. The reader can still pause or step back.
const panel = (picture: string, ...caption: string[]): Beat => ({ picture, lowLines: caption.length ? 1 : 0, caption })

export const yardIntro: Beat[] = [
  ...warHistory,
  ...virilon,
  panel('first-spark', '“I’m Grist. Put him on the table.”', '“Your arm’s hanging off.”', '“Then you’ll have to hold the light.”'),
  panel('yard-rifle', '“Coming, Grist?”', '“I can still hear somebody.”'),
  panel('yard-west', '“Your lines are east, Hask. I’m going west.”', '“I know. Slow down.”'),
  panel('yard-claim', 'KESTREL 9', 'Due for cutting at dawn.'),
]

export const yardLaunch: Beat[] = [
  panel('yard-launch'),
  panel('cloudbreak'),
  panel('first-orbit'),
  panel('first-window'),
  panel('crew-sira', '“I get off at Emberley.”', '“What do I call you?”', '“Sira.”'),
]

// Let the view settle before anybody speaks. The final frame waits for the player.
export const launchSeconds = [2.2, 2.4, 5, 3.5]

export const emberley: Beat[] = [
  panel('yard-dock', 'Emberley Station · Dock four'),
  panel('yard-juno', '“Kestrel 9, Juno on traffic. Your pilot left her bag at the gate.”', '“She’s getting off here.”', '“So she keeps telling me.”'),
  panel('crew-hask', '“That’s a Krell ship, Hask. You could be home by morning.”', '“I know.”'),
  panel('yard-caught', '“Sign here, Captain.”', '“Something wrong?”', '“Brack? Vance has you down as killed in action.”'),
]

export const carried: Beat[] = [
  panel('yard-carried', '“Whose side are you on?”', '“Yours. Let go of the rifle.”'),
  panel('crew-teller', '“Doctor, that Krell’s missed the last ship home.”', '“Then he can hold the light.”'),
  panel('room-ward', '“We could use a doctor, Teller.”', '“So could the six hundred people who live here.”'),
  panel('yard-coat'),
  panel('yard-relays', '“Munoz, how long can we fly with that knocking?”', '“Depends. Was that the good engine?”'),
]

export const quietNight: Beat[] = [
  panel('ward-stitches', '“Who put those in?”', '“Grist. A field Synth. The breakers haven’t seen it.”', '“Try the sisters at Saint Agnes. They kept the lists.”'),
]

export const gristReturns: Beat[] = [
  panel('yard-grist', '“I told you to keep the weight off that leg.”', '“I did. Give me the cell. You’re coming home.”'),
]

export const firstSignal: Beat[] = [
  panel('room-radio', '“Have you got a signals officer?”', '“No.”', '“I’ve noticed.”'),
  panel('first-crew', '“Patrol to all stations. Where did those damn Coyotes go?”', '“Juno. Play that bit again.”'),
  panel('night-dial', '“I can switch it off while you sleep, Captain.”', '“Leave it on. Take the knob off.”'),
  panel('yard-juno', '“Quiet a second.”', '“What is it?”', '“Raider down. One life sign.”'),
]

export const foundingScenes: Record<number, Beat[]> = {
  1: [
    panel('yard-tin'),
    panel('yard-instruments', '“Mind the instruments.”', '“Can you fly this thing?”', '“Can you?”'),
    panel('yard-light', '“Where are you going?”', '“Away.”', '“That’ll do.”'),
  ],
  2: yardLaunch,
  3: emberley,
  4: carried,
  5: [
    panel('engine-supper', '“Thought you said she was finished.”', '“Shut up a minute.”'),
    panel('engine-song'),
    panel('engine-ramp', '“Where are you going?”', '“You’re not taking her out without me.”'),
  ],
  6: [
    panel('yard-juno', '“Brack, it’s Juno. They pulled your hospital file.”', '“What did Teller tell them?”', '“To try the morgue.”'),
    panel('mess', '“How much are they offering?”', '“Nothing.”', '“Then why are we turning round?”'),
    panel('crew-hask', '“He didn’t ask us for anything either.”'),
  ],
  7: [
    panel('ward-closed'),
    panel('ward-brothers'),
    panel('ward-beds', '“How many beds?”', '“On the ship? Two, I think.”', '“We’ll need four.”'),
  ],
  8: [
    panel('room-ward', '“Sister, that’s a freight number.”', '“That’s how they shipped them.”', 'FIELD MEDIC  /  REASSIGNED TO GUNNERY'),
    panel('crew-hask', '“It was still looking for wounded when we left.”', '“Who gave them the right?”'),
  ],
  9: [panel('scene-frigate', '“…keep the weight off it. Next patient, please.”', '“Hask?”', '“That’s Grist. My turn.”')],
  10: gristReturns,
  11: [
    panel('crew-dutch', '“Dutch, you’ve been paid. Why are you still here?”', '“You measured me for a bunk.”'),
    panel('room-radio', '“Three short flashes. Wait. There they go again.”', '“That’s Juno. She’s using the landing lights.”'),
  ],
  12: firstSignal,
}

// First close the surgery, then make the passenger choice. The next conversation is aboard.
export function nextFoundingScene(leg: number, care: string, heard: string[], port: string) {
  const key = 'founders-' + leg
  if (!heard.includes(key) && foundingScenes[leg]) return { key, beats: foundingScenes[leg] }
  if (leg === 4 && port === 'tannery' && !heard.includes('founders-workshop'))
    return { key: 'founders-workshop', beats: [
      panel('engine-lamp', '“She’s finished.”'),
      panel('face-munoz', '“Hang on. Where did you get this engine?”'),
    ] }
  if (leg === 7 && care && !heard.includes('founders-stitches'))
    return { key: 'founders-stitches', beats: quietNight }
}
