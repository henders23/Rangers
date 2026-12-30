import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { profiles } from '../src/roster.ts'
import { comics, moreJobs } from '../src/missions.ts'
import * as act2 from '../src/act2.ts'
import * as act3 from '../src/act3.ts'
import * as act4 from '../src/act4.ts'
import { casting, faces, framing, portrait, originArchive, views, wordsOf, type Beat } from '../src/pages.ts'

// Act 2, with both versions of the pages that change with what you chose.
const second: Beat[] = [act2.halfway, act2.lockdown, act2.signed, act2.convoy('truth'), act2.convoy('buried'), act2.ledger, act2.anchor('leaked'), act2.anchor('sold'), act2.arrival, act2.cost, act3.drift('shared'), act3.drift('lent'),
  ...['synths', 'humans', 'krell'].map(act4.muster), act4.ending({ heart: 'ship', lost: [], pods: 'covered' }), act4.ending({ heart: 'line', lost: [1, 2, 13], pods: 'pushed' })].flat()

test('everybody who can fight has a whole head in the crew’s strip', () => {
  profiles.forEach((p, id) => {
    const [top, tall, mid] = [...framing(id).matchAll(/:([\d.]+)/g)].map((m) => Number(m[1]))
    assert.ok(portrait(id) && tall < 1 && top + tall <= 1.25 && mid > 0.3 && mid < 0.7, p.name)
  })
})

test('every beat of every comic is short, has its art and is spoken by somebody on screen', () => {
  const drawn = (name: string) => assert.ok(existsSync(new URL('../public/comic/' + name + '.webp', import.meta.url)), name)
  for (const names of Object.values(views)) names.forEach(drawn)
  for (const beat of [...originArchive, ...Object.values(comics).flatMap((c) => typeof c.beats === 'function' ? [] : c.beats), ...second]) {
    const words = wordsOf(beat)
    // A page that goes up all at once can say more, but no one panel can.
    const most = 'panels' in beat && beat.all ? Math.max(...beat.panels.map((p) => p.speech.length)) : words.length
    assert.ok(most <= ('panels' in beat && beat.all ? 5 : 4) && words.every((w) => w.length <= 80), words.join(' / '))
    if ('illustration' in beat && beat.illustration) drawn(beat.illustration)
    if ('panels' in beat) beat.panels.forEach((p) => drawn(p.art))
    else if ('caption' in beat) beat.picture && drawn(beat.picture)
    else {
      for (const who of beat.cast) if (typeof who === 'number') { assert.ok(profiles[who]); drawn(portrait(who)!) }
      for (const [who] of beat.lines) assert.ok(beat.cast.includes(who))
    }
  }
  Object.values(faces).forEach(drawn)
})

test('an undrawn comic changes its pictures, and never shows somebody who’s died or is already on the page', () => {
  const [pages, whole] = [act4.ending({ heart: 'line', lost: [6, 10], pods: 'covered' }), act4.voices({})].map((beats, i) => casting(beats, i ? [] : [6, 10]).filter((p) => p.length))
  for (const page of pages) for (const name of page) assert.ok(!['brack1', 'brack2', 'dutch1', 'juno1'].includes(name ?? ''), name)
  assert.equal(new Set(whole.map((p) => p[1])).size, 3, 'three pages with Brack, three pictures')
  for (const page of casting([{ cast: [9, 0], lines: [[9, 'Dutch.']] }, { cast: [4, 0], lines: [[4, 'Oh.']] }])) assert.ok(!page.includes('brack3') || !page.includes('juno1'))
  assert.notEqual(casting([{ cast: [4, 0], lines: [[4, 'Oh.']] }])[0][0], 'sira1', 'Brack’s in that one')
})
test('jobs count their ships right', () => {
  const said: Record<string, RegExp> = { 'tale-safe': /three/i, 'tale-water': /three/i }
  for (const [id, n] of Object.entries(said)) {
    const job = moreJobs[id]
    assert.equal(job.enemies.length, 3)
    for (const line of [job.gist!, job.ask, job.briefing]) assert.match(line, n)
  }
})

test('the first Coyotes can be read in the opening or from Brack’s bunk', async () => {
  const { firstCoyotes } = await import('../src/pages.ts')
  const { newTale } = await import('../src/tale.ts')
  const { view } = await import('./look.ts')
  const { sceneAlt } = await import('../src/sceneArt.ts')
  const at = originArchive.indexOf(firstCoyotes[0])
  assert.equal(at, 4)
  assert.ok(originArchive.length <= 12, 'keep the opening to twelve pages including the three faction pages')
  assert.deepEqual(originArchive.slice(at, at + firstCoyotes.length), firstCoyotes)
  for (const beat of firstCoyotes) {
    assert.ok('caption' in beat && beat.picture && sceneAlt(beat.picture))
    assert.ok(beat.lowLines && beat.lowLines < beat.caption.length)
  }
  // Two survivors, the fire, the lie, Hask, Grist to save Hask, and only then a ship nobody gave them.
  assert.match(firstCoyotes.flatMap(wordsOf).join(' '), /Virilon Beta.*Two of us lived.*Commander Vance.*on fire.*Killed in action.*dying in a trench.*Hask.*broken Synth medic.*Grist.*Hask lived.*Nobody was going to give us one.*scrapyard.*Condemned.*Coyotes/)
  const g = newTale()
  assert.match(view(g, { who: 0, fold: 'file' }), /data-act="origins"/)
  assert.doesNotMatch(view(g, { who: 1, fold: 'file' }), /data-act="origins"/)
})
