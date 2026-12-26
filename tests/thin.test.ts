import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { closeUp, listFor } from '../src/soldier.ts'

test('every model carries its three triangle lists, and they fill the index exactly', () => {
  for (const folder of ['public/soldiers/', 'public/soldiers/light/'])
    for (const file of readdirSync(folder).filter((f) => f.endsWith('.glb'))) {
      const b = readFileSync(folder + file), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString())
      for (const mesh of j.meshes) {
        const lists: number[] = mesh.extras?.lists
        assert.equal(lists?.length, 3, `${folder + file}: run scripts/assets/thin.mjs`)
        assert.equal(lists[0] + lists[1] + lists[2], j.accessors[mesh.primitives[0].indices].count, file)
        assert.ok(lists.every((n) => n > 0 && n % 3 === 0) && lists[0] > lists[1] && lists[1] > lists[2], file)
      }
    }
})

test('close-ups get every triangle and the board gets fewer', () => {
  const lists = [900, 300, 90]
  assert.deepEqual(listFor(lists, closeUp + 1), [0, 900])
  assert.deepEqual(listFor(lists, closeUp - 1), [900, 300])
  assert.deepEqual(listFor(lists, 0, true), [1200, 90])
})
