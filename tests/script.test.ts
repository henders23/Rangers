import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame } from '../src/campaign.ts'
import { curtain, finales, lastWords } from '../src/story.ts'
import { mother, tell } from '../src/script.ts'
import { scenes } from '../src/quarters.ts'

test('no mission is left with a blank for the player to read, whoever they signed with', () => {
  for (const alliance of [-1, 0, 1, 2]) for (const voices of ['', 'burn', 'listen']) {
    const g = newGame()
    g.alliance = alliance
    if (voices) g.conduct.deeds.voices = voices
    for (const m of missions) for (const text of [m.briefing, m.report]) {
      const said = tell(g, text)
      assert.doesNotMatch(said, /[{}]|undefined| {2}|\|\s*\||\|$/, m.id)
      assert.doesNotMatch(said, /'/, m.id + ' has a straight quote')
    }
  }
})
test('each ending says where your mother is and what became of chair seven', () => {
  for (const alliance of [0, 1, 2]) for (const finale of finales.filter(Boolean)) {
    const g = newGame()
    g.alliance = alliance
    g.finale = finale
    g.completed = missions.filter((m) => m.story).map((m) => m.id)
    const beats = lastWords(g), end = beats.join(' ')
    assert.ok(end.includes(mother(g)!), finale + ' forgets your mother')
    assert.match(end, /IX-7/, finale + ' forgets chair seven')
    if (finale === 'volunteer2') assert.doesNotMatch(end, /crossword/)
    assert.ok(beats.length <= 18, finale + ' runs to ' + beats.length)
  }
})
test('AX-4 doesn’t read the catalogue unless it’s aboard, and the four are found before the last job', () => {
  const g = newGame()
  g.completed = ['auction']
  g.roster.members[5].hired = false
  assert.doesNotMatch(curtain(g)!.lines.join(), /AX-4/)
  g.roster.members[5].hired = true
  assert.match(curtain(g)!.lines.join(), /AX-4/)
  g.completed = ['muster']
  assert.ok(scenes.four.when!(g))
  g.completed.push('dawn')
  assert.ok(!scenes.four.when!(g))
})
test('the best ending closes on the knock, and every other one on somebody you got back', () => {
  for (const finale of finales.filter(Boolean)) {
    const g = newGame()
    g.alliance = 1
    g.finale = finale
    g.completed = missions.filter((m) => m.story).map((m) => m.id)
    g.quarters.told = { forty: 'names', captain: 'tell', four: 'us' }
    assert.match(lastWords(g).at(-1)!, finale === 'charter' ? /the relief\.$/ : finale === 'keeper' ? /chair four/ : /IX-7/, finale)
    assert.equal(new Set(lastWords(g)).size, lastWords(g).length, finale + ' says something twice')
  }
})
test('nobody sends the captain to an actuary who’s dead', () => {
  const g = newGame()
  g.completed = ['ledger']
  assert.ok(scenes.captain.when!(g))
  g.conduct.deeds.ledger = 'dock'
  assert.ok(!scenes.captain.when!(g))
})
