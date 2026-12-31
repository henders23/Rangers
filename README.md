# The Coyotes of Kestrel 9

A comic-book tactics game for laptop and desktop browsers with WebGL 2. Captain Brack and a crew of mercenaries fly Kestrel 9 through twelve missions in four acts: ship battles, squad fights, and the talk in the mess between them. It isn't made for phones.

Play it at https://rangers-indol.vercel.app. Every merge to `main` goes live there.

On `campaign/first-coyotes`, start with the [agent work plan](docs/FIRST_COYOTES.md) and [new intro storyboard](docs/FIRST_COYOTES_INTRO.md). The [earlier overhaul](docs/OVERHAUL.md) documents the previous campaign work.

## Run locally

Use Node.js 22.18+ or 24 and npm.

```sh
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Rules, story and presentation tests |
| `npm run build` | Type-checks and builds the static game into `dist/` |
| `npm run preview` | Serves that build |
| `npm run standalone` | Makes `portable/The-Coyotes-of-Kestrel-9.html`, the whole game in one file for offline play |
| `npm run duel` | Makes `portable/Kestrel-9-Dead-Zone.html`, one practice ship fight |

## Jump to a part of the game

These open the local or live game partway through. They play as a trial and leave your save alone.

| Address | Opens |
| --- | --- |
| `/?act=2`, `3` or `4` | The start of that act |
| `/?jobs=1` to `/?jobs=7` | The days before Mission 1, with that many of the seven jobs done |
| `/?job=tale-ring` | One small side job. The ids are in `src/favours.ts` |
| `/?after=2` to `/?after=12` | The mess after that mission |
| `/?after=2`, then `/?after=3` | Kestrel 9 as a rust bucket, then the night Munoz mends her: open Ship and press Munoz |
| `/?after=5&crew=rough` | The same, after a bad week: two dead, somebody hurt and somebody new. `crew=new` has only the new ones |
| `/?after=3&hull=40` | The mess with the ship badly hit |
| `/?after=2&hollis=new` | Before you know Hollis. She’s on when you open the map, and again when you land |
| `/?fight=tale-black&now` | The battle at Anchor-Point, with Dovi ringing almost at once. Without `now` he rings when there’s one ship left |
| `/?after=6&dovi=left` or `through` | What comes of it. `/?act=3&dovi=left` is the way into Mission 7 |
| `/?fight=tale-stand&now` | The last round of the last room. End the turn and Post Forty rings |
| `/?after=12&elsie=call` | The same call if you burn the ship. `elsie=on` and `elsie=off` are the endings, and `heart=line` is the room |
| `/?after=5` | Already at Anchor-Point. Press Get ready and Hollis calls |
| `/?after=6&hollis=off` | After Mission 6, without her. `late` is having got there too late, and `saved` is the usual |
| `/?fight=tale-water` | One fight, and one where the railgun jams. The ids are in `src/tale.ts` and the missions files |
| `/?fight=tale-water&gear=1` | The same, with bought guns and armour on everybody, and bought guns on the ship |
| `/?fight=tale-chase` | The black ship at the pulsar. The rules are in `src/star.ts` and the drawing in `src/duel/starlight.ts` |
| `/dead-zone.html` | The practice duel. Add `?ship=krell-ironclad` to choose the enemy |

## How it plays

- **Aboard there are three places**, always in the top left corner: Crew, Ship and Map. **Crew** is the mess, and it belongs to the boarding party: everybody there is somebody you can take on a mission. Press them to talk. The hurt are in a blanket, new people are on their feet, and the dead leave an empty chair and a photograph. Tap a portrait for somebody’s skills, kit and friends. **Ship** is where you repair or upgrade her, and where the people who work her are: Sira on the bridge, Juno at the radio, Munoz by the engines, and AX-4 at the airlock until it joins you. Press one to go and see them. **Map** is where you fly, take side jobs and use a port: it costs fuel, some lanes have raiders, and missions, guns, armour, ship parts and repairs are at particular planets. Side jobs you don't take are gone when the story moves on.
- **Ship battles** pause whenever you like. Pick an enemy system, fire or lock each gun, and send repair crews round your own ship. In bigger fights you first decide who takes on whom.
- **Small side jobs** are one page: what’s wrong, two ways to deal with it, who goes, and what it pays or costs. Nobody dies on one, but somebody can come back hurt.
- **Squad fights** take turns. Everybody has two actions. Cover, flanking and height decide the hit chance.
- **Training** on the title screen teaches both kinds of fight.
- The game saves itself in the browser between fights. Quit during a job and it never happened.

## Drawn ships

Thirteen more enemy ships are ready for new missions: Krell, Synth-Collective, Directorate and Architect. They're drawn rather than modelled, and listed in `src/duel/pictures.ts`. To use one, name it in a mission's `looks`, in the same order as `enemies`. `enemies` still decides how the ship fights.

```ts
enemies: ['raider', 'raider'],
looks: ['krell-ironclad', 'krell-blood-fang'],
```

To see one in the practice duel, open `/dead-zone.html?ship=krell-ironclad`. Outside the ship duel, the 3D views still show the model named in `enemies`.

## Where things are

| Path | What's there |
| --- | --- |
| `src/main.ts` | Screens, input, saving and the game loop |
| `src/tale.ts` | The campaign: missions in order, choices, side jobs, money and who's aboard |
| `src/favours.ts` | The small side jobs: the words, who can go, the pay and the cost |
| `src/missions*.ts`, `src/briefs.ts` | The writing for each mission, job and briefing |
| `src/pages.ts`, `src/act2.ts` to `src/act4.ts` | The comics |
| `src/aboard.ts`, `src/mess.ts`, `src/starmap.ts`, `src/helm.ts` | The screens between missions |
| `src/table.ts` | Who’s sat round the table in the mess, and what they’re saying |
| `src/voyage.ts` | Flying: fuel, lanes, raiders, what each planet sells |
| `src/deploy.ts`, `src/wing.ts` | Fights with several ships |
| `src/battle.ts`, `src/duel/` | Ship combat rules, and the console and pictures for it |
| `src/tactics.ts`, `src/battlefield.ts` | Squad combat rules and floor plans |
| `src/interior.ts`, `src/soldier.ts`, `src/playback.ts` | Drawing and moving the squad fights |
| `src/radio.ts`, `src/notices.ts` | What people say during a fight |
| `src/campaign.ts`, `src/roster.ts`, `src/command.ts` | The state underneath: ship, squad and upgrades |
| `src/save.ts`, `src/preferences.ts` | Saves and settings |
| `src/audio.ts` | Sound and music |
| `art/` | References for new comics, and [the brief for what still needs drawing](art/BRIEF.md) |

The old navy campaign was removed in December 2026. Its last version is commit `c59055d`.

## Credits

Soldiers and weapons were generated with Tripo, then cleaned, reposed and reduced in Blender by the scripts in `scripts/assets/`. The score was made with Suno. Voices and effects use ElevenLabs recordings, and OpenAI Sound provided the victory, hull, breach, thud, plasma, medical, warning, reload and movement recordings, plus the defeat sting, shield, impact, blade, transition and interface effects. See `public/THIRD-PARTY.txt`, and check each service's licence before any commercial release.

The ship models in `public/ships/` were supplied by the project, with lighter copies in `public/ships/light/`. Fonts are served locally through Fontsource. UI icons are from Lucide.

See [release checks](docs/PLAYTEST.md) before a release.

## Captain’s guide

Choose **Captain** for the full campaign, **Story** for the original forgiving combat rules or **Coyote** for a harder run with smaller recovery margins. Existing saves continue on Story. Trial links use Captain and never write to a campaign save.

- **On the bridge** choose an enemy compartment and use Lock all to start firing. The individual locks still work. In Captain and Coyote, concentrated hits build temporary armour. Move fire to another room to relieve pressure. Intercept redirects the battery towards the indicated compartment. Land a hit before the countdown expires to cancel the attack and exploit the opening. After mission two the Adjuster studies your recent hits. Check Signals to see what she knows.
- **Emergency orders** share a limited pool. Overload spends 10 hull for faster charging. Patch restores up to 25 hull while pausing recharge. Veil catches a special attack. Hover over an order for its cost.
- **On foot** use flanks, marks, pins or crossfire against hardened targets. Move the marked Ranger, brace or pin the shooter before ending the turn. Check the buttons beside the objective for room controls and paired actions. Bring Hask and Grist within four tiles of each other with an enemy in sight. Heal a different Ranger to establish trust on subsequent jobs.
- **Ship plan** opens eight compartments. Engineering fits one prototype at a time. Bunks shows relationships. The Brig offers a rescue if a Ranger was taken. The logbook can be printed to PDF or saved as a self-contained illustrated web page.
- **Redline** gives you three docking windows. Watch the blast and the radio room. At Halfway you have two clamps for three launches. Those choices affect later support. Inside the Harvester, each support order costs five ship hull. In the last stand it pins visible Husks and stops them getting up that round.

### Repeating the design checks

Run these from the repository root with Node 24 after installing dependencies.

```sh
npm test
npm run build
node scripts/balance.ts 20 Captain
node scripts/balance.ts 20 Captain --rival
node scripts/lineups.ts 20 Captain
node scripts/continuity.ts 20
```

The balance script runs 20 seeded attempts per encounter for each policy. Ship columns show wins for fixed Weapons, fixed Reactor and a responsive captain who changes targets, dodges and patches. The optional rival flag models a pre-existing preference for Weapons from mission three. Squad columns show wins and cumulative downed crew for basic orders and then for a squad using paired moves, speaker controls and fire support. These are isolated encounters with representative equipment and a chosen diplomatic history.

The continuity script carries combat damage, pay, upgrades, captivity, injuries and enemy memory across the story, checks save decoding at each checkpoint and fails if progression stalls. It bypasses map travel and shop location restrictions. It uses one decision path and does not measure human difficulty or test the browser.
