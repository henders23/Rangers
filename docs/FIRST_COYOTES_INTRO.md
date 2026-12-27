# The First Coyotes · Before dawn

**Proposed opening script and production brief** for [the branch plan](FIRST_COYOTES.md). The prototype currently opens on the job sheet. This sequence still needs production.

## The promise

Two deserters who once fought on opposite sides have bought a condemned ship. If they can get the lights on before the cutters arrive, they have somewhere to sleep. The player gets to make that happen.

Open on the sound of a cutting torch. End with the very same sound on the other side of a thin wall. Let the player see Kestrel 9 come alive only after winning the first job.

## Storyboard

Aim for 35–45 seconds on autoplay. Each row is one readable comic beat. Dialogue below is a first draft. Let a click advance one beat. Use speaker labels and captions throughout.

| Time | Picture and sound | Words on screen |
| --- | --- | --- |
| 0–5 s | Black, then a white arc cuts through the hull number of a different ship. Metal drops. A yard clock reads 04:40. | **Breaker’s yard · Twenty years into the war** |
| 5–11 s | Wide view of two figures sharing a coat on the dock. Human and Krell patrol posters face each other. Hask keeps his rifle wrapped against the rain. | **Brack** “They used to pay me to shoot Krell.” **Hask** “They still owe me for you.” |
| 11–17 s | Insert of a damp claim ticket under Brack’s thumb. The stamp reads “Kestrel 9 · Salvage rights · Cut at dawn”. | **Brack** “Spent nearly everything we had.” **Hask** “On a ship?” |
| 17–23 s | Reveal a stripped hull on blocks. One dark porthole. Hold on the scale of the ship. | **Brack** “Somewhere to sleep.” |
| 23–30 s | A portable radio lights up. Sira speaks over an open channel. A gloved hand pulls a dead switch. | **Sira · Pilot** “Get power to the engines and I’ll fly her out. Two bunks. One for me, one for my engineer.” |
| 30–37 s | Munoz taps two disconnected relays on a grease-stained plan. Match their symbols and gold outlines to the tactical display. Two drone lights turn toward the sound. | **Munoz · Engineer** “Both relays. Mind the yard drones.” |
| 37–42 s | Cutters flare through a crack in the door. Brack passes Hask the ticket. Cut to the job sheet with both faces visible. | **Hask** “Which bunk’s mine?” **Brack** “First one you get to.” **Review the job →** |

**First playable screen.** Headline *Somewhere to Sleep*. Keep this copy visible after a skip or reload. “Brack and Hask deserted opposite sides of the war. They’ve bought salvage rights to Kestrel 9. At dawn the yard cuts her up.” Orders read “Reconnect both gold relays and hold until launch. Watch for two drones.” Payoff reads “Keep the ship. Sira and Munoz join. Gain 2 fuel.” One primary action, **Deploy Brack & Hask**. Dawn is story pressure. Do not show a running timer unless the combat rules actually enforce it. If clearing the deck allows the squad to finish automatically, explain that shortcut when it appears.

**First victory, 6–8 seconds.** The torch cuts out. The same porthole lights up. The hull rises. Hask climbs into a bunk still wearing his boots. Sira on the intercom, “Enjoy it. We’ve got fuel for one run.” Show the names, jobs and fuel gained once, then offer **Review Running on Fumes**. On defeat, return to the intact pre-job checkpoint and show **Retry**. Never play the launch on defeat.

## Reveal the rest through play

| Moment | What to introduce | What to hold back |
| --- | --- | --- |
| First station | The price of keeping the ship flying. Show damaged hull, empty sickbay and one affordable purchase. | The full upgrade catalogue |
| The Surgeon | Teller stays for a patient. Show who gets a berth and the freight payment at stake. | Other crew’s personal histories |
| Spare Parts | Recognise Grist by its voice. A short insert of the Synth medic saving Hask explains why Brack risks the ship. | Vance’s fate and the source of the war |
| Paid contract | Introduce Dutch through her work. Let her explain what each job pays and where it leaves the ship. | An automatic claim that 32 people now live aboard |
| Return from the contract | Let Juno intercept a distress signal. Reuse the crash, Hask’s shot and Teller’s treatment from the old Moth film here. Give the prisoner a choice scene in the brig. | The original full-company roll call. Branch dialogue must reflect Moth’s actual status. |
| The Dead-Zone Contract | Juno finds an unsigned listing on the public board offering 1,000 CR for a sealed recorder. The player has just learned what those credits buy. | Who caused the wreck |
| Redline-9 | A distress beacon reaches the ship directly. Let Brack recognise the code. Reuse the Virilon Beta flashback about Vance saving him and recording him as dead. | Later answers on the slate |

**Skarn first appears in the Mission 4 briefing, after the Ridge.** Mission 3 comes from Vance’s recording. On the return, Hask offers a contact who trades in quiet berths. Brack opens with “Hask says you know a quiet port.” Skarn replies “Skarn here. Open the slate at Halfway. Privacy costs extra.” Label him “Skarn, Krell broker”. His first favour earns trust. Keep him distinct from the unnamed black-box buyer. Until this call, withhold his name, face, file, and the suggestion that he arranged the listing.

Keep the old origin accessible from Brack’s bunk as a memory consistent with the current run. Grist saved Hask before the yard and joins the ship later. Sira and Munoz are prospective partners until launch. Dutch uses she/her. A crew portrait or a voice on the radio does not imply the person has joined.

## Production handoff

- **Layout first.** Use existing comic frames, type and controls. Inspect `public/comic/breakers.webp`, `one-old-ship.webp`, `who0.webp` and `who1.webp` as placeholders. Check for anachronistic crew or fully fitted rooms. Commission the yard, ticket, dark hull, relay plan and matching lit hull where existing art cannot tell the story. Keep text in HTML for resizing and accessibility.
- **Sound.** Start with yard ambience, a short cutting arc, loose metal, two radio clicks and a failed relay. Reserve the engine ignition for victory. Duck ambience under speech. Stop pending cues on pause, skip, replay and return to title. No new score is needed for the first cut.
- **Controls.** Keep Next, Back, Pause/Auto and Skip visible and keyboard accessible. Support reduced motion with still panels. End a skip on the same job sheet as normal completion. A double click must never launch combat or award anything twice.
- **Save boundary.** New Campaign → confirmation if needed → difficulty → intro → first job. Commit the new save once at the first job. Closing during the film leaves the previous slot intact. Continue resumes the saved step. Watch intro and `/?intro` return to title without touching either slot. Give the old film a separate replay entry after Moth’s encounter.
- **Implementation seam.** Put the new beats in `src/yardIntro.ts`. Reuse `Beat`, `playComic` and the existing caption helpers. Keep the crash film in `src/prologue.ts`. The integrator owns `watchMode`, `watchOpening`, `begin` and the replay wiring in `src/main.ts`. Test actual playback and skip callbacks, plus asset availability in standalone mode.

## Sign-off

After a first viewing and again after skipping, ask a fresh player “Who’s with you?”, “Why this ship?”, “What do you do first?” and “Who joins if you succeed?” Record their words before helping. If they expect Moth to be aboard or expect a clock to expire, revise the scene or order text. Verify the same answers with sound off. Time to first decision includes loading and the job sheet.
