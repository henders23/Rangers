import test from 'node:test'
import assert from 'node:assert/strict'
import { engage } from '../src/battle.ts'
import { resolve, missions, newGame } from '../src/campaign.ts'
import { settle } from '../src/conduct.ts'
import { contacts } from '../src/contacts.ts'
import { agenda, councils } from '../src/council.ts'
import { readCheckpoint } from '../src/save.ts'
import { lastWords } from '../src/story.ts'
import { expedition, fading, lapsed, scan } from '../src/survey.ts'

const muster = missions.find((m) => m.id === 'muster')!

test('the council before the muster has noticed when nobody came', () => {
  const g = newGame()
  const said = JSON.stringify(agenda(g, muster))
  assert.doesNotMatch(said, /ferr|dredger|civilians/i)
  assert.match(said, /One tug/)
  g.conduct.deeds.echo = 'pull'
  assert.equal(agenda(g, muster), councils.muster)
})

test('prisoners shot by order are counted', () => {
  const g = newGame()
  g.conduct.open = 'prisoners'
  g.conduct.captives = 5
  settle(g, 'wall')
  assert.equal(g.conduct.executions, 4)
  assert.equal(g.conduct.captives, 0)
})

test('the ending remembers something from every act, and Tolliver', () => {
  const g = newGame()
  g.ending = 'x'
  g.alliance = 0
  g.finale = 'charter'
  g.conduct.deeds = { echo: 'pull', relay: 'carry', voices: 'listen', toll: 'sign', ledger: 'names', tender: 'refuse', comptroller: 'court', muster: 'everyone' }
  g.quarters.told = { friends: 'food', eightyseven: 'find', amnesty: 'burn', stowaway: 'galley' }
  const film = lastWords(g).join(' ')
  for (const words of [/Tolliver’s trial/, /sixty-one boats/, /Adair keeps/, /Ivo Penn/]) assert.match(film, words)
})

test('either officer in a post has something of their own to say about a contact', () => {
  for (const c of Object.values(contacts))
    for (const page of Object.values(c.pages))
      if (page.line) assert.ok(page.line[1] && page.line[2] && page.line[1] !== page.line[2], c.name)
})
test('losing a job wears them down until you win it, and old saves start with nothing lost', () => {
  const g = newGame()
  const m = missions[0]
  g.port = m.port
  const fresh = engage(g, m).enemies[0].hp
  for (let i = 0; i < 5; i++) {
    g.port = m.port
    resolve(g, m, false, 10)
  }
  assert.equal(g.losses[m.id], 3)
  assert.ok(engage(g, m).enemies[0].hp < fresh * 0.8)
  const old = JSON.parse(JSON.stringify(g))
  assert.equal(readCheckpoint(JSON.stringify(old))!.losses[m.id], 3)
  delete old.losses
  delete old.survey.swept
  assert.deepEqual(readCheckpoint(JSON.stringify(old))!.losses, {})
  g.port = m.port
  resolve(g, m, true, 100)
  assert.equal(g.losses[m.id], undefined)
})
test('the two signals you left go quiet after six days, and what you scanned does not', () => {
  const g = newGame()
  scan(g, 0)
  scan(g, 1)
  assert.equal(fading(g), 6)
  g.day += 5
  assert.equal(lapsed(g, g.port, 2), false)
  g.day += 1
  assert.equal(lapsed(g, g.port, 2), true)
  assert.equal(lapsed(g, g.port, 0), false)
  const day = g.day
  scan(g, 2)
  assert.equal(g.survey.sites[g.port][2], -1)
  assert.equal(g.day, day)
  assert.ok(expedition(g, 0))
})
test('an officer promoted under the old rules keeps the stripe', () => {
  const g = newGame()
  g.command.heads[0] = 0
  g.command.service[0] = 8
  g.command.rank[0] = 2
  assert.equal(readCheckpoint(JSON.stringify(g))!.command.rank[0], 2)
})
