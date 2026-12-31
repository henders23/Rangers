import assert from 'node:assert/strict'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { takeCall } from '../src/briefs.ts'
import { courier } from '../src/crane.ts'
import { favours, firstFavours, named } from '../src/favours.ts'
import { settleFavour } from '../src/founding.ts'
import { start } from '../src/home.ts'
import { boards } from '../src/missions.ts'
import { deckPlan } from '../src/operations.ts'
import { profiles, recovery } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { berthOffer, boarders, canDo, decks, doFavour, jobs, leads, newTale, resolveBerth, signOn, sideJob, wayPay } from '../src/tale.ts'
import { about } from '../src/without.ts'
import { partWay } from '../src/founding.ts'

const gapOf = (id: string) => id === courier ? 9 : Number(Object.keys(boards).find((n) => boards[Number(n)]('stayed').includes(id)) ?? 1)
function before(id: string, lost: number[] = []) {
  const g = newTale(3, 'Captain'), n = gapOf(id), past = (m: number, v: string) => (n >= m ? v : '')
  Object.assign(g.tale!, { mission: n, step: 'home', box: 'sold', choice: past(2, 'stayed'), truth: past(4, 'truth'), ledger: past(5, 'leaked'), pact: past(7, 'shared'), wray: past(8, 'cleared'), late: past(9, 'humans') })
  signOn(g)
  takeCall(g.tale!)
  if (id === courier) g.tale!.watch!.parley = 'chase'
  g.credits = 200
  for (const i of lost) if (boarders(g.tale!).includes(i)) {
    g.tale!.lost.push(i)
    g.roster.members[i].hired = false
  }
  const here = boarders(g.tale!)
  g.roster.slots = [0, ...here.filter((i) => i)].slice(0, 3)
  g.tale!.fourth = here.filter((i) => !g.roster.slots.includes(i))[0] ?? -1
  return g
}
const tools = { btn: (a: string, l: string) => `<button data-act="${a}">${l}</button>`, art: String }
const each = Object.keys(favours).flatMap((id) => [0, 1].map((n) => [id, n] as const))

test('every side job is a ship fight, a big squad fight or a small job', () => {
  const on = [...Object.keys(boards).flatMap((n) => ['stayed', 'left'].flatMap((c) => boards[Number(n)](c))), 'tale-toll', 'tale-notice']
  const left = [...new Set(on)].filter((id) => !sideJob(id)!.enemies.length && !favours[id])
  assert.deepEqual(left.sort(), ['tale-ash', 'tale-brig', 'tale-vow'])
  assert.deepEqual(Object.keys(favours).filter((id) => !on.includes(id)).sort(), ['tale-courier', 'tale-haul'])
  for (const id of left) assert.equal(deckPlan({ plan: decks[id] })!.squad, 6, id)
  for (const id of Object.keys(favours)) assert.ok(sideJob(id) && !sideJob(id)!.enemies.length, id)
})

test('both ways cost something, and one of them pays in full', () => {
  for (const [id, { ways }] of Object.entries(favours)) {
    const j = sideJob(id)!
    assert.ok(ways.some((w) => w.cr === undefined || w.cr >= j.reward), id)
    for (const w of ways) assert.ok(w.hurt || (w.hull ?? 0) < 0 || (w.cr ?? j.reward) < j.reward, id + ', ' + w.how)
  }
})

for (const [id, n] of each) test(`${id}, ${favours[id].ways[n].how}: what the page says is what happens`, () => {
  const g = before(id), way = favours[id].ways[n], j = sideJob(id)!
  g.hull = 60
  g.tale!.fuel = 3
  const who = leads(g, id), page = aboard(g, { ...start(), favour: id }, tools)
  assert.equal(new Set(who).size, 2)
  assert.ok(way.who.includes(who[n]), 'the person the words were written for')
  assert.ok(page.includes(`data-act="t-do:${id}/${n}"`) && page.includes(way.how) && page.includes('Send ' + profiles[who[n]].name))
  assert.equal(page.includes('off the hull'), favours[id].ways.some((w) => (w.hull ?? 0) < 0))
  const { day } = g, xp = g.roster.members[who[n]].xp, news = doFavour(g, id, n)!
  assert.equal(news.pay, wayPay(g.tale!, j, way))
  assert.equal(g.credits, 200 + news.pay - news.wages)
  assert.equal(g.hull, 60 + (way.hull ?? 0))
  assert.equal(g.tale!.fuel, 3 + (way.fuel ?? 0))
  assert.equal(g.day, day + 1)
  assert.equal(g.roster.members[who[n]].xp, xp + (id === 'tale-haul' ? 45 : 90))
  assert.equal(recovery(g, who[n]), Number(!!way.hurt))
  assert.equal(g.tale!.done.includes(id), id !== 'tale-haul')
  if (j.personal && id !== courier) assert.ok(g.tale!.keepsakes.includes(j.who))
  assert.ok(decodeCheckpoint(JSON.stringify(g)), 'it saves')
  const after = aboard(g, start(), tools)
  assert.doesNotMatch(after + page, /undefined|NaN|%[^;"\d]/)
  if (id !== courier) assert.ok(after.includes(named(way.after, profiles[who[n]].name)))
  assert.equal(doFavour(g, id, n), undefined, 'once')
})

test('nobody dead is sent, or talked about as if they weren’t', () => {
  const lots = [[1, 2, 3], [6, 10], [1, 6, 12, 13], [2, 3, 13, 14], [1, 2, 3, 6, 10, 12, 13, 14]]
  for (const lost of lots) for (const [id, n] of each) {
    const g = before(id, lost), j = sideJob(id)!, dead = g.tale!.lost
    if (j.personal && dead.includes(j.who)) {
      assert.ok(!jobs(g).some((x) => x.id === id))
      continue
    }
    const who = leads(g, id)
    assert.ok(who.every((i) => !dead.includes(i)))
    assert.ok(!about(named(favours[id].ways[n].after, profiles[who[n]].name), dead), id)
    const page = aboard(g, { ...start(), favour: id }, tools)
    assert.ok(doFavour(g, id, n), id)
    assert.doesNotMatch(page + aboard(g, start(), tools), /undefined|NaN/)
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
  }
})

test('all four recruits can still be had, whichever way you go about it', () => {
  for (const [id, who] of [['tale-ring', 7], ['tale-hush', 5], ['tale-chapel', 8], ['tale-loader', 11]] as const) for (const n of [0, 1]) {
    const g = before(id)
    doFavour(g, id, n)
    if (who !== 5) {
      assert.equal(berthOffer(g.tale!), who)
      assert.ok(resolveBerth(g, 'hire'))
    }
    assert.ok(boarders(g.tale!).includes(who) && g.roster.members[who].hired, id)
  }
})

test('a job that would sink you isn’t on offer', () => {
  const g = before('tale-lift')
  g.hull = 20
  assert.equal(canDo(g, 'tale-lift', 1), false)
  assert.equal(doFavour(g, 'tale-lift', 1), undefined)
  assert.ok(canDo(g, 'tale-lift', 0))
})

test('Crane’s either in a cell, or gone without her notes', () => {
  for (const n of [0, 1]) {
    const g = before(courier)
    g.rival.file.grenade = 9
    doFavour(g, courier, n)
    assert.equal(g.rival.fate, n ? '' : 'cell')
    assert.equal(g.rival.file.grenade, 0)
    assert.equal(g.tale!.watch!.parley, 'over')
  }
})

test('the two before Mission 1 cost what they say as well', () => {
  for (const n of [0, 1]) {
    // Four jobs done, and Spare Parts next.
    const g = partWay(4), f = g.tale!.founding!
    f.leg = 9
    g.tale!.at = 'reach'
    const { hull, credits } = g, { scrap } = f
    assert.ok(settleFavour(g, 3, n))
    assert.deepEqual([g.hull, f.scrap], [hull + (firstFavours[3][n].hull ?? 0), scrap + firstFavours[3][n].scrap])
    assert.equal(g.credits, credits)
    assert.ok(boarders(g.tale!).includes(3), 'Grist’s aboard either way')
  }
})
