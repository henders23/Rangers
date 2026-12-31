import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { takeCall } from '../src/briefs.ts'
import { boards, chapters } from '../src/missions.ts'
import { maxHull, type Campaign } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { drawn, jobAt, missionAt, routes, worlds } from '../src/starmap.ts'
import { adrift, canRun, arriveNow, carryOn as goOn, cost, course, courses, depart as setOff, fitPart, free, goal, isHere, jobPlace, mend, nearestFuel, port, priceOf, refuel, risky, slip, stock, tank, toll, tow, wear } from '../src/voyage.ts'
import { ambush, canGo, comeHome, fight, jobs, newTale, sail, sideJob } from '../src/tale.ts'
import { duel, dice } from './coyotes.ts'

const tools = { btn: (id: string, label: string) => `<button data-act="${id}">${label}</button>`, art: (n: string) => n }
const map = (g: ReturnType<typeof newTale>, item = '') => aboard(g, { ...start(), tab: 'map', item }, tools)

test('every mission and side job is somewhere on the map', () => {
  for (const n of Object.keys(chapters)) assert.ok(worlds[missionAt[Number(n)]], 'Mission ' + n + ' needs a line in missionAt')
  const wanted = Object.keys(boards).flatMap((n) => ['stayed', 'left'].flatMap((c) => boards[Number(n)](c)))
  for (const id of ['tale-scrap', 'tale-toll', 'tale-notice', 'tale-ward', 'tale-haul', ...wanted]) assert.ok(worlds[jobAt[id]], id + ' needs a line in jobAt')
  for (const id of Object.keys(jobAt)) assert.ok(sideJob(id), id + ' isn’t a job')
})
const home = (mission = 4, at = missionAt[mission]) => {
  const g = newTale(5)
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', choice: mission > 1 ? 'stayed' : '', truth: mission > 3 ? 'truth' : '', ledger: mission > 4 ? 'leaked' : '', pact: mission > 6 ? 'lent' : '', wray: mission > 7 ? 'cleared' : '', late: mission > 8 ? 'humans' : '', pods: mission > 10 ? 'covered' : '', at, fourth: 2 })
  g.credits = 1000
  // The call about the next one's been taken, and everybody's asked for what they want.
  g.tale!.heard.push('brief.' + (mission + 1), 'asks.' + mission)
  return g
}
const reload = (g: ReturnType<typeof home>) => decodeCheckpoint(JSON.stringify(g))

test('every planet has its picture, room round it, and a way to every other one', () => {
  const t = home(9).tale!
  for (const [id, w] of Object.entries(worlds)) {
    assert.ok(existsSync(`public/comic/world-${id}.webp`), id)
    if (w.art) assert.ok(existsSync(`public/comic/${w.art}.webp`), id)
    for (const [other, v] of Object.entries(worlds)) {
      assert.ok(course(t, id, other), id + ' to ' + other)
      if (other !== id) assert.ok(Math.hypot(w.x - v.x, w.y - v.y) > (w.size + v.size) / 2 + 100, id + ' and ' + other + ' are too close')
    }
  }
})
test('there are 24 planets to begin with, and two more when the story gets to them', () => {
  assert.equal(drawn(home(1).tale!).length, 24)
  assert.ok(!drawn(home(5).tale!).includes('forge') && drawn(home(6).tale!).includes('forge'))
  assert.ok(!drawn(home(8).tale!).includes('heart') && drawn(home(9).tale!).includes('heart'))
  for (let n = 1; n < 12; n++) for (const [a, b] of routes) assert.equal(typeof risky(home(n).tale!, a, b), 'boolean')
})
test('the map flags the work, and pressing a planet has the details', () => {
  const g = home(4)
  const flags = (html: string, kind: string) => html.split(`<i class="${kind}">`).length - 1
  assert.equal(flags(map(g), 'tale'), 1)
  assert.equal(flags(map(g), 'side'), new Set(jobs(g).map((j) => jobAt[j.id])).size)
  assert.match(map(g, 'lane'), /Baiting the Bear/)
  assert.doesNotMatch(map(g, 'lane'), /t-sail/, 'you have to go there to start it')
  for (const j of jobs(g)) {
    const page = map(g, jobAt[j.id])
    assert.ok(page.includes(j.title) && page.includes('data-act="t-tab:crew"'))
    assert.equal(page.includes('t-ready:'), isHere(g.tale!, j.id))
    assert.equal(page.includes('t-fly:' + jobAt[j.id]), !isHere(g.tale!, j.id))
    g.tale!.at = jobAt[j.id]
    assert.ok(aboard(g, { ...start(), tab: 'map', item: jobAt[j.id], job: j.id }, tools).includes('t-ready:' + j.id) && canGo(g, j.id))
    g.tale!.at = 'halfway'
  }
  for (const id of drawn(g.tale!)) assert.ok(map(g, id).includes(worlds[id].about), id)
})

// Fly the whole of it, the way the page does.
const depart = (g: Campaign, to: string, n = 0) => { const f = setOff(g, to, n); if (f) arriveNow(g, f); return f }
const carryOn = (g: Campaign) => { const f = goOn(g); if (f) arriveNow(g, f); return f }
test('a trip costs a fuel a lane, and you can’t go further than the tank', () => {
  const g = home(4), t = g.tale!
  assert.deepEqual(depart(g, 'virilon')!.way, ['halfway', 'virilon'])
  assert.deepEqual([t.at, t.fuel], ['virilon', tank - 1])
  t.fuel = 1
  assert.equal(depart(g, 'greave'), undefined)
  assert.equal(t.at, 'virilon')
  t.step = 'breach'
  assert.equal(depart(g, 'halfway'), undefined, 'not in the middle of a mission')
})
test('there’s a quiet way round a bad lane, and somebody on it if you don’t take that', () => {
  const g = home(4), t = g.tale!, [quick, calm] = courses(t, 'lane')
  assert.ok(quick.risk && !calm.risk && cost(calm) > cost(quick))
  depart(g, 'lane', 1)
  assert.deepEqual([t.at, t.trip], ['lane', undefined])
  const flight = depart(g, 'halfway')!
  // Fewest lanes first, so it's the red one again.
  assert.equal(flight.to, 0.5)
  assert.deepEqual([t.at, t.trip], ['lane', ['lane', 'halfway']])
  assert.equal(free(t), false)
  assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(t)), 'closing the game doesn’t get you out of it')
  assert.match(map(g), /t-meet:fight/)
  assert.ok(slip(g, 'pay'))
  assert.equal(g.credits, 1000 - toll)
  assert.equal(carryOn(g)!.from, 0.5)
  assert.deepEqual([t.at, t.trip, t.fuel], ['halfway', undefined, tank - 3])
  assert.equal(depart(g, 'lane')!.to, 1, 'nobody on it the next time')
})
test('running needs fuel, and fighting pays, and losing never strands you', () => {
  const stopped = () => { const g = home(4); depart(g, 'lane'); return g }
  const g = stopped()
  assert.ok(canRun(g.tale!) && slip(g, 'run'))
  assert.equal(g.hull, 85)
  const dry = stopped()
  dry.tale!.fuel = 0
  assert.equal(slip(dry, 'run'), false)
  for (const won of [true, false]) {
    const f = stopped(), day = f.day
    assert.ok(canGo(f, ambush))
    comeHome(f, ambush, won, { battle: fight(f, ambush) })
    assert.equal(f.credits, won ? 1150 : 1000 - toll)
    assert.match(aboard(f, start(), tools), won ? /Fight won/ : /Fight lost/)
    assert.ok(reload(f)?.tale!.report)
    delete f.tale!.report
    assert.match(aboard(f, start(), tools), /Fly on/)
    assert.ok(reload(f)?.tale)
    delete f.tale!.news
    carryOn(f)
    assert.equal(f.tale!.at, 'lane')
    assert.equal(f.day, day)
  }
})
test('an ordinary crew can see raiders off in every act', () => {
  for (const [mission, level] of [[1, 0], [3, 1], [5, 1], [7, 2], [9, 2]] as const) {
    let wins = 0
    for (let seed = 0; seed < 12; seed++) {
      const g = home(mission)
      Object.assign(g.level, { armor: level, guns: level, shield: Math.min(1, level) })
      g.hull = maxHull(g)
      wins += Number(duel(fight(g, ambush), dice(seed)) === 'won')
    }
    assert.ok(wins >= 9, `${wins} of 12 after Mission ${mission}`)
  }
})
test('you buy things where they’re sold, for what they cost there', () => {
  const g = home(4), t = g.tale!
  wear(g, 0, 11, 'gun')
  assert.ok(!g.roster.members[0].owned.includes(11), 'Halfway hasn’t got any marine rifles')
  t.at = 'verdigris'
  assert.equal(fitPart(g, 'guns'), false, 'and there’s nobody at all on Verdigris')
  t.at = 'dunmore'
  assert.deepEqual([stock(t).includes(7), priceOf(t, 7)], [true, 200])
  wear(g, 0, 7, 'gun')
  assert.deepEqual([g.credits, g.roster.members[0].gun], [800, 7])
  t.at = 'verdigris'
  wear(g, 0, 0, 'gun')
  wear(g, 0, 7, 'gun')
  assert.deepEqual([g.credits, g.roster.members[0].gun], [800, 7], 'what you own goes on anywhere')
  t.at = 'greave'
  assert.ok(fitPart(g, 'guns'))
  assert.equal(g.credits, 800 - 420)
  g.hull = 50
  g.credits = 450
  t.at = 'coldharbour'
  assert.equal(mend(g), 50)
  assert.equal(g.credits, 350)
  t.fuel = 0
  assert.equal(refuel(g, 99), 11)
  assert.equal(g.credits, 20)
  for (const n of [-3, NaN, 0.5]) assert.equal(refuel(g, n), 0)
})
test('nobody’s ever stuck: a tow, and the odd job wherever you are', () => {
  const g = home(4, 'mudlark'), t = g.tale!
  assert.equal(tow(g), false)
  Object.assign(t, { fuel: 0 })
  g.credits = 40
  assert.ok(adrift(t))
  assert.match(map(g, 'mudlark'), /t-tow/)
  assert.ok(jobs(g).some((j) => j.id === 'tale-haul' && jobPlace(t, j.id) === 'mudlark'))
  const pump = nearestFuel(t).way.at(-1)
  assert.ok(tow(g))
  assert.deepEqual([t.at, g.credits, t.fuel], [pump, 0, 1])
})
test('Halfway’s gone after Mission 6, and fuel goes up everywhere else', () => {
  const before = port(home(5).tale!, 'virilon')!.fuel, t = home(6).tale!
  assert.equal(port(t, 'halfway'), undefined)
  assert.equal(port(t, 'virilon')!.fuel, before + 10)
})
test('the story moves the ship to where it happens, and old saves know where they are', () => {
  const g = home(4)
  sail(g)
  assert.equal(g.tale!.at, 'lane')
  const old = JSON.parse(JSON.stringify(home(3)))
  for (const k of ['at', 'fuel', 'met']) delete old.tale[k]
  const t = decodeCheckpoint(JSON.stringify(old))!.tale!
  assert.deepEqual([t.at, t.fuel, t.met], ['ridge', tank, 0])
  old.tale.at = 'nowhere'
  assert.equal(decodeCheckpoint(JSON.stringify(old)), undefined)
})
test('doing every job in a gap leaves most of the money', () => {
  for (let n = 1; n < 11; n++) {
    const g = home(n), t = g.tale!, todo = new Set(jobs(g).map((j) => jobAt[j.id])), pay = jobs(g).reduce((sum, j) => sum + j.reward, 0)
    let flown = 0
    const go = (id: string) => { const c = course(t, t.at, id, true) ?? course(t, t.at, id)!; flown += cost(c); t.at = id; todo.delete(id) }
    todo.delete(t.at)
    while (todo.size) go([...todo].sort((a, b) => cost(course(t, t.at, a)!) - cost(course(t, t.at, b)!))[0])
    if (goal(t) !== t.at) go(goal(t))
    assert.ok(flown <= 22, `${flown} lanes after Mission ${n}`)
    assert.ok(flown * 40 < pay * 0.6, `${flown} lanes for ${pay} CR after Mission ${n}`)
  }
})
