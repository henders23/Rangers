import assert from 'node:assert/strict'
import test from 'node:test'
import { act, canFinish, result } from '../src/tactics.ts'
import { settleSquad } from '../src/roster.ts'
import { dice, sortie } from './coyotes.ts'
import { aim, gunOrder, outcome, step } from '../src/battle.ts'
import { canKnock, cellDoor, knock } from '../src/sneak.ts'
import { newFounding, launch, settleFounding, foundingPage, jobs, partWay } from '../src/founding.ts'
import { opening } from '../src/after.ts'
import { start } from '../src/home.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { boarders, company, newTale, party, signOn } from '../src/tale.ts'
import { arrive, depart, free, goal } from '../src/voyage.ts'
import type { Campaign } from '../src/campaign.ts'

function reload(g: Campaign) {
  const saved = decodeCheckpoint(JSON.stringify(g))
  assert.ok(saved)
  signOn(saved)
  assert.deepEqual(saved.roster.members.map(m => m.hired), g.roster.members.map(m => m.hired))
  return saved
}
function win(g: Campaign, i: number) {
  const job = launch(g,i)!
  assert.ok(job)
  settleFounding(g,i,true,job.tactical,job.battle)
  delete g.tale!.news
  return reload(g)
}

for (const mode of ['Story', 'Captain', 'Coyote'] as const) test('four jobs, and then the story starts, on ' + mode, () => {
  let g = reload(newFounding(19, mode))
  const check = (leg: number, crew: number) => {
    assert.equal(g.tale!.founding!.leg, leg)
    assert.equal(company(g.tale!).length, crew)
    for (const tab of ['', 'ship', 'crew', 'map'] as const) assert.doesNotMatch(foundingPage(g, String, { ...start(), tab } as never), /undefined|NaN/)
  }
  assert.deepEqual(party(g), [0, 1])
  check(0, 2)
  g = win(g, 0)
  check(1, 3)
  assert.equal(launch(g, 8), undefined, 'one at a time, in order')
  g = win(g, 1)
  assert.equal(g.tale!.at, 'emberley')
  g = win(g, 8)
  check(3, 7)
  assert.deepEqual(party(g), [0, 1, 2, 3])
  // Moth’s a flight away, and there’s only the one place to go.
  assert.ok(free(g.tale!))
  assert.equal(depart(g, 'halfway'), undefined)
  const flight = depart(g, goal(g.tale!))!
  arrive(g, flight)
  assert.equal(g.tale!.at, 'reach')
  g = win(reload(g), 7)
  assert.equal(g.tale!.founding, undefined)
  assert.deepEqual(boarders(g.tale!), boarders(newTale().tale!))
  assert.equal(g.credits, 100 + 350 + 400)
})
test('losing one costs nothing but the time', () => {
  const g = newFounding(1, 'Story'), job = launch(g, 0)!.tactical!
  // Two of them, three drones, and two cutters who aren't there yet.
  assert.deepEqual([job.units.length, job.units.filter((u) => u.inbound).length],[7,2])
  assert.ok(job.objective >= 0 && job.recorder >= 0 && job.objective !== job.recorder)
  settleFounding(g, 0, false, job)
  assert.ok(reload(g).tale!.founding!.failed)
  assert.equal(g.credits, 100)
  assert.match(foundingPage(g, String, start()), /Have another go/)
})
test('each job says what it is, what it’s for and what it pays, and is followed by a moment aboard', () => {
  for (let n = 0; n < 4; n++) {
    const g = partWay(n), j = jobs[[0, 1, 8, 7][n]], page = foundingPage(g, String, start())
    for (const words of [j.title, j.goal]) assert.ok(page.includes(words), words)
    assert.ok(opening[[0, 1, 8, 7][n]].lines.length)
  }
})
test('a save from anywhere in the old opening is picked up at the nearest job', () => {
  for (const [stage, leg, dock] of [[0, 0], [1, 2, false], [2, 3, true], [4, 10, true], [6, 13, true]] as [number, number, boolean?][]) {
    const g = newFounding(4, 'Captain'), old = JSON.parse(JSON.stringify(g))
    old.tale.founding = { leg, stage, scrap: 0, dock, failed: false, at: undefined }
    if (stage > 5) { old.roster.slots = [0, 1, 2]; for (const i of [2, 3, 6, 10]) old.roster.members[i].hired = true }
    const back = decodeCheckpoint(JSON.stringify(old))
    assert.ok(back, 'stage ' + stage)
    assert.equal(!!back!.tale!.founding, stage < 6)
  }
})
for (const mode of ['Story', 'Captain', 'Coyote'] as const) test('Running on Fumes teaches a single railgun on ' + mode, () => {
  const g = win(newFounding(9, mode), 0)
  const b = launch(g, 1)!.battle!
  const d = b.battery!.d
  assert.equal(b.cap, 0)
  assert.equal(b.enemies[0].cap, 0)
  assert.equal(b.ammo, 0)
  for (const slot of [1, 2, 3]) {
    gunOrder(b, slot, true)
    gunOrder(b, slot, false)
  }
  assert.ok(b.paused)
  assert.equal(d.fired, 0)
  assert.ok(d.locks.every(lock => !lock))
  aim(b, 2)
  gunOrder(b, 0, false)
  step(b, 1)
  assert.ok(b.enemies[0].rooms[2].out)
  assert.equal(outcome(b), '')
  gunOrder(b, 0, true)
  step(b, 20)
  assert.equal(outcome(b), 'won')
  assert.equal(d.fired, 2)
  assert.equal(b.hp, b.began.hp)
  assert.equal(b.enemies[0].hp, 0)

  const run = launch(g, 1)!.battle!
  run.paused = false
  step(run, 30, () => 0.9)
  assert.equal(outcome(run), 'won')
  assert.ok(run.enemies[0].hp > 0)
})
test('older campaigns stay on their original route and still require full squads', () => {
  const g = reload(newTale())
  assert.equal(g.tale!.founding,undefined)
  g.roster.slots.pop()
  assert.equal(decodeCheckpoint(JSON.stringify(g)),undefined)
})
test('Brack can kick the cell door to draw a guard, but only the power board opens it', () => {
  const t = launch(win(win(newFounding(5, 'Captain'), 0), 1), 8)!.tactical!
  const [hask, brack] = t.units, door = cellDoor(t)
  hask.pos = door + (brack.pos > door ? -1 : 1) * (Math.abs(brack.pos - door) === 1 ? 1 : 32)
  assert.ok(!t.field!.open?.includes(door))
  assert.ok(canKnock(t))
  const before = JSON.stringify(t.sneak)
  knock(t)
  assert.notEqual(JSON.stringify(t.sneak), before)
  assert.ok(!canKnock(t), 'once a round')
  assert.equal(brack.held, true)
  hask.pos = t.objective + 1
  act(t, 'secure')
  assert.ok(!canKnock(t))
  assert.equal(t.wave, t.round + 3)
})
test('if Brack goes down on the way, Hask picks him up and carries him', () => {
  const t = launch(win(win(newFounding(5, 'Captain'), 0), 1), 8)!.tactical!
  const [hask, brack] = t.units
  t.units.splice(2)
  hask.pos = t.objective + 1
  act(t, 'secure')
  brack.hp = 0
  t.carrier = -1
  t.objective = brack.pos
  hask.pos = brack.pos - 1
  t.selected = 0
  act(t, 'secure')
  assert.equal(t.carrier, 1)
  assert.ok(brack.gone)
  hask.ap = 2
  hask.pos = t.exit
  act(t, 'secure')
  assert.equal(result(t), 'won')
})
test('losing before Brack is out doesn’t count as Brack being hurt', () => {
  const g = win(win(newFounding(5, 'Captain'), 0), 1), t = launch(g, 8)!.tactical!
  t.units[0].hp = 0
  assert.equal(result(t), 'lost')
  assert.deepEqual(settleSquad(g, t, false).map((l) => l.id), [1])
})
test('the dock is winnable by a squad that isn’t clever about it', () => {
  let won = 0
  for (let s = 0; s < 30; s++) won += Number(sortie(launch(win(win(newFounding(s, 'Captain'), 0), 1), 8)!.tactical!, dice(s)) === 'won')
  assert.ok(won >= 24, String(won))
})
