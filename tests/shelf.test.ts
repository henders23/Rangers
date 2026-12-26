import assert from 'node:assert/strict'
import test from 'node:test'
import { comeHome, decks, jobById, land, newTale, signOn } from '../src/tale.ts'
import { validManifest } from '../src/watch.ts'
import { told, trophies, missing, mostMarks, scratch, shelfPage, type Mark } from '../src/shelf.ts'

const crewed = () => {
  const g = newTale(3, 'Captain')
  Object.assign(g.tale!, { mission: 8, step: 'work', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared' })
  signOn(g)
  return g
}
test('Every side job leaves something on the shelf', () => {
  const g = crewed(), jobs = Object.keys(decks).filter((id) => jobById(id).story === 0 && id !== 'tale-haul' && id !== 'tale-courier')
  assert.ok(jobs.length > 15)
  assert.deepEqual(missing(jobs), [])
  g.tale!.done = jobs
  assert.equal(trophies(g).length, jobs.length)
  assert.equal(new Set(trophies(g).map((x) => x.name)).size, jobs.length)
})
test('A fight people still talk about gets scratched into the table and saved', () => {
  const g = crewed(), t = land(g, 'tale-scrap')
  for (const u of t.units) if (u.hostile) u.hp = 0
  const hurt = t.units.filter((u) => !u.hostile)[1]
  hurt.hp = 0
  comeHome(g, 'tale-scrap', true, { tactical: t })
  const [mark] = g.tale!.watch!.marks!
  assert.equal(mark.kind, 'down')
  assert.equal(mark.who, hurt.id)
  assert.ok(validManifest(JSON.parse(JSON.stringify(g.tale!.watch))))
  assert.match(shelfPage(g, (id) => jobById(id).title), /Scrap Rights/)
  // Losing isn't something you carve.
  comeHome(g, 'tale-ash', false, { tactical: land(g, 'tale-ash') })
  assert.equal(g.tale!.watch!.marks!.length, 1)
  for (let n = 0; n < 40; n++) scratch(g, 'tale-scrap', true, t)
  assert.equal(g.tale!.watch!.marks!.length, mostMarks)
  assert.ok(validManifest(g.tale!.watch!))
  g.tale!.watch!.marks = [{ job: 'x', mission: 99, kind: 'down', who: 1, by: 1 }]
  assert.ok(!validManifest(g.tale!.watch!))
})
test('Every kind of mark has something to say about anybody', () => {
  for (const kind of ['down', 'boss', 'close', 'ship', 'alone'] as Mark['kind'][]) for (let who = -1; who < 15; who++) for (let mission = 1; mission < 13; mission++)
    assert.ok(told({ job: '', mission, kind, who: kind === 'ship' ? -1 : Math.max(0, who), by: who }).length > 10)
})
