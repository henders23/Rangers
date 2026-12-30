import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { damage, keepIcon, keepsake, posted, whereabouts, word } from '../src/below.ts'
import { posts } from '../src/posts.ts'
import { scene, waiting } from '../src/mess.ts'
import { shipbook } from '../src/shipbook.ts'
import { boarders, newTale } from '../src/tale.ts'
import { maxHull } from '../src/campaign.ts'
import { pageOf, view } from './look.ts'

const steps = ['table', 'breach', 'offer', 'home'] as const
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
    const t = g.tale!, at = whereabouts(g), all = Object.keys(at).map(Number)
    for (const i of boarders(t)) assert.ok(i in at)
    assert.ok(all.length <= 15)
    assert.ok(all.filter((i) => at[i] === 'mess').length <= Math.max(5, waiting(t).length))
    if (t.watch!.prisoner >= 0) assert.equal(at[t.watch!.prisoner], 'taken')
  }
})

test('whoever has something to say is in the mess or at their post, and you can get to their conversation there', () => {
  for (const g of flights()) {
    const t = g.tale!
    if (t.step !== 'home') continue
    const next = () => waiting(t).filter((id) => id !== 'supper').map(Number)
    for (const i of next()) assert.equal(whereabouts(g)[i], posted(t, i) ? 'post' : 'mess', `${t.mission}: ${i}`)
    delete t.news
    const listed = view(g, {})
    if (waiting(t)[0] === 'supper') {
      assert.match(listed, /t-talk:supper/)
      t.heard.push((t.mission > 1 ? t.mission + '.' : '') + 'supper-0')
    }
    const after = view(g, {})
    for (const i of next()) assert.ok((posted(t, i) ? view(g, { tab: 'ship', room: posts(g).find((p) => p.who === i)!.room }) : after).includes(`data-act="t-talk:${i}"`), `${t.mission}: ${i}`)
  }
})

test('somebody in a brig can’t be sat with until they’re back', () => {
  const g = newTale(3, 'Captain'), t = g.tale!
  Object.assign(t, { step: 'home', heard: ['supper-0'] })
  assert.ok(waiting(t).includes('2'))
  t.watch!.prisoner = 2
  assert.ok(!waiting(t).includes('2'))
  assert.match(view(g), /data-act="sb:captive"/)
  assert.match(shipbook(g, 'captive', String), /Teller is captive[\s\S]*data-act="breakout"[\s\S]*data-act="ransom"/)
  assert.doesNotMatch(view(g, {}), /t-talk:2"/)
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

test('somebody in the sickbay can be visited once', () => {
  const g = newTale(3, 'Captain'), t = g.tale!
  t.step = 'breach'
  g.roster.members[10].returns = g.day + 1
  assert.equal(whereabouts(g)[10], 'sickbay')
  t.step = 'home'
  t.heard.push('supper-0', '10-0')
  delete t.news
  assert.match(view(g, {}), /data-act="sb:sick-10"/)
  assert.match(shipbook(g, 'sick-10', String), /Moth is in the sickbay[\s\S]*data-act="aboard:visit-10"/)
  assert.equal(word(g, 10).length, 1)
})

test('the hull shows, and mending it puts it right', () => {
  const g = newTale(3, 'Captain'), full = maxHull(g)
  g.tale!.step = 'home'
  for (const [share, level] of [[1, 0], [0.9, 0], [0.7, 1], [0.5, 2], [0.2, 3]]) {
    g.hull = full * share
    assert.equal(damage(g).level, level)
    assert.ok(view(g, { open: 'look' }).includes(damage(g).text))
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
      assert.ok(keepIcon(g, i, String), 'something to look at')
      const page = view(g, { who: pageOf(i), fold: 'file' })
      assert.ok(page.includes(k.name), String(i))
      assert.doesNotMatch(page + view(g, { who: pageOf(i), fold: 'pals' }), /undefined|NaN/)
    }
    assert.equal(JSON.stringify(g), before)
  }
})
