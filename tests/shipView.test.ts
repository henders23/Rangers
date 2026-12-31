import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { newTale } from '../src/tale.ts'
import { view } from './look.ts'

function home() {
  const g = newTale()
  Object.assign(g.tale!, { step: 'home', box: 'sold' })
  return g
}
const pictures = (page: string) => [...page.matchAll(/src="(kestrel-[a-z]+)"/g)].map((m) => m[1])

test('she opens on her rooms, or on whatever needs doing', () => {
  const g = home()
  assert.match(view(g, { tab: 'ship' }), /at-decks/)
  g.tale!.fuel = 2
  assert.match(view(g, { tab: 'ship' }), /at-fuel/)
  g.hull -= 10
  assert.match(view(g, { tab: 'ship' }), /at-hull/)
})

test('the hull is shown shut, and picking a part takes her side off and lights that part', () => {
  const g = home()
  g.tale!.mission = 5
  const shut = view(g, { tab: 'ship', part: 'hull' })
  assert.match(shut, /class="o-ship closed at-hull"><img src="kestrel-hull"/)
  assert.doesNotMatch(shut, /class="lit on"/)
  for (const part of ['guns', 'shields', 'power', 'fuel', 'decks'] as const) {
    const page = view(g, { tab: 'ship', part })
    assert.match(page, new RegExp(`class="o-ship open opening at-${part}"><img src="kestrel-cutaway"`))
    assert.match(page, new RegExp(`class="lit on" data-act="t-part:${part}"`))
    // Going from one part to the next, she's already open.
    assert.ok(!view(g, { tab: 'ship', part, was: 'guns' }).includes('class="cover"'))
    for (const name of pictures(page)) assert.ok(existsSync(new URL('../public/comic/' + name + '.webp', import.meta.url)), name)
  }
  assert.match(view(g, { tab: 'ship', part: 'hull', was: 'guns' }), /closed shutting at-hull/)
})

test('rooms open straight from the picture, and there’s a way back', () => {
  const g = home(), decks = view(g, { tab: 'ship', part: 'decks' })
  for (const id of [0, 1, 3, 5, 8]) assert.ok(decks.includes(`data-act="t-room:${id}"`))
  // Whoever works there is always on show. The empty rooms aren't.
  assert.ok(!view(g, { tab: 'ship', part: 'guns' }).includes('t-room:8'))
  assert.match(view(g, { tab: 'ship', room: 8 }), /data-act="t-shut"/)
})

test('what you fit shows on her', () => {
  const g = home(), group = (name: string) => view(g, { tab: 'ship' }).match(new RegExp(`<g class="f-${name}">([\\s\\S]*?)</g>\\s*(?=<g class="f-|</svg>)`))![1].length
  for (const [key, name] of [['armor', 'hull'], ['shield', 'shields'], ['guns', 'guns']] as const) {
    const sizes = [0, 1, 2].map((n) => ((g.level[key] = n), group(name)))
    assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2], name + sizes)
  }
  const bare = group('guns')
  for (const rig of [1, 6, 7]) {
    g.tale!.watch!.guns = rig === 7 ? [0, 0, 7, 0] : [rig, 0, 0, 0]
    assert.notEqual(group('guns'), bare, 'rig ' + rig)
  }
})
