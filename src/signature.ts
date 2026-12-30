import { firstRecruit, nameNow, recruit, recruits, teacher } from './recruits.ts'

// The thing each of them does that nobody else can. They get it with their sergeant's stripes,
// once a job, and twice a job when they've been out here long enough to be famous for it.
export const known = 260
export type Signature = { name: string; detail: string; line: string; aim?: 'foe'; free?: boolean; like?: number }
export const signatures: Signature[] = [
  { name: 'First through the door', detail: 'Brack gets 2 more AP this turn', line: 'Brack doesn’t wait for the count.', free: true },
  { name: 'The long goodbye', detail: 'One shot at anyone Hask can see. It can’t miss and it does double damage', line: 'Hask breathes out.', aim: 'foe' },
  { name: 'Not today', detail: 'Puts a downed Ranger within 2 tiles back on their feet with 5 HP. If nobody’s down anywhere, everyone gets 3 HP', line: 'Teller says no.' },
  { name: 'Wall of noise', detail: 'Pins every enemy Grist can see', line: 'Grist holds the trigger down and leans.' },
  { name: 'Never here', detail: 'Sira gets 1 more AP, and nobody can see her until next turn unless she attacks', line: 'Sira was standing right there.', free: true },
  { name: 'Kill box', detail: 'Every Ranger gets an overwatch shot, and keeps their AP', line: 'AX-4 assigns everybody a doorway.' },
  { name: 'The big one', detail: 'One more grenade. Dutch’s next throw does 4 more damage', line: 'Dutch has been saving this.', free: true },
  { name: 'The twelfth duel', detail: 'Ossa runs up to 2 tiles further than usual to an enemy and strikes. A kill costs no AP', line: 'Ossa asks for a name first.', aim: 'foe' },
  { name: 'Stand behind me', detail: 'Until next turn, Psalm takes every shot meant for a Ranger within 3 tiles, at half damage', line: 'Psalm walks out in front.' },
  { name: 'Wrong channel', detail: 'Their next wave comes 2 rounds late, and every enemy loses 8 aim for good', line: 'Juno does a very good impression of their captain.' },
  { name: 'Put it down', detail: 'Pinned enemies at 75% health or less surrender, unless they’re in charge or you’ve executed somebody. Machines take 3 damage', line: 'Moth talks to them. Nobody else had tried it.' },
  { name: 'More boxes', detail: 'A grenade and 2 HP for every Ranger', line: 'THIS UNIT BROUGHT EXTRA BOXES.', free: true },
  // Act 2 recruits: each gets their own move instead of borrowing somebody else's.
  { name: 'Hold the door', detail: 'Braces Yale and every Ranger within 3 tiles, and draws fire for them. Refunds 1 AP if Yale is in cover or by a door', line: 'Yale plants her boots in the frame.' },
  { name: 'Audit trail', detail: 'Marks every visible enemy (+2 damage on the next hit), reveals the deck and delays their next wave by 2 rounds', line: 'Tally flags the discrepancies in red.' },
  { name: 'War-Chief’s roar', detail: 'Every Ranger deals +2 damage this turn, and visible enemies within 5 tiles are shaken (−15 aim)', line: 'Vohn bellows the old Krell battle-cry.' },
]
// Anybody hired does what whoever does the same work does, under their own name.
const teachers: Record<number, string> = { 0: 'Brack', 1: 'Hask', 2: 'Teller', 3: 'Grist', 6: 'Dutch' }
export const taught = (id: number, text: string) => (recruit(id) ? text.replaceAll(teachers[teacher(id)], nameNow(id)) : text)
for (const i of recruits.keys()) {
  const id = firstRecruit + i, move = signatures[teacher(id)]
  signatures.push({ ...move, get detail() { return taught(id, move.detail) }, get line() { return taught(id, move.line) }, like: teacher(id) })
}
export const like = (id: number) => signatures[id]?.like ?? id
export const uses = (rank: number, xp: number) => (rank < 2 ? 0 : xp >= known ? 2 : 1)
