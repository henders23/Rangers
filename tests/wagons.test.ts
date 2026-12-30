import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { comics } from '../src/missions.ts'
import { comeHome, decks, land, newTale } from '../src/tale.ts'
import { act, doorClosed, endTurn, moves, result, updateSight, type Tactical } from '../src/tactics.ts'
import { canBrake, couple, inLee, nextStop, raked, rakeDamage, rolling, wagonsText } from '../src/wagons.ts'
import { codas } from '../src/finale.ts'
import { setPieces } from '../src/operations.ts'
import { fieldHeight, fieldWidth } from '../src/battlefield.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldOrders } from '../src/shipbook.ts'
import { dice, sortie, walk } from './coyotes.ts'

const id = 'tale-relay', at = (x: number, y: number) => y * fieldWidth + x
function moonlet(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', seed = 3) {
  const g = newTale(seed, mode)
  const past = { choice: 'stayed', box: 'sold', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared', late: 'humans' }
  Object.assign(g.tale!, { mission: 10, step: 'breach', plan: 'park', at: 'heart', heard: Object.keys(comics), ...past })
  return { g, t: land(g, id) }
}
// Nobody else moves or fires. Rangers go where they're put.
function calm(t: Tactical, ...spots: number[]) {
  t.wave = 0
  for (const u of t.units) if (u.hostile) Object.assign(u, { range: 0, speed: 0, alert: false, pos: u.inbound ? u.pos : at(19, 4 + t.units.indexOf(u) % 4) })
  t.units.filter((u) => !u.hostile).forEach((u, i) => Object.assign(u, { hp: 90, max: 90, kit: undefined, pos: spots[i] ?? at(0, 1 + i) }))
  t.selected = 0
  updateSight(t)
}
const squad = (t: Tactical) => t.units.filter((u) => !u.hostile)
const quiet = () => 0.99

test('what’s marked is what gets hit, and nothing else', () => {
  const { t } = moonlet()
  calm(t, at(2, 9), at(3, 10), at(3, 11), at(6, 9))
  const marked = squad(t).map((u) => raked(t, u.pos))
  assert.deepEqual(marked, [false, false, true, true, false, false])
  endTurn(t, quiet)
  assert.deepEqual(squad(t).map((u) => u.hp < 90), marked)
  assert.equal(t.wagons!.hits, 2)
  assert.match(t.log, /The ship fires/)
})

test('a rock covers one tile, a wagon covers two, and both ends of the ground are safe', () => {
  const { t } = moonlet()
  calm(t)
  assert.ok(!raked(t, at(3, 5)) && raked(t, at(3, 6)), 'behind the rock at 3,4')
  assert.ok(inLee(t, at(2, 9)) && inLee(t, at(2, 10)) && !inLee(t, at(2, 11)))
  for (let y = 0; y < fieldHeight; y++) for (const x of [0, 1, 8, 9, 10, 19]) assert.ok(!raked(t, at(x, y)))
})

test('the wagons go up and down, and the panel’s next stop is where they stop', () => {
  const { t } = moonlet()
  calm(t)
  const been: number[] = []
  for (let i = 0; i < 9; i++) {
    const due = nextStop(t)
    endTurn(t, quiet)
    assert.deepEqual(rolling(t), due)
    assert.ok(due.every((p) => t.cover.includes(p)))
    assert.equal(t.cover.filter((p) => t.wagons!.track.includes(p)).length, 3, 'nothing left behind')
    been.push(rolling(t)[0] % fieldWidth)
  }
  assert.deepEqual(been, [4, 6, 4, 2, 4, 6, 4, 2, 4])
})

test('one action holds them for one turn, from behind or beside them', () => {
  const { t } = moonlet()
  calm(t, at(0, 1), at(3, 10))
  assert.ok(!canBrake(t))
  t.selected = 1
  assert.ok(canBrake(t))
  assert.match(fieldOrders(t), /data-act="brake/)
  act(t, 'brake')
  assert.equal(t.units[1].ap, 1)
  assert.ok(!canBrake(t), 'once is enough')
  assert.match(wagonsText(t)!, /Wagons held/)
  const before = rolling(t)
  endTurn(t, quiet)
  assert.deepEqual(rolling(t), before)
  endTurn(t, quiet)
  assert.notDeepEqual(rolling(t), before)
})

test('they don’t run anybody over, whoever it is', () => {
  for (const down of [false, true]) {
    const { t } = moonlet()
    calm(t, at(5, 8))
    if (down) t.units[0].hp = 0
    const before = rolling(t)
    endTurn(t, quiet)
    assert.deepEqual(rolling(t), before)
    assert.match(t.log, /somebody on the rails/)
    t.units[0].pos = at(0, 5)
    endTurn(t, quiet)
    assert.notDeepEqual(rolling(t), before)
  }
})

test('break one and you’ve only got the others', () => {
  const { t } = moonlet()
  calm(t)
  t.cover = t.cover.filter((p) => p !== at(2, 8))
  assert.deepEqual(rolling(t), [at(3, 8), at(4, 8)])
  assert.ok(raked(t, at(2, 9)))
  endTurn(t, quiet)
  assert.deepEqual(rolling(t), [at(5, 8), at(6, 8)])
  t.cover = t.cover.filter((p) => p !== at(5, 8) && p !== at(6, 8))
  assert.match(wagonsText(t)!, /No wagons left/)
  assert.doesNotThrow(() => endTurn(t, quiet))
})

test('it hits them too, bracing helps, and Story’s gentler', () => {
  const { t } = moonlet()
  calm(t, at(5, 10))
  const e = t.units.find((u) => u.hostile && u.hp)!, was = e.hp
  e.pos = at(6, 1)
  t.units[0].guard = true
  updateSight(t)
  endTurn(t, quiet)
  assert.ok(e.hp < was)
  assert.equal(t.units[0].hp, 89)
  assert.equal(rakeDamage(t), 3)
  assert.equal(rakeDamage(moonlet('Story').t), 1)
})

test('neither way up strands anybody, wherever the wagons are', () => {
  const { t } = moonlet()
  calm(t)
  t.cover = t.cover.filter((p) => !doorClosed(t, p))
  t.walls = t.walls.filter((p) => !t.field!.doors.includes(p))
  for (let i = 0; i < 4; i++) {
    for (const goal of [t.recorder, t.objective]) {
      const far = walk(t, goal)
      for (const y of [1, 4, 8, 12]) assert.ok(far.has(at(1, y)), 'from row ' + y)
      assert.ok(far.has(at(10, 4)) && far.has(at(10, 10)), 'by either stairs')
    }
    endTurn(t, quiet)
  }
  // And there's a wagon that goes past the second dial.
  assert.ok(nextStop(t).length === 3)
  const { rails } = setPieces.dials
  assert.ok(couple(rails!).track.includes(at(5, 8)))
})

test('waiting at the start is safe from the ship, and doesn’t finish anything', () => {
  const { t } = moonlet()
  calm(t)
  for (let i = 0; i < 10; i++) endTurn(t, quiet)
  assert.ok(!result(t))
  assert.equal(t.wagons!.hits, 0)
  t.selected = 0
  assert.ok(moves(t, t.units[0]).some((p) => raked(t, p)))
})

test('turned over, the gun’s on the other side', () => {
  const { t } = moonlet()
  calm(t)
  const w = couple(setPieces.dials.rails!, true)
  t.cover = [...w.cells]
  t.wagons = w
  assert.deepEqual(w.cells, [at(2, 5), at(3, 5), at(4, 5)])
  assert.ok(inLee(t, at(2, 4)) && inLee(t, at(2, 3)) && raked(t, at(2, 6)))
})

test('how you crossed gets remembered, that night and at the end', () => {
  for (const how of ['held', 'clean', 'hit'] as const) {
    const { g, t } = moonlet()
    if (how === 'held') t.wagons!.waited = 1
    if (how !== 'clean') t.wagons!.hits = 2
    const pages = g.tale!.watch!.log?.length ?? 0
    comeHome(g, id, true, { tactical: t })
    assert.deepEqual(g.tale!.watch!.moonlet, { how, who: how === 'held' ? 1 : -1 })
    assert.ok((g.tale!.watch!.log?.length ?? 1) > pages)
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
    const [coda] = codas(g).filter((p) => p.title === 'The ice wagons')
    assert.ok(coda && existsSync('public/comic/' + coda.picture + '.webp'))
    assert.equal(/Hask/.test(coda.text), how === 'held')
  }
})

test('losing remembers nothing, old saves open and bad ones don’t', () => {
  const { g, t } = moonlet()
  comeHome(g, id, false, { tactical: t })
  assert.equal(g.tale!.watch!.moonlet, undefined)
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  for (const bad of [{ how: 'swam', who: -1 }, { how: 'held', who: 99 }, { how: 'clean', who: 2 }, 'x']) {
    g.tale!.watch!.moonlet = bad as never
    assert.equal(decodeCheckpoint(JSON.stringify(g)), undefined)
  }
})

test('only the moonlet has them, and whole fights finish either way', () => {
  for (const d of Object.keys(decks)) assert.equal(!!land(newTale(1, 'Captain'), d).wagons, d === id, d)
  for (const careful of [false, true]) for (let s = 1; s < 5; s++) assert.ok(sortie(moonlet('Captain', s).t, dice(s), 40, true, false, careful))
})
