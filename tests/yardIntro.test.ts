import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { casting, wordsOf, mothAboard, originArchive } from '../src/pages.ts'
import { yardIntro, yardLaunch, emberley, carried, quietNight, gristReturns, firstSignal } from '../src/yardIntro.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { foundingPage, newFounding } from '../src/founding.ts'

test('Brack meets Hask, finds Grist and earns a partner before reaching the yard', () => {
  const script = yardIntro.flatMap(wordsOf).join(' ')
  assert.match(script, /Triune War.*six months.*twenty years ago.*Directorate.*Synths.*The Krell.*Virilon Beta.*Krell starbase.*Synths firebombed.*Commander Vance.*dragged me out.*Killed in action.*trench.*whose side.*Yours.*rifle.*Hask.*patch us up.*Grist stayed to look for other wounded.*rifle back.*Slow down.*scrapyard.*Kestrel 9.*two old friends.*Sira.*Munoz.*relays/)
  assert.doesNotMatch(script, /Skarn|Moth|bought|salvage rights/)
  const page = foundingPage(newFounding(1, 'Story'), String)
  assert.match(page, /Brack pulled Hask.*trench.*Virilon Beta/)
})

test('the opening has illustrated captions and portraits for both sides of each call', () => {
  const faces = casting(yardIntro)
  for (const [i, beat] of [...yardIntro, ...yardLaunch].entries()) {
    const image = 'caption' in beat ? beat.picture : 'cast' in beat ? beat.illustration : undefined
    assert.ok(image && sceneAlt(image))
    assert.ok(existsSync(new URL('../public/comic/' + image + '.webp', import.meta.url)))
    const art = 'caption' in beat ? [beat.picture] : faces[i]
    assert.equal(art.length, 'caption' in beat ? 1 : 2)
    for (const key of art) assert.ok(key && existsSync(new URL('../public/comic/' + key + '.webp', import.meta.url)), key)
  }
})

test('the yard stays dark until victory and the call explains the relays', () => {
  const images = (beats: typeof yardIntro) => beats.map(b => 'caption' in b ? b.picture : 'cast' in b ? b.illustration : undefined)
  assert.deepEqual(images(yardIntro), ['recruits', 'directorate', 'synths', 'krell', 'fire', 'rollcall', 'enemy-alive', 'first-spark', 'yard-rifle', 'yard-west', 'yard-claim', 'yard-relays'])
  assert.deepEqual(images(yardLaunch), ['yard-launch'])
  assert.doesNotMatch(images(yardIntro).join(), /yard-launch/)
  assert.match(foundingPage(newFounding(1, 'Story'), String), /yard-claim/)
})

test('the reunion, Juno’s first watch and Moth’s arrival lead into the unsigned job', () => {
  const story = [...gristReturns, ...firstSignal, ...mothAboard].flatMap(wordsOf).join(' ')
  assert.match(story, /They needed gunners.*seventh bunk/)
  assert.match(story, /Hask knew the voice.*seventh bunk.*Juno.*Eight aboard.*Raider down.*Moth.*Nine of us/)
  assert.doesNotMatch(story,/Skarn|Vance/)
  for (const beat of [...gristReturns, ...firstSignal]) {
    assert.ok('caption' in beat && beat.picture && sceneAlt(beat.picture))
    assert.ok(existsSync(new URL('../public/comic/' + beat.picture + '.webp', import.meta.url)))
    assert.ok(wordsOf(beat).every(line=>line.length <= 80))
  }
})

test('Hask could go home, goes in for Brack instead, and the trench plays back the other way round', () => {
  const beats = [...emberley, ...carried, ...quietNight], story = beats.flatMap(wordsOf).join(' ')
  assert.match(story, /Emberley Station.*Krell ship.*home that night.*owe me.*my own name.*casualty list.*patrol.*Hask carried me.*Whose side are you on.*Yours.*rifle.*left without him.*Teller.*one patient.*Grist.*My turn/)
  for (const beat of beats) {
    assert.ok('caption' in beat && sceneAlt(beat.picture))
    assert.ok(existsSync(new URL('../public/comic/' + beat.picture + '.webp', import.meta.url)))
    assert.ok(wordsOf(beat).every((line) => line.length <= 80), wordsOf(beat).join(' / '))
  }
})
test('Virilon Beta was days ago, not years', () => {
  assert.doesNotMatch([...originArchive, ...yardIntro].flatMap(wordsOf).join(' '), /six years/i)
})
