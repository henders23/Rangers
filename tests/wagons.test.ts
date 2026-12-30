import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { comics } from '../src/missions.ts'
import { comeHome, decks, land, newTale } from '../src/tale.ts'
import { act, canSecure, chance, doorClosed, endTurn, living, moves, result, updateSight, type Tactical } from '../src/tactics.ts'
import { canBrake, couple, flats, onRails, rolling, timetable, wagonsText } from '../src/wagons.ts'
import { loud, wobbly } from '../src/shout.ts'
import { codas } from '../src/finale.ts'
import { setPieces } from '../src/operations.ts'
import { fieldWidth } from '../src/battlefield.ts'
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
// Nobody else moves or fires. Rangers go where they're put, and it's not a secret any more.
function calm(t: Tactical, ...spots: number[]) {
  t.wave = 0
  t.sneak = undefined
  for (const u of t.units) if (u.hostile) Object.assign(u, { range: 0, speed: 0, alert: false, role: 'Blade', pos: u.inbound ? u.pos : at(25 + t.units.indexOf(u) % 6, 20) })
  t.units.filter((u) => !u.hostile).forEach((u, i) => Object.assign(u, { hp: 90, max: 90, kit: undefined, guard: false, pos: spots[i] ?? at(1 + i, 14) }))
  t.selected = 0
  updateSight(t)
}
const squad = (t: Tactical) => t.units.filter((u) => !u.hostile)
const quiet = () => 0.99
const dialled = (t: Tactical) => {
  t.selected = 0
  t.units[0].pos = at(20, 15)
  assert.ok(canSecure(t))
  act(t, 'secure')
}

test('the trains go up and down, and they stop where it says they will', () => {
  const { t } = moonlet()
  calm(t)
  const been: number[][] = []
  for (let i = 0; i < 9; i++) {
    const { next } = timetable(t)
    endTurn(t, quiet)
    assert.deepEqual(new Set([...rolling(t), ...flats(t)]), next)
    assert.ok(rolling(t).every((p) => t.cover.includes(p) && t.walls.includes(p)))
    assert.ok([...flats(t)].every((p) => !t.cover.includes(p)))
    been.push(t.wagons!.lanes.map((l) => l.at))
  }
  assert.deepEqual(been.map(([, b]) => b), [6, 12, 18, 12, 6, 0, 6, 12, 18])
  assert.deepEqual(been.map(([a]) => a), [0, 6, 12, 6, 0, 6, 12, 6, 0])
})

test('stand on a flat car and it takes you, and nobody asks for an action', () => {
  const { t } = moonlet()
  calm(t, at(2, 11), at(7, 12))
  assert.match(wagonsText(t)!, /Aboard · .*6 squares/)
  endTurn(t, quiet)
  assert.deepEqual(squad(t).slice(0, 2).map((u) => u.pos), [at(8, 11), at(13, 12)])
  assert.deepEqual(squad(t).map((u) => u.ap), squad(t).map(() => 2))
})

test('stand in front of one and it hits you, whoever you are, and you end up off the rails', () => {
  for (const [mode, hurt] of [['Story', 2], ['Captain', 4]] as const) {
    const { t } = moonlet(mode)
    calm(t, at(12, 11))
    const e = living(t, true)[0]
    e.pos = at(14, 12)
    const was = e.hp
    assert.deepEqual(onRails(t), [t.units[0]])
    assert.match(wagonsText(t)!, /On the rails/)
    endTurn(t, quiet)
    assert.equal(t.units[0].hp, 90 - hurt)
    assert.ok(e.hp < was)
    for (const u of [t.units[0], e]) assert.ok(![11, 12].includes(Math.floor(u.pos / fieldWidth)) && !t.cover.includes(u.pos))
    assert.equal(t.wagons!.hits, 1)
    assert.match(t.log, /Hit by a train/)
  }
})

test('one action holds one of them for one turn, from on it or beside it', () => {
  const { t } = moonlet()
  calm(t, at(1, 1), at(2, 11))
  assert.ok(!canBrake(t))
  t.selected = 1
  assert.ok(canBrake(t))
  assert.match(fieldOrders(t), /data-act="brake/)
  act(t, 'brake')
  assert.equal(t.units[1].ap, 1)
  assert.ok(!canBrake(t), 'once is enough')
  const before = t.wagons!.lanes.map((l) => l.at)
  endTurn(t, quiet)
  const after = t.wagons!.lanes.map((l) => l.at)
  assert.equal(after[1], before[1])
  assert.notEqual(after[0], before[0])
  endTurn(t, quiet)
  assert.notEqual(t.wagons!.lanes[1].at, before[1])
})

test('the first dial wakes everybody and starts it shouting', () => {
  const { t } = moonlet()
  assert.ok(t.sneak)
  dialled(t)
  assert.ok(!t.sneak && t.shout && loud(t))
  assert.equal(t.task!.spots.length, 1)
  assert.match(fieldOrders(t) + t.log, /heard the click/)
})

test('whoever’s on their feet goes over, on both sides, and whoever’s braced or aboard doesn’t', () => {
  const { t } = moonlet()
  calm(t, at(20, 15), at(2, 11), at(3, 14), at(1, 14))
  dialled(t)
  t.wave = 0
  t.units[2].guard = true
  assert.deepEqual(wobbly(t).map((u) => squad(t).indexOf(u)), squad(t).map((_, i) => i).filter((i) => i !== 1 && i !== 2))
  const howler = living(t, true)[1]
  howler.role = 'Howler'
  endTurn(t, quiet)
  assert.deepEqual(squad(t).map((u) => u.ap), squad(t).map((_, i) => (i === 1 || i === 2 ? 2 : 1)))
  for (const e of living(t, true)) assert.equal(e.floored === t.round - 1, e !== howler)
  assert.equal(t.shout!.next, t.round + 2)
  endTurn(t, quiet)
  assert.ok(squad(t).every((u) => u.ap === 2), 'only the once')
})

test('nobody on their back shoots anybody', () => {
  const { t } = moonlet()
  dialled(t)
  t.wave = 0
  const [me] = squad(t), e = living(t, true)[0]
  squad(t).forEach((u) => (u.hp = u.max))
  for (const other of living(t, true)) if (other !== e) other.hp = 0
  Object.assign(e, { role: 'Seeker', range: 9, alert: true, pos: me.pos + 2 })
  updateSight(t)
  assert.ok(chance(t, e, me) > 0)
  endTurn(t, () => 0)
  assert.equal(me.hp, me.max)
  assert.equal(e.pos, me.pos + 2)
})

test('both dials and you’re away', () => {
  const { t } = moonlet()
  calm(t)
  dialled(t)
  assert.ok(!result(t))
  t.units[1].pos = t.task!.spots[0] - 1
  t.selected = 1
  act(t, 'secure')
  assert.equal(result(t), 'won')
})

test('you can get to both of them, wherever the trains are', () => {
  const { t } = moonlet()
  calm(t)
  for (let i = 0; i < 6; i++) {
    for (const goal of t.task!.spots) {
      const far = walk(t, goal)
      for (const y of [1, 9, 14, 21]) assert.ok(far.has(at(1, y)) || t.cover.includes(at(1, y)), 'from row ' + y)
    }
    endTurn(t, quiet)
  }
  assert.ok(moves(t, t.units[0]).length && !t.cover.some((p) => doorClosed(t, p) && !t.field!.doors.includes(p)))
})

test('turned over, the rails are on the other side', () => {
  const w = couple(setPieces.dials.rails!, true)
  assert.deepEqual(w.lanes.map((l) => l.row), [16, 9, 2])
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
    const [coda] = codas(g).filter((p) => p.title === 'The ice trains')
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
  for (const careful of [false, true]) for (let s = 1; s < 4; s++) assert.ok(sortie(moonlet('Captain', s).t, dice(s), 40, true, false, careful))
})
