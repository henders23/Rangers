import type { Battle } from './battle.ts'
import { allyHull } from './fleet.ts'
import type { Campaign, Mission } from './campaign.ts'
import { commend, officers } from './command.ts'
import { apply, friends, type Effect } from './conduct.ts'
import type { Tactical } from './tactics.ts'

// Before the jobs that matter the officers get round the table. Each of them wants
// to do it their way, and you're the one who has to pick.
export type ShipPlan = {
  // Share of every enemy hull, or only the leader's, gone before the first shot.
  maul?: number
  first?: number
  drain?: number
  ally?: number
  ammo?: number
  // Seconds before the other side's guns come round.
  stall?: number
  shield?: number
  supply?: number
}
export type SquadPlan = { late?: number; hp?: number; aim?: number; kits?: number; drop?: number; nerve?: number }
export type Proposal = {
  dept: number
  title: string
  // One for each of the two people who could be sitting there.
  lines: [string, string]
  cost?: Effect & { crew?: number }
  ship?: ShipPlan
  squad?: SquadPlan
  // Who doesn't like it, and says so.
  against?: [dept: number, line: string]
  after: string
}
export type Council = { heading: string; text: string; chair: [string, string]; plans: Proposal[] }
const E = 0, M = 1, W = 2, S = 3, F = 4

export const councils: Record<string, Council> = {
  gate: {
    heading: 'How do you get past a Warden?',
    text: 'There’s one table on the ship that’s bolted down, and this is it. The gate’s on the plot in amber with two red marks in front of it. Four thousand people are on the far side, and the air figures are pinned up by the door so that nobody has to ask.',
    chair: ['The kettle’s on. Nobody leaves until we’ve got a plan or it boils dry.', 'I’ll take the other side of whatever we agree. Somebody should.'],
    plans: [
      { dept: W, title: 'Hit the Warden before it wakes',
        lines: ['Every tube we’ve got, from outside its range. We’ll be light on torpedoes afterwards.', 'We throw everything at the big one while it’s still yawning. Then we see what’s left.'],
        ship: { first: 0.25, ammo: -1 }, against: [M, 'It’s got a crew deck. I’m only saying that there’s a crew deck.'],
        after: 'The tubes are loaded by midnight. The gunners write things on them. You don’t read them all.' },
      { dept: S, title: 'Sing it their own code',
        lines: ['Their shields talk to each other. I can make them argue.', 'I’ve got last week’s handshake off that relay. It’ll knock their shields down for a minute, and I’d like to be home by ten.'],
        ship: { drain: 2 }, against: [W, 'And when it doesn’t work, I’ll be the one shooting at a shield.'],
        after: 'The science deck hums all night. By morning, half the crew’s humming it too.' },
      { dept: E, title: 'Strip the cabins for armour',
        lines: ['I’ll take the bunks, the doors and the captain’s bath. She’ll hold. You’ll hate it.', 'There’s nine tonnes of comfort on this ship. I can weld it to the front.'],
        ship: { shield: 1, supply: 1 }, cost: { morale: -8 }, against: [F, 'They’re sleeping four to a cabin already.'],
        after: 'You sleep on the floor of your cabin. There isn’t a door. People say good morning as they go past.' },
      { dept: F, title: 'Buy the cruiser’s captain',
        lines: ['She doesn’t want to be here. Three hundred credits, and she’ll take her time getting started.', 'I went to school with the cruiser’s captain. She’s for sale. She always was.'],
        ship: { stall: 6 }, cost: { credits: -300, standing: [1, -1] }, against: [S, 'The Accord audits everything. They will know by Thursday.'],
        after: 'The money goes over in a tin of biscuits. You get the tin back, empty, with a note that says what time she’ll be ready.' },
    ],
  },
  toll: {
    heading: 'The front door, or the other one?',
    text: 'There’s a plan of the toll house on the table, drawn from memory by a man who was fined there once. It’s got two transmitters, one flight of stairs and a kettle. He was very sure about the kettle.',
    chair: ['Four Rangers, thirty guards, one kettle. Go on, then. Who’s first?', 'It’s a building full of people on contract. Has anyone thought of just reading the contract?'],
    plans: [
      { dept: E, title: 'Go in with the heating engineers',
        lines: ['Their boiler’s forty years old. If it goes tonight, their second shift will be stood outside in the snow.', 'I know their boiler. We dated. I can have it off for an hour.'],
        squad: { late: 2, aim: 5 }, against: [W, 'So we’re relying on the boiler.'],
        after: 'It’s set for nine tonight. The toll house will be cold by the time you land. Somebody’s left a note for the second shift to bring a coat.' },
      { dept: W, title: 'A sniper’s hour first',
        lines: ['Give me one hour and the far ridge. There’ll be one fewer when you go in.', 'I’ll thin them out. It’s kinder, if you think about it, and I haven’t.'],
        squad: { drop: 1 }, cost: { dread: 2 }, against: [M, 'They’re on eleven credits an hour, Captain. They’ve got a rota.'],
        after: 'It’s one shot. It carries a long way in the cold. The rota on the wall has a gap in it when you get there.' },
      { dept: M, title: 'Everyone gets the good stuff',
        lines: ['I’ve got nine doses of something they stopped making. They won’t feel much. Nor will I, after.', 'I can make them hard to kill until morning. In the morning they’ll wish that I hadn’t.'],
        squad: { hp: 3 }, cost: { morale: -4 }, against: [F, 'They stopped making it for a reason.'],
        after: 'They line up for it. Brack asks what’s in it. The surgeon tells him. He gets back in the line.' },
      { dept: S, title: 'Send them their own redundancy letters',
        lines: ['I have their letterhead. I can write in the voice. It is a very easy voice.', 'Half of them are on a week’s notice. They just haven’t been told. I could tell them.'],
        squad: { nerve: 0.25 }, cost: { mercy: 1 }, against: [W, 'You’re going to shoot at them with stationery.'],
        after: 'The letters go out at six. By eight there’s a queue at the payroll window, and it’s not moving.' },
    ],
  },
  auction: {
    heading: 'Eleven million people in the line of fire',
    text: 'The sale ship’s in the middle of the plot, with its guards round it and forty private yachts parked round the edge like a regatta. Everything you shoot at today has got somebody behind it.',
    chair: ['I want them stopped. I’d also like to be able to look at myself. In that order, if it comes to it.', 'There are forty buyers out there. Each one has a yacht, and a lawyer, and a wife who doesn’t know.'],
    plans: [
      { dept: F, title: 'Turn the Patrol frigate',
        lines: ['Her captain’s got a pension and a daughter in the service. I’ll have a word. It’ll be a short word.', 'She’s Patrol, on a private job. I’ll read her own oath to her. Slowly.'],
        ship: { first: 0.18 }, cost: { standing: [0, -1] }, against: [W, 'If she’s turned, she’s turned. If she hasn’t, she knows we’re coming.'],
        after: 'She doesn’t change sides. She does send half her gun crews on shore leave, on the morning of a battle.' },
      { dept: S, title: 'Bid',
        lines: ['I have opened an account. I am currently the highest bidder on lots three to six.', 'We’ll keep them busy. I’ve told them that I’m a widow with a mine.'],
        ship: { stall: 7 }, cost: { credits: -200 }, against: [E, 'What happens if we win?'],
        after: 'You win a lot. It’s nine hundred thousand bookkeepers. They’re delighted, and they want to know where to sit.' },
      { dept: W, title: 'Hide behind the buyers',
        lines: ['Come in through the yachts. They won’t shoot at the customers. We’ll get the first two salvos free.', 'They won’t fire through money. So we stand behind the money.'],
        ship: { maul: 0.16 }, cost: { dread: 3 }, against: [M, 'And if they do fire?'],
        after: 'The guest list goes up on the plot, with a yacht on every line. Somebody’s ringed the one with the most windows. You’ll be waving at them on the way in.' },
      { dept: E, title: 'Run the guns off the hot line',
        lines: ['I can give you one more bar on the reactor. Don’t ask me which safety I took off.', 'There’s another unit in her. I’ve found it. It was holding the back on.'],
        ship: { supply: 1 }, cost: { hull: -8 }, against: [S, 'It was a load-bearing safety.'],
        after: 'They try it at the dock. The lights go up all over the ship. Then they go a bit further up than that. The chief says it’s fine.' },
    ],
  },
  ledger: {
    heading: 'One actuary, slightly hunted',
    text: 'The counting house has nine floors, no windows and a machine at every door that knows its times tables. Wren Adair’s in there with a week’s worth of sandwiches. The auditors have been in since four.',
    chair: ['We’re rescuing the one who did the sum. If anyone’s got a problem with that, have it now.', 'Has anybody asked whether they want rescuing?'],
    plans: [
      { dept: S, title: 'Give the auditors a sum',
        lines: ['I have a sum with no answer. They will find it very hard to leave.', 'I’ll put a rounding error in the fourth-floor accounts. They’ll be there till Sunday.'],
        squad: { late: 1 }, against: [W, 'Or we could shoot them.'],
        after: 'It’s eleven credits and forty. By nine o’clock, six auditors are standing round one desk.' },
      { dept: M, title: 'Take the crash team along',
        lines: ['Adair’s got a heart. I’ve seen the file. I’ll send two medics and all the kit, and I want both back.', 'Take more bandage than you want. You always come back wanting it.'],
        squad: { kits: 1, hp: 1 }, cost: { crew: -1 }, against: [F, 'They’re not trained for a building.'],
        after: 'Two medics volunteer. They pack one bag between them. One of them asks if the building’s got a lift, and nobody knows.' },
      { dept: W, title: 'Armour-piercing, and no arguing',
        lines: ['It goes through a machine, and the wall, and what’s behind the wall. Mind what’s behind the wall.', 'I’ve been saving these for a machine. It hurts me to give them to you. Not much.'],
        squad: { aim: 10 }, cost: { credits: -250 }, against: [E, 'Those walls are holding the building up.'],
        after: 'Each round’s in its own little box. Sira counts hers twice, and then she counts yours.' },
    ],
  },
  ninth: {
    heading: 'What are you going to do to him?',
    text: 'The door’s shut. That’s the first time anyone can remember. The charter’s on the table, open. The page has four lines on it and there’s a ring on it from a mug, so somebody’s been here before you.',
    chair: ['We’re not going to arrest him. I’d like one of you to say that out loud before we go, so it isn’t only me.', 'I’ll say it, since nobody else will. We could still not.'],
    plans: [
      { dept: W, title: 'No warning at all',
        lines: ['Dark, quiet, and close enough to read her name. Then everything.', 'We don’t hail. We don’t light up. The first he knows of it is his soup moving.'],
        ship: { maul: 0.14 }, cost: { dread: 2 }, against: [M, 'There’s a cook aboard. There’s always a cook.'],
        after: 'Nobody says anything on the way out. The gun crews are cleaning things that are already clean.' },
      { dept: S, title: 'Give him the wrong day',
        lines: ['He trusts his diary. I have been in his diary.', 'I’ve moved us to Wednesday. As far as his staff know, you’re a dentist.'],
        ship: { stall: 5 }, squad: { late: 1 }, against: [F, 'He’ll have a second diary. That kind always does.'],
        after: 'He’s got a second diary. It’s got the dentist in it too.' },
      { dept: M, title: 'Leave the bodyguards a way out',
        lines: ['They’re paid to stand in front of him. Give them one good reason not to.', 'I’ve written to their families. They’ll have had the letters by now.'],
        squad: { nerve: 0.2 }, cost: { mercy: 2, credits: -200 }, against: [W, 'You’ve told them that we’re coming.'],
        after: 'One of the bodyguards has rung in sick. The others have been seen reading.' },
      { dept: E, title: 'Cut his launch’s fuel line',
        lines: ['There’s a yard hand on that yacht who owes me. His launch’ll cough a bit before it catches.', 'I’ve a cousin in his engine room. Well. I’ve a cousin that is his engine room.'],
        ship: { drain: 1 }, squad: { hp: 1 }, against: [S, 'Your cousin will be blamed.'],
        after: 'It’s done by dinner. The yard hand wants a berth on Kestrel 9, and he’s already packed.' },
    ],
  },
  muster: {
    heading: 'What are you going to do with whoever turns up?',
    text: 'The plot’s covered in little lights, or it isn’t. That depends on what you’ve been doing for the last twelve jobs. The Concession’s fleet is the red line at the edge, and it’s in very good order.',
    chair: ['Tugs, ferries and a dredger. I’ve commanded worse. I’ve commanded worse from this chair.', 'They came because they like us. That’s a terrible reason to put anyone in a battle.'],
    plans: [
      { dept: F, title: 'Put the civilians behind you',
        lines: ['We go in front. All the way in front. They can throw things over our heads.', 'If they’re behind us, they’ll live. If they live, they’ll come next time.'],
        ship: { ally: 1 }, cost: { mercy: 2, hull: -12 }, against: [W, 'We’re the biggest target in the system, and we’re volunteering.'],
        after: 'You give out the places. One of the ferry skippers wants to be further forward. You tell her no. She says her radio’s breaking up.' },
      { dept: W, title: 'Put the civilians in front',
        lines: ['They’ve got four hundred rounds of their own to soak up. I’m not proud of it. It’ll work.', 'Let the little ones go first. The big guns will be busy with them.'],
        ship: { stall: 8, first: 0.12 }, cost: { dread: 4, morale: -6 }, against: [M, 'I’m not patching anyone up for that. I want it in the log.'],
        after: 'You read out the order of battle, and who’s at the front of it. There’s a pause on the channel, and then somebody says, “Right you are, Captain.”' },
      { dept: E, title: 'Hand out the spare plate',
        lines: ['We’ve got deck plate, chain and a week’s welding rod. Give me the night and I’ll make you some warships.', 'You can’t make a warship out of a dredger. You can make it very hard to look at, though.'],
        ship: { shield: 1, maul: 0.06 }, cost: { credits: -350 }, against: [S, 'One of them has asked for flames down the side.'],
        after: 'They all want flames down the side. By four in the morning you’re holding the brush.' },
      { dept: S, title: 'Send their fleet its final pay slip',
        lines: ['Their wages ended when their employer did. I have done the sum for each of them.', 'I’ve shown them the bank balance. Theirs, and the company’s. It’s a short letter.'],
        ship: { drain: 2 }, against: [F, 'It’ll slow them down. It won’t stop them. They signed.'],
        after: 'It goes out at midnight, one each. Nobody turns back. But the red line isn’t in such good order any more.' },
    ],
  },
  dawn: {
    heading: 'The last one',
    text: 'All of them are here early. Nobody’s sitting in anybody else’s chair. There’s cake, and there’s an odd number of slices. The plot’s showing Far Beacon, two guard ships that have never lost here, and twelve small lights a long way behind them.',
    chair: ['I’ve served with worse. I’ve served with better, too, but they were dull. What’s the plan?', 'For once I haven’t got an objection. I’ve looked. It’s very annoying.'],
    plans: [
      { dept: S, title: 'Let the twelve do the talking',
        lines: ['They have been sat next to those ships all night. They would like to help.', 'I’ve asked the first shift. It’s been one night for them, and those two have been parked outside for all of it. They know where it hurts.'],
        ship: { drain: 2, stall: 3 }, against: [M, 'They’re very tired. Be quick.'],
        after: 'Twelve voices come up on the gunnery channel, one after another, very polite, and tell you where you’ll want to aim.' },
      { dept: E, title: 'Everything. Now. All of it',
        lines: ['I’m not saving anything for after. There’s no after on my worksheet.', 'I’ve wired myself in. It’s fine. I was mostly spares.'],
        ship: { supply: 1, shield: 1 }, cost: { hull: -10 }, against: [F, 'I’d like there to be an after.'],
        after: 'Every breaker on the ship’s held shut with a spoon. The galley wants them back.' },
      { dept: W, title: 'Ram the first one',
        lines: ['Not all the way. Just enough. I’ve done the angles.', 'I’ve waited my whole life to say this. Ram it.'],
        ship: { first: 0.28 }, cost: { hull: -22, crew: -4 }, against: [E, 'I’ve just painted that.'],
        after: 'They bolt the anchor to the bow. Somebody paints a face on it. The crew’s told to hold on to something, and most of them pick each other.' },
      { dept: M, title: 'Tell the crew they can go',
        lines: ['Offer them the boats. All of them. The ones who stay will fight like nothing you’ve seen.', 'My people do this before a battle. You open the door. You see who shuts it.'],
        ship: { ammo: 2, stall: 2 }, cost: { crew: -6, morale: 15, mercy: 1 }, against: [W, 'I need those people on the guns.'],
        after: 'Six of them take the boats. A seventh goes with them, comes back for his hat, and stays.' },
    ],
  },
}
// Key is the mission. The value is whose plan it was, or -1 for nobody's.
export type Plans = Record<string, number>
export function validPlans(p: Plans) {
  return !!p && typeof p === 'object' && !Array.isArray(p) && Object.entries(p).every(([id, dept]) =>
    Object.hasOwn(councils, id) && (dept === -1 || councils[id].plans.some((o) => o.dept === dept)))
}
export const councilDue = (g: Campaign, m: Mission) => Object.hasOwn(councils, m.id) && !(m.id in g.plans)
// The same table, when the plot's got one light on it.
export function agenda(g: Campaign, m: Mission): Council {
  const c = councils[m.id]
  if (m.id !== 'muster' || friends(g).length) return c
  const alone: Record<number, Partial<Proposal>> = {
    [F]: { title: 'Put the tug behind you', lines: ['We go in front, and she stays where I can see her.', 'If she’s behind us, she’ll live. I’d like one person to be glad they came.'],
      after: 'You move up. The tug comes up on your left, where you told her not to be. Her skipper says the radio’s broken.' },
    [W]: { title: 'Send the tug out first', lines: ['She’s the only one who came. I’m not proud of it. It’ll work.', 'Let the little one go first. The big guns will be busy with her.'],
      after: 'You give the order. There’s a pause on the channel, and then somebody says, “Right you are, Captain,” and out she goes.' },
    [E]: { lines: ['We’ve got deck plate, chain and a week’s welding rod. It’ll all go on us. There’s nobody else to put it on.', 'One tug. I can plate one tug and have most of it left for us.'],
      against: [S, 'The tug has asked for flames down the side.'], after: 'The tug wants flames down the side. By four in the morning you’re holding the brush.' },
  }
  return { ...c,
    text: 'There’s one light on the plot. Somebody’s cleaned the glass, in case. The Concession’s fleet is the red line at the edge, and it’s in very good order.',
    chair: ['One tug. I’ve counted twice. I’d like to talk about why it’s one.', 'She came because nobody told her that the others weren’t. Somebody should.'],
    plans: c.plans.map((p) => ({ ...p, ...alone[p.dept] })) }
}
export const chosen = (g: Campaign, m: Mission) => (councils[m.id] ? agenda(g, m).plans : []).find((p) => p.dept === g.plans[m.id])
export function affordable(g: Campaign, p: Proposal) {
  return g.credits + (p.cost?.credits ?? 0) >= 0 && g.hull + (p.cost?.hull ?? 0) >= 1 && g.command.crew + (p.cost?.crew ?? 0) >= 30
}
// Your own way costs nothing, and gets you nothing.
export function decide(g: Campaign, m: Mission, dept: number) {
  if (!councilDue(g, m)) return
  if (dept === -1) {
    g.plans[m.id] = -1
    return
  }
  const plan = agenda(g, m).plans.find((p) => p.dept === dept), id = g.command.heads[dept]
  if (!plan || id < 0 || !affordable(g, plan)) return
  g.plans[m.id] = dept
  if (plan.cost) apply(g, plan.cost)
  if (plan.cost?.crew) {
    g.command.crew += plan.cost.crew
    g.command.casualties -= plan.cost.crew
  }
  g.log.unshift('Day ' + g.day + '  /  Council · ' + m.title + '. ' + officers[id].name + '’s plan: ' + plan.title + '.')
  return plan
}
// It worked, so whoever thought of it gets the credit. It didn't, so everybody back to the table.
export function afterPlan(g: Campaign, m: Mission, win: boolean) {
  const plan = chosen(g, m)
  if (!win) {
    delete g.plans[m.id]
    return plan ? plan.title + ' didn’t work. The table’s free when you are.' : ''
  }
  return plan ? commend(g, plan.dept, 3) : ''
}
export function planShip(g: Campaign, m: Mission, b: Battle) {
  const p = chosen(g, m)?.ship
  if (!p) return
  b.enemies.forEach((e, i) => {
    e.hp = Math.max(1, Math.round(e.hp * (1 - (p.maul ?? 0) - (i ? 0 : p.first ?? 0))))
    e.shield = Math.max(0, e.shield - (p.drain ?? 0))
    e.timer += p.stall ?? 0
    e.load = e.timer
  })
  for (let i = 0; i < (p.ally ?? 0); i++) b.allies.push(allyHull)
  b.ammo = Math.max(0, b.ammo + (p.ammo ?? 0))
  b.shield += p.shield ?? 0
  b.cap += p.shield ?? 0
  b.supply += p.supply ?? 0
}
export function planSquad(g: Campaign, m: Mission, t: Tactical) {
  const p = chosen(g, m)?.squad
  if (!p) return
  if (p.late) {
    if (t.extraction && !t.raid) t.grace += p.late
    else if (t.wave) t.wave += p.late
  }
  if (p.nerve) t.nerve = Math.min(0.9, t.nerve + p.nerve)
  for (let n = p.drop ?? 0; n > 0; n--) {
    // Never the one with the gold star, and never one who hasn't turned up yet.
    const at = t.units.findLastIndex((u) => u.hostile && u.hp > 0 && !u.leader && !u.inbound)
    if (at >= 0) t.units.splice(at, 1)
  }
  if (p.kits) t.meds += p.kits
  for (const u of t.units)
    if (!u.hostile) {
      u.max += p.hp ?? 0
      u.hp += p.hp ?? 0
      u.accuracy += p.aim ?? 0
    }
}
const pct = (n: number) => Math.round(n * 100) + '%'
export function gains(p: Proposal): string[] {
  const s = p.ship ?? {}, q = p.squad ?? {}
  return [
    s.first && 'Lead ship starts −' + pct(s.first) + ' hull',
    s.maul && 'Every enemy starts −' + pct(s.maul) + ' hull',
    s.drain && 'Enemy shields −' + s.drain,
    s.stall && 'Enemy guns ' + s.stall + 's late',
    s.ally && '+' + s.ally + ' allied ship',
    s.shield && '+' + s.shield + ' shield',
    s.supply && '+' + s.supply + ' reactor power',
    s.ammo && s.ammo > 0 && '+' + s.ammo + ' torpedoes',
    q.late && 'Their reinforcements ' + (q.late > 1 ? q.late + ' rounds' : 'a round') + ' late',
    q.drop && 'One fewer guard',
    q.hp && 'Rangers +' + q.hp + ' HP',
    q.aim && 'Rangers +' + q.aim + ' aim',
    q.kits && '+' + q.kits + ' field dressing',
    q.nerve && 'They give up sooner',
  ].filter((x): x is string => !!x)
}
const sides = ['Patrol', 'Veyri', 'Choir']
export function costs(p: Proposal): string[] {
  const c = p.cost ?? {}, less = (n: number | undefined, unit: string) => (n && n < 0 ? '−' + -n + ' ' + unit : '')
  return [
    p.ship?.ammo && p.ship.ammo < 0 ? '−' + -p.ship.ammo + ' torpedo' : '',
    less(c.credits, 'CR'), less(c.hull, 'hull'), less(c.crew, 'crew'), less(c.morale, 'morale'),
    c.standing && c.standing[1] < 0 ? sides[c.standing[0]] + ' standing −' + -c.standing[1] : '',
    c.dread ? 'Page nine +' + c.dread : '',
  ].filter(Boolean)
}
// And what it gives you for having been decent about it.
export const goodwill = (p: Proposal) => [p.cost?.mercy ? 'Page one +' + p.cost.mercy : '', (p.cost?.morale ?? 0) > 0 ? '+' + p.cost!.morale + ' morale' : ''].filter(Boolean)
