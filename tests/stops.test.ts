import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { maxHull } from '../src/campaign.ts'
import { arrive } from '../src/crossings.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { drawn, missionAt } from '../src/starmap.ts'
import { due, short, stops, strike, terms } from '../src/stops.ts'
import { ambush, canGo, newTale } from '../src/tale.ts'
import { arriveNow, canRun, carryOn, cost, course, depart, free, passing, pay, putIn, slip, stayPut, tank, type Flight } from '../src/voyage.ts'
import { dice } from './coyotes.ts'

const tools = { btn: (id: string, label: string, _cls = '', off = false) => `<button data-act="${id}"${off ? ' disabled' : ''}>${label}</button>`, art: (n: string) => n }
const home = (mission = 8, seed = 5) => {
  const g = newTale(seed)
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', choice: mission > 1 ? 'stayed' : '', truth: mission > 3 ? 'truth' : '', ledger: mission > 4 ? 'leaked' : '', pact: mission > 6 ? 'lent' : '', wray: mission > 7 ? 'cleared' : '', late: mission > 8 ? 'humans' : '', at: missionAt[mission] })
  g.credits = 1000
  g.hull = maxHull(g) - 25
  return g
}
const same = (g: ReturnType<typeof home>) => assert.deepEqual(decodeCheckpoint(JSON.stringify(g))?.tale, JSON.parse(JSON.stringify(g.tale)))
// The furthest place she can get to without meeting anybody.
const far = (g: ReturnType<typeof home>) => drawn(g.tale!).map((id) => course(g.tale!, g.tale!.at, id)!).filter((c) => !c.risk).sort((a, b) => cost(b) - cost(a))[0]
const stopped = (id: string, mission = Math.max(stops[id].from ?? 1, Math.min(stops[id].until ?? 12, 8))) => {
  const g = home(mission), t = g.tale!, way = far(g).way
  assert.ok(way.length > 2)
  Object.assign(t, { at: way[1], trip: way.slice(1), stop: id, stopped: [id], fuel: tank - 3 })
  return g
}

test('she pays for one lane at a time', () => {
  const g = home(), t = g.tale!, way = far(g).way, flight = depart(g, way.at(-1)!)!
  assert.ok(way.length > 3)
  assert.deepEqual([t.at, t.fuel], [way[1], tank - 1])
  pay(g, flight, 1)
  pay(g, flight, 1)
  assert.deepEqual([t.at, t.fuel], [way[2], tank - 2])
  same(g)
  arriveNow(g, flight)
  assert.deepEqual([t.at, t.fuel, t.trip], [way.at(-1), tank - way.length + 1, undefined])
})
test('putting in early keeps the fuel you didn’t use', () => {
  const g = home(), t = g.tale!, way = far(g).way, flight = depart(g, way.at(-1)!)!
  assert.ok(passing(flight, 0) && putIn(g, flight, 0))
  arriveNow(g, flight)
  assert.deepEqual([t.at, t.fuel, flight.way.length], [way[1], tank - 1, 2])
  assert.ok(free(t))
  assert.equal(putIn(g, flight, 0), false, 'she’s there')
})
test('putting in doesn’t get you past raiders you’ve already met', () => {
  let cut = 0, there = 0
  for (const from of drawn(home(4).tale!)) for (const to of drawn(home(4).tale!)) {
    const g = home(4), t = g.tale!
    t.at = from
    const f = depart(g, to)
    if (!f || f.to === 1) continue
    const lane = f.way.length - 2, on = f.rest.length > 0
    pay(g, f, lane)
    assert.deepEqual(t.trip, [...f.way.slice(-2), ...f.rest])
    assert.equal(putIn(g, f, lane), on, 'only if she was going further')
    assert.deepEqual(t.trip, f.way.slice(-2))
    assert.ok(canGo(g, ambush))
    on ? cut++ : there++
  }
  assert.ok(cut > 20 && there > 20)
})
test('long trips are stopped one time in three, never twice running, and never on the first', () => {
  for (let seed = 1; seed < 40; seed++) {
    const g = home(8, seed), t = g.tale!, hits: number[] = []
    for (let n = 0; n < 15; n++) {
      t.hauls = n
      const d = due(g, 4)
      if (!d) continue
      assert.ok(d.at >= 1 && d.at <= 3)
      hits.push(n)
    }
    assert.equal(hits.length, 5)
    assert.ok(hits[0] > 0 && hits.every((n, i) => !i || (n - hits[i - 1] > 1 && n - hits[i - 1] < 5)))
    t.hauls = hits[0]
    assert.equal(due(g, 1), undefined, 'nowhere to stop on the way next door')
  }
})
test('every stop can be shown, afforded, refused and saved', () => {
  for (const [id, s] of Object.entries(stops)) {
    assert.ok(existsSync('public/comic/' + s.picture + '.webp'), id)
    const g = stopped(id), t = g.tale!, page = aboard(g, start(), tools)
    assert.ok(page.includes(s.title) && page.includes('t-stop:in') && !page.includes('@') && !page.includes('undefined'), id)
    assert.equal(page.includes('t-stop:on'), !s.held)
    same(g)
    assert.ok(!canGo(g, ambush) && !canRun(t) && !slip(g, 'pay') && !free(t), id + ' isn’t raiders')
    for (const [n, d] of s.deals.entries()) {
      assert.ok(terms(d) && !short(g, d), id)
      const h = stopped(id), was = [h.credits, h.tale!.fuel, h.hull]
      assert.ok(strike(h, n))
      assert.deepEqual([h.credits, h.tale!.fuel, h.hull], [was[0] + (d.cr ?? 0), Math.min(tank, was[1] + (d.fuel ?? 0)), Math.min(maxHull(h), was[2] + (d.hull ?? 0))])
      const to = h.tale!.trip!.at(-1), on = carryOn(h)!
      assert.ok(on.quiet)
      arriveNow(h, on)
      if (!h.tale!.trip) assert.equal(h.tale!.at, to)
      same(h)
      // What you haven't got, you can't give.
      const poor = stopped(id)
      Object.assign(poor, { credits: 0, hull: 1 })
      poor.tale!.fuel = poor.tale!.trip!.length - 1
      assert.equal(strike(poor, n) === undefined, (d.cr ?? 0) < 0 || (d.fuel ?? 0) < 0 || (d.hull ?? 0) < 0, id)
      assert.ok(poor.tale!.fuel >= 0 && poor.credits >= 0 && poor.hull > 0)
    }
    const at = t.at
    assert.ok(stayPut(g))
    assert.deepEqual([t.at, t.fuel, t.trip, t.stop], [at, tank - 3, undefined, undefined])
    assert.ok(free(t))
    same(g)
  }
})
test('the map means it when it says who’s on the next red lane', () => {
  for (const [id, n, met, to] of [['pilot', 0, 0, 1], ['shadow', 1, 1, 0.5], ['shadow', 0, 1, 1]] as const) {
    const g = home(4), t = g.tale!
    Object.assign(t, { met, trip: ['halfway', 'lane'], at: 'halfway', stop: id })
    strike(g, n)
    delete t.trip
    delete t.stop
    assert.equal(depart(g, 'lane')!.to, to, id)
  }
})
test('nobody rings when you arrive if somebody’s already stopped you', () => {
  const g = home(), m = g.tale!.watch!
  arrive(g, true)
  assert.deepEqual([m.pending, m.visits], [-1, 0])
  arrive(g)
  assert.ok(m.pending >= 0)
})
test('hundreds of trips, saved on every lane, and she never runs out half way', () => {
  let halts = 0, raids = 0, early = 0, long = 0
  for (let seed = 1; seed <= 30; seed++) {
    const g = home(1 + (seed % 10), seed), t = g.tale!, roll = dice(seed)
    const fly = (f: Flight | undefined) => {
      for (let lane = 0; f && lane < f.way.length - 1; lane++) {
        pay(g, f, lane)
        assert.ok(t.fuel >= 0)
        same(g)
        if (roll() < 0.08 && putIn(g, f, lane)) early++
      }
      if (f) arriveNow(g, f)
    }
    for (let n = 0; n < 25; n++) {
      t.fuel = tank
      g.credits = 600
      g.hull = maxHull(g)
      const goes = drawn(t).filter((id) => id !== t.at), to = goes[Math.floor(roll() * goes.length)]
      if (cost(course(t, t.at, to)!) > 1) long++
      fly(depart(g, to))
      while (t.trip) {
        same(g)
        if (t.stop) {
          halts++
          const n = Math.floor(roll() * 4)
          if (n === 3) {
            stayPut(g)
            break
          }
          if (!strike(g, n) && stops[t.stop].held) strike(g, 0)
        } else {
          raids++
          slip(g, 'pay')
        }
        fly(carryOn(g))
      }
      assert.ok(free(t))
    }
  }
  assert.ok(halts > 60 && raids > 60 && early > 20 && long > 400, [halts, raids, early, long].join())
  console.log('# stops', halts, 'raiders', raids, 'early', early, 'long trips', long)
})
