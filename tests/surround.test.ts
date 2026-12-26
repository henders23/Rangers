import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { fieldHeight, fieldWidth } from '../src/battlefield.ts'
import { newGame } from '../src/campaign.ts'
import { countries } from '../src/country.ts'
import { Surround, placeOf } from '../src/surround.ts'
import { defendVanguard, expand, strike } from '../src/tactics.ts'
import { storyDeck } from './fixtures.ts'

const places = ['vanguard', 'raider', 'machine', 'alien', 'station', 'wreck', 'post', 'outpost'] as const

test('every mission deck knows what it is a piece of', () => {
  const g = newGame(1)
  const raid = strike(g, 'hunt')
  assert.equal(placeOf(raid, 'alien', false), 'raider')
  const home = defendVanguard(false, g.roster)
  expand(home, 'hangar')
  assert.equal(placeOf(home, 'vanguard', true), 'vanguard')
  const landing = storyDeck('sanctuary', false, g.roster)
  expand(landing, 'outpost')
  assert.equal(placeOf(landing, 'rescue', false), 'outpost')
})

test('surroundings frame the board on all sides without covering a tile or a soldier', () => {
  const s = new Surround()
  for (const light of [false, true])
    for (const [place, land] of places.flatMap((place) => (place === 'outpost' ? countries : [countries[0]]).map((land) => [place, land] as const))) {
      s.set(place, land, light)
      assert.ok(s.shell.children.length, place)
      const reach = new T.Box3()
      for (const mesh of s.shell.children as T.Mesh[]) {
        const at = mesh.geometry.attributes.position
        for (let i = 0; i < at.count; i++) {
          const x = at.getX(i), y = at.getY(i), z = at.getZ(i)
          assert.ok(Number.isFinite(x + y + z), place)
          reach.expandByPoint(new T.Vector3(x, y, z))
          if (Math.abs(x) < fieldWidth / 2 && Math.abs(z) < fieldHeight / 2) assert.ok(y < -0.1, `${place} pokes through the deck`)
          // Low enough that a wall in front never hides the row behind it.
          if (Math.abs(x) < fieldWidth / 2 + 3 && Math.abs(z) < fieldHeight / 2 + 3) assert.ok(y < 1, `${place} is ${y} tall beside the board`)
        }
      }
      assert.ok(reach.min.x < -fieldWidth / 2 - 2 && reach.max.x > fieldWidth / 2 + 2, place)
      assert.ok(reach.min.z < -fieldHeight / 2 - 2 && reach.max.z > fieldHeight / 2 + 2, place)
    }
})
