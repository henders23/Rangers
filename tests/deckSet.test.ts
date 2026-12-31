import { isBurnt } from '../src/ruin.ts'
import { isTimber } from '../src/palisade.ts'
import { atVow } from '../src/order.ts'
import { atBrig, isGate } from '../src/brig.ts'
import { isFixture } from '../src/prison.ts'
import { isFitting } from '../src/tower.ts'
import { isTrophy } from '../src/warhall.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { inGlass } from '../src/harvester.ts'
import { atHeart } from '../src/silence.ts'
import { atMoon } from '../src/moon.ts'
import { atRidge } from '../src/ridge.ts'
import { readFileSync } from 'node:fs'
import { fieldCells, fieldHeight, fieldWidth, fitField } from '../src/battlefield.ts'
import { countries, countryOf, landmarks, lie, spot } from '../src/country.ts'
import { dress, dressAround, standing, styleOf } from '../src/deckSet.ts'
import { zones, dressing } from '../src/fieldScene.ts'
import type { Dressing } from '../src/kit.ts'
import { atMarket, isStall } from '../src/halfway.ts'
import { atHold } from '../src/hold.ts'
import { holed } from '../src/frigate.ts'
import { active, spotted } from '../src/tactics.ts'

import { decks, land, newTale, signOn } from '../src/tale.ts'
import { range as yard } from './range.ts'

const made = new Set([...readFileSync('scripts/assets/kit.py', 'utf8').matchAll(/(?:@piece|^piece)\('([a-z.]+)'/gm)].map((m) => m[1]))
type Row = { name: string; x: number; y: number; z: number }
function stand() {
  const rows: Row[] = []
  let was = ''
  const set = { begin: (key: string) => key !== was && ((was = key), (rows.length = 0), true), put: (name: string, x: number, y: number, z: number) => void rows.push({ name, x, y, z }), end() {} }
  return { rows, set: set as unknown as Dressing }
}
const game = newTale(3, 'Captain')
Object.assign(game.tale!, { mission: 7, step: 'breach', at: 'forge', box: 'sold', choice: 'stayed', truth: 'truth', ledger: 'leaked' })
signOn(game)
const every = Object.keys(decks).filter((id) => id !== yard).map((id) => [id, land(game, id)] as const).filter(([, t]) => t.field)

test('every deck in the story is furnished from pieces that exist', () => {
  assert.ok(made.size > 60)
  for (const [id, t] of every) for (const filming of [false, true]) {
    fitField(t)
    const { rows, set } = stand(), look = dressing(t)
    dress(set, t, { filming, light: false, look }, true)
    for (const r of rows) assert.ok(made.has(r.name), `${id} wants ${r.name}`)
    const f = t.field!, walls = t.walls.filter((p) => !f.doors.includes(p)).length
    const every = rows.filter((r) => r.name.startsWith('floor.')), floors = every.filter((r) => Math.abs(r.x) < fieldWidth / 2 && Math.abs(r.z) < fieldHeight / 2)
    // Outdoors, a close-up carries the ground on past the edge. Nothing else does.
    assert.equal(every.length > floors.length, filming && f.site === 'outpost' && !atRidge(t) && !atMoon(t) && !atVow(t), id)
    // One sheet does for most of the flagship.
    const want = fieldCells.length - f.steps.length - walls - f.gone.length
    if (holed(t)) assert.equal(standing(t).length + f.doors.filter((p) => t.walls.includes(p)).length, want, id + ' has a floor')
    else if (atMarket(t) || atHold(t) || atRidge(t) || atMoon(t) || atHeart(t) || atVow(t)) assert.ok(floors.length < want / 2, id + ' has a floor')
    // Theirs is laid in the hall and the stores, and the cells have a floor of their own.
    else if (atBrig(t)) assert.ok(floors.length < want, id + ' has a floor')
    else assert.equal(floors.length, want, id + ' has a floor')
    assert.equal(rows.filter((r) => r.name === 'stairs').length, f.steps.length, id)
    assert.equal(rows.filter((r) => r.name.startsWith('door.')).length, f.doors.filter((p) => !isGate(t, p)).length, id)
    // Everything you can hide behind is something you can see, or it's in a room with its roof still on.
    const roofed = (p: number) => (holed(t) || atMarket(t) || atHold(t) || atRidge(t) || atMoon(t) || atHeart(t) || atBrig(t)) && !filming && !spotted(t, p)
    for (const p of t.cover) if (!t.walls.includes(p) && !roofed(p) && !isStall(t, p) && !isBurnt(t, p) && !isTimber(t, p) && !isFixture(t, p) && !isFitting(t, p) && !isTrophy(t, p) && !inGlass(t, p) && !t.calls?.some((c) => c.at === p)) {
      const x = p % fieldWidth - (fieldWidth - 1) / 2, z = Math.floor(p / fieldWidth) - (fieldHeight - 1) / 2
      assert.ok(rows.some((r) => r.name.startsWith('prop.') && r.x === x && r.z === z), `${id}: nothing at ${p}`)
    }
  }
})

test('the set is only built again when something on it changes', () => {
  const t = land(game, every[0][0]), { set } = stand()
  let built = 0
  const watch = { ...set, begin: (k: string, l: boolean) => { const b = set.begin(k, l); built += Number(b); return b } } as unknown as Dressing
  const shoot = { filming: false, light: false, look: '' }
  dress(watch, t, shoot, true)
  t.units[0].pos++
  t.field!.sight.clear()
  dress(watch, t, shoot, false)
  assert.equal(built, 1, 'somebody walking about isn’t furniture')
  t.cover = t.cover.slice(1)
  dress(watch, t, shoot, false)
  assert.equal(built, 2)
})

test('the rooms next door stay off the deck', () => {
  const { rows, set } = stand(), [, t] = every[0]
  fitField(t)
  dressAround(set, styleOf(t, ''), 'raider', false, (x, z) => Math.abs(x) > fieldWidth / 2 + 1 || Math.abs(z) > fieldHeight / 2 + 1)
  assert.ok(rows.length > 100)
  assert.ok(rows.every((r) => made.has(r.name) && (Math.abs(r.x) > fieldWidth / 2 || Math.abs(r.z) > fieldHeight / 2)))
})

test('the lines on the deck match the rules', () => {
  for (const [id, t] of every) {
    fitField(t)
    const list = zones(t), spot = list.find((z) => z.kind === 'spot')!
    assert.deepEqual([...spot.cells], [active(t).pos], id)
    const area = list.filter((z) => z.kind === 'area')
    assert.ok(area.length && area.every((z) => z.cells.has(active(t).pos)))
  }
})

test('a deck brings its own size with it', () => {
  const big = land(game, 'tale-forge'), small = land(game, yard)
  assert.deepEqual([fieldWidth, fieldHeight], [16, 12])
  fitField(structuredClone(big))
  assert.deepEqual([fieldWidth, fieldHeight, fieldCells.length], [20, 14, 280])
  fitField(small)
  assert.equal(fieldCells.length, 192)
})

test('no two decks in the story are furnished alike', () => {
  const seen = new Map<string, string>()
  for (const [id, t] of every) if (t.field!.site !== 'outpost') {
    const { floor, wall, lamp, props } = styleOf(t, dressing(t)), key = [floor, wall, lamp, props].join()
    assert.equal(seen.get(key), undefined, `${id} looks like ${seen.get(key)}`)
    seen.set(key, id)
  }
})

test('decks differ along the tops of their walls as well', () => {
  const tops = new Map<string, number>()
  for (const [, t] of every) if (t.field!.site !== 'outpost') {
    const key = styleOf(t, dressing(t)).caps.join()
    tops.set(key, (tops.get(key) ?? 0) + 1)
  }
  assert.ok(tops.size >= 10, String(tops.size))
  assert.ok(Math.max(...tops.values()) <= 6, JSON.stringify([...tops]))
})

test('no two places without a roof look alike, and nothing out there gets in the way', () => {
  const wild = every.filter(([, t]) => t.field!.site === 'outpost')
  assert.ok(wild.length >= 2)
  assert.equal(new Set(wild.map(([, t]) => countryOf(t).name)).size, wild.length)
  for (const land of countries) for (const [wide, deep] of [[16, 12], [20, 14]]) {
    const { rows, set } = stand()
    landmarks(set, land, wide, deep, false)
    const clear = (x: number, z: number) => Math.max(Math.abs(x) - wide / 2, Math.abs(z) - deep / 2)
    assert.ok(rows.every((r) => made.has(r.name) && clear(r.x, r.z) > 0.35), land.name)
    // The big pieces keep right back from the edge.
    assert.ok(rows.filter((r) => r.name.startsWith('far')).every((r) => clear(r.x, r.z) >= 3), land.name)
    for (const [side, along, out] of land.masts) assert.ok(clear(...spot(side, along, out, wide, deep)) > 2)
    // The land meets the board flat.
    for (let x = -wide; x < wide; x += 0.7) assert.ok(Math.abs(lie(land, x, deep / 2, 0)[0]) < 1e-9)
  }
})
