import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboardAction, conversationAt, fittings, funeral, mess, onDuty, rooms } from '../src/compartments.ts'
import { whereabouts } from '../src/below.ts'
import { details, messArt } from '../src/houseRules.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { posts } from '../src/posts.ts'
import { shipbook } from '../src/shipbook.ts'
import { waiting } from '../src/mess.ts'
import { newTale } from '../src/tale.ts'
import { pageOf, view } from './look.ts'

function home() {
  const g = newTale()
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  return g
}

test('every room is on the ship page, and looking round costs nothing', () => {
  const g = home(), before = JSON.stringify(g), list = view(g, { tab: 'ship', part: 'decks' })
  for (const [id, name, pic] of rooms) {
    // The mess is where the boarding party is, so that way's the crew page.
    assert.ok(list.includes(`data-act="${id === mess ? 't-tab:crew' : 't-room:' + id}"`))
    assert.ok(existsSync(new URL('../public/comic/' + pic + '.webp', import.meta.url)) && sceneAlt(pic))
    const page = id === mess ? view(g, { open: 'look' }) : view(g, { tab: 'ship', room: id, fold: 'look' })
    assert.ok(page.includes(`src="${id === mess ? messArt(g) : pic}"`), name)
    assert.equal(fittings(g, id).length, 3)
    for (const [label, line] of fittings(g, id)) assert.ok(page.includes(`<b>${label}.</b> ${line}`), label)
    assert.doesNotMatch(page, /undefined|NaN/)
  }
  assert.equal(JSON.stringify(g), before)
})

test('nothing on the ship links to a page that’s gone', () => {
  const g = home(), t = g.tale!, m = t.watch!
  Object.assign(t, { mission: 5, heard: ['supper-0', '5.supper-0'] })
  Object.assign(m, { bonds: ['1:2', '0:3'], clashes: 2, rival: [3, 0, 0, 0], patches: [{ mission: 1, hull: 51, job: 'tale-field' }] })
  g.roster.members[10].returns = g.day + 2
  t.heard.push(...waiting(t).map((id) => '5.' + id + '-0'))
  const pages = (['chat', 'jobs', 'log'] as const).map((open) => view(g, { open }))
  for (const sub of ['story', 'chose', 'done', 'kept', 'people']) pages.push(view(g, { open: 'log', sub }))
  for (let who = 0; who < 15; who++) for (const fold of ['file', 'pals']) pages.push(view(g, { who: pageOf(who), fold }))
  for (const { room } of posts(g)) pages.push(view(g, { tab: 'ship', room }))
  m.prisoner = 1
  pages.push(view(g), shipbook(g, 'captive', String))
  const links = new Set([...pages.join('').matchAll(/data-act="sb:([^"]+)"/g)].map((x) => x[1]))
  for (const to of ['captive', 'wake', 'sick-10', 'crane', 'book']) assert.ok(links.has(to), to)
  for (const to of links) {
    // What's true with everybody aboard isn't always true with one of them missing.
    m.prisoner = to === 'captive' || to === 'quarrel' ? 1 : -1
    if (to !== 'close') assert.ok(shipbook(g, to, String), to)
  }
})

for (const reply of ['voice', 'light']) test('Patrol Six · ' + reply, () => {
  let g = home()
  assert.match(shipbook(g, 'wake', String), new RegExp('data-act="aboard:' + reply))
  assert.ok(aboardAction(g, reply))
  assert.equal(aboardAction(g, reply), false)
  assert.equal(funeral(g), undefined)
  g = decodeCheckpoint(JSON.stringify(g))!
  Object.assign(g.tale!, { mission: 2, choice: 'stayed' })
  assert.equal(funeral(g)?.picture, 'room-glass')
  assert.ok(aboardAction(g, 'end'))
  assert.equal(aboardAction(g, 'end'), false)
  assert.match(fittings(g, 8)[2][1], reply === 'voice' ? /poppy/ : /scratches/)
  assert.equal(g.tale!.watch!.pages.length, 2)
})

test('late arrival can finish before the finale, with no prompts during a sortie', () => {
  const g = home(), t = g.tale!
  t.mission = 11
  t.step = 'table'
  assert.equal(funeral(g), undefined)
  t.step = 'home'
  assert.ok(aboardAction(g, 'light'))
  assert.ok(aboardAction(g, 'end'))
})

test('visits follow the patient, exclude prisoners and cannot be repeated during recovery', () => {
  const g = home(), t = g.tale!
  t.heard.push('supper-0','1-0','2-0','3-0')
  g.roster.members[10].returns = g.day + 2
  assert.equal(onDuty(g, 6), undefined)
  assert.equal(onDuty(g, 2)?.id, 10)
  t.watch!.prisoner = 10
  assert.equal(aboardAction(g, 'visit-10'), false)
  t.watch!.prisoner = -1
  assert.ok(aboardAction(g, 'visit-10'))
  assert.equal(aboardAction(g, 'visit-10'), false)
  g.day += 2
  assert.equal(aboardAction(g, 'visit-10'), false)
  // He's back at the table, so he isn't in the brig as well.
  assert.equal(whereabouts(g)[10], 'mess')
  assert.equal(onDuty(g, 6), undefined)
})

test('a cutting and route advice reflect actual ship and route state', () => {
  const g = home()
  assert.ok(aboardAction(g, 'plant'))
  assert.equal(aboardAction(g, 'plant'), false)
  assert.match(details(g)[1][1], /tomato/)
  g.hull = 31
  assert.equal(messArt(g), 'mess-hit')
  g.hull = 100
  assert.equal(messArt(g), 'mess-home')
  g.tale!.fuel = 0
  assert.match(conversationAt(g, 0, 4)![1], /need fuel/)
})
