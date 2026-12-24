import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { newGame, resolve } from '../src/campaign.ts'
import { heightAt, fieldCells, passable, uphill } from '../src/battlefield.ts'
import { Interior } from '../src/interior.ts'
import { contracts, raidKeys, raids, setPieces, strikeTeam, type Raid, type StoryPlan } from '../src/operations.ts'
import { bindings, parseOptions } from '../src/preferences.ts'
import { hire, settleSquad } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { TacticalCamera, views } from '../src/tacticalCamera.ts'
import { pose, sequence, tileX, tileZ } from '../src/playback.ts'
import {
  act, canStrike, distance, endTurn, living, moves, result, strike, updateSight,
} from '../src/tactics.ts'

const hit = () => 0, miss = () => 0.999

function deploy(raid: Raid | StoryPlan) {
  const g = newGame()
  hire(g, 3)
  return strike(g, raid)
}

test('every strike map connects both decks through stairs, including both entry points', () => {
  const plans = { ...raids, ...setPieces }
  const camera = new TacticalCamera()
  for (const raid of [...raidKeys, ...Object.keys(setPieces) as (keyof typeof setPieces)[]]) {
    const t = deploy(raid), f = t.field!, plan: { stairs?: number[]; levels?: string[] } = plans[raid]
    assert.equal(plans[raid].rows.length, 12)
    assert.ok(plans[raid].rows.every(row => row.length === 16))
    assert.equal(new Set(t.units.map(u => u.pos)).size, raid === 'toll' || raid === 'ninth' ? 13 : 'alone' in plans[raid] ? 8 : 10)
    assert.equal(f.steps.length, plan.levels ? plan.levels.join('').split('-').length - 1 : plan.stairs!.length * 2)
    assert.ok(f.steps.every((p) => uphill(f, p)), raid + ' has stairs to nowhere')
    const seen = new Set([t.exit])
    for (const p of seen)
      for (const q of [p - 1, p + 1, p - 16, p + 16]) {
        if (!fieldCells.includes(q) || distance(p, q, f) !== 1 || !passable(f, p, q)) continue
        if (!t.cover.includes(q) || f.doors.includes(q)) seen.add(q)
      }
    assert.ok(t.units.every(u => seen.has(u.pos)))
    assert.ok([t.recorder, t.objective].every(p => p < 0 || seen.has(p)))
    for (const p of f.steps) assert.ok(seen.has(p))
    camera.field = f
    for (const view of views) for (let i = 0; i < 4; i++) {
      camera.rotation = i
      camera.frame(view)
      for (const p of fieldCells) {
        const { x, y } = camera.project(tileX(p, f), heightAt(f, p), tileZ(p, f))
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
      }
    }
  }
})

test('no climbing or striking through a riser, with smooth animated steps up the stairs', () => {
  const t = deploy('sabotage'), f = t.field!
  const ranger = t.units[0], robot = t.units[4]
  ranger.pos = 25
  robot.pos = 26
  updateSight(t)
  assert.ok(!canStrike(t, robot))
  assert.ok(!passable(f, 25, 26))
  assert.ok(!passable(f, 25, 41))
  ranger.pos = 39
  updateSight(t)
  assert.ok(moves(t, ranger).includes(42))
  act(t, 'move', 42)
  assert.equal(ranger.pos, 42)
  const track = sequence(t.cues)
  const mid = pose(t, 0, track, track.duration / 2)
  assert.ok(mid.y > 0.24 && mid.y < 0.72)
  assert.equal(pose(t, 0, track, track.duration).y, 0.96)
})

test('a reserve joins only if hired and fit, with their own progression and a remappable key', () => {
  const g = newGame()
  assert.deepEqual(strikeTeam(g), [0, 1, 3, 2])
  hire(g, 4)
  g.roster.members[2].returns = g.day + 2
  assert.deepEqual(strikeTeam(g), [0, 1, 3, 4])
  const t = strike(g, 'hunt')
  assert.equal(t.units[3].name, 'Sira')
  settleSquad(g, t, true)
  assert.equal(g.roster.members[4].xp, 20)
  assert.equal(g.roster.members[2].xp, 0)
  assert.deepEqual(g.roster.slots, [0, 1, 3])
  const old = { ...bindings, first: 'Digit4', fourth: undefined }
  const prefs = parseOptions(JSON.stringify({ keys: old }))
  assert.equal(prefs.keys.first, 'Digit4')
  assert.notEqual(prefs.keys.fourth, 'Digit4')
})

test('a wave arrives once, holds an occupied entry and waits for its next attack phase', () => {
  const t = deploy('hostage')
  endTurn(t, miss)
  assert.equal(living(t, true).length, 4)
  const reserve = t.units[8]
  t.units[0].pos = reserve.pos
  updateSight(t)
  endTurn(t, miss)
  assert.equal(t.round, 3)
  assert.equal(living(t, true).length, 5)
  assert.equal(reserve.hp, 0)
  assert.ok(!t.cues.some(c => c.actor >= 8))
  t.units[0].pos = 33
  updateSight(t)
  endTurn(t, miss)
  assert.equal(living(t, true).length, 6)
  reserve.hp = 0
  endTurn(t, miss)
  assert.equal(reserve.hp, 0)
})

test('electricity damages either side, drops a carried hostage and shuts down after demolition', () => {
  for (const action of ['break', 'grenade'] as const) {
    const t = deploy('hostage'), f = t.field!
    const [ranger, kesh] = t.units
    const blade = t.units[4]
    ranger.pos = f.live[0]
    ranger.hp = 3
    t.carrier = ranger.id
    t.objective = t.exit
    blade.pos = f.live[1]
    blade.suppressed = true
    updateSight(t)
    endTurn(t, miss)
    assert.equal(t.carrier, -1)
    assert.equal(t.objective, ranger.pos)
    assert.equal(blade.hp, blade.max - 3)
    kesh.pos = f.generator - 2
    t.selected = 1
    updateSight(t)
    act(t, action, f.generator)
    assert.ok(!t.cover.includes(f.generator))
    assert.equal(f.live.length, 0)
    assert.ok(f.broken.includes(f.generator))
  }
})

// Exercise complete routes with the real AP budget, line of sight, AI and
// stairs. Fix hit rolls so movement regressions cannot hide behind luck.
type Order = [number, 'shoot' | 'melee' | 'move' | 'secure', number] | 'end'
function run(raid: Raid, orders: Order[]) {
  const t = deploy(raid)
  for (const cmd of orders) {
    if (cmd === 'end') endTurn(t, miss)
    else {
      const [i, action, p] = cmd
      t.selected = i
      const ap = t.units[i].ap
      act(t, action, p, hit)
      assert.equal(t.units[i].ap, ap - 1, raid + ' round ' + t.round + ' ' + cmd)
    }
  }
  assert.equal(result(t), 'won')
  return t
}

test('Blackout Protocol requires both relays and a climb', () => {
  const t = run('sabotage', [
    [1,'move',85], [1,'secure',0], 'end', [1,'shoot',7], [1,'shoot',7], 'end',
    [1,'shoot',6], [1,'shoot',6], 'end', [1,'melee',4], [1,'melee',4], 'end',
    [1,'melee',4], [1,'move',55], 'end', [1,'shoot',5], [1,'shoot',5], 'end',
    [1,'shoot',8], [1,'shoot',8], 'end', [1,'shoot',8], [1,'shoot',8], 'end',
    [1,'shoot',9], [1,'shoot',9], 'end', [1,'move',42], 'end', [1,'move',45], [1,'secure',0],
  ])
  assert.equal(t.units[1].support, 2)
})

test('with anybody left alive, the second relay still has to be held for two rounds', () => {
  const t = deploy('sabotage')
  for (const u of t.units) if (u.hostile) u.hp = Number(u.inbound = false)
  t.selected = 1
  t.units[1].pos = 85
  act(t, 'secure', 0, hit)
  const last = t.units[9]
  Object.assign(last, { hp: 1, pos: 159 })
  t.units[1].pos = t.objective
  t.units[1].ap = 2
  act(t, 'secure', 0, hit)
  assert.equal(t.units[1].support, 2)
  assert.equal(t.fuse, t.round + 2)
  assert.equal(result(t), '')
  endTurn(t, miss)
  assert.equal(result(t), '')
  endTurn(t, miss)
  assert.equal(t.fuse, t.round)
  assert.equal(result(t), 'won')
})

test('Red Corsair can end before the wave with surviving guards', () => {
  const t = deploy('hunt')
  const captain = t.units.find((u) => u.leader)!
  assert.equal(t.wave, 2)
  assert.ok(living(t, true).length >= 4)
  assert.equal(result(t), '')
  captain.hp = 0
  assert.ok(living(t, true).length >= 3)
  assert.equal(result(t), 'won')
})

test('A Life in Glass requires returning to the airlock with the navigator', () => {
  const t = deploy('hostage')
  t.selected = 1
  for (const u of t.units) if (u.hostile) u.hp = Number(u.inbound = false)
  t.units[1].pos = t.objective
  updateSight(t)
  act(t, 'secure', 0, hit)
  assert.equal(t.carrier, t.units[1].id)
  assert.equal(result(t), '')
  act(t, 'secure', 0, hit)
  assert.equal(result(t), '')
  t.units[1].pos = t.exit
  updateSight(t)
  act(t, 'secure', 0, hit)
  assert.equal(result(t), 'won')
  assert.equal(t.units[1].pos, t.exit)
  assert.equal(t.units[1].id, t.carrier)
})

test('station contracts pay once per launch and preserve story and saves', () => {
  const g = newGame()
  for (const key of raidKeys) {
    const m = contracts(g).find(job => job.raid === key)!
    const before = g.credits
    resolve(g, { ...m, reward: 100000 }, true, g.hull)
    resolve(g, m, true, g.hull)
    assert.equal(g.credits, before + m.reward)
    assert.deepEqual(g.completed, [])
    assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  }
  assert.equal(g.day, 4)
  // Done is done, until somebody rebuilds.
  assert.deepEqual(contracts(g), [])
  g.day = 30
  assert.equal(contracts(g).length, 3)
  assert.notEqual(contracts(g)[0].briefing, contracts(newGame())[0].briefing)
})

test('a squad that will not move is ranged by a mortar, and can move, pin or kill its way out', () => {
  const arrange = () => {
    const t = deploy('hunt')
    t.walls = []
    t.cover = []
    for (const u of t.units) if (u.hostile) Object.assign(u, { inbound: false, hp: 0 })
    const foe = t.units[4]
    Object.assign(foe, { hp: 20, max: 20, alert: true, pos: 40, speed: 0, power: 0 })
    const chief = t.units.find((u) => u.leader)
    if (chief) Object.assign(chief, { hp: 20, pos: 15, speed: 0, power: 0 })
    updateSight(t)
    for (let i = 0; i < 3; i++) {
      assert.equal(t.mortar, -1)
      endTurn(t, miss)
    }
    assert.ok(t.mortar >= 0)
    assert.match(t.log, /Mortar ranging/)
    return { t, foe, mark: t.units.find((u) => u.pos === t.mortar)! }
  }
  const stay = arrange(), hp = stay.mark.hp
  endTurn(stay.t, miss)
  assert.equal(hp - stay.mark.hp, 4)
  assert.equal(stay.t.cues.filter((c) => c.kind === 'blast').length, 1)
  const run = arrange(), before = run.t.units.slice(0, 4).map((u) => u.hp)
  run.t.units.slice(0, 4).forEach((u, i) => (u.pos = 176 + i))
  endTurn(run.t, miss)
  assert.deepEqual(run.t.units.slice(0, 4).map((u) => u.hp), before)
  const pin = arrange()
  pin.foe.suppressed = true
  endTurn(pin.t, miss)
  assert.equal(pin.mark.hp, hp)
})

test('all strike scenes render ten actors, electrical arcs and gallery props within instance budgets', () => {
  const interior = new Interior()
  const stage = new T.Group()
  for (const r of raidKeys) {
    const t = deploy(r)
    for (const light of [true, false]) {
      interior.mount(stage, t, 'vanguard', light, true)
      interior.film(t, light)
      interior.closeup(t, sequence([]), 0, 1)
      stage.traverse(obj => {
        if (obj instanceof T.InstancedMesh) {
          assert.ok(obj.count <= obj.instanceMatrix.count)
          assert.ok(obj.instanceMatrix.array.every(Number.isFinite))
        }
      })
    }
  }
})

test('rifles track elevation during the shot and settle after firing', () => {
  const t = deploy('hunt')
  t.units[5].pos = 92
  t.selected = 1
  act(t, 'move', 85)
  t.cues = []
  act(t, 'shoot', 5, hit)
  const cue = t.cues[0]
  assert.ok(cue.kind === 'fire')
  const film = sequence([cue], true)
  const angle = pose(t, 1, film, film.duration * 0.3).pitch
  assert.ok(Math.abs(angle - Math.atan2(0.96, 7)) < 1e-6)
  assert.equal(pose(t, 1, film, film.duration).pitch, 0)
  const reply = sequence([{ ...cue, actor: 5, target: 1, from: cue.to, to: cue.from }], true)
  assert.equal(pose(t, 5, reply, reply.duration * 0.3).pitch, -angle)
})

test('the hunt has a clock, and a rescue stops counting once somebody is carried', () => {
  const g = newGame()
  const t = strike(g, 'hunt')
  assert.ok(t.limit > 0)
  t.round = t.limit
  assert.equal(result(t), '')
  t.round++
  assert.equal(result(t), 'lost')
  t.units.find((u) => u.leader)!.hp = 0
  t.round = t.limit
  assert.equal(result(t), 'won')
  assert.equal(strike(g, 'sabotage').limit, 0)
})
