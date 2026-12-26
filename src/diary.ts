// Test mode. It counts frames, times the fights and notes where somebody got stuck, and writes all of
// it down on this computer. Nothing's sent anywhere. The report is a file you save yourself.
export type End = 'won' | 'lost' | 'left' | 'closed'
export type Try = {
  id: string; title: string; kind: 'ship' | 'squad'; mission: number; mode: string; end: End
  // Seconds by the clock on the wall, and how many of those nobody touched anything for, at the longest.
  secs: number; still: number
  // Rounds on foot, or how much of the hull was left.
  rounds: number; hull: number; why: string
}
export type Pause = { where: string; secs: number }
export type Pace = { frames: number; ms: number; slow: number; worst: number }
export type Diary = { v: 1; began: string; tries: Try[]; open?: Try; pauses: Pause[]; paces: Record<string, Pace>; errors: string[] }
export const key = 'coyotes-test-diary'
export const blank = (): Diary => ({ v: 1, began: new Date().toISOString(), tries: [], pauses: [], paces: {}, errors: [] })
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0
const fits = (t: Try) => !!t && [t.id, t.title, t.mode, t.why].every((s) => typeof s === 'string') && ['ship', 'squad'].includes(t.kind) && ['won', 'lost', 'left', 'closed'].includes(t.end) && [t.mission, t.secs, t.still, t.rounds, t.hull].every(num)
export function read(store: Store): Diary {
  try {
    const d = JSON.parse(store.getItem(key) || 'null') as Diary
    if (d?.v !== 1 || !Array.isArray(d.tries) || !d.tries.every(fits) || !Array.isArray(d.pauses) || !Array.isArray(d.errors) || typeof d.paces !== 'object' || !d.paces) return blank()
    // The window was shut in the middle of one.
    if (d.open) {
      if (fits(d.open)) d.tries.push(d.open)
      delete d.open
    }
    return d
  } catch {
    return blank()
  }
}
export const write = (store: Store, d: Diary) => { try { store.setItem(key, JSON.stringify(d)) } catch { /* It isn't worth stopping the game for. */ } }

// A frame slower than this is one you'd notice. Five whole seconds is the computer asleep, not the game.
export const slowFrame = 34, away = 5000
export function count(d: Diary, where: string, ms: number) {
  if (!(ms > 0) || ms >= away) return
  const p = (d.paces[where] ??= { frames: 0, ms: 0, slow: 0, worst: 0 })
  p.frames++
  p.ms += ms
  p.slow += Number(ms > slowFrame)
  p.worst = Math.max(p.worst, ms)
}
export const rate = (p?: Pace) => (p?.ms ? Math.round((1000 * p.frames) / p.ms) : 0)
export const patience = 75
export function paused(d: Diary, where: string, secs: number) {
  if (secs < patience) return
  d.pauses.push({ where, secs: Math.round(secs) })
  if (d.pauses.length > 60) d.pauses.splice(d.pauses.indexOf(d.pauses.reduce((a, b) => (b.secs < a.secs ? b : a))), 1)
}
export function start(d: Diary, t: Omit<Try, 'end' | 'secs' | 'still' | 'rounds' | 'hull' | 'why'>) {
  if (d.open) finish(d, { end: 'closed', why: '' })
  d.open = { ...t, end: 'closed', secs: 0, still: 0, rounds: 0, hull: 0, why: '' }
}
export function finish(d: Diary, how: Pick<Try, 'end' | 'why'>) {
  if (!d.open) return
  d.tries.push({ ...d.open, ...how })
  if (d.tries.length > 300) d.tries.shift()
  delete d.open
}
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0')
// Every fight there's been, with how many goes it took.
export function tally(d: Diary) {
  const by = new Map<string, Try[]>()
  for (const t of d.tries) by.set(t.id + t.mode, [...(by.get(t.id + t.mode) ?? []), t])
  return [...by.values()].map((goes) => {
    const n = (end: End) => goes.filter((t) => t.end === end).length
    return { ...goes[0], goes: goes.length, won: n('won'), lost: n('lost'), left: n('left'), closed: n('closed'), total: goes.reduce((s, t) => s + t.secs, 0), whys: goes.filter((t) => t.end !== 'won' && t.why).map((t) => t.why) }
  })
}
const plural = (n: number, s: string) => n + ' ' + (n === 1 ? s : /ss$/.test(s) ? s + 'es' : s + 's')
export function page(d: Diary, about: string[]) {
  const rows = tally(d), stuck = rows.filter((r) => r.lost + r.left > 0).sort((a, b) => b.lost + b.left - a.lost - a.left)
  const paces = Object.entries(d.paces).filter(([, p]) => p.ms > 5000)
  const list = (lines: string[], none: string) => (lines.length ? lines.map((s) => '- ' + s).join('\n') : none)
  return `# The Coyotes, test report

Started ${d.began.slice(0, 16).replace('T', ' ')} UTC
${about.join('\n')}

## Where it went wrong
${list(stuck.map((r) => `${r.title} (${r.kind}, ${r.mode}): ${[r.lost && 'lost ' + r.lost, r.left && 'walked out of ' + r.left, 'won ' + r.won].filter(Boolean).join(', ')}.${r.whys.length ? ' ' + [...new Set(r.whys)].join('. ') + '.' : ''}`), 'Nothing lost, and nothing walked out of.')}

## Long pauses
${list([...d.pauses].sort((a, b) => b.secs - a.secs).slice(0, 15).map((p) => `${clock(p.secs)} on ${p.where}`), `Nobody stopped for longer than ${patience} seconds.`)}

## Frame rate
${list(paces.map(([where, p]) => `${where}: ${rate(p)} a second. ${((100 * p.slow) / p.frames).toFixed(1)}% slow, worst ${Math.round(p.worst)} ms`), 'Not enough seen yet.')}

## Every fight
${list(d.tries.map((t) => `${t.title} (${t.kind}, mission ${t.mission}, ${t.mode}): ${{ won: 'won', lost: 'lost', left: 'walked out', closed: 'window closed' }[t.end]} in ${clock(t.secs)}, ${t.kind === 'squad' ? plural(t.rounds, 'round') : Math.round(t.hull) + '% hull left'}${t.still >= 20 ? ', longest wait ' + clock(t.still) : ''}${t.why ? '. ' + t.why : ''}`), 'None yet.')}

## Errors
${list(d.errors, 'None.')}
`
}
