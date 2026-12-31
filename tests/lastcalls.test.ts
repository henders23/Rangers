import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { bareWall, ending, voices } from '../src/act4.ts'
import { costOf } from '../src/act2.ts'
import { outcome, type Battle } from '../src/battle.ts'
import { escort } from '../src/crossings.ts'
import * as dovi from '../src/dovi.ts'
import * as elsie from '../src/elsie.ts'
import { codas } from '../src/finale.ts'
import { waiting } from '../src/mess.ts'
import { comics, talks } from '../src/missions.ts'
import { wordsOf, type Beat } from '../src/pages.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { callersFor } from '../src/silence.ts'
import { comeHome, fight, land, newTale, onTheTable, type Tale } from '../src/tale.ts'
import { endTurn, result } from '../src/tactics.ts'
import { duel, dice } from './coyotes.ts'

const words = (beats: Beat[]) => beats.flatMap(wordsOf).join(' / ')
const at = (mission: number, step: Tale['step'], past: Partial<Tale> = {}, seed = 5) => {
  const g = newTale(seed, 'Captain')
  Object.assign(g.tale!, { mission, step, box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: mission > 7 ? 'shared' : '', wray: mission > 8 ? 'cleared' : '', late: mission > 9 ? 'humans' : '', pods: mission > 11 ? 'covered' : '', heard: Object.keys(comics) }, past)
  Object.assign(g.level, { armor: 2, guns: 2, shield: 1 })
  return g
}
const rang = (mission: number, step: Tale['step'], how: dovi.Dovi) => {
  const g = at(mission, step)
  g.tale!.watch!.dovi = how
  return g
}
const oneLeft = (b: Battle) => b.enemies.forEach((e, i) => i && (e.hp = 0))

test('Dovi rings once there’s one ship left, and only once', () => {
  const g = at(6, 'breach'), t = g.tale!, b = fight(g, dovi.during)
  b.elapsed = 40
  assert.ok(!dovi.rings(b, dovi.during, t, 0), 'three ships are still shooting')
  oneLeft(b)
  assert.ok(!dovi.rings(b, dovi.during, t, 39), 'the caretaker gets to finish his sentence')
  assert.ok(dovi.rings(b, dovi.during, t, 30))
  b.enemies[0].hp = 1
  assert.ok(dovi.rings(b, dovi.during, t, 39.9), 'you can’t win before he rings')
  assert.ok(!dovi.rings(b, 'tale-lure', t, 0))
  dovi.answerDovi(t, b, 'left')
  assert.ok(!dovi.rings(b, dovi.during, t, 0))
})

test('putting him through costs hull, and never the ship', () => {
  for (const hp of [20, 7, 3, 1]) {
    const g = at(6, 'breach'), b = fight(g, dovi.during)
    b.hp = hp
    const off = dovi.cost(b)
    dovi.answerDovi(g.tale!, b, 'through')
    assert.equal(b.hp, hp - off)
    assert.ok(b.hp >= Math.min(hp, 3) && off <= dovi.blocks)
    assert.equal(outcome(b), '')
  }
  const g = at(6, 'breach'), b = fight(g, dovi.during), hp = b.hp
  dovi.answerDovi(g.tale!, b, 'left')
  assert.equal(b.hp, hp)
})

test('the battle can still be won after putting him through', () => {
  const won = (how: dovi.Dovi) => {
    let n = 0
    for (let seed = 1; seed <= 24; seed++) {
      const g = at(6, 'breach', {}, seed), b = fight(g, dovi.during), roll = dice(seed)
      let since = -1
      // Answered when he rings, which is with one ship left.
      n += Number(duel(b, () => {
        const left = b.enemies.filter((e) => e.hp > 0).length
        if (left === 1 && since < 0) since = b.elapsed
        if (since >= 0 && dovi.rings(b, dovi.during, g.tale, since)) dovi.answerDovi(g.tale!, b, how)
        return roll()
      }) === 'won' && g.tale!.watch!.dovi === how)
    }
    return n
  }
  const [left, through] = [won('left'), won('through')]
  console.log({ left, through })
  assert.ok(through >= left / 2)
})

test('what comes of it: the boats, the tape, and whether Sira’s got a plan', () => {
  const left = rang(6, 'home', 'left'), through = rang(6, 'home', 'through'), never = at(6, 'home')
  assert.match(words(costOf(through.tale!)), /ringing the bell.*Forty-one boats/)
  assert.match(words(costOf(left.tale!)), /eleven seconds/)
  assert.doesNotMatch(words(costOf(never.tale!)), /bell|eleven/)
  for (const [g, boats] of [[left, 2], [through, 3], [never, 2]] as const) {
    escort(g, 0)
    escort(g, 2)
    assert.equal(g.tale!.watch!.boats.length, boats)
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
    assert.ok(waiting(g.tale!).includes('4'))
  }
  const plans = (how: dovi.Dovi) => onTheTable(rang(7, 'table', how).tale!)
  assert.deepEqual([plans('left').includes('thread'), plans('left').length, plans('through').length], [false, 2, 3])
  assert.ok(onTheTable(rang(8, 'table', 'left').tale!).length === 3)
  assert.ok(dovi.silent(rang(7, 'breach', 'through').tale!) && !dovi.silent(rang(8, 'table', 'through').tale!))
  assert.equal(callersFor({ watch: left.tale!.watch })[1], 'Dovi')
  assert.match(words(voices(left.tale!)), /I’ll ring back/)
  assert.doesNotMatch(words(voices(through.tale!)), /ring back/)
  assert.equal(decodeCheckpoint(JSON.stringify(left).replace('"dovi":"left"', '"dovi":"maybe"')), undefined)
})

test('he’s rung about the cake before it matters', () => {
  const t = at(4, 'home').tale!
  assert.match(talks[4].scenes['4'](t).lines.map((l) => l[1]).join(' '), /urgent.*He’ll ring back/)
})

test('in the last room she rings after six rounds, and staying is one more', () => {
  const start = () => {
    const g = at(12, 'breach', { heart: 'line', at: 'heart' }), t = land(g, 'tale-stand')
    for (const u of t.units) u.hostile ? (u.hp = 0) : (u.hp = u.max = 999)
    t.wave = 99
    for (; t.round < t.fuse - 1; endTurn(t, () => 0.99)) assert.ok(!elsie.interrupts(t, g.tale))
    assert.equal(result(t), '')
    assert.ok(elsie.interrupts(t, g.tale))
    return { g, t }
  }
  const off = start()
  elsie.stay(off.t, 'off')
  assert.ok(!elsie.interrupts(off.t, off.g.tale))
  endTurn(off.t, () => 0.99)
  assert.equal(result(off.t), 'won')
  comeHome(off.g, 'tale-stand', true, { tactical: off.t })
  assert.equal(off.g.tale!.watch!.elsie, 'off')
  const on = start()
  elsie.stay(on.t, 'on')
  endTurn(on.t, () => 0.99)
  assert.equal(result(on.t), '', 'one more')
  assert.ok(!elsie.interrupts(on.t, on.g.tale))
  endTurn(on.t, () => 0.99)
  assert.equal(result(on.t), 'won')
  comeHome(on.g, 'tale-stand', true, { tactical: on.t })
  assert.equal(on.g.tale!.watch!.elsie, 'on')
  assert.ok(decodeCheckpoint(JSON.stringify(on.g)))
  const lost = start()
  elsie.stay(lost.t, 'on')
  comeHome(lost.g, 'tale-stand', false, { tactical: lost.t })
  assert.equal(lost.g.tale!.watch!.elsie, undefined, 'she rings again if you have to go again')
})

test('burn the ship and she rings before the end, and staying costs the photographs', () => {
  const t = at(12, 'home', { heart: 'ship', lost: [1, 3], heard: Object.keys(comics).filter((id) => id !== 'end') }).tale!
  assert.ok(elsie.due(t) && !elsie.saying(t))
  assert.ok(!elsie.due({ ...t, heard: [...t.heard, 'end'] }), 'not in a campaign that’s already over')
  assert.ok(!elsie.due({ ...t, heart: 'line' }))
  const never = ending(t)
  t.watch!.elsie = 'off'
  assert.ok(!elsie.due(t) && !elsie.saying(t))
  assert.match(words(ending(t)), /quiet at night now\.$/)
  assert.equal(ending(t).length, never.length + 1)
  t.watch!.elsie = 'on'
  assert.ok(!elsie.due(t) && elsie.saying(t))
  const on = words(ending(t))
  assert.match(on, /Hask\. Grist\./)
  assert.match(on, /badge was on the ship.*It’s Tuesday, Captain/)
  assert.doesNotMatch(on, /let Vance’s badge go/)
  assert.match(words(ending({ ...t, heart: 'line' })), /let Vance’s badge go.*It’s Tuesday/)
  t.heard.push('night-night')
  assert.ok(!elsie.saying(t))
})

test('each has its own last page in the logbook', () => {
  const g = at(12, 'home', { heart: 'ship' }), many = codas(g).length
  Object.assign(g.tale!.watch!, { dovi: 'left', elsie: 'on' })
  assert.equal(codas(g).length, many + 2)
})

test('nobody says her name before Vance does, and every page is short, and drawn', () => {
  assert.ok(!callersFor({}).includes('Elsie'))
  const t = (how: object) => ({ watch: how }) as never
  const all = [dovi.ringing, dovi.through, dovi.helm(t({ dovi: 'left' })), dovi.helm(t({ dovi: 'through' })), dovi.inThere(t({ dovi: 'left' })), dovi.tape(t({ dovi: 'left' })), dovi.bell(t({ dovi: 'through' })),
    elsie.calling, elsie.click, elsie.hello, elsie.goodnight, elsie.quiet(t({ elsie: 'on' })), elsie.quiet(t({ elsie: 'off' })), bareWall([1, 2])].flat()
  for (const beat of all) {
    assert.ok(wordsOf(beat).length <= 3 && wordsOf(beat).every((w) => w.length <= 70), words([beat]))
    const picture = 'illustration' in beat ? beat.illustration : 'picture' in beat ? beat.picture : undefined
    if (picture) assert.ok(existsSync('public/comic/' + picture + '.webp'), picture)
  }
  for (const lines of Object.values(dovi.after)) for (const [, , line] of lines) assert.ok(line.split(' ').length <= 9)
})
