import test from 'node:test'
import assert from 'node:assert/strict'
import { atRest, inertia, impactClock, railCharge, travel } from '../src/duel/weight.ts'
import { fire, newDuel } from '../src/duel/combat.ts'
import { mark } from '../src/duel/hull.ts'
import { newGame, repair } from '../src/campaign.ts'
import { dockOrder, newFounding, settleFounding } from '../src/founding.ts'

test('rail charge and accelerating missiles keep the same impact deadline', () => {
  assert.equal(travel(0, railCharge), 0)
  assert.ok(travel(2, 0.5) < 0.4)
  for (const slot of [0, 1, 2, 3]) {
    assert.equal(travel(slot, 0), 0)
    assert.equal(travel(slot, 1), 1)
    for (let i = 1; i <= 20; i++) assert.ok(travel(slot, i/20) > travel(slot, (i-1)/20) || (slot === 0 && i/20 <= railCharge))
  }
})

test('recoil waits for discharge, freezes with the clock and only pushes the target on contact', () => {
  const motion = inertia(), d = newDuel()
  d.charges[0] = 1
  const e = fire(d, 0)!
  motion.kick(e, 0)
  assert.deepEqual(motion.sample(0.08), atRest())
  const frame = motion.sample(0.26)
  assert.ok(frame[0][0] < -5)
  assert.equal(frame[1][0], 0)
  assert.deepEqual(motion.sample(0.26), frame)
  motion.kick({ ...e, type: 'impact', breach: true }, 0.55)
  assert.ok(motion.sample(0.7)[1][0] > 6)
  assert.deepEqual(motion.sample(2), atRest())
  motion.kick({ ...e, type: 'impact', shot: { ...e.shot, miss: true } }, 2)
  assert.deepEqual(motion.sample(2.1), atRest())
})

test('partial repairs replace damaged plates and the station clears all scars', () => {
  const g = newGame()
  for (let i = 0; i < 4; i++) mark(g.plates, 0, 'Bridge', 0)
  g.hull = 60
  g.credits = 60
  repair(g)
  assert.equal(g.plates.length, 2)
  g.credits = 60
  repair(g)
  assert.equal(g.plates.length, 0)
  const first = newFounding(2, 'Story')
  settleFounding(first, 0, true)
  dockOrder(first, 'patch')
  mark(first.plates, 0, 'Weapons', 0)
  settleFounding(first, 1, true)
  assert.equal(first.plates.length, 0)
})

test('only major penetrating hits slow combat, with a cooldown and reset on contact changes', () => {
  const clock = impactClock(), d = newDuel()
  d.charges[2] = 1
  const shot = fire(d,2)!
  const hit = {...shot,type:'impact' as const,breach:true}
  for (const event of [shot, {...hit,breach:false}, {...hit,shot:{...hit.shot,miss:true}}, {...hit,shot:{...hit.shot,slot:0}}]) {
    clock.hit(event)
    assert.equal(clock.advance(0.1,false),0.1)
  }
  clock.hit(hit)
  assert.equal(clock.advance(3,true),0)
  assert.ok(clock.advance(0.1,false) < 0.03)
  clock.advance(1,false)
  clock.hit(hit)
  assert.equal(clock.advance(0.1,false),0.1)
  clock.advance(4,false)
  clock.hit({...hit,disabled:true,shot:{...hit.shot,slot:0}})
  assert.ok(clock.advance(0.1,false) < 0.03)
  clock.reset()
  assert.equal(clock.advance(0.1,false),0.1)
})

test('impact timing is independent of frame rate and never catches up in a burst', () => {
  const d = newDuel()
  d.charges[0] = 1
  const shot = fire(d,0)!
  const simulate = (frames:number) => {
    const clock = impactClock()
    clock.hit({...shot,type:'impact',breach:true,shot:{...shot.shot,heavy:true}})
    let total = 0
    for (let i=0;i<frames;i++) {
      const dt = clock.advance(1/frames,false)
      assert.ok(dt > 0 && dt <= 1/frames + 1e-10)
      total += dt
    }
    return total
  }
  assert.ok(simulate(1) < 0.7)
  assert.ok(Math.abs(simulate(1) - simulate(120)) < 1e-9)
})
