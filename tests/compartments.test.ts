import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboardAction, conversationAt, door, fittings, funeral, onDuty, points, rooms } from '../src/compartments.ts'
import { details, messArt } from '../src/houseRules.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { shipbook } from '../src/shipbook.ts'
import { newTale } from '../src/tale.ts'

function home() {
  const g = newTale()
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  return g
}

test('the plan and bunk doors lead to every compartment and inspection costs nothing', () => {
  const g = home(), before = JSON.stringify(g)
  const plan = shipbook(g, 'plan', String), bunks = shipbook(g, 'quarters', String)
  for (const [i, [, pic]] of rooms.entries()) {
    for (const view of [plan, bunks]) assert.ok(view.includes('data-act="sb:' + door(i) + '"'))
    if (i === 4 || i === 7) continue
    assert.ok(existsSync(new URL('../public/comic/' + pic + '.webp', import.meta.url)))
    assert.ok(sceneAlt(pic))
    assert.equal(points[i].length, 3)
    for (const [j, [title]] of fittings(g, i).entries()) {
      const page = shipbook(g, i + '-' + j, String)
      assert.ok(page.includes('src="' + pic + '"'))
      assert.ok(page.includes(title + '" aria-pressed="true"'))
      assert.ok(page.includes('sb:plan'))
      assert.doesNotMatch(page, /undefined|NaN/)
    }
  }
  assert.equal(JSON.stringify(g), before)
})

for (const reply of ['voice', 'light']) test('Patrol Six · ' + reply, () => {
  let g = home()
  assert.equal(aboardAction(g, '8', reply), false)
  assert.ok(aboardAction(g, '5-2', reply))
  assert.equal(aboardAction(g, '5', reply), false)
  assert.equal(funeral(g), undefined)
  g = decodeCheckpoint(JSON.stringify(g))!
  Object.assign(g.tale!, { mission: 2, choice: 'stayed' })
  assert.equal(funeral(g)?.room, 9)
  assert.ok(aboardAction(g, '9', 'end'))
  assert.equal(aboardAction(g, '9', 'end'), false)
  assert.match(fittings(g, 8)[2][1], reply === 'voice' ? /poppy/ : /scratches/)
  assert.equal(g.tale!.watch!.pages.length, 2)
})

test('late arrival can finish before the finale, with no prompts during a sortie', () => {
  const g = home(), t = g.tale!
  t.mission = 11
  t.step = 'table'
  assert.equal(funeral(g), undefined)
  t.step = 'home'
  assert.ok(aboardAction(g, '5', 'light'))
  assert.ok(aboardAction(g, '9', 'end'))
})

test('visits follow the patient, exclude prisoners and cannot be repeated during recovery', () => {
  const g = home(), t = g.tale!
  t.heard.push('supper-0','1-0','2-0','3-0')
  g.roster.members[10].returns = g.day + 2
  assert.equal(onDuty(g, 6), undefined)
  assert.equal(onDuty(g, 2)?.id, 10)
  t.watch!.prisoner = 10
  assert.equal(aboardAction(g, '2', 'visit-10'), false)
  t.watch!.prisoner = -1
  assert.ok(aboardAction(g, '2', 'visit-10'))
  assert.equal(aboardAction(g, '2', 'visit-10'), false)
  g.day += 2
  assert.equal(aboardAction(g, '2', 'visit-10'), false)
  assert.equal(onDuty(g, 6)?.id, 10)
})

test('a cutting and route advice reflect actual ship and route state', () => {
  const g = home()
  assert.ok(aboardAction(g,'6-0','plant'))
  assert.equal(aboardAction(g,'6','plant'), false)
  assert.match(details(g)[1][1], /tomato/)
  g.hull = 31
  assert.equal(messArt(g), 'mess-hit')
  g.hull = 100
  assert.equal(messArt(g), 'mess-home')
  g.tale!.fuel = 0
  assert.match(conversationAt(g, 0, 4)![1], /need fuel/)
})
