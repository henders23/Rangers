import './testMode.css'
import { blank, count, finish, key, page, paused, rate, read, slowFrame, start, write, type Diary, type End, type Try } from './diary.ts'

// The part of test mode that touches the page: the little meter in the corner, and saving the report.
// The counting's in diary.ts.
type Fight = Omit<Try, 'end' | 'secs' | 'still' | 'rounds' | 'hull' | 'why'>
type Now = {
  // What's being drawn, for the frame rate, and what page you're on, for the pauses.
  drawing: string; where: string
  fight?: object; about?: Fight; rounds?: number; hull?: number
}
let diary: Diary | undefined, meter: HTMLElement | undefined
let last = 0, touched = 0, wrote = 0, fight: object | undefined, began = 0
let shown = 0, frames = 0, slow = 0, since = 0
const store = localStorage

function touch() {
  const now = performance.now()
  if (diary && touched) {
    const secs = (now - touched) / 1000
    paused(diary, place, secs)
    if (diary.open) diary.open.still = Math.max(diary.open.still, Math.round(secs))
  }
  touched = now
}
let place = 'the title screen'
const looked = () => { if (!document.hidden) { touched = last = performance.now(); frames = slow = 0; since = touched } else if (diary) write(store, diary) }
function fault(e: ErrorEvent | PromiseRejectionEvent) {
  const what = 'reason' in e ? String(e.reason?.message ?? e.reason) : e.message
  if (diary && diary.errors.length < 30) diary.errors.push(what.slice(0, 200) + ' (' + place + ')')
}
export function setTest(on: boolean) {
  if (on === !!diary) return
  if (on) {
    diary = read(store)
    meter = document.createElement('div')
    meter.id = 'testMeter'
    meter.setAttribute('aria-hidden', 'true')
    document.body.append(meter)
    touched = since = last = performance.now()
    addEventListener('pointerdown', touch, true)
    addEventListener('keydown', touch, true)
    addEventListener('wheel', touch, { capture: true, passive: true })
    addEventListener('error', fault)
    addEventListener('unhandledrejection', fault)
    addEventListener('visibilitychange', looked)
  } else {
    if (diary) write(store, diary)
    diary = undefined
    meter?.remove()
    fight = undefined
    removeEventListener('pointerdown', touch, true)
    removeEventListener('keydown', touch, true)
    removeEventListener('wheel', touch, { capture: true })
    removeEventListener('error', fault)
    removeEventListener('unhandledrejection', fault)
    removeEventListener('visibilitychange', looked)
  }
}
// Once a frame.
export function watchFrame(now: number, at: () => Now) {
  if (!diary || !meter) return
  const s = at(), ms = now - last
  last = now
  place = s.where
  if (!document.hidden) {
    count(diary, s.drawing, ms)
    frames++
    slow += Number(ms > slowFrame)
  }
  if (s.fight && s.fight !== fight && s.about) {
    fight = s.fight
    began = now
    start(diary, s.about)
  } else if (!s.fight) fight = undefined
  if (diary.open && s.fight) Object.assign(diary.open, { secs: Math.round((now - began) / 1000), rounds: s.rounds ?? 0, hull: Math.round(s.hull ?? 0) })
  if (now - since > 500) {
    const fps = Math.round((1000 * frames) / (now - since))
    if (fps !== shown || slow) meter.innerHTML = `<b class="${fps < 30 ? 'bad' : fps < 50 ? 'fair' : ''}">${fps}</b> fps${slow ? ' · ' + slow + ' slow' : ''}`
    shown = fps
    frames = slow = 0
    since = now
  }
  if (now - wrote > 5000) {
    wrote = now
    write(store, diary)
  }
}
export function fightOver(end: End, why = '') {
  if (!diary) return
  finish(diary, { end, why })
  write(store, diary)
}
export const testSummary = () => {
  if (!diary) return ''
  const n = diary.tries.length, bad = diary.tries.filter((t) => t.end === 'lost' || t.end === 'left').length, best = diary.paces['On foot'] ?? diary.paces['Ship fights']
  return `${n} ${n === 1 ? 'fight' : 'fights'} written down${bad ? ', ' + bad + ' not won' : ''}${best ? '. About ' + rate(best) + ' frames a second' : ''}.`
}
export function clearTest() {
  if (!diary) return
  diary = blank()
  fight = undefined
  store.removeItem(key)
}
export function saveReport(about: string[]) {
  if (!diary) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([page(diary, [`Screen ${innerWidth} × ${innerHeight}, pixel ratio ${devicePixelRatio}`, `${navigator.hardwareConcurrency || '?'} processor threads`, ...about])], { type: 'text/plain' }))
  a.download = 'coyotes-test-report.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
