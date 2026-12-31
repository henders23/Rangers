import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start as ashore } from '../src/home.ts'
import { isHere } from '../src/voyage.ts'
import { asked, briefs } from '../src/briefs.ts'
import { chapters, comics } from '../src/missions.ts'
import { missionAt } from '../src/starmap.ts'
import { jobs, newTale, sail, unread, validTale } from '../src/tale.ts'

const btn = (act: string, label: string) => `<button data-act="${act}">${label}</button>`
const tools = { btn, art: (name: string) => name }
// Just back from a mission, with its comics read and nobody having rung yet.
const back = (mission: number, heard = Object.keys(comics)) => {
  const g = newTale(5)
  Object.assign(g.tale!, { mission, step: 'home', at: missionAt[mission], heard: [...heard], choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'lent', wray: 'cleared', late: 'humans' })
  return g
}

