import test from 'node:test'
import assert from 'node:assert/strict'
import { comics } from '../src/missions.ts'
import { comeHome, land, newTale } from '../src/tale.ts'
import { act, endTurn, living, result, updateSight, type Tactical } from '../src/tactics.ts'
import { answerable, callersFor, callText, doorText, lookedAt, pull, shutCells, unanswered, wander, willSwap } from '../src/silence.ts'
import { fieldWidth, passable } from '../src/battlefield.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { dice, sortie, walk } from './coyotes.ts'

const at = (x: number, y: number) => y * fieldWidth + x
function inside(mode: 'Story' | 'Captain' | 'Coyote' = 'Captain', seed = 3, past: object = {}, id = 'tale-heart') {
  const g = newTale(seed, mode)
  Object.assign(g.tale!, { mission: 12, choice: 'stayed', box: 'sold', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared', late: 'humans', pods: 'covered', step: 'offer', at: 'heart', heard: Object.keys(comics), ...past })
  return { g, t: land(g, id) }
}
// Nobody else moves or fires, and it's not a secret any more.
function calm(t: Tactical, ...spots: number[]) {
  t.wave = 0
  t.sneak = undefined
  t.units.filter((u) => u.hostile).forEach((u, i) => Object.assign(u, { range: 0, speed: 0, alert: false, role: 'Blade', pos: u.inbound ? u.pos : at(28 + i % 4, 21) }))
  t.units.filter((u) => !u.hostile).forEach((u, i) => Object.assign(u, { hp: 90, max: 90, kit: undefined, guard: false, pos: spots[i] ?? at(i % 2, 10 + (i >> 1)) }))
  t.selected = 0
  updateSight(t)
}
const quiet = () => 0.99
const squad = (t: Tactical) => t.units.filter((u) => !u.hostile)

test('each pair of doors changes places when nobody’s looking, and there’s always one open', () => {
  const { t } = inside()
  calm(t)
  assert.equal(t.doorways!.length, 4)
  const before = t.doorways!.map((d) => d.open.join())
  const go = t.doorways!.map((d) => willSwap(t, d))
  endTurn(t, quiet)
  t.doorways!.forEach((d, i) => {
    assert.equal(d.shut.join() === before[i], go[i])
    assert.ok(d.open.every((p) => !t.walls.includes(p) && !t.cover.includes(p)))
    assert.ok(d.shut.every((p) => t.walls.includes(p) && t.cover.includes(p)))
  })
  assert.ok(go.some(Boolean))
  assert.equal(shutCells(t).size, 8)
  assert.equal(new Set(t.walls).size, t.walls.length)
  assert.match(t.log, /Doors have moved/)
})
test('look at it, or stand in it, and it stays where it is', () => {
  const { t } = inside(), [a, b] = t.doorways!
  calm(t, at(8, 4), at(20, 18))
  assert.ok(lookedAt(t, a) && !willSwap(t, a) && !willSwap(t, b))
  assert.match(doorText(t)!, /held by looking/)
  const was = [a.open.join(), b.open.join()]
  endTurn(t, quiet)
  assert.deepEqual([a.open.join(), b.open.join()], was)
})
test('there’s a way to the middle whichever way round the doors are', () => {
  const { t } = inside()
  for (let i = 0; i < 16; i++) {
    t.doorways!.forEach((d, k) => {
      if (!(i >> k & 1)) return
      ;[d.open, d.shut] = [d.shut, d.open]
      t.walls = [...t.walls.filter((p) => !d.open.includes(p)), ...d.shut]
      t.cover = [...t.cover.filter((p) => !d.open.includes(p)), ...d.shut]
    })
    const far = walk(t, at(30, 10))
    assert.ok(far.has(at(1, 11)), 'way ' + i)
    for (const c of t.calls!) assert.ok([1, -1, fieldWidth, -fieldWidth].some((d) => far.has(c.at + d)), c.who + ' way ' + i)
    t.doorways!.forEach((d, k) => {
      if (!(i >> k & 1)) return
      ;[d.open, d.shut] = [d.shut, d.open]
      t.walls = [...t.walls.filter((p) => !d.open.includes(p)), ...d.shut]
      t.cover = [...t.cover.filter((p) => !d.open.includes(p)), ...d.shut]
    })
  }
})
test('a voice calls whoever’s on their own, and says where they’ll go', () => {
  const { t } = inside()
  const lonely = at(6, 14)
  calm(t, lonely)
  assert.equal(wander(t), undefined, 'not in the first round')
  endTurn(t, quiet)
  const lost = wander(t)!
  assert.equal(lost.u, squad(t)[0])
  assert.ok(lost.route.length > 0 && lost.route.length <= pull)
  let from = lost.u.pos
  for (const p of lost.route) {
    assert.ok(passable(t.field, from, p) && !t.cover.includes(p))
    from = p
  }
  assert.match(callText(t)!, new RegExp(lost.call.who + ' is calling ' + lost.u.name))
  endTurn(t, quiet)
  assert.equal(lost.u.pos, lost.route.at(-1))
  assert.match(t.log, /voice/)
})
test('a friend beside them, or a knee on the floor, and they stay', () => {
  for (const how of ['friend', 'brace'] as const) {
    const { t } = inside()
    calm(t, at(6, 14))
    endTurn(t, quiet)
    const [me, other] = squad(t)
    if (how === 'friend') other.pos = at(6, 13)
    else me.guard = true
    assert.equal(wander(t), undefined, how)
    assert.match(callText(t)!, /staying put/)
    endTurn(t, quiet)
    assert.equal(me.pos, at(6, 14), how)
  }
})
test('answer one and it stops for good, and there’s one less of the caretaker', () => {
  const { g, t } = inside()
  calm(t, at(3, 19))
  const me = squad(t)[0], c = answerable(t, me)!
  assert.ok(c)
  const { hosts } = t
  act(t, 'secure')
  assert.ok(c.done && me.ap === 1 && t.hosts === hosts - 1)
  assert.equal(unanswered(t).length, 2)
  assert.equal(answerable(t, me), undefined)
  for (let i = 0; i < 3; i++) {
    endTurn(t, quiet)
    assert.notEqual(t.calling && t.calls![t.calling.call], c)
  }
  // Remembered on the way home, and in the last room.
  t.hosts = 0
  t.units.find((u) => u.leader)!.hp = 0
  assert.equal(result(t), 'won')
  comeHome(g, 'tale-heart', true, { tactical: t })
  assert.deepEqual(g.tale!.watch!.answered, [c.who])
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  const last = land(g, 'tale-stand')
  assert.deepEqual(last.calls!.filter((x) => x.done).map((x) => x.who), [c.who])
})
test('it’s the people you lost who call', () => {
  assert.deepEqual(callersFor({}), ['Vance', 'Post Forty', 'Halfway'])
  assert.equal(callersFor({ lost: [1] })[0], 'Hask')
  assert.deepEqual(callersFor({ choice: 'left', pods: 'pushed' }), ['Vance', 'Redline-9', 'Rusk'])
})
test('the heart can be won, careful or not', () => {
  for (const careful of [false, true]) for (let s = 1; s < 3; s++) {
    const { t } = inside('Captain', s)
    sortie(t, dice(s), 40, true, false, careful)
    if (careful) assert.equal(result(t), 'won')
    else assert.ok(living(t, false).length <= 6)
  }
})
