// Shared across the story, the ship, the flight log and its offline export.
const descriptions: Record<string, string> = {
  recruits: 'Laughing recruits board a transport. One looks back as two hands slip apart.',
  directorate: 'Under the searchlights of grey cruisers, a human officer hauls a trooper over the dock wall through heavy fire.',
  synths: 'A lamp-faced Synth officer directs ranks of battered machines through a collapsing wall.',
  krell: 'A bandaged Krell warrior leads a charge beneath torn banners and violet lightning.',
  wrecks: 'Broken warships drift together in the dark.',
  'pulled-out': 'A Ranger is hauled up a shuttle ramp under fire.',
  'berth-run': 'Dovi reaches out as the baker leaps from the dock.',
  forgewindow: 'A crane drops molten metal past a cracked window as workers scramble clear.',
  'nine-out': 'A Krell worker drags a survivor through the hatch as the others scramble out of the fire.',
  'face-crane': 'Crane peers over steel spectacles, pen poised above a battered folder.',
  'crane-cuffed': 'Crane holds out her cuffed wrists with her pen between her teeth as papers scatter.',
  'crane-away': 'Still writing, Crane escapes in a launch with a torn docking clamp attached.',
  'broken-out': 'A captive steps over a fallen cell door in a stolen cap, carrying a chair leg.',
  ram: 'Kestrel 9 squeezes between the closing jaws of the Harvester in a shower of sparks.',
  rammed: 'Only the battered stern of Kestrel 9 protrudes from the Harvester.',
  'last-stand': 'Munoz hauls herself along a cable while two Rangers cover her.',
  secondsun: 'The Harvester bursts open behind ships from the three navies.',
  farewell: 'Vance’s badge drifts clear of Brack’s glove.',
  'the-end': 'Brack reaches for a flying cap in the doorway of the mess.',
  'dead-convoy': 'The shuttle ducks beneath a cargo hauler broken in half as frozen crates and containers tumble past.',
  flagship: 'Two broken halves of a Directorate flagship swing slowly together with the tiny shuttle caught in the gap.',
  minefield: 'A rusted spiked space mine wakes with a bright red eye as Kestrel 9 brakes hard behind it.',
  'scene-frigate': 'The torn prow of Vance’s wrecked frigate looms overhead as the shuttle threads through floating debris.',
  'scene-rescue': 'Sparks erupt round a jammed bulkhead lock while trapped crew press against the cracked porthole and hammer on the glass.',
  'scene-errand': 'Three helmeted Rangers run bent double across a smoky hangar with a heavy crate, one glancing back under fire.',
  'scene-rangers': 'A shuttle ramp drops into the dirt as heavy armoured boots hit the ground around helmeted Rangers charging out.',
  'scene-line': 'Kestrel 9 runs hard on blinding stern engines while enemy fire streaks past and a hull panel tears away in sparks.',
  'scene-signal': 'A gloved hand hauls a helmeted climber up a frozen ladder shaft while a black-glass figure watches from the dark below.',
  'scene-scout': 'An obsidian alien claw closes over a scratched cockpit windscreen lit only by dim amber instruments.',
}

export function sceneAlt(id: string) {
  return Object.hasOwn(descriptions, id) ? descriptions[id] : ''
}
