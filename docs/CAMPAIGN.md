# The Coyotes of Kestrel 9 • Campaign plan

## The captain's charter

You command Kestrel 9, a human Ranger dreadnought with the authority to cross borders independently. A convoy has gone silent at the edge of the Meridian frontier. The human patrol calls it piracy. Alien pilots have heard the missing captains speaking through machine transmitters. Find out what happened and decide who should control the route home.

The player should feel the pull of an urgent investigation while having good reasons to turn aside. Fleet calls are invitations. Completing the story should be possible without accepting a contract. A useful side mission should change a later tactical decision, an available ally or a story outcome.

## Ship combat and the next fleet pass

The campaign and the Dead Zone practice encounter share a comic panel for Kestrel 9, a second panel for the selected hostile and four gun controls. Every lock belongs to a weapon, contact and subsystem. A switch of focus leaves existing locks and rounds in flight alone.

The next fleet prototype should put all contacts in view while preserving this targeting model. Start with Hold the Line. Show small side profiles for the other ships, incoming fire paths and the target of each escort. Keep two detailed profiles for aiming and repairs. Test whether the captain can split fire, screen a heavy salvo and seize a disabled contact without losing sight of the other ship.

## First playable operation • The silent convoy

1. Inspect the ship and squad above Haven Station. Consult the board or jump to the second hub, Vela Anchorage. Time advances on travel and operations. The ship can always get back to a station.
2. Hunt a raider at Echo Drift. Pausable real-time batteries strip shields. Disabling a gun buys time while attacking the hull ends the fight sooner. Surviving damage carries back to port.
3. Follow the recovered code to Vela. Send three specialists to the relay deck. Spend two actions each to move between cargo stacks, fire, heal or guard. Read the recovered log.
4. Confront the machine warden at the gate. Choose whether to open the route to everyone or give the humans control. Keep the save available for outstanding contracts.

On either side of these events the player can help the patrol hold a line against multiple enemy ships, or recover an alien survey team. The patrol can send an escort to the gate battle. Station earnings pay for repairs and permanent upgrades. A defeat returns the crew to port with an emergency hull patch. No grinding is required to retry.

## Linked combat • Take It Intact

The sixth operation is a Haven salvage contract. Bring down a Warden’s weapons and shield field, then send your active squad aboard. The bridge console is the objective. A fast squad can end the encounter before every defender falls. Capturing a ship in an ordinary battle also removes that enemy and earns a bonus if the mission succeeds.

Damage control ties the two scales together. The crew can prioritize the hangar to preserve a wider landing formation, or leave it damaged while keeping the guns and deflectors operational. A disabled enemy generator weakens defenders. One shuttle per operation makes extraction a consequential choice. A living prize pays salvage at the station. The remaining fleet fight resumes from the exact moment of boarding.

## Persistent fleet • Frontier Patrol

Winning a battle with a captured ship adds its surviving hull to the roster. Two escorts can deploy with Kestrel 9. An armored Warden can screen the capital ship while a Veyri Lance attacks its target. A damaged ship can hold outside weapons range to save repairs. Escort damage carries back to the station even after a withdrawal. A disabled ship needs repairs before it can redeploy.

Frontier Patrol is a repeatable contract at either station. It gives returning captains another chance to collect each ship class after the authored story ends. The current chapter uses three rotating enemy pairs. Faction standing influences refit prices. An unanswered attack can close a local shipyard.

## Expedition roster • Lifeline

Three active Rangers share each deployment. Recruit up to three reserves and invest mission credits in personal equipment. Pair one armour item with a weapon attachment. Each promotion opens a choice in the specialist or survivor skill tree. A wounded specialist can sit out while a reserve deploys. After medical leave, treatment or a victory above half health clears lingering penalties. Rest is free so an empty treasury never blocks a story mission.

Lifeline sends the team through a damaged freighter to retrieve an engineer. A scout can make the run while a sentry covers the return path. Bulkheads and closed doors interrupt fire. Detonating the tanks at the entrance can expose a flanking route. A downed carrier leaves the engineer on the deck for another Ranger to recover. The objective ends the encounter even if defenders survive. The first rescue introduces security drones. Later rescues cycle through human raiders, Veyri renegades and the machine legion.

## Enemy commands

The ship class or mission determines who holds the deck. Human Captains coordinate fire, Veyri Cantors interfere with distant shots and machine Conductors repair damaged allies. A nearby commander creates a choice between suppressing support and attacking the immediate threat. Closed doors cut links. The simulator lets captains test these choices with their own Rangers without advancing the campaign.

## Station strikes

At every station, the captain can take a paid sabotage, assassination or hostage rescue contract. The first available reserve joins the three active Rangers. Each operation takes one day and leaves story progress intact. A four-person deployment risks an extra injury but lets the captain split the team between two approaches.

A raised gallery changes the firing angles. A marksman can cover the upper deck while another Ranger disables machinery or reaches a captive. The round-three arrivals reward teams that can move quickly or hold an entry point. A raid ends when the objective is complete, even if guards remain.

## Who talks during a mission

Every mission has a few lines over the radio, in `src/radio.ts`. A line waits for its moment: a round, a time in a ship battle, picking somebody up, the last enemy, the first ship under half. Only one plays at a time, each is said once an attempt, and none of them stops the fight. Put a reveal here first, and let the debrief deal with what it means.

*Six Minutes* is optional. It opens on the mission board once Brack has read page forty with you.

Don't end every outcome on a quiet line. Some should end on a bill, a joke, a fight or somebody walking in.

## What a gate needs

The rules the script keeps to: somebody has to sit in a gate, awake, to hold it open. A night is a night if you're relieved, and doesn't end if you're not. Copies of everyone who crosses do the steering. Machine minds were run off from those copies. Putting a copy back into a body costs as much as a frigate. `src/script.ts` holds the lines that depend on your ally and on what you did about your mother.

## Eleven Million

The crossing keeps a copy of each traveller. A message from the Choir or an intercepted manifest leads the Rangers to the engineer who built the gate. Bringing the engineer back and capturing a Warden reveals how many people still hold passages open. The captain can support the Patrol evacuation, find sanctuary with the Veyri or transfer the imprints to a new generation of Wardens.

## Lot Sixty, and Three Hundred and Twelve

A gate that stays shut makes somebody rich. Acts three and four follow the money: a toll house on the only open lane, an auction of rescued people's debts, and an offer of steady pay from the Meridian Concession. The offer is the hinge. Refusing it puts a price on the ship. Taking it means serving a notice on people who can't pay. Recording it costs credits later and helps in court.

The counting house shows why 312 people died waiting at the gate. The comptroller behind it, Tolliver, is waiting aboard his yacht. A court, a bullet or a shift on the gate all end his career, and each changes who turns up at the end.

## Twelve

The muster at Haven counts the player's friends. Each one is somebody a past choice kept alive or kept faith with. Up to three bring a ship.

The last act brings the first twelve volunteers home. A shared charter puts everyone on a rota, one night each, and the captain goes first. Handing control to an ally produces a different policy for each alliance. The captain can continue patrols and rescues after the decision.

## Councils and contacts

Seven missions open with a council: The Gate, The Toll House, the auction, Small Print, Page Nine, the muster and the dawn. `src/council.ts` holds the plans and who argues against them.

Thirteen contacts drift through the frontier between missions. Four of them are one story, told in order, about a ship with Kestrel 9's number. `src/contacts.ts` holds them all.

A captain who put Tolliver back in his chair can leave him the gate at the end. Every captain is offered the 312 back in exchange for the twelve. The epilogue shows only the ten or so things that mattered most, one screen each: Tolliver, then one from every act.

## Development order

| Milestone | Playable change | Test before moving on |
| --- | --- | --- |
| 1. Single sector | Two stations, five operations, both battle modes, local checkpoint, ending choice | Complete both endings, take a detour before the story, recover from defeat, reload a checkpoint |
| 2. Capital ship simulation | Implemented compartment damage, two engineering teams, fires, breaches and boarding during ship combat. Bow and broadside arcs trade torpedoes and evasion for battery damage | A damaged hangar changes squad insertion. A disabled reactor persists through boarding |
| 3. Expedition roster | Implemented six human, Veyri and synthetic specialists, overwatch, sight lines, injuries, equipment, ranks and extraction | Rescue a wounded engineer, extract early and still complete the next story mission |
| 4. Living frontier | Implemented three linked sectors, patrol movements, civilian trade, faction standing, supply, defense and liberation contracts | Ignore a call, return later and see territorial change. A lost port must leave another viable route |
| 5. Campaign | Implemented five acts and fifteen missions, with gate policy, alliance missions, the Concession's offer, a muster of past friends and a final decision at Far Beacon | Complete the campaign by at least two alliances. Test old saves and all critical branches |
| 6. Release preparation | Implemented laptop meshes and budgets, key remapping, contrast and motion options, effects volume, save transfers and a portable build | Test on laptops with integrated graphics and desktops at multiple resolutions. Collect playtest data on early losses, confusion and dominant tactics |

## Technical direction

A laptop and desktop browser build lets a playtester jump straight to the bridge. TypeScript simulation functions own outcomes. Three.js renders the ships and tactical deck. The interface issues commands to the simulation. Keep the mission data separate from combat, so adding a new contract doesn't require a renderer change. Save campaign decisions at safe checkpoints. Versioned migrations preserve station checkpoints. Mid-encounter saves remain a possible future extension.

Playtests should answer three questions first. Can a new captain read why their shields collapsed? Can they predict which square gives cover? Did helping another ship feel worth delaying the investigation?
