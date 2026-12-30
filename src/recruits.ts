// Soldiers for hire at the ports. This file knows nothing about the rest of the game: the crew tables each add
// their own row for everybody here, after the fifteen who have a story.
export type Trade = 'rifle' | 'marksman' | 'medic' | 'gunner' | 'sapper'
type Origin = 'Human' | 'Krell' | 'Synth'
export const trades: Record<Trade, { name: string; does: string; role: string; like: number; gun: string; coat: number; hp: number; cost: number }> = {
  rifle: { name: 'Rifle', does: 'Hits harder up close', role: 'Assault', like: 0, gun: 'rifle', coat: 0x3f7ea3, hp: 11, cost: 100 },
  marksman: { name: 'Marksman', does: 'Shoots further, and straighter', role: 'Marksman', like: 1, gun: 'sniper', coat: 0x748048, hp: 9, cost: 140 },
  medic: { name: 'Medic', does: 'Heals, and gets people back up', role: 'Medic', like: 2, gun: 'pulse', coat: 0xd39a2c, hp: 10, cost: 160 },
  gunner: { name: 'Gunner', does: '1 more damage on every hit', role: 'Gunner', like: 3, gun: 'cannon', coat: 0xb4b8bb, hp: 12, cost: 140 },
  sapper: { name: 'Sapper', does: 'Two grenades, and bigger ones', role: 'Sapper', like: 6, gun: 'rifle', coat: 0x2f8f7c, hp: 10, cost: 120 },
}
// Three bodies the game already has, in a different coat for each trade.
export const bodies: Record<Origin, { body: string; height: number; paint: number[] }> = {
  Human: { body: 'raider', height: 1, paint: [0.975, 0.13, 0.22] },
  Krell: { body: 'veyri', height: 1.05, paint: [0.77, 0.13, 0.2] },
  Synth: { body: 'ax4', height: 1.04, paint: [0.125, 0.07, 0.4] },
}
export type Recruit = { name: string; from: Origin; trade: Trade; says: string }
export const recruits: Recruit[] = [
  { name: 'Corrigan', from: 'Human', trade: 'rifle', says: 'Twenty-two years a marine. I’d like to be paid on time for once.' },
  { name: 'Adeyo', from: 'Human', trade: 'marksman', says: 'I only need the one eye.' },
  { name: 'Lune', from: 'Human', trade: 'medic', says: 'I did two years of medical school. The school got hit.' },
  { name: 'Baptiste', from: 'Human', trade: 'gunner', says: 'My daughter’s on St Agnes. The money goes to her.' },
  { name: 'Marrable', from: 'Human', trade: 'rifle', says: 'They retired me. I didn’t care for it.' },
  { name: 'Ishi', from: 'Human', trade: 'marksman', says: 'Tell me who, and how far.' },
  { name: 'Doyle', from: 'Human', trade: 'sapper', says: 'I was in demolition. Still am, really.' },
  { name: 'Skael', from: 'Krell', trade: 'rifle', says: 'My clan is gone. Yours will do.' },
  { name: 'Gorrem', from: 'Krell', trade: 'gunner', says: 'I will carry the heavy one.' },
  { name: 'Vessa', from: 'Krell', trade: 'medic', says: 'I was trained to finish the wounded. I taught myself the rest.' },
  { name: 'Drizh', from: 'Krell', trade: 'marksman', says: 'I shot at you once, Captain. At Redline. I missed.' },
  { name: 'Thurk', from: 'Krell', trade: 'sapper', says: 'One ring for each door I have opened.' },
  { name: 'Ilka', from: 'Krell', trade: 'rifle', says: 'I’ve never been off this station. Is it always this loud?' },
  { name: 'Hadrak', from: 'Krell', trade: 'marksman', says: 'I am too old to run, so I learned to shoot.' },
  { name: 'Zeth', from: 'Krell', trade: 'gunner', says: 'I don’t sleep. Give me the night watch.' },
  { name: 'Crossing', from: 'Synth', trade: 'rifle', says: 'I DIRECTED TRAFFIC. NOBODY STOPPED.' },
  { name: 'Bellows', from: 'Synth', trade: 'gunner', says: 'I worked under the ice. It’s nice to see people.' },
  { name: 'Wicket', from: 'Synth', trade: 'marksman', says: 'I have guarded one gate for forty years. Show me another.' },
  { name: 'Plumb', from: 'Synth', trade: 'medic', says: 'I am a children’s nurse. I have been told to say that first.' },
  { name: 'Hinge', from: 'Synth', trade: 'sapper', says: 'They sold my jaw. I can still talk. They were annoyed.' },
  { name: 'Latch', from: 'Synth', trade: 'rifle', says: 'I was a doorman, sir. I know how to deal with a crowd.' },
  { name: 'Dial', from: 'Synth', trade: 'marksman', says: 'Wind, none. Range, any.' },
  { name: 'Gantry', from: 'Synth', trade: 'gunner', says: 'DOCK SEVEN. THEY REPLACED ME WITH A ROPE.' },
  // The second lot.
  { name: 'Tavita', from: 'Human', trade: 'gunner', says: 'The nose? I was asking somebody nicely.' },
  { name: 'Crake', from: 'Human', trade: 'marksman', says: 'Thirty years a poacher. Nobody ever heard me.' },
  { name: 'Harjit', from: 'Human', trade: 'rifle', says: 'My grandfather held a bridge for nothing. I charge.' },
  { name: 'Pym', from: 'Human', trade: 'sapper', says: 'It was only the once. I’d measured it wrong.' },
  { name: 'Okoro', from: 'Human', trade: 'medic', says: 'I was a mine doctor before you were born. Sit down.' },
  { name: 'Rooney', from: 'Human', trade: 'rifle', says: 'I’ve won eleven fights! Out of thirty.' },
  { name: 'Baek', from: 'Human', trade: 'gunner', says: 'There’s a bullet still in there. It rattles when I’m cross.' },
  { name: 'Quispe', from: 'Human', trade: 'marksman', says: 'I’m looking for a man with a silver boat. Until then, I’m yours.' },
  { name: 'Brodd', from: 'Krell', trade: 'gunner', says: 'The door broke first.' },
  { name: 'Serrin', from: 'Krell', trade: 'rifle', says: 'White is for mourning. I will wash it off when we win.' },
  { name: 'Ulmek', from: 'Krell', trade: 'medic', says: 'I see with my hands. Hold still.' },
  { name: 'Durrok', from: 'Krell', trade: 'sapper', says: 'I picked this lock myself. It took six years.' },
  { name: 'Niv', from: 'Krell', trade: 'marksman', says: 'You did not see me come in. Good.' },
  { name: 'Gask', from: 'Krell', trade: 'rifle', says: 'He got half my ear. I got his boots.' },
  { name: 'Tarsk', from: 'Krell', trade: 'marksman', says: 'I was a colonel until I refused an order.' },
  { name: 'Hobb', from: 'Krell', trade: 'gunner', says: 'I never smoke near the ammunition. Not very near.' },
  { name: 'Porthole', from: 'Synth', trade: 'medic', says: 'I was a lifeguard. I only lost one, and he was very rude.' },
  { name: 'Beacon', from: 'Synth', trade: 'marksman', says: 'I KEPT SHIPS OFF THE ROCKS. I CAN DO THE OTHER THING.' },
  { name: 'Pitprop', from: 'Synth', trade: 'sapper', says: 'Nineteen roof falls. Only two were my fault.' },
  { name: 'Clinker', from: 'Synth', trade: 'gunner', says: 'I run a little hot. People sit by me in winter.' },
  { name: 'Dugout', from: 'Synth', trade: 'rifle', says: 'Nobody told me the war had stopped. Which one is this?' },
  { name: 'Salver', from: 'Synth', trade: 'medic', says: 'Sixty years in service, sir. One learns to get stains out.' },
  { name: 'Furrow', from: 'Synth', trade: 'marksman', says: 'I did crows, mostly. They’re quicker than people.' },
  { name: 'Canvas', from: 'Synth', trade: 'rifle', says: 'I used to fall down when I was paid to. Not now.' },
]
export const firstRecruit = 15
export const recruit = (id: number): Recruit | undefined => recruits[id - firstRecruit]
export const isRecruit = (id: number) => id >= firstRecruit

// What everybody calls them. Whoever's campaign it is says which of them have earned something better.
let names: Record<number, string> = {}
export const callThem = (given: Record<number, string> = {}) => void (names = given)
export const nameNow = (id: number) => names[id] ?? recruit(id)!.name
// Whose moves, skills and voice they borrow: the one of the fifteen who does the same work.
export const teacher = (id: number) => { const r = recruit(id); return r ? trades[r.trade].like : id }
export const portraitOf = (r: Recruit) => 'recruit-' + r.name.toLowerCase()

// What the rest of them start calling you, and why. It has to be earned, and nobody gets the same one twice.
export type Deeds = { fell: boolean; saved: number; kills: number; hurt: boolean }
type Nickname = { name: string; why: string }
const nicknames: [earned: (d: Deeds) => boolean, names: Nickname[]][] = [
  [(d) => d.saved > 0, [
    { name: 'Handrail', why: 'Something to grab when you’re going down.' },
    { name: 'Stretcher', why: 'Carries more than their share.' },
    { name: 'Sunday', why: 'Turns up when you’ve given up on the week.' },
    { name: 'Splint', why: 'Holds other people together.' },
    { name: 'Doorstep', why: 'You always end up on it.' },
  ]],
  [(d) => d.fell, [
    { name: 'Twice', why: 'Died once already. Got up and asked where the rifle was.' },
    { name: 'Refund', why: 'We thought we’d lost them. We got them back.' },
    { name: 'Leaky', why: 'You should see the floor.' },
    { name: 'Boomerang', why: 'Went away. Came back.' },
    { name: 'Lazarus', why: 'It’s in one of Grist’s books.' },
  ]],
  [(d) => d.kills > 2, [
    { name: 'Rent Day', why: 'Comes round, and somebody suffers.' },
    { name: 'Full Stop', why: 'That was the end of a few of them.' },
    { name: 'Lights Out', why: 'They walked in, and it all went quiet.' },
    { name: 'Overtime', why: 'Still going when everybody else had stopped.' },
    { name: 'Invoice', why: 'Everybody gets one.' },
  ]],
  [(d) => !d.hurt, [
    { name: 'Raincoat', why: 'Everything ran straight off.' },
    { name: 'Spotless', why: 'Not a scratch. Teller checked.' },
    { name: 'Teflon', why: 'Nothing sticks.' },
    { name: 'Umbrella', why: 'Stand under them if you can.' },
    { name: 'Tuesday', why: 'Nothing ever happens to them.' },
  ]],
]
export const nicks = nicknames.flatMap(([, all]) => all.map((n) => n.name))
export function nickname(d: Deeds, taken: string[]): Nickname | undefined {
  for (const [earned, names] of nicknames) if (earned(d)) {
    const free = names.find((n) => !taken.includes(n.name))
    if (free) return free
  }
}
