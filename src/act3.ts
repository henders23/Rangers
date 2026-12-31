import { sceneAlt } from './sceneArt.ts'
import { say, scene, wire, type Beat } from './pages.ts'

// The comics for Missions 7 to 9. missions.ts says when each one plays.
// Missions 7 and 8, and Mission 9, are drawn.
// Swap a beat for a drawn page when there's one to swap it for. The words can stay as they are.
export const clement = 'Brother Clement', assessor = 'The Assessor', wray = 'Admiral Wray', pell = 'Major Pell', rusk = 'Captain Rusk', caretaker = 'The caretaker'

// Three allies. Ends on which of them has to wait.
export const weaklink: Beat[] = [
  { picture: 'drumstops', caption: ['The drum cuts out.', 'Then every speaker in the sector bursts with static.'] },
  scene('allradios', sceneAlt('allradios'),
    wire(45, 36, 520, 'Three fleets under one roof, Captain. Nobody’s managed two in twenty years.'),
    say(595, 40, 410, 'We’re coming to tear your wires out.', [625, 400]),
    wire(1045, 36, 505, 'Save the fuel. I’m already on my way to you.')),
  scene('moving', sceneAlt('moving'),
    say(65, 535, 490, 'Whole black mass just broke orbit. We’ve got days, tops.', [355, 343]),
    say(1010, 455, 510, 'All three fleets are burning for Anchor-Point.', [1168, 280]),
    say(45, 737, 375, 'Then so are we.')),
]
