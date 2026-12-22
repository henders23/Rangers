import assert from 'node:assert/strict'
import test from 'node:test'
import { send } from '../src/engineering.ts'
import { aim, evade, fire, outcome, power, step } from '../src/battle.ts'
import { act, active, canExecute, canTake, chance, covered, endTurn, flanked, moves, spotted } from '../src/tactics.ts'
import { evenOdds, keepAlive, lessons, permitted, shipDrill, squadDrill, steadyHand } from '../src/tutorial.ts'

test('Every squad lesson can be finished with the orders it teaches', () => {
  const t = squadDrill()
  const s = { tactical: t, menu: false }
  const go = (cmd: Parameters<typeof act>[1], v: number) => {
    assert.ok(permitted(lesson, cmd + ':' + v, s), lesson.title + ' blocks ' + cmd)
    act(t, cmd, v, steadyHand)
  }
  let lesson = lessons.squad[0]
  const play: Record<string, () => void> = {
    'Get behind something': () => go('move', moves(t, active(t)).find((p) => covered(t, p))!),
    'Change Ranger': () => void (t.selected = 1),
    'Take the shot': () => go('shoot', 3),
    'Their turn': () => endTurn(t, evenOdds),
    'Go round the side': () => {
      assert.equal(permitted(lesson, 'shoot:3', s), false)
      const u = active(t)
      go('move', moves(t, u).find((p) => flanked(t, p, t.units[3].pos) && chance(t, { ...u, pos: p }, t.units[3]))!)
      go('shoot', 3)
    },
    'Keep their head down': () => go('suppress', 3),
    'Two for one': () => {
      go('grenade', 8 * 16 + 5)
      assert.ok(t.units[3].hp < t.units[3].max && t.units[5].hp < t.units[5].max)
    },
    'Patch the holes': () => go('heal', 0),
    'Let them come to you': () => go('watch', 0),
    'And wait': () => {
      endTurn(t, evenOdds)
      assert.ok(t.cues.some((c) => c.kind === 'fire' && c.reaction), 'Overwatch fires')
    },
    'Hands up': () => {
      assert.ok(canTake(t, t.units[3]) && canExecute(t, t.units[3]))
      go('execute', 3)
    },
    Doors: () => go('open', 5 * 16 + 9),
    'Do what you came for': () => {
      for (let i = 0; i < 4 && !t.secured; i++) {
        const goal = t.objective
        const near = moves(t, active(t)).sort((a, b) => Math.abs(a - goal) - Math.abs(b - goal))[0]
        if (Math.abs(active(t).pos - goal) > 1) go('move', near)
        go('secure', 0)
      }
    },
  }
  for (lesson of lessons.squad) {
    lesson.begin?.(s)
    if (!lesson.done) continue
    assert.equal(lesson.done(s), false, lesson.title + ' starts unfinished')
    if (/shot|side|head|Two/.test(lesson.title)) assert.ok(spotted(t, t.units[3].pos), lesson.title + ' has a visible target')
    play[lesson.title]()
    assert.ok(lesson.done(s), lesson.title)
    assert.equal(t.units.filter((u) => !u.hostile && u.hp).length, 3)
  }
})

test('Every ship lesson can be finished and nobody dies on the range', () => {
  const b = shipDrill()
  const s = { battle: b, menu: false }
  const run = (until: () => boolean) => {
    b.paused = false
    for (let i = 0; i < 4000 && !until() && !b.paused; i++) {
      keepAlive(b)
      step(b, 0.05)
      assert.equal(outcome(b), '')
    }
  }
  const play: Record<string, () => void> = {
    'Pick a room': () => aim(b, 1),
    'Start the clock': () => void (b.paused = false),
    'Use the spare power': () => power(b, 0, 1),
    'Torpedoes don’t do sums': () => { b.paused = false; fire(b, 0) },
    'The one that kills captains': () => evade(b),
    'Or stop it at the source': () => { b.paused = false; fire(b, 0) },
    'Put the fire out': () => send(b.deck, 0),
    'Or take her home': () => void (b.disable = true),
    'Wait for the window': () => { aim(b, 1); run(() => false) },
  }
  for (const lesson of lessons.ship) {
    lesson.begin?.(s)
    if (!lesson.done) continue
    assert.equal(lesson.done(s), false, lesson.title + ' starts unfinished')
    if (play[lesson.title]) play[lesson.title]()
    else run(() => lesson.done!(s))
    assert.ok(lesson.done(s), lesson.title)
  }
})

test('A late dodge can be tried again and a drill never ends in defeat', () => {
  const b = shipDrill()
  const s = { battle: b, menu: false }
  const lesson = lessons.ship.find((l) => l.missed)!
  for (let round = 0; round < 12; round++) {
    lesson.begin!(s)
    b.paused = false
    for (let i = 0; i < 200 && !lesson.missed!(s); i++) {
      keepAlive(b)
      step(b, 0.05)
      b.paused = false
    }
    assert.equal(outcome(b), '')
  }
  lesson.begin!(s)
  b.paused = false
  evade(b)
  assert.ok(lesson.done!(s) && !lesson.missed!(s))
  const hull = b.hp, after = lessons.ship[lessons.ship.indexOf(lesson) + 1]
  after.begin!(s)
  b.paused = false
  for (let i = 0; i < 90 && !after.done!(s); i++) step(b, 0.05)
  assert.ok(after.done!(s))
  assert.equal(b.hp, hull, 'it really did miss')
  assert.ok(b.power.reduce((n, p) => n + p) <= b.supply)
})

test('Wasting a turn in the squad drill winds the step back instead of stranding anybody', () => {
  const t = squadDrill()
  const s = { tactical: t, menu: false }
  const lesson = (title: string) => {
    const l = lessons.squad.find((l) => l.title === title)!
    l.begin!(s)
    return l
  }
  const wrong = (title: string, waste: () => void) => {
    const l = lesson(title)
    waste()
    assert.equal(l.done!(s), false, title)
    assert.ok(l.missed!(s), title + ' notices')
    l.begin!(s)
    assert.equal(l.missed!(s), false, title + ' can be tried again')
  }
  wrong('Get behind something', () => {
    for (let i = 0; i < 2; i++) {
      t.selected = 0
      act(t, 'move', moves(t, t.units[0]).find((p) => !covered(t, p))!, steadyHand)
    }
  })
  wrong('Go round the side', () => {
    for (let i = 0; i < 2; i++) {
      t.selected = 0
      act(t, 'move', moves(t, t.units[0]).find((p) => !flanked(t, p, t.units[3].pos))!, steadyHand)
    }
  })
  wrong('Two for one', () => act(t, 'grenade', 3 * 16 + 4, steadyHand))
})
