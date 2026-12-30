import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { asking, due, feuds, homeTogether, moveOn, pairs, sofar, tell, validPairs } from '../src/pairs.ts'
import { boarders, comeHome, land, newTale, party, sail, signOn, swap } from '../src/tale.ts'
import { table } from '../src/table.ts'
import { aidFor } from '../src/bleeding.ts'
import { shipbook } from '../src/shipbook.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { endTurn } from '../src/tactics.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import type { Campaign } from '../src/campaign.ts'
import { view } from './look.ts'

const Hask = 1, Teller = 2, Grist = 3, Dutch = 6, Moth = 10, Vohn = 14
function home(mission = 1, how?: 'yes' | 'no') {
  const g = newTale(3, 'Captain'), t = g.tale!
  Object.assign(t, { mission, step: 'home', box: 'sold', at: 'marrow', choice: mission > 1 ? 'left' : '' })
  if (how) t.watch!.pairs = sofar(mission, how)
  signOn(g)
  return g
}
const onward = (g: Campaign) => { moveOn(g); g.tale!.mission++ }
const lines = (g: Campaign) => due(g)?.says.map(([, line]) => line) ?? []

test('whichever way you answer, each pair has something to say through the campaign, and never twice', () => {
  for (const how of ['yes', 'no'] as const)
    for (const jobs of [1, 4]) {
      const g = home(), heard: string[] = []
      for (let mission = 1; mission < 12; mission++, g.tale!.mission++) {
        for (let n = 0; n < jobs; n++) {
          for (const p of asking(g)) assert.ok(tell(g, p.id, how))
          if (g.tale!.mission === 5 && how === 'yes') g.tale!.watch!.pairs!.squared = true
          const now = due(g)
          if (now) {
            heard.push(now.key)
            assert.deepEqual(table(g).says, now.says)
            assert.ok(now.says.every(([, line]) => line.split(' ').length <= 13), now.key)
          }
          moveOn(g)
        }
      }
      assert.equal(new Set(heard).size, heard.length)
      // Even if you never take a side job, you get most of each story.
      for (const p of pairs) assert.ok(heard.filter((k) => k.startsWith(p.id)).length >= (jobs > 1 ? 4 : 2), how + jobs + p.id + heard)
      assert.ok(validPairs(g.tale!.watch!.pairs))
    }
})

test('they only ask once, and only while both of them are aboard', () => {
  const g = home(3)
  assert.deepEqual(asking(g).map((p) => p.id), ['arm'])
  assert.match(view(g), /sb:pair-arm/)
  const page = shipbook(g, 'pair-arm', String)
  assert.ok(page.includes('tell:arm-yes') && page.includes('tell:arm-no'))
  g.tale!.watch!.prisoner = Moth
  assert.equal(asking(g).length, 0)
  assert.equal(tell(g, 'arm', 'yes'), false)
  g.tale!.watch!.prisoner = -1
  assert.ok(tell(g, 'arm', 'no'))
  assert.equal(tell(g, 'arm', 'yes'), false)
  assert.ok(decodeCheckpoint(JSON.stringify(g)))
  for (const p of pairs) assert.ok(sceneAlt(p.picture) && existsSync('public/comic/' + p.picture + '.webp'))
})

test('kept apart, Hask and Moth never go on the same job, and Moth shoots better', () => {
  const g = home(3), aim = land(g, 'tale-scrap', [0, Hask, Teller, Moth]).units.find((u) => u.id === Moth && !u.hostile)!.accuracy
  tell(g, 'arm', 'no')
  g.roster.slots = [0, Hask, Moth]
  g.tale!.fourth = Teller
  const team = party(g)
  assert.ok(team.length === 4 && !(team.includes(Hask) && team.includes(Moth)))
  assert.deepEqual(swap(g, 'tale-scrap', [0, Hask, Teller, Grist], Teller, Moth), [0, Hask, Teller, Grist])
  assert.deepEqual(swap(g, 'tale-scrap', [0, Hask, Teller, Grist], Hask, Moth), [0, Moth, Teller, Grist])
  assert.match(view(g, { muster: { job: 'tale-scrap', team: [0, Hask, Teller, Grist], pick: Teller } }), /Moth won’t go with Hask/)
  assert.equal(land(g, 'tale-scrap', [0, Dutch, Teller, Moth]).units.find((u) => u.id === Moth && !u.hostile)!.accuracy, aim + 10)
  // Somebody's own job still has them on it.
  assert.ok(party(home(4, 'no'), 'tale-forty').includes(Moth))
  // If there's nobody else left, they go anyway.
  for (const id of [Teller, Grist, Dutch]) g.roster.members[id].returns = g.day + 2
  assert.deepEqual(party(g).sort((a, b) => a - b), [0, Hask, Moth])
})

test('once they’ve won a job together, Hask shoots back when Moth’s hit', () => {
  const g = home(3)
  tell(g, 'arm', 'yes')
  const first = land(g, 'tale-scrap', [0, Hask, Teller, Moth])
  assert.ok(!first.detail!.gifts!.includes('cover'))
  homeTogether(g, first, false)
  assert.ok(!g.tale!.watch!.pairs!.squared)
  homeTogether(g, first, true)
  assert.ok(g.tale!.watch!.pairs!.squared)
  let backed = 0
  // Somebody next to Moth, and Hask looking on from wherever there's a view.
  for (let n = 0; n < 12 && !backed; n++) {
    const t = land(g, 'tale-scrap', [0, Hask, Teller, Moth]), own = (id: number) => t.units.find((u) => u.id === id && !u.hostile)!
    const e = t.units.filter((u) => u.hostile && u.hp)[n % 4]
    for (const u of t.units) if (!u.hostile) u.hp = u.max = 99
    for (const id of [0, Teller]) own(id).hp = 0
    t.cover = []
    own(Moth).pos = e.pos + [1, -1, fieldWidth][n % 3]
    own(Hask).pos = own(Moth).pos + 1
    e.alert = true
    endTurn(t, () => 0)
    if (t.detail!.backed) {
      backed++
      assert.match(t.log, /Hask shoots back/)
      homeTogether(g, t, true)
    }
  }
  assert.ok(backed)
  assert.equal(due(g)!.key, 'arm.square')
  moveOn(g)
  assert.equal(due(g)!.key, 'arm.avenged')
})

test('Grist’s hands or Grist’s gun', () => {
  const power = (g: Campaign) => land(g, 'tale-scrap', [0, Grist, Dutch, Moth]).units.find((u) => u.id === Grist && !u.hostile)!.power
  const g = home(5), was = power(g)
  tell(g, 'stitch', 'yes')
  assert.equal(power(g), was - 1)
  const t = land(g, 'tale-scrap', [0, Grist, Dutch, Moth]), grist = t.units.find((u) => u.id === Grist)!, moth = t.units.find((u) => u.id === Moth)!
  moth.hp = 0
  moth.pos = grist.pos + 1
  assert.equal(aidFor(t, moth, grist), 'raise')
  t.detail!.gifts = []
  assert.notEqual(aidFor(t, moth, grist), 'raise')
  const other = home(5)
  tell(other, 'stitch', 'no')
  assert.equal(power(other), was + 1)
})

test('Vohn takes a mission to think about it, or finds out for himself', () => {
  const g = home(7)
  signOn(g)
  assert.ok(boarders(g.tale!).includes(Vohn))
  tell(g, 'pins', 'yes')
  assert.deepEqual(feuds(g.tale!), [[Dutch, Vohn]])
  assert.deepEqual(lines(g)[0], 'Then you owe me a son.')
  onward(g)
  g.tale!.step = 'table'
  assert.equal(feuds(g.tale!).length, 1)
  g.tale!.step = 'home'
  assert.equal(feuds(g.tale!).length, 0)
  const spare = (c: Campaign) => land(c, 'tale-scrap', [0, Dutch, Teller, Vohn]).units.filter((u) => !u.hostile && [Dutch, Vohn].includes(u.id)).map((u) => u.spare)
  assert.deepEqual(spare(g), spare(home(8)).map((n) => n + 1))
  const lied = home(7)
  tell(lied, 'pins', 'no')
  assert.equal(feuds(lied.tale!).length, 0)
  onward(lied)
  assert.equal(feuds(lied.tale!).length, 1)
  lied.tale!.mission = 10
  assert.equal(feuds(lied.tale!).length, 1)
})

test('when one of them dies the other says one last thing, and that’s the end of it', () => {
  for (const how of ['yes', 'no', undefined] as const)
    for (let mission = 1; mission < 12; mission++)
      for (const p of pairs)
        for (const gone of p.who) {
          const g = home(mission, how), t = g.tale!, other = p.who.find((id) => id !== gone)!
          if (!boarders(t).includes(Vohn) && p.id === 'pins') continue
          t.lost.push(gone)
          g.roster.members[gone].returns = g.day + 2
          const now = due(g)
          if (now?.last) {
            assert.deepEqual(table(g).says, now.says)
            assert.deepEqual(now.says.map(([who]) => who), [other])
            moveOn(g)
          }
          for (let n = 0; n < 30; n++) {
            const next = due(g)
            assert.ok(!next?.key.startsWith(p.id + '.'), next?.key)
            for (const [who] of [...(next?.says ?? []), ...table(g).says]) assert.notEqual(who, gone)
            moveOn(g)
          }
          assert.ok(!asking(g).includes(p) && !feuds(t).includes(p.who))
          // Both of them, and nobody says anything.
          t.lost.push(other)
          assert.ok(!due(g)?.key.startsWith(p.id + '.'))
        }
})

test('Hask and Moth sit at opposite ends until they’re square', () => {
  const g = home(2), ids = () => table(g).seats.map((s) => s.id)
  // One of theirs is due, so they're both there.
  assert.equal(due(g)!.key, 'arm.chair')
  assert.deepEqual([ids()[0], ids().at(-1)], [Hask, Moth])
  Object.assign(g.tale!, { mission: 4 })
  g.tale!.watch!.pairs = { told: [], chose: { arm: { how: 'yes', at: 3 } }, squared: true }
  for (let n = 0; n < 9 && due(g)!.key !== 'arm.square'; n++) moveOn(g)
  assert.equal(Math.abs(ids().indexOf(Hask) - ids().indexOf(Moth)), 1)
})

test('a line stays until the next job, and leaving counts', () => {
  const g = home(1)
  assert.equal(due(g)!.key, 'arm.rain')
  table(g)
  assert.equal(due(g)!.key, 'arm.rain')
  comeHome(g, 'tale-scrap', true, { tactical: land(g, 'tale-scrap') })
  assert.equal(due(g)!.key, 'stitch.lamp')
  delete g.tale!.news
  sail(g)
  assert.ok(g.tale!.watch!.pairs!.told.includes('stitch.lamp'))
})

test('the last pages know what became of them', () => {
  const book = (how: 'yes' | 'no', lost: number[] = []) => { const g = home(12, how); g.tale!.lost = lost; return shipbook(g, 'book', String) }
  assert.match(book('yes'), /Hask carries the umbrella/)
  assert.match(book('no'), /one pin missing/)
  assert.doesNotMatch(book('yes', [Moth]), /umbrella/)
})
