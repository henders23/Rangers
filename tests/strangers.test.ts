import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { casualties, fight, land, newTale } from '../src/tale.ts'
import { answer, arrive } from '../src/crossings.ts'
import { codas } from '../src/finale.ts'
import { comics } from '../src/missions.ts'
import { wordsOf } from '../src/pages.ts'
import { responders } from '../src/responders.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { shipbook } from '../src/shipbook.ts'
import { calls, followUp, rung, type Caller } from '../src/strangers.ts'
import { depart, reported, risky, tank } from '../src/voyage.ts'

const ship = (mission: number, seed = 5) => {
  const g = newTale(seed, 'Captain')
  Object.assign(g.tale!, { mission, step: 'home', at: 'halfway', box: 'sold', choice: 'stayed', truth: mission > 3 ? 'truth' : '', ledger: mission > 4 ? 'leaked' : '', pact: mission > 6 ? 'shared' : '', wray: mission > 7 ? 'cleared' : '', late: mission > 8 ? 'humans' : '', fuel: tank, heard: Object.keys(comics) })
  g.credits = 500
  return g
}
const reload = (g: ReturnType<typeof ship>) => decodeCheckpoint(JSON.stringify(g))!
const who = (g: ReturnType<typeof ship>) => (Object.keys(calls) as Caller[]).find((x) => calls[x].n === g.tale!.watch!.pending)
const kill = (g: ReturnType<typeof ship>, job = 'tale-hull') => {
  const deck = land(g, job), u = deck.units.find((u) => !u.hostile && u.id)!
  Object.assign(u, { hp: 0, dead: true })
  return { id: u.id, died: casualties(g, job, deck, false) }
}

test('three people ring in a campaign, one between missions, and never while Hollis needs you', () => {
  const g = ship(2), rang: [number, Caller][] = []
  for (let mission = 2; mission <= 12; mission++) for (let n = 0; n < 5; n++) {
    Object.assign(g.tale!, { mission, fuel: tank })
    arrive(g)
    const caller = who(g)
    if (!caller) continue
    rang.push([mission, caller])
    assert.match(shipbook(g, 'signal', String), new RegExp(calls[caller].title))
    answer(g, true)
    answer(g, true)
  }
  assert.deepEqual(rang, [[2, 'tug'], [3, 'nurse'], [6, 'bride']])
  assert.deepEqual([g.credits, g.hull], [410, ship(2).hull - 15])
})
test('nobody asks for something you haven’t got', () => {
  const g = ship(4)
  g.tale!.fuel = 2
  arrive(g)
  assert.equal(who(g), undefined)
  g.tale!.fuel = 3
  arrive(g)
  assert.equal(who(g), 'nurse')
  answer(g, true)
  assert.equal(g.tale!.fuel, 0)
})
test('leave our name on the tug and the raiders are off every lane for two missions, then they’re back', () => {
  const g = ship(2), t = g.tale!
  t.at = 'halfway'
  assert.ok(risky(t, 'halfway', 'lane') && reported(t))
  arrive(g)
  answer(g, false)
  for (const mission of [2, 3]) {
    t.mission = mission
    assert.ok(!risky(t, 'halfway', 'lane') && !reported(t) && !followUp(t))
  }
  assert.equal(depart(g, 'lane')!.to, 1)
  t.mission = 4
  assert.ok(risky(t, 'halfway', 'lane'))
  const after = followUp(t)!
  after.then()
  assert.equal(followUp(t), undefined)
  const paid = ship(2)
  arrive(paid)
  answer(paid, true)
  assert.ok(paid.tale!.watch!.favour && risky(paid.tale!, 'halfway', 'lane'))
})
test('the nurse brings one of them back, once, and not if you flew past', () => {
  const g = ship(3), t = g.tale!
  t.watch!.strangers = { nurse: { did: true, at: 3, lost: 0 } }
  const first = kill(g)
  assert.deepEqual([first.died, t.lost], [[], []])
  assert.match(followUp(reload(g).tale!)!.beats.flatMap(wordsOf).join(' '), /four minutes/)
  followUp(t)!.then()
  assert.equal(kill(g).died.length, 1)
  assert.equal(followUp(t), undefined)
  const past = ship(3)
  past.tale!.watch!.strangers = { nurse: { did: false, at: 3, lost: 0 } }
  assert.equal(followUp(past.tale!), undefined)
  assert.equal(kill(past).died.length, 1)
  assert.match(followUp(past.tale!)!.beats.flatMap(wordsOf).join(' '), /flew past/)
})
test('the bride’s father brings his guns to three big fights, if there’s room', () => {
  for (const [id, mission] of [['tale-grid', 7], ['tale-escort', 8], ['tale-rear', 9]] as const) for (const did of [true, false]) {
    const g = ship(mission)
    Object.assign(g.tale!, { step: 'table', choice: 'left', wray: '', watch: { ...g.tale!.watch!, strangers: { bride: { did, at: 6, lost: 0 } } } })
    const names = fight(g, id).wing.map((a) => a.name)
    assert.equal(names.includes('Just Married'), did, id)
    assert.ok(names.length <= 3)
  }
})
test('everybody you helped answers at the end, and everybody gets a page', () => {
  for (const did of [true, false]) {
    const g = ship(10)
    g.tale!.watch!.strangers = rung(11, did)
    assert.equal(responders(g.tale!).filter(([who]) => ['The tug', 'The nurse'].includes(who as string)).length, did ? 2 : 0)
    const pages = codas(g).filter((p) => Object.values(calls).some((c) => c.title === p.title))
    assert.equal(pages.length, 3)
    for (const p of pages) assert.ok(existsSync('public/comic/' + p.picture + '.webp') && p.text.length <= 90)
  }
  for (const c of Object.values(calls)) for (const [, line] of c.said) assert.ok(line.length <= 110, line)
})
test('a save from when there were sixteen strangers still opens', () => {
  for (let n = 0; n < 64; n++) {
    const g = ship(4)
    Object.assign(g.tale!.watch!, { pending: n, seen: [3, 17, 30, 63] })
    const back = reload(g)
    assert.ok(back, 'pending ' + n)
    assert.equal(back.tale!.watch!.pending, [1, 4, 14].includes(n) ? n : -1)
  }
})
