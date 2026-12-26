import type { Campaign } from './campaign.ts'
import { decodeCheckpoint } from './save.ts'
import { newTale, taleKey } from './tale.ts'
import { handsOf, marks } from './hands.ts'
import { ink } from './watch.ts'

export const secondKey = taleKey + '-second'
export const slot = (g: Campaign) => g.tale?.watch?.inheritance ? secondKey : taleKey
export function finished(g?: Campaign) {
  const t = g?.tale
  return t?.mission === 12 && t.step === 'home' && !!t.heart && !t.news && !t.watch?.inheritance
}
export function secondWatch(previous: Campaign) {
  if (!finished(previous)) return
  const old = previous.tale!, watch = old.watch
  const g = newTale((watch?.seed ?? previous.survey.seed) ^ 0x5a173bc9, watch?.mode ?? 'Story')
  const t = g.tale!, m = t.watch!
  m.inheritance = old.heart === 'ship' ? 'ship' : 'line'
  g.roster.slots = [0, 6, 10]
  t.fourth = 2
  const brack = g.roster.members[0]
  brack.xp = 100
  brack.rank = 2
  // So do the three who kept her flying. They get to choose again.
  for (const h of handsOf(g)) h.xp = marks[0]
  // Only a bond between people available at the start can return.
  const bond = watch?.bonds.find(k => k.split(':').map(Number).every(i => g.roster.members[i]?.hired && !old.lost.includes(i)))
  if (bond) m.bonds.push(bond)
  const memory = m.inheritance === 'ship'
    ? 'Munoz remembers the evacuation. Every boarding party gets an extra dressing.'
    : 'Sira knows the way through. Brack gets an extra opening action on story decks.'
  ink(g, 'farewell', 'Second watch', memory + ' The black box has two locks this time. Cut the feed downstairs first.')
  return g
}

type Store = Pick<Storage, 'getItem' | 'setItem'>
export function readSlot(store: Store, key: string) {
  for (const suffix of ['', '-previous']) {
    const g = decodeCheckpoint(store.getItem(key + suffix))
    if (g?.tale && slot(g) === key) return g
  }
}
// Each setItem is atomic. A failed write leaves the last valid checkpoint readable.
export function writeSlot(store: Store, g: Campaign) {
  const key = slot(g), raw = JSON.stringify(g)
  if (key === secondKey) {
    const old = store.getItem(key)
    if (old === raw) return
    if (!decodeCheckpoint(raw)?.tale?.watch?.inheritance) throw Error('Invalid second watch')
    if (decodeCheckpoint(old)?.tale?.watch?.inheritance) store.setItem(key + '-previous', old!)
  }
  store.setItem(key, raw)
}
