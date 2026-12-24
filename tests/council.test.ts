import test from 'node:test'
import assert from 'node:assert/strict'
import { missions, newGame, resolve, type Campaign } from '../src/campaign.ts'
import { appoint, captainRank, farewell, offered, officers, ownShip, signOfficer } from '../src/command.ts'
import { answerContact, barred, chance, closeJob, contactJob, contacts, drift, eligibleContacts, inReach, page } from '../src/contacts.ts'
import { councilDue, councils, decide, gains, planShip, planSquad } from '../src/council.ts'
import { engage } from '../src/battle.ts'
import { advance, price, support } from '../src/frontier.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { strangeDeck } from '../src/survey.ts'
import { living, storyDeck, strike } from '../src/tactics.ts'

const crewed = () => {
  const g = newGame(7)
  g.credits = 9000
  for (let id = 0; id < officers.length; id += 2) appoint(g, id)
  return g
}
const find = (id: string) => missions.find((m) => m.id === id)!
const meet = (g: Campaign, id: string) => {
  Object.assign(g.contacts, { open: id, port: g.port, until: g.day + 4, page: 'start', job: null })
}
test('every council has a mission, distinct voices, and plans that do something where they are used', () => {
  for (const [id, c] of Object.entries(councils)) {
    const m = find(id)
    assert.ok(m, id)
    assert.equal(new Set(c.plans.map((p) => p.dept)).size, c.plans.length)
    for (const p of c.plans) {
      assert.ok(gains(p).length, id + p.title)
      assert.ok(m.enemies.length ? p.ship || p.squad : p.squad, id + p.title)
    }
  }
})
test('a plan costs once, needs somebody in the chair, helps in the fight, and is credited only when it works', () => {
  const g = crewed(), m = find('gate')
  assert.ok(councilDue(g, m))
  const empty = newGame(7)
  assert.equal(decide(empty, m, 2), undefined)
  assert.ok(councilDue(empty, m))
  const cash = g.credits
  assert.ok(decide(g, m, 4))
  assert.equal(g.credits, cash - 300)
  assert.equal(decide(g, m, 4), undefined)
  assert.equal(g.credits, cash - 300)
  const plain = engage(g, m), helped = engage(g, m)
  planShip(g, m, helped)
  assert.equal(helped.enemies[0].timer, plain.enemies[0].timer + 6)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  g.completed.push('echo', 'relay')
  g.port = m.port
  g.port = m.port
  const merit = g.command.service[8]
  resolve(g, m, false, 40)
  assert.ok(councilDue(g, m))
  assert.equal(g.command.service[8], merit)
  decide(g, m, 4)
  resolve(g, m, true, 90)
  assert.equal(g.plans.gate, 4)
  assert.ok(g.command.service[8] >= merit + 4)
})
test('squad plans delay, thin and brace, and never remove a leader', () => {
  const g = crewed()
  const ledger = find('ledger'), toll = find('toll')
  g.plans = { ledger: 1, toll: 2 }
  const t = storyDeck('ledger', true, g.roster), hp = t.units[0].hp, meds = t.meds
  planSquad(g, ledger, t)
  assert.equal(t.units[0].hp, hp + 1)
  assert.equal(t.meds, meds + 1)
  const deck = strike(g, 'toll'), before = living(deck, true).length
  planSquad(g, toll, deck)
  assert.equal(living(deck, true).length, before - 1)
})
test('contacts drift in after the first job, wait a few days, and leave', () => {
  const g = newGame(3)
  advance(g, 6)
  assert.equal(g.contacts.open, '')
  g.completed.push('echo')
  advance(g)
  assert.ok(g.contacts.open)
  assert.ok(!inReach(g))
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  const seen = g.contacts.open
  advance(g, 6)
  assert.notEqual(g.contacts.open, seen + '!')
  assert.ok(!(seen in g.contacts.told))
})
test('every choice on every contact resolves both ways without breaking the save', () => {
  for (const id of Object.keys(contacts))
    for (const key of Object.keys(contacts[id].pages))
      for (const choice of contacts[id].pages[key].choices)
        for (const seed of [1, 2, 3, 4, 5]) {
          const g = crewed()
          g.survey.seed = seed
          g.command.rank.fill(1)
          g.command.service.fill(3)
          meet(g, id)
          g.contacts.page = key
          const answer = answerContact(g, choice.id)
          assert.ok(answer, id + choice.id)
          assert.ok(answer.outcome.text)
          assert.equal(g.fleet.length, answer.outcome.prize ? 1 : 0)
          if (contactJob(g)) {
            assert.ok(contacts[id].pages.won || contactJob(g)!.enemies.length === 0)
            const job = contactJob(g)!
            assert.equal(support(g, job), 0)
            if (!job.enemies.length) assert.equal(living(strangeDeck(g), true).length, 3)
          }
          assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g, id + choice.id)
        }
})
test('a job over there pays once, opens the second page on a win and closes the book on a loss', () => {
  for (const win of [true, false]) {
    const g = crewed()
    meet(g, 'wedding')
    answerContact(g, 'below')
    assert.equal(answerContact(g, 'silver'), undefined)
    const job = contactJob(g)!, done = g.completed.length
    assert.ok(resolve(g, job, win, 100))
    assert.equal(g.completed.length, done)
    assert.equal(contactJob(g), undefined)
    if (win) {
      assert.equal(g.contacts.page, 'won')
      assert.ok(page(g))
    } else assert.equal(g.contacts.told.wedding, 'lost')
  }
  const g = crewed()
  closeJob(g, true)
  assert.equal(g.contacts.open, '')
})
test('officers make the odds, open the locked choices and take the credit', () => {
  const g = newGame(7), h = crewed()
  meet(g, 'choirboy')
  meet(h, 'choirboy')
  const ask = page(g)!.choices[0]
  assert.notEqual(barred(g, ask), '')
  assert.equal(barred(h, ask), '')
  assert.ok(chance(h, ask) > chance(g, ask))
  const merit = h.command.service[6]
  const a = answerContact(h, 'ask')!
  assert.equal(h.command.service[6], merit + (a.won ? 2 : 0))
})
test('the other Kestrel 9 turns up in order', () => {
  const g = newGame()
  g.completed = Array.from({ length: 13 }, (_, i) => 'x' + i)
  assert.ok(!eligibleContacts(g).includes('echo2'))
  g.contacts.told.echo1 = 'hail'
  assert.ok(eligibleContacts(g).includes('echo2'))
  drift(g)
})
test('a commander with enough merit is offered a ship, and comes back in it', () => {
  const g = crewed(), c = g.command
  c.service[4] = ownShip
  for (let n = 0; n < 3; n++) assert.ok(signOfficer(g, 4))
  assert.ok(offered(c, 4))
  const dawn = find('dawn'), before = support(g, dawn)
  farewell(g, 4, true)
  assert.equal(c.heads[2], -1)
  assert.equal(support(g, dawn), before + 1)
  appoint(g, 4)
  assert.equal(c.heads[2], -1)
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
})
test('the captain is promoted on the record, and stations notice', () => {
  const g = newGame()
  const full = price(g, 400)
  assert.equal(captainRank(g), 0)
  g.completed = Array.from({ length: 5 }, (_, i) => 'x' + i)
  assert.equal(captainRank(g), 1)
  assert.ok(price(g, 400) < full)
})
test('an older save gets a second chair and keeps its officers', () => {
  const g = newGame() as any
  g.command.heads = [0, -1, -1, 6]
  g.command.service = [5, -1, -1, -1, -1, -1, 2, -1]
  delete g.command.rank
  delete g.command.posted
  delete g.command.stayed
  delete g.contacts
  delete g.plans
  delete g.survey.extra
  const h = decodeCheckpoint(JSON.stringify(g))!
  assert.ok(h)
  assert.deepEqual(h.command.heads, [0, -1, -1, 6, -1])
  assert.deepEqual(h.command.rank, [2, 0, 0, 0, 0, 0, 1, 0, 0, 0])
})
