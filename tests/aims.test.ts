import test from 'node:test'
import assert from 'node:assert/strict'
import { newTale, fight, signOn } from '../src/tale.ts'
import { advice, along, blocking, canCover, cover, coverTime, ending, goal, plans, speed, status, tick, verdict, wanted } from '../src/aims.ts'
import { faction, habits, moves, type Faction } from '../src/factions.ts'
import { hit, outcome, projectBattery, step, type Battle } from '../src/battle.ts'
import { begin, foeOf, kestrel, send, waiting } from '../src/wing.ts'
import { foesPage } from '../src/foes.ts'
import { extraOrders } from '../src/shipbook.ts'
import { reportPage, shipReport, validReport } from '../src/report.ts'
import { friends } from '../src/missions.ts'
import { onClock } from '../src/duel/combat.ts'
import { blank, count, finish, key, page, patience, paused, rate, read, start, tally, write } from '../src/diary.ts'

const game = (mission = 5, mode: 'Captain' | 'Coyote' | 'Story' = 'Captain') => {
  const g = newTale(3, mode)
  Object.assign(g.tale!, { mission, step: 'work', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared', late: 'humans', pods: 'covered' })
  signOn(g)
  return g
}
const battle = (id: string, mission = 5) => fight(game(mission), 'tale-' + id)
const sink = (b: Battle, i: number) => { b.enemies[i].hp = 0 }

test('ship fights ask for different things, and say what', () => {
  const kinds = new Set(Object.values(plans).map((p) => p.kind))
  assert.deepEqual([...kinds].sort(), ['guard', 'kill', 'take', 'through'])
  for (const [id, p] of Object.entries(plans)) {
    const b = fight(game(9), id)
    assert.equal(b.aim?.kind, p.kind, id)
    assert.equal(outcome(b), '', id)
    assert.ok(goal(b, onClock) && advice(b) && status(b, onClock)!.text, id)
    const html = foesPage(b, 'x', 'y', String)
    assert.doesNotMatch(html, /undefined|NaN|\[object/, id)
    assert.ok(html.includes(goal(b, onClock)), id)
    assert.equal((html.match(/The one we want/g) ?? []).length > 0, p.kind === 'kill' || p.kind === 'take', id)
  }
  // The lesson at the start is still only a fight, and so is the one with all three fleets in it.
  for (const id of ['tale-ambush', 'tale-black', 'tale-shell']) assert.equal(fight(game(id === 'tale-ambush' ? 1 : 6), id).aim, undefined)
  // The clock on the page is the clock in the fight.
  assert.equal(goal(battle('grid', 8), onClock), 'Beat City Gun Nine and City Gun Ten in ' + onClock(56) + ' seconds')
})

test('beating the one that matters is enough, and time can run out', () => {
  const b = battle('pilgrims', 7)
  sink(b, 1)
  assert.equal(outcome(b), '')
  b.enemies[1].hp = 5
  sink(b, 0)
  assert.equal(outcome(b), 'won')
  assert.ok(ending(b))
  const g = battle('grid', 8)
  sink(g, 0)
  g.elapsed = 56
  assert.equal(outcome(g), 'lost')
  sink(g, 1)
  assert.equal(outcome(g), 'won')
})

test('a ship you’re taking can be stopped, and can’t be sunk', () => {
  const b = battle('convoy')
  assert.equal(b.index, 1)
  assert.ok(wanted(b, 1))
  // Nobody else is careful enough.
  send(b, 0, 1)
  send(b, kestrel, 0)
  assert.equal(foeOf(b, kestrel), 1)
  begin(b)
  b.enemies[1].shield = 0
  for (let i = 0; i < 300; i++) hit(b, 30, 'p', 3, true)
  assert.equal(b.enemies[1].hp, 1)
  assert.equal(outcome(b), '')
  for (const at of [0, 1]) Object.assign(b.enemies[1].rooms[at], { hp: 0, out: true })
  tick(b, 0.05, [])
  assert.equal(outcome(b), '')
  assert.ok(Math.abs(along(b) - 2 / 3) < 1e-9)
  Object.assign(b.enemies[1].rooms[2], { hp: 0, out: true })
  tick(b, 0.05, [])
  assert.equal(outcome(b), 'won')
  const g = game(), r = shipReport(g, 'x', true, b)
  assert.deepEqual(r.foes.map((f) => f.end), ['ran', 'taken', 'ran'])
  assert.ok(validReport(r))
  assert.doesNotMatch(reportPage(g, r, { btn: () => '', face: () => '' }), /undefined|NaN/)
})

test('you get through quicker when they can’t follow', () => {
  const b = battle('blockade', 4)
  begin(b)
  const idle = waiting(b), slow = speed(b, idle)
  assert.equal(blocking(b, idle).length, 2)
  b.enemies[b.index].rooms[2].out = true
  assert.ok(speed(b, idle) > slow)
  b.deck.damage[2].kind = 'Fire'
  assert.ok(speed(b, idle) < speed({ ...b, deck: { ...b.deck, damage: b.deck.damage.map((d) => ({ ...d, kind: '' as const })) } }, idle))
  b.deck.damage[2].kind = ''
  for (let i = 0; i < 4000 && !verdict(b); i++) tick(b, 0.05, [])
  assert.equal(outcome(b), 'won')
  assert.ok(b.enemies.some((e) => e.hp > 0))
})

test('they shoot at whoever you’re looking after until you get in the way', () => {
  const b = battle('bread', 6)
  begin(b)
  const a = b.aim!
  assert.equal(a.kind, 'guard')
  if (a.kind !== 'guard') return
  const i = waiting(b)[0], full = a.hp, hull = b.hp + b.shield
  b.enemies[i].timer = 0.01
  tick(b, 0.05, [i])
  assert.equal(a.hp, full - 1)
  assert.equal(b.hp + b.shield, hull)
  assert.ok(canCover(b))
  cover(b)
  assert.equal(a.cover, coverTime)
  b.enemies[i].timer = 0.01
  tick(b, 0.05, [i])
  assert.equal(a.hp, full - 1)
  assert.equal(b.hp + b.shield, hull - 1)
  tick(b, coverTime, [])
  assert.ok(!canCover(b) && a.wait > 0)
  tick(b, a.wait, [])
  assert.ok(canCover(b))
  a.hp = 0
  assert.equal(outcome(b), 'lost')
  assert.ok(ending(b).endsWith('Gone.'))
  const e = battle('escort', 9)
  e.elapsed = 60
  assert.equal(outcome(e), 'won')
})

test('every side has two moves of its own, and they do what they say', () => {
  const looks: [string, Faction][] = [['krell-ironclad', 'krell'], ['synth-hauler', 'synth'], ['directorate-picket', 'directorate'], ['defence-satellite', 'gun'], ['architect-scout', 'glass'], ['harvester-pylon', 'harvester']]
  for (const [look, side] of looks) assert.equal(faction({ look: look as never, model: 'raider' }), side)
  assert.equal(faction({ model: 'raider' }), 'raider')
  const named = Object.values(moves).map((pair) => pair.map((m) => m.name).join())
  assert.equal(new Set(named).size, named.length)
  for (const side of Object.keys(moves) as Faction[]) {
    assert.ok(habits[side])
    for (const m of moves[side]) for (const harm of [5, 7]) {
      const b = battle('repo'), e = b.enemies[0]
      e.hp -= 10
      projectBattery(b)
      const before = { hp: b.hp, ammo: b.ammo, enemy: e.hp }
      m.run(b, e, harm)
      const said = m.text(harm), lost = Number(said.match(/(?:lose|and) (?:a missile and |every shield and )?(\d+) hull/)?.[1] ?? 0)
      assert.equal((before.hp - b.hp) * 5, lost, m.name + ': ' + said)
      assert.equal(before.ammo - b.ammo, Number(/missile/.test(said)), m.name)
      assert.equal(e.hp !== before.enemy, /(hull back|She loses)/.test(said), m.name)
      if (/every shield/.test(said)) assert.equal(b.shield, 0)
      assert.equal(b.deck.damage.some((d) => d.kind), /your systems/.test(said), m.name)
    }
  }
})

test('nobody with nothing to do leaves you alone, unless it’s an ordinary fight', () => {
  const quiet = battle('black', 6)
  begin(quiet)
  assert.equal(quiet.aim, undefined)
  const b = battle('safe', 2)
  begin(b)
  b.paused = false
  const idle = waiting(b)
  assert.ok(idle.length)
  const was = b.enemies[idle[0]].timer
  step(b, 0.5, () => 0.5)
  assert.ok(b.enemies[idle[0]].timer < was)
  assert.ok(friends['tale-safe'].length)
})

test('the test diary counts what happened, and keeps it to itself', () => {
  const kept = new Map<string, string>()
  const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) }
  const d = read(store), job = { id: 'tale-water', title: 'The Water Run', kind: 'ship' as const, mission: 3, mode: 'Captain' }
  start(d, job)
  finish(d, { end: 'lost', why: 'Kestrel 9 was beaten' })
  start(d, job)
  finish(d, { end: 'won', why: '' })
  for (let i = 0; i < 299; i++) count(d, 'On foot', 20)
  count(d, 'On foot', 120)
  count(d, 'On foot', 5000)
  // A computer that’s really struggling has to show up.
  for (let i = 0; i < 5; i++) count(d, 'Pages', 1200)
  assert.equal(d.paces['On foot'].frames, 300)
  assert.equal(d.paces['On foot'].slow, 1)
  assert.equal(rate(d.paces['On foot']), 49)
  paused(d, 'the map page', patience - 1)
  paused(d, 'the map page', patience + 50)
  assert.equal(d.pauses.length, 1)
  // Closing the window half way through one is worth knowing about too.
  start(d, job)
  write(store, d)
  const back = read(store)
  assert.deepEqual(back.tries.map((t) => t.end), ['lost', 'won', 'closed'])
  const [row] = tally(back)
  assert.deepEqual([row.goes, row.won, row.lost, row.closed], [3, 1, 1, 1])
  const text = page(back, ['Screen 1 × 1'])
  assert.match(text, /The Water Run \(ship, Captain\): lost 1, won 1\. Kestrel 9 was beaten\./)
  assert.match(text, /2:05 on the map page/)
  assert.match(text, /On foot: 49 a second/)
  assert.match(text, /Pages: 1 a second\. 100\.0% slow/)
  for (const bad of ['', '{', '[]', '{"v":1}', '{"v":1,"tries":[{}],"pauses":[],"errors":[],"paces":{}}']) {
    kept.set(key, bad)
    assert.deepEqual(read(store).tries, blank().tries)
  }
})
test('one page before a fight lets you send your ships, and opens the card for whoever they’re sent at', () => {
  const b = battle('water'), page = (at?: { picked: number; open?: number }) => foesPage(b, 'x', 'y', String, at)
  assert.ok(b.deploying && b.wing.length)
  for (const act of ['b-ready', 'retreat', 'd-ship:-1', 'd-ship:0', 'd-foe:0', 'd-foe:1', 'd-foe:2', 'b-foe:0']) assert.ok(page().includes(`data-act="${act}"`), act)
  // One card open at a time.
  for (const open of [undefined, 0, 1, 2]) assert.equal(page({ picked: 0, open }).match(/Heavy salvo/g)?.length, 1)
  // One against one, there’s nobody to choose.
  b.enemies.length = 1
  b.wing = []
  b.index = 0
  b.queue = [0]
  b.aim = undefined
  assert.doesNotMatch(page(), /d-(ship|foe):/)
})
test('special orders stay folded, and say what they do when they’re opened', () => {
  const b = battle('water')
  assert.doesNotMatch(extraOrders(b, false), /cap:(boost|patch|veil)/)
  assert.match(extraOrders(b, true), /cap:boost.*Costs 10 hull/)
  b.watchPlan!.charges = 0
  assert.match(extraOrders(b, true), /No special orders left/)
  assert.doesNotMatch(extraOrders(b, true), /cap:boost/)
})

test('every friend in a ship fight says who she is and why she came', () => {
  for (const [id, side] of Object.entries(friends)) for (const f of side) {
    assert.match(f.why, /^[A-Z].+\.$/, id + ' · ' + f.name)
    assert.ok(f.why.length <= 64, id + ' · ' + f.name + ' fits on her card')
  }
  const g = game(6), b = fight(g, 'tale-black'), html = foesPage(b, '', '', (n) => n)
  assert.equal(b.wing.length, 3)
  for (const a of b.wing) assert.ok(html.includes(a.why), a.name)
})
