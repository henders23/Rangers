import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { comeHome, fight, jobs, newTale, party, sail } from '../src/tale.ts'
import { comics } from '../src/missions.ts'
import { ending, voices } from '../src/act4.ts'
import { arrive } from '../src/crossings.ts'
import { codas } from '../src/finale.ts'
import { afterwards, plea, decideHollis, going, hear, hello, known, meet, met, night, nightDue, speaking, waiting, rescue, ring, rushed, settled, silent } from '../src/hollis.ts'
import { wordsOf, type Beat } from '../src/pages.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { shipbook } from '../src/shipbook.ts'
import { starmap } from '../src/starmap.ts'
import { courses, depart, mendPrice, reported, risky, tank } from '../src/voyage.ts'
import { duel, dice } from './coyotes.ts'

const ship = (mission: number, seed = 5) => {
  const g = newTale(seed, 'Captain')
  Object.assign(g.tale!, { mission, step: 'home', at: 'halfway', box: 'sold', choice: 'stayed', truth: mission > 3 ? 'truth' : '', ledger: mission > 4 ? 'leaked' : '', pact: mission > 6 ? 'shared' : '', fuel: tank, heard: Object.keys(comics) })
  return g
}
const words = (beats: Beat[]) => beats.flatMap(wordsOf).join(' / ')
const map = (g: ReturnType<typeof ship>) => starmap(g, undefined, { btn: () => '', image: () => '' })
const atCall = () => {
  const g = ship(5)
  g.tale!.watch!.hollis = known(5)
  g.tale!.at = 'anchor'
  return g
}

test('you meet her at the map, and she says something different every time you land', () => {
  const g = ship(1), t = g.tale!
  hear(g)
  assert.equal(speaking(t), undefined, 'not before you know who she is')
  assert.ok(meet(t))
  met(t)
  assert.ok(!meet(t))
  const said = new Set<string>()
  for (let mission = 1; mission <= 5; mission++) for (let n = 0; n < 2; n++) {
    t.mission = mission
    hear(g, reported(t))
    assert.ok(speaking(t)!.line.length <= 110)
    said.add(speaking(t)!.line)
  }
  assert.equal(said.size, 10)
  assert.ok([...said].some((x) => /knew my name/.test(x)), 'the raiders are on to her before she calls')
  t.watch!.hollis!.said = [...t.watch!.hollis!.said, ...known(6).said]
  for (let n = 0; n < 4; n++) hear(g, reported(t))
  assert.match(speaking(t)!.line, /Raiders tonight between .+ and .+/)
  assert.ok(!meet(ship(5).tale!), 'a save that never met her carries on without her')
})

test('she only calls once you know her, at the end of Mission 5, and it’s kept in the save', () => {
  const stranger = ship(5)
  assert.ok(!ring(stranger))
  stranger.tale!.watch!.hollis = { said: ['window'], now: '' }
  assert.ok(!ring(stranger))
  const g = atCall()
  assert.ok(ring(g))
  assert.ok(waiting(decodeCheckpoint(JSON.stringify(g))!.tale!))
  const page = shipbook(g, 'marker', (x) => x)
  for (const x of [plea.go, plea.stay, ...plea.terms]) assert.ok(page.includes(x))
  assert.equal(decodeCheckpoint(JSON.stringify(g).replace('"calling":true', '"calling":3')), undefined)
})

test('turning her off, or losing the fight, takes the red off the map but not the raiders', () => {
  for (const how of ['off', 'late'] as const) {
    const g = atCall(), t = g.tale!
    ring(g)
    assert.match(map(g), /class="warn"/)
    if (how === 'off') decideHollis(t, 'off')
    else comeHome(g, rescue, false, { battle: fight(g, rescue) })
    assert.equal(t.watch!.hollis!.how, how)
    delete t.news, delete t.report
    assert.ok(settled(t))
    sail(g)
    assert.deepEqual([t.mission, t.step, settled(t)], [6, 'table', false])
    assert.equal(rushed(t), how === 'late')
    Object.assign(t, { step: 'home', at: 'lane' })
    assert.ok(nightDue(t) && silent(t))
    assert.match(words(night(t)), /rubbed the raiders off/)
    assert.doesNotMatch(map(g), /class="(warn|bad)|raiders/)
    hear(g, reported(t))
    assert.equal(speaking(t), undefined)
    assert.ok(risky(t, 'lane', 'anchor'))
    assert.deepEqual(courses(t, 'anchor').map((c) => c.risk), [0])
    t.met = 0
    assert.equal(depart(g, 'anchor')!.to, 0.5, 'somebody’s still there')
  }
})

test('going for her is a fight, and you’re late for the next one', () => {
  const g = atCall(), t = g.tale!
  ring(g)
  assert.ok(!jobs(g).some((j) => j.id === rescue), 'never on a board')
  comeHome(g, rescue, true, { battle: fight(g, rescue) })
  assert.ok(rushed(t))
  assert.equal(mendPrice(t), 0)
  delete t.news, delete t.report
  sail(g)
  assert.ok(rushed(t))
  assert.equal(mendPrice(t), 0)
  t.step = 'breach'
  assert.equal(mendPrice(t), 3)
  t.step = 'home'
  assert.match(words(night(t)), /raining/)
  assert.ok(!silent(t))
  assert.match(map(g), /class="warn"/)
  hear(g, reported(t))
  assert.equal(speaking(t)!.who, 'Hollis, Low Tide')
  assert.ok(party(g).length)
})

test('the fight can be won, and then the next one can, without repairs or a plan', () => {
  let saved = 0, both = 0
  for (let seed = 1; seed <= 12; seed++) {
    const g = atCall(), t = g.tale!
    Object.assign(g.level, { armor: 2, guns: 2, shield: 1 })
    g.hull = 110
    const b = fight(g, rescue), won = duel(b, dice(seed)) === 'won'
    comeHome(g, rescue, won, { battle: b })
    if (!won) continue
    saved++
    delete t.news, delete t.report
    sail(g)
    both += Number(duel(fight(g, 'tale-lure'), dice(seed + 50)) === 'won')
  }
  console.log({ saved, both })
  assert.ok(saved >= 8 && both >= 4)
})

test('the core and the ending know which it was', () => {
  const at = (how?: 'saved' | 'late' | 'off') => {
    const g = ship(12)
    g.tale!.watch!.hollis = how && known(12, how)
    return { g, core: words(voices(g.tale!)), end: words(ending({ ...g.tale!, heart: 'ship', lost: [], pods: 'covered' })), coda: codas(g).filter((f) => /Hollis|Marker/.test(f.title)).length }
  }
  const never = at(), saved = at('saved'), late = at('late'), off = at('off')
  assert.deepEqual([never.coda, saved.coda, late.coda, off.coda], [0, 1, 1, 1])
  assert.doesNotMatch(never.core + never.end, /Hollis|Marker|eight/)
  assert.match(saved.core, /It’s raining/)
  assert.match(saved.end, /I can hear everybody/)
  assert.match(late.core, /knew we were coming/)
  assert.match(off.core, /This is Marker Six\. Good night.*Then you did it again/)
  assert.doesNotMatch(saved.core + late.core, /did it again/)
  assert.match(off.end, /Leave the channel open/)
})

test('everything she’s in is short, and drawn', () => {
  for (const beat of [hello, going, ...Object.values(afterwards), ...['saved', 'off'].map((how) => night({ watch: { hollis: { how } } } as never))].flat()) {
    assert.ok(wordsOf(beat).length <= 4 && wordsOf(beat).every((w) => w.length <= 80), words([beat]))
    const picture = 'illustration' in beat ? beat.illustration : 'picture' in beat ? beat.picture : undefined
    if (picture) assert.ok(existsSync('public/comic/' + picture + '.webp'), picture)
  }
  const g = ship(2)
  for (let n = 0; n < 60; n++) {
    arrive(g)
    assert.notEqual(g.tale!.watch!.pending % 16, 15, 'she isn’t one of the strangers')
    if (g.tale!.watch!.pending >= 0) g.tale!.watch!.seen.push(g.tale!.watch!.pending)
    g.tale!.watch!.pending = -1
  }
})
