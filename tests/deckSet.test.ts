import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fieldCells, fieldHeight, fieldWidth, fitField } from '../src/battlefield.ts'
import { dress, dressAround, styleOf } from '../src/deckSet.ts'
import { zones, dressing } from '../src/fieldScene.ts'
import type { Dressing } from '../src/kit.ts'
import { active } from '../src/tactics.ts'
import { decks, land, newTale, signOn } from '../src/tale.ts'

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
const every = Object.keys(decks).map((id) => [id, land(game, id)] as const).filter(([, t]) => t.field)

test('every deck in the story is furnished from pieces that exist', () => {
  assert.ok(made.size > 60)
  for (const [id, t] of every) for (const filming of [false, true]) {
    fitField(t)
    const { rows, set } = stand(), look = dressing(t)
    dress(set, t, { filming, light: false, look }, true)
    for (const r of rows) assert.ok(made.has(r.name), `${id} wants ${r.name}`)
    const f = t.field!, walls = t.walls.filter((p) => !f.doors.includes(p)).length
    const floors = rows.filter((r) => r.name.startsWith('floor.'))
    assert.equal(floors.length, fieldCells.length - f.steps.length - walls - f.gone.length, id + ' has a floor')
    assert.equal(rows.filter((r) => r.name === 'stairs').length, f.steps.length, id)
    assert.equal(rows.filter((r) => r.name.startsWith('door.')).length, f.doors.length, id)
    // Everything you can hide behind is something you can see.
    for (const p of t.cover) if (!t.walls.includes(p)) {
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
  dressAround(set, styleOf(t, ''), 'raider', false, (x, z) => Math.abs(x) > 9 || Math.abs(z) > 7)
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
  const big = land(game, 'tale-forge'), small = land(game, 'tale-hull')
  assert.deepEqual([fieldWidth, fieldHeight], [16, 12])
  assert.equal(small.field!.across, undefined)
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
