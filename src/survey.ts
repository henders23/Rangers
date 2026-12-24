import { ports } from './frontier.ts'

export const projects = [
  { name: 'Phase screen', cost: 2, detail: 'Add one more shield to Kestrel 9.' },
  { name: 'Survey optics', cost: 3, detail: 'All Rangers gain 8 percentage points of accuracy.' },
  { name: 'Induction coils', cost: 4, detail: 'Reduce torpedo reload time by two seconds.' },
  { name: 'Field synthesis', cost: 3, detail: 'Restore 10 hull after every successful mission.' },
]
export const signatures = ['Mineral trace', 'Distress beacon', 'Radio signal', 'Gravity spike']
export const rewards = [2, 2, 2, 1]
// Store only the seed and outcomes. A survey stays identical after import and across graphics settings.
// -1 unknown, 0 scanned, 1 recovered or shared, 2 sold.
export function newSurvey(seed = 1) {
  return { seed, sites: ports.map(() => signatures.map(() => -1)), tech: projects.map(() => false),
    // Data that came from somewhere stranger than a survey.
    extra: 0,
    // The day each system was first swept. Zero means it hasn't been.
    swept: ports.map(() => 0) }
}
export type Survey = ReturnType<typeof newSurvey>
export function dataLeft(s: Survey) {
  const found = s.sites.reduce(
    (sum, row) => sum + row.reduce((n, v, i) => n + (v === 1 ? rewards[i] : 0), 0),
    0,
  )
  return found + s.extra - projects.reduce((n, p, i) => n + (s.tech[i] ? p.cost : 0), 0)
}
export function validSurvey(s: Survey) {
  return (
    s &&
    Number.isSafeInteger(s.seed) &&
    s.seed >= 0 &&
    s.seed <= 0xffffffff &&
    Array.isArray(s.sites) &&
    s.sites.length === ports.length &&
    s.sites.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 4 &&
        row.every((v, i) => [-1, 0, 1].includes(v) || (i >= 2 && v === 2)),
    ) &&
    Array.isArray(s.tech) &&
    s.tech.length === projects.length &&
    s.tech.every((v) => typeof v === 'boolean') &&
    Number.isSafeInteger(s.extra) && s.extra >= 0 &&
    Array.isArray(s.swept) && s.swept.length === ports.length && s.swept.every((n) => Number.isSafeInteger(n) && n >= 0) &&
    dataLeft(s) >= 0
  )
}
export function randomStream(seed: number) {
  let x = seed >>> 0
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
}

