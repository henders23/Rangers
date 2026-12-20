# Rangers

Captain RNS Vanguard across the Meridian frontier. Track a missing convoy, take an independent rescue contract, or join a patrol under fire. This is a space campaign for laptop and desktop browsers with WebGL 2.

[Campaign design and roadmap](docs/CAMPAIGN.md)

![RNS Vanguard at Vela Anchorage](docs/vela.jpg)

## Portable desktop build

Run `npm ci` followed by `npm run standalone`. The generated `portable/Rangers.html` embeds the game, fonts, ship models and artwork for offline play. Open it in a WebGL 2 desktop browser. If local files are restricted, use the web build below. Browsers can store checkpoints separately for each file path and site. Export a save before moving between them.

## Run locally

Use Node.js 22.18+ or 24 and npm. Install from the lockfile and start Vite.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm test` for simulation tests, `npm run build` to type-check and build the static game, and `npm run preview` to serve that build. Deploy the contents of `dist/` at the root of a web origin.

## Captain's quick start

- **Bridge** — Drag to inspect the ship. Scroll to zoom. Click the rotation hint to reset the camera. The sound control enables synthesized effects.
- **Mission board** — Start *The Silent Convoy* for a solo ship duel. *Hold the Line* starts a five-ship battle. *A Debt of Stars* takes you to Vela for a squad mission. The sector map also lets you travel directly. Each jump between connected stations takes a day.
- **Ship combat** — Starts paused. Press Space to engage or pause. Click an enemy readout and select Hull, Weapons or Shields. Batteries fire automatically. Use minus to free reactor power, then plus to assign it. Each point adds battery speed, 1 shield per second or 11% evasion. Press T to fire a shield-piercing torpedo. Three are available per battle with six seconds between shots. Knocking out weapons reduces incoming damage. Destroying the generator strips shields and stops regeneration. Destroy or capture every hostile vessel. **Turn broadside** adds 4 battery damage while taking torpedo tubes and evasion offline. **Face bow** restores them. Turning resets battery charge and needs working engines.
- **Boarding** — Click a Ranger or use 1–3. Click a blue square to move up to three steps by default or click a red drone to shoot. The percentage is the hit chance. Each unit gets two actions per round. Orthogonally adjacent crates give 25 percentage points of protection against non-adjacent fire. Brace adds 25 for one enemy phase. Striped walls block sight. Press W to spend your remaining actions on overwatch and shoot a moving drone. The medic can heal once per round. E ends your turn. Clear the deck on rescue and relay missions. A ship capture requires control of the bridge.
- **Shipyard** — Repair damage and buy upgrades with mission credits. Shields and ammunition replenish between missions. The log records your decisions.

The game saves automatically in local storage at station checkpoints. Reloading during combat returns you to your last checkpoint. Settings → New campaign replaces the save after confirmation. **Export save** downloads a JSON backup. **Import save** previews the day, station, credits and escort count before replacing your current campaign. Settings stay local to the browser.

## Combat visuals

Jump to **Vela Anchorage** to see the ringed planet. Each station has its own orbital panorama. In ship combat, a blue shell marks a shield impact. A torpedo pierces the shield. Disabled escorts throw sparks and can return for repairs. A captured ship leaves the fight intact. Space or Escape skips the last explosion.

![Vanguard and the Corsair trading fire in The Silent Convoy](docs/combat.jpg)

Choose **Squad → Lifeline** to see the rescue deck. Rangers follow the actual route between crates, pivot to fire and brace under fire. An overwatch shot can interrupt a hovering drone while it moves. A gold ring marks the selected Ranger. A green pulse indicates healing.

![The Lifeline rescue deck with armored Rangers and security drones](docs/boarding.jpg)

## Desktop settings

- **Graphics** toggles between high detail and lighter laptop meshes. The lighter set uses about 2.4 MiB across all five models. Each model stays below 30,000 triangles. Laptop mode caps rendering at one physical pixel per CSS pixel, turns off deck shadows and reduces debris counts.
- **Motion** follows the operating system or reduces motion explicitly. Reduced motion shows the result of each action immediately and skips explosions. **Contrast** adds distinct outlines to tactical tiles. Sound is optional and has an effects volume control.
- **Controls & shortcuts** lets you reassign ten actions to letters, digits or Space. Choosing a used key swaps bindings. Escape cancels.

Run `npm run balance` for a reproducible comparison of combat tactics. See [release checks](docs/PLAYTEST.md) for results and remaining hardware tests.

## Campaign

Each run has nine story missions across three acts. The mission board keeps optional contracts available between story operations and after the ending.

1. **The Silent Convoy** follows a distress call to Meridian Gate. Your gate policy grants access to a different lead and improves standing with the Patrol or Choir.
2. **The First Signal** traces the crossing back to its engineer. Rescue the witness, capture the memory vault and choose a partner.
3. **Borrowed Light** opens with a mission specific to your alliance. Your partner reinforces the final battle. Choose a custodian or give every port its own key.

Older campaigns that completed the crossing continue into Act II. Decisions save at the station. If you reload while deciding, the choice reopens without paying the mission reward twice.

## The living frontier

![The six stations on the frontier chart](docs/chart.jpg)

Open **Sector map**. Select a planet to preview the shortest route and press **Jump**. A hop takes one day. Missions and rest each take a day too. An SOS marks an attack. Launch the local defense contract before the stated day or raiders take the docks. Liberation is harder and pays more. Emergency repairs, travel and mission access remain open everywhere.

A civilian freighter moves daily and replenishes one unit of station supply. Meet it in port to sell charts or fund a full delivery. Every capital ship upgrade uses one supply. Local missions raise standing with the station faction. At +2, upgrades cost 20% less. Negative standing costs 20% extra. A patrol moves every two days and sends a frigate to battles at its current station outside Meridian.

## Boarding squad

Open **Squad** at a station or select the team in a mission briefing. Deploy three Rangers. Vale specializes in close combat, Kesh has the longest range and IX-7 heals. Hire Rook for heavy fire, Sira for speed and shots through cover, or AX-4 for two overwatch shots. Select a reserve and choose whom to replace.

![Squad management and specialist equipment](docs/squad.jpg)

- Plating, a smart sight or jump boots can be equipped one at a time. Each purchase stays with that Ranger. Switch back to owned equipment for free.
- A successful tactical action earns 30 XP per deployed Ranger, plus 10 per kill and 5 per heal or objective action. Promotions at 40, 100 and 180 XP each add 1 HP and four percentage points of accuracy. Lieutenants also deal one extra damage.
- Finishing at half health or lower costs one day of recovery. A downed Ranger needs two days. Swap in a reserve, travel, fight a ship battle without boarding or rest for free. Withdrawal still counts for injuries.
- **Lifeline** is a repeatable rescue at any port. Spend one action beside or on the gold marker, return the carrier to the green airlock and spend one action to extract for 350 CR. If the carrier falls, pick up the engineer where they fell. Surviving drones can be left behind.

Earlier saves retain their campaign and fleet. The starting squad joins at Rookie rank.

## Capture a capital ship

Start **Take It Intact** at Haven Station. This optional contract is available on existing saves, even after the ending. Press **Space** to engage. Vanguard targets the Warden’s shield generator and weapons in sequence. You can prioritize weapons to prevent the first piercing salvo. On other ship missions, press **B** to prepare boarding or target those systems manually.

1. **Protect the shuttle.** Open **Damage control** with **D** to pause. Select Alpha or Bravo, then a compartment. Crews repair their assigned room as combat runs. Fires cost one hull per second and take four seconds to extinguish. Breaches take six seconds. A hangar breach forces the squad into a tight formation at the aft hatch. Other hits can slow guns, halt shield regeneration or disable evasion.
2. **Disable the target.** Combat pauses when the target still has hull but its weapons and shield field are down. A destroyed shield generator also weakens its security drones. Press **B** to launch. On optional captures you can resume fire instead.
3. **Seize the bridge.** Reach the gold console or an orthogonally adjacent tile with a Ranger who has one action left. Click **Seize bridge**. You can win while defenders are still active.
4. **Return to command.** The fleet clock stops during boarding. If enemies remain, press **Space** to resume the same battle. Complete the mission to keep the captured ship, earn a 250 CR salvage bonus and record the capture in the log. There is one shuttle per engagement. Extracting or losing the squad forfeits the bonus and returns you to battle, or ends a capture-only mission without a payout.

## Fleet command

Open **Fleet** or press **F** at a station. Select a captured ship and drag to inspect its 3D model. The first two available escorts deploy automatically. Move one into reserve to make room for another ship. Friendly patrol frigates use separate slots.

![Fleet command showing captured ships and their hull condition](docs/fleet.jpg)

| Order | Behavior |
| --- | --- |
| Attack | Fire at Vanguard’s selected target and subsystem. Attackers occasionally draw return fire. |
| Screen | Intercept incoming volleys, absorb damage with armor and return fire at half strength. |
| Hold | Withdraw from weapons range. The escort neither fires nor takes hits. |

Orders can change during a tactical pause or live combat. Every sortie starts in Attack. While the squad boards a target, escort orders, firing clocks and hulls freeze along with the rest of the fight.

- **Warden** carries the heaviest armor. **Corsair** has the fastest reload. **Veyri Lance** hits hardest per volley.
- New captures retain their remaining hull percentage. Damage to your escorts persists after victories, losses and withdrawals. Disabled ships return to reserve. Repairs cost 3 CR per hull point and can be partial.
- **Frontier Patrol** launches from Fleet command at any station. The next hostile pair rotates after a win. Each victory pays 480 CR, plus the usual bonus for a capture. The patrol stays available after the campaign ending.
- Older local saves restore ships recorded in the captain’s log at 75% hull. Previous versions did not store their condition. Migration preserves credits, story choices and prior rewards.

## Project layout

| Path | Responsibility |
| --- | --- |
| `src/story.ts` | Later acts, alliance routes and endings |
| `src/campaign.ts` | Station economy, mission definitions, progression and rewards |
| `src/frontier.ts` | Travel, deadlines, occupation, supply and diplomacy |
| `src/fleet.ts` | Captured ships, roster, repairs and repeatable patrols |
| `src/roster.ts` | Recruitment, loadouts, injuries, promotions and Lifeline |
| `src/preferences.ts` | Desktop controls and presentation settings |
| `src/save.ts` | Station checkpoint validation and migration |
| `src/battle.ts` | Ship systems, power, fleet simulation and victory conditions |
| `src/engineering.ts` | Crew assignments, compartment damage, fires and repair clocks |
| `src/tactics.ts` | Grid movement, cover, damage, AI and squad abilities |
| `src/playback.ts` | Timed poses from movement, attack and healing events |
| `src/miniatures.ts` | Articulated Rangers and security drones |
| `src/interior.ts` | Instanced scenery, equipment and tactical scene updates |
| `src/effects.ts` | Shield impacts, debris, expanding shockwaves and flares |
| `src/view.ts` | Three.js scene, model loading, camera, effects and tactical board |
| `src/main.ts` | Interface, input, audio, save handling and game loop |

Five project-supplied GLBs are packaged under `public/ships/` with laptop variants in `public/ships/light/`. Models 01–05 correspond to escort, Vanguard, alien, machine and raider. Optimized copies use reduced texture sizes, simplified meshes and meshopt compression. Haven and the Ranger portraits use generated artwork. The five other orbital views are pre-rendered procedural landscapes. The emblem and tactical pieces are original to this prototype. Fonts are served locally through Fontsource. UI icons are from Lucide.

## Current limits

Three sectors, six stations and 15 authored operations across all branches plus repeatable patrols, rescues, defenses and liberations. Ship interiors use a four-room engineering schematic and three bridge layouts. You can command two escorts and keep additional ships in reserve. Squad figures use stylized articulated models. Orbital scenery is static.
