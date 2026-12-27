import { whereabouts } from '../src/below.ts'
import { shipNotice } from '../src/notices.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { newFounding, launch, settleFounding, dockOrder, foundingPage } from '../src/founding.ts'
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
  g = win(g,2)
  assert.deepEqual(boarders(g.tale!),[0,1,2])
  assert.equal(launch(g,3),undefined)
  dockOrder(g,index === 4 ? 'patients' : 'cargo')
  dockOrder(g,'cargo')
  assert.equal(g.credits,index === 4 ? 200 : 350)
  g = win(reload(g),3)
  assert.deepEqual(party(g),[0,1,2,3])
  assert.equal(foundingPage(g,x=>x).match(/data-act="found:/g)?.length,3)
  g = win(g,index)
  assert.equal(launch(g,index),undefined)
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
  g = win(win(g,1),2)
  dockOrder(g,'patients')
  g = win(g,3)
  assert.ok(!Object.hasOwn(whereabouts(g),9))
  const before = g.day
  settleFounding(g,4,false)
  assert.equal(g.day,before)
  g = win(g,4)
  assert.equal(g.day,before + 1 + 6*365 + 2)
  assert.ok(Object.hasOwn(whereabouts(g),9))
  const history = g.tale!.watch!.pages.map(p=>p.picture)
  assert.deepEqual(history,['yard-launch','room-ward','yard-grist','crew-dutch','yard-juno','hand4'])
  settleFounding(g,4,true)
  assert.equal(g.day,before + 1 + 6*365 + 2)
  assert.doesNotMatch(foundingPage(g,String),/Skarn|Vance/)
})
