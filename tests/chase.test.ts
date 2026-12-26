import test from 'node:test'
import assert from 'node:assert/strict'
import { canGo, comeHome, fight, jobs, land, newTale, sail } from '../src/tale.ts'
import { act, endTurn, living, result, updateSight, type Tactical } from '../src/tactics.ts'
import { answerCrane, chaseNews, coda, courier, dossier, parley, price, pursuing, runLeft, runText } from '../src/crane.ts'
import { outfit } from '../src/crossings.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { shipbook } from '../src/shipbook.ts'

const her = (t: Tactical) => t.units.find((u) => u.role === 'Adjuster')!
// Home from Mission 8, with Crane still at large.
function home(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain') {
  const g = newTale(5, mode)
  Object.assign(g.tale!, { mission: 8, step: 'home', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared' })
  Object.assign(g.rival, { met: 2, level: 2 })
  g.rival.file.grenade = 5
  g.tale!.watch!.crane = { how: 'shot', who: 1 }
  g.credits = 1000
  return g
}
function chase() {
  const g = home()
  assert.ok(answerCrane(g, 'chase'))
  const t = land(g, courier), e = her(t)
  // Just the two sides of it.
  for (const u of t.units) if (u.hostile && u !== e) Object.assign(u, { hp: 0, inbound: false, gone: true })
  t.crane!.kit = undefined
  updateSight(t)
  return { g, t, e, squad: living(t, false) }
}
const quietly = (t: Tactical) => endTurn(t, () => 0.9999)

test('she only asks when you’re home, she’s met you, and nothing’s settled', () => {
  assert.ok(parley(home()))
  const not: ((g: ReturnType<typeof home>) => void)[] = [
    (g) => { g.tale!.mission = 7 }, (g) => { g.tale!.mission = 11 }, (g) => { g.tale!.step = 'breach' }, (g) => { g.rival.met = 0 },
    (g) => { g.rival.fate = 'cell' }, (g) => { g.rival.fate = 'dead' }, (g) => { g.tale!.watch!.truce = true }, (g) => { g.tale!.watch!.parley = 'over' },
  ]
  for (const [i, change] of not.entries()) {
    const g = home()
    change(g)
    assert.equal(parley(g), false, String(i))
    const was = JSON.stringify(g)
    assert.equal(answerCrane(g, 'pay') || answerCrane(g, 'chase'), false)
    assert.equal(JSON.stringify(g), was)
    assert.doesNotMatch(shipbook(g, 'parley', (id) => id), /terms:/)
  }
})

test('paying her costs what it says, and it’s over', () => {
  for (const mode of ['Story', 'Captain', 'Coyote'] as const) {
    const g = home(mode), m = g.tale!.watch!
    Object.assign(m, { clashes: 5, rival: [9, 0, 0, 0] })
    g.credits = price(g) - 1
    assert.equal(answerCrane(g, 'pay'), false)
    assert.match(shipbook(g, 'parley', (id) => id), /data-act="terms:pay" disabled/)
    g.credits = price(g)
    assert.ok(answerCrane(g, 'pay'))
    assert.deepEqual([g.credits, m.truce, m.parley, g.rival.file.grenade], [0, true, 'paid', 0])
    assert.equal(fight(g, 'tale-siege').watchPlan!.rival, false)
    assert.equal(canGo(g, courier), false)
    assert.equal(decodeCheckpoint(JSON.stringify(g))!.tale!.watch!.parley, 'paid')
  }
})

test('going after her is one job, once, and she won’t take money again', () => {
  const g = home(), m = g.tale!.watch!
  m.clashes = 5
  assert.equal(canGo(g, courier), false)
  assert.ok(answerCrane(g, 'chase'))
  assert.ok(pursuing(g) && canGo(g, courier))
  assert.ok(!jobs(g).some((j) => j.id === courier), 'it isn’t on the wall')
  outfit(g, 'deal', 0)
  assert.equal(m.truce, false)
  const t = land(g, courier)
  comeHome(g, courier, false, { tactical: t })
  assert.equal(m.parley, 'over')
  assert.equal(g.rival.fate, '')
  assert.equal(g.rival.level, 3)
  delete g.tale!.news
  assert.ok(!canGo(g, courier) && !parley(g))
  assert.match(chaseNews(g).title, /got away/)
  assert.match(dossier(g)!, /launch/)
  outfit(g, 'deal', 0)
  assert.equal(m.truce, false)
})

test('she waits until you sail, and no longer', () => {
  for (const said of ['', 'chase']) {
    const g = home()
    if (said) answerCrane(g, said)
    sail(g)
    assert.equal(g.tale!.watch!.parley, 'lapsed')
    g.tale!.step = 'home'
    assert.ok(!parley(g) && !pursuing(g))
  }
})

test('she gets to her launch exactly when it says', () => {
  const { t, e } = chase(), turns = runLeft(t)
  assert.ok(turns >= 4)
  assert.match(runText(t)!, new RegExp('in ' + turns + ' turns'))
  for (let i = 1; i < turns; i++) {
    quietly(t)
    assert.equal(runLeft(t), turns - i)
    assert.equal(result(t), '')
  }
  assert.match(runText(t)!, /at turn end/)
  quietly(t)
  assert.equal(e.gone, true)
  assert.equal(result(t), 'lost')
})

test('pinned she stays put, and hurt as well she gives up', () => {
  const { g, t, e } = chase(), at = e.pos
  e.suppressed = true
  assert.match(runText(t)!, /can’t run/)
  quietly(t)
  assert.equal(e.pos, at)
  assert.equal(result(t), '')
  Object.assign(e, { suppressed: true, hp: 3 })
  assert.match(runText(t)!, /gives up/)
  quietly(t)
  assert.equal(result(t), 'won')
  comeHome(g, courier, true, { tactical: t })
  assert.equal(g.rival.fate, 'cell')
  assert.equal(g.rival.file.grenade, 0)
  assert.ok(g.tale!.done.includes(courier))
  assert.match(chaseNews(g).text, /cuffs/)
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
})

test('hurt and cut off is as good as pinned, and cut off alone isn’t', () => {
  for (const hurt of [false, true]) {
    const { t, e, squad } = chase()
    // Boxed in on every side she could go.
    const ring = [e.pos - 1, e.pos + 1, e.pos + 16, e.pos - 16].filter((p) => p >= 0 && !t.cover.includes(p))
    ring.slice(0, squad.length).forEach((p, i) => (squad[i].pos = p))
    if (hurt) e.hp = 3
    updateSight(t)
    quietly(t)
    assert.equal(result(t), hurt ? 'won' : '')
    assert.equal(e.gone, false)
  }
})

test('killing her counts, and nobody makes jokes about it', () => {
  const { g, t, e, squad } = chase()
  Object.assign(e, { suppressed: true, hp: 1, pos: squad[0].pos + 1 })
  updateSight(t)
  t.selected = 0
  act(t, 'melee', t.units.indexOf(e), () => 0)
  if (!e.yielded) assert.equal(e.hp, 0)
  Object.assign(e, { yielded: false, hp: 0 })
  assert.equal(result(t), 'won')
  comeHome(g, courier, true, { tactical: t })
  assert.equal(g.rival.fate, 'dead')
  assert.doesNotMatch(chaseNews(g).text + coda(g), /cuffs|invoiced/)
  assert.equal(parley(g), false)
})

test('an old save has nothing to say about it, and a made-up answer’s refused', () => {
  const g = newTale(5, 'Captain')
  delete (g.tale!.watch as { parley?: string }).parley
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  Object.assign(g.tale!.watch!, { parley: 'maybe' })
  assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
})
