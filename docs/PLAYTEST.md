# Desktop release checks

Run `npm test` and `npm run build`, then play these by hand at 1280 × 720 and at a larger window.

1. Start a new campaign and play to the first choice. Reload in the mess and carry on.
2. Open `/?act=2`, `/?act=3` and `/?act=4`, and look at the map, a few planets and the lockers.
3. Finish both drills from **Training**.
4. Play one squad fight and one ship fight with reduced motion, and one of each with the lighter graphics setting.
5. Run `npm run standalone` and open the file with the network off.

## Ship audio

1. In a fresh duel, lock flak and railgun on the reactor. The flak should disperse the shield. The next railgun should punch through and tear plate. Pause in mid-flight and wait. The impact should wait for contact after resuming.
2. Listen for the first missile hitting Kestrel 9. The deck should thump near the centre and fragments should scatter across the ship. Ion jams and shield hits should stay distinct from breaches.
3. At `/?fight=tale-water`, deploy the ships and switch to Free Delivery with the right arrow. Its own impacts should sound more distant. A strike on Kestrel 9 still carries through the deck. Switch back with the left arrow.
4. At the kill, listen for the fatal round before the chain of explosions. The main blast should coincide with the hull separating. Try mute, unmute and a second duel.

## The Dead Zone frame pacing

The test starts a fresh duel, boosts Kestrel 9 weapons, targets the Harrower reactor and locks all four guns. It measures the intervals between browser animation frames through the result panel, including hull breakup. These historical measurements predate the change to half-speed battles. The two runs below used the same 1280 × 720 Chromium setup with a 60 Hz frame clock, two CPU cores and SwiftShader. The previous build was `ea62468`. Results vary by machine and run.

| Measurement | Previous | Cached scenery and recorded effects |
| --- | ---: | ---: |
| Average fps during weapons fire | 13.0 | 56.4 |
| 95th percentile frame time during weapons fire | 216.6 ms | 16.8 ms |
| Average fps during ship destruction | 20.7 | 41.3 |
| Average fps for the full duel | 13.9 | 54.5 |
| 95th percentile frame time for the full duel | 200.1 ms | 33.3 ms |
| Frames over 34 ms for the full duel | 245 | 24 |

For a repeat check, run `npm run duel` followed by `python scripts/check-duel.py` with Python Playwright and Chromium installed. This optional check supplies the saved HTML to a fresh browser, blocks further requests and verifies that the duel plays recorded audio without oscillator tones. It reports timing separately for firing and destruction. Also check mute, resume and restart by hand. A new duel should restore full shields and clear the debris while keeping Kestrel 9 scars.

## Campaign regression routes

1. Start a Captain game. Lock a battery, verify that it starts the fight, then pause. Change the lock and confirm that a deliberate pause holds. Watch for the special attack warning and retarget before the countdown expires.
2. Open `/?fight=tale-hull`. Use Lock spin and check the AP count. Look for Crosscut with Hask and Grist close to one another and a hostile visible. Confirm that selecting a different Ranger refreshes the actions.
3. At Redline, save after a docking, reload and finish with a partial crew. Verify the hull charge, reported headcount and supper conversation. On another run leave the radio room until last.
4. Open `/?after=6`. Tow two launches. Visit Ship plan, fit a prototype, then switch back to stock. Check the logbook, download the HTML and open it offline. Print to A4 and check for cropped frames.
5. On Captain, lose a boarding party with a non-captain down. Check the Brig. Try rescue, ransom and a second failed story attempt on separate runs. A captured Ranger cannot deploy. Check that the second loss opens the cell.
6. Open `/?fight=tale-hall` and compare bracing with cutting the speakers. On `/?fight=tale-stand`, order support and compare a round with and without revival. Verify the support budget and hull charge in a campaign save.
