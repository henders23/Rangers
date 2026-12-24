# The Coyotes of Kestrel 9

Command Kestrel 9 across the Meridian frontier. Track a missing convoy, take an independent rescue contract, or join a patrol under fire. This is a space campaign for laptop and desktop browsers with WebGL 2.

[Campaign design and roadmap](docs/CAMPAIGN.md)

![The start screen: Brack leads Hask, Grist and Teller out of a burning wreck](docs/title.jpg)

![Kestrel 9 at Haven Station](docs/bridge.jpg)

## Ship combat · The Dead Zone

Every campaign ship battle uses the fixed-profile console. For a standalone practice fight against the Harrower, open **/dead-zone.html** on the local Vite server or the web build. Run `npm run duel` to make **portable/Kestrel-9-Dead-Zone.html**. This separate desktop WebGL 2 encounter includes both 3D models, artwork, fonts and the weapon and impact recordings. The demo and campaign share the same weapon sounds. Impacts play when a shot lands, so you can pause mid-flight without hearing the hit early. It starts paused and leaves campaign checkpoints untouched.

**Listen for the breach.** Shields scatter a hit with a bright crackle. A railgun round punches through plate, flak lands in a cluster and a missile blasts metal loose inside the target. If a system goes down, the impact is followed by a longer groan of buckling steel. Only hits aboard Kestrel 9 carry the low deck thump, even when you are watching an allied duel. To try this in the campaign, use `/?fight=tale-water` on the local server and switch duels with the arrow keys.

![Kestrel 9 and Harrower in the Dead Zone](docs/dead-zone.jpg)

The ships stay in a fixed isometric view. Destroy the Harrower before it destroys Kestrel 9.

- **Aim.** Pick an enemy system. Three marks under each label show its condition. The enemy panel shows the next incoming attack. Each projectile keeps its target once launched.
- **Fire once.** Click **Fire** below a charged gun or press **1–4**. This starts or resumes combat. The long bar shows charge.
- **Lock Fire.** Click this button below a gun or press **Shift + 1–4**. The gun fires repeatedly at the selected system when charged. Its red button names the target. Click again to release. Each gun holds an independent lock, even if you change your manual aim.
- **Pause.** Press **Space** to stop both ships and rounds in flight. Change locks and repair orders while paused. Press **Space** again to resume.
- **Route power.** Click a Kestrel 9 system to prioritise repairs and route four reserve units. Click again to release. The four segments on each weapon show its power draw. A reactor with fewer than two marks cuts reserve power.
- **Keep battle scars.** Repair crews extinguish fires, while penetrations stay on the armour. A new duel restores health and ammunition and keeps up to six marks per system on Kestrel 9. The browser saves them locally when storage is available. Use **? → Refit & restart** to clear them. The opponent gets a fresh hull each duel.

These are real-time values for The Dead Zone at the standard recharge rate. In campaign battles the installed battery, missile rack, upgrades and officer bonuses affect these numbers. Hover a weapon for its current specifications.

| Weapon | Recharge | Effect |
| --- | --- | --- |
| Railgun | 12 s | Removes two shield cells or deals five hull damage and one system damage. |
| Flak cannon | 9 s | Strips four cells or deals two hull damage and one system damage. |
| Missile | 20 s | Bypasses shields for three hull damage and two system damage. Four rounds. |
| Ion blast | 16 s | Drains two cells and jams a system for ten seconds through shields. |

A bridge boost evades one in three shots. Boost weapons to recharge 40% faster, shields to double regeneration, or the reactor to accelerate repairs shipwide. Losing weapons prevents firing, losing the bridge impairs aim, and losing shield control collapses the barrier. The enemy has the same four targets and alternates attacks across them.

### Drawn ships

Thirteen more enemy ships are ready for new missions: Krell, Synth-Collective, Directorate and Architect. They're drawn rather than modelled, and listed in `src/duel/pictures.ts`. To use one, name it in a mission's `looks`, in the same order as `enemies`. `enemies` still decides how the ship fights.

```ts
enemies: ['raider', 'raider'],
looks: ['krell-ironclad', 'krell-blood-fang'],
```

To see one in the practice duel, open `/dead-zone.html?ship=krell-ironclad`. Outside the ship duel, the 3D views still show the model named in `enemies`.

## Portable desktop build

Run `npm ci` followed by `npm run standalone`. The generated `portable/The-Coyotes-of-Kestrel-9.html` embeds the game, fonts, ship and soldier models, recordings and artwork for offline play (about 101 MiB). Open it in a WebGL 2 desktop browser. If local files are restricted, use the web build below. Browsers can store checkpoints separately for each file path and site. Export a save before moving between them.

## Run locally

Use Node.js 22.18+ or 24 and npm. Install from the lockfile and start Vite.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm test` for simulation tests, `npm run build` to type-check and build the static game, and `npm run preview` to serve that build. Deploy the contents of `dist/` at the root of a web origin.

## Captain's quick start

- **Bridge** — The bridge shows the 3D Kestrel 9 with inked armour, halftone shadows and red recognition stripes. Open Fleet to turn the models for inspection. The sound control mutes the recorded effects, narration and score. **Settings** has separate volumes for effects and music.
- **Mission board** — Start *The Silent Convoy* for a solo ship duel. *Hold the Line* starts a five-ship battle. *A Debt of Stars* takes you to Vela for a squad mission. The sector map also lets you travel directly. Each jump between connected stations takes a day.
- **Ship combat** — Pick a subsystem on the right, then use **Fire** for one shot or **Lock Fire** to repeat. **1–4** fire the weapons. Hold **Shift** with a weapon key to toggle its lock. Press **Space** to pause. Shots already in flight keep their targets.
  - Open with **Flak Cannon** to strip shields. **Railgun** punches exposed armour. **Missile** bypasses shields. **Ion Blast** temporarily jams a system.
  - **Weapons** can interrupt a heavy salvo when disabled. **Shields** controls regeneration. Knocking out the **Reactor** starts a fire and slows incoming shots. A broken **Bridge** slows enemy repairs and reloads.
  - Click a Kestrel 9 subsystem on the left to send a repair crew and route reserve power. Click again to release the reserve. **D** sends both crews to the worst damage. Fire costs hull until extinguished. Kestrel 9 keeps its scars across station checkpoints.
  - Watch the countdown for heavy salvos. **V** engages the dodge thrusters. They need time to recharge.
  - In fleet actions click a numbered contact above the guns. Each lock stays with its original ship and subsystem. Use **Fleet** for escort orders and allied favours. **O** uses the active officer’s order.
  - **B** toggles **Take alive**. Breach the hull and disable weapons and shields, then press **B** again to board. Your squad takes over on the enemy deck.
- **Boarding** — Click a Ranger or use 1–3 (also 4 on a four-person strike). Click a blue square to move up to four steps by default or click a red target to shoot. The percentage is the hit chance. Each unit gets two actions per round. Cover on the side facing a shooter reduces their hit chance by 25 percentage points at ranges beyond one tile. Brace adds 25 for one enemy phase. Walls and closed doors block sight. Press W to spend your remaining actions on overwatch and shoot a moving hostile. The medic can heal once per round. E ends your turn. Clear the deck on rescue and relay missions. Once nobody is left to fight or on the way, **Finish the job** ends the sortie without the walk. A ship capture requires control of the bridge.
- **Shipyard** — Repair damage and buy upgrades with mission credits. Shields and ammunition replenish between missions. The log records your decisions.

The game saves automatically in local storage at station checkpoints. Reloading during combat returns you to your last checkpoint. Settings → New campaign replaces the save after confirmation. **Export save** downloads a JSON backup. **Import save** previews the day, station, credits and escort count before replacing your current campaign. Settings stay local to the browser.

## Boarding and ground combat

The squad deploys on a 16 × 12 battlefield. Each Ranger has two action points (AP) per turn. Your team shares its view of the battlefield. Rangers can see nine steps horizontally and vertically combined. Hask can see ten with a long barrel. Dark areas show the floor plan and mission markers. Sentries in those areas stay hidden and hold their positions until spotted.

- Move beside an amber door and click its icon to open it for **1 AP**. An open door stays open for the rest of the mission. Check your firing lanes before you expose the squad.
- Choose **Break cover** and click a red crosshair to destroy a crate or rock in weapon range for **1 AP**. The rubble is passable and no longer protects nearby units. Walls stay intact.
- Walk onto a raised platform with mint edges to gain **12 percentage points** of accuracy against targets below you, up to 100%. Enemies get the same advantage.
- Use the overhead view to find a path through tight corners. The arrow on a reachable tile marks high ground.

### Squad attacks

Each attack costs **1 AP**. Click an enemy for a standard shot, or use the four buttons in the squad panel. **Escape** cancels targeting. You can rotate or zoom while choosing a target.

| Action | Effect |
| --- | --- |
| Grenade | Each Ranger carries one per deployment. Choose a visible tile within five steps. A grenade deals 4 damage in a 3 × 3 area and destroys low cover. |
| Break cover | A red fuel tank with a flame symbol explodes for 5 damage in a 3 × 3 area. Nearby tanks can ignite in a chain reaction. |
| Suppress | Pin one enemy in weapon range. It cannot move on its next turn and loses 35 points of ranged accuracy. A pinned Hunter or Blade cannot strike. Pin a commander to break its links. Suppression deals no damage. |
| Melee | Strike a horizontally or vertically adjacent enemy for 5 guaranteed damage. Brack deals 7, or 9 with Breach drill. |

**Blast preview** shows the affected tiles, damage to known units and any expected casualties. Overlapping blasts add together. Select another tile to adjust your aim. Throwing a grenade or hitting a tank requires confirmation. Check for friendly fire, especially if the engineer is with your squad.

**Flanking** works for both sides. A shield protects against shots coming from that side of the target. A gold ↗ on a movement tile shows a position with a flanking shot on a visible enemy. The same arrow on an enemy means the active Ranger bypasses its cover. Brace still applies.

### Signature moves

Each Ranger has one move nobody else has, from Sergeant upwards. Press **X**, or use the gold star button. It works once a job, and twice after 260 XP. The button's tooltip says what it does and why it's greyed out. The action camera names it.

### Crane

The Concession's loss adjuster turns up on four story jobs and writes down how you fight. Lean on one habit and later enemies arrive ready for it: they shrug off some of a grenade, step round overwatch, hit back in melee or keep moving at long range. Change your habits and her notes go stale. She leaves when she's hurt. From her second visit, pin her as she tries and she gives up.

### Guided drills

New captains can learn both kinds of fighting before anything counts. Choose **Training** on the title screen, **Run the drills** on the bridge, or **Guided drills** in the simulator.

- **Ship combat** covers reading both ships, pausing, aiming at subsystems, locking guns, power, missiles, heavy salvos, repairs and boarding. A missed dodge or a wasted turn rewinds that step.
- **Squad combat** covers cover, hit chances, flanking, suppression, grenades, healing, overwatch, prisoners, doors and objectives.

Brack explains each step, the control you need is lit, and the drill moves on when you've done it. Drills run on a separate campaign, so your save is untouched. You can leave at any point.

![Brack teaching the squad combat drill](docs/tutorial-squad.jpg)

### Enemy forces and the combat simulator

Open **Squad → Simulator**, choose a force and select a unit. Drag the model to rotate it. **Start drill** sends your active squad into a three-on-three hangar battle with its current loadout. Winning, losing or withdrawing returns you to the simulator. The drill costs no campaign time, leaves no wounds and awards no XP or credits.

![The simulator shows a Titan's armour and the machines supporting it](docs/simulator.jpg)

Look for a **gold star** on the commander. A commander supports other visible enemies within five steps and a clear line of sight. The orders panel shows the number of linked troops. Suppress the commander to interrupt support for one turn, or eliminate it to break the links permanently. Hover over an enemy to see its ability and the damage a successful shot would deal.

| Force | Command ability | What to watch for |
| --- | --- | --- |
| Human raiders | The Captain gives linked troops +15 aim. | Marauders gain 2 damage when flanking. Gunner hits lower a Ranger’s aim by 15 for the next turn. |
| Veyri renegades | The Cantor reduces your aim by 20 against linked troops beyond three tiles. | Blades can move five tiles and land a guaranteed melee hit. Seekers deal 1 extra damage to targets in the open. |
| Machine legion | The Conductor restores up to 2 HP to the most damaged linked machine at the start of the enemy turn. | A Titan absorbs 2 damage from each ordinary shot. Flank it, suppress it, fire from an adjacent tile or use explosives. Watch the Marksman’s nine-tile range. |

The hull determines who defends a ship. Human raiders also board Kestrel 9. Mission briefings identify the force at a ground site. The first **Lifeline** rescue still faces independent security drones. Later rescues rotate through humans, Veyri and machines.

On that first rescue, select Hask, choose **Break cover**, and target the first fuel tank just beyond the Hunter. Check the two overlapping blast areas before confirming.

### Surrender, prisoners and reputation

A badly hurt human or Veyri fighter with no commander within seven tiles may throw down their weapon, whether or not you can see the commander. Suppressing the commander breaks that hold for a turn. Machines never surrender. Nobody shoots at a kneeling enemy by accident: a Ranger beside one gets two explicit orders, **Take prisoner** or **Execute**. Prisoners are worth 60 CR each, and the first one to talk delays reinforcements by a round. What happens to them afterwards is your decision. An execution pins every enemy who sees it, and nobody on that deck will surrender again.

After key missions someone in the squad puts a decision in front of you. Each answer moves your reputation towards rescuer or reaper, changes how much individual Rangers trust you, and shifts pay. Trust changes aim. Reputation changes how readily enemies give up, how badly they shoot at the start of a fight, and how the campaign ends. The **Captain's log** lists every decision.

### Somebody else's emergency

From Act III, every squad mission in the story has a second job on the deck. A **violet marker** shows where, and the orders panel shows its clock. Get a Ranger on or beside it, then spend 2 AP, which is normally a whole turn, on one of two answers. The page-one answer is kind and earns morale. The page-nine answer helps you in the fight, or pays. Miss the clock and you go home with neither, and 8 less morale. A page-one answer only counts if you win the mission. A page-nine answer counts even if you lose or withdraw, and you can't take it back on the next try.

These missions also have a time limit of their own, and most are shorter on hard. Every failed attempt gives you one round more.

### Strike contracts

Open **Squad → Strikes** or the **Mission board** at any station. These repeatable contracts deploy the three active Rangers plus the first hired reserve who is fit for duty. Put a fourth Ranger on combat pay to bring them. A strike you've completed stays quiet for nine days, then somebody rebuilds. The briefing names the team. Press **4** to select the extra Ranger. The same XP, injury and recovery rules apply to everyone who deploys.

![Four Rangers in the induction foundry, with the upper gallery and two stairways visible](docs/foundry.jpg)

| Contract | Objective | Reward |
| --- | --- | --- |
| Blackout Protocol | Sabotage the floor relay and then the upper relay in the induction foundry. Each interaction costs 1 AP on or beside the marker at the same height. Then survive two rounds while the line blows. | 650 CR |
| The Red Corsair | Eliminate the Captain in the launch bay. A marksman with a clear shot can win before reinforcements arrive. | 550 CR |
| A Life in Glass | Free the navigator upstairs in the detention wing, then extract with the carrier on the green airlock. Another Ranger can pick up a dropped hostage. | 750 CR |

- **Stairs** are marked in cyan. Move along their length to change levels. The upper gallery grants +12 aim when shooting downhill. You cannot melee through its side wall.
- **Live conduits** spark orange. Standing on one at the end of the enemy phase costs 3 HP, even for an enemy. Use **Break cover** or a grenade to destroy the orange generator and cut power.
- **Medical charges** are limited on each sortie, and enemies grow with your squad.
- **Mortars** punish standing still. Two full turns on one tile and an alerted enemy ranges a mortar on it. The tiles turn red and hatched, with the damage printed on them, and the enemy aiming it is tagged. Move, or pin or kill the spotter. **Brace** halves the damage. Each shell that lands makes the next one worse. This applies on every deck except the hangar defence and the drills.
- **Clocks.** The panel says when a hunted captain leaves, a casualty runs out of air or a crew seals its bridge. Boardings allow nine rounds.
- **Reinforcements** arrive at the two pink crossed-swords markers at the start of round 3. Occupying an entry delays that arrival. Reinforcements wait for the next enemy phase to act.
- **Camera** options include Tactical, Isometric and Overhead. Use the wheel to zoom and right-drag to pan. The laptop setting keeps the new floor materials, health bars and objective markers while reducing lighting and geometry.

### Deployment locations

| Battlefield | Where to find it |
| --- | --- |
| Capital ship hangar | Defend Kestrel 9 against boarders |
| Alien research lab | Board an alien vessel or launch the rescue story mission |
| Industrial station | Launch Lifeline, rescue a witness, or board a raider or machine vessel |
| Derelict archive | Scan a distress beacon, restore access and recover the recorder |
| Frontier outpost | Investigate a mineral trace and retrieve the sample |

The planning board is a slice of the place you are fighting in. Boarding actions show the hull of the ship around you, cut open at waist height. Stations have docking arms, the archive is torn open at the bow, the listening post sits on its asteroid and outposts stand on open ground. None of it is walkable, and none of it stands in front of a tile.

Survey seeds vary the orientation of the outpost and archive and the positions of additional cover.

## Squad camera

Launch a battle from **Squad → Lifeline** or scan a landing site in **Explore**. Use the controls across the top of the battlefield to compare views without spending actions. The screenshots show The Red Corsair from all three.

| [Tactical](docs/tactical.jpg) | [Isometric](docs/isometric.jpg) | [Overhead](docs/overhead.jpg) |
| --- | --- | --- |
| ![Angled perspective](docs/tactical.jpg) | ![Isometric deck](docs/isometric.jpg) | ![Overhead deck](docs/overhead.jpg) |
| The default perspective brings nearby Rangers forward and shows the height of cover. | Equal scale on all three axes makes it easy to compare paths. | A near-vertical view reveals tiles hidden behind units or tall cover. |

Rotate in quarter turns with the curved arrows. Scroll over the battlefield or click **− / +** to zoom from 100% to 300%. Zoom follows the selected Ranger. Right-drag to pan while zoomed. Click the percentage to restore the starting orientation and zoom. The browser remembers the view across missions and reloads.

### Action camera

The filmstrip button beside **Tactical** toggles the action camera. It starts on, and you can also change it in **Settings**. The browser remembers your choice. Reduced motion in the game or operating system takes priority and skips close-ups.

The camera follows a moving unit through turns, frames a shot over the shooter's shoulder and cuts to the target for a takedown. Overwatch interrupts movement at the tile where it triggered. **Space**, **Escape** or **Skip** returns immediately to your planning view, including the same rotation, zoom and pan. Skipping the enemy phase shows the results of all its actions. Playback never spends extra AP or rerolls hits.

![Brack firing on a moving sentry during overwatch](docs/action-camera.jpg)

### Ranger armour and movement

![Teller, Hask, Brack and Grist as they appear in the game](docs/ranger-poses.png)

The models share a joint rig. Each suit has segmented armour, knee guards, shoulder markings and a vented power pack. Fitting plating, a smart sight or jump boots changes the visible equipment at the next deployment.

Open **Squad** and select a Ranger to inspect their gear in motion. Choose **Peek**, **Reload**, **Strike** or **Hit**. Drag the slider to pause at any point, drag the model to rotate it, and double-click to reset the angle. With reduced motion enabled, each button shows a still pose. The slider still works.

In battle, Rangers rise from cover and lean away from an adjacent obstacle as they fire. They duck under suppression and recoil on impact. A close-combat takedown follows the strike through contact as the target falls. The same movements play from the tactical camera when close-ups are disabled.

![Brack fitting a new magazine behind cover during a hangar drill](docs/ranger-reload.jpg)

Rangers and humanoid opponents automatically change magazines after every third volley if the fight continues. Misses, suppression and overwatch count. Melee strikes don’t. Reloads cost **0 AP** and require no input.

| Ranger | Weapon | Firing motion |
| --- | --- | --- |
| Brack | Assault carbine | Short recoil and cycling slide |
| Hask | Precision rifle | Long barrel, deliberate recoil and slow recovery |
| Teller | Pulse rifle | Green charge indicator and light kick |
| Grist | Rotary cannon | Spinning barrel cluster and heavy recoil |
| Sira | Scout carbine | Compact barrel with rapid recovery |
| AX-4 | Twin railgun | Paired rails slide back together |

Each firing animation represents one resolved attack, including overwatch. Damage, hit chances and AP costs are unchanged.

## Explore the frontier

Each of the six stations has a local system with four signals. New campaigns generate names, planets, contacts and terrain from a saved seed. Earlier saves get an unexplored chart. On **Explore**, select a signal and scan it. A day’s sweep covers two of the four, so pick the two you want. The other two go quiet six days later. The panel shows what each is likely to be worth. Travel via **Sector map** to survey another system.

- **Mineral trace** opens a planetary landing. Clear the sentries and collect a sample at the gold marker. Outpost walls block fire and rocks provide cover.
- **Distress beacon** opens a derelict. Read the console, then recover the recorder at the second marker. You can avoid the sentries. Each interaction takes one action on the marked tile or an adjacent tile.
- **Radio signal** opens an exchange with a local envoy. **Gravity spike** reveals an anomaly. Each lets you choose between data and credits.

Scanned expeditions also appear on the local mission board. Each success grants credits and two data, once per site. An interrupted expedition can be retried. Spend data in **Explore → Research** on shields, Ranger accuracy, torpedo reload speed or post-mission hull repairs. The surveys are optional and leave story progression intact.

![A first contact in the system survey](docs/envoy.jpg)

## Command Kestrel 9

Open **Command** from the bridge. Kestrel 9 has five posts: engineering, medical, weapons, science and first officer. Each has two candidates. Select the second at the bottom of a post to compare them. Recruiting assigns the officer immediately. You can hire both and switch for free.

Officers earn **merit** for doing their own job well. The engineer earns it for bringing the ship home in one piece, the doctor for a job with nobody lost, weapons for kills, science for surveys, and the first officer for captured ships and strangers met. At 3, 9 and 20 merit an officer is ready for lieutenant, lieutenant commander and commander, but it doesn't happen until you sign for it. Each grade improves their specialty. A commander with 32 merit is offered a ship of their own. Let them go and they come back for the last battle. Ask them to stay and they might not forgive it.

Your own rank rises with the ship's record, from captain to rear admiral. Each step takes 5% off station prices.

![Kestrel 9’s engineering, medical, weapons and science officers, from an earlier build](docs/officers.jpg)

| Department | First candidate | Second candidate |
| --- | --- | --- |
| Engineering | Sara Munoz speeds up compartment repairs | Brass-6 increases shield capacity |
| Medical | Elias Reed prevents crew losses | Saeli raises Ranger health on every deck |
| Weapons | Petra Shaw makes the guns charge faster | Korr increases torpedo damage |
| Science | Prism takes one shield off each enemy at the start | Jun Park makes your ship harder to hit |

**Ship loadout** lets you buy a different battery, torpedo rack and support module. Change owned fittings at any station for free. A pulse array charges quickly, while a siege cannon deals heavier hits. A swarm rack carries five light torpedoes. The heavy lance carries two. Choose repair drones to fight compartment damage or blast shutters to halve the cost of an enemy boarding.

Kestrel 9 starts with 120 crew and 70% morale. On return to port, every 12 hull damage or part thereof costs one crew member. Boarding losses are counted separately. A skeleton crew of 30 always survives. Replacements cost 8 CR each. Victory adds six morale, defeat or withdrawal costs ten, and each crew loss costs one. Shore leave adds 20 and advances the entire frontier by one day. Below 90 crew or 40% morale each costs 25 percentage points of repair speed. At 85% morale or higher, repairs gain 25 points.

### Standing orders

Each time Command promotes you, you get 5% off station prices and pick one of two standing orders on the **Command** screen. It stays picked for the whole campaign. They suit different captains: more time for other people, or a loaded battery when the battle starts.

### Mrs Thrale

Once your page-nine score reaches 4 and beats your page-one score, Mrs Thrale asks for you on the **Command** screen. She sells what the shipyard won't: ampoules that give your squad extra AP and then take it back, the other side's rota, stronger grenades, a bigger first torpedo, and danger money for a crew that's gone off you. The briefing lets you leave the ampoules and the rota aboard.

### Ship's councils

Before seven of the big missions, the officers meet round the table. Each one who has something to say puts up a plan with a cost and an effect on the fight, such as arriving with more allies or delaying the enemy's second team. You pick one, or go in without a plan. The officer whose plan wins gets the credit. Lose, and they'll sit down again.

### Unknown contacts

Now and then the scope picks up something that shouldn't be there. It stays near one port for a few days and shows on the sector map as **Unknown**. Go and look. You can hail it, search it, strip it, board it or leave it alone, and some choices depend on which officer is on duty and how good they are. One contact comes back more than once.

### Red Watch

Start **Command → Red Watch** at any station and press **Space**. Three seconds into the fight, a pod lands in the hangar and pauses ship combat. Raider patrols and station liberations can also bring boarders.

![Earlier hangar defence against breacher drones](docs/hangar.jpg)

- **Deploy Rangers** to defeat three human raiders in four rounds. Success adds four morale. Failing or abandoning the deck costs 20 hull and up to eight crew.
- **Seal bulkheads** to contain the attack immediately for ten hull and up to four crew. An injured squad can still use this option.
- **Resume** the same fight with Space. If the Rangers are fit, the outbound shuttle remains available for a capture. Finishing Red Watch pays 550 CR. Losing Kestrel 9 still ends the mission in defeat.

Older checkpoints keep their campaign, fleet and diplomacy. They start with a full crew, standard fittings and five open officer posts.

## Squad keys

**G** throws a grenade, **C** breaks cover, **S** suppresses, **M** is melee and **R** braces. **W** is overwatch and **E** ends the turn. On the sector map the arrow keys move between stations and Enter jumps. Change the combat keys in **Settings → Controls**.

## Combat visuals

Close-ups and story scenes use bloom, a tone curve, grain and a dark vignette. Lightweight visuals skip that pass. Ship combat uses a fixed orthographic view of the 3D models, with separate layers for shield flashes, impact craters, smoke and fire. Railgun streaks, flak bursts, missile trails and ion arcs each have their own sound. A destroyed hull breaks apart in a chain of explosions.

![Kestrel 9 and the Corsair trading fire in The Silent Convoy](docs/combat.jpg)

Choose **Squad → Lifeline** to see the rescue deck. Rangers follow the actual route between crates, pivot to fire and brace under fire. An overwatch shot can interrupt a hovering drone while it moves. A gold ring marks the selected Ranger. A green pulse indicates healing.

![A squad on open desert outside a frontier outpost](docs/landing.jpg)

## Desktop settings

- **Graphics** toggles between high detail and lighter laptop meshes. The lighter set uses about 2.4 MiB across all five models. Each model stays below 30,000 triangles. Laptop mode caps rendering at one physical pixel per CSS pixel, turns off deck shadows and reduces debris counts.
- **Motion** follows the operating system or reduces motion explicitly. Reduced motion shortens squad actions and reduces flashes, debris and camera shake during ship combat. **Contrast** adds distinct outlines to tactical tiles. Sound is optional and has an effects volume control.
- **Controls & shortcuts** lets you reassign eleven actions to letters, digits or Space. Choosing a used key swaps bindings. Escape cancels.

Run `npm run balance` for a reproducible comparison of combat tactics. See [release checks](docs/PLAYTEST.md) for results and remaining hardware tests.

## Campaign

The campaign is fifteen story missions in five acts. It opens on a single comic page that is inked a frame at a time as it's read out. Each act opens on a title card that remembers what you did, and every hard call is a comic page of its own.

![The opening, as one comic page](docs/opening.jpg)

![A hard call: three choices, and what Teller thinks](docs/decision.jpg)

The mission board keeps optional contracts available between story operations and after the ending. People talk over the radio while you fight, and a lot of the story happens there. After the auction, look for Brack in the crew quarters: a conversation there opens *Six Minutes*, an optional squad mission.

1. **Four Thousand** follows a distress call to the Meridian Gate, where a convoy is waiting in the dark. Your gate policy grants access to a different lead and improves standing with the Patrol or Choir.
2. **Eleven Million** finds out what a gate keeps. Rescue the engineer who built the first one, capture the memory vault and choose a partner.
3. **Lot Sixty** finds out who's been renting it out. Blow up a toll house, break up an auction, and decide what to do with the Concession's offer: refuse it, take the retainer, or take it and wear a wire.
4. **Three Hundred and Twelve** goes after the man who signs the cheques. Fight off a bounty on your ship, or run an errand for him if you took his money. Raid the counting house, then beat the yacht *Perpetuity* in a ship battle and board her. Try him, shoot him, or put him to work.
5. **Twelve** calls in every favour. Friends you made earlier bring ships to Haven, and people you wronged don't. Your partner reinforces the final battle at Far Beacon. Then somebody has to sit down in the first chair.

**The story so far**, on the bridge and in the log, lays out all five acts with what you chose, how each one ended and who owes you.

![The story so far, part way through Act IV](docs/story.jpg)

Older campaigns continue from where they stopped. A save that had already reached the last act of the old, shorter story skips straight to the new last act. Decisions save at the station. If you reload while deciding, the choice reopens without paying the mission reward twice.

### How hard

**New campaign** asks how you want it told. **By the book** is the standard game. **The long war** gives enemies on foot two more health, twelve more aim and one more damage. Their ships get 25% more hull. A Ranger left behind on a lost deck comes back with a permanent injury, −1 health until you pay for surgery. In either mode, each loss on a job weakens the enemy for your next try, up to three times.

### What it costs

The crew takes up to 150 CR after the second and third story missions. From the fourth, wages after every win are 200 CR plus 60 per active escort, or 15% of your savings if that is more, up to 60% of what the job paid. Rangers left behind on a lost deck are traded back for 150 CR each. Unpaid debts come out of the next job.

### How it ends

Everyone can give each port a key or hand the lanes to an ally. A captain known as **Page Nine** gets a third, better paid offer. A captain known as **Page One** may find that the Ranger who trusts them most has one too.

## The living frontier

Select **Fleet clash · Sable Reach** on the bridge, then **Jump**. Your first trip takes two days. Before day five, you can back the Veyri defenders, help the Human Patrol take the orbit or negotiate a truce. Older saves get four days from their current day to respond.

![The first fleet clash at Sable Reach](docs/clash.jpg)

### Who controls the orbit?

Three independent forces travel the lanes. Kestrel Wing serves the Human Patrol, Glass Tide flies for the Veyri Accord and Chorus Nine serves the Machine Choir. The insignia beside a world shows a fleet's current location. The name above the station shows who controls its orbit. Open **Sector map → Diplomacy** to locate a fleet and see its next destination.

- **Fight** with two allied ships against three enemies. A defense pact adds another ally. Deploy two captured escorts to bring the formation to nine ships. A victory pays 850 CR, grants +2 standing and secures the orbit for your side. Fighting costs one point of standing with your opponent. Losing or withdrawing gives them the orbit.
- **Negotiate** on site at +1 standing or higher with both factions. The defender keeps the orbit, both factions grant +1 standing and no new clash starts for two days. To try it from a fresh campaign, send aid to the Patrol before jumping, then aid the Accord on arrival. Each shipment costs 200 CR and you can send one per day.
- **Move on** or use **Wait 1 day**. The attacking force holds position. If the defender's fleet is present on the deadline, it saves the orbit. Otherwise the attacker takes control. The chart shows the projected winner. Haven and Vela remain protected.

![Nine ships at Sable Reach with a Veyri pact and two captured escorts](docs/formation.jpg)

At +2 standing, sign a defense pact with one faction. Your partner also sends an extra frigate on Frontier Patrol, defense and liberation missions in its territory. Signing a new pact replaces the previous one. Fighting against your partner or dropping below zero standing ends the pact. These agreements leave your Act III story alliance intact.

![Faction relations and fleet movements](docs/diplomacy.jpg)

### Docks and supplies

Open **Sector map**. Colour shows who holds each region, and the borders move as orbits change hands. Ships on the chart are where the fleets really are, and tags mark story missions, clashes, distress calls, the trader and the patrol. Select a planet to see its jobs and preview the shortest route, then press **Jump**. A hop takes one day. Missions and rest each take a day too. An SOS marks an attack. Launch the local defense contract before the stated day or raiders take the docks. Liberation is harder and pays more. Emergency repairs, travel and mission access remain open everywhere.

![The sector chart from Choir Spire](docs/chart.jpg)

A civilian freighter moves daily and replenishes one unit of station supply. Meet it in port to sell charts or fund a full delivery, once every six days. Every capital ship upgrade uses one supply. Local missions raise standing with the station faction. The faction controlling the orbit sets refit prices. At +2 with that faction, upgrades cost 20% less. Negative standing costs 20% extra. A raider blockade still closes the shipyard even when your ally holds the orbit. A patrol moves every two days and sends a frigate to local contracts outside Meridian. Fleet clashes have their own reinforcements.

## Boarding squad

Open **Squad** at a station or select the team in a mission briefing. Three Rangers deploy. Brack, Hask, Grist and Teller start on combat pay, with Teller in reserve. Sira and AX-4 can be hired from the first day. Teller is the only medic among them, so take Teller along when you expect to be hit. Six more sign on once your record reaches them, and the squad list carries what's being said about them until then.

| Ranger | Role | What they bring | Signs on after |
| --- | --- | --- | --- |
| Brack | Assault | 2 extra damage within three tiles | From the start |
| Hask | Marksman | The longest range | From the start |
| Teller | Medic | Heals the weakest ally | From the start |
| Grist | Gunner | Heavy fire | From the start |
| Sira | Scout | Speed, and shots through cover | Hire any time |
| AX-4 | Sentry | Two overwatch shots | Hire any time |
| Dutch | Sapper | Two grenades, each with 1 extra damage | Hold the Line |
| Ossa | Duelist | 8 melee damage. A melee kill costs no action | A Debt of Stars |
| Psalm | Shield | Always braced. Allies beside it are harder to hit | Ghost Frequency |
| Juno | Signals | 10 aim for everyone else within four tiles | The Last Crossing |
| Moth | Suppressor | Suppressing also deals damage | Three prisoners taken, or A Voice in Glass |
| Mule | Loader | Takes 1 less damage from every hit. Slow | Take It Intact |

Everyone has opinions. New hands start judging your decisions when they sign.

![Squad management and specialist equipment](docs/squad.jpg)

### Quarters

**Quarters** is what happens between missions. After a job somebody may knock, and the bridge says who. There are 19 of these scenes. Each asks for an answer that moves trust, credits, morale or reputation. Put one off for three jobs and they stop asking, which costs trust too. Some answers come back later, in briefings and at the end of the war.

![Quarters, with Dutch at the door and the duty board beside her](docs/quarters.jpg)

Reserves on combat pay can be given a duty while the squad is away. It pays out as days pass.

| Duty | Effect |
| --- | --- |
| Drill deck | XP every day, up to 100 |
| Sickbay | The injured return in half the time |
| Workshop | Credits from salvage, up to 250 CR between jobs |
| Listening watch | Enemy reinforcements arrive a round late |
| Stood down | Mends some broken trust |

Each duty has Rangers who are better at it. Anyone deployed or injured is excused, and picks their duty up again when they’re back.

### Equipment and appearance

Select a Ranger and drag their model to rotate it. Double-click to reset the view. Each Ranger can use one **Armour** item and one **Weapon** attachment at once. Buying an item equips it immediately. Switching between items that Ranger already owns is free.

| Armour | Effect | Weapon attachment | Effect |
| --- | --- | --- | --- |
| Plating | +3 HP | Smart sight | +8 aim |
| Jump boots | +1 tile per move | Coil booster | +1 ranged damage, −10 aim |
| Bastion suit | +5 HP, −1 tile per move | Long barrel | +1 range |

Choose **Style** to change the suit colour, visor and helmet for free. The model in the preview uses the same equipment and appearance as the Ranger in battle. The small roster portraits stay the same.

### Training and recovery

![Hask after a first promotion with Deadeye selected](docs/training.jpg)

A successful deployment earns 20 XP, plus 5 per kill and 4 per heal or objective action. XP makes a Ranger eligible. You sign the promotion in **Squad**. Story jobs have a fixed difficulty, so experience always helps there. On contracts and expeditions the enemy keeps pace with XP, signed or not. Recruits who sign late arrive with some experience. Each one grants 1 HP, four points of aim and one skill choice, and a lieutenant also gains one ranged damage. A gold **▲** marks someone who is due and a **+** marks unspent training. Pick a Corporal skill to set the branch. Each later rank offers two choices in that branch. **Reset choices** lets you train again without losing XP or credits.

There are two lieutenant posts, at 150 CR each, and one second in command at 300 CR and 300 XP. What the second does for the team depends on who it is: 5 aim, 2 HP or a second grenade for everyone else, or enemy reinforcements a round late. Promoting somebody over a Ranger with a longer record costs you that Ranger's trust, and so does giving the last post away from the next in line. An officer who walks out leaves the post open. A lieutenant or second can be relieved of command, which frees the post and is not forgiven quickly. Long service, kills and wounds earn ribbons that show on the Ranger's file.

| Rank | Specialist branch | Survivor branch |
| --- | --- | --- |
| Corporal · 40 XP | Improve the Ranger's class ability | Gain 2 HP |
| Sergeant · 100 XP | Crossfire adds 2 flanking damage or Demolitions adds 2 grenade damage | Quick step adds a tile per move or Entrench makes Brace reduce incoming accuracy by 40 points |
| Lieutenant · 180 XP | Momentum refunds 1 AP on the first direct kill per deployment or Targeting adds 12 aim | Guardian adds an overwatch shot or Regeneration restores 1 HP each round while standing |

Finishing at half health or below causes **joint strain** and one day of medical leave. It reduces movement by one tile. Going down causes **impact trauma** and two days of leave. It reduces aim by 10. A new injury replaces the previous penalty. Wounds count even on withdrawal.

Rest for free, travel, or send a reserve while the Ranger recovers. After leave ends the penalty persists until the Ranger wins a deployment above half health. Paying 100 CR for treatment clears the penalty immediately and preserves the return date. The career wound count stays on the Ranger's record.

**Lifeline** is a repeatable rescue at any port. Reach the engineer at the gold marker, pick them up and return the carrier to the green airlock to extract for 350 CR. If the carrier goes down, pick up the engineer where they fell. Hask can reach the first promotion by scoring a kill and completing both objectives on a successful run.

Earlier checkpoints keep their XP and equipment. An equipped smart sight moves to the weapon slot. Rangers who already have promotions can allocate their skills on the next visit to Squad.

## Fighting a capital ship

The opening engagement tests a single target. Later missions introduce enemy escorts, boarding pods and distress calls. Use **Training → Ship combat** to try the controls without changing the campaign.

![Two independent locks in Hold the Line](docs/contacts.jpg)

- **Heavy salvos.** Ordinary shots wear you down. A heavy one takes four to eight blocks at once, and the order strip warns you while it loads. **Dodge** makes the next one miss, then needs time to recharge. **Settings → Pause on heavy salvos** stops the clock each time. You can give orders while paused.
- **Distress calls.** In three of the late battles a ship in trouble calls you, and the battle pauses. Cover them and every shot comes at you for 12 seconds while you can't dodge. Use them, and they ram your target and die. Or carry on, and win before their time runs out.
- **Coming apart.** At two thirds hull a ship loses its armour. A shuttle can now cut its way in. At one third its back breaks. It starts burning unless you are taking it alive.

## Capture a capital ship

Start **Take It Intact** at Haven Station. This optional contract is available on existing saves, even after the ending. Your guns spare her hull from the start. On other ship missions, press **B** to do the same.

1. **Protect the shuttle.** Click a broken room on your own ship to send a repair crew. Fires cost a block of hull every six seconds and take eight seconds to put out. Other damage takes six. Damage to the Bridge affects hangar operations and forces a tight formation at the aft hatch.
2. **Disable the target.** Combat pauses when her guns and shields are knocked out and there’s a hole in her side. Press **B** to launch. On optional captures you can resume fire instead.
3. **Seize the bridge.** Reach the gold console or an orthogonally adjacent tile with a Ranger who has one action left. Click **Seize bridge**. You can win while defenders are still active.
4. **Return to command.** The fleet clock stops during boarding. If enemies remain, press **Space** to resume the same battle. Complete the mission to keep the captured ship, earn a 250 CR salvage bonus and record the capture in the log. There is one shuttle per engagement. Extracting or losing the squad forfeits the bonus and returns you to battle, or ends a capture-only mission without a payout.

## Fleet command

Open **Fleet** or press **F** at a station. Select a captured ship and drag to inspect its 3D model. The first two available escorts deploy automatically. Move one into reserve to make room for another ship. Friendly patrol frigates use separate slots.

![Fleet command showing captured ships and their hull condition](docs/fleet.jpg)

| Order | Behavior |
| --- | --- |
| Attack | Fire on Kestrel 9’s current target. Attackers occasionally draw return fire. |
| Screen | Take hits meant for you, less her plating. She doesn’t fire while she’s doing it. |
| Hold | Withdraw from weapons range. The escort neither fires nor takes hits. |

Orders can change during a tactical pause or live combat. Every sortie starts in Attack. While the squad boards a target, escort orders, firing clocks and hulls freeze along with the rest of the fight.

- **Escort** is a Human Patrol frigate that can be captured during a clash. **Warden** carries the heaviest armor. **Corsair** has the fastest reload. **Veyri Lance** hits hardest per volley.
- New captures retain their remaining hull percentage. Damage to your escorts persists after victories, losses and withdrawals. Disabled ships return to reserve. Repairs cost 3 CR per hull point and can be partial.
- **Frontier Patrol** launches from Fleet command at any station. The next hostile pair rotates after a win. Each victory pays 480 CR, plus the usual bonus for a capture. The patrol stays available after the campaign ending.
- Older local saves restore ships recorded in the captain’s log at 75% hull. Previous versions did not store their condition. Migration preserves credits, story choices and prior rewards.

## Project layout

| Path | Responsibility |
| --- | --- |
| `src/command.ts` | Officer service, crew, fittings and Red Watch |
| `src/story.ts` | Later acts, alliance routes and endings |
| `src/campaign.ts` | Station economy, mission definitions, progression and rewards |
| `src/chart.ts` | Stations, lanes and shortest routes |
| `src/frontier.ts` | Travel, raids, occupation and supply |
| `src/war.ts` | Fleet movement, orbital control, diplomacy and interventions |
| `src/fleet.ts` | Captured ships, roster, repairs and repeatable patrols |
| `src/roster.ts` | Recruitment, loadouts, injuries, promotions and Lifeline |
| `src/quarters.ts` | Duties, crew scenes and what they cost |
| `src/training.ts` | Skill branches, cosmetic options and validation |
| `src/inspection.ts` | Interactive 3D equipment and animation previews |
| `src/preferences.ts` | Desktop controls and presentation settings |
| `src/save.ts` | Station checkpoint validation and migration |
| `src/battle.ts` | Campaign batteries, repairs, fleet orders, boarding and victory conditions |
| `src/duel/` | Shared combat console, orthographic ship renderer, damage decals, weapon effects and practice duel |
| `src/print.css` | Campaign lettering, colours, controls, caption boxes and panel borders |
| `src/engineering.ts` | Crew assignments, compartment damage, fires and repair clocks |
| `src/survey.ts` | System generation, encounters, expeditions and research |
| `src/planets.ts`, `src/landscape.ts` | Procedural planets and outdoor battlefields |
| `src/actionCamera.ts` | Close-up camera angles, 3D tracers and impact effects |
| `src/tacticalCamera.ts` | View presets, framing and projected tile controls |
| `src/operations.ts` | Strike contracts, layouts, galleries and reserve deployment |
| `src/surfaces.ts`, `src/arcFX.ts` | Procedural materials, contact shadows, electrical effects and deck markings |
| `src/opposition.ts` | Enemy formations, abilities, mission assignments and model selection |
| `src/tactics.ts` | Grid movement, sight, cover, damage, AI and squad abilities |
| `src/blast.ts` | Shared damage calculation for grenade and fuel tank previews and resolution |
| `src/blastFX.ts` | Grenade flight, impact rings and debris |
| `src/battlefield.ts` | Five authored floor plans, entry points, elevations and objectives |
| `src/fieldScene.ts` | Instanced 3D terrain, shutters, fog and navigation cues |
| `src/playback.ts` | Timed poses from movement, attacks, reloads, impacts and healing |
| `src/miniatures.ts` | Articulated Rangers, enemy troops, walkers and drones |
| `src/soldierMotion.ts` | Weapon timing, two-bone leg animation, reloads, strikes and falls |
| `src/soldier.ts` | Skinned soldier and weapon models, poses, and the fallback to procedural figures |
| `src/conduct.ts` | Reputation, squad trust, prisoners, authored decisions and their consequences |
| `src/cinema.ts` | Opening script, act cards and ending scenes |
| `src/comic.css` | Start screen, opening page and hard calls |
| `src/audio.ts` | Recorded effects, narration and adaptive score |
| `src/interior.ts` | Instanced scenery, equipment and tactical scene updates |
| `src/effects.ts` | Shield impacts, debris, expanding shockwaves and flares |
| `src/view.ts` | Three.js scene, model loading, camera, effects and tactical board |
| `src/main.ts` | Interface, input, audio, save handling and game loop |

Soldiers and weapons were generated with Tripo, then cleaned, reposed and reduced in Blender by the scripts in `scripts/assets/`. The score was made with Suno. The original narration and effects use ElevenLabs recordings. The additional ship effects in `public/audio/hull-*.mp3` were made with OpenAI Sound. See `public/THIRD-PARTY.txt`, and check each service's licence before any commercial release.

Five project-supplied GLBs are packaged under `public/ships/` with laptop variants in `public/ships/light/`. Models 01–05 correspond to escort, Kestrel 9 (asset ID `vanguard`), alien, machine and raider. Optimized copies use reduced texture sizes, simplified meshes and meshopt compression. Haven, the Ranger portraits, the ten officer portraits and the council room and the three envoy portraits use generated artwork. The five other orbital views are pre-rendered procedural landscapes. The emblem and tactical pieces are original to this prototype. Fonts are served locally through Fontsource. UI icons are from Lucide.

## Current limits

Three sectors, six stations and 15 authored operations across all branches plus repeatable patrols, rescues, defenses, liberations, fleet clashes and Red Watch. Task forces follow fixed circuits. One orbital clash can be active at a time alongside raider attacks. Fleet actions show one hostile profile at a time. The contact strip switches targets while all ships share a combat clock. You can command two escorts and keep additional ships in reserve. Squad figures use stylized articulated models. Station backgrounds are static. Local surveys use animated planets. The five squad layouts use raised platforms on a single grid. There are no stacked floors.
