import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { effects } from '../src/audio.ts'
import { isFoley } from '../src/foley.ts'
import {
  events,
  prologueArt,
  prologueAudioCues,
  prologueDuration,
  prologueShots,
  samplePrologue,
} from '../src/prologue.ts'
import { sceneAlt } from '../src/sceneArt.ts'

test('all seven intro film comic frames exist as valid WebPs within budget and have descriptions', () => {
  assert.equal(prologueArt.length, 7)
  for (const id of prologueArt) {
    const bytes = readFileSync(new URL('../public/comic/' + id + '.webp', import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', id)
    assert.ok(bytes.length < 400 * 1024, `${id} exceeds 400KB (${bytes.length})`)
    assert.ok(sceneAlt(id).trim().length > 10, `missing sceneAlt for ${id}`)
  }
})

test('prologue shots cover the full timeline continuously and end cleanly', () => {
  assert.equal(prologueShots[0].start, 0)
  for (let i = 1; i < prologueShots.length; i++) {
    assert.equal(prologueShots[i].start, prologueShots[i - 1].end)
    assert.ok(prologueShots[i].end > prologueShots[i].start)
  }
  assert.equal(prologueShots.at(-1)!.end, prologueDuration)
  assert.deepEqual(
    prologueShots.map((s) => s.id),
    ['wreck', 'survivor', 'miss', 'armshot', 'capture', 'fade'],
  )
  assert.equal(samplePrologue(-1), undefined)
  assert.equal(samplePrologue(prologueDuration), undefined)
})

test('both gunfire exchanges use slanted split-screen panels, tracers, and comic SFX', () => {
  const miss = samplePrologue(events.missImpactAt + 120)!
  assert.equal(miss.shot, 'miss')
  assert.equal(miss.split, 1)
  assert.equal(miss.left.art, 'intro-3')
  assert.equal(miss.right?.art, 'intro-4')
  assert.equal(miss.leftTag, 'Moth')
  assert.equal(miss.rightTag, 'Brack')
  assert.ok(miss.tracer)
  assert.equal(miss.caption.sfx, 'WIDE!')

  const arm = samplePrologue(events.armImpactAt + 120)!
  assert.equal(arm.shot, 'armshot')
  assert.equal(arm.split, 1)
  assert.equal(arm.left.art, 'intro-5')
  assert.equal(arm.right?.art, 'intro-6')
  assert.equal(arm.leftTag, 'Hask')
  assert.equal(arm.rightTag, 'Moth')
  assert.ok(arm.tracer)
  assert.equal(arm.caption.sfx, 'ARM SHOT!')
})

test('reduced motion disables camera shake and impact flashes while preserving every shot', () => {
  for (let t = 0; t < prologueDuration; t += 200) {
    const s = samplePrologue(t, false)!
    assert.ok(s)
    assert.equal(s.flash, 0)
    assert.equal(s.left.shakeX, 0)
    assert.equal(s.left.shakeY, 0)
    if (s.right) {
      assert.equal(s.right.shakeX, 0)
      assert.equal(s.right.shakeY, 0)
    }
    assert.ok(s.fade >= 0 && s.fade <= 1)
  }
  // Ends with the transition card leading into Kestrel 9's brig.
  assert.match(samplePrologue(prologueDuration - 400)!.caption.card ?? '', /Kestrel 9/)
})

test('every prologue audio cue is chronological and references a valid effect, foley, or voice bark', () => {
  const validEffects = new Set<string>(effects)
  let prev = -1
  for (const cue of prologueAudioCues) {
    assert.ok(cue.at >= prev, `${cue.id} out of order`)
    assert.ok(cue.at < prologueDuration, `${cue.id} past duration`)
    prev = cue.at
    if (cue.kind === 'bark') {
      assert.equal(cue.ranger, 10)
      assert.equal(cue.bark, 'hurt')
    } else {
      assert.ok(validEffects.has(cue.name) || isFoley(cue.name), `unknown sound ${cue.name}`)
    }
  }
})
