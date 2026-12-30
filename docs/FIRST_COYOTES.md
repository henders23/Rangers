# The First Coyotes · Branch development plan

Use **`campaign/first-coyotes`** as the integration branch. This plan supersedes the branch and sequencing advice in [the earlier overhaul](OVERHAUL.md) for this work. [Read the intro script and shot list](FIRST_COYOTES_INTRO.md) before writing scenes.

**Player goal** — Turn a claim ticket into a flying ship, choose who belongs aboard, then take on the twelve existing missions. By the first black-box job a player should be able to name a person they helped, a purchase they made and one part of the ship that still needs work.

## New campaign route

A fresh save starts at Virilon Beta. The first flight ends at Emberley. After that each lane spends one fuel and a day, and one press flies the whole trip. There are seven jobs. Between them the player has the same Crew, Ship and Map tabs as the rest of the story: `foundingPage` in `src/founding.ts` hands `one()` in `src/home.ts` an `Early` with the next job, the ship’s parts and the local chart. Campaigns saved before the itinerary was added have no `founding.leg` and retain their original job order.

| Jobs | Destination | What changes |
| --- | --- | --- |
| Somewhere to Sleep | Virilon Beta | Brack and Hask take the ship. Sira lifts off. |
| Running on Fumes, Get Brack Back | Emberley | Hask misses his ship home. Teller treats Brack and stays behind. |
| (no fight) | Tannery | Munoz mends the port engine and gets all four guns working. Then Juno rings about Teller. |
| Safe Passage | Emberley, Saint Agnes | Return for Teller, decide who gets passage, then protect the tender. |
| Spare Parts | Shattered Reach | Recover Grist and restore shields. |
| One Dutch contract, One Life Sign | Emberley, Reach | Dutch, Juno and Moth join separately. Selling salvage refuels the ship before Mission 1. |

## Small crew rules

- The opening happens over several weeks. Brack and Hask walk off Virilon Beta, take the ship and fly to Emberley Station, where Brack’s name is on that week’s casualty list. Palisade was earlier in Hask’s war and stays a separate story.
- **Get Brack Back** is played third, straight after Running on Fumes. In `src/founding.ts` it’s job 8 at stage 2, with `founding.dock` set once it’s won, so stage numbers and older saves keep their meaning. Hask starts alone. Brack is `held` in `cell` (both in `src/operations.ts`), and can kick the door to draw a guard. Hask cuts the power at the gold marker, which opens the cell and puts the lights out (`blackout` in `src/sneak.ts`). Brack has to be the one who reaches the ramp. If he goes down, Hask carries him. The dock itself is `src/dockside.ts`.
- Brack is the one who gets hurt there, never Hask. It’s the trench the other way round.
- `company(t)` in `src/tale.ts` returns everyone with a tactical profile who joined, including the dead for memorials. `complementOf(t)` counts living members including Munoz, who has a bridge portrait. `boarders(t)` identifies eligible fighters. AX-4 takes airlock watch after the recorder job and only joins the squad after Say It Again.
- Ossa, Psalm and Mule can sign on after Second Place, Last Service and Serial 87 respectively. The 100 CR pays for a bunk and equipment. Passage only keeps the credits and the volunteer leaves. The `shore.` marker keeps pending and declined offers out of the roster, while existing saves retain signed recruits.
- Story allows losses in the last stand. Captain adds permanent losses for these three hires from mission 7 and Coyote from recruitment. On successful squad jobs, eligible fighters still down at victory die unless evacuated. Brack survives. Defeat uses normal retry and capture rules. Validate the fight report, the saved squad, the memorial, the ship and both endings.
- Use solo portraits on personnel screens. Introduce prospective hires in their own transmissions. Keep them out of crew artwork, radio chatter, and conversations until they sign on.

## What you inherit

| Area | Present on this branch | Remaining work |
| --- | --- | --- |
| Start | New Campaign opens on Brack and Hask meeting at Virilon Beta. Six comic beats lead to the yard with 100 CR, 60 hull and 2 fuel. Continue resumes the existing save. | The eight yard illustrations and victory insert are integrated. Playtest timing. Keep Moth’s capture separate from the opening. |
| Opening jobs | `src/founding.ts` stages 0–5 launch squad or ship fights. Stage 6 hands over to the original campaign. `src/operations.ts` adds breakers, triage and powder. Spare Parts borrows the haul deck. | Play and tune every route. Give the derelict a distinct layout. Running on Fumes teaches targeting and repeat fire with one railgun and no shields. Munoz restores the other three weapons at Tannery. |
| Company | Two founders grow to nine named hands over seven jobs. AX-4, Yale, Tally and Vohn take the core to 13. Optional hires bring it to 16 before deaths. | Playtest the cost of a berth and recovery after casualties. |
| Ship | After launch, 100 CR buys hull plating before the first ship fight. After Tannery, salvage and credits buy the first tier of plating, rail acceleration and shields. Personal plating is available. The prototype cashes spare parts out at 50 CR each. | Persist salvage and builds through the main story. Make room functions, capacity and power real. |
| Information | Compact council, portrait files, tactical Brief, ship help, mission journal and log intelligence are in place. The first three sources are a public listing, a beacon and Vance. Skarn first appears at the Mission 4 briefing. | Audit every route for spoilers, missing motives and contradictory outcomes. Add evidence links, consequences and a return recap. |
| Verification | `tests/founding.test.ts` exercises checkpoint transitions and all three contracts by calling settlement directly. | Actual combat wins, balance, cutscene controls, older saves and screen fit need independent verification. |

## How agents should work

Start from the latest remote integration commit. Give each agent its own checkout or worktree and ticket. Replace `FC01` with the assigned ticket.

```sh
git fetch origin campaign/first-coyotes
git switch -c work/FC01 origin/campaign/first-coyotes
npm ci
```

Target pull requests at **`campaign/first-coyotes`**. Merging to main deploys the game. One integrator owns `src/main.ts`, `src/tale.ts`, `src/save.ts`, `src/founding.ts`, the shared test fixtures and the README. Other agents should deliver small modules, tests and the specific calls the integrator needs to wire. Agree on a shared-file edit before starting it. Keep each ticket independently reviewable.

## Assignment board

FC01 has a playable first cut. All tickets have remaining work. The order in the dependency column is the merge order. Agents can start independent mockups and tests early.

| Ticket and owner | Depends on | Scope and files | Acceptance check |
| --- | --- | --- | --- |
| FC00 · Integrator | Now | Capture old and new save fixtures. Extract the job data from `founding.ts` behind stable IDs. Publish the state and event interfaces below. | Round-trip every checkpoint. Retain a complete list of pre-existing numeric IDs and payouts. |
| FC01 · Intro writer and UI | Now | Polish [Before dawn](FIRST_COYOTES_INTRO.md) in `src/yardIntro.ts` and `tests/yardIntro.test.ts`. Keep the trench rescue and Hask’s choice to follow Brack. Verify the launch insert after a played victory. | Watch, skip, replay and reduced motion land in the specified state. First job makes sense with the film skipped. |
| FC02 · Art and sound | FC01 shot IDs | Own new `public/comic/yard-*` assets, captions, cue manifest and a scoped stylesheet. Use the integrated dark and lit views for the audio pass. | Grist appears only as the field medic. Labels fit at 1024 × 600 and 1280 × 720. No cues continue after skip. Offline build contains every asset. |
| FC03 · Combat designer | Now | Own `src/operations.ts` opening maps and new `src/foundingCombat.ts`. Model a weak starter gun, disabled shields, relay defence, extraction and an escapable lane fight. | Win with the available team and stock equipment on each difficulty. Losing or withdrawing restores the checkpoint. No absent actor speaks or occupies a station. |
| FC04 · Recruitment | FC00 | Own `src/recruitment.ts`, `src/below.ts` and roster helper changes. Extend the existing joining scenes for optional recruits and replace unavailable speakers. Coordinate with FC07 on dialogue. | A declined recruit stays absent in bunks, portraits, radio, squads and council. Every required action remains possible. Test a full berth and a wounded crew. |
| FC05 · Ship and economy | FC00 | Own `src/refit.ts`, `src/campaign.ts` and `src/voyage.ts`. Persist salvage, model a repairable reactor, free essential repairs and optional competing upgrades. | A player can buy either crew protection or a ship improvement after job 2. Spending all credits never strands the ship. A build survives save, reload and Mission 1. |
| FC06 · Ship presentation | FC04, FC05 | Own `src/shipbook.ts`, its CSS and room art variants. Show empty bunks, unpowered rooms and installed kit. Surface costs, effects and prerequisites before purchase. | Compare the same room before and after fitting it. A player can get from the ship summary to each actionable room and back without losing the current job. |
| FC07 · Story and contacts | FC00, FC04 | Own `src/pages.ts`, `src/briefs.ts`, `src/missions*.ts` and crash-film reuse in `src/prologue.ts`. Audit origins, dialogue, artwork, recurring jokes and ending headcounts. | No Skarn before the fourth briefing. Hask’s referral and Skarn’s first favour precede familiar banter. The buyer remains unknown. Crew responses match actual attendance. |
| FC08 · Mission information | Now for audit, FC00 for persistence | Own `src/desk.ts`, `src/desk.css`, `src/outline.ts` and a shared `src/missionContext.ts`. Deliver a 5 + 12 mission audit, then unify briefing, combat, return and evidence text. | The same source, current goal, costs, reward and recruit conditions appear on every surface. Evidence appears only once learned. Resume identifies the next action in one click. |
| FC09 · QA and balance | Start now, repeat after integration | Own `tests/founding*.test.ts` and `docs/FIRST_COYOTES_PLAYTEST.md`. Run real encounters alongside automated fixtures. | Include a route matrix, actual elapsed times, unjustified difficulty spikes, screenshots and reproducible failures. Distinguish simulated settlement from played victories. |

**First parallel batch** — FC00, FC01, FC03, FC08 audit and FC09 baseline. Next integrate the intro, actual starter combat and save/resume as one playable run through the first station. Then merge recruitment and economy before room art and conditional story. Integrate the full information pass after those rules settle.

## Campaign contract for the integrator

The following are proposed interfaces. Preserve current saved fields until an explicit migration exists.

- Keep `Tale.mission` at 1 during the opening. Existing `Tale.founding` holds leg, stage, scrap, care, contract and failed. A missing founding record means the regular campaign. Never infer a fresh start from day, credits or mission number. Preserve Second Watch’s slot and inheritance.
- Jobs use `founding-0` to `founding-8` and `founding-12`. `founding.leg` keeps its numbers from when there were thirteen jobs. Legs 1, 8 and 11 are skipped, and `upgradeTale` moves an old save off them. On legs 4 and 6 somebody comes aboard without a fight (`welcome`). Stage 3 requires a decision on families or freight. Stage 4 offers jobs 4–6 as alternatives. Stage 5 is One Life Sign. A legacy stage 5 save with Moth hired advances to stage 6 on load.
- Before removing the temporary founding record, copy lasting consequences into a versioned company record. Include accepted and declined crew, active duties, salvage, installed rooms, the rescue choice and the selected contract. Derive occupancy, ship capabilities and available speakers from that record. Existing campaigns retain their legacy crew and facilities.
- Make launch read a checkpoint. Commit rewards, injuries, joins and departures exactly once on resolution. Queue presentation after committing the outcome. Replay, skip, reload and opening a personnel file are read-only. Persist a pending choice until answered.
- Give the UI a single mission summary with source, known facts, open question, immediate objective, location, costs, payout conditions, available approaches and next action. Distinguish offered pay from net earnings after wages. Read timers from the actual combat clock. Keep unknown consequences hidden.
- Product decisions still open for playtesting include the starter weapon mix, berth limits, lasting salvage prices and the price of fitting out a new bunk. Default to a recoverable alternative. Document any changes to the prototype’s guarantees before merging.

## Narrative and information checkpoints

| Stop | What the player must understand | Proof in play |
| --- | --- | --- |
| Virilon Beta | Brack rescued an enemy. Hask chose to stay with him. | The rifle changes hands twice. Grist stays behind. |
| Yard | The ship will be scrapped. Brack and Hask restore power. Sira agrees to one flight. | Lit porthole, crew names and fuel change |
| Lane | The station pays for passage through a blockade. Escape is a win. | Live progress, hull repair, fuel and 350 CR receipt |
| Surgeon | Teller will leave with the last patient. Freight competes with space for families. | Show 150 CR versus Teller’s plating before choosing. Remember the choice at the next port. |
| Parts | Grist saved Hask. A recovered cell can restore shields. | Show Grist’s role and working shield capacity in the next fight. |
| Paid work | One contract is enough. Show the stakes of all three before launch. | Escort pays 450 CR, charges 350 CR plus a sight, depot 600 CR plus parts in the prototype. |
| One life sign | After Dutch signs on, Juno runs from the patrol and comes aboard. On her first watch she hears a survivor. Break through to the wreck. Hask disarms Moth, Teller treats him and Brack offers a bunk. | Eight crew before the rescue, nine afterwards. Verify one payment across skip, retry and reload. |
| Missions 1–3 | Juno finds an unsigned sealed-box listing. A direct beacon uses Brack’s code. Vance’s recording points to the Ridge. | No early Skarn image or name in calls, summaries, replays, contacts, map or journal. |
| Mission 4 | Hask refers Brack to Skarn for a discreet berth. The slate still needs opening. | Skarn identifies himself and suggests Halfway. Unlock his contact after the call. |
| Missions 5–12 | Every request follows an observed consequence or a named source. | Audit council, pause, ship return and a cold reload for every mission. Verify all endings against surviving crew. |

## Release checks and handoff

Run the relevant narrow tests during development, then the whole suite on the integrated commit.

```sh
node --experimental-strip-types --test tests/founding.test.ts tests/briefs.test.ts tests/pages.test.ts tests/desk.test.ts
npm test
npm run build
npm run standalone
```

Use [desktop release checks](PLAYTEST.md) plus a fresh Story run, a Captain run with all credits spent and a Coyote run with a withdrawal. Cover all three contracts across those runs. Reload before and after every recruitment, at the moral choice and at the handoff. Complete one original campaign save and resume Second Watch. Test title replay without a save and with both slots occupied. Verify offline assets and sound-off comprehension. Target 30–45 minutes through the opening and record actual times before adjusting it.

**Copy this into each agent brief**

> Take ticket FCxx from docs/FIRST_COYOTES.md. Read the intro brief and list your base SHA, dependencies and files before editing. Work on a child branch. Deliver your changes, integration calls, tests run, manual evidence and remaining risks. Include exact reproduction steps for any unresolved issue. Target campaign/first-coyotes and leave main untouched.
