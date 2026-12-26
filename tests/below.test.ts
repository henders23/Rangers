import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { damage, keepsake, quarters, whereabouts, word } from '../src/below.ts'
import { scene, waiting } from '../src/mess.ts'
import { portrait } from '../src/pages.ts'
import { shipbook } from '../src/shipbook.ts'
import { boarders, newTale } from '../src/tale.ts'
import { maxHull } from '../src/campaign.ts'

const steps = ['table', 'breach', 'offer', 'home'] as const
const show = (g: ReturnType<typeof newTale>, page = 'quarters') => shipbook(g, page, (id) => id)
function* flights() {
  for (let mission = 1; mission <= 12; mission++)
    for (const step of steps)
      for (const pact of ['', 'lent', 'shared'] as const)
        for (const [prisoner, hurt] of [[-1, -1], [1, 2], [3, 10], [10, 1]]) {
          const g = newTale(3, 'Captain'), t = g.tale!
          Object.assign(t, { mission, step, pact: mission > 6 ? pact : '', at: 'marrow' })
          t.done.push('tale-ring', 'tale-hush', 'tale-chapel', 'tale-loader')
          if (boarders(t).includes(prisoner)) t.watch!.prisoner = prisoner
          if (hurt > 0) g.roster.members[hurt].returns = g.day + 1
          yield g
        }
}

test('nobody is ever in two places, and nobody’s missing', () => {
  for (const g of flights()) {
    const t = g.tale!, at = whereabouts(g), all = Object.keys(at).map(Number), html = quarters(g, -1, (id) => id)
    for (const i of boarders(t)) assert.ok(i in at)
    assert.ok(all.length <= 15)
    assert.equal(html.match(/class="berth /g)!.length, all.length, 'a bunk each')
    for (const i of all) {
      if (!i) continue
      const seen = html.split(`src="${portrait(i)}"`).length - 1
      assert.equal(seen, at[i] === 'mess' || at[i] === 'bunks' ? 1 : 0, `${t.mission} ${t.step} ${i} ${at[i]}`)
    }
    if (t.watch!.prisoner >= 0) assert.equal(at[t.watch!.prisoner], 'taken')
  }
})

test('whoever has something to say is at the table, and the click goes to their conversation', () => {
  for (const g of flights()) {
    const t = g.tale!
    if (t.step !== 'home') continue
    const next = () => waiting(t).filter((id) => id !== 'supper').map(Number)
    for (const i of next()) assert.equal(whereabouts(g)[i], 'mess', `${t.mission}: ${i}`)
    if (waiting(t)[0] === 'supper') {
      assert.doesNotMatch(quarters(g, -1, String), /t-talk/, 'supper first')
      assert.match(quarters(g, -1, String), /Sit down to supper/)
      t.heard.push((t.mission > 1 ? t.mission + '.' : '') + 'supper-0')
    }
    for (const i of next()) assert.match(quarters(g, -1, String), new RegExp(`class="sitter" data-act="t-talk:${i}"`))
  }
})

test('somebody in a brig can’t be sat with until they’re back', () => {
  const g = newTale(3, 'Captain'), t = g.tale!
  Object.assign(t, { step: 'home', heard: ['supper-0'] })
  assert.ok(waiting(t).includes('2'))
  t.watch!.prisoner = 2
  assert.ok(!waiting(t).includes('2'))
  assert.match(show(g, 'quarters-2'), /Nobody’s touched the bunk[\s\S]*data-act="sb:6"/)
  t.watch!.prisoner = -1
  assert.ok(waiting(t).includes('2'))
})

test('nobody in a brig has a line in anybody else’s conversation', () => {
  let kept = 0
  for (const g of flights()) {
    const t = g.tale!, who = t.watch!.prisoner
    if (t.step !== 'home' || who < 0) continue
    for (const id of waiting(t)) {
      if (id === 'supper') continue
      const chat = scene(id, t)!
      assert.ok(![...chat.lines, ...chat.replies.flatMap((r) => r.back)].some(([i]) => i === who), t.mission + ': ' + id)
      kept++
    }
  }
  assert.ok(kept > 40, 'most of them don’t have to wait')
})

test('the sickbay and the bunks agree about who’s in bed', () => {
  const g = newTale(3, 'Captain'), t = g.tale!
  t.step = 'breach'
  g.roster.members[10].returns = g.day + 1
  assert.equal(whereabouts(g)[10], 'sickbay')
  assert.match(show(g, '2'), /<p>Moth<\/p>/)
  assert.equal(word(g, 10).length, 1)
})

test('the hull shows, and mending it puts it right', () => {
  const g = newTale(3, 'Captain'), full = maxHull(g)
  for (const [share, level] of [[1, 0], [0.9, 0], [0.7, 1], [0.5, 2], [0.2, 3]]) {
    g.hull = full * share
    assert.equal(damage(g).level, level)
    assert.equal((quarters(g, -1, String).match(/class="hole"/g) ?? []).length, [0, 1, 1, 2][level])
  }
})

test('everybody has a word for you and something on the shelf, and looking changes nothing', () => {
  for (const mission of [9, 10]) {
    const g = newTale(3, 'Captain'), t = g.tale!
    Object.assign(t, { mission, step: 'breach', pact: 'shared' })
    t.done.push('tale-ring', 'tale-hush', 'tale-chapel', 'tale-loader')
    const before = JSON.stringify(g), all = Object.keys(whereabouts(g)).map(Number)
    assert.equal(all.length, 15)
    for (const i of all) {
      if (i) assert.equal(word(g, i).length, 3)
      const k = keepsake(g, i)
      assert.ok(k.name && k.text && !k.text.includes('<b>'))
      if (k.picture) assert.ok(existsSync('public/comic/' + k.picture + '.webp'))
      assert.doesNotMatch(show(g, 'quarters-' + i), /undefined|NaN/)
    }
    assert.equal(JSON.stringify(g), before)
  }
})

test('there’s always a way back to the job, and every other room is one click away', () => {
  const g = newTale(3, 'Captain'), t = g.tale!
  for (const step of steps) {
    t.step = step
    const html = show(g)
    assert.match(html, step === 'home' ? /class="onward" data-act="t-tab:map"/ : /class="onward" data-act="sb:close"/)
    for (const to of ['0', '1', '2', '3', '5', '6', 'book', 'plan']) assert.ok(html.includes(`data-act="sb:${to}"`), to)
  }
})
