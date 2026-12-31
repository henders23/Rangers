import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { wordsOf, warHistory, type Beat } from '../src/pages.ts'
import { yardIntro } from '../src/yardIntro.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { foundingPage, newFounding } from '../src/founding.ts'
import { start } from '../src/home.ts'

// The picture a beat inks in, whichever kind of page it's on.
const artOf = (b: Beat) => 'caption' in b ? b.picture : 'panels' in b ? b.panels[b.shown].art : b.illustration
const drawnAndShort = (beats: Beat[]) => {
  for (const beat of beats) {
    const art = artOf(beat)
    assert.ok(art && sceneAlt(art), art)
    assert.ok(existsSync(new URL('../public/comic/' + art + '.webp', import.meta.url)), art)
    assert.ok(wordsOf(beat).every((line) => line.length <= 80), wordsOf(beat).join(' / '))
  }
}

test('Brack meets Hask, finds Grist and earns a partner before reaching the yard', () => {
  const script = yardIntro.flatMap(wordsOf).join(' ')
  assert.match(script, /Triune War.*six months.*twenty years ago.*Directorate.*Synths.*The Krell.*Virilon Beta.*Krell starbase.*Synths!.*Two of us lived.*Killed in action.*Whose side are you on.*Yours.*rifle.*Grist.*hold the light.*still hear somebody.*Your lines are east, Hask.*Slow down.*at dawn.*Get her lights on/)
  assert.doesNotMatch(script, /Skarn|Moth|bought|salvage rights/)
  const page = foundingPage(newFounding(1, 'Story'), String, start())
  assert.match(page, /Brack pulled Hask.*trench.*Virilon Beta/)
})

test('every picture in the opening is drawn, described and kept to short lines', () => {
  drawnAndShort([...yardIntro.slice(warHistory.length)])
  for (const beat of warHistory) assert.ok(sceneAlt(artOf(beat)!))
})

test('no picture is used twice in the opening', () => {
  const art = yardIntro.map(artOf)
  assert.deepEqual(art.filter((a, i) => art.indexOf(a) !== i), [])
})

test('the yard stays dark until victory and the job explains the relays', () => {
  const images = (beats: Beat[]) => beats.map(artOf)
  assert.deepEqual(images(yardIntro), [
    'recruits', 'directorate', 'synths', 'krell',
    'starbase-charge', 'both-look-up', 'dragged-out', 'fire', 'rollcall', 'parting', 'whose-side', 'enemy-alive', 'carry-hask',
    'empty-boxes', 'first-spark', 'grist-wakes', 'asleep-holding', 'yard-rifle', 'grist-stays', 'yard-west',
    'yard-ridge', 'chalk-cross', 'yard-claim', 'fence-hole',
  ])
  assert.doesNotMatch(images(yardIntro).join(), /yard-launch|lights-on/)
  assert.match(foundingPage(newFounding(1, 'Story'), String, start()), /yard-claim.*both gold relays/s)
})
