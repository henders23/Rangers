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
6. On `/?fight=tale-stand`, order support and compare a round with and without revival. Verify the support budget and hull charge in a campaign save.

## After lights out and the Star-Forge

1. Dress another Ranger’s wound. After supper, postpone the conversation, then reopen it through Bunks. Pick a promise and reload. Check that another pair can still choose independently.
2. Deploy the pair together. Two taps should let an exhausted partner act again. Go back should use a dressing and return a fallen partner at 3 HP, braced. A blocked tile or an empty kit should prevent the rescue. Only one promise can be called per fight. Look for the outcome in the ship’s log.
3. Open `/?fight=tale-forge`. Compare the striped bank and the forecast. Divert once, check the new bank and confirm the cost is one action. Brace a Ranger on a stripe and compare with an unbraced unit. Cover in the bank should burn away.
4. Wait three rounds before smashing the first node. The furnace should cool, then restart for three hotter burns when the node breaks. Everyone gets Brace and one action at the break. The second node shuts it down immediately.
5. Run `node scripts/continuity.ts 40` to exercise both promises across campaign saves, injuries and retries. This bypasses travel and uses a fixed decision route.

## The drum

1. Open `/?fight=tale-hall`. Say what the drum does before you've read the panel, and which rounds are safe to shoot in.
2. On one run, take a guard on their own with two people on the beat. Nobody should notice. On another, leave one hurt and end the turn. They should shout.
3. Look at a target with somebody else near it. The panel should say who would see.
4. Cuff the drummer. A green ring should show who comes round next. Hold on without shooting anybody, then try again with Hask walking up to them.
5. Say whether you left the ones with rings alone, and whether you minded when you couldn't.

## The west stairs

1. Open `/?fight=tale-city`. The panel should say the west stairs are cracked before anybody moves.
2. Pull the key with the squad upstairs. The striped tiles should be marked for the rest of that turn and the whole of the next.
3. On one run, keep everybody upstairs. The marines should come up the west stairs and go down with them. Say whether you saw it coming, and whether it felt like your idea.
4. On another, use Shore up from beside the stripes and walk back over them.
5. End the last turn with one Ranger braced on the stripes and one unbraced. Both should land on solid floor and only the unbraced one should be hurt. Repeat with the key carrier.
6. On a fourth run, wait downstairs. The stairs should start to go after round 12.

## The machine spotter

1. Open `/?fight=tale-carrier` or `/?fight=tale-forge` and get two or three machines in sight. A dotted purple line runs from the spotter to the marked Ranger and a red one from the gun.
2. Point at a tile with the marked Ranger selected. The bottom line should say whether it gets them off the mark.
3. On separate turns, suppress the spotter, kill the gun and step behind a bulkhead. The panel should say what broke the mark before the turn ends, and no shot should follow.
4. Ignore one. The damage should match the panel, halved if the Ranger braced.
5. Ask a first-time player how to stop it after they have seen it once.

## Reading a hit

1. Open `/?fight=tale-hull` with the action camera on Key moments. An ordinary shot should stay on the board, with a label over the target. A kill or a grenade should cut to the camera.
2. Shoot at somebody in cover until you miss. "Hit cover" should stop at the crate and "Miss" should carry on past.
3. Shoot a walker from the front, then pin it and shoot again. The label should change from Armour to Hit.
4. Listen to all four with headphones. They should be easy to tell apart.
5. Fire twice quickly, then pick another Ranger. Nothing should be lost or happen twice. Repeat with Every shot, Off and reduced motion.

## A word, Captain

1. On Captain, patch up a crewmate so the two have a bond, then lose a squad fight with one of them down. The other should ask for a word when you're back aboard.
2. Try each answer, then both keep and break it on separate runs. Reload in between.
3. Once both are home, open Bunks. The conversation should fit what you said and what you did.
4. Take both on a later squad job. One line should refer back to it, once.

## Item 7: Crane in person

1. Play The Neutral Port Shakedown. Crane arrives with the second team. The panel says she’s only counting. Leave her alone and she shouldn’t fire once.
2. Play it again from an earlier save and hurt her with a shot, a grenade or a blade. She leaves at the end of that turn, and the log says who did it.
3. Look at the Adjuster’s page aboard. It should name what she’s bringing to the Ring-City.
4. In The Crumbling Ring-City, check that her line names the same person and event and that her tag names her kit. The red panel should give you a full turn’s notice.
5. Try each answer: suppress her, step off the striped tiles, or break her line to the middle one. Hurting her shouldn’t cancel it.
6. Get her to 40% health, then suppress her and end the turn. She should surrender. After that she shouldn’t plate another hull, and the truce should be closed.

### The opening

Give this to somebody who hasn't played.

1. Start a new campaign and read to “Take command” without skipping. Time it.
2. Ask who's fighting, and why. Then ask what Vance did for Brack, and what he didn't give him.
3. Ask how Hask and Grist met, and where the ship came from.
4. Ask who Moth is. Note any page they had to go back over.

### Crane’s offer and the chase

1. Let Crane get away at the Ring-City and finish Mission 8. After the report she should be at the airlock, and her first line should name what last hurt her.
2. Choose “Let her wait”. Ship plan should still offer the talk. Sail without answering and she shouldn’t come back.
3. From an earlier save, pay her. Check the credits, and that no later ship has her plating.
4. From an earlier save, go after her. The launch tile is marked at the far end of the upper deck, and the count should drop by one each turn she isn’t stopped.
5. Try it three ways: pin her when she’s hurt, stand in her way when she’s hurt, and let her go. Check that the page afterwards fits what happened and that there’s no second attempt.

### The coolant room

1. Reach the furnace deck in Mission 7. The page before should mention three stokers, and the radio should repeat it in round 1.
2. Without help, work out where the room is, how long they've got and who could get there. If any of that took hunting for, note it.
3. Open the door. It should end that Ranger's turn. Dock anywhere that sells fuel and Dorrie should be there once.
4. From an earlier save, tell them you're not coming, then dock. The button should be gone from round 3 on Captain.
5. From an earlier save, say nothing. From another, withdraw before the end of round 4 and go back in: they should still be calling.

### The armoury

1. Reach the War-Hall in Mission 9. The page before should mention nine recruits, and the radio should repeat it.
2. Get them out. Both nearby guards should be pinned that turn. See whether you can still stop the drummer in time.
3. From an earlier save, tell them to run. Note whether it felt like using them.
4. From an earlier save, go straight for the drummer and try to finish before the door goes.
5. Dock after each one. If the coolant room hasn't been answered at a port yet, that scene should come first.
6. On Coyote, open the coolant room in Mission 7. The panel should warn about the alarm before you commit.

### Below decks

1. Find Munoz, Sira and Juno without being told where they are. Then see whether you can find every room, and get back.
2. Open somebody’s portrait, then Trusts. See whether you can tell who they get on with and what that does.
3. Have one friend cover another, then send them both on a job. The team page should say so.
4. Come back with the hull under 60 and look at the mess. Have it mended. The damage should go, and stay listed under Hull, Old damage.
5. Lose somebody to the brig. You should see both ways of getting them back, and what each costs, in one click.
6. From there, find the next mission without help.

### The last room

1. Reach the choice in Mission 12. It should list whoever is coming before you pick, and list nothing if nobody is.
2. Hold the room with nobody behind you. It should be hard and still feel possible.
3. With the stokers or recruits safe, let somebody fall and send them out. Note whether you'd rather have got them up again.
4. With a promise made, wait for round 5 with one of the pair down. See whether you spot the order without being told.
5. Compare a run where you paid Crane with one where you never settled it.
6. Win with everybody behind you. Note whether it felt earned or too easy.
7. After each ending, read the logbook to the last page. Anything there you didn't do is a bug.

### Failing lights

1. In Mission 3, before the tape, say what you think will happen when you lift it and what the blue marker is for.
2. Lift it and run. Note when you first realise that they can see you.
3. From an earlier save, creep: one move each, no shots. See whether it's tense or just slow.
4. From an earlier save, leave somebody by the fuse box first. Note whether it was worth being a gun short.
5. Shoot from the dark once. You should understand why they can shoot back.
6. Check the dark tiles are still readable on a small laptop with the brightness down.

### Dovi's twelve

1. In Mission 4, before calling anybody, say what the panel's asking and what it'll cost you.
2. Call four across with the doors shut. See whether you work out what they're waiting for.
3. Let a marine stop them. You should know what to do about it, and have time to.
4. Cut the second clamp with people still walking. Note whether you meant to.
5. Try it with the generator broken.
6. From an earlier save, ignore them. The fight should feel the same as it used to.
7. Finish Mission 6 and dock anywhere. Their scene should come once, and match what you did.

### The ice trains, and the dish

1. In Mission 10, on the moonlet, say what the red ground means before you move, and where each train will stop.
2. Ride one. Say whether it was clear that you'd go with it.
3. Stand in front of one on purpose. It should be obvious that it was your own fault.
4. Leave somebody behind, then hold a train for them.
5. Turn up the first dial. Say what you think will happen when you end the turn.
6. Next time it shouts, have everybody braced or aboard, and see what you can do with a turn when they're all on their backs.
7. Read the logbook afterwards. It should match how you crossed.

### The plan and the Star-Forge

1. Open any squad job. Say what you're going to do from the plan page alone, then see if you were right.
2. Watch the opening shot once, then click through it once. Note whether it helped or got in the way.
3. In Mission 7, take six by the door. Note the round when you first stop caring about somebody's turn.
4. From an earlier save, send three down the shaft. See whether you chose who went.
5. On the slip, say which part of the floor goes next and what makes the lift stay, without opening a tooltip.
6. Leave somebody hurt at the end of the first deck. Note whether you played the second one differently.
7. Lose on the slip. Note how you feel about doing the furnace again.
8. Say whether the extra tile of movement was noticeable. Then say whether you'd want it everywhere.

### The rebuilt decks

1. Play one squad job on High and one on Laptop, on the slowest machine you have. Note the machine, and any moment it stuttered.
2. Turn the camera all the way round on three different decks. Note anything that floats, flickers or hides somebody.
3. Pick out all four Rangers and every enemy you can see, without the labels.
4. Say which tiles you can walk on, and which you could hide behind, before you point at any.
5. On the furnace deck, note whether the walk across felt like a journey or a wait.
6. Name the place you're in from the picture alone. A warship, a station and a moonlet shouldn't look alike.

### The bigger late decks

1. In the city, leave the west stairs alone and carry the key the long way round. Say whether it was tense or only long.
2. This one has been replaced. See The drum, above.
3. In the War-Hall, go for the armoury with one Ranger. Note whether you could tell it was reachable before you set off.
4. This one has been replaced. See The ice trains, above.
5. In the heart, play once with "Think of nothing" and once with "Walk in". Say whether they felt like different jobs.
6. On Coyote, note any late deck you won without being worried.

### The end, on Coyote

1. Play the shell fight, the heart and the last room on Coyote. After each, say how close it was before you look at the numbers.
2. Before the heart, read the plan page. Say which round company turns up, then check.
3. If you lose, say whether you knew why.
4. In the heart and the last room, look for the pillars with faces in. Say whether they're unsettling, funny or in the way.

### Places without a roof

1. Play Post Forty, the moonlet, the yard canteen and Post Nineteen. Cover the title and say where you are.
2. Turn the camera right round on each. Note anything outside the board that gets in the way of it.
3. Say whether you ever tried to walk somewhere that was only scenery.
4. On the moonlet, watch somebody fire. The sky should be black, with stars.

## New jobs, screens and upgrades

1. `/?fight=tale-water`: the first page shows three ships and their weapons. Go through to the fight.
2. `/?fight=tale-forty`, `tale-letters`, `tale-chapel`, `tale-nose`, `tale-lift`, `tale-shift`: one of each new kind of job.
3. In a real campaign, take a side job from the wall. Check the briefing tells you enough to pick a squad.
4. Finish it. Pick an upgrade on the results page, and check anybody marked “Misses the next job” isn’t offered for it.

## Ship goals and test mode

1. Add `?test` to the address, or turn on Test mode in Settings. The frame rate shows in the bottom left corner. Leave it on for everything below.
2. `/?fight=tale-blockade`: get through. Did you work out that hitting their reactors helps?
3. `/?fight=tale-convoy`: take her. Were three systems at once a fair ask?
4. `/?fight=tale-escort`: look after the peace cutter. Did you use Cover, and did it feel worth it?
5. `/?fight=tale-pilgrims`: beat the leader. Did you leave the others alone?
6. Fight Krell, Synths and the Directorate. Say what each does differently without looking it up.
7. When you’ve finished, open Settings and choose **Save test report**. Send that file back. It has the fights, the pauses, the frame rate, your screen size and your graphics card.

## Sound, damage and nerves

1. Start a new campaign with the sound on. The music should change as the comic opens. Say whether it fits.
2. Listen on the bridge, in a wreck and on the moonlet. Say if any background is annoying, or too quiet to notice.
3. `/?fight=tale-scrap`: shoot at somebody behind a crate until it goes. Did you see it coming?
4. Move somebody, then press Z. Then move somebody round a corner and try again. Was it clear why the second one can’t be undone?
5. Point at a tile in the open, then one in cover. Did the number change where you went?
6. Kill the ★ first in one fight and last in another. Did it feel different?
7. Let somebody go down. Was the pause too long?
8. After a side job, open Log, then Kept aboard.

## Orders, flanking and how they work

1. Fire at somebody. While the camera’s on it, press the next order. Did it do what you meant?
2. On Captain, fight people from Mission 2 on until the red banner says somebody’s going round the side. Was it clear what to do about it?
3. Hurt a few of them, then kill one beside another. Say if you saw anybody run, and whether the leader stopped them.
4. At 50 experience, choose how each of your four works. Were any of the choices obvious?
5. Play two jobs with them. Say which ones changed how you played, and which you forgot you had.

## New jobs and maps

1. `/?fight=tale-prow`: hold the door. Was it clear where to stand, and what stops the work?
2. `/?fight=tale-carrier`: collect both volumes, then the third once the doors open. Did you split up? Did a container ever surprise you?
3. `/?fight=tale-hall`: take the drummer alive. Did you know you had to cuff them?
4. Open `tale-ring`, `tale-lift`, `tale-ash`, `tale-stock` and `tale-stand` the same way. Did each feel like a different place? Could you always tell where the stairs and the drops were?
5. On Coyote, play the hall, the carrier and the shift. Say if any felt unfair rather than hard.

## Who runs the ship

1. Win the first ship fight. Was it clear who’d learned something, and what each choice does?
2. Leave one unpicked. Could you find it again behind their portrait?
3. `/?fight=tale-siege` starts with the first of every two learned. In the fight, did you notice any of them working?
4. Take “Lined up” for Sira. Did dodging, then firing the railgun, feel worth doing?
5. On Coyote, try the blockade and the convoy with your own choices. Say if any choice was obvious, or never did anything.

## Mission sound

- Start `?fight=tale-water`. Move from the briefing to combat. Listen for the engines under the score, then compare a shield strike with a hit inside the Kestrel. A nearby breach should briefly push the score and engines back. Try a distant wing engagement too.
- In `?fight=tale-docks`, fire a rifle and use suppression. Compare a body hit, a hit on armour, breaking cover and a clean miss. Repeat with the camera set to Off and Every shot. Check the direction of shots and where the brass lands. Enemy reloads should never speak in a crew voice.
- On `?fight=tale-ash`, could you tell where there was no air, and did you work out that a shot out there is silent? Did you send the six to the tug or the ship, and why? Did you try standing in a line?
- On `?fight=tale-vow`, did you work out that Hask can walk past the young guards and not the two old ones? Did you take the order or turn Orrun down, and why? If it burned, did you think about putting a hand in?
- On `?fight=tale-brig`, how far did you get before anybody noticed? Did you cuff anybody? Did you open one cell or all of them, and did you feel anything about the ones you left?
- On `?fight=tale-heart`, listen through a full 16-second loop for a join in the glass sounds. Then try the rules: did you work out why the doors moved, and could you tell who was being called away before it happened? Answer one voice. Was it worth the detour?
- Set effects and music to zero. Background sound should continue, including distant incidents. Reverse the sliders to isolate effects. Switch sound off during an explosion to check the reverb stops. Switch Laptop mode on and back off in the same room to check the reflections return.

## The hardest Coyote fights

1. On Coyote, play the blockade in Mission 4 and the convoy in Mission 5. Hard, or unfair?
2. In the War-Hall, get the drummer on their knees and then take your time. Did the clock go away?
3. Play the last two squad missions on Coyote with the crew you’ve brought. Say if they were too easy.

## The galaxy

1. Open the map. Is it smooth? Try it on High and on Laptop, and say which computer you’re using.
2. Drag, zoom, and right-drag to turn. Did you ever get lost, or lose Kestrel 9?
3. Press a few worlds, then go back. Is the flight in too slow by the tenth time?
4. Fly somewhere several lanes away. Then do it again and skip it.
5. Look at it again at Mission 7, 10 and 12. Did you notice the stars going out?

## The last two squad missions

1. `/?fight=tale-heart` on Coyote. Was it clear what had happened when the caretaker moved?
2. `/?fight=tale-stand` on Coyote. Hard, or hopeless?

## Lane by lane

1. Fly somewhere three or more lanes away, and press “Put in” on the way. Did you keep the right fuel?
2. `/?after=5&stop=race`, then fly two or more lanes. Try the others too: `tanker`, `welders`, `pilot`, `picket`, `freighter`, `mine`, `refund`, `shadow`, `counting`, `convoy`.
3. Play three missions as normal. Were there too many stops, or too few? Did any feel like a chore?

## Quiet on the Ridge

1. `/?fight=tale-chase` on Captain. Did you work out when to fire before it cost you anything?
2. When everything went off, did you know what to press? Did you hear the kettle before you saw it?
3. Get found on purpose. Was there time to dodge?
4. Pause in the dark, and again in a flash. Is anything hard to read?
