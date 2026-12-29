import test from 'node:test'
import assert from 'node:assert/strict'
import { cost } from '../src/act2.ts'
import { dampening, muster } from '../src/act4.ts'
import { timingOf } from '../src/cinematics.ts'
import { flyOnChart, localPath } from '../src/localFlight.ts'
import { comics } from '../src/missions.ts'
import { captionPage, type Beat } from '../src/pages.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { worlds, routes } from '../src/starmap.ts'
import { newTale } from '../src/tale.ts'

function art(beats: Beat[]) {
  return beats.map(b => 'caption' in b ? b.picture : 'cast' in b ? b.illustration : b.panels[b.shown].art)
}

test('Halfway goes silent after Nell loses the signal', () => {
  const cuts = cost.filter(b => timingOf(b))
  assert.deepEqual(art(cuts), ['market-close','nell-calling','nell-listens','halfway-cut','halfway-gone','tin-kestrel'])
  for (const b of cuts.slice(3)) {
    assert.equal(timingOf(b)?.score, '')
    assert.equal(timingOf(b)?.cue, undefined)
    assert.ok('caption' in b && !b.caption.length)
  }
})

test('the convoy goes dark before the scale reveal', () => {
  assert.deepEqual(art(dampening).slice(0, 5), ['drives-lit','drives-dead','black-seam','moon-machine','harvester'])
  assert.ok(timingOf(dampening[3])!.seconds > timingOf(dampening[0])!.seconds)
})

test('the archive and live fleet both wait for the last navy and respect rescue history', () => {
  const navies = ['humans', 'krell', 'synths'] as const
  const archive = [...navies].map(muster)
  const t = newTale().tale!
  const { beats } = comics.muster
  if (typeof beats !== 'function') throw Error('Expected a campaign-aware roll call')
  for (const [i, late] of navies.entries()) {
    t.late = late
    t.done = []
    assert.deepEqual(beats(t), archive[i])
    assert.ok(!art(beats(t)).includes('civilian-screen'))
    t.done.push('tale-ash')
    const frames = art(beats(t))
    assert.equal(frames[0], 'arrive-rusk')
    assert.equal(frames.filter(n => n?.startsWith('arrive-')).length, 3)
    assert.ok(!frames.includes('arrive-' + (late === 'humans' ? 'wray' : late)))
    assert.ok(frames.includes('kits-tug'))
    assert.ok(frames.indexOf('queue') > frames.indexOf('kits-tug'))
    assert.ok(frames.indexOf('queue') < frames.indexOf('speech'))
  }
})

test('each timed page retains descriptions, controls and any overlay', () => {
  for (const beat of [...cost, ...dampening, ...muster('krell'), ...muster('synths')]) {
    const timing = timingOf(beat)
    if (!timing || !('caption' in beat)) continue
    const alt = sceneAlt(beat.picture!)
    assert.ok(alt, beat.picture)
    const page = captionPage(beat.caption, beat.picture!, 'Pause / Skip', alt, 0, false, timing)
    assert.ok(page.includes(alt) && page.includes('Pause / Skip'))
    if (timing.overlay) assert.ok(page.includes('filmLayer ' + timing.overlay))
  }
})

test('the raider intercepts us before Emberley, ordinary flights end in orbit', () => {
  const { x, y } = worlds.emberley
  const remaining = (early: boolean) => {
    const path = localPath('virilon', 'emberley', early)
    assert.equal(path.point(0).x, worlds.virilon.x - 101)
    const end = path.point(1)
    return Math.hypot(end.x - x, end.y - y)
  }
  assert.ok(remaining(true) > 100)
  assert.ok(Math.abs(remaining(false) - 100) < 0.01)
})

test('ending a local flight early releases the controls and lands once', t => {
  let tick: FrameRequestCallback, count = 0
  const screen = { inert: false }
  const element = { setAttribute() {}, append() {}, style: {} }
  const chart = {
    querySelector: () => element, closest: () => screen,
    classList: { remove() {} }, isConnected: true,
  }
  const globals = { document: { createElementNS: () => element },
    requestAnimationFrame: (fn: FrameRequestCallback) => { tick = fn; return 1 },
    cancelAnimationFrame() {} }
  Object.assign(globalThis, globals)
  t.after(() => { for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key) })
  const skip = flyOnChart(chart as unknown as SVGSVGElement, 'emberley', 'tannery', false, () => count++)
  assert.equal(screen.inert, true)
  tick!(100)
  skip()
  skip()
  assert.equal(screen.inert, false)
  assert.equal(count, 1)
})

test('every local lane clears both planets in both directions', () => {
  const local = ['virilon','emberley','reach','tannery','lowtide','stagnes','ring']
  for (const lane of routes.filter(pair => pair.every(id => local.includes(id)))) {
    for (const [from, to] of [lane, [...lane].reverse()]) {
      const flight = localPath(from, to, false)
      for (let frame = 0; frame <= 100; frame++) {
        const p = flight.point(frame / 100)
        assert.ok(Number.isFinite(p.heading))
        for (const id of lane) {
          const w = worlds[id]
          assert.ok(Math.hypot(p.x - w.x, p.y - w.y) > 99, from + ' to ' + to)
        }
      }
    }
  }
})
