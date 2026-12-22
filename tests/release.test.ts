import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { defaults, parseOptions, rebind, bindings } from '../src/preferences.ts'
import { newGame, ships } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'

test('remapping swaps collisions, protects menu keys and survives a restart', () => {
  const p = defaults()
  p.light = true
  p.volume = 35
  assert.ok(rebind(p, 'pause', 'KeyT'))
  assert.equal(p.keys.torpedo, 'Space')
  assert.ok(!rebind(p, 'watch', 'Escape'))
  assert.deepEqual(parseOptions(JSON.stringify(p)), p)
  assert.deepEqual(parseOptions('{'), defaults())
  p.keys.first = p.keys.second
  assert.deepEqual(parseOptions(JSON.stringify(p)).keys, bindings)
})
test('import preview distinguishes a new game from corrupted or unsupported files', () => {
  const g = newGame()
  assert.deepEqual(decodeCheckpoint(JSON.stringify(g)), g)
  for (const patch of [
    { credits: -1 },
    { level: { armor: 3, guns: 0, shield: 2 } },
    { day: 0 },
    { version: 9 },
    { completed: ['dawn'] },
    { frontier: null },
    { alliance: 3 },
  ]) {
    assert.equal(decodeCheckpoint(JSON.stringify({ ...g, ...patch })), undefined)
  }
  assert.equal(decodeCheckpoint('truncated'), undefined)
})
test('each laptop ship stays within mesh and download budgets', () => {
  let bytes = 0
  for (const ship of ships) {
    const metrics = (path: string) => {
      const file = readFileSync(new URL('../public/ships/' + path + '.glb', import.meta.url))
      assert.equal(file.readUInt32LE(8), file.length)
      const doc = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
      const triangles = doc.meshes
        .flatMap((m: { primitives: unknown[] }) => m.primitives)
        .reduce((n: number, p: { indices: number }) => n + doc.accessors[p.indices].count / 3, 0)
      return { triangles, bytes: file.length }
    }
    const low = metrics('light/' + ship),
      high = metrics(ship)
    assert.ok(low.triangles > 0 && low.triangles < 30000 && low.triangles < high.triangles, ship)
    assert.ok(low.bytes < 900 * 1024 && low.bytes < high.bytes, ship)
    bytes += low.bytes
  }
  assert.ok(bytes < 2.5 * 1024 * 1024)
})
test('options saved before the soundtrack keep their bindings and start with sound on', () => {
  const { music: _, ...old } = { ...defaults(), sound: false, volume: 40 }
  const p = parseOptions(JSON.stringify(old))
  assert.ok(p.sound)
  assert.equal(p.volume, 40)
  assert.equal(p.music, defaults().music)
  assert.ok(!parseOptions(JSON.stringify({ ...defaults(), sound: false })).sound)
})
test('every soldier and weapon has a smaller laptop variant within budget', () => {
  const folder = new URL('../public/soldiers/', import.meta.url)
  const names = readdirSync(folder).filter(f => f.endsWith('.glb'))
  assert.ok(names.length >= 23)
  let light = 0, full = 0
  for (const name of names) {
    const high = readFileSync(new URL(name, folder)).length
    const low = readFileSync(new URL('light/' + name, folder)).length
    assert.ok(low < high && low < 260 * 1024 && high < 700 * 1024, name)
    light += low
    full += high
  }
  assert.ok(light < 4.5 * 1024 * 1024 && full < 12 * 1024 * 1024)
})
