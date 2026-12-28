import { act, canFinish, canSecure, living, result, updateSight } from '../src/tactics.ts'
import { settleSquad } from '../src/roster.ts'
import { dice, sortie } from './coyotes.ts'
import { aim, gunOrder, outcome, step } from '../src/battle.ts'
import { whereabouts } from '../src/below.ts'
import { shipNotice } from '../src/notices.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { newFounding, launch, options, settleFounding, dockOrder, foundingPage } from '../src/founding.ts'
import { start } from '../src/home.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { boarders, newTale, party, signOn } from '../src/tale.ts'
import { ringing } from '../src/briefs.ts'
import { verdict } from '../src/aims.ts'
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
  return reload(g)
}
test('two-person save survives a retry and has two reachable relays', () => {
  const g = reload(newFounding(1, 'Story'))
  assert.deepEqual(party(g),[0,1])
  const job = launch(g,0)!.tactical!
  assert.ok(job.objective >= 0 && job.recorder >= 0 && job.objective !== job.recorder)
  assert.equal(job.units.length,4)
  settleFounding(g,0,false,job)
  assert.ok(reload(g).tale!.founding!.failed)
  assert.equal(g.credits,100)
  assert.equal(launch(g,1),undefined)
  const b = launch(win(g,0),1)!.battle!
  assert.equal(b.cap,0)
  assert.ok(b.aim?.kind === 'through')
  b.aim.gone = b.aim.far
  assert.equal(verdict(b),'won')
})
for (const index of [4,5,6]) test('contract ' + index + ' leads to the public listing exactly once with recruits and purchases intact', () => {
  let g = newFounding(17,'Captain')
  for (const i of [0,1]) g = win(g,i)
  dockOrder(g,'armor')
  dockOrder(g,'armor')
  assert.equal(g.credits,200)
  assert.equal(g.hull,130)
  g = win(win(g,8),2)
  assert.deepEqual(boarders(g.tale!),[0,1,2])
  assert.equal(launch(g,3),undefined)
  dockOrder(g,index === 4 ? 'patients' : 'cargo')
  dockOrder(g,'cargo')
  assert.equal(g.credits,index === 4 ? 200 : 350)
  g = win(reload(g),3)
  assert.deepEqual(party(g),[0,1,2,3])
  assert.equal(foundingPage(g,x=>x).match(/data-act="t-job:/g)?.length,3)
  assert.match(foundingPage(g,x=>x,{...start(),job:String(index)}),new RegExp('data-act="found:'+index+'"'))
  g = win(g,index)
  assert.equal(launch(g,index),undefined)
  assert.equal(boarders(g.tale!).includes(10),false)
  assert.equal(launch(g,7)?.battle?.aim?.kind,'through')
  dockOrder(g,'call')
  assert.equal(g.tale!.founding?.stage,5)
  g = win(g,7)
  const before = g.credits
  dockOrder(g,'call')
  g = reload(g)
  assert.equal(g.credits,before + (index === 6 ? 200 : 100))
  assert.equal(g.tale!.founding,undefined)
  assert.ok(ringing(g.tale!))
  assert.deepEqual(boarders(g.tale!),boarders(newTale().tale!))
  assert.equal(g.level.armor,1)
  if (index === 5) assert.equal(g.roster.members[1].weapon,2)
})
test('older campaigns stay on their original route and still require full squads', () => {
  const g = reload(newTale())
  assert.equal(g.tale!.founding,undefined)
  g.roster.slots.pop()
  assert.equal(decodeCheckpoint(JSON.stringify(g)),undefined)
})

test('the company grows only after the contract and the calendar advances once', () => {
  let g = newFounding(23, 'Story')
  assert.deepEqual(Object.keys(whereabouts(g)), ['0','1'])
  g = win(g,0)
  assert.deepEqual(Object.keys(whereabouts(g)), ['0','1','4'])
  const b = launch(g,1)!.battle!
  b.elapsed = 1
  b.event = 'Engines working again.'
  assert.equal(shipNotice(b,'founding-1',new Set())?.[1],4)
  g = win(win(win(g,1),8),2)
  dockOrder(g,'patients')
  g = win(g,3)
  assert.ok(!Object.hasOwn(whereabouts(g),9))
  const before = g.day
  settleFounding(g,4,false)
  assert.equal(g.day,before)
  g = win(g,4)
  assert.equal(g.day,before + 1)
  assert.ok(!Object.hasOwn(whereabouts(g),10))
  g = win(g,7)
  assert.ok(Object.hasOwn(whereabouts(g),9))
  const history = g.tale!.watch!.pages.map(p=>p.picture)
  assert.deepEqual(history,['yard-launch','yard-carried','room-ward','yard-grist','crew-dutch','yard-juno','hand4'])
  settleFounding(g,4,true)
  assert.equal(g.day,before + 4)
  assert.doesNotMatch(foundingPage(g,String),/Skarn|Vance/)
})

test('first watch scales with difficulty and the rescue awards exactly one ninth berth', () => {
  for (const [mode, distance] of [['Story',12],['Captain',16],['Coyote',20]] as const) {
    const g = newFounding(7,mode)
    for (const index of [0,1,8,2,3,6]) {
      if (index === 3) dockOrder(g,'patients')
      settleFounding(g,index,true)
    }
    const order = foundingPage(g,String)
    assert.match(order,/8 crew total/)
    assert.doesNotMatch(order,/Moth|who10|AX-4|who5|Ossa|Psalm/)
    const b = launch(g,7)!.battle!
    assert.ok(b.aim?.kind==='through')
    assert.equal(b.aim.far,distance)
    settleFounding(g,7,false)
    assert.equal(launch(reload(g),7)?.mission.title,'One life sign')
    b.aim.gone = distance
    assert.equal(verdict(b),'won')
    settleFounding(g,7,true,undefined,b)
    assert.match(foundingPage(g,String),/9 crew total/)
    assert.ok(!launch(g,7))
    dockOrder(g,'call')
    assert.deepEqual(Object.keys(whereabouts(reload(g))).map(Number),[0,1,2,3,4,6,9,10])
  }
})

test('yard plating is optional, carries through a retry and cannot be bought twice', () => {
  const g = win(newFounding(7, 'Story'), 0)
  assert.match(foundingPage(g, String), /fit:armor/)
  dockOrder(g, 'armor')
  assert.equal(g.credits, 0)
  const b = launch(reload(g), 1)!.battle!
  assert.equal(b.began.hull, 90)
  assert.equal(b.began.max, 130)
  settleFounding(g, 1, false)
  const retry = launch(reload(g), 1)!.battle!
  assert.deepEqual(retry.began, b.began)
  const station = win(g, 1)
  dockOrder(station, 'armor')
  assert.equal(station.credits, 250)
  assert.equal(station.level.armor, 1)
  assert.equal(station.hull, 130)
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

  const station = win(win(win(g, 1), 8), 2)
  dockOrder(station, 'patients')
  const next = launch(win(station, 3), 4)!.battle!
  assert.equal(next.cap, 2)
  assert.ok(next.watchPlan)
  gunOrder(next, 1, false)
  assert.equal(next.battery!.d.fired, 1)
})

test('Hask goes in alone, frees Brack halfway, and then it’s Brack who has to get out', () => {
  const g = win(win(newFounding(5, 'Captain'), 0), 1)
  assert.equal(launch(g, 2), undefined)
  assert.match(foundingPage(g, String), /start with Hask alone.*found:8/s)
  const t = launch(g, 8)!.tactical!
  const [hask, brack] = t.units
  assert.deepEqual([hask.id, brack.id, brack.held, brack.hp], [1, 0, true, 0])
  assert.equal(living(t, false).length, 1)
  assert.equal(result(t), '')
  // Nobody left to fight isn't the end of it while he's still in there.
  for (const u of t.units) if (u.hostile) u.hp = 0
  assert.ok(!canFinish(t))
  hask.pos = t.objective + 1
  updateSight(t)
  act(t, 'secure')
  assert.equal(brack.hp, brack.max)
  assert.equal(t.carrier, 0)
  assert.equal(t.units.at(-1)!.called, true)
  hask.pos = t.exit
  assert.ok(!canSecure(t))
  hask.pos = t.exit + 1
  brack.pos = t.exit
  t.selected = 1
  act(t, 'secure')
  assert.equal(result(t), 'won')
  settleFounding(g, 8, true, t)
  assert.equal(g.tale!.founding!.stage, 2)
  assert.ok(reload(g).tale!.founding!.dock)
  assert.equal(launch(g, 8), undefined)
  assert.ok(launch(g, 2))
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
test('a save from before the dock job plays it next, and later saves skip it', () => {
  const g = win(win(newFounding(3, 'Story'), 0), 1)
  delete g.tale!.founding!.dock
  assert.deepEqual(options(reload(g).tale!.founding!), [8])
  assert.deepEqual(options({ stage: 3, scrap: 0, care: 'cargo', contract: '', failed: false }), [3])
})
