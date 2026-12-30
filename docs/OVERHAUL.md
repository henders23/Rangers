# Rangers · A crew worth coming home for

Design brief for The Coyotes of Kestrel 9. Work from `coyotes/living-campaign` in [PR 31](https://github.com/henders23/Rangers/pull/31). Merging to main deploys the game. Keep development on the overhaul branch or branches based on it.

## What should a player remember?

“I sent Teller back for Hask. Six jobs later Hask got him out.” Build encounters that let a player tell a story like that in their own words. Give them a clear risk, a choice they understand, a visible consequence and a later moment when somebody remembers. Keep the crew’s dry humour and let silence do some work.

The starting build at 9589a0c already has twelve missions, ship and squad combat, a recurring Adjuster, ship rooms, a log, rescue decisions, crew promises and a divertible furnace. Extend these systems. Preserve the short route back into play, the three difficulties and existing checkpoints. A new player should be able to finish without discovering every optional scene.

## How to divide the work

Each numbered item below can be taken independently unless a dependency is listed. Claim an item in the PR or in your task brief before editing. Include your base commit, exact files, tests and remaining risks in the handoff. Keep changes to shared files such as main.ts, tactics.ts, tale.ts and watch.ts small. Put new rules in focused modules and give the integrator the call site. Coordinate changes to the same handler or save field. Fetch the latest branch before integrating. Never force-push over someone else’s changes.

| Pass | Item | Starting point | First deliverable |
| --- | --- | --- | --- |
| Graphic novel | 1. Illustrated scenes | src/offwatch.ts, src/shipbook.ts, public/comic | Hask and Teller after lights out. Four seconds is playable. Pick the next pair from playtest evidence. |
| Battlefield | 2. Set pieces | src/operations.ts, src/battlefield.ts | One collapsing route with a safe alternative |
| Battlefield | 3. Combat feedback | src/tactics.ts cues, src/main.ts playback | One weapon family with readable impact and a quick mode |
| Battlefield | 4. Faction behaviour | src/opposition.ts, enemy turns | One interruptible enemy pair tactic |
| People | 5. Relationships | src/offwatch.ts, src/watch.ts | One disagreement with two later callbacks |
| People | 6. Kestrel exploration | src/shipbook.ts, src/shipbook.css | One inhabited ship section with a changing detail |
| People | 7. The Adjuster | src/rival.ts, src/tale.ts | A remembered escape with a counter the player can see |
| People | 8. Field dilemmas | src/sidejobs.ts, src/crossings.ts | A distress call with a delayed payoff |
| Legend | 9. Finale | src/missions1012.ts, src/shipbook.ts | A finale that pays off two earlier choices |
| Legend | 10. New Game Plus | src/save.ts, src/tale.ts | A separate, optional second run with a remixed objective |

## Pass one · The graphic novel

**1. Draw the moments portraits cannot show.** Start with the earned conversation between Hask and Teller (bond 1:2). Show where they are, what the medic is doing and the fraction of a smile that gives away a joke. Keep the three lines and both orders playable. Then illustrate the most frequently earned pairs, the first rescue, the Adjuster’s return and a full-page final reveal. Give consequential variants a visible changed detail such as an empty chair. Maintain a shot list with scene key, prerequisites, art filenames, speaker, alt text and fallback. The list, with reference pictures, is in [art/BRIEF.md](../art/BRIEF.md).

Match the ink, paper grain, heavy shadow, palette and faces in public/comic. Use the crew portraits and existing scene art as references. Keep all lettering in the UI. Allow room for labels and speech at both laptop and desktop aspect ratios. Supply WebP artwork, load on demand, check the portable build and retain portraits for undrawn scenes. Avoid compulsory reveal timers. Back must postpone a conversation without making a choice. Verify that absent or captured crew cannot appear and an earned choice survives reload.

## Pass two · The battlefield

**2. Give each battle a different decision.** Aim for six signature encounters across the campaign. Count the existing furnace and spinning deck after testing them. Prototype a hull breach that cuts a corridor, an exterior crossing behind moving cover, a civilian evacuation and a retreat through failing lights. Start with the breach. Show the threatened tiles one full turn ahead. Let players spend an action to seal a door or take a longer route. Check that neither route strands the squad, the objective or a carried survivor. Use the same state for forecast and resolution. Test waiting, all spawn layouts and wounded teams.

**3. Make hits legible.** Start with rifle fire. Tie muzzle flash, recoil, tracer, impact, sound and the target’s reaction to one resolved cue. Distinguish armour, flesh, cover, misses and kills. Reserve camera cuts for rare reversals. Keep the board stable in reduced motion and preserve fast play. Check that skipping, muting or replaying a cue cannot apply damage twice and that rapid fire leaves the next actor selectable.

**4. Make factions teachable.** Try a machine spotter marking a Ranger for another unit. Show the target and firing line. Allow suppression, breaking sight or killing the spotter to interrupt it. Then try pirate feints, alien displacement and a visible black-glass chain reaction. Keep turns bounded and respect fog of war. Compare fixed seeds before and after. A player should be able to explain how to stop each attack after seeing it once.

Status: the west stairs in Mission 8 are the first one. Rules are in `src/rupture.ts`, and a plan opts in with `weak` in `src/operations.ts`. Pulling the grid key, or the end of round 5, starts the collapse. It falls at the end of the following round. The squad can shore it up for 1 AP from beside the stripes, run for it, or take the east stairs, which are eight tiles longer from the key. Enemies don't avoid the failing tiles, so they can be lured onto them. Simulated win rates match the previous build on all three difficulties. Whether a first-time player notices the choice in time still needs a human playtest.

Status, item 2, signature encounters: all six are in. None of them has had a human playtest.

| Encounter | Where | The decision |
|---|---|---|
| Furnace | Mission 7 | When to break the glass, and where to stand when it burns |
| Spinning deck | Missions 6 and 12 | Whether to move or shoot while nobody weighs anything |
| Collapsing stairs | Mission 8 | Shore them up, run for it or go round |
| Failing lights | Mission 3 | Run, creep or save the fuse |
| Trains, and a dish that shouts | Mission 10 | Ride or walk, and where everybody is when it goes off |
| Evacuation | Mission 4 | How many people to wait for before you cut the ship loose |

Status, item 2, failing lights at Listening Post 40. Rules are in `src/lights.ts`, and a plan opts in with `wiring` in `src/operations.ts`.

- Problem: once you had the tape, the walk back was the walk in, the other way round.
- Change: lifting the tape, or the end of round 8, starts the lights failing. The far end goes at the end of that round, then the middle, then the ladder end. The panel names the next stretch and its tiles dim before it goes.
- The rule: nobody can see somebody in the dark from more than four tiles away unless they've made a noise. Shooting, throwing something or moving twice in a turn is a noise. A knife isn't. It's the same for both sides. If the Husks can't find anybody they go to where the last noise was.
- The fuse box: marked from the start, in the far corner of the middle room, six tiles off the way home. Once the lights start going, 1 AP there saves whatever's still lit. Leaving somebody by it before the tape is lifted is the quick way.
- Later: the logbook has a page for walking out in the dark, or for leaving a light on.
- Changed while testing: the box started in the south room, where nobody could reach it in time. The lights first started by themselves before the tape could be reached. The dark first hid people from three tiles, which helped a squad that ignored it too much on Coyote. The archive job could land on the fuse box, and now can't.
- Simulated, 50 fights each. Wins, then Rangers down across all 50:

| Way out | Story | Captain | Coyote |
|---|---|---|---|
| No lights rule | 39, 80 | 42, 97 | 19, 162 |
| Run | 45, 45 | 44, 85 | 26, 148 |
| Creep | 42, 22 | 45, 62 | 40, 112 |
| Fuse | 48, 41 | 41, 74 | 28, 127 |

- Standard balance check on Captain: this fight went from 15 to 18 wins of 20 for a basic squad, and 16 to 17 with team orders. No other fight changed.
- Uncertainty: nobody has played it by hand. Creeping may be too good on Coyote, since taking an extra round or two costs little. A tile you can't pick in the dark means somebody's standing on it. This deck also has the archive job, which may be too much for a third mission.

Status, item 2, the evacuation at Halfway. Rules are in `src/berth.ts`, and a plan opts in with `people` in `src/operations.ts`.

- Problem: berth nine was two switches and a wait. Nothing made you think about when to leave.
- Change: twelve people are hiding in Dovi's flour store, in the far corner. Any Ranger can call four of them across for 1 AP. They walk to the ship by themselves, three tiles a turn, on tiles that are marked before you end the turn. The ship still goes two rounds after the second clamp, whoever's aboard.
- Marines: nobody shoots at them. They won't walk within four tiles of a marine you can see unless you've pinned him. If a marine gets that close they're stopped. You have one whole turn to pin or drop him before those four are taken.
- Ways to help: open a door for them, pin whoever's in the way, or break the generator. Its cables block the short way, so that saves eight tiles.
- Pressure: from round 10 a patrol turns up each round that anybody's still walking, three at most.
- Leaving them alone: the fight is exactly as it was.
- Later: after Halfway is destroyed there's a scene at the next port. Everybody you got out has had a whip-round, at 50 CR each. If you left all twelve, Juno has found their names. The logbook has a page that night and another at the end.
- Changed while testing: clearing the deck used to save people who'd never been called. They walked five tiles a turn, so they were all aboard long before the second clamp mattered.
- Simulated with team orders, 40 fights each:

| | Story | Captain | Coyote |
|---|---|---|---|
| Won, leaving them alone | 37 | 36 | 8 |
| Won, going for them | 35 | 28 | 15 |
| Of those, all twelve out | 33 | 25 | 14 |

- The Coyote figure is higher because the simulated squad pins marines it would otherwise ignore. It doesn't mean that helping makes the fight easier. Coyote is hard here either way, as it was before.
- Uncertainty: nobody has played it by hand. The people are simple figures and jump from tile to tile. A squad that wins with anybody out usually gets all twelve, so there may not be enough in between.

Status, item 2, the Dampening Field. This is the eleventh of the big fights and replaces the crossing under the black ship's gun. Rules are in `src/wagons.ts` (the trains, `rails` in `src/operations.ts`) and `src/shout.ts` (the dish, `shout`). The set is `src/moon.ts`.

- Place: a mine in the bottom of a crater, 32 by 22. One dial is in the winding house, the other two storeys up under the dish. You start unseen.
- Trains: three of them, six squares every time you end a turn, before anybody else acts. Ice blocks fire. Stand on a flat car and it takes you. Stand in the way and it's 4 HP (2 on Story) and off the rails. Same for husks, who don't ride. For 1 AP you can hold one for a turn.
- The dish: the first dial wakes everybody, and the dish shouts at the end of that turn and every third one after. Whoever isn't braced or aboard goes over, on both sides. Husks on their backs lose that turn. Rangers get up with one action. A Howler stays on its feet.
- The black ship is only scenery now. The logbook page and the page at the end still remember holding a train, being hit by one or neither.
- Simulated with a trained squad, 8 fights each, bots that never ride on purpose: Captain with six or four 8 of 8, Coyote with six 7 of 8, with four 4 of 8.
- Uncertainty: nobody has played it by hand.

Status, item 2, the Heart of the Silence. This is the twelfth of the big fights. It replaces both rooms of Mission 12: the walk (`tale-heart`) and the last stand (`tale-stand`), which are now one place. Rules are in `src/silence.ts` (`pairs` in `src/operations.ts`). The set is `src/harvester.ts`.

- Place: the inside of the Harvester, 32 by 22, with Kestrel 9's nose through the west wall. Two walls to get past, each with two doorways, and the caretaker's room at the far end with four. You start unseen.
- Doors: they go in pairs, one open and one shut. At the end of a turn each pair changes places unless one of your people can see the open one or somebody's standing in it. There's always a way through.
- Voices: three people who called for help and didn't get it, picked from what's happened in your campaign. From round two one of them calls whoever's furthest from a friend. At the end of the turn they walk five squares towards it, unless somebody's beside them or they're braced. For 1 AP next to a voice you can answer it. It stops for good, stays quiet in the last room, and the caretaker has one fewer body to move to.
- The walk has no round limit and no loss of gravity any more. More guards come three rounds after you're noticed.
- The stand is six rounds in the caretaker's room, with the guards just outside the doors. "Go back, from anywhere" works through walls now, because on this map it has to.
- About 149,000 triangles on Laptop graphics.
- Simulated with a trained squad. The walk: Captain with six or four 8 of 8, Coyote with six 7 of 8, with four 5 of 8. The stand: Captain with six or four 12 of 12, with one or two lost, Coyote with six 10 of 12, with four 3 of 12, and four of the six are usually down by the end.
- Uncertainty: nobody has played it by hand. The simulated squads hardly ever answer a voice.

Status, item 2, Level Four. This is the thirteenth of the big fights (`tale-ash`), in what’s left of the market from the fourth. Rules are in `src/air.ts` (`air` in `src/operations.ts`), and the set is `src/ruin.ts`.

- **No air, no noise.** The market’s open to space. A shot there isn’t heard indoors, if nobody sees it and whoever’s hit goes down that turn.
- **Two ways out.** Opening the door wakes everybody, and the other stretches lose their air one at a time, every other turn. The six go to the tug (longer, indoors) or the ship (shorter, no air). Changing your mind is free.
- **Your air.** Where there isn’t any they only walk within two squares of one of you, so the squad can stand in a line and pass them along. Three turns without, and two of them are lost. Lose all six and you’ve lost.
- **Afterwards.** `tale.watch.six` keeps how many came out. Kit always does.
- **Check.** `tests/air.test.ts`. Test bots only, eight tries each. Captain: 8 with six people to the tug, 8 with four to the tug, 8 with four to the ship. Coyote: 7 with six to the tug, 8 with six to the ship, 6 with four to the tug.

Status, item 2, the Order at Palisade. This is the fourteenth of the big fights (`tale-vow`), in Orrun’s yard at night. Rules are in `src/order.ts` (`order` in `src/operations.ts`), and the set is `src/palisade.ts`.

- **Hask can walk in.** He starts at the front gate, and the young guards take him for an officer. Once a turn he can send one to bed. Two of them were at Palisade and know him within three squares. Everybody else goes over the west wall: a gap in it, or a back door that’s bolted from the inside.
- **The offer.** Talk to Orrun upstairs and he holds out the signed order. He waits until you end the turn, so you can get people in place first.
- **Take it.** He walks to his boat and leaves, the young guards stand aside, and the old company come for the paper with their names on it. Get whoever’s carrying it to your boat.
- **Turn him down.** The order’s on the fire (3 damage to save it, that turn only), the whole yard wakes, and he runs for his boat, which goes in seven turns.
- **Seen first.** There’s no offer. He burns it and runs, with a longer start for you.
- **Afterwards.** `tale.watch.order` keeps whether he lived and whether you have the paper.
- About 167,000 triangles on Laptop graphics.
- **Check.** `tests/order.test.ts`. Test bots only, eight tries each: 8 of 8 on Captain and Coyote, with four or six, either way, except Coyote with six taking the order, 7 of 8.
- Uncertainty: nobody has played it by hand. The bots get everybody in place before Hask speaks, and never try to save the order from the fire.

Status, item 2, Lost Property. This is the fifteenth and last of the big fights (`tale-brig`), aboard a Directorate prison ship. Rules are in `src/brig.ts` (`brig` in `src/operations.ts`), and the set is `src/prison.ts`.

- **Your guns are under your coats.** Warders only see what’s in front of them, and cameras turn when you end your turn. Red squares are being watched now, amber ones will be next turn. Come up behind a warder and you can cuff them. Drawing is free, but they notice a gun from further off.
- **The desk opens one cell, or all of them.** Just Cobb’s is quiet for nine rounds, until somebody counts. Every cell is twelve more people who sit on the nearest warder, and the whole ship knows.
- **It changes afterwards.** What you chose is saved as `tale.watch.cells`, and Cobb has something to say about it. Going back for one of your own crew who’s been taken uses the same ship.
- **Checked** with test bots only. About 211,000 triangles on Laptop graphics.

Status of item 4: the machine pair is in. Rules are in `src/spotting.ts`. A Sentinel marks a Ranger and a Marksman or Titan fires on the mark at the end of the turn. Pin or kill either one, or break either line, to stop it. Moving within sight does not. Bracing halves the damage. Both machines must be visible to the squad when the mark is made, and they rest a round between marks except on Coyote. On machine decks this replaces the generic targeted shot. Story has neither. See the second watch update below for raider retreats, Krell hooks and glass chains.

Status of item 3: every shot now records what it landed on (body, armour, cover or nothing) and the damage dealt, once, as the rules resolve it. Rules are in `src/impact.ts`. The words, sparks, sound, tracer and camera all read that record. "Hit cover" appears only when the shot would have hit without the cover. The action camera has three settings: Key moments (the new default, for kills, grenades and signature moves), Every shot and Off. Simulated fights are identical to the previous build. The sound mix has not been checked by ear. With reduced motion, results appear in the text line only.

## Pass three · The people

**5. Let friendships change under pressure.** Build on the existing help records and promises. If a partner is captured, let the other argue for a rescue. A rescue and a decision to sail on each deserve a distinct line later. Never spend a promise on the player’s behalf. Check loaned, injured, missing, released and dead crew, including the epilogue. Keep one promise use per squad fight.

Status of item 5: when somebody is captured, a crewmate who shares a bond with them argues for a rescue. Rules and lines are in `src/quarrel.ts`. The save records what Brack says and what then happens: fetched, left behind or escaped. It comes back as a conversation after lights out, one line in a later squad fight with both of them on the deck, and their logbook entry at the end. It costs nothing and never uses a promise. Brack is never the one arguing, so a prisoner whose only bond is with Brack gets no scene. Only Hask, Teller and Grist have their own opening lines. The rest share one.

**6. Make Kestrel a home.** Begin with the mess and adjoining bunks on an illustrated cutaway. Show who is present, a keepsake and one sign of recent hull damage. Clicking a person should open an existing conversation or a short optional exchange. Keep the direct room buttons and an obvious way back to the next mission. Verify the same person cannot occupy two rooms at once.

Status, item 6, first part: the mess and the bunks.

- Problem: the ship plan was eight buttons beside a still picture. The mess showed one person at a time, and nothing told you where anybody else was.
- Change: “Mess and bunks” on the ship plan opens the side of the ship. Everybody aboard has a bunk with their keepsake on the shelf. About five of them sit at the table, and the group changes with each mission.
- Click somebody with something to say and you get their existing conversation, then come back here. Anybody else has a three-line exchange, two each, which take turns by mission. Neither gives anything or saves anything new.
- The hull shows in the same picture: nothing at 90% or more, a scorch below that, a hole with a mattress in it below 60%, and two holes and a red light below 35%. It goes when the hull’s mended.
- One function in `src/below.ts`, `whereabouts`, puts each person in one place. The cutaway and the sickbay page both use it. Tests go through every mission and step with somebody captured and somebody hurt.
- Fixed on the way: somebody being held on a brig tender could still be sat with in the mess, or turn up in somebody else’s conversation. Those now wait until they’re back. Supper doesn’t wait, because the story’s in it, so a captured person can still have a line there.
- The eight room buttons are along the bottom. “Back to the job” or “To the map” is always on the page. The old bunks page is still there as “Who trusts who”.
- Uncertain: whether people find it, since it’s one click further in than the mess page. The bunks have no artwork of their own. Sira’s cards and Juno’s tape are drawn in code.
- Left to do: the other compartments.

**7. Give the Adjuster a memory.** Preserve her existing tactics tracking. After an escape, carry one specific event into the next encounter through a line, a visible equipment change and a countermeasure announced before it fires. Later offer a costly truce or pursuit consistent with her fate. Check that a resolved rival cannot reappear as an enemy or speak from the dead.

Status, item 7: first part built, in `src/crane.ts`.

- Problem: Crane never boarded in this campaign, so there was no escape to remember. Nothing recorded how a meeting with her ended.
- Change: she comes aboard at Halfway (`tale-docks`) and the Ring-City (`tale-city`), once each and never on a retry. On the first visit she only counts: she never fires, can't be caught, and leaves as soon as she's hurt. The last thing that hurt her, and who did it, is saved as `crane` in the watch manifest. On the second visit that sets her opening line, her kit, her tag and her coat colour. Shot or untouched brings smoke (−40 aim past three tiles both ways, −20 on Story). A grenade brings one back, on fixed tiles. Melee brings a wired coat. Each is announced for a full turn once she's in sight and used once. Pinning her stops any of them. So does breaking her line to the grenade's centre tile. Hurting her doesn't.
- Fate: caught, killed or settled by the truce, she no longer boards, plates a hull, sells a truce or speaks. The ship's Adjuster page and the ending follow her fate.
- Repeat check: `tests/crane.test.ts`. By hand, see `docs/PLAYTEST.md`.
- Simulated difficulty, 60 fights each, fresh squad, basic / teamwork wins. Captain: 60 / 60 with and without her on both decks. Coyote at Halfway: 37 / 47 without her, 39 / 50 with her. Coyote at the Ring-City: 47 / 47 without her, 42–45 / 43 with her. Hurt Coyote squads lose more at the Ring-City: 35 / 34 falls to 26–28 / 27. Forty continuity campaigns all finish, with 96 retries against 85 before.
- Uncertain: the coat colours are subtle under the red enemy outline, so the tag does most of the work. Smoke has no effect drawn on the deck. The simulated teamwork squad always pins her, so nobody has yet judged by hand whether pinning is too reliable an answer.

Status, item 7, second part: the offer and the chase. Rules are in `src/crane.ts`, the deck is `courier` in `src/operations.ts`.

- Problem: once she'd got away twice, nothing more happened with her.
- Change: home from Mission 8 (up to Mission 10, for older saves), if she's met you and is still free, she comes to the airlock. Her line uses the last remembered event. Pay 400 CR (200 on Story) and she stops plating ships and burns her notes on the squad. Turn her down and you get one boarding of her courier, `tale-courier`, which is never on the wall. You can leave her waiting until you sail. The answer is saved as `parley` in the watch manifest, and older saves load without it.
- The chase: she runs four tiles a turn for the marked launch, and the panel counts the turns. Pinned, she stays put. At 40% health she gives up if she's pinned or can't get past you. Reaching the launch, or withdrawing, ends it for good, and she won't take money after that. Catching her pays 300 CR and wipes her notes. She can be killed, and the scenes afterwards change to suit.
- Repeat check: `tests/chase.test.ts`. By hand, see `docs/PLAYTEST.md`.
- Simulated chases, 60 each: a squad that pins her wins 52–54 on every difficulty, usually on round 5. One that never pins or blocks her wins none. All forty continuity campaigns finish, still with 96 retries: 18 paid, 14 caught, 4 killed, 4 escaped.
- Uncertain: the simulated squad never blocks her on purpose, so cutting her off is only covered by a unit test. Difficulty mostly changes how much the bailiffs hurt, not how often she's caught. There's no drawing of Crane, so the offer uses the receipts picture.
- Left to do: a portrait of Crane for the offer and her radio lines.

**8. Ask for a sacrifice in the field.** Start with a reactor distress call. Telegraph the deadline, route and cost of splitting the squad. Allow rescue, deliberate refusal and expiry. Record the result once and bring a survivor or a message back at the next relevant port. Reuse the side-job interface. Test completion of the primary mission on the last available turn, retreat, retry and reload. Optional rescues must never lock progression.

Status, item 8: the first call is in, on the furnace deck in Mission 7. Rules are in `src/distress.ts` and the words are in `calls` in `src/sidejobs.ts`.

- Problem: the new campaign had no side jobs on its decks, so nothing pulled the squad apart.
- Change: three stokers are shut in the coolant room, in the opposite pit from the first node. They have air until the end of round 4, or 5 on Story. The page before the job mentions them. On the deck, the panel gives the deadline and the earliest round anybody could have the door open, if nobody's in the way. Opening it takes a Ranger's whole turn.
- The other answer: tell them you're not coming. It's free, but only while there are two rounds of air left, because they need that long to try the duct. One of the three makes it. Say nothing and none do. Winning before the air runs out also gets them out. If the air runs out on the turn you win, it's too late.
- The result is saved once as `hail` in the watch manifest, whether the job was won or lost. Pulling out while they're still waiting settles nothing, so they'll be there on the retry. Older saves load without it.
- It comes back at the next port with fuel. The three you rescued fill the tank and mend up to 60 hull. Otherwise there's a message or a tape, and no reward.
- Fixed on the way: every side job said it cost 2 AP and only took 1. It now takes 2, in the older campaign as well.
- Repeat check: `tests/distress.test.ts`. By hand, see `docs/PLAYTEST.md`.
- Simulated furnace decks, 60 each. On Captain, a squad that uses teamwork wins 59 if it goes and 60 if it doesn't, with 12 Rangers down against 8. A basic one wins 57 against 60, with 117 down against 50.
- All forty continuity campaigns finish, with 96 retries as before: 11 rescued, 14 warned, 15 lost.
- Uncertain: the simulated squad heads for the door from the first turn and always has it open in round 3. Whether round 4 is fair for somebody reading the deck for the first time needs a person.

Status, item 8, second part: a fix for Coyote, and a call from the War-Hall in Mission 9.

- Problem: on Coyote, simulated squads did better by going to the coolant room. A squad that walked there and left the door shut did just as well, so the gain came from the route. Opening the door cost almost nothing.
- Change: on Coyote that door is wired. The panel and the button both say so. Opening it brings one more furnace hand the next round, at half health and hitting for 2 less.
- Coyote furnace deck, 60 each: with teamwork, going wins 55 against 60, with 120 Rangers down against 51. A basic squad still does better by going, 31 wins against 19, because its usual route is so poor. Walking there without opening the door wins it 50.
- The second call: nine recruits have shut themselves in the armoury, away from the drum. The door holds until the end of round 3, or 4 on Story. Get them out for a Ranger's whole turn, or tell them to run for it, which is free. Either way the two guards nearest the armoury are pinned that turn. Running costs most of the nine. Stopping the drummer before the door goes saves them too.
- At the next port, the nine bring a level of armour, or 400 CR if there's no room for more. Three of them come if they ran. Otherwise there's a recording.
- Results are now saved per call as `hails`. A save with the older single `hail` is converted when it loads.
- War-Hall, 60 each, going against saying nothing. Captain: 59 wins against 60 with teamwork, 42 against 57 for a basic squad. Coyote: 42 against 59 with teamwork. The basic squad loses nearly all of those either way. Story: 60 and 59 against 60.
- Uncertain: telling them to run helps a weak squad a lot, 34 wins against 2 on Coyote. That's the temptation, but it may be too good. That figure is from round 2 with a basic squad.
- Fixed on the way: once a call was settled, a stray “Settled” label printed over the goal at the top right.
- Left to do: artwork for the stokers and the recruits. The scenes at port use existing pictures.

## Pass four · The legend

**9. Make the finale belong to this crew.** First map the existing choices and endings. Use rescued allies to open a route and a past rival decision to change the cost of holding it. Let a surviving pair spend their promise at a decisive moment under player control. Provide a viable unsupported route. Give each outcome a short illustrated coda drawn from the log. Integrate items 5, 7 and 8 only when their outcomes are stable. Test runs with every ally absent and every ally present.

Status, item 9: first part built, in `src/finale.ts`.

- What was already there: Mission 12 asks one question. Burning the ship sends everybody home without it. Holding the room is a six-round fight that keeps it, and anybody down at the end is lost, except Brack. Earlier choices already changed the medkits (the pods), the number of volleys (Redline-9 or the signal boat) and the logbook's page about Crane.
- Problem: the people you'd rescued and the pairs you'd built made no difference in the last room.
- Back way out: the stokers and the recruits, if you got them out, can each carry one fallen Ranger to safety. It takes one action from somebody within two tiles. That Ranger leaves the fight and isn't lost. Brack can't be carried.
- Crane: paid, there's one more volley in the last round. In a cell, the guards aim 10 worse. Met but never settled, the third volley is gone if you'd earned one. Dead, or never met, nothing changes.
- The last promise: in rounds 5 and 6 one pair can keep their promise from anywhere in the room, even if the squad has already used one. Going back crosses the room, needs no medkit and braces both of them.
- Nobody behind you: the fight is exactly as it was. The choice page lists whoever is coming before you commit.
- Codas: the logbook ends with a page each for Redline-9, the stokers and the recruits, whichever ending you took. Anybody carried out, or in the last promise, gets their own line. The last comic has a new page if somebody was carried.
- Two versions were thrown out. An extra volley from Crane at the start made things worse, because fallen guards then got up together. Taking away one of the ship's own two volleys cost Coyote about half its wins.
- Simulated stands, 60 each, using team orders. Wins, then wins with nobody lost:

| Behind you | Story | Captain | Coyote |
|---|---|---|---|
| Nobody | 60, 24 | 60, 1 | 56, 3 |
| Stokers and recruits | 60, 31 | 60, 24 | 52, 8 |
| Crane paid | 60, 39 | 60, 22 | 60, 10 |
| Crane in a cell | 60, 29 | 60, 2 | 60, 4 |
| Both crews, Crane paid, third volley, promises | 60, 57 | 60, 60 | 60, 58 |

- Uncertainty: nobody has played it by hand. The simulated squad fires volleys as soon as it can and hands people over at once, which on Coyote can leave too few to hold the room. With everything behind you it may be too easy. Crane in a cell may be too small to notice. The codas reuse existing art.

**10. Earn a second campaign.** After a completed ending, offer a separate save with an alternate opening squad, one remixed objective and a veteran commander. Explain what carries over before confirmation. Preserve the original ending and log. Keep permanent death optional and defer it until replacement crew and story fallbacks are proven. Test cancellation, interrupted writes, old saves, returning to the original run and completing both routes. Depends on the finale and save review.

## Review after each playable change

- **First-time player** — Can I see my goal, the immediate risk, the cost of acting and a way back? Test with tooltips closed.
- **Tactics player** — Can I exploit waiting, repeat a reward, or win by using the same order every turn? Try an injured party with poor gear.
- **Narrative designer** — Can I trace this scene to a decision? Does everyone present belong here? Remove dialogue that repeats the interface.
- **Art director** — Inspect actual frames at 1280 × 720 and 1920 × 1080. Check faces, speech, contrast, camera stability and reduced motion.
- **Integrator** — Run npm test and npm run build. For artwork run npm run standalone and check offline. For combat run node scripts/balance.ts 20 Captain --rival and node scripts/continuity.ts 40. Record worst seeds and retries as well as wins. Continuity bypasses travel and follows a fixed route. It cannot measure enjoyment.

For each pass record the observed problem, change, repeat check and remaining uncertainty in the handoff. Use [the playtest checklist](PLAYTEST.md). Revisit a design if its benefits disappear with weaker crews or on a small laptop. Prioritise observed blockers over new systems. Seek first-time human feedback before treating replay value or emotional impact as proven.

### Illustrated scene register

| Scene and unlock | Art in public/comic | Speaker and framing | Replay |
| --- | --- | --- | --- |
| Four seconds, after Hask and Teller earn bond 1:2 and return to the ship | four-seconds-0.webp through four-seconds-2.webp | Hask in a sickbay two-shot, Teller with dressing, Hask reacting | Bunks after either promise. The first frame enters the flight log. |

Register the next three-panel scene in the strips table in src/offwatch.ts with a title, filename stem and three alt descriptions. Keep the speaker order A, B, A. Unillustrated pairs use the existing portrait layout. The replay reads a saved choice and cannot replace it.

## Review of the fourteen commits through b5d3189

The most convincing work connects decisions across missions. Saving workers changes who can carry an injured Ranger out of the last room. Keep that link visible before the player commits to holding the room. The largest gaps are faction variety, illustrations for the different outcomes and a separate second campaign.

| Item | Finding and next check |
| --- | --- |
| 1. Artwork | Rows 1–13 and 93 are wired in. Split [the next batch](../art/BRIEF.md) by row number, starting with 14. Use separate branches and keep the original filenames for redraws. Check rescue counts, Crane’s fate and an ending with losses using tests/artwork.test.ts. |
| 2. Set pieces | All six encounters exist. Try playing the moonlet and Ring-City without opening tooltips. Check whether a new player can predict the danger and spot the alternative route. |
| 3. Combat | The landing cue and camera choices are strong. This pass replaces the overhead beam with muzzle, tracer and impact effects, corrects actual HP feedback and applies Loader armour once. Check readability at low frame rates and listen to the mix. |
| 4. Factions | Retained the Sentinel and gun pair, including both interruptible sight lines. The new attacks are described below. Check whether players spot the marked destination before their first encounter. |
| 5. Bonds | A rescue can pay off at the reunion, in battle and in the ending. Skipping the argument used to invent a conversation later. This pass fixes that path and adds individual appeals for nine more crew. |
| 6. Ship | The room roster now knows who is absent. Test whether first-time players discover the cutaway and return to their job without help. The bunks still need a dedicated illustration. |
| 7. Adjuster | Earlier encounters affect the offer and chase. Check whether players can identify which tactic caused her equipment change before the next shot. |
| 8. Dilemmas | Two distress calls and delayed payoffs meet the initial brief. Play a run that deliberately refuses both and check that the costs felt fair. |
| 9. Finale | The rescue and promise payoffs work. The fully supported win rates above suggest a risk of a foregone conclusion. Watch human decisions before weakening earned advantages. |
| 10. New Game Plus | Second watch is playable from the title screen after either ending. Keep the original and second saves independent. |

### Artwork register for this pass

| File under public/comic | Trigger | What to look for |
| --- | --- | --- |
| pulled-out.webp | A lost job in the log | A gloved hand hauls a Ranger over the ramp |
| berth-run.webp | Four, eight or twelve evacuated at Halfway | The small gap between Dovi’s hand and the baker’s |
| forgewindow.webp | The Star-Forge briefing and siege log | Workers below the falling crane |

Rechecked the log with staged saves at 1280 × 720 and 1920 × 1080. The original fixed height cut off the ramp and the lower gantry. The log now uses a 16 by 9 frame. Old rescue and retreat entries select the new art at display time without rewriting saves.

On the Captain continuity route, all 40 seeds reached home after Mission 12 with 100 retries in total and a worst case of six. The script bypasses travel and follows scripted decisions. These checks establish progression on that route. They leave first-time comprehension, sound and enjoyment for human testing.

## Second watch and crew consequences

Based on e6c8c91. Continue development on `coyotes/living-campaign`. Coordinate edits to the shared turn loop, ship screens and checkpoint handlers.

- **Combat.** On Captain and Coyote, human raiders can fire and retreat into overwatch. Krell can pull a Ranger one tile and cancel their overwatch. Both replace an ordinary targeted attack. The line and stripes show the planned move. Pin the attacker, brace, step away or block the destination. A broken move costs the enemy its action. See `src/manoeuvres.ts`.
- **Decks.** The power cell on Odds and Ends and the seal on The Other Half trigger collapses. There is a longer way around each. Shooting a brittle Husk can now shatter a group. Check the projected shard damage on a lethal target and brace nearby allies. Test visibility on a crowded deck.
- **Crew.** In Ship plan → Mess and bunks, select a bonded Ranger and choose Cover. One order can be active. Deploy both and stay within two tiles with line of sight. The protector needs at least 4 HP and spends 3 to leave their friend on 1 HP. The order expires when used. A broken rescue promise suspends trust with Brack and costs the disappointed friend 5 aim within three tiles of him until one helps the other.
- **Ship.** Inspect numbered plates above the mess table for Munoz’s notes. The largest hull loss of at least 15 points per mission survives repairs. The most recent protection appears at both bunks, and the log records each intervention. The dedicated bunk illustration remains open.
- **Replay.** Finish either route and choose New Game Plus. The second watch has a new seed, Sergeant Brack, Dutch, Moth and Teller, and the first surviving bond among available starting personnel. Losing Kestrel grants a dressing on each landing. Saving her grants Brack an extra starting action on story decks. Cut the power feed before taking the black box. Halfway reverses the clamps. Old Iron commands the War-Hall. This reuses the twelve-mission story.
- **Storage.** The first save stays at `kestrel9-v1`. The second uses `kestrel9-v1-second` and keeps the last valid state in `kestrel9-v1-second-previous`. Each has its own interrupted-sortie flag. See `src/secondWatch.ts` and `tests/living.test.ts`.

### Evaluation

The initial cargo collapse stranded all four ordinary squad simulations. Moving the break to the upper grates restored a route. The new tests check every remaining tile in both deck orientations. Browser checks used staged saves for cancellation, starting and reloading the second watch, returning to the original ending, inspecting a plate and saving a cover order.

All 40 Captain runs of `node scripts/continuity.ts 40` reached home, averaging 2.08 retries with a maximum of 5 on seed 24. All 20 runs of `node scripts/continuity.ts 20 --second` reached home, averaging 2.25 retries with a maximum of 7 on seed 19. The latter alternates inherited endings and takes the opposite route at the end. Both scripts bypass travel. Ask human players to try seed 19 and report whether the second clamp or the veteran is the point they would change. These runs test completion, not enjoyment.

## The plan, and the Star-Forge trial

- **Problem.** Squad jobs started without telling you their shape. You learned about the second relay, the late arrivals and the way out by meeting them. Every job was also the same size, four people on one deck, from the first mission to the last.
- **The plan.** Every squad job now opens on a plan before "Who's going?". It has a map of the deck, the steps in order and what anybody could know in advance. Enemy positions and Crane stay hidden. It's drawn from the deck you'll land on, so it can't disagree with it. The numbers on the map are the numbers of the steps. During the fight the same steps sit under the mission's name. See `src/outline.ts`.
- **The opening shot.** The camera shows the objective, then comes back to the squad after two seconds. Any click, key or scroll ends it. Hunts, and anybody with animation off, start on the squad.
- **Star-Forge.** Mission 7's furnace deck takes six, and each of them moves further (one tile in the first version, two now that the deck's bigger). There are two ways in: all by the door, or three by the door and three on the far gallery. Once the furnace is out there's a second deck, the launch slip. Wounds and used kit carry over, and everybody standing gets 3 HP back. The slip is three floors high and falls away from the bottom in four stretches. The lift only stays while somebody ends the turn on the lever, and each Ranger boards it for one action. Shoring up a stretch buys a round, and then it goes with the next. See `src/onward.ts`.
- **Ring-City.** Mission 8's grid control is now a tower of homes, three floors high, with a staircase at each end. The squad starts unseen. Pulling the key brings the late marines up the west side, and the west stairs fall at the end of the round after with whoever's on them, for 9 (`heavy` on a plan's `weak`). A heavy fall comes after the enemy has moved, so it can be used as a trap. Left alone, the stairs start to go after round 12. See `src/tower.ts`.
- **War-Hall.** Mission 9's hall is seen end to end: a nave with tables, a gallery, kitchens and an armoury, and a drum the size of a house. The squad starts unseen. Every even round is on the beat: shots aren't heard and do double damage, but anybody left hurt shouts at the end of the turn, and a guard within six squares who sees somebody go down wakes the hall. Once it's awake, guards hit 2 harder on the beat. Cuffing the drummer brings the rest of the hall in, and then one guard comes round at the end of every turn, the furthest from the drum first. Hask or Vohn can talk one more round each round. See `src/drum.ts` and `src/warhall.ts`.
- **What we measured.** 50 simulated runs per setting, both decks, by the door and by the shaft. Story: 100% and 100% won. Captain: 100% and 96%. Coyote: 90% and 90%. Nearly every loss is on the second deck. It averages 13 to 15 rounds in all, with 17 the longest. The first draft of the slip won 54% to 68% on Coyote. The bandage between decks fixed that.
- **Found on the way.** The simulated player hangs back from an exit tile unless it's carrying something, so it never boarded the lift. That was the test player, not the deck. A fallen stretch also used to leave its walls standing in mid-air.
- **Not known.** Nobody has played it by hand. Whether six feels richer or only slower is the question the trial is for. Losing on the slip means starting again from the furnace deck. No other mission has six people or a second deck, and none should until this one's been judged.

## The squad decks, rebuilt

- **Problem.** The decks were made of plain boxes with a picture on them. Crates, walls and stairs had no real shape, everything was evenly lit, and coloured squares covered the floor. It looked rough next to the comic pages.
- **The set.** About 70 modelled pieces: floors, walls, doors, stairs, rails, crates, consoles, tanks and the rooms beyond. Blender's Python package builds them from `scripts/assets/kit.py`, with wear, grime and ink lines baked in. `scripts/assets/packkit.mjs` packs them into `public/kit`, 3.0 MB on High and 1.7 MB on Laptop. `src/deckSet.ts` chooses the pieces, colours and props for each kind of place. If the pieces haven't loaded, the old boxes stand in.
- **Different places.** The indoor story decks used to share four looks. Now each has its own paint, lamps and furniture: pews in the chapel, sofas in the hotel bar, sacks on the mail ship. It's one table, `fitted` in `src/deckSet.ts`, and a test stops two decks ending up alike.
- **Light.** Lamps throw pools of light on the floor, corners are darker, and parts of the deck nobody can see go cold and dim. It's worked out once per deck, not every frame. See `src/deckLight.ts`.
- **Markings.** Where you can go is an outline with a faint tint. Ground under the ship's gun is one red area, and the shelter behind the wagons is outlined in white. The damage number shows on the tile you're pointing at. See `src/reach.ts`.
- **Finish.** Lamps glow, and the colours lean towards the comic's, on the board and in the close-ups. See `src/finish.ts`. Laptop graphics leaves this out.
- **Slow machines.** If frames run late, the game first drops to softer shadows and simpler edges, then to a slightly smaller picture.
- **Bigger decks.** A deck can now be any size, set by its own plan. The furnace deck was the first, at 20 × 14 where most are 16 × 12. Everybody there moves two tiles further than usual, and the second team comes in round 5, not round 3, because it's a longer walk.
- **What we measured.** The Carriage Paid deck takes 55 draw calls and 359,000 triangles a frame. The old one took 29 and 352,000. The furnace deck takes 58 and 506,000. On the furnace deck and the slip, 50 runs each by the door and by the shaft: Story 100% and 100%, Captain 98% and 100%, Coyote 92% and 100%. All 60 continuity runs got home, averaging 2.4 retries before and after.
- **Found on the way.** On the bigger furnace deck the first layout won 4% of Coyote runs by the door. The second team was arriving while the squad was still crossing. The wired coolant door also promised company "next round" and then waited for the second team. It keeps its word now.
- **Not known.** The real frame rate. It has only run here without a graphics card. The simulated squad says nothing about whether a bigger deck is more fun.

### The late decks, bigger

- **Change.** Five more decks are now 20 × 14: the city (Mission 8), the War-Hall (9), the moonlet (10), and the Harvester's heart and last room (12). Everybody moves one tile further than usual in the city, the hall and the heart, and two on the moonlet. The last room keeps ordinary movement, because nobody has to cross it.
- **What moved with them.** The city's west stairs still fall, and the way round is now 35 steps where the short way was 21. The moonlet has three wagons on a longer rail, not two. The coolant room and the armoury are calls from new spots. A test checks that both can be reached whichever way up the deck is.
- **What we measured.** 50 simulated runs per setting, for a squad that looks after itself and one that works together. Coyote, before (40 runs) and after:

| Deck | Alone, before | Alone, after | Together, before | Together, after |
| --- | --- | --- | --- | --- |
| City | 100% | 100% | 100% | 100% |
| War-Hall | 20% | 58% | 100% | 100% |
| Moonlet | 93% | 100% | 93% | 100% |
| Heart | 3% | 68% | 80% | 94% |
| Last room | 55% | 70% | 63% | 90% |

- **On the easier settings.** Story and Captain win 86% or more on all five, whichever way the squad plays.
- **Found on the way.** A few tiles can swing the moonlet from 3% to 100%, so layouts were searched for, not drawn by eye. "Think of nothing" costs everybody a tile of movement, which hurts more on a longer deck. The first big heart won 26% of Coyote runs with it, down from 46%. The final one wins 96%.
- **Since then.** These decks came out easier on Coyote than they were, so the last two missions have been tightened. See below.

### The last two missions, on Coyote

- **Problem.** The bigger decks made the end of the game easier on Coyote than the old small ones. In Mission 11, a player who changed target and dodged won every shell fight, whichever plan they'd picked.
- **Change.** Only on Coyote. In the heart, there's one round less, and the second team comes a round sooner. In the last room, the second team comes a round sooner and everybody hits for one more. The plan page shows the new rounds, and now says when company's coming in the last room too. In the shell fight, the pylons hit one harder, or two harder with "All at one pylon" or "Wait for the gap", because both of those already make it easier. The council says so on those two cards.
- **What we measured.** On Coyote, 50 runs a deck setting and 40 a ship setting:

| Fight | Alone, before | Alone, now | Together, before | Together, now |
| --- | --- | --- | --- | --- |
| Heart, walk in | 68% | 32% | 94% | 80% |
| Heart, think of nothing | not run alone | 0% | 96% | 86% |
| Heart, with a bang | not run | 42% | not run | 80% |
| Last room | 70% | 14% | 90% | 80% |

The shell fight, for a player who adapts: 29 of 40 with "Straight at it", 30 with "All at one pylon", 25 with "Wait for the gap". A player who fires at one thing throughout wins none. The other Mission 11 fight, the ram, was already won only 24 times in 40, so it's unchanged. Story and Captain keep their old numbers.
- **Tried and dropped.** More health and better aim made no useful difference in the last room, because their aim's already at its limit. Extra late arrivals sank "with a bang" and changed nothing elsewhere.
- **Not known.** "Think of nothing" wins nothing for a squad that doesn't work together. That may be fair on Coyote, or it may feel like a trap.

### Voices in the Harvester, and the ship's rooms

- **Voices.** The heart and the last room now have black glass pillars with faces pressed against the inside, as in the comic. They replace some of the crystals and the odd human server rack. The piece is `prop.voice` in `scripts/assets/kit.py`. On High, a frame takes 78 draw calls and 955,000 triangles in the heart, and 76 and 948,000 in the last room. On Laptop it's about 355,000 triangles in each.
- **Rooms.** On a big screen the buttons under each room stretched into tall blocks, because they picked up the top bar's height. They're ordinary buttons again, and the text grows with the screen. Buttons no longer touch the paragraph above.
- **Pins.** Three pins pointed at the wrong thing: the pipework at a robot arm, the gunnery at a chair, the salvage at a bed. Four captions described things that weren't in the picture. All seven are fixed in `src/compartments.ts`.
- **Not fixed.** `breakers` and `fire` need repainting, and the eight room plates are too small. They're listed under "Worth another go" in `art/BRIEF.md`.

### Places without a roof

- **Problem.** All four outdoor story decks were the same brown ground under the same brown sky, including a moonlet where they mine ice. Past the edge of the board there was only a blurry sheet, brighter than the parts of the board you couldn't see. In a close-up you couldn't tell one place from another, and the board looked like a tray.
- **Change.** `src/country.ts` is one table of places. The board, the land, the sky and the close-ups all read it. Post Forty is a windy ridge full of aerials. The moonlet has craters, parked ice wagons and stars, because there's no air. The yard canteen is flat and rutted, with containers down one side. Post Nineteen is overgrown. The land falls away into the dark, like the rooms round an indoor deck.
- **How it stays cheap.** The landmarks are pieces the board already uses. The land has about as many corners as before, gathered in near the board. The stones keep half their triangles, and the fern is a new model with 320.
- **What we measured.** A frame, before and after, in draw calls and triangles. Moonlet on High: 62 and 795,000, now 78 and 805,000. Moonlet on Laptop: 32 and 231,000, now 41 and 243,000. Post Nineteen on High: 43 and 623,000, now 73 and 640,000. On Laptop: 21 and 182,000, now 37 and 184,000.
- **A mistake in the counting.** The counter for High divided by every tick of the browser, but High doesn't draw on every tick. Its figures came out a third to a half too low. The ones in this section and the heart and last room figures under “Voices” are measured again. Older High figures further up, and the last room's under “Fewer triangles”, are too low, though the savings they show are real. The Laptop counter was always right.
- **Found on the way.** The first moonlet drew far too many triangles, mostly small stones. A test now checks every place for anything tall beside the board, and for land that climbs over its edge.
- **Not known.** The real frame rate, as ever.

### The join in the close-ups, and faces on Laptop

- **Problem.** In an outdoor close-up you could see the edge of the board, worst on the moonlet, where the land was much bluer. On Laptop graphics, faces were nearly black, and firing a gun lit nothing. Laptop leaves out every lamp to save work, and one of those lamps lights the face.
- **Change.** The board's own ground carries on four tiles past the edge in a close-up. The land beyond uses the same falloff into the dark, and its colour has been matched on both settings. On Laptop, two lights that were already there now stand in for the lamps: one beside the lens, which also takes the muzzle flash, and one behind.
- **What we checked.** Before and after shots of all four outdoor places on both settings, and an indoor deck on Laptop.
- **What it costs.** The extra ground is only drawn in close-ups. The Laptop lights are ones it was already working out.
- **Not known.** How it looks on a real laptop screen.

### A shorter opening

- **Problem.** The opening comic ran to 24 pages, one click each, before you were in charge of anything. It also said an earlier captain had left three months ago, which made nonsense of Brack taking the ship.
- **Change.** The first four pages introduce the war and each side in turn. Six tell how the Coyotes started, in the order above in “The first Coyotes”. One has Brack introducing the rest of the crew to Moth, and the last has the captain's chair and the job. The tour of the ship and the separate crew pages have gone. A comic page can now put all its panels up at once with `together` in `src/pages.ts`, and the lines still arrive in order.
- **What we checked.** Every page at 1280×720 and 1920×1080. No line runs off the page, sits on a button or covers another line. A test holds the opening to twelve pages and the origin to its order.
- **Not used now.** `tour`, `ribs`, `door`, `hask` and `count` have no page. They're still in `public/comic`.
- **Not known.** Whether somebody new to the game follows it. That needs a person who hasn't seen it.

### Late missions with more bite

- **Problem.** On Captain, our simulated squads won missions 8, 9 and 12 every time and almost never lost anybody. The War-Hall was the worst. One 1 AP order turned the drum off for good and pinned every guard on the deck, including ones nobody had seen.
- **Change.** Cutting the speakers now buys one missed beat, and pins only the guards you can see. The panel says which round the drum is back. The War-Hall's guards hit 1 harder and the drummer has 2 more health (1 on Coyote). In the Ring-City the second team comes up to two rounds sooner, never before round 2, and aims a little better. In the heart it comes a round sooner. The plan page gives the new rounds. The numbers are in `edges` in `src/tale.ts`. Story keeps its old rules and numbers.
- **What we measured.** Forty simulated squads each, on Captain. “Hurt” is the share of the squad's health lost. The second figure is for squads using teamwork orders.

| | Wins | Down per game before | Down per game now | Hurt before | Hurt now |
|---|---|---|---|---|---|
| Ring-City | 40 / 40 | 0.1 / 0.1 | 0.7 / 0.4 | 23% / 18% | 31% / 24% |
| War-Hall | 40 / 40 | 0.0 / 0.0 | 1.0 / 0.0 | 41% / 5% | 53% / 29% |
| Heart | 37 / 40 | 0.2 / 0.0 | 0.8 / 0.3 | 32% / 21% | 47% / 30% |

- **On Coyote.** Ring-City squads still win every time, but lose 1.6 people instead of about 1. In the War-Hall, squads that ignore teamwork win 18 in 40, down from 23. Squads that use it win 39. The heart hasn't changed.
- **Not known.** Whether it's more fun. The Ring-City is still the gentlest of the three.

### Wall tops that differ

- **Problem.** Every indoor deck shared the same three wall tops. The commonest one was bare grey metal whatever colour the deck was painted. The bake wears paint off anything thin, and those plates were thin enough to lose all of it.
- **Change.** Four new tops in `scripts/assets/kit.py`: floorboards, grating, cable trays and painted chevrons. The painted parts are thicker, so they keep their colour. Each deck picks its own mix in `src/deckSet.ts`. New pieces need at least 0.03 of thickness under any paint.
- **What it costs.** Nothing extra per tile. The new tops are 106 to 279 triangles each, and the heaviest old one is 346. The War-Hall now draws 561,000 triangles a frame on High and 300,000 on Laptop. The file is 29 KB bigger.
- **What we checked.** Before and after shots of the Ring-City, War-Hall, breaker's dock and furnace deck.

### Story screens as comic pages

- **Problem.** The Last Launches put a picture beside a dark panel of buttons, like a web form. Six other screens shared the layout. The difficulty descriptions were under 12px at 1280×720.
- **Change.** The picture fills the page, the words sit on it in a caption box, and the choices run along the bottom. Where the box would cover a face, it moves. This covers the launches, Redline-9, distress signals, Crane at the airlock, the draughts games, the repair plates and East Dock. The difficulty descriptions are now 16px or more.
- **What we checked.** Those screens at 1280×720 and 1920×1080. Nothing overflowed. Letters use the same layout but weren't checked with a real letter open.

### Soldiers that cost less

- **Problem.** Counting High properly showed where the work goes. Each main character is 30,000 triangles, drawn once for the picture and again for the shadow. On the board they're about a hundred pixels tall.
- **Change.** Each soldier and gun now carries two shorter triangle lists, one for the board and one for the shadow. They use the corners the model already has. The game picks a list by how big the figure is on the screen, so close-ups still get everything. `scripts/assets/thin.mjs` adds them, and has to be run after `pack.mjs`.
- **What we measured.** Triangles a frame on High: the furnace deck went from 1,046,000 to 702,000, and the last room from 948,000 to 637,000. On Laptop the last room went from about 355,000 to 332,000. The files grew by about 1 MB in all. Grist's went over the 700 KB limit for one file, so that limit is now 740 KB. The limit for all of them together hasn't moved.
- **What we checked.** The same shots with the old and new models, side by side at 1920×1080, zoomed in on the board and in a close-up. We couldn't see a difference.
- **Not known.** The real frame rate.

### Fewer triangles

- **Problem.** The last room drew more than any other deck. The Harvester's ribbed wall had three times the triangles of an ordinary one, and that room has about a hundred of them.
- **Change.** `scripts/assets/packkit.mjs` now thins pieces as it packs them. The ribs keep 42% everywhere. Laptop graphics also keeps only 60% of the walls, props and far rooms. Floors and stairs stay whole, because thinned floors looked like cushions.
- **What we measured.** Triangles a frame. Last room on High: 603,000 to 487,000. On Laptop, the last room went from 535,000 to 363,000 and the furnace deck from 398,000 to 328,000. Laptop graphics draws nothing at all while nothing moves.
- **Not known.** The real frame rate, still. Nobody has run it on a laptop yet.

### East Dock · opening and homecomings

The opening follows one disputed dock across the Directorate, Synth and Krell panels, each on its own full-screen page. Keep the faction motives and the order of the battle together when editing the captions. The mess and ship plan lead to the same optional story in `src/eastDock.ts`. Juno, Grist and Sira remember the evacuation. How Brack sends the names determines the reply and the flight log entry. Normally one scene appears per homecoming. Late saves can catch up before Mission 12. Keep the `dock.` keys in `heard` stable. Both routes and save continuity are covered in `tests/eastDock.test.ts`.

### Kestrel 9 · House rules

Ship plan → Mess and bunks → Look around opens three inspectable details per room state. Below 60% hull the mess shows emergency damage. Once repaired, the lived-in room appears from mission four, the first crew bond or the first draughts ruling. Engineering links to the latest recorded repair. The numbered plates still hold the full history.

Hask and Teller play three optional scenes on homecomings. The ruling changes the rematch, bunk contents and board description. The last scene recognises their existing rescue or friendship. Both players have to be present and fit. Keep the `draughts.` keys in `heard` stable. The scenes have no combat reward or mission gate. See `src/houseRules.ts` and `tests/houseRules.test.ts`.

### The first Coyotes

Four hundred went in at Virilon Beta, days before the game starts. Brack and Commander Vance were the only survivors. Vance pulled Brack out of the fire, then listed him as killed in action so he couldn’t be sent back. On his way out Brack found Hask dying in a trench, then a broken Synth medic. He repaired Grist, and Grist saved Hask. Only then did the three of them go looking for a ship. Kestrel 9 was condemned and in the scrapyard, and they drove her out. Vance didn’t give her to them. He had signed the order to scrap her and doesn’t learn otherwise until Mission 2. There was never an earlier captain. Leave the later revelations about Vance’s orders for the campaign. The opening and the replay in Brack’s bunk share `firstCoyotes` in `src/pages.ts`.

### Ship interiors and Patrol Six

The plan and doors use the same ten destinations. Eight rooms have three numbered details each, plus the existing mess and flight log. For new writing, see `src/compartments.ts`. Crew availability uses the bunk roster. The bridge uses the map’s actual courses, fuel and patrols. Sickbay visits are recorded once per patient and return day. The brig cutting appears in the lived-in mess. All of this is optional.

At a homecoming, Signals receives Ellis’s call. Answer by radio or lamp. On the next homecoming check Observation, then inspect the mug in the captain’s cabin. Mission 11 allows both parts before the finale. The `wake.`, `visited.` and `cutting` entries in `heard` survive reload. No clock advances or credit charges for exploring. Test with `tests/compartments.test.ts` and the shipbook regression tests.

## Varied squad jobs, mission screens and upgrades

**Problem.** Most squad jobs were the same errand: press a switch or carry something back. Fights began without saying who you were up against and ended without saying what it had cost. Experience ran out of things to buy after the third skill.

**Change.**

- Thirteen side jobs now use one of six new kinds (`src/tasks.ts`). Collect: Dead Letters, Last Orders. Destroy: the chapel and stock jobs. Take alive: Pike, and the ring champion. Clear the deck: loader, night shift, Mum’s landing. Hold a spot: Dutch’s clamp, the operator’s door. Walk people out: the ash and lift jobs. The other decks keep fetch, switch, kill, hold and chase.
- Somebody wanted alive kneels at a third of their health and can’t be killed. Then it’s cuffs.
- The plan page is now a mission briefing: kind of job, objective, pay, who’s in there and what’s known.
- Ship fights open on “What’s out there” (`src/foes.ts`): each enemy, what it is, hull, shields and weapons. The numbers come from the same rules the fight uses.
- Every fight ends on a results page (`src/report.ts`). Squad: experience, kills and injuries for each person, and any upgrade they can pick. Ship: hull before and after, what was damaged, and what happened to everybody else. It’s kept in the save.
- Two more upgrades, at 280 and 400 experience. Fourth: survive one killing hit a job, or +1 ranged damage. Fifth: three actions on the first round, or thicker skin.
- A lost job pays a little experience to anybody with two or more kills, up to 10.
- Injuries come in two sizes. Hurt: goes on the next job, one tile slower. Serious: misses it. Sitting one out, or a ship fight, cures either.

**Check.** Simulated wins at 20 experience a mission, on Captain, old then new: stock 54/73%, shift 96/97%, lift 79/80%, loader 96/87%, call 100/97%, chapel 100/100%. Story fights give the same balance figures as before. Tests in `tests/tasks.test.ts`.

**Uncertain.** The simulated squad isn’t a person: whether a hold is tense or dull needs playing. On Coyote the loader (67%) and chapel (80%) are the ones to watch. The fifth upgrade comes late and most people may not reach it.

## Ship fights with different goals, and test mode

**Problem.** Every ship fight was the same job: beat everything. The factions flew the same way with different paint. Nobody has recorded where a player loses, waits or drops frames.

**Change.**

- Thirteen fights now have their own goal (`src/aims.ts`, one table by fight id). The goal is on the first page, on “Who fights who?” and beside the orders during the fight.
  - Get through: the port blockade, Safe Conduct, the siege. Progress is quicker when the ships in the way are gone or their reactors are out, and slower while your own reactor’s broken.
  - Take her: the convoy and the strays. Weapons, shields and reactor have to be out at once. Your guns can’t sink her, and your friends can’t be sent at her.
  - Look after them: the bread boats, the lamp boats, the peace cutter and the rear of the column. Enemies shoot at them. **Cover** puts the Kestrel in the way for 16 seconds.
  - Beat the leader: the claim, the water run, the pilgrims, the cattle run and the city guns (against a clock). The rest leave.
- Ships with nobody to fight now shoot at you, or at whoever you’re guarding, in the fights with goals.
- Each faction has two special moves and a habit of its own (`src/factions.ts`). The Krell load faster when hurt. Synths mend faster. The Directorate keeps hitting the same system. Only black glass shoots through shields now.
- The seconds on “What’s out there” were half the true figure, because the fight runs at half speed. They now match, and so does the time on the results page.
- Test mode: Settings, or add `?test` to the address. It shows the frame rate and keeps notes on this computer: each fight, how it ended and how long it took, pauses over 75 seconds, slow frames and errors. **Save test report** makes a text file. Nothing is sent anywhere. See `src/diary.ts` and `src/testMode.ts`.

**Check.** `tests/aims.test.ts`. Two simulated players, neither of them a person. The careful one wins every fight with a goal on both difficulties, bar the odd one. The clumsy one, which never dodges well, wins the claim and the water run 7 times in 12 on Captain, down from 11 and 10, and hardly ever takes the convoy or the strays on Coyote. The balance script’s player doesn’t know about goals: it wins the convoy 10 times in 20 (14 before) and the shell 14 (17 before), and the rest as often or more. The earlier review said several of these fights were much harder than they are. That was wrong: its simulated player never sent a repair crew.

**Uncertain.** Whether the goals change how it feels, or only what it says at the top. Whether people find **Cover**. Whether taking a ship alive is satisfying or fiddly. The frame rate on a real laptop.

## Crew stories and illustrated campaign

Eight personal jobs now lead to choices on the ship plan. Start with Grist after Mission 1, follow the invitation to Ward Nine, read the report and choose what to do with the ledger. Check back after the next story mission. The crew member’s reply and keepsake follow the choice. A pair that comes home standing together can earn a bond. Sira’s choice pays off in space. Existing saves use the same job and conversation records.

The later comics use live dialogue alongside drawings. Left arrow goes back and pauses, P switches automatic turns on or off, and Right arrow advances. The final page waits for the player. Test the alternative fuel queues, both decisions at the pods, casualties and both reactor outcomes. The asset and ending checks are in `tests/artwork.test.ts`, with crew choices in `tests/crewStories.test.ts`.

When testing the drawings, include the logbook, off-watch memories and the six illustrated distress signals. Check the inspection markers on the eight restored interiors. The visual brief records which batches are complete.

## Sound, damage, undo, nerves, big moments and the shelf

**Problem.** The game was silent between shots, and the title song ran on into the opening comic. Rooms looked the same after a firefight as before it. A misplaced click cost a turn. Enemies never reacted to losing somebody. A crewmate going down passed like any other shot. The ship kept her dents but nothing people had brought home.

**Change.**

- **Sound.** The opening comic starts on the tense briefing track. There is no continuous background noise anywhere, and turning a comic page is silent. Each place has its own distant sounds and echo (`src/soundscape.ts`). Music builds with danger. Sounds pan, fade with distance and dull behind walls. Settings has a Background volume. No recordings were bought: the new sounds are made in code (`src/foley.ts`).
- **Damage.** Gunfire wears out crates and rocks. A round the cover stops costs it 2, any other round through it costs 1, and heavy guns do 1 more. A miss with nothing in the way carries on up to 5 tiles and hits what’s there. Crates last 3, rocks 5, and 3 more on jobs where you hold one spot. Walls, doors, tanks, generators and objectives never wear. Lamps and screens beside a wreck go out. Splinters and brass stay on the floor.
- **Take back.** Z, or the button, undoes a move if it showed you nothing new and disturbed nobody (`src/undo.ts`). Pointing at a tile shows the best shot anybody in sight would have at you there. An orange shield means that cover is on its last legs.
- **Nerves.** Point at an enemy to see who they’re after. Losing the leader shakes everybody within 7 tiles for a turn (15 less aim). So does watching a mate die within 4 tiles if they’re already hurt. Somebody hurt and shaken runs for it, once. They shout about it, by faction (`src/shouts.ts`).
- **Big moments.** The first crewmate down, somebody stepping in front of a shot, the last kill of a long fight and a win by a whisker each stop everything for about two seconds (`src/moments.ts`). Each happens at most once a fight. A click or key cuts it short.
- **The shelf.** Each side job leaves something in the mess, and the fights people still talk about are scratched into the table (`src/shelf.ts`). Old saves get the shelf straight away. The table starts from now.

**Check.** `tests/soundscape.test.ts`, `tests/moments.test.ts`, `tests/shelf.test.ts`. The simulated squad breaks a bit over one piece of cover a fight. Its wins over 576 fights went from 398 to 405 on Captain and from 272 to 302 on Coyote (measured before hold jobs got sturdier cover). Wearing cover first cost Her Old Nose 15 wins in 100, which is why cover lasts longer on hold jobs. It’s back to 83, from 82.

**Uncertain.** Nobody has listened to the mix on real speakers. Coyote is a little easier. Enemies rarely run: about once in fifteen fights. The action camera still has to finish, or be skipped, before the next order. There’s no new flanking behaviour.

## Quicker orders, enemies that work together, and how each soldier works

**Problem.** The action camera had to finish or be skipped before the next order. Enemies each fought their own fight, and hardly ever ran. Upgrades were nearly all better numbers, and the last two came so late that somebody playing only the story never saw the fifth.

**Change.**

- **Orders under the camera.** The squad’s strip stays up while the camera’s on one of yours. Any order, by mouse or key, cuts the picture and happens at once. It isn’t there on the enemy’s turn, for the last shot, or while somebody’s about to speak.
- **Flanking.** On Captain and Coyote, two enemies can work together (`src/manoeuvres.ts`): one keeps somebody’s head down while the other goes round their cover. You see it a turn early, with the way round drawn on the deck. Pin or drop either one, move, or block or watch the way round. If it works, whoever it was loses overwatch and has 15 less aim next turn. At least a round apart.
- **Nerves.** Being next to somebody who’s killed shakes you, hurt or not. Shaken people run if they’re hurt, on their own, or half their side’s gone. A leader within 7 tiles can steady one of them a turn, and gives up their own shot for it. Pin the leader and nobody’s steadied.
- **How they work.** At 50 experience, around Mission 2, everybody gets one choice of two that’s theirs alone (`src/ways.ts`, 30 in all). “Unlearn them” in the lockers gives it back. Old saves open and can choose straight away.
- **Sooner.** The five upgrades come at 30, 75, 140, 200 and 260 experience (they were 40, 100, 180, 280 and 400). The first three bring a rank with them, in the original campaign too.
- **Coyote.** Enemies from Mission 3 have 12 more aim, up from 8.

**Check.** `tests/ways.test.ts`. The simulated squad’s wins in 576 fights:

| | Two rounds ago | Before this | Now, no choices | Now, a mix of choices |
| --- | --- | --- | --- | --- |
| Captain | 398 | 412 | 415 (before the last changes to Brack) | 407 |
| Coyote | 272 | 302 | 294 | 281 |

Enemies tried to flank somebody in about 1 fight in 5. In fights against people, somebody ran or had to be steadied about once every two fights.

**Uncertain.** The simulated squad doesn’t use the choices on purpose, so it can’t say which are best. Taking everybody’s first choice it did worse than with none, mostly because it sends Brack through doors alone; that needs a person. “Come on, then” was too strong with a free brace every round, so now you have to ask for it. Security drones and machines don’t flank.

## New jobs in the story, and maps that aren’t all the same map

**Problem.** Nearly every map was the same one: in on the left, two flights of stairs, a gallery on the right. The engine only allowed stairs along the row, so nothing else could be drawn. The newer kinds of job only turned up as side work.

**Change.**

- **Story jobs.** Mission 2 is holding a door in the bow for three rounds while somebody inside gets it open. Mission 5 is collecting the ledger, in three volumes, from three corners of the mail ship. Mission 9 is taking the drummer alive. The other story missions keep the job they were built round.
- **The engine.** Stairs run up and down the map as well as across it. A deck can have several upper floors, and shafts you can see and shoot across but not walk on (`src/battlefield.ts`, `lofts`, `flights` and a space in the drawing in `src/operations.ts`).
- **Maps.** 25 redrawn, among them a lift shaft, a fighting pit with stands round it, a chapel with a nave, ravines, crossed catwalks, a long thin hauler all on one level, and a last stand on a dais with stairs on three sides.
- **Other way up.** Maps without anything tied to a particular square are turned over in about half of all campaigns, so a second run isn’t the same.
- **Camera.** It starts behind the squad, whichever side they come in from, and wastes less of the screen on the dark.
- **Briefing.** The plan shows shafts, and has stairs and long drops in the key.

**Check.** `tests/decks.test.ts`: on every map, either way up, everybody has a square and can get to everything. The simulated squad’s wins in 576 fights went from 415 to 446 on Captain and from 294 to 287 on Coyote.

**Uncertain.** The totals match but single maps moved. On Coyote the simulated squad, which doesn’t plan, wins 0 in 16 on nine maps: stock, forge, form and beer, as before, and now hall (1 before), lift (1), seal (2), carrier (2) and shift (5). Three of those are story missions, so a person needs to say if they’re fair. The courier and the old relay still run left to right. The frame rate on the new maps hasn’t been measured on a real graphics card.

## Who runs the ship

**Problem.** Soldiers learn from every job. Ship fights taught nobody anything, though Sira, Juno and Munoz fly every one.

**Change.**

- **Experience.** Winning a ship fight is worth 18 to each of them and losing 10, plus up to 10 for their own work: heavy salvos dodged, systems jammed and special attacks stopped, systems fixed (`src/hands.ts`).
- **Choices.** Three each, one of two every time, at 20, 90 and 180 experience: after the first win, then around Missions 4 and 8 on the story alone. 18 in all. Sira’s are about dodging, Juno’s about jamming and heavy salvos, Munoz’s about damage. All of them work in Story mode.
- **Where.** Three cards on the results page. Anything not picked waits on one panel, “Who runs the ship”, on the ship plan, where they can also choose again for nothing. What they know is listed before each fight.
- **Harder ships.** To make up for it, enemy hulls grow from Mission 3 on: 4 in 100 a mission on Captain and 9 on Coyote, for eight missions. Story mode is left alone.
- **Saves.** Old flights get 24 experience for every ship fight they’ve had. On the second watch each starts with one choice to make.

**Check.** `tests/hands.test.ts` covers every one of the 18. A simulated captain who dodges, jams and patches, over the 21 ship fights 12 times each (252):

| | Before | Now, no choices | Now, all first choices | All second choices | A mix |
| --- | --- | --- | --- | --- | --- |
| Captain | 237 | 202 | 240 | 248 | 236 |
| Coyote | 201 | 168 | 229 | 218 | 219 |

Each was also tried alone on six hard fights. “Got a spare” was far too strong, and “Only a graze” and “Shut the doors” too weak, so all three were changed.

**Uncertain.** Not picking anything now makes the late ship fights harder than they were. The simulated captain always dodges in time, so it can’t say which choices suit a person. On Coyote it wins the blockade only 5 times in 12, up from 2. The bread run got harder: 8 in 12, from 12.

## The hardest Coyote fights

**Problem.** Measurements said nine squad jobs couldn’t be won on Coyote, the hall, the carrier and the shift among them. The measurements were wrong. They sent a crew with no experience into every job, whatever mission it belonged to.

**Change.**

- **The test.** The simulated crew now has the experience and upgrades four people would have by that mission. In ship fights it goes for the engines when the job is to get past, and parks in front of whoever it’s guarding.
- **The drummer.** The hall was lost when the clock ran out, even with the drummer already on their knees. Now the clock stops when the drumming does, on every difficulty.
- **Early ship fights.** Missions 3 to 5 were harder than Missions 10 to 12. Enemy hulls now start growing after Mission 4, not Mission 2, by 5 in 100 a mission on Captain and 10 on Coyote. On Coyote, special attacks in Missions 1 to 5 come less often and take 30 hull, not 35.
- **Two squad jobs.** On Coyote, the depot’s second team comes a round later and aims worse. The lift’s comes a round later and hits for 1 less.

**Check.** `tests/fairness.test.ts`. On Coyote, 12 or 24 goes at each:

| | Before | Now |
| --- | --- | --- |
| The fine | 5 in 12 | 8 in 12 |
| The blockade | 5 in 12 | 10 in 12 |
| The chase | 6 in 12 | 9 in 12 |
| The convoy | 7 in 12 | 7 in 12 |
| The hall | 10 in 12 | 24 in 24 |
| The depot | 6 in 12 | 19 in 24 |
| The lift | 6 in 12 | 15 in 24 |

All 21 ship fights together went from 220 to 230 in 252 on Coyote, and from 238 to 244 on Captain.

**Uncertain.** The squad totals in earlier sections came from the raw crew, so they’re only good for comparing with each other. With a proper crew the last squad missions look too easy on Coyote: the heart and the stand are won 12 times in 12.

## The galaxy

**Problem.** The map was a flat painted chart. It worked, but it was the dullest screen in the game, and you see it between every job.

**Change.** It’s a real galaxy now.

- **The galaxy.** Ninety thousand stars in a turning spiral, with gas, dust and a bright core. The first time you open the map you see all of it, then drop down to Kestrel 9.
- **The worlds.** All 26 are real, turning and lit from one side, in the colours of the painted ones. Halfway has weather and city lights, and burns once it’s lost. The Shattered Reach is half missing. The Star-Forge has its shipyard round it, and the Citadel-Drift its dozen fortresses.
- **Going somewhere.** Press a world and you fly to it before its page opens. Worlds without a painting of their own have the real thing on the page. Kestrel 9 flies her route with the camera behind her. Any key or press skips it.
- **Traffic.** Freighters use the safe lanes and raiders patrol the red ones.
- **The Harvester.** From Mission 7 the stars start going out near the edge, and the hole grows with each mission.
- **What stayed.** The names, flags, warnings, fuel costs, small map and keyboard all work as they did. Right-drag turns the view.

**Keeping it light.** The sky, gas and every world’s surface are painted once, a piece at a time, while you’re reading another page. Laptop graphics use fewer stars, one sheet of gas and smaller pictures. If frames are slow it draws fewer pixels. If that isn’t enough, or there’s no 3D, you get the flat chart back. Reduced motion shows still pictures.

The rules are in `src/skies.ts`, the drawing in `src/galaxy.ts`, and the camera and labels in `src/orbit.ts`. `/?map=3d` stops it switching to the flat chart by itself.

**Check.** `tests/skies.test.ts`: every world has a look, none of them touch, and no route goes through one. Tried in a browser with a mouse, a keyboard, reduced motion, Laptop graphics, no 3D and a very slow machine, and in the single-file game.

**Uncertain.** There’s no graphics card here, so nobody’s measured how fast it runs on one.

## The last two squad missions

**Problem.** With an experienced crew, the walk to the heart and the last stand were won 30 times in 30 on Coyote. The walk was over in three rounds, because the job ended as soon as somebody shot the caretaker.

**Change.**

These numbers have since changed with the bigger map: see the Heart of the Silence in item 2.

- **The caretaker.** Break the guard it’s in and it moves to the one furthest away. Once on Captain, twice on Coyote, never on Story. The plan page says so.
- **The walk, on Coyote.** Glass guards hit harder and aim better, and only one volley from the ship gets through, not four. You get a round longer than before.
- **The last stand, on Coyote.** Five guards get up at a time, not three. They hit harder and aim better, and you’ve one volley fewer.

**Check.** `tests/fairness.test.ts`. On Coyote with an experienced crew, the walk is won 28 times in 40 and the stand 29 times in 40. Captain is still 24 in 24 for both, but the walk takes four or five rounds, not three.

**Uncertain.** A crew who’ve never fought can’t win either on Coyote. That can’t happen in a real campaign, but somebody who’s lost most of their veterans will find it very hard.

## Lane by lane

**Problem.** A long trip was the same as a short one with more fuel. You picked a world, and everything between was scenery.

**Change.** You can still go anywhere you’ve the fuel for, but the way there counts.

- **A lane at a time.** Fuel goes a lane at a time, and the route runs along the bottom of the page as she flies it.
- **Put in.** A button stops her at the next world, and you keep the fuel you haven’t used. It doesn’t get you past raiders who are already there.
- **Stops.** One long trip in three has something in the middle of it: a tanker with too much fuel, a picket after your papers, a Krell captain who wants a race. There are eleven. Each happens once, and the buttons say what everything costs.
- **Not too often.** Never on the first long trip, never twice running, and never on a trip with raiders. If somebody’s stopped you, nobody rings when you arrive.

The rules are in `src/stops.ts` and `src/voyage.ts`. `/?stop=race` puts that one on the next long trip.

**Check.** `tests/stops.test.ts` includes 750 trips on 30 campaigns, saved and reloaded on every lane. She never runs out of fuel half way. Tried in a browser on the galaxy and the flat chart, and with reduced motion.

**Uncertain.** One in three is a guess. With reduced motion there’s no flight to watch, so there’s no button either, but you can still pick a nearer world or stay at a stop.

### Missions are given, not found

- **Change.** The call about the next mission now comes while the ship is still parked after the last one, once that mission's comics are read. It used to come after flying there and pressing Start. Every call says why it matters, in one line. It ends in Set a course, which opens the planet's page with the routes, or Later.
- **Finding it again.** The mess says what the job is and where, and has The job again. The planet's page says who asked, what they said and why.
- **Side missions.** Straight after the call, whoever wants a side job done says so on one page, “Before we go, Captain”. Each shows the job, the place, the pay and a way to its planet. The mess has Side missions, to see it again. Dutch's odd job for when you're broke isn't on it, because it turns up wherever you are.
- **Old saves.** One that's between missions gets its call and the crew's page when it loads. One that's already set off gets it on arrival, as before.
- **Check.** `tests/briefs.test.ts`. To see one, open the game with `?after=2`.
