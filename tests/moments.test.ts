import assert from 'node:assert/strict'
import test from 'node:test'
import { act, bolts, chance, endTurn, eyeing, flimsy, lasts, living, moves, shield, spotted, sturdy, visible, type Tactical } from '../src/tactics.ts'
import { decks, land, newTale, signOn } from '../src/tale.ts'
import { before, harmless, takeBack } from '../src/undo.ts'
import { Overheard, sideOf } from '../src/shouts.ts'
import { moment } from '../src/moments.ts'
import { range as yard } from './range.ts'

function deck(id: string, seed = 1) {
  const g = newTale(seed, 'Captain')
  Object.assign(g.tale!, { mission: 8, step: 'work', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared' })
  signOn(g)
  return land(g, id)
}
// Somebody behind something that can break, and somebody shooting at it from the far side.
function range(id = yard as string) {
  const t = deck(id)
  const u = t.units[0], v = t.units.find((e) => e.hostile && !e.inbound)!
  for (const crate of t.cover.filter((p) => flimsy(t, p)))
    for (const [a, b] of [[-3, 1], [3, -1]]) {
      const from = crate + a, to = crate + b
      if (Math.floor(from / 16) !== Math.floor(to / 16) && t.walls.includes(from)) continue
      u.pos = from
      v.pos = to
      v.alert = true
      if (!t.cover.includes(from) && !t.cover.includes(to) && visible(t, from, to) && shield(t, from, to) === crate) return { t, u, v, crate }
    }
  throw new Error('nowhere to stand')
}

test('Cover stops a few rounds and then stops stopping them', () => {
  const { t, u, crate } = range()
  t.selected = 0
  t.field!.sight = new Set(Array.from({ length: 1200 }, (_, i) => i))
  const target = t.units.findIndex((e) => e.hostile && !e.inbound), hp = t.units[target].hp
  let shots = 0
  while (t.cover.includes(crate) && shots < 9) {
    u.ap = 2
    t.selected = 0
    t.cues = []
    // Just unlucky enough that it's the crate that gets it.
    act(t, 'shoot', target, () => (chance(t, u, t.units[target]) + 0.5) / 100)
    const cue = t.cues.find((c) => c.kind === 'fire')
    if (cue?.kind === 'fire' && cue.struck === 'cover') assert.equal(cue.behind, crate)
    shots++
  }
  assert.ok(shots >= 2 && shots <= 6, 'took ' + shots)
  assert.ok(t.field!.broken.includes(crate))
  assert.equal(t.units[target].hp, hp)
})

test('Nothing you’ve come for gets shot to bits by accident', () => {
  for (const id of Object.keys(decks)) {
    const t = deck(id)
    for (const p of t.cover.filter((q) => flimsy(t, q))) {
      assert.ok(!t.walls.includes(p) && !t.field!.doors.includes(p) && !t.field!.tanks.includes(p) && p !== t.objective && p !== t.field!.generator && !t.task?.spots.includes(p), id)
      assert.equal(lasts(t, p), sturdy(t))
    }
  }
})

test('A move can be taken back, but not a look', () => {
  let back = 0, looked = 0
  for (const id of [yard, 'tale-ash', 'tale-city', 'tale-docks']) {
    const t = deck(id), known = new Set(t.field!.sight)
    for (const p of moves(t, t.units[t.selected])) {
      const was = before(t), all = JSON.stringify([t.units, t.field!.sight.size])
      act(t, 'move', p)
      const fresh = [...t.field!.sight].some((q) => !known.has(q))
      if (!harmless(t, was, known)) {
        looked++
        Object.assign(t.units[was.who], { pos: was.pos, ap: was.ap })
        t.selected = was.selected
        t.field!.sight = new Set(was.sight)
        continue
      }
      assert.ok(!fresh)
      takeBack(t, was)
      assert.equal(JSON.stringify([t.units, t.field!.sight.size]), all)
      back++
    }
  }
  assert.ok(back > 8 && looked > 20, back + ' back, ' + looked + ' looked')
})

test('Losing the boss shakes the rest, and the hurt ones run once', () => {
  let ran = 0
  for (let seed = 1; seed < 6; seed++) {
    const t = deck(yard, seed), boss = t.units.find((e) => e.leader)!
    const mate = t.units.find((e) => e.hostile && !e.leader && !e.inbound && e.range > 1)!
    // On open floor, so it's only about the nerves.
    t.cover = []
    t.walls = []
    mate.pos = 1
    boss.pos = mate.pos + 1
    boss.hp = 1
    boss.alert = mate.alert = true
    mate.hp = 1
    t.units[0].pos = mate.pos + 3
    t.field!.sight.add(boss.pos).add(mate.pos)
    t.units[0].ap = 2
    t.selected = 0
    act(t, 'shoot', t.units.indexOf(boss), () => 0)
    if (boss.hp) continue
    // Some of them put their hands up there and then.
    assert.ok(mate.shaken)
    mate.yielded = false
    assert.ok(bolts(t, mate))
    endTurn(t, () => 0.99)
    ran += Number(mate.ran)
    assert.ok(!mate.hp || !mate.shaken)
    mate.shaken = true
    assert.ok(!bolts(t, mate) || !mate.ran)
  }
  assert.ok(ran > 0)
})

test('Whoever they’re said to be after is usually who they shoot', () => {
  let right = 0, all = 0
  for (const id of Object.keys(decks)) for (let seed = 1; seed < 3; seed++) {
    const t = deck(id, seed)
    for (let round = 0; round < 4 && living(t, false).length; round++) {
      const said = new Map(living(t, true).filter((e) => spotted(t, e.pos)).flatMap((e) => { const m = eyeing(t, e); return m ? [[t.units.indexOf(e), t.units.indexOf(m)] as const] : [] }))
      t.cues = []
      endTurn(t, () => 0.99)
      for (const c of t.cues) if (c.kind === 'fire' && said.has(c.actor) && !c.reaction) {
        all++
        right += Number(said.get(c.actor) === c.target)
      }
    }
  }
  assert.ok(all > 20 && right / all > 0.65, right + ' of ' + all)
})

test('They shout about what happened, in their own way, and not all the time', () => {
  const voices = new Set<string>()
  for (const id of Object.keys(decks)) {
    const t = deck(id), them = new Overheard()
    let said = 0, turns = 0
    for (const e of t.units) if (e.hostile) voices.add(sideOf(t, e))
    for (; turns < 8 && living(t, false).length; turns++) {
      t.cues = []
      endTurn(t, () => 0.5)
      for (const s of them.listen(t, t.cues, () => true)) {
        assert.ok(t.units[s.who].hostile && t.units[s.who].hp > 0 && s.text.length < 48)
        said++
      }
    }
    assert.ok(said <= turns, id)
  }
  assert.deepEqual([...voices].sort(), ['glass', 'human', 'krell', 'machine'])
})

test('A crewmate going down stops everything, once', () => {
  const t = deck(yard) as Tactical, foe = t.units.findIndex((e) => e.hostile)
  t.units[1].hp = 0
  const cues = [{ kind: 'fire', actor: foe, from: 1, to: 2, target: 1, hit: true, down: true }] as Tactical['cues']
  const m = moment(t, cues, new Set())
  assert.equal(m?.kind, 'fallen')
  assert.notEqual(m!.who, t.units[1].id)
  assert.equal(moment(t, cues, new Set(['fallen'])), undefined)
  assert.equal(moment(t, [], new Set()), undefined)
})
