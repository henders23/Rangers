# The First Coyotes · Before dawn

**Playable first cut** for [the branch plan](FIRST_COYOTES.md). New Campaign, Watch intro and `/?intro` use the five comic beats in `src/yardIntro.ts`. Keep that module as the source of truth for dialogue. The shot directions below are for the next art and sound pass.

## The promise

Show why two enemies trust one another before asking the player to command them. Brack risks his life to get Hask out of a trench. Once Hask has his rifle back, he can go home. He chooses to follow Brack. The next time they risk their lives, it’s for a place to sleep.

## Storyboard

Allow roughly one minute before the job. Preserve manual advance, pause and skip. The last beat waits for the player. Keep the meeting in the main opening even if the film needs shortening.

| Beat | Picture and sound | Story |
| --- | --- | --- |
| 1 · The trench | Open on Virilon Beta. A human hand reaches down past the rifle of a wounded Krell. Distant shelling gives way to breathing. Use `enemy-alive`. | Hask asks “Whose side are you on?” Brack answers “Yours, if you’ll let go of that rifle.” |
| 2 · The aid station | Brack carries Hask to a ruined aid station. A spark jumps as Brack repairs a Synth medic. Use `first-spark`. | “I got Grist working. Grist got Hask breathing.” Grist stays to help other casualties. |
| 3 · The choice | Use `crew-hask` for now. Draw a dedicated panel of Brack returning the rifle, then Hask limping west after him. Give the two figures room to separate. | “Your lines are east,” I told him. “I’m going west.” Hask calls after him, “I know, Brack. Slow down.” Hold for a beat. |
| 4 · Somewhere to sleep | Cut from their footsteps to boots on a steel dock. Replace the dialogue portraits with a wide yard shot and a salvage ticket insert when available. | Brack has found them a better place to sleep than a trench. Hask sees a scrapyard. Kestrel 9 is theirs if they can move her before dawn. |
| 5 · The offer | Sira and Munoz call in. Show the two gold relays on a plan and two drone lights. Save the ignition for victory. | Sira will fly the ship for two bunks. Munoz needs both relays. End on **Review the job**. |

**First playable screen.** Headline *Somewhere to Sleep*. Keep this copy visible after a skip or reload. “Brack pulled Hask from an enemy trench on Virilon Beta. The Krell marksman has watched his back ever since. Now they’ve bought salvage rights to Kestrel 9. At dawn the yard cuts her up.” Orders read “Reconnect both gold relays and hold until launch. Watch for two drones.” Payoff reads “Keep the ship. Sira and Munoz join. Gain 2 fuel.” One primary action, **Deploy Brack & Hask**. Dawn is story pressure. Do not show a running timer unless the combat rules actually enforce it. If clearing the deck allows the squad to finish automatically, explain that shortcut when it appears.

**First victory, 6–8 seconds.** The torch cuts out. The same porthole lights up. The hull rises. Hask climbs into a bunk still wearing his boots. Sira on the intercom, “Enjoy it. We’ve got fuel for one run.” Show the names, jobs and fuel gained once, then offer **Review Running on Fumes**. On defeat, return to the intact pre-job checkpoint and show **Retry**. Never play the launch on defeat.

## Reveal the rest through play

| Moment | What to introduce | What to hold back |
| --- | --- | --- |
| First station | The price of keeping the ship flying. Show damaged hull, empty sickbay and one affordable purchase. | The full upgrade catalogue |
| The Surgeon | Teller stays for a patient. Show who gets a berth and the freight payment at stake. | Other crew’s personal histories |
| Spare Parts | Recognise Grist by its voice. Echo the aid-station spark and let Hask insist on bringing Grist home. Avoid replaying the whole rescue. | Vance’s fate and the source of the war |
| Paid contract | Introduce Dutch through her work. Let her explain what each job pays and where it leaves the ship. | An automatic claim that 32 people now live aboard |
| Return from the contract | Let Juno intercept a distress signal. Reuse the crash, Hask’s shot and Teller’s treatment from the old Moth film here. Give the prisoner a choice scene in the brig. | The original full-company roll call. Branch dialogue must reflect Moth’s actual status. |
| The Dead-Zone Contract | Juno finds an unsigned listing on the public board offering 1,000 CR for a sealed recorder. The player has just learned what those credits buy. | Who caused the wreck |
| Redline-9 | A distress beacon reaches the ship directly. Let Brack recognise the code. Reuse the Virilon Beta flashback about Vance saving him and recording him as dead. | Later answers on the slate |

**Skarn first appears in the Mission 4 briefing, after the Ridge.** Mission 3 comes from Vance’s recording. On the return, Hask offers a contact who trades in quiet berths. Brack opens with “Hask says you know a quiet port.” Skarn replies “Skarn here. Open the slate at Halfway. Privacy costs extra.” Label him “Skarn, Krell broker”. His first favour earns trust. Keep him distinct from the unnamed black-box buyer. Until this call, withhold his name, face, file, and the suggestion that he arranged the listing.

Keep the old origin accessible from Brack’s bunk as a memory consistent with the current run. Grist saved Hask before the yard and joins the ship later. Sira and Munoz are prospective partners until launch. Dutch uses she/her. A crew portrait or a voice on the radio does not imply the person has joined.

## Production handoff

- **Layout first.** Use existing comic frames, type and controls. Inspect `public/comic/breakers.webp`, `one-old-ship.webp`, `who0.webp` and `who1.webp` as placeholders. Check for anachronistic crew or fully fitted rooms. Commission the yard, ticket, dark hull, relay plan and matching lit hull where existing art cannot tell the story. Keep text in HTML for resizing and accessibility.
- **Sound.** Start with distant shelling and Hask’s breathing. Match the spark at the aid station to the cutting arc in the yard. Add two radio clicks and a failed relay. Reserve the engine ignition for victory. Duck ambience under speech. Stop pending cues on pause, skip, replay and return to title. No new score is needed for the first cut.
- **Controls.** Keep Next, Back, Pause/Auto and Skip visible and keyboard accessible. Support reduced motion with still panels. End a skip on the same job sheet as normal completion. A double click must never launch combat or award anything twice.
- **Save boundary.** New Campaign → confirmation if needed → difficulty → intro → first job. Commit the new save once at the first job. Closing during the film leaves the previous slot intact. Continue resumes the saved step. Watch intro and `/?intro` return to title without touching either slot. Give the old film a separate replay entry after Moth’s encounter.
- **Implementation seam.** Maintain the five beats in `src/yardIntro.ts`. Reuse `Beat`, `playComic` and the existing caption helpers. Keep the crash film in `src/prologue.ts`. The integrator owns `watchMode`, `watchOpening`, `begin` and the replay wiring in `src/main.ts`. Test actual playback and skip callbacks, plus asset availability in standalone mode.

## Sign-off

After a first viewing and again after skipping, ask a fresh player “How did Brack and Hask meet?”, “Why did Hask stay?”, “Why this ship?”, “What do you do first?” and “Who joins if you succeed?” Record their words before helping. If they expect Moth to be aboard or expect a clock to expire, revise the scene or order text. Verify the same answers with sound off. Time to first decision includes loading and the job sheet.
