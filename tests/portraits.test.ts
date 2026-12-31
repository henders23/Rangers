import test from 'node:test'
import assert from 'node:assert/strict'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { chapters } from '../src/missions.ts'
import { portraitSubjects, readFile } from '../src/portraits.ts'
import { newTale, plans } from '../src/tale.ts'
import { profiles } from '../src/roster.ts'
import { portrait, views } from '../src/pages.ts'

const art = (name: string) => name
const people = portraitSubjects()
test('all council choices keep their speaker and plan action', () => {
  for (const [key, c] of Object.entries(chapters)) {
    const g = newTale()
    Object.assign(g.tale!, { mission: Number(key), heard: ['brief.' + key] })
    const html = aboard(g, start(), { art, btn: (act, label) => `<button data-act="${act}">${label}</button>` })
    // Two of them, each with who said it, what you gain and what it costs.
    const on = c.plans.filter((id) => html.includes('t-plan:' + id + '"'))
    assert.equal(on.length, 2)
    for (const id of on) {
      const plan = plans[id]
      assert.ok(html.includes('src="' + portrait(plan.who) + '"'))
      assert.ok(html.includes(plan.line) && html.includes(plan.gain) && html.includes(plan.cost), id)
    }
    assert.ok(!html.includes('data-act="t-go:'), 'nobody sets off without a plan')
  }
})
test('alternate portraits and radio calls resolve to the crew member', () => {
  for (const [id, p] of profiles.entries()) {
    for (const key of [portrait(id)!, ...(views[id] ?? [])]) assert.equal(people.get(key)?.name, p.name)
  }
  assert.equal(people.get('face-munoz')?.name, 'Munoz')
})
test('file previews preserve the campaign and expose no commands except Back', () => {
  const g = newTale()
  const before = JSON.stringify(g)
  for (const person of new Set(people.values())) {
    const html = readFile(g, person, art)
    assert.ok(html.includes(person.name))
    assert.deepEqual(
      [...html.matchAll(/data-act="([^"]*)"/g)].map((m) => m[1]),
      ['dismiss-file'],
    )
    assert.doesNotMatch(html, /undefined|NaN/)
  }
  assert.equal(JSON.stringify(g), before)
  assert.doesNotMatch(readFile(g, people.get('face-vohn')!, art), /Service record/)
})
