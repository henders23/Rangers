import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { figures } from '../src/figures.ts'
import { figure, isNew, seats, table } from '../src/table.ts'
import { profiles } from '../src/roster.ts'
import { newTale } from '../src/tale.ts'
import { view } from './look.ts'

function home(mission = 5, hands: number[] = []) {
  const g = newTale(3, 'Captain'), t = g.tale!
  Object.assign(t, { mission, step: 'home', box: 'sold', at: 'marrow', hands })
  for (const id of hands) Object.assign(g.roster.members[id], { hired: true, missions: 2 })
  return g
}
function die(g: ReturnType<typeof home>, id: number, days = 2) {
  g.tale!.lost.push(id)
  Object.assign(g.roster.members[id], { hired: false, returns: g.day + days })
}

test('everybody but the Captain has a picture to sit in the mess with', () => {
  for (let id = 1; id < profiles.length; id++) {
    assert.ok(figures[figure(id)], profiles[id].name)
    assert.ok(existsSync('public/comic/sat-' + figure(id) + '.webp'), profiles[id].name)
  }
  for (const name of ['mess', 'mess-home', 'mess-hit']) assert.ok(existsSync('public/comic/top-' + name + '.webp'))
})

test('whoever’s just died leaves a chair, and it fills up again but the photograph stays', () => {
  const g = home(5, [15, 16])
  die(g, 15)
  const now = table(g)
  assert.deepEqual(now.seats.filter((s) => s.empty).map((s) => s.id), [15])
  assert.ok(now.says.some(([, line]) => /Corrigan|chair/.test(line)))
  assert.match(view(g), /Corrigan’s empty chair/)
  g.day += 3
  assert.ok(!table(g).seats.some((s) => s.empty))
  assert.match(view(g), /<figcaption>Corrigan/)
})

test('somebody new asks about the empty chair', () => {
  const g = home(5, [15, 16])
  die(g, 15)
  g.roster.members[16].missions = 0
  assert.ok(isNew(g, 16))
  const { seats: list, says } = table(g)
  assert.ok(list.find((s) => s.id === 16)?.standing)
  assert.deepEqual(says.map(([, line]) => line), ['Is anybody sitting there?', 'Corrigan was.'])
  // Once they've been out, they've earned a seat.
  g.roster.members[16].missions = 1
  assert.ok(!table(g).seats.find((s) => s.id === 16)?.standing)
})

test('anybody hurt is at the table, and they’re who’s being talked to', () => {
  const g = home()
  g.roster.members[6].returns = g.day + 2
  const { seats: list, says } = table(g)
  assert.ok(list.find((s) => s.id === 6)?.hurt)
  assert.equal(says.at(-1)![0], 6)
  assert.match(view(g), /aria-label="Dutch, hurt"/)
})

test('whoever’s talking is in the room, whatever’s happened, and it’s never crowded', () => {
  let quiet = 0
  for (let mission = 1; mission <= 12; mission++)
    for (let dead = 0; dead < 4; dead++)
      for (let hurt = 0; hurt < 5; hurt++)
        for (let day = 0; day < 6; day++) {
          const g = home(mission, [15, 22, 30, 41, 50])
          g.day += day
          for (const id of [15, 22, 30].slice(0, dead)) die(g, id)
          for (const id of [2, 6, 1, 41].slice(0, hurt)) g.roster.members[id].returns = g.day + 1
          g.roster.members[50].missions = day % 2
          const { seats: list, says } = table(g), ids = list.map((s) => s.id)
          assert.ok(list.length <= seats && new Set(ids).size === ids.length)
          // It's only ever quiet when nothing's happened.
          if (!says.length) quiet++
          assert.ok(says.length <= 2 && (says.length || (!dead && !hurt && g.roster.members[50].missions)))
          for (const [who, line] of says) {
            assert.ok(list.some((s) => s.id === who && !s.empty), `${who} isn’t there`)
            assert.ok(line.split(' ').length <= 13, line)
          }
          // The one who speaks first is on the left.
          const row = says.map(([who]) => list.findIndex((s) => s.id === who && !s.behind)).filter((i) => i >= 0)
          assert.ok(row.length < 2 || row[0] < row[1])
        }
  assert.ok(quiet < 12, quiet + ' quiet nights')
})

test('looking at the mess changes nothing', () => {
  const g = home(5, [15]), before = JSON.stringify(g)
  table(g)
  view(g)
  assert.equal(JSON.stringify(g), before)
})
