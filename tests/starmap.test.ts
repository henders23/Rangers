import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { chapters } from '../src/missions.ts'
import { maxHull, type Campaign } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { drawn, jobAt, missionAt, routes, worlds } from '../src/starmap.ts'
import { depart as setOff, fitPart, free, goal, isHere, mend, priceOf, stock, wear } from '../src/voyage.ts'
import { canGo, comeHome, fight, jobs, newTale, sail, sideJob } from '../src/tale.ts'
import { duel, dice } from './coyotes.ts'

const tools = { btn: (id: string, label: string) => `<button data-act="${id}">${label}</button>`, art: (n: string) => n }
const map = (g: ReturnType<typeof newTale>, item = '') => aboard(g, { ...start(), tab: 'map', item }, tools)

const home = (mission = 4, at = missionAt[mission]) => {
  const g = newTale(5)
  Object.assign(g.tale!, { mission, step: 'home', box: 'sold', choice: mission > 1 ? 'stayed' : '', truth: mission > 3 ? 'truth' : '', ledger: mission > 4 ? 'leaked' : '', pact: mission > 6 ? 'lent' : '', wray: mission > 7 ? 'cleared' : '', late: mission > 8 ? 'humans' : '', pods: mission > 10 ? 'covered' : '', at, fourth: 2 })
  g.credits = 1000
  // The call about the next one's been taken, and everybody's asked for what they want.
  g.tale!.heard.push('brief.' + (mission + 1), 'asks.' + mission)
  return g
}
const reload = (g: ReturnType<typeof home>) => decodeCheckpoint(JSON.stringify(g))

// Fly the whole of it, the way the page does.
const depart = (g: Campaign, to: string, n = 0) => { const f = setOff(g, to, n); if (f) arriveNow(g, f); return f }
const carryOn = (g: Campaign) => { const f = goOn(g); if (f) arriveNow(g, f); return f }
