import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame } from '../src/campaign.ts'
import { settle } from '../src/conduct.ts'
import { contacts } from '../src/contacts.ts'
import { agenda, councils } from '../src/council.ts'
import { lastWords } from '../src/story.ts'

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
