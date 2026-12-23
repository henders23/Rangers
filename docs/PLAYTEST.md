# Desktop release checks

## Campaign and combat

`npm test` checks campaign progression, recoverable failures, tactical geometry, overwatch, injuries, finances, travel, fleet orders, save migrations, input settings and mesh budgets. The campaign test walks both gate policies, all three alliances and both final decisions. It simulates ship fights through victory or a boarding opportunity and resolves tactical outcomes separately. It does not play every branch through the browser.

`npm run balance` runs 100 seeded simulations for each of six tactics in each of three engagements. The ship begins at full hull. Every run targets hull and leaves damage control unattended. The four strategies with torpedoes fire them when available. The three power-shift strategies transfer one point from engines to batteries.

| Tactic | The Silent Convoy | Hold the Line | The Last Crossing |
| --- | ---: | ---: | ---: |
| Automatic fire | 100 | 100 | 0 |
| Torpedoes | 100 | 100 | 1 |
| Broadside | 100 | 100 | 0 |
| Power shift and torpedoes | 100 | 100 | 0 |
| Power shift, torpedoes and two rail accelerators | 100 | 100 | 100 |
| Power shift, torpedoes and patrol support when available | 100 | 100 | 100 |

The table gives wins per 100 simulations. At the gate, two rail accelerators left 17 hull on average. Patrol support left 84. The briefing now points an unprepared captain to both options. Human playtesters may find other approaches, including disabling weapons or capturing a target early.

## Browser checks

Chromium with software WebGL was used for desktop checks at 1280 × 720 and 1366 × 768, with an additional chart check at 1920 × 1080. Scenarios included recruiting and equipping a scout, rescuing an engineer, losing a station after withdrawal, changing alliances from a saved decision, winning the final battle, switching firing arcs, remapping overwatch, and transferring a save between sessions. The laptop ship budget is 900 KiB per GLB and 2.5 MiB for the complete set.

## Fleet clashes and diplomacy

The simulation tests follow 180 campaign days and check that all three forces travel connected lanes, that orbit forecasts agree with unattended results, and that only one side can collect a reward. They also cover old checkpoints, collapsed pacts, orbital prices, truces and the effects of a simultaneous raid.

At 1280 × 720, the browser check followed the Veyri defense through a victory and pact signing. With networking disabled, a version 5 checkpoint with two escorts and friendly Veyri standing was migrated, a pact was signed and a nine-ship battle was launched. Withdrawing gave Sable Reach to the Patrol. Reloading retained the new owner. Returning to the earlier checkpoint and mediating instead left the Accord in control.

To compare the branches manually, export a save while docked at a clash. Try each side and a withdrawal, restoring the export between runs. With +1 standing on both sides, also try a truce. Check orbital control, refit prices, standing, and the next fleet positions in Diplomacy. A raid deadline can change standing on the same day as a fleet action.

## Capital ship command

The command tests cover both candidates in each department, promotions, purchases, repair clocks, casualties, shore leave and save migration. The boarding checks include an intact fleet clock during combat on deck, a successful defense, the four-round timer, sealing and sabotage.

At 1280 × 720 with networking disabled, Chromium loaded the single-file build and migrated a version 6 save. Mara Holt, Saeli and Petra Shaw were appointed and the swarm rack was installed. After a successful Red Watch defense and ship victory, a reload restored day two with 550 CR, 120 crew, 80% morale and a win for each active officer. A separate browser run abandoned the deck with blast shutters equipped. Vanguard resumed the fight with ten hull lost, then returned to port with four casualties.

On a physical laptop, compare the pause and resume controls during a Red Watch attack with reduced motion enabled and disabled. Confirm that the deck clock and crew loss report match in both modes.

## Visual regression checks

The visual tests cover movement along valid steps, interrupted drone movement, shield and torpedo cues, captured ships, effect cleanup, and the six background assets. Both graphics modes draw the deck and figures in at most twelve instanced batches, excluding shadow passes and transient effects.

To inspect the sequence manually, start Lifeline. Move Brack, put the squad on overwatch and end the turn. Check that drones move around the striped walls, the shooters face the target, and a downed drone stops on the hit tile. Repeat with reduced motion to see the final state immediately. In The Silent Convoy, compare shield hits with a torpedo. Let the final explosion finish, then check that the report and station checkpoint agree.

## Remaining player and hardware checks

1. On a laptop with integrated graphics, compare both graphics modes during a nine-ship fleet clash with a defense pact and two captured escorts. Record frame time and input delay during salvos. Repeat on a desktop GPU.
2. Ask a first-time captain to reach Meridian Gate without prompting. Record deaths, upgrades and whether the captain discovered the optional patrol mission.
3. Ask another captain to recover the engineer with reduced motion and high contrast. Check that the airlock and the movement, shooting and cover indicators are distinguishable.
4. Export a checkpoint before the final decision and import it in a second desktop browser. Verify the station, fleet, injuries, squad and decision before continuing.
