# Comics still to draw

A brief for whoever draws next, person or agent. Written 24 December 2026, against main at `359db69`.

| Part of the game | State |
| --- | --- |
| Opening, Missions 1 to 6 | Drawn |
| Mission 7, opening | Drawn, except the last page |
| Rest of Missions 7 to 9 | **27 pictures needed**, listed below |
| Missions 10 to 12 | Being written. Add them under [Act 4](#act-4-missions-10-to-12) |
| Older pictures on briefing and result screens | [Replace when there's time](#later-the-older-pictures) |

Until a page is drawn, the game shows two portraits talking, so nothing is broken and pages can be done one at a time.

To check this list against the game, look in `src/act3.ts`. A beat with `cast:` in it is an undrawn page.

## What it has to look like

- Gritty British science fiction comic of the early 1980s, in the mood of "The VCs" from 2000 AD. Mood only: every picture is original, with no borrowed characters, ships or logos.
- Heavy black ink, dense scratchy hatching, deep shadows, muted painted colour, and one strong light source in each picture. Match `public/comic/scouts.webp`, `clement.webp` and `chart.webp`.
- It must look like a professionally published comic. Vary the distance: a wide shot, then a close one. Show crew in the background, on the ship, where the scene allows.
- Never use the same picture twice in the comics, and don't redraw a portrait as a panel.
- **No lettering in the art.** No balloons, captions, signs, numbers or panel borders. The game draws all of those. The one exception is the name KESTREL 9 on the ship.
- Leave the top third dark and quiet for balloons, and nothing important in the bottom right corner, where the buttons sit.

## Who's who

Send `art/comic-cast.jpg` with every request. It has a labelled face for everybody except the two marked with a star, who have their own pictures.

| Who | Looks like |
| --- | --- |
| Brack | Captain. Grey-haired, scarred man in worn white and orange armour. Often has a tin mug |
| Hask | Deep blue Krell with a crest and orange eyes, dark purple armour |
| Teller | Medic. Lean face, short dark hair, green coat, grey scarf, apron |
| Grist | Huge rusty white robot, box head, one big red eye. Carries a tiny notebook |
| Sira | Pilot. Lilac Krell with a swept crest, green cloak |
| Dutch | Big bald woman, goggles on her forehead, burn-scarred cheek, red leather collar |
| Juno | Young woman, black hair tied back, headset, cream armour |
| Moth | Young man, spiky blond hair, scarred face, combat vest |
| Yale | Brown-skinned woman, cropped dark hair, olive green armour |
| Tally | Small thin robot clerk, round spectacles, paper tape from its mouth, account book |
| Vohn | Krell war-chief. Big, grey-green, scaled, in bone and rusted red armour |
| Admiral Wray | Dark-skinned woman in her sixties, short white hair, navy greatcoat over armour |
| Major Pell | Slim, very neat man, black high-collared uniform, black gloves |
| Munoz | Chief engineer. Brown-skinned woman, curly grey-streaked hair, goggles up, overalls, often at a pipe. `face-munoz.webp` |
| Skarn | Very old brown Krell broker in a fur collar, tired eyes, by lamplight. `face-skarn.webp` |
| Captain Rusk | Heavy, tired man, sandy hair, glasses pushed up, dark naval coat |
| Brother Clement * | Thin, bald, scrubbed pink, wide smile, white robes, yellow rubber gloves. `clement.webp` |
| The Assessor * | Tall green robot like a filing cabinet, one white lamp for a face. `assessor.webp` |
| The caretaker | **Never shown.** It's a voice. Show what it does: black glass growing through machines, every screen lit at once |

Kestrel 9 herself is `art/ships/kestrel-9-exterior.webp`, and `public/comic/cover.webp` shows her with her name on.

## Act 3: Missions 7 to 9

Each table is one set in `src/act3.ts`, in the order it's read. "File" is the name to save under in `public/comic/`. "Cut" is a page layout from `cuts` in `src/pages.ts`, and "whole page" means `scene(...)`. The layouts are suggestions.

The words are already in `src/act3.ts`. Keep them as they are.

**Priority:** if you can only draw a few, do `borrow`, `facing` and `allradios` first. They're the three big moments.

### `forge`, last page. Everybody is about to shoot at them

| File | Shape | Page | Picture |
| --- | --- | --- | --- |
| `helm` | 16:9 | Whole page | Sira at the controls looks back over her shoulder. Brack leans on her seat with a mug, unimpressed. Through the windscreen, clean white ships on one side and boxy green robot ships on the other all turn their guns this way, lit by the burning forge |

### `furnace`. Why the Star-Forge is dying

Page: cut `bigRight`, in this order.

| File | Shape | Picture |
| --- | --- | --- |
| `reactor` | 3:2 | Juno jabs a finger at a wall of old dials in the furnace hall. The Assessor stands stiffly behind her, looking the other way |
| `invoices` | 3:2 | Tally holds a long strip of paper up to the Assessor, who is three times its height. Robot clerks at their desks have stopped to stare |
| `controls` | 1:1 | The forge's great control desk, split open. Black glass has grown through it like roots, and has been there a long time. The Assessor's lamp lights it. Brack crouches to look, hand on his rifle |

### `price`. The Synths want to borrow Grist

Pages: `form` and `borrow` side by side in cut `pair`, then `ladder` as a whole page.

| File | Shape | Picture |
| --- | --- | --- |
| `form` | 1:1 | The Assessor pulls open one of its own chest drawers, and a paper form unrolls across the floor to Brack's boots |
| `borrow` | 1:1 | **Priority.** The Assessor looks down at Grist, who holds its tiny notebook in both huge hands. Rows of robot clerks lean in to see. It should be touching, not a joke |
| `ladder` | 16:9 | Kestrel 9's boarding ramp. Teller, close up, rounds on Brack, furious. Far behind them Grist waits alone between two tall Synths, small for once |

### `ringcity`. Castigon's guns turn on their own admiral

Grist may be away from here until Mission 9, so **keep Grist out of every Mission 8 picture**.

Pages: `castigon` as a caption picture, then the other four in cut `zagzig`.

| File | Shape | Picture |
| --- | --- | --- |
| `castigon` | 16:9 | Wide view of a battered city built as a ring round a pale tan planet, with a bite taken out of it by an old war. Thousands of lit windows, huge guns along the rim, and one grand old hotel. Kestrel 9 is small in the lower left. Leave the top left dark for the captions. Replaces `world-ring` in this beat only; the map still uses that file |
| `hoteltalk` | 3:2 | A steel corridor on Kestrel 9, with a polished wooden hotel door riveted into the wall. Moth points at it. Dutch puts a finger to her lips. The door is in `hoteldoor.webp` |
| `wraycall` | 2:1 | Wray's tired face, huge and pale blue, on the bridge screen. Brack looks up at her, seen from behind, arms folded |
| `gunsturn` | 2:1 | Juno turns from an orange radar screen, alarmed. Yale stares out of the window, where a row of enormous guns is swinging round, all the same way |
| `tidying` | 3:2 | Pell alone in a dark gun-control room, hands folded, far too calm. Small screens behind him each show a gun. Thin black glass threads creep over one shoulder of his spotless uniform |

### `gridkey`. The key's out, but two guns are still awake

Page: cut `pair`.

| File | Shape | Picture |
| --- | --- | --- |
| `pellcuffed` | 1:1 | The wrecked gun-control room. Pell, in handcuffs, straightens a stack of papers on a broken desk. Brack stands over him with a big brass key. Yale watches from the door |
| `twoguns` | 1:1 | From behind Sira and Brack in the cockpit: two colossal guns fill the windscreen, turning until the barrels point straight at us, one red light on each |

### `bargain`. Wray, Vohn and Redline-9

Redline-9 was a battle. The Krell were leaving when Wray gave the order to fire, and thousands died on both sides. It's played straight.

Pages: `wraydeal` as a whole page, then `facing`, then `secondpage`, each a whole page.

| File | Shape | Picture |
| --- | --- | --- |
| `wraydeal` | 16:9 | The faded ballroom of the grand hotel, cracked chandelier, sandbags at the windows. Wray pours Brack a cup of tea at a long bare table. Her cruisers hang in the sky outside |
| `facing` | 16:9 | **Priority.** Vohn and Wray face to face across the table, Krell warriors behind one and officers behind the other. Neither looks away. Wray looks ashamed, not angry. Brack sits between them, in the middle distance |
| `secondpage` | 16:9 | Juno, close, shows Brack a page on a glowing slate, keeping her voice down. Behind them, out of focus, Wray stands alone at the window with her back to us |

### `drift`. On the way to the Krell fortress

The second picture depends on the player's choice in Mission 7, so both versions are needed.

Pages: `citadel` as a caption picture, then cut `bigRight` with `namesread` or `quarter` first, `lunch` second and `ownships` third.

| File | Shape | Picture |
| --- | --- | --- |
| `citadel` | 16:9 | An ancient Krell fortress of iron and bone, all spires and hanging banners, wedged into an asteroid belt. Violet light in its windows. Kestrel 9 is tiny in front of it. Leave the top left dark for the captions. Replaces `world-drift` in this beat only |
| `namesread` | 3:2 | For the choice `lent`. Grist is home, sitting in the medbay with its notebook worn to rags. Teller has a hand on its arm |
| `quarter` | 3:2 | For the choice `shared`. **No Assessor aboard:** it's on a screen, lamp blazing. Tally stands in front of it beside a chest of coins, caught out and rather pleased |
| `lunch` | 3:2 | Rusk stands on Kestrel 9's deck with a kitbag and a napkin still tucked in his collar. Brack looks him up and down |
| `ownships` | 1:1 | Vohn grips the rail at the bridge window, shaken. Outside, a line of Krell warships hangs dead still, facing us. Hask stands beside him, head tilted, listening |

### `warhall`. The door, and the drum behind it

Page: cut `pair`.

| File | Shape | Picture |
| --- | --- | --- |
| `drumdoor` | 1:1 | A towering door of iron and bone, open a crack, with violet light and dust shaking out of it. Vohn and Brack in front of it, small, weapons up |
| `hears` | 1:1 | Close on Hask, eyes shut, one hand pressed to the side of the head. Teller faces Hask, calm and very near, not reaching for her gun |

### `weaklink`. The caretaker sets off

Pages: `drumstops` as a caption picture, then the other two as whole pages.

| File | Shape | Picture |
| --- | --- | --- |
| `drumstops` | 16:9 | Inside the War-Hall. A war drum the size of a house, split across the skin, black glass spilling out of it. Dust hanging in the air. The squad stands tiny below. Leave the top left dark for the captions. Replaces `starsout`, which is already used in Mission 6 |
| `allradios` | 16:9 | **Priority.** Kestrel 9's bridge in the dark. Every screen, lamp and radio has come on at once, the same cold white. Brack stands in the middle of it, facing them. The crew have frozen behind him |
| `moving` | 16:9 | Juno and Sira lean over the glowing star map. A black stain is spreading across it. Three small ship markers stand in its way. Juno has her hand over her mouth |

## Act 4: Missions 10 to 12

The words are in `src/act4.ts`. Nothing here is drawn. The end matters most: it's the last thing anybody sees.

### `dampening`. The Harvester turns up, and Brack leaves the radio on

Eleven years ago Brack was told to switch off a call for help. This time he doesn't. That's the picture to get right.

| File | Shape | Picture |
| --- | --- | --- |
| `harvester` | 16:9 | A black moon, cracked with dull red light, hanging over two hundred tiny drifting boats with their lights out. Leave the top left dark for the captions |
| `leaveiton` | 3:2 | **Priority.** Juno's hand on the volume dial of a radio covered in blinking call lights. Brack's gauntlet is over hers, stopping it. The same angle as `picket`, the other way round |
| `kettle` | 3:2 | Brack at the bridge window with a mug, the Harvester filling the glass |

### `relay`. An old mast on a moonlet

| File | Shape | Picture |
| --- | --- | --- |
| `ducks` | 3:2 | Wray on her bridge, a whole fleet dead in space behind her |
| `moonlet` | 16:9 | A crumbling dish on a bare rock, the shuttle landing beside it |

### `quiet`. The night before

| File | Shape | Picture |
| --- | --- | --- |
| `waiting` | 16:9 | Three navies side by side at Anchor-Point, nobody shooting. Kestrel 9 small in front |
| `stairs` | 3:2 | Wray and Vohn next to each other at a window, not looking at each other |
| `rota` | 3:2 | The Assessor holds up a long printed rota. Brack doesn't look at it |
| `badge` | 3:2 | **Priority.** Vance's bent Directorate badge in Juno's palm, held out to Brack |

### `muster`. The charge

One of three people says that they'll be late: the Assessor, Wray or Vohn. It depends on Mission 9, so that page needs three versions, or stays as it is.

| File | Shape | Picture |
| --- | --- | --- |
| `queue` | 16:9 | Human, Synth and Krell ships in one long line behind Kestrel 9, facing the Harvester |
| `speech` | 3:2 | Brack at the microphone, looking as if he'd rather not |
| `cheering` | 3:2 | Sira and Juno, with cheering faces of all three peoples on the screens behind |

### `pods`. Rusk's ship comes apart

| File | Shape | Picture |
| --- | --- | --- |
| `wayin` | 3:2 | The last pylon bursting, and a jagged door in the Harvester starting to close |
| `rusk2` | 3:2 | **Priority.** Rusk strapped in a lifepod with nine others, burning wreckage through the porthole. Also replaces `scene-echo` |

### `aground`. Parked

| File | Shape | Picture |
| --- | --- | --- |
| `rammed` | 16:9 | **Priority.** Kestrel 9 stuck nose first in the side of the Harvester, a third of her outside |

### `inside`. The walk in

| File | Shape | Picture |
| --- | --- | --- |
| `corridor` | 16:9 | Four small figures with torches in a corridor of black glass that bends the wrong way |

### `voices`. The middle

| File | Shape | Picture |
| --- | --- | --- |
| `middle` | 16:9 | **Priority.** A huge dark hall of black glass columns, a faint face or a call light in each one. Brack alone in front. Replaces `scene-voices` here |
| `cable` | 3:2 | Munoz with a thick cable over her shoulder, looking back at the way out |

### `ending`. The end

It changes with who's left. Kestrel 9 is burnt in one version and saved in the other. In the second one, up to three of the squad may have died, so don't put any fighter but Brack in a picture that both versions use. Sira, Juno, Munoz, Wray and Skarn are always alive. Rusk is only alive if you went back for the pods.

| File | Shape | Picture |
| --- | --- | --- |
| `secondsun` | 16:9 | **Priority.** The Harvester goes up like a sun behind three fleets. No Kestrel 9 |
| `list` | 3:2 | Juno reads from a sheet of paper. Brack listens with his eyes shut |
| `shelost` | 3:2 | Ship burnt: Moth and Munoz at a shuttle window, firelight on their faces |
| `sheout` | 3:2 | Ship saved: Kestrel 9 backing out of the fire with no nose |
| `farewell` | 16:9 | **Priority.** Brack's open glove, and Vance's badge floating away from it into the dark. Leave the top left dark for the captions |
| `drinks` | 3:2 | **Priority.** Brack in a chair with a drink, Skarn on a screen in front of him, for the last line of the story |

## Later: the older pictures

These come from the game before the Coyotes, in a flatter, teal and orange style. They still stand in on briefing and result screens in the new campaign. Each needs a 16:9 picture in the new style. Save it under a new name and change `picture:` where it's used.

| Old picture | Where it's used | What to show |
| --- | --- | --- |
| `scene-convoy` | Missions 1, 2 and 5 | It stands in for three places: a dead convoy, a minefield and a Synth convoy. Draw one for each |
| `scene-witness` | Mission 1, the wreck | A flagship broken in half, seen from the shuttle |
| `scene-frigate` | Mission 2, the frigate | Vance's wreck, from `art/ships/vance-frigate-wreck.webp` |
| `scene-rescue` | Mission 2, ninety seconds | A jammed door with sparks round it, and faces at its little window |
| `scene-errand`, `scene-line` | Mission 2, results | Nine survivors in Kestrel 9's hold; Kestrel 9 running, engines full on |
| `scene-signal`, `scene-scout` | Mission 3 | A frozen listening post; a black ship half seen in the dark |
| `scene-line`, `scene-seal` | Mission 4 | Kestrel 9 breaking out of dock; a locked slate on a table |
| `scene-prize`, `scene-relay`, `scene-ledger` | Mission 5 | A Synth carrier dead in space; the ledger going out on every channel; Wray sitting down with the ledger |
| `scene-gate` | Mission 7, if it goes badly | The two fleets round the forge, cheering as Kestrel 9 limps off |
| `scene-gate`, `scene-relay`, `scene-seal` | Mission 8 | The two guns still awake; Wray's name cleared on every screen; the sealed control room |
| `scene-voices` | Mission 9, the War-Hall | The hall seen from its door, drum at the far end |

`grep -n "'scene-" src/missions*.ts` finds every use. The lines with `art:` are side jobs, which borrow the same pictures and could have their own.

## Making a picture

Any tool will do if it can take reference pictures and the result matches. What has worked:

- **ElevenLabs**, model `gpt-image-2.5-sunburst`, medium quality, with `art/comic-cast.jpg` as the reference. Four pictures on one 2x2 sheet at 4K, 3:2, cost about 440 credits. This made most of the live pages.
- **Canva**, with the cast sheet and one finished panel as references. A very good match, one picture at a time. Its trial allowance ran out after a handful.
- For a hard composition, paste a rough layout together first and have it inked. `art/title-layout.jpg` is the one the title screen was made from.

Check what credits are left before starting, and don't buy any without asking Paul.

A request that worked, to copy:

> One comic panel, drawn in exactly the same hand as the second reference image: gritty early-1980s British science fiction comic, heavy black ink, dense scratchy hatching, deep black shadows, muted painted colour, one light source. Use the character sheet (first reference) for faces.
>
> Scene: *(the picture from the table, with a line on how each person looks)*. Leave the top third dark and empty.
>
> One single picture filling the frame. No panel borders, no text, no lettering, no speech balloons.

## Putting a page in the game

1. Save the picture in `public/comic/` as webp, at most 1500 pixels wide, quality about 86.
2. In `src/act3.ts`, swap the `cast` beat for a drawn one. `forge` in the same file shows a whole page, a two-panel page and a caption picture. Measures are pixels on a 1600 by 900 page.
3. Somebody who isn't in the picture speaks with `wire(...)`, a yellow radio box.
4. Keep balloons off faces, in reading order, with tails that don't cross and point at the mouth.
5. Look at it at both sizes, 1280x720 and 1920x1080. The game is desktop only. `node art/tools/pages.cjs act3 forge` photographs a whole set.
6. Run `npx tsc --noEmit`, `npm test` and `npm run build`.
7. Delete its row here, in the same pull request.
