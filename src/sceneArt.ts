// Shared across the story, the ship, the flight log and its offline export.
const descriptions: Record<string, string> = {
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
}

export function sceneAlt(id: string) {
  return Object.hasOwn(descriptions, id) ? descriptions[id] : ''
}
