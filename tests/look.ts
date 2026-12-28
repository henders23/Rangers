import { aboard } from '../src/aboard.ts'
import { takeCall } from '../src/briefs.ts'
import type { Campaign } from '../src/campaign.ts'
import { start, type Place } from '../src/home.ts'

// Sira and Juno have their own pages, with the rest of the bridge.
export const pageOf = (id: number) => (id === 4 ? 100 : id === 9 ? 101 : id)
// The main screen, opened wherever you like, once the reports are read and the call's been answered.
export function view(g: Campaign, at: Partial<Place> = {}) {
  const copy = structuredClone(g), t = copy.tale!
  delete t.news
  delete t.report
  takeCall(t)
  return aboard(copy, { ...start(), ...at }, {
    art: String,
    btn: (act, label, cls = '', off = false) => `<button class="${cls}" data-act="${act}"${off ? ' disabled' : ''}>${label}</button>`,
  })
}
