import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldCells, fieldHeight, fieldWidth, heightAt, passable, uphill, upright } from '../src/battlefield.ts'
import { setPieces, type StoryPlan } from '../src/operations.ts'
import { distance, strike, visible } from '../src/tactics.ts'
import { decks, land, newTale } from '../src/tale.ts'

const names = Object.keys(setPieces) as StoryPlan[]
const jobs = Object.fromEntries(Object.entries(decks).map(([job, plan]) => [plan, job]))
// The odd ones are turned over. A few decks only turn up in the first campaign, or as the second half of a job.
const deck = (id: StoryPlan, seed: number) => (jobs[id] ? land(newTale(seed, 'Captain'), jobs[id]) : strike(newTale(seed, 'Captain'), id))
const both = (id: StoryPlan) => {
  const found = new Map<number, ReturnType<typeof deck>>()
  for (let seed = 1; seed < 40 && found.size < 2; seed++) { const t = deck(id, seed); found.set(t.landSeed % 2, t) }
  assert.equal(found.size, 2)
  return [...found.values()]
}
const next = (p: number) => [p % fieldWidth ? p - 1 : -1, (p + 1) % fieldWidth ? p + 1 : -1, p - fieldWidth, p + fieldWidth].filter((q) => fieldCells.includes(q))

test('every deck’s drawn square, with everybody on it once and a way to everything, either way up', () => {
  for (const id of names) {
    const { rows } = setPieces[id], drawn = rows.join('')
    assert.ok(rows.every((r) => r.length === rows[0].length), id)
    // The yard's four times the size, to find out what a big one needs. Nothing else is until that's been tried on a real laptop.
    assert.ok(drawn.length <= (id === 'breakers' || id === 'dock' ? 768 : 280), id + ' is more floor than a small laptop wants')
    for (const seed of [2, 3]) {
      const t = deck(id, seed), f = t.field!
      const seen = new Set([t.exit])
      for (const p of seen) for (const q of next(p)) if (passable(f, p, q) && (!t.cover.includes(q) || f.doors.includes(q))) seen.add(q)
      for (const u of t.units) assert.ok(u.pos >= 0 && seen.has(u.pos), id + ' ' + u.name + ' at ' + u.pos)
      assert.ok(t.units.every((u, i) => u.late || t.units.findIndex((v) => v.pos === u.pos) === i), id)
      for (const p of f.steps) assert.ok(seen.has(p) && uphill(f, p), id + ' has stairs to nowhere')
      for (const p of [...(t.task?.spots ?? []), t.objective, t.recorder].filter((p) => p >= 0)) assert.ok(seen.has(p) || next(p).some((q) => seen.has(q) && distance(p, q, f) === 1), id)
      for (const p of f.gone) assert.ok(!f.loft.has(p) && !t.cover.includes(p) && !seen.has(p), id)
    }
  }
})
test('stairs run up the map as well as across it, and nobody climbs in from the side', () => {
  for (const t of both('prow')) {
    const f = t.field!
    assert.equal(f.upright!.length, 6)
    for (const p of f.steps) {
      assert.ok(upright(f, p))
      for (const q of next(p)) assert.equal(passable(f, p, q), Math.abs(p - q) === fieldWidth && !f.gone.includes(q))
      const up = p + fieldWidth * uphill(f, p)
      assert.ok(heightAt(f, up) > heightAt(f, p))
    }
  }
})
test('you can see over a shaft, but not walk on it', () => {
  const t = deck('lift', 3), f = t.field!, W = fieldWidth
  assert.equal(f.shaft!.length, 32)
  t.cover = []
  t.walls = []
  const row = Math.floor(f.shaft![0] / W) + 1
  assert.ok(visible(t, row * W + 3, row * W + 12))
  assert.ok(!passable(f, row * W + 3, row * W + 4))
})
test('they don’t all start on the left with the job upstairs on the right', () => {
  const shapes = names.map((id) => {
    const { rows } = setPieces[id], w = rows[0].length, h = rows.length, drawn = rows.join('')
    const at = [...drawn].flatMap((c, p) => ('1234'.includes(c) ? [p] : [])), x = at.reduce((s, p) => s + (p % w), 0) / 4 / w, y = at.reduce((s, p) => s + Math.floor(p / w), 0) / 4 / h
    return { id, start: x < 0.25 && y > 0.3 && y < 0.7 ? 'left' : 'elsewhere', upper: 'upper' in setPieces[id] }
  })
  const same = shapes.filter((s) => s.start === 'left' && s.upper)
  assert.ok(same.length <= 6, same.map((s) => s.id).join())
})
