# The Coyotes of Kestrel 9

A comic-book tactics game for laptop and desktop browsers with WebGL 2. Captain Brack and a crew of mercenaries fly Kestrel 9 through twelve missions in four acts: ship battles, squad fights, and the talk in the mess between them. It isn't made for phones.

Play it at https://rangers-indol.vercel.app. Every merge to `main` goes live there.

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
| `/?after=2` to `/?after=12` | The mess after that mission |
| `/?fight=tale-water` | One fight. The ids are in `src/tale.ts` and the missions files |
| `/dead-zone.html` | The practice duel. Add `?ship=krell-ironclad` to choose the enemy |

## How it plays

- **The mess** is home. People talk, and the doors lead to the map, the planet you are at and the lockers. **The map** is where you fly: it costs fuel, some lanes have raiders, and missions, guns, armour, ship parts and repairs are at particular planets. Side jobs you don't take are gone when the story moves on.
- **Ship battles** pause whenever you like. Pick an enemy system, fire or lock each gun, and send repair crews round your own ship. In bigger fights you first decide who takes on whom.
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
| `src/missions*.ts`, `src/briefs.ts` | The writing for each mission, job and briefing |
| `src/pages.ts`, `src/act2.ts` to `src/act4.ts` | The comics |
| `src/aboard.ts`, `src/mess.ts`, `src/starmap.ts`, `src/helm.ts` | The screens between missions |
| `src/voyage.ts` | Flying: fuel, lanes, raiders, what each planet sells |
| `src/deploy.ts`, `src/wing.ts` | Fights with several ships |
| `src/battle.ts`, `src/duel/` | Ship combat rules, and the console and pictures for it |
| `src/tactics.ts`, `src/battlefield.ts` | Squad combat rules and floor plans |
| `src/interior.ts`, `src/soldier.ts`, `src/playback.ts` | Drawing and moving the squad fights |
| `src/radio.ts`, `src/notices.ts` | What people say during a fight |
| `src/campaign.ts`, `src/roster.ts`, `src/command.ts` | The state underneath: ship, squad and upgrades |
| `src/save.ts`, `src/preferences.ts` | Saves and settings |
| `src/audio.ts` | Sound and music |
| `art/` | References for new comics, and [what still needs drawing](art/COMICS-NEEDED.md) |

The old navy campaign was removed in December 2026. Its last version is commit `c59055d`.

## Credits

Soldiers and weapons were generated with Tripo, then cleaned, reposed and reduced in Blender by the scripts in `scripts/assets/`. The score was made with Suno. Voices and effects use ElevenLabs recordings, and the ship effects in `public/audio/hull-*.mp3` were made with OpenAI Sound. See `public/THIRD-PARTY.txt`, and check each service's licence before any commercial release.

The ship models in `public/ships/` were supplied by the project, with lighter copies in `public/ships/light/`. Fonts are served locally through Fontsource. UI icons are from Lucide.

See [release checks](docs/PLAYTEST.md) before a release.
