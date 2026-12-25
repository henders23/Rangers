# Artwork list

What needs drawing, and which pictures to redraw because nothing is happening in them. Based on looking at all 156 scene pictures in `public/comic` and checking where the code uses them. This is also the shot list that item 1 of [OVERHAUL.md](OVERHAUL.md) asks for.

## What's wrong now

- **Too many portraits of people standing still.** Most crew scenes are waist-up, at eye level, with the crew looking at a table, a screen or each other.
- **Ships float.** Most of the space pictures are one ship on an empty background. Nothing is hitting it, chasing it or falling off it.
- **The strongest moments have no picture.** Missions 10 to 12 are nearly all portraits with speech. The last battle, the ramming and the ending use pictures from earlier scenes.
- **Some pictures show the wrong thing.** These come first, because they undo the moment they're meant to sell.

| Moment | What the player sees now |
|---|---|
| Any lost mission, in the log | Juno typing at a terminal beside the Assessor (`bleeding`) |
| Crane is arrested, or one of the crew escapes from a cell | Moth in handcuffs on his first day (`cell`) |
| Kestrel 9 is stuck in the Harvester’s side | Brack on the mess floor after the quarrel (`alone`) |
| The Harvester blows up | Sira watching the stars go out (`starsout`) |
| Brack lets Vance’s badge go | Vance’s hand as he dies (`slack`) |
| “The end”, with the number who came home | Hask, Grist and Teller walking out alive, even if they died (`cover`) |
| A bakery ship, a last ferry, a travelling theatre | A palace ship, a hall of gold pillars, a fleet battle |

## What makes a picture land

1. **Draw the half second before or after.** The hand still reaching. The door not quite shut.
2. **Put something at stake in the frame.** The reader should see what could be lost without reading the caption.
3. **Show it on a face or a hand.** Somebody has to be frightened, straining, or trying not to laugh.
4. **Move the camera.** Tilt it, get low, get close, put something large in the foreground. No two medium shots in a row.
5. **Break the edge.** Sparks, paper, limbs and wreckage cut off by the frame.
6. **Keep the quiet ones quiet.** Loud pictures only work beside still ones. See the last section.

## Rules for every picture

- Dark ink, paper grain, heavy shadow and one strong light, like `fire`, `redline` and `quarrel`. The flat teal and orange `scene-` pictures are a different style, so replacing them also makes the game look like one book.
- Use the crew portraits as face references. No lettering in the art.
- WebP. Full pages 1600×900. Panels should match the panel’s shape in `src/pages.ts`. Portraits 880×1100.
- Leave the top fifth calm for speech. Keep faces out of the outer tenth, which gets cropped.
- **Redraws:** speech tails point at mouths by position. Keep heads where they are, or move the tails in the same change.
- **Who’s in it:** a picture can’t leave out somebody who has died or been captured. Name only people who must be there. Otherwise use strangers, helmets, hands or backs.
- Until a picture is drawn, the current one stays as the fallback.

## How much is here

| | Pictures |
|---|---|
| First batch: new, for wrong or missing big moments | 12 |
| Redraws with more action (second and third batches) | 37 |
| New story art | 34 |
| Conversations between friends, three panels each | 24 |
| Calls for help | 6 |
| **Total** | **113** |

## First batch: 12 pictures

These fix the wrong pictures and cover the biggest moments. **New** adds a file. **Redraw** replaces one.

| # | File | Used for | Draw this | The reader should feel |
|---|---|---|---|---|
| 1 | `pulled-out` New | Every lost mission, in the log | Two gloved hands haul a limp, helmeted Ranger over the lip of a shuttle that’s already climbing. A boot drags. Shots spark off the ramp. | That was close |
| 2 | `nine-out` New | Mission 2, you stayed | The sealed door is open a foot. Burnt survivors spill through it over each other, one Krell pulling a human by the collar. Fire fills the gap behind the last one. | Relief, and count them |
| 3 | `berth-run` New | Mission 4, Dovi’s people get out | The ship is already moving. Dovi leans out of the hatch, arm at full stretch, as a flour-covered baker jumps the gap. Others run behind. | Jump |
| 4 | `crane-cuffed` New | Crane is arrested | Crane, grey coat torn, holds both wrists out with a pen in her teeth. Her folder has burst and the pages are still in the air. | Got her, and she isn’t bothered |
| 5 | `crane-away` New | Crane escapes | Her launch tears free with the docking clamp still attached. She’s in the rear window, writing something down. | Furious |
| 6 | `broken-out` New | A captured crew member gets out | A cell door hits the floor. In the light behind it, one figure with a chair leg and a borrowed guard’s hat. Face in shadow, so it can be anybody. | A cheer |
| 7 | `ram` New | Mission 11, “Ram it” | Straight at us: Kestrel 9’s nose going into a closing black door, plates peeling back, the painted coyote on fire. | Hold on to something |
| 8 | `aground` New | Mission 11, stuck in the Harvester | Seen from inside. The ship’s crushed nose has come through the wall. Hanging lamps swing, and small figures drop out of a split in the hull with torches. | We’re in. Oh no |
| 9 | `last-stand` New | Mission 12, hold the room | No gravity. Black glass comes out of the walls. Munoz drags a cable hand over hand through the middle, and visored Rangers fire past on both sides. | Hurry up |
| 10 | `harvester-burns` New | The ending | The black shape splits open like a second sun. Ships from all three navies are thrown towards us, one shielding another. | It’s over |
| 11 | `badge` New | The ending | Very close. Brack’s open glove. The badge has just left it and is turning, with the fire reflected in it. | A lump in the throat |
| 12 | `the-end` New | Last page | Brack’s back in the doorway of the mess. Mugs on the table, coats on pegs, chairs pulled out. Somebody out of frame is throwing him a hat. No named crew. | Home |

## Second batch: action for the pictures seen most

Redraws. Each of these is used in several places, so one new picture improves many screens.

| # | File | Now | Draw this instead |
|---|---|---|---|
| 13 | `forgewindow` | Backs of heads at a window | The window cracks. A crane full of molten metal falls past, and workers run along the gantry below. |
| 14 | `scene-errand` | Three silhouettes standing | Three Rangers run bent double through a hangar with a crate, one looking back at us. |
| 15 | `scene-rangers` | Three silhouettes, from behind | The ramp drops. We’re on the ground looking up as boots hit the dirt around us. |
| 16 | `scene-convoy` | A row of ships | From a gunner’s seat: a hauler breaking in half, containers tumbling at the glass. |
| 17 | `scene-line` | A ship on a blank sky | Kestrel 9 side-on, engines too bright, with shots passing on both sides and a panel tearing away. |
| 18 | `scene-frigate` | A ship on a blank sky | The torn end of the frigate looms over a tiny shuttle threading through the wreckage. |
| 19 | `scene-scout` | A ship on a blank sky | A black claw closes over the cockpit window. The only light is the instruments. |
| 20 | `scene-gate` | Three ships on a blank sky | Two city guns turn to face us, barrels lighting up, with small ships scattering. |
| 21 | `scene-prize` | Two ships side by side | Boarders crossing on a line that’s just snapped. One hand is still on it. |
| 22 | `scene-bounty` | Two ships over a yard | Raiders swing in on cables, one grinning, seen through a hatch that’s closing too slowly. |
| 23 | `scene-voices` | One man standing in a hall | The same hall, but the pillars are faces calling out, and he’s leaning into the noise like wind. |
| 24 | `anchor` | Two fleets facing | One small ship between them as both sides open fire. |
| 25 | `scene-relay` | Dishes on a hill | A dish shears off its mount in a storm of sparks, with a figure running underneath. |
| 26 | `scene-signal` | An outpost on a rock | Somebody at the top of the ladder pulls the next one up. Something below is looking at them. |
| 27 | `chart` | Four people at a table | AX-4’s fist comes down on the chart. Mugs jump. Sira’s already pointing somewhere else. |
| 28 | `invoices` | Two robots talking | The paper gets away. It’s wrapped round the Assessor’s lamp and Tally’s hanging off the end. |

## Third batch: story panels that need more life

Redraws, in the order the player meets them. The words stay the same.

| # | File | Now | Draw this instead |
|---|---|---|---|
| 29 | `recruits` | A queue going up a ramp | Same queue, but from the front. Nineteen-year-olds laughing, and one looking back at a hand he’s just let go of. |
| 30 | `three` | Three soldiers in a row | All three mid-shout in the same rain, each lit by the others’ gunfire. |
| 31 | `hand4` | A ship on a blank sky | Kestrel 9 heels over hard and loses a panel doing it. |
| 32 | `graves` | Two people at the controls | Sira wrenches the ship aside as a dead cruiser fills the window. A frozen hand passes the glass. |
| 33 | `radio` | Two people beside a radio | The call light is in the foreground, huge. Brack’s reaching for the switch and can’t do it. |
| 34 | `glass` | Three figures at a distance | It has turned round. One of its three faces is screaming, another looks sorry. |
| 35 | `tape` | Everybody round a table | Tight circle of faces from below, as if from the tape machine. Moth’s backing out of the frame. |
| 36 | `lockdown` | Soldiers in a line | The door’s two feet from the floor and someone’s sliding under it. Pell doesn’t look round. |
| 37 | `standoff` | Two lines of people | Low, from behind Brack’s hand, an inch from his gun. Pell’s small and smiling between his fingers. |
| 38 | `finger` | AX-4 holding a finger up | AX-4 has a chair in one hand, caught mid-throw, and one finger up on the other. |
| 39 | `reading` | People round a slate | Juno’s face, slate-lit, as she reaches the line. Behind her a mug’s on its way to the floor. |
| 40 | `kit` | Moth and Brack getting ready | Brack yanks a strap tight and Moth’s feet leave the floor. |
| 41 | `beacon` | Sira at the controls | Sira’s over the seat back lunging for the throttle, Juno grabbing for something to hold. |
| 42 | `faces` | Crew at a window | Five separate close-ups cut by the window frame. The fire moves across them. Moth’s hand flat on the glass. |
| 43 | `bleeding` | Two people at a terminal | The terminal bites back. Glass spikes through the keys and Juno snatches her hand away. |
| 44 | `ladder` | Two people face to face | Teller’s finger is in Brack’s chest and Brack has taken a step back. Grist holds the book like a shield. |
| 45 | `pellcuffed` | Three people in a room | Brack slams the brass key on the table. Pell’s papers fly up, and for once his smile slips. |
| 46 | `drumdoor` | Two people at a door | The door buckles outwards on a beat. Vohn’s shoulder is against it, boots sliding. |
| 47 | `hears` | Hask holding their head | Hask’s rifle is coming up on its own. Teller’s hand is flat on the barrel, eyes on Hask’s. |
| 48 | `allradios` | Five people standing | Every screen bursts at once. Brack doesn’t flinch, and everybody else does. |
| 49 | `moving` | Two people at a map | The black stain has run off the map and over the edge of the table. Sira’s snatching her hands back. |

## New story art

### Missions 9 to 12

All portraits with speech at the moment.

| # | File | Scene | Draw this |
|---|---|---|---|
| 50 | `rusk-envoy` | Mission 9, Rusk volunteered | Rusk, napkin still tucked in, being marched up a ramp by two huge Krell. |
| 51 | `ironclads` | Mission 9, Vohn’s silent ships | Vohn’s fists on the window. Ironclads slide past, dark, near enough to touch. |
| 52 | `engines-stop` | Mission 10, everything stops | Two hundred ships going dark in a wave towards us. One rusty engine still lit. |
| 53 | `leave-it-on` | Mission 10, the calls for help | Juno’s hand on the volume. Brack’s closes over it. Every light on the desk is blinking. |
| 54 | `now` | Mission 10, everybody jumps | Hundreds of ships leaping at once, streaks of light, the moonlet coming apart beneath. |
| 55 | `wagon-run` | Mission 10, the ice wagons | Rangers sprint alongside a moving ice wagon under fire, one being dragged up by the arm. |
| 56 | `rota` | The night before | The Assessor unrolls a rota across Brack’s dinner. |
| 57 | `vances-badge` | The night before | Juno holds the badge out. Brack’s hand has stopped halfway. |
| 58 | `queue` | Mission 11, three navies | Human, Krell and Synth ships jammed nose to tail, gunners waving each other through. |
| 59 | `late-synths`, `late-humans`, `late-krell` | Mission 11, whoever you put last | The same bay three times: frantic refuelling, hoses everywhere, and Wray, Vohn or the Assessor shoving a crew along. |
| 60 | `cheering` | Mission 11, the speech | Gun decks of all three sides going mad. Juno laughs with her headset held away from her ear. |
| 61 | `in-the-pods` | Mission 11, Rusk’s sixty | Inside a pod, packed in. Rusk on the radio, quite calm. A shot has just starred the window. |
| 62 | `pods-covered` | You went back | Kestrel 9 swings broadside in front of the pods and takes the shot on a hotel door. |
| 63 | `pods-gone` | You didn’t | Pods out of the rear window, getting smaller. One radio light on the desk has gone out. |
| 64 | `mind-the-step` | Mission 12, inside | The corridor folds shut behind the last pair of boots. The way ahead has lamps on, like a hotel. |
| 65 | `every-call` | Mission 12, the voices | Hundreds of ghostly callers reach out of the glass towards Juno. The nearest is wearing a Post 40 badge. |
| 66 | `cable` | Mission 12, the choice | Munoz with the cable over one shoulder, already walking. |

### The ending

| # | File | Scene | Draw this |
|---|---|---|---|
| 67 | `backwards-and-on-fire` | You held the room | Kestrel 9 comes out of the fireball backwards, half a ship, one engine working. |
| 68 | `gone-late` | You burnt the ship | Seen from a shuttle window: the coyote on the hangar door, last thing left, going into the light. |
| 69 | `read-it-out` | Anybody died | Juno’s hands on the list. Behind, out of focus, empty hooks where the helmets go. |
| 70 | `carried-out` | Stokers or recruits saved somebody | Strangers carry a stretcher at a run through falling glass. The face is covered by a coat. |
| 71 | `they-just-stopped` | The war’s over | A trench. A Krell and a human have both put their guns down and look embarrassed about it. |
| 72 | `peace-talks` | Rusk lived | Rusk under a treaty table hunting for his lunch while two sides argue over it. |
| 73 | `another-job` | Last scene | Skarn slides a job across the bar. Brack’s hand comes down on it before the glass has stopped sliding. |

### People and consequences

| # | File | Scene | Draw this |
|---|---|---|---|
| 74 | `face-crane` | Crane’s portrait | Grey coat, folder, pen already moving. The look of somebody pricing your ship. |
| 75 | `crane-offer` | Crane comes aboard | She’s sat in Brack’s taped-up chair. He’s holding the money just out of reach. |
| 76 | `face-tamm` | The stokers | Dorrie Tamm in front, soot and goggles, Wick and Fen squeezed in behind. |
| 77 | `coolant-door` | You reached the stokers | An arm through a steaming hatch, gripping a Ranger’s wrist. |
| 78 | `wick-duct` | Only Wick got out | From inside the duct: Wick looking back down at two hands that have just pushed him. |
| 79 | `nine-recruits` | You reached the armoury | Nine young Krell burst through the guards behind a stolen slab of hull plate, hands clamped over each other’s ears. |
| 80 | `three-recruits` | Three got out | Three on a crate with room for nine. They don’t know what to do with their hands. |
| 81 | `berth-shut` | Nobody made it to berth nine | The hatch from inside, closed. A floury handprint on the glass. |

## Conversations between friends

Only Hask and Teller’s “Four seconds” is drawn. Eight more pairs have their own lines. Each needs three panels, and here the action can go in the first: **show the thing they’re talking about, then cut to the two of them joking about it.**

| # | File | Pair | First panel |
|---|---|---|---|
| 82 | `counted-twice` | Brack and Hask | Hatch closing, Brack’s boot jammed in it, Hask running |
| 83 | `ill-make-the-tea` | Brack and Teller | Teller’s hands, steady, deep in somebody’s armour under fire |
| 84 | `to-the-second` | Brack and Grist | Brack running back through smoke towards one red eye |
| 85 | `six-hundred-and-eight` | Hask and Grist | Grist’s gun roaring an inch over Hask’s shoulder |
| 86 | `down-for-two` | Teller and Grist | Teller running with a half-wrapped bandage streaming out |
| 87 | `still-warm` | Teller and Dutch | Dutch striding into sickbay with a smoking grenade |
| 88 | `last-clean-shirt` | Teller and Moth | Teller tearing a shirt with teeth, Moth looking at the hole |
| 89 | `door-was-clear` | Dutch and Moth | The door, and most of the wall, going past Moth’s head |

## Calls for help between jobs

All sixteen borrow a picture. These six fit worst.

| # | File | Call | Draw this |
|---|---|---|---|
| 90 | `call-ferry` | The last ferry | A circle wiped in a fogged window, and an eye at it |
| 91 | `call-theatre` | House lights | An actor dies magnificently to four hundred empty seats |
| 92 | `call-bakery` | Fresh bread | Loaves drifting through a hull breach, a baker trying to catch them |
| 93 | `call-tug` | Change of name | Grist scrapes the paint back. Our name’s on top of six others. |
| 94 | `call-incubators` | Unscheduled stop | A nurse with a coat round three small lights in a freezing cabin |
| 95 | `call-wedding` | Half a wedding | A bride in a spacesuit helmet hammering on our airlock with a bouquet |

## Leave these alone

They already work, either because something’s happening or because nothing should be.

- **Already moving:** `fire`, `redline`, `quarrel`, `run`, `promise`, `arrival`, `starsout` in its own scene, `warchief`, `bothsides`, `twoguns`, `turnguns`, `drumstops`, `cover`, `scene-echo`, `scene-prisoners`.
- **Right to be still:** `cake`, `slice`, `names`, `alone` in its own scene, `mug`, `slack` in its own scene, `chair`, `lookback`, `deskbrack`, `canteen`, `wraydeal`, `halfway-gone`, `cards`, `stitch`, the three `four-seconds` panels.
- **Not used anywhere:** `page1`, `page2`, `page3`, `page5` and `scene-ninth`. They can go.

## When a picture arrives

Look at it at 1280×720 and 1920×1080 with the speech on. Check the faces against the portraits, then the alt text, the portable build, and a campaign where somebody has died. Then mark it done here.
