import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { wordsOf, mothAboard, warHistory, type Beat } from '../src/pages.ts'
import { yardIntro, launchSeconds, foundingScenes, origins, yardLaunch, emberley, carried, quietNight, gristReturns, firstSignal } from '../src/yardIntro.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { foundingPage, newFounding } from '../src/founding.ts'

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
  const page = foundingPage(newFounding(1, 'Story'), String)
  assert.match(page, /Brack pulled Hask.*trench.*Virilon Beta/)
})

test('every picture in the opening and the founding scenes is drawn, described and kept to short lines', () => {
  drawnAndShort([...yardIntro.slice(warHistory.length), ...Object.values(foundingScenes).flat()])
  for (const beat of warHistory) assert.ok(sceneAlt(artOf(beat)!))
})

test('no picture is used twice between the opening and the first signal', () => {
  const art = [...yardIntro, ...Object.values(foundingScenes).flat(), ...quietNight].map(artOf)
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
  assert.deepEqual(images(yardLaunch), ['clamp-breaks', 'yard-launch', 'cloudbreak', 'first-orbit', 'first-window', 'crew-sira'])
  // One time for each silent picture. The last waits for the player.
  assert.equal(launchSeconds.length, yardLaunch.length - 1)
  assert.doesNotMatch(images(yardIntro).join(), /yard-launch|lights-on/)
  assert.match(foundingPage(newFounding(1, 'Story'), String), /yard-claim.*both gold relays/s)
})

test('the reunion, Juno’s first watch and Moth’s arrival lead into the unsigned job', () => {
  const story = [...gristReturns, ...firstSignal, ...mothAboard].flatMap(wordsOf).join(' ')
  assert.match(foundingScenes[11].flatMap(wordsOf).join(' '), /That’s Juno/)
  assert.match(story, /keep the weight off that leg.*You’re coming home/)
  assert.match(story, /signals officer.*those damn Coyotes.*a dog.*a coyote.*Raider down.*Moth.*Nine of us/)
  assert.doesNotMatch(story,/Skarn|Vance/)
})

test('Hask could go home, goes in for Brack instead, and the trench plays back the other way round', () => {
  const beats = [...emberley, ...carried, ...quietNight], story = beats.flatMap(wordsOf).join(' ')
  assert.match(story, /Emberley Station.*home by morning.*killed in action.*Which dock.*Four.*scrapyard coyote.*Krell. I told them where to find him.*I can tell you where they’re taking him.*Whose side are you on.*Yours.*rifle.*missed the last ship home.*hold the light.*Teller.*Who put those in.*Grist/)
})
test('Virilon Beta was days ago, not years', () => {
  assert.doesNotMatch([...origins, ...mothAboard].flatMap(wordsOf).join(' '), /six years/i)
})
