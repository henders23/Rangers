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
    assert.equal(html.match(/class="o-plan"/g)?.length, c.plans.length)
    for (const id of c.plans) {
      const plan = plans[id]
      assert.ok(html.includes('src="' + portrait(plan.who) + '"'))
      assert.ok(html.includes('data-act="t-plan:' + id + '"'))
      assert.ok(!html.includes('data-act="t-go:'), 'nobody sets off without a plan')
      // What it costs shows once you've pressed it.
      const picked = structuredClone(g)
      picked.tale!.plan = id
      const more = aboard(picked, start(), { art, btn: (act, label) => `<button data-act="${act}">${label}</button>` })
      assert.ok(more.includes(plan.line) && more.includes('data-act="t-go:' + c.first + '"'))
    }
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
  assert.match(readFile(g, people.get('sira1')!, art), /Bridge service/)
  assert.doesNotMatch(readFile(g, people.get('face-vohn')!, art), /Service record/)
})
