# Rangers

Captain RNS Vanguard across the Meridian frontier. Track a missing convoy, take an independent rescue contract, or join a patrol under fire. This is a playable opening chapter for laptop and desktop browsers with WebGL 2.

[Campaign design and roadmap](docs/CAMPAIGN.md)

![Vanguard above Haven Station](docs/bridge.jpg)

## Run locally

Use Node.js 22.18+ or 24 and npm. Install from the lockfile and start Vite.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm test` for simulation tests, `npm run build` to type-check and build the static game, and `npm run preview` to serve that build. Deploy the contents of `dist/` at the root of a web origin.

## Captain's quick start

- **Bridge** — Drag to inspect the ship. Scroll to zoom. Click the rotation hint to reset the camera. The sound control enables synthesized effects.
- **Mission board** — Start *The Silent Convoy* for a solo ship duel. *Hold the Line* starts a five-ship battle. *A Debt of Stars* takes you to Vela for a squad mission. The sector map also lets you travel directly. You can switch between the two ports at any time outside combat.
- **Ship combat** — Starts paused. Press Space to engage or pause. Click an enemy readout and select Hull, Weapons or Shields. Batteries fire automatically. Use minus to free reactor power, then plus to assign it. Each point adds battery speed, 1 shield per second or 11% evasion. Press T to fire a shield-piercing torpedo. Three are available per battle with six seconds between shots. Knocking out weapons reduces incoming damage. Destroying the generator strips shields and stops regeneration. Destroy or capture every hostile vessel.
- **Boarding** — Click a Ranger or use 1–3. Click a blue square to move up to three steps or click a red drone to shoot. The percentage is the hit chance. Each unit gets two actions per round. Orthogonally adjacent crates give 25 percentage points of protection against non-adjacent fire. Brace adds 25 for one enemy phase. The medic can heal once per round. E ends your turn. Clear the deck on rescue and relay missions. A ship capture requires control of the bridge.
- **Shipyard** — Repair damage and buy upgrades with mission credits. Crew health, shields and ammunition replenish between missions. The log records your decisions.

The game saves automatically in local storage at station checkpoints. Reloading during combat returns you to your last checkpoint. Settings → New campaign replaces the save after confirmation.

## Capture a capital ship

Start **Take It Intact** at Haven Station. This optional contract is available on existing saves, even after the ending. Press **Space** to engage. Vanguard targets the Warden’s shield generator and weapons in sequence. You can prioritize weapons to prevent the first piercing salvo. On other ship missions, press **B** to prepare boarding or target those systems manually.

1. **Protect the shuttle.** Open **Damage control** with **D** to pause. Select Alpha or Bravo, then a compartment. Crews repair their assigned room as combat runs. Fires cost one hull per second and take four seconds to extinguish. Breaches take six seconds. A hangar breach forces the squad into a tight formation at the aft hatch. Other hits can slow guns, halt shield regeneration or disable evasion.
2. **Disable the target.** Combat pauses when the target still has hull but its weapons and shield field are down. A destroyed shield generator also weakens its security drones. Press **B** to launch. On optional captures you can resume fire instead.
3. **Seize the bridge.** Reach the gold console or an orthogonally adjacent tile with a Ranger who has one action left. Click **Seize bridge**. You can win while defenders are still active.
4. **Return to command.** The fleet clock stops during boarding. If enemies remain, press **Space** to resume the same battle. Complete the mission for a 250 CR salvage bonus and a log entry. There is one shuttle per engagement. Extracting or losing the squad forfeits the bonus and returns you to battle, or ends a capture-only mission without a payout.

## Project layout

| Path | Responsibility |
| --- | --- |
| `src/campaign.ts` | Station economy, mission definitions, progression and rewards |
| `src/battle.ts` | Ship systems, power, fleet simulation and victory conditions |
| `src/engineering.ts` | Crew assignments, compartment damage, fires and repair clocks |
| `src/tactics.ts` | Grid movement, cover, damage, AI and squad abilities |
| `src/view.ts` | Three.js scene, model loading, camera, effects and tactical board |
| `src/main.ts` | Interface, input, audio, save handling and game loop |

Five project-supplied GLBs are packaged under `public/ships/`. Models 01–05 correspond to escort, Vanguard, alien, machine and raider. Optimized copies use reduced texture sizes, simplified meshes and meshopt compression. The orbital background is generated artwork. The emblem and tactical pieces are original to this prototype. Fonts are served locally through Fontsource. UI icons are from Lucide.

## Current limits

One sector, two station menus and six authored operations. Ship interiors use a four-room engineering schematic and three bridge layouts. Captures award salvage, with no persistent prize fleet. Squads use placeholder geometry. Cover changes hit chance, with no line-of-sight blocking yet. The gate decision records an ending. Later sectors, faction politics and recruitable crews are in the roadmap.
