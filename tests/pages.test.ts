import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { profiles } from '../src/roster.ts'
import { comics } from '../src/missions.ts'
import { thirtyTwo, wordsOf } from '../src/pages.ts'

test('every beat of every comic is short, has its art and is spoken by somebody on screen', () => {
  const drawn = (name: string) => assert.ok(existsSync(new URL('../public/comic/' + name + '.webp', import.meta.url)), name)
  for (const beat of [...thirtyTwo, ...Object.values(comics).flatMap((c) => c.beats)]) {
    const words = wordsOf(beat)
    assert.ok(words.length <= 3 && words.every((w) => w.length <= 80), words.join(' / '))
    if ('panels' in beat) beat.panels.forEach((p) => drawn(p.art))
    else if ('caption' in beat) beat.picture && drawn(beat.picture)
    else {
      for (const who of beat.cast) if (typeof who === 'number') { assert.ok(profiles[who]); drawn('who' + who) }
      for (const [who] of beat.lines) assert.ok(beat.cast.includes(who))
    }
  }
})
