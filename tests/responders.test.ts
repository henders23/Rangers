import { comics } from '../src/missions.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fight, newTale, read, unread } from '../src/tale.ts'
import { civilianScreen, responders, screenDelay } from '../src/responders.ts'
import { wordsOf, portrait, drawnFace } from '../src/pages.ts'
import { newFounding, dockOrder } from '../src/founding.ts'

test('the hospital shuttle remembers the opening decision after handover', () => {
  for (const choice of ['patients', 'cargo']) {
    const g = newFounding(41, 'Story'), t = g.tale!
    t.founding!.leg = 8
    t.founding!.stage = 3
    dockOrder(g, choice)
    t.founding!.stage = 6
    dockOrder(g, 'call')
    assert.equal(t.founding, undefined)
    assert.equal(t.heard.includes('ward-families'), choice === 'patients')
    assert.equal(responders(t).length, choice === 'patients' ? 1 : 0)
    t.heard = []
    assert.equal(responders(t).length, choice === 'patients' ? 1 : 0)
  }
})

test('only successful rescues answer and every responding group gets a line', () => {
  const t = newTale().tale!
  t.expired = ['tale-ash', 'tale-bread']
  t.choice = 'left'
  assert.deepEqual(civilianScreen(t), [])
  t.expired = []
  t.done = ['tale-ash','tale-ash','tale-bread','tale-call','tale-lift','tale-lamps']
  t.choice = 'stayed'
  read(t, 'ward-families')
  assert.equal(responders(t).length, 7)
  const lines = civilianScreen(t).flatMap(wordsOf)
  for (const [, line] of responders(t)) assert.ok(lines.includes(line))
  assert.equal(screenDelay(t), 3)
})

test('the civilian screen delays every pylon once, stacks with plans and resets on retry', () => {
  for (const plan of ['spear', 'sums', 'charge']) {
    const g = newTale(42), t = g.tale!
    Object.assign(t, { mission: 11, late: 'humans', plan })
    const timers = () => fight(g,'tale-shell').enemies.map(e => e.timer)
    const base = timers()
    assert.equal(base.length, 4)
    t.done.push('tale-ash')
    assert.deepEqual(timers(), base.map(n => n + 1))
    t.done.push('tale-bread','tale-call','tale-lift')
    for (let i = 0; i < 2; i++) assert.deepEqual(timers(), base.map(n => n + 3))
  }
})

test('interludes wait for news and play once', () => {
  for (const [mission, key] of [[1,'closingTime'], [3,'offWatch'], [5,'mending']] as const) {
    const t = newTale().tale!
    Object.assign(t, { mission, step: 'home', news: {} })
    assert.equal(unread(t), undefined)
    delete t.news
    assert.equal(unread(t), key)
    read(t, key)
    assert.equal(unread(t), undefined)
  }
})

test('a missing crewmate sits out the right scene without blocking the next call', () => {
  for (const [key, missing, art] of [['closingTime', 1, 'range-lesson'], ['offWatch', 3, 'pulse-check'], ['mending', 10, 'mended-sleeve']] as const) {
    const t = newTale().tale!, { beats } = comics[key]
    assert.equal(typeof beats, 'function')
    if (typeof beats !== 'function') throw Error(key)
    const total = key === 'offWatch' ? 3 : 2
    assert.equal(beats(t).length, total)
    t.watch!.prisoner = missing
    const available = beats(t)
    assert.equal(available.length, total - 1)
    assert.ok(!JSON.stringify(available).includes(art))
    t.watch!.prisoner = -1
    t.lost.push(missing)
    assert.deepEqual(beats(t), available)
  }
})

test('the battle assembly shows the tug only after Level Four and gives every illustration alt text', () => {
  const t = newTale().tale!, { beats } = comics.muster
  if (typeof beats !== 'function') throw Error('Missing muster')
  assert.ok(!JSON.stringify(beats(t)).includes('kits-tug'))
  t.done.push('tale-ash')
  assert.ok(JSON.stringify(beats(t)).includes('kits-tug'))
  for (const key of ['muster', 'closingTime', 'offWatch', 'mending', 'halfway', 'cost', 'redline']) {
    const reel = comics[key].beats
    for (const b of typeof reel === 'function' ? reel(t) : reel) {
      if ('cast' in b && b.illustration) assert.ok(sceneAlt(b.illustration), b.illustration)
      if ('caption' in b && b.picture) assert.ok(sceneAlt(b.picture), b.picture)
    }
  }
})

test('Munoz has one portrait at his post, on the radio and on the pipe', () => {
  for (const name of ['Munoz', 'Munoz, on the radio', 'Munoz, on the pipe']) {
    assert.equal(portrait(name), 'face-munoz')
    assert.equal(drawnFace(name), 'face-munoz')
  }
})
