import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { casting, wordsOf } from '../src/pages.ts'
import { yardIntro } from '../src/yardIntro.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { foundingPage, newFounding } from '../src/founding.ts'

test('Brack meets Hask, finds Grist and earns a partner before reaching the yard', () => {
  const script = yardIntro.flatMap(wordsOf).join(' ')
  assert.match(script, /Virilon Beta.*Krell.*trench.*Whose side.*Yours.*rifle.*Hask.*Grist.*rifle back.*Slow down.*scrapyard.*Kestrel 9.*relays/)
  assert.doesNotMatch(script, /Skarn|Moth|Vance/)
  const page = foundingPage(newFounding(1, 'Story'), String)
  assert.match(page, /Brack pulled Hask.*trench.*Virilon Beta/)
})

test('the opening has illustrated captions and portraits for both sides of each call', () => {
  const faces = casting(yardIntro)
  for (const [i, beat] of yardIntro.entries()) {
    if ('caption' in beat) assert.ok(beat.picture && sceneAlt(beat.picture))
    const art = 'caption' in beat ? [beat.picture] : faces[i]
    assert.equal(art.length, 'caption' in beat ? 1 : 2)
    for (const key of art) assert.ok(key && existsSync(new URL('../public/comic/' + key + '.webp', import.meta.url)), key)
  }
})
