import { aim, canBoard, engage, type Battle } from './battle.ts'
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
  // What Brack says about it.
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
  e.hp = e.max = 24
  e.rally = false
  b.allies = []
  quiet(b)
  b.event = 'Drill range clear.'
  return b
}
// Nobody dies on the range. Hulls are topped up before they can break.
export function keepAlive(b: Battle) {
  if (b.hp < 8) b.hp = 8
  const e = b.enemies[0]
  if (e.hp && e.hp < 9) e.hp = 9
}
// It holds fire until the lesson about being shot at.
function quiet(b: Battle) {
  Object.assign(b.enemies[0], { timer: 1e6, load: 1e6, big: false, volleys: 0, next: 1e6 })
}
function loading(b: Battle, seconds: number) {
  Object.assign(b.enemies[0], { timer: seconds, load: seconds + 1, big: true, to: 'p', room: 0 })
  Object.assign(b.enemies[0].rooms[0], { hp: 3, out: false, mend: 0 })
  b.paused = true
}

const at = (row: number, column: number) => row * 16 + column
export function squadDrill() {
  // The drill needs a medic to teach with.
  const t = simulation('human', false, { ...newGame().roster, slots: [0, 1, 2] })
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
      text: 'Blue tiles are in reach. A shield means there’s cover next to it, and cover takes 25% off their aim. Move Brack onto a shield.',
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
      text: 'Good. Now Hask, the best shot you have. Click the name in the squad list, or press {second}.',
      spot: ['.orders [data-act="select:1"]'],
      allow: ['select:1'],
      nudge: 'Select Hask first.',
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
      text: 'Now they’re the one in cover. Cover only works from the front. Tiles marked with a ↗ arrow see past it. Move Brack to one, then shoot.',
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
      text: 'Hask is hurt. Teller is your medic, and a patch gives the worst-off person 5 HP back. It’s one patch a round, and only a few charges a trip. Press Patch up.',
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
      text: 'Overwatch spends what you have left. The first of them to move where Hask can see gets shot for it. Press Overwatch, or {watch}.',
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
      title: 'Your ship, their ship',
      text: 'That’s us on the left with the roof off, and that’s the target on the right. Green blocks are hull. When they’re gone, so are we. Blue is shields. Each one stops one point of damage, and they grow back. The hull doesn’t.',
      spot: ['.vitals.mine'],
      allow: [],
    },
    {
      title: 'Pick a room',
      text: 'You don’t shoot at a ship. You shoot at a room in it. Break her shields and she can’t stop anything. Break her guns and she can’t shoot. Break her engines and she burns. Click her Shields.',
      spot: ['.deck.theirs [data-act="hitRoom:1"]'],
      allow: ['hitRoom', 'arm'],
      nudge: 'Click the room marked Shields on her ship.',
      begin: ({ battle: b }) => {
        aim(b!, 2)
        b!.paused = true
      },
      done: ({ battle: b }) => b!.weapons.every((w) => w.room === 1),
    },
    {
      title: 'Start the clock',
      text: 'Your guns fire by themselves every time their bar fills. You can stop the clock whenever you like, give orders, and take as long as you want over it. Good captains stop it a lot. Press Start, or {pause}.',
      spot: ['.acts [data-act="pause"]'],
      allow: ['pause'],
      nudge: 'Press Start.',
      done: ({ battle: b }) => !b!.paused,
    },
    {
      title: 'Do the sum',
      text: 'She has two shields. The first two points of damage stop there. The next one gets in, takes a block off her hull and breaks the room. Watch it happen.',
      spot: ['.vitals.theirs'],
      allow: ['pause'],
      nudge: 'Wait for the guns to get through.',
      begin: ({ battle: b }) => {
        b!.paused = false
        b!.weapons[0].charge = 0.6
        b!.weapons[1].charge = 0.75
      },
      done: ({ battle: b }) => b!.enemies[0].hp < b!.enemies[0].max,
    },
    {
      title: 'Use the spare power',
      text: 'The reactor’s got one unit going begging. Guns charge faster with more. So do shields. Engines give you lucky dodges and quicker thrusters. Press the plus under Guns.',
      spot: ['.reactor [data-act="plus:0"]:not(:disabled)'],
      allow: ['plus:0', 'reactor:0'],
      nudge: 'Give the spare unit to Guns.',
      begin: ({ battle: b }) => {
        b!.power = [2, 2, 1]
        b!.paused = true
      },
      done: ({ battle: b }) => b!.power[0] >= 3,
    },
    {
      title: 'Torpedoes don’t do sums',
      text: 'A torpedo goes straight through shields and never misses. You’ve got a few, and they’re slow to load. Click the torpedo card or press {torpedo}, then click one of her rooms.',
      spot: ['.deck.theirs.picking .room', '.weapon.tube'],
      allow: ['arm:2', 'torpedo', 'hitRoom', 'pause'],
      nudge: 'Pick up the torpedo, then click a room.',
      begin: ({ battle: b }) => {
        b!.cooldown = 0
        b!.enemies[0].shield = 2
        mark = b!.ammo
      },
      done: ({ battle: b }) => b!.ammo < mark,
    },
    {
      title: 'The one that kills captains',
      text: 'She’s loading a heavy salvo. The red box tells you when it lands, which room it hits, and what it’ll cost. The striped blocks on your hull are the ones you’re about to lose. It won’t miss by luck. Press Dodge, or {evade}.',
      spot: ['.acts [data-act="evade"]:not(:disabled)', '.acts [data-act="pause"]'],
      allow: ['pause', 'evade'],
      nudge: 'Press Dodge the salvo.',
      begin: ({ battle: b }) => {
        loading(b!, 6)
        b!.thrust = 0
        b!.dodging = false
      },
      done: ({ battle: b }) => b!.dodging,
      missed: ({ battle: b }) => !b!.enemies[0].big && !b!.dodging,
      again: 'That one hurt. Again. Press Dodge before the clock runs out.',
    },
    {
      title: 'And it goes wide',
      text: 'Start the clock again and let it come. The thrusters need to recharge afterwards, so you won’t dodge every one. More power to Engines makes it quicker.',
      spot: ['.acts [data-act="pause"]'],
      allow: ['pause'],
      nudge: 'Press Resume.',
      begin: ({ battle: b }) => {
        const e = b!.enemies[0]
        if (e.big) e.timer = Math.min(e.timer, 3)
        b!.paused = true
      },
      done: ({ battle: b }) => !b!.enemies[0].big,
      hold: { seconds: 1.8, note: 'Heavy salvo went wide. That’s how it’s done.' },
    },
    {
      title: 'Or stop it at the source',
      text: 'She’s loading another, and the thrusters are flat. But a salvo has to come out of a gun. Put a torpedo into her Guns before it’s ready.',
      spot: ['.deck.theirs.picking [data-act="hitRoom:0"]', '.weapon.tube'],
      allow: ['arm:2', 'torpedo', 'hitRoom:0', 'pause'],
      nudge: 'Pick up the torpedo, then click her Guns.',
      begin: ({ battle: b }) => {
        loading(b!, 9)
        const guns = b!.enemies[0].rooms[0]
        Object.assign(guns, { hp: b!.kit.torpedo, out: false, mend: 0 })
        b!.thrust = 26
        b!.dodging = false
        b!.cooldown = 0
        b!.ammo = Math.max(b!.ammo, 2)
      },
      done: ({ battle: b }) => b!.enemies[0].rooms[0].out,
      missed: ({ battle: b }) => !b!.enemies[0].big && !b!.enemies[0].rooms[0].out,
      again: 'Too late, that one got here. Again. Torpedo first, then her Guns.',
      hold: { seconds: 2, note: 'No guns, no salvo. They’ll mend them and weld the door, so go for her Engines next. She’ll burn.' },
    },
    {
      title: 'Put the fire out',
      text: 'They won’t all miss. Say that one hit your guns. A damaged room runs at half speed. A burning one stops, and eats a block of hull every few seconds. You’ve got two repair crews. Click your Guns to send one.',
      spot: ['.deck.mine [data-act="room:0"]'],
      allow: ['room', 'damage'],
      nudge: 'Click the burning room on your own ship.',
      begin: ({ battle: b }) => {
        quiet(b!)
        b!.paused = true
        b!.deck.teams = [1, 2]
        Object.assign(b!.deck.damage[0], { kind: 'Fire', remaining: 5 })
      },
      done: ({ battle: b }) => b!.deck.teams.includes(0),
    },
    {
      title: 'They need a minute',
      text: 'Crews only work while the clock’s running. Resume, and give them a few seconds. If two rooms go at once, {damage} sends both crews to the worst of it.',
      spot: ['.acts [data-act="pause"]'],
      allow: ['pause', 'damage'],
      nudge: 'Resume, and let them work.',
      done: ({ battle: b }) => !b!.deck.damage[0].kind,
    },
    {
      title: 'Or take her home',
      text: 'A dead ship is scrap. A live one’s yours. Press Take her alive, or {boarding}, and your guns will spare the hull and only break rooms.',
      spot: ['.acts [data-act="boarding"]'],
      allow: ['boarding'],
      nudge: 'Press Take her alive.',
      begin: ({ battle: b }) => {
        b!.paused = true
        const e = b!.enemies[0]
        // Holed already, with her guns off and her shields about to go.
        e.hp = Math.min(e.hp, Math.floor(e.max * 0.6))
        e.stage = Math.max(e.stage, 1)
        Object.assign(e.rooms[0], { hp: 0, out: true, mend: 0 })
        Object.assign(e.rooms[1], { hp: 1, out: false, mend: 0 })
        e.shield = 1
      },
      done: ({ battle: b }) => b!.disable,
    },
    {
      title: 'Wait for the window',
      text: 'Guns out, shields out, and a hole in her side. Then you can send three people across in a shuttle. She’s only got shields left, so aim there and resume. The clock stops by itself when she’s ready.',
      spot: ['.deck.theirs [data-act="hitRoom:1"]:not(.aimed)', '.acts [data-act="pause"]'],
      allow: ['pause', 'torpedo', 'arm', 'hitRoom'],
      nudge: 'Aim at her Shields, then resume.',
      begin: ({ battle: b }) => {
        aim(b!, 0)
        for (const w of b!.weapons) w.charge = Math.max(w.charge, 0.6)
      },
      done: ({ battle: b }) => canBoard(b!),
    },
  ],
}
export const endings: Record<Drill, string> = {
  squad: 'That’s the whole trade. High ground adds 12 to your aim. A Ranger who goes down comes back in a few days, if you win. Kill the one with the star first, or shut them up. And when the panel says inbound, more are coming in through the pink markers. Stand on one and they have to wait.',
  ship: 'From here you’d launch the shuttle and fight for the bridge on foot, and captured ships join your fleet. Out there they don’t come one at a time. The others show as cards down the side, and you click one to open her up. Watch for the red box. Stop the clock before you need to.',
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
