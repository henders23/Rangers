import { aim, canBoard, engage, lockTime, type Battle } from './battle.ts'
import { ransom } from './conduct.ts'
import { newGame, type Mission } from './campaign.ts'
import { active, covered, flanked, simulation, updateSight, type Tactical } from './tactics.ts'

// Two guided drills, run on a throwaway campaign so nothing in them is real.
export type Drill = 'ship' | 'squad'
export type State = { battle?: Battle; tactical?: Tactical; menu: boolean }
export type Lesson = {
  title: string
  // Key names appear as {pause}, {torpedo} and so on, and follow the player's bindings.
  text: string
  // What to press, as CSS selectors. The first match on screen is lit.
  spot?: string[]
  // Commands that work during this step. Everything else gets a nudge.
  allow?: string[]
  nudge?: string
  begin?: (s: State) => void
  // Steps without a test wait for Continue.
  done?: (s: State) => boolean
  // A missed chance winds the step back to its start.
  missed?: (s: State) => boolean
  // What Vale says about it.
  again?: string
  // A beat to watch the result before moving on.
  hold?: { seconds: number; note: string }
}
export const drillMission: Mission = {
  id: 'drill',
  title: 'Ship combat drill',
  location: 'Haven range',
  port: 0,
  story: 0,
  reward: 0,
  enemies: ['raider'],
  briefing: '',
  report: '',
}
export function shipDrill() {
  const b = engage(newGame(), drillMission)
  const e = b.enemies[0]
  e.name = 'Target hulk'
  e.hp = e.max = 140
  e.stage = 2
  // It holds fire until the lesson about being shot at.
  e.timer = 1e6
  b.allies = []
  b.cool = true
  b.event = 'Drill range clear.'
  return b
}
// Nobody dies on the range. Hulls are topped up before they can break.
export function keepAlive(b: Battle) {
  if (b.hp < 40) b.hp = 40
  const e = b.enemies[0]
  if (e.hp && e.hp < 45) e.hp = 45
}

const at = (row: number, column: number) => row * 16 + column
export function squadDrill() {
  const t = simulation('human', false, newGame().roster)
  t.objective = at(5, 11)
  const spots = [at(3, 1), at(5, 1), at(8, 1)]
  t.units.forEach((u, i) => {
    if (!u.hostile) u.pos = spots[i]
    else {
      u.hp = 0
      u.inbound = true
      u.leader = false
      u.power = 1
      u.pos = at(0, 15)
    }
  })
  // The simulator has nobody waiting outside to be talked about.
  t.intel = true
  t.log = 'Drill deck ready.'
  updateSight(t)
  return t
}
function post(t: Tactical, unit: number, pos: number, hp = t.units[unit].max) {
  const u = t.units[unit]
  Object.assign(u, { pos, hp, inbound: false, yielded: false, bound: false, suppressed: false, alert: true, guard: false, watch: 0, ap: 2, shaken: false, loose: 0 })
}
function stow(t: Tactical, unit: number) {
  Object.assign(t.units[unit], { hp: 0, inbound: true, yielded: false, pos: at(0, 15) })
}
// Every step sets its own deck, so a mistake never strands anybody.
function stageDeck(s: State, rangers: number[], enemies: [number, number, number?][], selected = 0) {
  const t = s.tactical!
  rangers.forEach((pos, i) => {
    post(t, i, pos)
    t.units[i].grenade = true
  })
  for (const i of [3, 4, 5]) {
    const e = enemies.find(([n]) => n === i)
    if (e) post(t, i, e[1], e[2])
    else stow(t, i)
  }
  t.selected = selected
  t.cues.length = 0
  updateSight(t)
}
let mark = 0
const spent = (unit: number) => ({ tactical: t }: State) => !t!.units[unit].ap
// The heavy volley went off and hit nothing, because somebody burned.
const dodged = (b: Battle) => b.enemies[0].volleys !== 2 && b.thrust > 0 && b.event.startsWith('Heavy salvo went wide')

export const lessons: Record<Drill, Lesson[]> = {
  squad: [
    {
      title: 'Three people and a floor plan',
      text: 'This is a simulator, so nobody bleeds. Your squad is on the left. Each Ranger gets 2 action points a turn, shown as AP. Moving costs one. Shooting costs one. Spend them in any order.',
      spot: ['.orders [data-act="select:0"]'],
      allow: [],
    },
    {
      title: 'Get behind something',
      text: 'Blue tiles are in reach. A shield means there’s cover next to it, and cover takes 25% off their aim. Move Vale onto a shield.',
      spot: ['.board [title*="into cover"]'],
      allow: ['move'],
      nudge: 'Pick a blue tile with a shield on it.',
      begin: (s) => stageDeck(s, [at(3, 1), at(5, 1), at(8, 1)], []),
      done: ({ tactical: t }) => t!.units[0].pos !== at(3, 1) && covered(t!, t!.units[0].pos),
      missed: spent(0),
      again: 'Out of points and out in the open. Go back and pick one with a shield.',
    },
    {
      title: 'Change Ranger',
      text: 'Good. Now Kesh, the best shot you have. Click the name in the squad list, or press {second}.',
      spot: ['.orders [data-act="select:1"]'],
      allow: ['select:1'],
      nudge: 'Select Kesh first.',
      done: ({ tactical: t }) => t!.selected === 1,
    },
    {
      title: 'Take the shot',
      text: 'A raider just walked in. The number over a target is your chance to hit. Distance and cover bring it down, and nothing about it is a lie. Click the red target.',
      spot: ['.board .foe'],
      allow: ['shoot'],
      nudge: 'Click the red target to shoot.',
      begin: (s) => stageDeck(s, [at(2, 1), at(5, 2), at(8, 1)], [[3, at(3, 6)]], 1),
      done: ({ tactical: t }) => t!.units[3].hp < t!.units[3].max,
    },
    {
      title: 'Their turn',
      text: 'When you’ve spent what you want to spend, end the turn. Everyone on their side then moves and shoots. Press End turn, or {end}.',
      spot: ['[data-act="end"]'],
      allow: ['end'],
      nudge: 'End the turn to see what they do.',
      begin: ({ tactical: t }) => void (mark = t!.round),
      done: ({ tactical: t }) => t!.round > mark,
    },
    {
      title: 'Go round the side',
      text: 'Now they’re the one in cover. Cover only works from the front. Tiles marked with a ↗ arrow see past it. Move Vale to one, then shoot.',
      spot: ['.board .flanked', '.board .opportunity'],
      allow: ['move', 'shoot'],
      nudge: 'Move to a tile marked ↗ first.',
      begin: (s) => stageDeck(s, [at(7, 5), at(5, 1), at(8, 1)], [[3, at(9, 6)]]),
      done: ({ tactical: t }) => t!.units[3].hp < t!.units[3].max,
      missed: spent(0),
      again: 'That was both your points and no shot. Back to the start. One move, to an arrow, then fire.',
    },
    {
      title: 'Keep their head down',
      text: 'No angle? Suppress them. They can’t move, and they lose 35 aim until your next turn. It also cuts a commander off from the people they’re commanding. Press Suppress, then click the target.',
      spot: ['.board .special', '[data-act="aim:suppress"]'],
      allow: ['aim:suppress', 'suppress', 'cancelAim'],
      nudge: 'Press Suppress, then click the target.',
      begin: (s) => stageDeck(s, [at(2, 1), at(9, 1), at(8, 1)], [[3, at(9, 6)]], 1),
      done: ({ tactical: t }) => t!.units[3].suppressed,
      missed: spent(1),
    },
    {
      title: 'Two for one',
      text: 'Each Ranger carries one grenade. It ignores cover, wrecks whatever it touches, and doesn’t care whose side you’re on. Press Grenade, click between those two, check the preview, and throw it.',
      spot: ['.aimPanel [data-act^="grenade:"]', '.board [data-act="mark:' + at(8, 5) + '"]', '[data-act="aim:grenade"]'],
      allow: ['aim:grenade', 'mark', 'grenade', 'cancelAim'],
      nudge: 'Press Grenade, then click near the two raiders.',
      begin: (s) => stageDeck(s, [at(6, 2), at(3, 1), at(5, 1)], [[3, at(8, 4)], [5, at(8, 6)]]),
      done: ({ tactical: t }) => t!.units[3].hp < t!.units[3].max || t!.units[5].hp < t!.units[5].max,
      missed: ({ tactical: t }) => !t!.units[0].grenade || !t!.units[0].ap,
      again: 'Nice crater. Here’s another. The tile between them, this time.',
    },
    {
      title: 'Patch the holes',
      text: 'Kesh is hurt. IX-7 is your medic, and a patch gives the worst-off person 5 HP back. It’s one patch a round, and only a few charges a trip. Press Patch up.',
      spot: ['[data-act="heal"]'],
      allow: ['heal'],
      nudge: 'Press Patch up in the squad panel.',
      begin: (s) => {
        stageDeck(s, [at(2, 1), at(5, 2), at(5, 1)], [], 2)
        const t = s.tactical!
        t.medkit = true
        t.meds = Math.max(t.meds, 2)
        t.units[1].hp = 3
        mark = 3
      },
      done: ({ tactical: t }) => t!.units[1].hp > mark,
    },
    {
      title: 'Let them come to you',
      text: 'Overwatch spends what you have left. The first of them to move where Kesh can see gets shot for it. Press Overwatch, or {watch}.',
      spot: ['[data-act="watch"]'],
      allow: ['watch'],
      nudge: 'Press Overwatch.',
      begin: (s) => stageDeck(s, [at(2, 1), at(8, 1), at(3, 1)], [[3, at(8, 9)]], 1),
      done: ({ tactical: t }) => t!.units[1].watch > 0,
    },
    {
      title: 'And wait',
      text: 'Now end the turn, and watch what happens to the first one through.',
      spot: ['[data-act="end"]'],
      allow: ['end'],
      nudge: 'End the turn.',
      begin: ({ tactical: t }) => void (mark = t!.round),
      done: ({ tactical: t }) => t!.round > mark,
    },
    {
      title: 'Hands up',
      text: 'Hurt people with nobody giving them orders sometimes quit. Take them prisoner for ' + ransom + ' CR and they may talk. Or shoot them: everyone who sees it is pinned, and nobody else on this deck will surrender. Both buttons work. That’s the job.',
      spot: ['.surrender'],
      allow: ['take', 'execute'],
      nudge: 'Decide what happens to the prisoner.',
      begin: (s) => {
        stageDeck(s, [at(4, 5), at(3, 1), at(5, 1)], [[3, at(4, 6), 2]])
        s.tactical!.units[3].yielded = true
      },
      done: ({ tactical: t }) => t!.units[3].bound || !t!.units[3].hp,
    },
    {
      title: 'Doors',
      text: 'Everything past an amber door is dark until somebody opens it. Stand beside it and click it. In the field, have someone on overwatch first.',
      spot: ['.board .hatch:not(:disabled)'],
      allow: ['open'],
      nudge: 'Click the amber door.',
      begin: (s) => stageDeck(s, [at(5, 8), at(4, 7), at(6, 7)], []),
      done: ({ tactical: t }) => !t!.walls.includes(at(5, 9)),
    },
    {
      title: 'Do what you came for',
      text: 'Gold is the objective. A lot of jobs end when you finish it, whether or not anyone’s left standing. The panel says which. Move onto or beside it, then use the gold button in the squad panel.',
      spot: ['[data-act="secure"]:not(:disabled)', '.board .terminal'],
      allow: ['move', 'secure', 'select', 'end'],
      nudge: 'Move to the gold marker and use it.',
      begin: (s) => stageDeck(s, [at(5, 8), at(4, 7), at(6, 7)], []),
      done: ({ tactical: t }) => t!.secured,
    },
  ],
  ship: [
    {
      title: 'What you’re looking after',
      text: 'Green is hull. Blue is shield. The shield grows back. The hull costs money, and when it’s gone, so are you. That hulk over there is a target. It can’t hurt you until I say so.',
      spot: ['.readouts'],
      allow: [],
    },
    {
      title: 'Move the power',
      text: 'The reactor makes six units. Batteries charge your guns, barriers regrow the shield, and engines dodge. Take one from barriers with − and give it to batteries with +.',
      spot: ['[data-act="plus:0"]:not(:disabled)', '[data-act="minus:1"]'],
      allow: ['plus:0', 'minus:1', 'minus:2'],
      nudge: 'Take a unit from barriers and give it to batteries.',
      begin: ({ battle: b }) => {
        b!.power = [3, 2, 1]
        b!.paused = true
      },
      done: ({ battle: b }) => b!.power[0] >= 4,
    },
    {
      title: 'Engage',
      text: 'The guns fire by themselves whenever the battery bar fills. You can pause at any moment, give orders, and take as long as you like. Good captains pause a lot. Press Engage, or {pause}.',
      spot: ['[data-act="pause"]'],
      allow: ['pause'],
      nudge: 'Press Engage to start the clock.',
      done: ({ battle: b }) => !b!.paused,
    },
    {
      title: 'Watch the bar',
      text: 'There it goes. Their shield soaks up battery fire until it’s empty. Let one land.',
      spot: ['.weapons .bar', '.weapons'],
      allow: [],
      nudge: 'Wait for the battery to fire.',
      begin: ({ battle: b }) => void (b!.charge = 0.35),
      done: ({ battle: b }) => b!.enemies[0].shield < 24 && b!.charge < 0.5 && b!.charge > 0.12,
    },
    {
      title: 'Pick what to break',
      text: 'Shoot the hull and it dies sooner. Shoot the weapons and it stops shooting back, until they fix them. Shoot the shields and it stays naked. Select Weapons.',
      spot: ['[data-act="target:1"]'],
      allow: ['target:1'],
      nudge: 'Select Weapons under Target.',
      begin: ({ battle: b }) => void (b!.paused = true),
      done: ({ battle: b }) => aim(b!) === 1,
    },
    {
      title: 'Torpedoes don’t care',
      text: 'Torpedoes go straight through a shield. You carry a few, and the tubes take time to reload. Fire one with {torpedo}.',
      spot: ['[data-act="torpedo"]:not(:disabled)', '[data-act="pause"]'],
      allow: ['pause', 'torpedo'],
      nudge: 'Fire a torpedo.',
      begin: ({ battle: b }) => void (mark = b!.ammo),
      done: ({ battle: b }) => b!.ammo < mark,
    },
    {
      title: 'The one that kills captains',
      text: 'Now it shoots back. Every third volley is a heavy one, for double damage. The red bar is it charging. Burn clear with {evade}, then resume. A burn dodges everything for 1.8 seconds, but your guns lose their charge.',
      spot: ['[data-act="evade"]:not(:disabled)', '[data-act="pause"]'],
      allow: ['pause', 'evade'],
      nudge: 'Resume, then use Evasive burn.',
      begin: ({ battle: b }) => {
        const e = b!.enemies[0]
        Object.assign(e, { gun: 20, volleys: 2, next: 2, timer: lockTime - 0.05, rearm: 0 })
        b!.broadside = false
        b!.thrust = 0
        b!.power = [4, 1, 1]
        b!.burn = 0
        b!.deck.damage[2].kind = ''
        b!.paused = true
      },
      done: ({ battle: b }) => dodged(b!),
      missed: ({ battle: b }) => b!.enemies[0].volleys !== 2 && !dodged(b!),
      again: 'That one hurt. Again. Burn while the red bar’s still filling.',
      hold: { seconds: 2.2, note: 'Heavy salvo went wide. That’s how it’s done.' },
    },
    {
      title: 'Put the fire out',
      text: 'You won’t dodge them all. Say the next one gets through. A fire in Gunnery halves your rate of fire and eats your hull while it burns. Open Damage control with {damage}, pick a team, then click Gunnery.',
      spot: ['.compartments [data-act="post:0"]', '[data-act="damage"]'],
      allow: ['damage', 'team', 'post'],
      nudge: 'Open Damage control and send a team to Gunnery.',
      begin: ({ battle: b }) => {
        b!.enemies[0].timer = 1e6
        b!.paused = true
        b!.deck.teams = [1, 2]
        Object.assign(b!.deck.damage[0], { kind: 'Fire', remaining: 4 })
      },
      done: ({ battle: b }) => b!.deck.teams.includes(0),
    },
    {
      title: 'They need a minute',
      text: 'Repairs only happen while the clock runs. Go back to the battle, then resume and give them a few seconds.',
      spot: ['.damage .primary', '[data-act="pause"]'],
      allow: ['damage', 'pause'],
      nudge: 'Return to the battle and resume.',
      done: ({ battle: b, menu }) => !menu && !b!.deck.damage[0].kind,
    },
    {
      title: 'Show them your side',
      text: 'Turn broadside and every gun bears, for 6 more damage a volley, and they have to shoot at your belt armour. You also can’t dodge or fire torpedoes until you turn back. It’s for slugging it out. Turn her.',
      spot: ['[data-act="turn"]'],
      allow: ['turn'],
      nudge: 'Press Turn broadside.',
      begin: ({ battle: b }) => {
        b!.paused = true
        b!.broadside = false
      },
      done: ({ battle: b }) => b!.broadside,
    },
    {
      title: 'Choose your distance',
      text: 'Close range makes every gun hit harder. Theirs too, and you’re easier to hit. Long range buys time for your shield. Engines decide how fast you get there. Order Close.',
      spot: ['[data-act="helm:2"]'],
      allow: ['helm'],
      nudge: 'Press Close under Range.',
      done: ({ battle: b }) => b!.helm === 2,
    },
    {
      title: 'Or take it home',
      text: 'A big ship comes apart in pieces. Armour first, then her back. Once the armour’s off, a shuttle can cut in. A dead ship is scrap. A live one is yours. Press Prepare boarding, or {boarding}, and the guns will go for its shields, then its weapons, and do the hull half the damage.',
      spot: ['[data-act="boarding"]'],
      allow: ['boarding'],
      nudge: 'Press Prepare boarding.',
      done: ({ battle: b }) => b!.disable,
    },
    {
      title: 'Wait for the window',
      text: 'Resume. The clock stops by itself when it has no guns and no shield left. Then you send three people across in a shuttle.',
      spot: ['[data-act="pause"]'],
      allow: ['pause', 'torpedo', 'turn'],
      nudge: 'Resume and let the guns work.',
      begin: ({ battle: b }) => {
        const e = b!.enemies[0]
        e.generator = Math.min(e.generator, 8)
        e.gun = Math.min(e.gun, 8)
        b!.charge = 0.7
      },
      done: ({ battle: b }) => canBoard(b!),
    },
  ],
}
export const endings: Record<Drill, string> = {
  squad: 'That’s the whole trade. High ground adds 12 to your aim. A Ranger who goes down comes back in a few days, if you win. Kill the one with the star first, or shut them up. And when the panel says inbound, more are coming in through the pink markers. Stand on one and they have to wait.',
  ship: 'From here you’d launch the shuttle and fight for the bridge on foot. Captured ships join your fleet. Watch for the red bar, and pause before you need to. Batteries at four run hot out there, and hot guns catch fire. Ease off before the heat does it for you.',
}
// Shots that would miss the point of the step. Flanking has to be from a flank.
export function permitted(lesson: Lesson, id: string, s: State) {
  if (/^(view|rotate|zoom|resetView|cinema|retreat|resume|leave|skip)(:|$)/.test(id)) return true
  if (!lesson.allow?.some((a) => id === a || id.startsWith(a + ':'))) return false
  const t = s.tactical
  if (t && id.startsWith('shoot') && lesson.allow.includes('move')) return flanked(t, active(t).pos, t.units[Number(id.split(':')[1])]?.pos)
  return true
}
// The dice behave themselves in here: your shots land and theirs are honest.
export const steadyHand = () => 0
export const evenOdds = () => 0.55
