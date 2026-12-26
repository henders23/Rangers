import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldWidth } from '../src/battlefield.ts'
import { existsSync } from 'node:fs'
import { ending } from '../src/act4.ts'
import { distance, act, endTurn, promiseOrders, result, updateSight, type Tactical } from '../src/tactics.ts'
import { codas, debt, handovers, lastPair, owing, promised, standText, voices } from '../src/finale.ts'
import { stand } from '../src/missions1012.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldOrders, shipbook } from '../src/shipbook.ts'
import { comeHome, decide, land, newTale, signOn } from '../src/tale.ts'
import { dice, sortie } from './coyotes.ts'

const id = 'tale-stand'
type Past = { crews?: string[]; crane?: 'paid' | 'cell' | 'dead' | 'met'; helped?: boolean; promises?: Record<string, 'lift' | 'pass'>; mode?: 'Story' | 'Captain' | 'Coyote' }
function last({ crews = [], crane, helped, promises = {}, mode = 'Captain' }: Past = {}) {
  const g = newTale(4, mode), t = g.tale!, m = t.watch!
  Object.assign(t, { mission: 12, step: 'offer', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared', late: 'humans', pods: 'covered', at: 'heart' })
  for (const c of crews) m.hails![c] = { how: 'safe', told: true }
  if (crane) g.rival.met = 2
  if (crane === 'paid') m.truce = true
  if (crane === 'cell' || crane === 'dead') g.rival.fate = crane
  if (helped) m.rescued = 9
  m.bonds = Object.keys(promises)
  m.promises = promises
  for (const u of g.roster.members.filter((u) => u.hired)) Object.assign(u, { xp: 260, rank: 3, gear: 1, owned: [0, 1] })
  signOn(g)
  return g
}
const enter = (g: ReturnType<typeof last>) => (decide(g, 'line'), land(g, id))
const near = (t: Tactical) => (a: number, b: number) => distance(a, b, t.field)
const who = (t: Tactical, i: number) => t.units.find((u) => !u.hostile && u.id === i)!
// Two of them side by side, one on the floor.
function drop(t: Tactical, up: number, down: number) {
  who(t, down).hp = 0
  t.selected = t.units.indexOf(who(t, up))
}

test('with nobody behind you the last room is exactly what it was', () => {
  const g = last(), t = enter(g)
  assert.deepEqual([owing(g), debt(g), promised(g)], [[], '', []])
  assert.equal(t.detail!.reserve, 2)
  assert.equal(standText(t), '')
  assert.deepEqual(voices(t), [])
  drop(t, 0, 1)
  assert.deepEqual(handovers(t, t.units[t.selected], near(t)), [])
  let won = 0
  for (let s = 1; s <= 6; s++) won += Number(sortie(land(g, id), dice(s), 40, true) === 'won')
  assert.ok(won >= 5, won + ' of 6 with nobody’s help')
})

test('the choice says who’s coming before you make it', () => {
  const g = last({ crews: ['forge', 'hall'], crane: 'paid' })
  assert.deepEqual(promised(g), ['The stokers can carry one of you out', 'The recruits can carry one of you out', 'Crane’s paid for a volley in the last round'])
  for (const how of ['warned', 'lost'] as const) {
    g.tale!.watch!.hails!.forge = { how, told: true }
    assert.deepEqual(owing(g), ['hall'], 'only the ones you got out')
  }
})

test('whoever you saved carries one each, and they come home', () => {
  const g = last({ crews: ['forge', 'hall'], promises: { '1:2': 'lift' } }), t = enter(g), pos = who(t, 0).pos
  for (const i of [1, 2]) Object.assign(who(t, i), { hp: 0, pos: pos + (i === 1 ? 1 : fieldWidth) })
  t.selected = t.units.indexOf(who(t, 0))
  who(t, 0).ap = 3
  assert.match(fieldOrders(t), /data-act="carry:1"/)
  act(t, 'carry', 1)
  assert.equal(who(t, 0).ap, 2)
  assert.doesNotMatch(fieldOrders(t), /data-act="carry:1"/, 'only once')
  act(t, 'carry', 2)
  assert.match(standText(t), /Nobody left to carry/)
  // Nobody can be got up again once they've gone.
  assert.deepEqual(promiseOrders(t), [])
  const third = t.units.find((u) => !u.hostile && ![0, 1, 2].includes(u.id))!
  third.hp = 0
  act(t, 'carry', third.id)
  assert.equal(t.detail!.stand!.out.length, 2)
  t.round = stand + 1
  assert.equal(result(t), 'won')
  comeHome(g, id, true, { tactical: t })
  assert.deepEqual(g.tale!.lost, [third.id])
  assert.deepEqual(g.tale!.watch!.finale, { out: [{ who: 1, by: 'forge' }, { who: 2, by: 'hall' }] })
  assert.ok(!g.tale!.watch!.pages.some((p) => p.picture === 'graves' && /Hask|Teller/.test(p.title)))
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  const book = shipbook(g, 'book', (x) => x)
  assert.match(book, /Carried out by three stokers/)
  assert.match(book, /Carried out by nine recruits/)
})

test('a hand-over needs somebody next to them, and Brack walks', () => {
  const t = enter(last({ crews: ['forge'] })), far = near(t)
  who(t, 1).hp = 0
  const u = who(t, 2)
  u.pos = who(t, 1).pos + 6
  assert.deepEqual(handovers(t, u, far), [])
  who(t, 0).hp = 0
  who(t, 0).pos = u.pos + 1
  assert.deepEqual(handovers(t, u, far), [])
})

test('how you left it with Crane is what the guns cost', () => {
  assert.equal(enter(last({ crane: 'met', helped: true })).detail!.reserve, 2, 'a lien on the third')
  assert.equal(enter(last({ helped: true })).detail!.reserve, 3)
  const bare = last({ crane: 'met' })
  assert.equal(enter(bare).detail!.reserve, 2, 'never the two that came with the ship')
  assert.deepEqual(promised(bare), [], 'and it doesn’t say she’s taken one')
  assert.equal(debt(last({ crane: 'dead', helped: true })), '')
  const aim = (g: ReturnType<typeof last>) => enter(g).units.find((u) => u.hostile)!.accuracy
  assert.equal(aim(last({ crane: 'cell' })), aim(last()) - 10)
  const t = enter(last({ crane: 'paid' }))
  for (let r = 1; r < stand; r++) {
    assert.equal(t.detail!.reserve, 2)
    for (const u of t.units) if (!u.hostile) Object.assign(u, { hp: 90, max: 90, ap: 0 })
    endTurn(t, dice(r))
  }
  assert.equal(t.round, stand)
  assert.equal(t.detail!.reserve, 3, 'hers turns up for the last round')
})

test('in the last two rounds a promise reaches right across the room, even a second one', () => {
  const g = last({ promises: { '0:1': 'lift' } }), t = enter(g), [a, b] = [who(t, 0), who(t, 1)]
  for (const u of t.units) if (u.hostile) Object.assign(u, { hp: 0, inbound: false })
  drop(t, 0, 1)
  a.pos = 1 + 1 * fieldWidth
  b.pos = 9 * fieldWidth + 5
  updateSight(t)
  t.meds = 0
  t.detail!.saved = { from: 1, to: 0, kind: 'lift' }
  t.round = stand - 2
  assert.deepEqual(promiseOrders(t), [])
  assert.equal(lastPair(t), undefined)
  t.round = stand - 1
  assert.match(standText(t), /Brack &(amp;)? Hask · Go back, from anywhere/)
  const [order] = promiseOrders(t)
  assert.equal(order.partner, b)
  t.cues = []
  act(t, 'promise', 1)
  assert.equal(b.hp, 3)
  assert.ok(a.guard && b.guard)
  assert.equal(distance(a.pos, b.pos, t.field), 1)
  assert.ok(t.cues.some((c) => c.kind === 'step'), 'you see them go')
  assert.equal(t.meds, 0)
  assert.equal(t.detail!.saved!.from, 1, 'the first one still counts')
  b.hp = 0
  assert.deepEqual(promiseOrders(t), [], 'that was the last one')
  b.hp = 3
  t.round = stand + 1
  comeHome(g, id, true, { tactical: t })
  assert.deepEqual(g.tale!.watch!.finale!.kept, { from: 0, to: 1, kind: 'lift' })
  assert.match(shipbook(g, 'book', (x) => x), /Went back for Hask/)
})

test('two taps work from the far wall', () => {
  const t = enter(last({ promises: { '0:1': 'pass' } })), b = who(t, 1)
  t.round = stand
  t.selected = t.units.indexOf(who(t, 0))
  b.pos = 9 * fieldWidth + 6
  b.ap = 0
  act(t, 'promise', 1)
  assert.equal(b.ap, 2)
  assert.deepEqual(promiseOrders(t), [])
})

test('losing the room keeps nothing, and burning the ship still says what became of everybody', () => {
  const g = last({ crews: ['forge'] }), t = enter(g)
  drop(t, 0, 1)
  who(t, 1).pos = who(t, 0).pos + 1
  act(t, 'carry', 1)
  comeHome(g, id, false, { tactical: t })
  assert.equal(g.tale!.watch!.finale, undefined)
  assert.equal(g.tale!.step, 'offer')
  delete g.tale!.news
  decide(g, 'ship')
  assert.match(shipbook(g, 'book', (x) => x), /Tamm, Wick and Fen/)
})

test('everybody you met gets one page, whatever became of them', () => {
  for (const how of ['safe', 'warned', 'lost'] as const)
    for (const choice of ['stayed', 'left'] as const) {
      const g = last()
      g.tale!.choice = choice
      g.tale!.watch!.hails = { forge: { how, told: true }, hall: { how, told: true } }
      const pages = codas(g)
      assert.equal(pages.length, 3)
      for (const p of pages) assert.ok(existsSync('public/comic/' + p.picture + '.webp'), p.picture)
    }
  const none = last()
  none.tale!.choice = ''
  assert.deepEqual(codas(none), [])
})

test('the last comic thanks whoever did the carrying, and bad saves don’t open', () => {
  const g = last(), t = g.tale!, plain = ending(t).length
  for (const who of [1, 11]) {
    t.watch!.finale = { out: [{ who, by: 'hall' }] }
    assert.equal(ending(t).length, plain + 1)
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
  }
  for (const finale of [{ out: [{ who: 0, by: 'hall' }] }, { out: [{ who: 1, by: 'toString' }] }, { out: [], kept: { from: 1, to: 99, kind: 'lift' } }, { out: 3 }]) {
    t.watch!.finale = finale as never
    assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
  }
  delete t.watch!.finale
  assert.ok(decodeCheckpoint(JSON.stringify(g)), 'saves from before it still open')
})
