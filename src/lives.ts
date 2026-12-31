// Who everybody was before this, and the one thing they've each kept. It's on their page of the roster.
const Brack = 0, Hask = 1, Teller = 2, Grist = 3, Sira = 4, AX4 = 5, Dutch = 6, Ossa = 7, Psalm = 8, Juno = 9, Moth = 10, Mule = 11, Yale = 12, Tally = 13, Vohn = 14
export const lived: Record<number, string> = {
  [Brack]: 'Killed in action at Virilon Beta, on paper. Turned a distress call down once. Hasn’t since.',
  [Hask]: 'Ran from Palisade. At Virilon Beta, Brack gave him his rifle back. Hask followed him west.',
  [Teller]: 'Buried a brother in this job. Wears his coat. The hole was in it when he got it.',
  [Grist]: 'Saved Hask at Virilon Beta. They put its medic’s mind in a siege frame. Hask brought it home.',
  [Dutch]: 'Thirty years clearing mines. She laid most of them.',
  [Moth]: 'Raider. You took him alive, and he’s still working out why. Took the ninth bunk.',
  [AX4]: 'Somebody wiped its command chain and left the sentry core running. Still guards hatches out of habit.',
  [Ossa]: 'Champion of a regiment that has asked him never to say so.',
  [Psalm]: 'A chaplain unit. The faith was discontinued. The chaplain wasn’t.',
  [Mule]: 'Cargo loader, serial 87. Nobody told it what happened to the other 86.',
  [Yale]: 'Dock marine. Told to guard a door, and guarded a different one.',
  [Tally]: 'Kept the books for both sides of a war. Reported it as a mistake.',
  [Vohn]: 'Commanded a Krell fleet until there wasn’t one.',
}
// What it is, what it's like to begin with, and what's become of it once they've got what they came for.
export const kept: Record<number, [name: string, before: string, after: string]> = {
  [Brack]: ['A distress flimsy', 'Folded very small. It’s a receipt. Leave it.', 'There are two in there now. The second one says “thank you”. <b>+2 health and +1 move.</b>'],
  [Hask]: ['Something in a flag', 'It’s long, it’s heavy, and it’s none of your business yet.', 'It’s the rifle from Palisade. Hask has taken the flag off it, and cleaned it. <b>+1 range and +10 aim.</b>'],
  [Teller]: ['His brother’s kit', 'It’s a field kit with a name on it, and the name isn’t his. He’s never opened it.', 'It’s open now. There’s a list in the lid of everything he’d run out of. <b>+1 move, and one more field dressing for the party.</b>'],
  [Grist]: ['The ward book', 'It isn’t here. It’s on Ward Nine, with everybody Grist ever patched up. Money won’t fetch it.', 'It’s got four hundred and seven names in it now. Grist carries it inside the chest plate. <b>+3 health, and one more field dressing for the party.</b>'],
  [Dutch]: ['A tin of pins', 'There’s one for every mine she’s cleared. It rattles when she laughs.', 'It’s full. The last pin’s from the first mine she ever laid. <b>+1 health, and one more grenade.</b>'],
  [Moth]: ['Nothing yet', 'He’s had a locker for two days. He’s put a hat in it.', 'It’s a receipt for forty credits. He keeps it in the hat. <b>+2 health and +5 aim.</b>'],
  [AX4]: ['A blank order form', 'It’s in a frame. AX-4 says that it’s the best one it has had.', ''],
  [Ossa]: ['A broken fin', 'It’s his. He snapped it off himself. It’s how you leave a Krell regiment.', ''],
  [Psalm]: ['A bell with no clapper', 'Psalm rings it before supper. Everybody comes anyway.', ''],
  [Mule]: ['A box marked 87', 'It won’t say what’s in it. It’s carried it a very long way.', ''],
  [Yale]: ['Two shoulder badges', 'She unpicked them herself. She hasn’t thrown them out.', 'They’re back on, upside down. Her mum does very small stitches. <b>+2 health and +5 aim.</b>'],
  [Tally]: ['The ledger', 'It’s the original. Everybody else has a copy.', 'There’s a carbon copy tucked in the back. “Reason for leaving: Friday.” <b>+1 move and +10 aim.</b>'],
  [Vohn]: ['A fleet seal', 'It’s broken in half. The other half’s at Anchor-Point.', 'Both halves, on one bit of string. They don’t fit. <b>+3 health and +5 aim.</b>'],
}
