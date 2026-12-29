# The First Coyotes · Before dawn

New Campaign, Watch intro and `/?intro` use the opening in `src/yardIntro.ts`. See the [branch plan](FIRST_COYOTES.md) for the full route.

## The promise

Show why two enemies trust one another before asking the player to command them. Brack risks his life to get Hask out of a trench. Once Hask has his rifle back, he can go home. He chooses to follow Brack. The next time they risk their lives, it’s for a place to sleep.

## Storyboard

Allow roughly one minute before the job. Preserve manual advance, pause and skip. The last beat waits for the player. Keep the meeting in the main opening even if the film needs shortening.

| Beat | Picture and sound | Story |
| --- | --- | --- |
| 1 · The trench | Open on Virilon Beta. A human hand reaches down past the rifle of a wounded Krell. Distant shelling gives way to breathing. Use `enemy-alive`. | Hask asks “Whose side are you on?” Brack answers “Yours, if you’ll let go of that rifle.” |
| 2 · The aid station | Brack carries Hask to a ruined aid station. A spark jumps as Brack repairs a Synth medic. Use `first-spark`. | “I got Grist working. Grist got Hask breathing.” Grist stays to help other casualties. |
| 3 · The rifle | `yard-rifle` shows the handoff outside the field hospital. | Grist stays to help. Brack trusts Hask with his weapon. |
| 4 · The choice | `yard-west` gives Hask room to follow Brack on a crutch. | “Your lines are east,” I told him. “I’m going west.” Hask calls after him, “I know, Brack. Slow down.” Hold for a beat. |
| 5 · Somewhere to sleep | `yard-claim` frames both men and the ticket against Kestrel 9 in her clamps. | The two of them walk west off the battlefield and find a scrapyard with one ship that might still fly. |


**First playable screen.** Brack and Hask alone reconnect two gold relays in the yard.

**First victory.** The cockpit lights reveal Sira eating from a tin. Hask raises his rifle. The searchlight makes her pause. Let the player choose what to salvage before the launch.

## Reveal the rest through play

| Moment | What to introduce | What to hold back |
| --- | --- | --- |
| First station | The price of keeping the ship flying. Show damaged hull, empty sickbay and one affordable purchase. | The full upgrade catalogue |
| Emberley Station | `emberley`: the miners stare, a Krell ship could take Hask home, and Brack signs in under a dead man’s name. Then play Get Brack Back. `carried` answers the trench: “Whose side are you on?” “Yours. Let go of the rifle.” | Who else is aboard later |
| Tannery and Low Tide | Munoz finds the working engine light. Leave his supper untouched. Let him board with the toolbox. | The hospital warrant until payday |
| The Surgeon | Return to Emberley. After the rescue let the empty ward and the photograph play silently. Teller asks about beds. | His brother’s story |
| Safe Passage | After the hold decision Teller recognises the stitches. Follow the hospital records via Saint Agnes. | Grist’s voice until the search |
| Spare Parts | Recognise Grist by its voice. Echo the aid-station spark and let Hask insist on bringing Grist home. Avoid replaying the whole rescue. | Vance’s fate and the source of the war |
| Paid contract | Introduce Dutch through her work. Let her explain what each job pays and where it leaves the ship. | Moth’s fate |
| Dead Air | Dutch takes bunk seven. Juno gets the ship through the blockade using landing lights, then takes the signals post. | The crash and Moth’s portrait |
| One life sign | Juno finds the raider. Break the blockade to reach him. Hask shoots Moth in the arm. Teller treats him. Moth accepts Brack’s offer of bunk nine. | AX-4 joins after the recorder job. |
| The Dead-Zone Contract | Juno finds an unsigned listing on the public board offering 1,000 CR for a sealed recorder. The player has just learned what those credits buy. | Who caused the wreck |
| Redline-9 | A distress beacon reaches the ship directly. Let Brack recognise the code. Reuse the Virilon Beta flashback about Vance saving him and recording him as dead. | Later answers on the slate |

**Skarn first appears in the Mission 4 briefing, after the Ridge.** Mission 3 comes from Vance’s recording. On the return, Hask offers a contact who trades in quiet berths. Brack opens with “Hask says you know a quiet port.” Skarn replies “Skarn here. Open the slate at Halfway. Privacy costs extra.” Label him “Skarn, Krell broker”. His first favour earns trust. Keep him distinct from the unnamed black-box buyer. Until this call, withhold his name, face, file, and the suggestion that he arranged the listing.

Brack’s bunk pairs the faction history with the yard intro until the Redline-9 encounter. The longer account of Vance’s rescue becomes available afterwards. Grist saved Hask before the yard and joins the ship later. Sira is a stranger at launch. Rafael Munoz and Teller use he/him. Brack has two visible eyes. Dutch uses she/her. A crew portrait or a voice on the radio does not imply the person has joined.

## Production handoff

- **Art integrated.** The yard, engine and ward illustrations live in `public/comic`. Silent frames still need descriptions in `src/sceneArt.ts`.
- **Sound.** Start with distant shelling and Hask’s breathing. Match the spark at the aid station to the cutting arc in the yard. Add two radio clicks and a failed relay. Reserve the engine ignition for victory. Duck ambience under speech. Stop pending cues on pause, skip, replay and return to title. No new score is needed for the first cut.
- **Controls.** Keep Next, Back, Pause/Auto and Skip visible and keyboard accessible. Support reduced motion with still panels. End a skip on the same job sheet as normal completion. A double click must never launch combat or award anything twice.
- **Save boundary.** New Campaign → confirmation if needed → difficulty → intro → first job. Commit the new save once at the first job. Closing during the film leaves the previous slot intact. Continue resumes the saved step. Watch intro and `/?intro` return to title without touching either slot. Give the old film a separate replay entry after Moth’s encounter.
- **Implementation seam.** Maintain the opening beats, launch, Grist reunion and Juno’s first watch in `src/yardIntro.ts`. Reuse `Beat`, `playComic` and the existing caption helpers. Keep the crash film in `src/prologue.ts`. The integrator owns `watchMode`, `watchOpening`, `begin` and the replay wiring in `src/main.ts`. Test actual playback and skip callbacks, plus asset availability in standalone mode.

## Sign-off

After a first viewing and again after skipping, ask a fresh player “How did Brack and Hask meet?”, “Why did Hask stay?”, “Why this ship?”, “What do you do first?” and “Who joins if you succeed?” Record their words before helping. If they expect Moth to be aboard or expect a clock to expire, revise the scene or order text. Verify the same answers with sound off. Time to first decision includes loading and the job sheet.

## First orbit

Keep the shipyard and pre-flight decision on Virilon Beta. The launch cuts from the yard to the clouds, holds on the planet in silence, then looks over Brack and Hask’s shoulders. Sira breaks the silence. The last frame waits for the player to open the galactic map.

The local chart pulls back from Virilon once. Reduced motion goes straight to the route. Both the Emberley marker and flight button start Running on Fumes. Winning moves the ship and refuels it. A failed attempt stays at Virilon with the chart available for another try.
