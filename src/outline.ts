import { fieldHeight, fieldWidth, fieldCells } from './battlefield.ts'
import type { Campaign } from './campaign.ts'
import { crowds } from './berth.ts'
import { atRelay } from './shout.ts'
import { orderGoal } from './order.ts'
import { brigGoal, minder } from './brig.ts'
import { atHall } from './drum.ts'
import { chasing } from './crane.ts'
import { deckPlan, type StoryPlan } from './operations.ts'
import { callFor } from './sidejobs.ts'
import { furnace, living, result, type Tactical } from './tactics.ts'
import { boldTitle, taskHelp, taskSteps } from './tasks.ts'
import { decks, land } from './tale.ts'

// The shape of a squad job: what there is to do, in order. The page before you go and the strip
// during the fight both read this, so the plan you're shown is the plan you're on.
export type Stage = { text: string; state: 'done' | 'now' | 'next' }

type Step = [text: string, done: boolean]
function steps(t: Tactical): Step[] {
  const plan = deckPlan(t), over = result(t) === 'won'
  if (t.slip) return [[t.slip.aboard.length || over ? 'Everybody in the lift' : plan?.goal ?? 'Get out', over]]
  if (t.brig) return [['Get to the cell desk', over || !['quiet', 'ask'].includes(t.brig.state)], ['Get ' + t.casualty, over || !!minder(t)?.hp], [minder(t)?.hp ? brigGoal(t) : 'Get back to the airlock', over]]
  if (t.order) return [['Get to Orrun', over || t.order.state !== 'quiet'], [t.order.state === 'quiet' ? 'Settle it' : orderGoal(t), over]]
  if (t.task) return taskSteps(t, over)
  if (chasing(t)) return [[plan?.goal ?? 'Catch Crane', over]]
  if (t.holding) return [['Hold the room', over]]
  if (t.raid === 'hunt') return [[plan?.goal ?? (t.plan === 'ninth' ? 'Reach Tolliver' : 'Kill the Captain'), over]]
  if (t.extraction) {
    const got = t.carrier >= 0 || over
    return [
      // Some decks have a lock on it first. Once it's off there's no telling there ever was one.
      ...(t.recorder >= 0 ? [['Cut the power', false] as Step] : []),
      [plan?.goal ?? (plan?.fetch ? 'Get ' + plan.fetch : 'Free the hostage'), got],
      [plan?.cell ? 'Get Brack to the ramp' : 'Back to ' + (plan?.home ?? 'the airlock'), over],
    ]
  }
  const both = t.fuse > 0 || over, goal = plan?.twice?.goal || 'Disable relay'
  const each = plan?.twice?.each, hold = plan?.twice?.hold ?? (plan?.next ? 'Hold on' : 'Stay alive')
  if (each) return [[each[0], both || t.recorder < 0], [each[1], both], [hold, over]]
  return [[goal + (both ? '' : t.recorder < 0 ? ' 2/2' : ' 1/2'), both], [hold, over]]
}
export function stages(t: Tactical): Stage[] {
  const next = deckPlan(t)?.next as StoryPlan | undefined
  const all: Step[] = [...steps(t), ...(next ? [[deckPlan({ plan: next })!.goal!, false] as Step] : [])]
  // Behind you, by the second deck.
  if (t.slip) all.unshift(['Break the glass', true])
  const at = all.findIndex(([, done]) => !done)
  return all.map(([text, done], i) => ({ text, state: done ? 'done' : i === at ? 'now' : 'next' }))
}
export const tracker = (t: Tactical) => {
  const all = stages(t)
  return all.length < 2 ? '' : `<ol class="stages">${all.map((s) => `<li class="${s.state}"${s.state === 'now' ? ' aria-current="step"' : s.state === 'done' ? ` aria-label="${s.text}, done"` : ''}>${s.text}</li>`).join('')}</ol>`
}

// What anybody could tell you before you went. Nobody can tell you who's standing where.
export function dangers(t: Tactical): string[] {
  const plan = deckPlan(t), late = t.units.filter((u) => u.inbound).length
  return [
    t.holding ? (t.rise > 3 ? 'Whoever goes down gets up again, ' + (t.rise > 4 ? 'five' : 'four') + ' at a time. Last' : 'Whoever goes down gets up again. Last') + ' until round ' + t.fuse + '.' : '',
    t.doorways ? 'The doors move when nobody’s looking at them. Leave somebody watching the way out.' : '',
    t.calls ? 'Voices call whoever’s on their own. ' + (t.holding ? 'Stay together, or brace.' : 'Each one you answer is one fewer body for the caretaker.') : '',
    t.hosts && !t.calls ? 'It’s not only in one of them. Break the guard it’s in and it moves to another, ' + (t.hosts > 1 ? 'twice' : 'once') + '.' : '',
    late && t.wave ? late + ' more turn up, from round ' + t.wave + '.' : '',
    t.limit ? (plan?.leaves ?? 'It’s over') + ' after round ' + t.limit + '.' : '',
    furnace(t) ? 'The furnace burns the stripes every round. They move.' : '',
    atHall(t) ? 'A shot on the beat can’t be heard. Between beats, everybody hears it.' : '',
    atHall(t) ? 'Stop the drum and the rest of the hall comes to see why. It takes them a while to come round.' : '',
    t.drift ? 'The gravity goes every other round.' : '',
    t.rupture ? t.rupture.heavy ? 'Pull the key and the west stairs come down a round later, with whoever’s on them.' : t.rupture.name + ' won’t hold for long.' : '',
    t.wagons ? 'Ice trains, on time, every turn. Ride one, or stay off the rails.' : '',
    atRelay(t) ? 'The first dial wakes everybody. Then the dish shouts every third turn and whoever isn’t braced or aboard goes over, theirs as well.' : '',
    t.freight ? 'The containers slide along when you end your turn. They hide you, until they don’t.' : '',
    t.task?.clock ? 'The first bolt wakes everybody up. They’ll come from three sides.' : '',
    t.lights ? 'Take the tape and the lights go, one stretch at a time. There’s a fuse box.' : '',
    t.air ? 'There’s no air in the market, so nobody hears a shot. Open the door and the rest of it goes, a stretch at a time.' : '',
    t.air ? 'Six people with no suits. Out in the open they only walk beside you.' : '',
    t.order ? 'Hask can walk in at the front. They think Hask’s one of them, all but two.' : '',
    t.order ? 'The rest of you go over the wall or through the back. If anybody’s seen, Orrun runs.' : '',
    t.brig ? 'They only see what’s in front of them. So do the cameras, and those turn when you end your turn.' : '',
    t.brig ? 'Come up behind a warder and you can use their own cuffs.' : '',
    t.brig ? 'The desk opens one cell, or all of them. All of them is louder.' : '',
    t.crossing && !t.task && !t.brig ? 'Twelve people want to be on the ship when it goes.' : '',
    t.field?.live.length ? 'The floor’s live. Break the generator and it’s only floor.' : '',
    t.side ? callFor(t.side.id).name + '. You’ve got until round ' + t.side.by + '.' : '',
    plan?.next ? 'There’s a second deck. You won’t be coming back this way.' : '',
  ].filter(Boolean)
}

const at = (p: number) => [p % fieldWidth, Math.floor(p / fieldWidth)]
// The deck from above, off the same record the fight's played on.
export function chart(t: Tactical) {
  const f = t.field!, weak = new Set([...(t.rupture?.cells ?? []), ...(furnace(t)?.hot ?? [])])
  const tile = (p: number, cls: string) => { const [x, y] = at(p); return `<rect class="${cls}" x="${x}" y="${y}" width="1" height="1"/>` }
  const pin = (p: number, cls: string, text: string) => { const [x, y] = at(p); return `<g class="pin ${cls}"><circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.62"/><text x="${x + 0.5}" y="${y + 0.52}">${text}</text></g>` }
  const goals = t.task?.spots.length ? t.task.spots : [t.objective, t.recorder].filter((p) => p >= 0 && !t.holding)
  const target = t.task?.kind === 'take' ? t.units.find((u) => u.leader)?.pos ?? -1 : -1
  // Pins carry the number of the step they belong to. A lock comes before what it's locking.
  const first = t.extraction && t.recorder >= 0
  return `<svg class="deckmap" viewBox="-0.15 -0.15 ${fieldWidth + 0.3} ${fieldHeight + 0.3}" role="img" aria-label="Plan of the deck">
    <defs><pattern id="hazard" width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="0.22" height="0.5"/></pattern></defs>
    ${fieldCells.map((p) => tile(p, f.gone.includes(p) ? 'shaft' : f.steps.includes(p) ? 'stairs' : f.top?.has(p) ? 'up top' : f.loft.has(p) ? 'up' : 'down')).join('')}
    ${fieldCells.filter((p) => weak.has(p)).map((p) => tile(p, 'hazard')).join('')}
    ${f.live.map((p) => tile(p, 'live')).join('')}
    ${fieldCells.filter((p) => t.walls.includes(p) && !f.doors.includes(p)).map((p) => tile(p, 'wall')).join('')}
    ${f.doors.map((p) => tile(p, 'door')).join('')}
    ${t.cover.filter((p) => !t.walls.includes(p)).map((p) => { const [x, y] = at(p); return `<rect class="crate" x="${x + 0.25}" y="${y + 0.25}" width="0.5" height="0.5"/>` }).join('')}
    ${target >= 0 ? pin(target, 'goal', '★') : ''}
    ${t.extraction || t.task?.kind === 'walk' ? pin(t.exit, 'exit', '⌂') : ''}
    ${t.side?.state === 'open' ? pin(t.side.pos, 'plea', '!') : ''}
    ${goals.map((p, i) => pin(p, 'goal', t.task ? '★' : String(first ? i + 1 : 1))).join('')}
    ${living(t, false).map((u) => { const [x, y] = at(u.pos); return `<circle class="us" cx="${x + 0.5}" cy="${y + 0.5}" r="0.3"/>` }).join('')}
  </svg>`
}
// What sort of job it is, in two or three words.
export function jobSort(t: Tactical) {
  if (t.task) return boldTitle[t.task.kind]
  return boldTitle[chasing(t) ? 'chase' : t.holding ? 'hold' : t.raid === 'hunt' ? 'kill' : t.extraction ? 'fetch' : 'switch']
}
// Who the squad's been told to expect. Whoever's in charge gets a star.
export function opposition(t: Tactical) {
  const list = new Map<string, number>()
  for (const u of t.units) if (u.hostile && !u.inbound && !u.cold) {
    const name = (u.leader ? '★ ' : '') + u.name.replace(/ (I+|IV|V|VI|VII)$/, '')
    list.set(name, (list.get(name) ?? 0) + 1)
  }
  return [...list].map(([name, n]) => name + (n > 1 ? ' ×' + n : '')).join(', ')
}
// Landed on paper: a copy of the campaign, so looking at a plan never changes anything.
export const scout = (g: Campaign, job: string, team: number[], way = 0) => land(structuredClone(g), job, team, way)

type Tools = { btn: (action: string, label: string, cls?: string, disabled?: boolean) => string }
export function outlinePage(g: Campaign, job: string, team: number[], way: number, title: string, { btn }: Tools, about?: { gist?: string; reward: number }) {
  const t = scout(g, job, team, way), plan = deckPlan({ plan: decks[job] })!, all = stages(t)
  const key: [string, string, boolean][] = [
    ['us', 'You', true], ['goal', 'What you’re here for', (t.objective >= 0 || !!t.task?.spots.length || t.task?.kind === 'take') && !t.holding], ['exit', 'The way out', t.extraction || t.task?.kind === 'walk'], ['plea', 'Somebody calling', t.side?.state === 'open'],
    ['up', 'Upstairs', !!t.field!.loft.size], ['stairs', 'Stairs', !!t.field!.steps.length], ['shaft', 'A long drop', !!t.field!.gone.length], ['door', 'Door', !!t.field!.doors.length], ['hazard', 'Won’t be safe', !!(t.rupture || furnace(t))],
  ]
  return `<header class="opener"><h1>Mission briefing</h1><p>${title} · ${plan.name}</p></header>
    <section class="sheeted drawing">${chart(t)}<ul class="legend">${key.filter(([, , on]) => on).map(([cls, name]) => `<li><i class="${cls}"></i>${name}</li>`).join('')}</ul></section>
    <section class="sheeted jobsheet"><p class="sort">${jobSort(t)}</p><p class="goal">${t.task?.goal ?? all.find((s) => s.state === 'now')!.text.replace(' 1/2', ', twice')}</p><p>${t.task ? taskHelp(t).replace(/^Work’s stopped.*$/, t.task.help) : about?.gist ?? ''}</p>${about?.reward ? `<p>Pays <b>${about.reward.toLocaleString('en-GB')} CR</b>.</p>` : ''}
      ${all.length < 2 ? '' : `<h2>In order</h2><ol class="route">${all.map((s) => `<li>${s.text.replace(' 1/2', ', twice')}</li>`).join('')}</ol>`}
      <h2>Who’s in there</h2><p>${opposition(t)}.</p>
      ${dangers(t).length ? `<h2>What we know</h2><ul class="warnings">${dangers(t).map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
      ${plan.ways ? `<h2>Way in</h2><div class="entries">${plan.ways.map((w, i) => btn('t-way:' + i, `<b>${w.name}</b><small>${w.tip}</small>`, i === way ? 'go on' : 'plain')).join('')}</div>` : ''}</section>`
}

// Between one deck and the next.
export function passage(t: Tactical, btn: Tools['btn']) {
  const after = deckPlan(t)?.after
  if (!after) return ''
  const squad = t.units.filter((u) => !u.hostile), down = squad.filter((u) => !u.hp && !u.dead).map((u) => u.name)
  const names = down.length > 1 ? down.slice(0, -1).join(', ') + ' and ' + down.at(-1) : down[0]
  return `<div class="scrim"><section class="panel paper passage"><h2>${after.title}</h2><p>${after.text}</p><p>${down.length ? names + (down.length > 1 ? ' are' : ' is') + ' being carried. ' : ''}Everybody${down.length ? ' else' : ''} gets a bandage, and that’s all there’s time for.</p><div class="actions">${btn('onward', after.go, 'primary')}</div></section></div>`
}
