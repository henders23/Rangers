import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chats } from '../src/home.ts'
import { posted, whereabouts } from '../src/below.ts'
import { postAt, posts } from '../src/posts.ts'
import { profiles } from '../src/roster.ts'
import { table } from '../src/table.ts'
import { boarders, newTale } from '../src/tale.ts'
import { view } from './look.ts'

function home(mission = 3) {
  const g = newTale(3, 'Captain')
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', at: 'marrow' })
  return g
}
const strip = (page: string) => page.match(/<section class="o-crew"[\s\S]*?<\/section>/)![0]

test('everybody in the mess and on the crew page can go on a mission, and nobody at a post can', () => {
  for (let mission = 1; mission <= 11; mission++) for (const joined of [false, true]) {
    const g = home(mission), t = g.tale!
    if (joined) t.done.push('tale-hush')
    const can = boarders(t), at = whereabouts(g)
    for (const { id } of table(g).seats) assert.ok(can.includes(id), profiles[id].name)
    for (const [, id] of strip(view(g)).matchAll(/data-act="t-(?:lock|mate):(\d+)"/g)) assert.ok(can.includes(Number(id)))
    assert.doesNotMatch(strip(view(g)), /t-mate/)
    for (const { who } of posts(g)) if (typeof who === 'number') {
      assert.ok(!can.includes(who))
      assert.equal(at[who], 'post')
    }
    assert.deepEqual(posts(g).map((p) => p.name), ['Sira', 'Juno', 'Munoz', ...(joined ? [] : ['AX-4'])])
  }
})

test('whoever’s at a post is on the ship, and the room has them in it', () => {
  const g = home(), ship = view(g, { tab: 'ship' })
  for (const { room, name, figure } of posts(g)) {
    assert.ok(existsSync('public/comic/' + figure + '.webp'), figure)
    assert.match(ship, new RegExp(`class="door pin" data-act="t-room:${room}"[^>]*aria-label="${name}`))
    const page = view(g, { tab: 'ship', room }), asked = view(g, { tab: 'ship', room, said: 0 })
    assert.ok(page.includes(`src="${figure}"`) && page.includes('data-act="t-ask"'), name)
    assert.ok(!asked.includes('data-act="t-ask"'))
    assert.notEqual(page.match(/o-hail[\s\S]*?<\/p>/)![0], asked.match(/o-hail[\s\S]*?<\/p>/)![0])
  }
})

test('nothing anybody at a post wants to say is lost, and the ship says it’s there', () => {
  let found = 0
  for (let mission = 1; mission <= 11; mission++) {
    const g = home(mission), t = g.tale!
    t.heard.push((mission > 1 ? mission + '.' : '') + 'supper-0')
    for (const c of chats(g)) {
      const post = posts(g).find((p) => p.who === (c.post ?? c.face)), crew = view(g)
      if (!post) { assert.ok(crew.includes(`data-act="${c.act}"`), c.title); continue }
      found++
      assert.ok(!crew.includes(`data-act="${c.act}"`), c.title)
      assert.match(crew, /data-act="t-tab:ship"[^>]*>(?:(?!<\/button>).)*<i/)
      assert.ok(view(g, { tab: 'ship', room: post.room }).includes(`data-act="${c.act}"`), c.title)
    }
  }
  assert.ok(found > 8, String(found))
})

test('in the early days a room can still be waiting for somebody', () => {
  const g = home(1)
  Object.assign(g.tale!, { box: '', founding: { stage: 0 } })
  assert.deepEqual(posts(g), [])
  assert.equal(postAt(g, 1), undefined)
  assert.ok(posted(g.tale!, 4))
  const ship = view(g, { tab: 'ship' })
  assert.doesNotMatch(ship, /class="door pin"/)
  // The room's still there to look round.
  assert.match(ship, /data-act="t-room:1"/)
  for (const room of [0, 1, 3, 5]) assert.doesNotMatch(view(g, { tab: 'ship', room }), /o-post|undefined|NaN/)
  Object.assign(g.tale!.founding!, { stage: 1 })
  assert.deepEqual(posts(g).map((p) => p.name), ['Sira', 'Munoz'])
})
